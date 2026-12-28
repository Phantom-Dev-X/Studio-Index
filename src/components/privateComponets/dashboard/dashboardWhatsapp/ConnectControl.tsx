import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import supabase from "../../../../lib/supabase";
import {
  createPairingRequest,
  getLatestPairingRequest,
  getPairingRequest,
  subscribeToPairingRequest,
  type PairingRequest,
} from "../../../../services/dashboard/dashboardWhatsapp/pairingService";
import {
  getStoreStatus,
  setAiPaused,
  subscribeToStore,
} from "../../../../services/dashboard/dashboardWhatsapp/storeService";

type Phase =
  | "loading"
  | "idle"
  | "asking"
  | "waiting"
  | "code"
  | "connected"
  | "failed";

function onlyDigits(value: string): string {
  return [...value].filter((c) => c >= "0" && c <= "9").join("");
}

/**
 * One control, three jobs:
 *   not connected -> Connect WhatsApp
 *   connected, AI on -> Stop AI
 *   connected, AI off -> Start AI
 *
 * The connection itself lives in Postgres (pairing_requests). The AI on/off
 * is local for now — it needs a column on the session before it is real.
 *
 * The pairing UI is a modal rendered into <body>, not a dropdown: inside the
 * dashboard card a dropdown cannot dim anything, so it just floats over the
 * stats. A portal escapes every parent's overflow and stacking context.
 */
