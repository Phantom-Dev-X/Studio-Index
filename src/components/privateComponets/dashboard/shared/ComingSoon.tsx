import React, { useState } from "react";
import {
  LockSimpleIcon,
  SparkleIcon,
  CheckCircleIcon,
  BellRingingIcon,
} from "@phosphor-icons/react";

/**
 * Small pill for a card header: <h3>Title <SoonPill /></h3>
 */
export function SoonPill({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-[#f6b91c]/40 bg-[#f6b91c]/10 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-[#f6b91c] ${className}`}
    >
      <SparkleIcon weight="fill" className="h-2.5 w-2.5" />
      Soon
    </span>
  );
}

export type ComingSoonProps = {
  /** Whatever card/content you want to blur out and lock. */
  children: React.ReactNode;
  title?: string;
  description?: string;
  /** Short facts about what is coming, shown as chips. */
  highlights?: string[];
  /** Small label on the CTA once they have joined the list. */
  joinedLabel?: string;
  /** Fires once, when the person clicks the button. */
  onNotify?: () => void;
  className?: string;
};

/**
 * Wrap ANY component with this to turn it into a locked preview:
 *
 *   <ComingSoon
 *     title="Conversation intelligence"
 *     description="See which questions turn into orders."
 *     highlights={["Top questions", "Drop-off points"]}
 *   >
 *     <SalesChannelsCard />
 *   </ComingSoon>
 *
 * The child still renders (so spacing/layout stays correct) but is blurred,
 * dimmed and inert, with the frame + CTA on top.
 */
export default function ComingSoon({
  children,
  title = "Coming soon",
  description = "This feature is on the way. Be the first to know when it launches.",
  highlights = [],
  joinedLabel = "You're on the list",
  onNotify,
  className = "",
}: ComingSoonProps) {
  const [joined, setJoined] = useState(false);

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      {/* real content, kept in the DOM for layout, but blurred + inert */}
      <div
        aria-hidden="true"
        inert
        className="pointer-events-none select-none blur-[6px] brightness-[0.5] saturate-[0.5]"
      >
        {children}
      </div>

      {/* cinematic frame */}
      <div className="absolute inset-0 z-10 grid place-items-center p-4">
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#080706]/75 via-[#080706]/90 to-[#080706]/95 backdrop-blur-[3px]"
        />

        <div
          className="relative w-full max-w-[420px] overflow-hidden rounded-[18px] border border-[#f6b91c]/25"
          style={{
            background:
              "radial-gradient(140% 120% at 50% -20%, rgba(246,185,28,0.16), rgba(10,9,6,0.96) 58%)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.65)",
          }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#f6b91c]/15 px-3.5 py-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f6b91c]/30 bg-[#f6b91c]/10 px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-[#f6b91c]">
              <SparkleIcon weight="fill" className="h-2.5 w-2.5" />
              Coming soon
            </span>
            <span className="text-[0.6rem] uppercase tracking-[0.14em] text-[#88837a]">
              Studio Index
            </span>
          </div>

          <div className="relative overflow-hidden px-5 pb-5 pt-5 text-center">
            {/* light sweep */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 animate-[soonSweep_5.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-[#f6b91c]/10 to-transparent"
            />

            <div
              className="relative mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-full"
              style={{
                background: "radial-gradient(circle at 30% 25%, #ffe08a, #f6b91c 62%)",
                boxShadow:
                  "0 0 0 1px rgba(246,185,28,0.5), 0 0 0 7px rgba(246,185,28,0.07), 0 16px 40px rgba(246,185,28,0.32)",
              }}
            >
              <LockSimpleIcon weight="fill" className="h-6 w-6 text-[#1a1203]" />
            </div>

            <p className="text-[clamp(0.95rem,3.4vw,1.08rem)] font-bold text-white">
              {title}
            </p>
            <p className="mx-auto mt-2 max-w-[300px] text-[clamp(0.72rem,2.6vw,0.82rem)] leading-relaxed text-[#c9c3b4]">
              {description}
            </p>

            {highlights.length > 0 && (
              <>
                <div className="my-4 h-px bg-gradient-to-r from-transparent via-[#f6b91c]/30 to-transparent" />
                <div className="flex flex-wrap justify-center gap-1.5">
                  {highlights.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#231e15] bg-[#0b0906] px-2.5 py-1 text-[0.66rem] text-[#c9c3b4]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              aria-live="polite"
              onClick={() => {
                if (joined) return;
                setJoined(true);
                onNotify?.();
              }}
              className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[clamp(0.72rem,2.6vw,0.8rem)] font-extrabold transition-all active:scale-95 ${
                joined
                  ? "cursor-default border border-[#22c55e]/40 bg-[#22c55e]/10 text-[#22c55e]"
                  : "cursor-pointer bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#1a1203] shadow-[0_6px_20px_rgba(246,185,28,0.35)] hover:brightness-110"
              }`}
            >
              {joined ? (
                <>
                  <CheckCircleIcon weight="fill" className="h-3.5 w-3.5" />
                  {joinedLabel}
                </>
              ) : (
                <>
                  <BellRingingIcon weight="bold" className="h-3.5 w-3.5" />
                  Notify me
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
