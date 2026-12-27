import { useCallback, useEffect, useState } from "react";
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

  const applyRequest = useCallback((row: PairingRequest | null) => {
    setRequest(row);

    if (!row) {
      setPhase("idle");
      return;
    }

    if (row.status === "connected") {
      setPhase("connected");
      return;
    }

    if (row.status === "code_ready") {
      setPhase("code");
      return;
    }

    if (row.status === "waiting") {
      setPhase("waiting");
      return;
    }

    setError(
      row.error ??
        (row.status === "expired"
          ? "That code expired. Try again."
          : "Pairing failed. Try again."),
    );
    setPhase("failed");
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

      setSellerId(id);

      if (!id) {
        setPhase("idle");
        return;
      }

      const latest = await getLatestPairingRequest(id);

      if (!cancelled) applyRequest(latest);
    })();

    return () => {
      cancelled = true;
    };
  }, [applyRequest]);

  // While a request is open: listen for the bot. No polling — if an event is
  // dropped the local deadline below catches it and asks the seller to retry.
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
      },
      phase === "waiting" ? 30000 : 150000,
    );

    return () => {
      unsubscribe();
      clearTimeout(deadline);
    };
  }, [request, phase, applyRequest]);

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

  const panelOpen =
    phase === "asking" ||
    phase === "waiting" ||
    phase === "code" ||
    phase === "failed";

  const connected = phase === "connected";

  // ── the button: Connect -> Stop AI -> Start AI -> Stop AI … ──
  let label = "Connect WhatsApp";
  let onClick = () => setPhase("asking");
  let look =
    "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] shadow-[0_6px_20px_rgba(246,185,28,0.32)] hover:brightness-105";

  if (phase === "loading") {
    label = "Checking…";
    onClick = () => {};
    look = "bg-[#14110c] text-[#a89f88] border border-[#231e15]";
  } else if (connected) {
    if (aiActive) {
      label = "Stop AI";
      onClick = () => setAiActive(false);
      look = "bg-[#1a0d0d] text-[#ff8b8b] border border-[#ef4444]/45 hover:border-[#ef4444]/80";
    } else {
      label = "Start AI";
      onClick = () => setAiActive(true);
      look = "bg-[#0c1a10] text-[#5ee79a] border border-[#22c55e]/45 hover:border-[#22c55e]/80";
    }
  } else if (phase === "waiting" || phase === "code") {
    label = "Pairing…";
    onClick = () => setPhase(phase === "code" ? "code" : "waiting");
    look = "bg-[#0b0906] text-[#f6b91c] border border-[#f6b91c]/45";
  }

  return (
    <div className="relative shrink-0">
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

      {panelOpen && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-[330px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#231e15] bg-[#0b0906] shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
          <div className="flex items-center justify-between border-b border-[#231e15] px-4 py-3">
            <span className="inline-flex items-center gap-2 text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-[#f6b91c]">
              <WhatsappLogoIcon size={14} weight="fill" />
              Connect WhatsApp
            </span>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setPhase(request && phase === "failed" ? "failed" : connected ? "connected" : "idle");
              }}
              className="cursor-pointer text-[0.7rem] font-bold text-[#88837a] hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="px-4 py-4">
            {phase === "asking" && (
              <div className="flex flex-col gap-3">
                <p className="text-[0.78rem] leading-relaxed text-[#c9c3b4]">
                  Enter the WhatsApp number you want your assistant to use. We
                  will show you a code to type into that phone.
                </p>
                <input
                  value={number}
                  onChange={(e) => setNumber(onlyDigits(e.target.value))}
                  inputMode="numeric"
                  placeholder="2348012345678"
                  className="w-full rounded-xl border border-[#231e15] bg-[#080706] px-3 py-2.5 text-sm text-white outline-none placeholder:text-[#5d5749] focus:border-[#f6b91c]/50"
                />
                {error && (
                  <p className="text-[0.72rem] leading-snug text-[#ff8b8b]">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  onClick={submitNumber}
                  disabled={busy}
                  className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold transition-all ${
                    busy
                      ? "cursor-default bg-[#14110c] text-[#a89f88]"
                      : "cursor-pointer bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] hover:brightness-105 active:scale-95"
                  }`}
                >
                  {busy ? "Sending…" : "Get pairing code"}
                </button>
              </div>
            )}

            {phase === "waiting" && (
              <div className="flex flex-col items-center gap-2 py-3 text-center">
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#f6b91c]/30 border-t-[#f6b91c]" />
                <p className="text-[0.8rem] font-bold text-white">
                  Asking WhatsApp for a code
                </p>
                <p className="text-[0.72rem] text-[#88837a]">
                  This takes a few seconds.
                </p>
              </div>
            )}

            {phase === "code" && (
              <div className="flex flex-col gap-3">
                <p className="text-[0.78rem] leading-relaxed text-[#c9c3b4]">
                  On that phone:{" "}
                  <span className="text-white">
                    WhatsApp → Settings → Linked devices → Link with phone number
                  </span>
                </p>
                <button
                  type="button"
                  onClick={copyCode}
                  className="cursor-pointer rounded-xl border border-[#f6b91c]/35 bg-[#f6b91c]/10 px-3 py-3 text-center"
                >
                  <span className="block text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-[#f6b91c]/80">
                    {copied ? "Copied" : "Tap to copy"}
                  </span>
                  <span className="mt-1 block text-xl font-extrabold tracking-[0.18em] text-white">
                    {request?.pairing_code ?? "—"}
                  </span>
                </button>
                <p className="flex items-center gap-1.5 text-[0.7rem] text-[#88837a]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f6b91c]" />
                  Waiting for the code to be entered…
                </p>
              </div>
            )}

            {phase === "failed" && (
              <div className="flex flex-col gap-3">
                <p className="text-[0.78rem] leading-relaxed text-[#ff8b8b]">
                  {error ?? "Pairing failed. Try again."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPhase("asking");
                  }}
                  className="cursor-pointer self-start rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] px-4 py-2 text-sm font-extrabold text-[#161100] active:scale-95"
                >
                  Try again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {connected && (
        <span className="pointer-events-none absolute right-0 top-[calc(100%+8px)] inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-[#22c55e]">
          <CheckCircleIcon size={12} weight="fill" />
          {request?.phone_number} connected
        </span>
      )}
    </div>
  );
}