export default function ConnectControl() {
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [request, setRequest] = useState<PairingRequest | null>(null);
  const [number, setNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [aiActive, setAiActive] = useState(true);
  const [open, setOpen] = useState(false);

  const applyRequest = useCallback((row: PairingRequest | null) => {
    setRequest(row);

    if (!row) {
      setPhase("idle");
      return;
    }

    if (row.status === "connected") {
      setPhase("connected");
      setOpen(false);
      return;
    }

    if (row.status === "waiting" || row.status === "code_ready") {
      setPhase(row.status === "waiting" ? "waiting" : "code");
      // Reopen: a live pairing is the one thing worth interrupting for.
      setOpen(true);
      return;
    }

    setError(
      row.error ??
        (row.status === "expired"
          ? "That code expired. Try again."
          : "Pairing failed. Try again."),
    );
    setPhase("failed");
    setOpen(true);
  }, []);

  // Who is asking?
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!supabase) {
        if (!cancelled) setPhase("idle");
        return;
      }

      const { data } = await supabase.auth.getSession();
      const id = data.session?.user.id ?? null;

      if (cancelled) return;

      if (!id) {
        setSellerId(null);
        setPhase("idle");
        return;
      }

      setSellerId(id);

      const latest = await getLatestPairingRequest(id);

      if (cancelled) return;

      if (latest) applyRequest(latest);

      // The store row wins: it is the only place that knows whether the bot is
      // actually connected right now. A pairing request is history.
      const store = await getStoreStatus(id);

      if (cancelled) return;

      if (store?.whatsapp_connected_at) {
        setPhase("connected");
        setAiActive(!store.ai_paused_at);
        setOpen(false);
      } else {
        // A "connected" pairing request is history, not a connection. Without a
        // live session the store is not connected, whatever the old row says.
        setPhase((current) => (current === "connected" ? "idle" : current));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyRequest]);

  // While a request is open: listen for the bot. No polling — if an event is
  // dropped the local deadline catches it and asks the seller to retry.
  useEffect(() => {
    if (!request || (phase !== "waiting" && phase !== "code")) return;

    const requestId = request.id;

    const refresh = async () => {
      const fresh = await getPairingRequest(requestId);
      if (fresh) applyRequest(fresh);
    };

    const unsubscribe = subscribeToPairingRequest(requestId, refresh);

    // Nobody should stare at a spinner. Give up, tell them, let them retry.
    const deadline = setTimeout(
      () => {
        setError(
          phase === "waiting"
            ? "WhatsApp did not send a code. Try again."
            : "That code was never entered. Ask for a new one.",
        );
        setPhase("failed");
        setOpen(true);
      },
      phase === "waiting" ? 30000 : 150000,
    );

    return () => {
      unsubscribe();
      clearTimeout(deadline);
    };
  }, [request, phase, applyRequest]);

  // The bot writes connected/paused into sellers; follow it live.
  useEffect(() => {
    if (!sellerId) return;

    let cancelled = false;

    const refreshStore = async () => {
      const store = await getStoreStatus(sellerId);

      if (cancelled || !store) return;

      setAiActive(!store.ai_paused_at);

      if (store.whatsapp_connected_at) {
        setPhase("connected");
        setOpen(false);
        return;
      }

      // Disconnected by the bot (unlinked): stop claiming it is connected.
      setPhase((current) => (current === "connected" ? "idle" : current));
    };

    const unsubscribe = subscribeToStore(sellerId, () => {
      void refreshStore();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [sellerId]);

  // While the modal is up: Escape closes it, and the page behind stops scrolling.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
    // closeModal is stable enough for this listener; it only sets state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, phase]);

  async function submitNumber() {
    if (!sellerId || busy) return;

    const clean = onlyDigits(number);

    if (clean.length < 10 || clean.length > 15) {
      setError("Digits only, with the country code. e.g. 2348012345678");
      return;
    }

    setBusy(true);
    setError(null);

    // A stuck request from last time would block a new one (unique index), so
    // close anything still open before asking again.
    if (supabase) {
      await supabase.rpc("cancel_open_pairing_requests");
    }

    const row = await createPairingRequest(sellerId, clean);

    setBusy(false);

    if (!row) {
      setError("Could not send the request. Check your connection and try again.");
      return;
    }

    applyRequest(row);
    setOpen(true);
  }

  async function copyCode() {
    if (!request?.pairing_code) return;

    try {
      await navigator.clipboard.writeText(request.pairing_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  // Closing the panel. An unfinished form has nothing to come back to; a live
  // pairing does, so it stays in Postgres and the button says "Pairing…".
  function closeModal() {
    setOpen(false);

    if (phase === "asking" || phase === "failed") {
      setPhase("idle");
      setError(null);
    }
  }

  // Start over: expire the open row first, or the unique index blocks the next one.
  async function startOver() {
    setOpen(false);
    setPhase("idle");
    setRequest(null);
    setError(null);

    if (supabase) {
      await supabase.rpc("cancel_open_pairing_requests");
    }
  }

  // Stop AI / Start AI — a real write now, not a local flag.
  async function toggleAi(next: boolean) {
    if (!sellerId) return;

    setAiActive(next);

    const ok = await setAiPaused(sellerId, !next);

    if (!ok) {
      setAiActive(!next);
      console.error("Could not change the assistant state.");
    }
  }

  function retry() {
    const clean = onlyDigits(number);

    if (clean.length >= 10 && clean.length <= 15) {
      void submitNumber();
      return;
    }

    setError(null);
    setPhase("asking");
  }

  const connected = phase === "connected";
  const pairing = phase === "waiting" || phase === "code";

  // ── the button: Connect -> Stop AI -> Start AI -> Stop AI … ──
  let label = "Connect WhatsApp";
  let onClick = () => {
    setError(null);
    setPhase("asking");
    setOpen(true);
  };
  let look =
    "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] shadow-[0_6px_20px_rgba(246,185,28,0.32)] hover:brightness-105";

  if (phase === "loading") {
    label = "Checking…";
    onClick = () => {};
    look = "bg-[#14110c] text-[#a89f88] border border-[#231e15]";
  } else if (connected) {
    if (aiActive) {
      label = "Stop AI";
      onClick = () => void toggleAi(false);
      look =
        "bg-[#1a0d0d] text-[#ff8b8b] border border-[#ef4444]/45 hover:border-[#ef4444]/80";
    } else {
      label = "Start AI";
      onClick = () => void toggleAi(true);
      look =
        "bg-[#0c1a10] text-[#5ee79a] border border-[#22c55e]/45 hover:border-[#22c55e]/80";
    }
  } else if (pairing) {
    label = "Pairing…";
    onClick = () => setOpen(true);
    look = "bg-[#0b0906] text-[#f6b91c] border border-[#f6b91c]/45";
  }

  const steps = phase === "code" ? 2 : phase === "waiting" ? 1 : 1;

  const modal = (
    <div
      className="fixed inset-0 z-[120] grid place-items-center bg-black/75 px-4 backdrop-blur-[7px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Connect WhatsApp"
        className="relative w-full max-w-[346px] overflow-hidden rounded-[18px] border border-[#231e15] bg-[#0d0b08] shadow-[0_40px_90px_rgba(0,0,0,0.75),0_0_0_1px_rgba(246,185,28,0.06)]"
      >
        <div className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(246,185,28,0.16),transparent_70%)]" />

        <div className="relative flex items-center gap-2.5 px-4 pt-4 pb-3">
          <span
            className={`grid h-[30px] w-[30px] place-items-center rounded-[9px] border text-[15px] ${
              phase === "failed"
                ? "border-[#ef4444]/35 bg-[#1a0d0d] text-[#ff8b8b]"
                : "border-[#1d3325] bg-[#0f1a12] text-[#25d366]"
            }`}
          >
            {phase === "failed" ? (
              "!"
            ) : phase === "code" ? (
              <CheckCircleIcon size={16} weight="fill" />
            ) : (
              <WhatsappLogoIcon size={16} weight="fill" />
            )}
          </span>

          <span className="text-sm font-extrabold tracking-[-0.01em] text-[#efe9da]">
            {phase === "failed"
              ? "That didn't work"
              : phase === "code"
                ? "Your pairing code"
                : phase === "waiting"
                  ? "Asking WhatsApp…"
                  : "Connect WhatsApp"}
          </span>

          <button
            type="button"
            onClick={closeModal}
            aria-label="Close"
            className="ml-auto grid h-[26px] w-[26px] cursor-pointer place-items-center rounded-lg border border-[#231e15] bg-[#12100c] text-[13px] leading-none text-[#8d887e] transition-colors hover:text-[#e9e3d4]"
          >
            ✕
          </button>
        </div>

        <div className="relative px-4 pb-4">
          {phase !== "failed" && (
            <div className="mb-3.5 flex items-center gap-1.5">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`h-[3px] flex-1 rounded-[3px] ${
                    step <= steps
                      ? "bg-[#f6b91c] shadow-[0_0_10px_rgba(246,185,28,0.5)]"
                      : "bg-[#211c16]"
                  }`}
                />
              ))}
            </div>
          )}

          {phase === "asking" && (
            <>
              <p className="mb-3.5 text-xs leading-relaxed text-[#88837a]">
                Enter the number your customers already message. We'll ask
                WhatsApp for a code — nothing is sent to it.
              </p>

              <div className="mb-1.5 text-[9.5px] font-extrabold tracking-[0.12em] text-[#6f6a61] uppercase">
                WhatsApp number
              </div>

              <input
                value={number}
                onChange={(event) => setNumber(onlyDigits(event.target.value))}
                inputMode="numeric"
                autoFocus
                placeholder="2348012345678"
                className="w-full rounded-[11px] border border-[#231e15] bg-[#080706] px-3 py-2.5 text-[13.5px] tracking-[0.02em] text-[#e9e3d4] tabular-nums outline-none placeholder:text-[#5d5850] focus:border-[#f6b91c]/50"
              />

              <div className="mt-3.5 grid gap-2">
                <button
                  type="button"
                  onClick={submitNumber}
                  disabled={busy}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] py-3 text-[13px] font-black text-[#161100] shadow-[0_8px_22px_rgba(246,185,28,0.25)] transition-all active:scale-[0.99] disabled:opacity-60"
                >
                  {busy ? "Sending…" : "Send pairing request"}
                  {!busy && <ArrowRightIcon size={13} weight="bold" />}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full cursor-pointer rounded-[11px] border border-[#231e15] bg-[#12100c] py-2.5 text-[13px] font-bold text-[#c9c3b4]"
                >
                  Cancel
                </button>
              </div>

              <p className="mt-2.5 text-center text-[10.5px] leading-snug text-[#6f6a61]">
                Digits only, with the country code.
              </p>
            </>
          )}

          {phase === "waiting" && (
            <>
              <div className="grid place-items-center gap-3 px-1 pt-3 pb-1">
                <span className="h-11 w-11 animate-spin rounded-full border-2 border-[#2a241b] border-t-[#f6b91c]" />
                <b className="text-[13px] text-[#efe9da]">Getting your code</b>
                <span className="text-center text-[11.5px] leading-relaxed text-[#88837a]">
                  This usually takes a few seconds.
                  <br />
                  Keep this open — it appears right here.
                </span>
              </div>

              <div className="mt-3.5 grid gap-2">
                <button
                  type="button"
                  onClick={startOver}
                  className="w-full cursor-pointer rounded-[11px] border border-[#231e15] bg-[#12100c] py-2.5 text-[13px] font-bold text-[#c9c3b4]"
                >
                  Cancel
                </button>
              </div>

              <p className="mt-2.5 text-center text-[10.5px] leading-snug text-[#6f6a61]">
                Giving up in 30s if WhatsApp doesn't answer.
              </p>
            </>
          )}

          {phase === "code" && (
            <>
              <button
                type="button"
                onClick={copyCode}
                className="relative mb-3 block w-full cursor-pointer overflow-hidden rounded-xl border border-dashed border-[#3a3222] bg-[#080706] px-3 py-4 text-center"
              >
                <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_50%_0%,rgba(246,185,28,0.10),transparent_70%)]" />
                <span className="relative block font-mono text-[27px] font-bold tracking-[0.3em] text-[#ffd35c] [text-indent:0.3em]">
                  {request?.pairing_code ?? "—"}
                </span>
                <span className="relative mt-1.5 block text-[9px] font-extrabold tracking-[0.16em] text-[#6f6a61] uppercase">
                  {copied ? "Copied" : "Tap to copy"}
                </span>
              </button>

              <p className="text-[11.5px] leading-relaxed text-[#88837a]">
                On that phone:{" "}
                <b className="font-bold text-[#d8d1c1]">
                  WhatsApp → Settings → Linked devices → Link with phone number
                </b>
                , then type the code.
              </p>

              <div className="mt-3.5 grid gap-2">
                <button
                  type="button"
                  onClick={copyCode}
                  className="w-full cursor-pointer rounded-[11px] bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] py-3 text-[13px] font-black text-[#161100] shadow-[0_8px_22px_rgba(246,185,28,0.25)]"
                >
                  {copied ? "Copied" : "Copy code"}
                </button>
                <button
                  type="button"
                  onClick={startOver}
                  className="w-full cursor-pointer rounded-[11px] border border-[#231e15] bg-[#12100c] py-2.5 text-[13px] font-bold text-[#c9c3b4]"
                >
                  Start over
                </button>
              </div>

              <p className="mt-2.5 text-center text-[10.5px] leading-snug text-[#6f6a61]">
                Waiting for your phone… this closes itself.
              </p>
            </>
          )}

          {phase === "failed" && (
            <>
              <div className="mb-3 flex gap-2.5 rounded-[11px] border border-[#ef4444]/30 bg-[#170d0d] px-3 py-2.5">
                <span className="text-[13px] leading-tight text-[#ff8b8b]">⚠</span>
                <p className="m-0 text-[11.5px] leading-relaxed text-[#e7b6b6]">
                  {error ?? "Pairing failed. Try again."}
                </p>
              </div>

              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={retry}
                  className="w-full cursor-pointer rounded-[11px] bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] py-3 text-[13px] font-black text-[#161100] shadow-[0_8px_22px_rgba(246,185,28,0.25)]"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full cursor-pointer rounded-[11px] border border-[#231e15] bg-[#12100c] py-2.5 text-[13px] font-bold text-[#c9c3b4]"
                >
                  Close
                </button>
              </div>

              <p className="mt-2.5 text-center text-[10.5px] leading-snug text-[#6f6a61]">
                Nothing was changed on your account.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={phase === "loading"}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold transition-all active:scale-95 ${look} ${
          phase === "loading" ? "cursor-default" : "cursor-pointer"
        }`}
      >
        {connected ? (
          <span
            className={`h-2 w-2 rounded-full ${
              aiActive
                ? "bg-[#22c55e] shadow-[0_0_8px_#22c55e]"
                : "bg-[#ef4444] shadow-[0_0_8px_#ef4444]"
            }`}
          />
        ) : (
          <WhatsappLogoIcon size={16} weight="fill" />
        )}
        {label}
        {!connected && <ArrowRightIcon size={14} weight="bold" />}
      </button>

      {open && phase !== "connected" && createPortal(modal, document.body)}
    </>
  );
}
