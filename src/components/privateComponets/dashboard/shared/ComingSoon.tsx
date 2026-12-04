import React, { useState } from "react";
import { LockIcon, SparkleIcon, CheckIcon } from "@phosphor-icons/react";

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
  /** Whatever card/content you want blurred out and locked. */
  children: React.ReactNode;
  title?: string;
  description?: string;
  /** Fires once, when the person clicks "Notify me" (hook up to your API here). */
  onNotify?: () => void;
  className?: string;
};

/**
 * Wrap ANY component with this to turn it into a locked "Coming Soon" preview:
 *
 *   <ComingSoon title="Analytics chart" description="Deeper breakdowns are on the way.">
 *     <SalesChannelsCard />
 *   </ComingSoon>
 *
 * The child still renders (so spacing/layout stays correct) but is blurred,
 * dimmed and made inert, with a centered lock badge + "Notify me" button on top.
 */
export default function ComingSoon({
  children,
  title = "Coming Soon",
  description = "This feature is on the way. Be the first to know when it launches.",
  onNotify,
  className = "",
}: ComingSoonProps) {
  const [notified, setNotified] = useState(false);

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      {/* real content, kept in the DOM for layout, but blurred + inert */}
      <div
        aria-hidden="true"
        inert
        className="pointer-events-none select-none blur-sm brightness-[0.35] saturate-[0.4]"
      >
        {children}
      </div>

      {/* lock overlay */}
      <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#080706]/55 p-4 backdrop-blur-[1px]">
        <div className="flex max-w-[260px] flex-col items-center gap-3 text-center">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd35c] to-[#f6b91c] shadow-[0_0_30px_rgba(246,185,28,0.55)]">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 scale-125 rounded-full bg-[#f6b91c] opacity-30 blur-xl"
            />
            <LockIcon weight="fill" className="h-6 w-6 text-[#1a1203]" />
          </div>

          <div>
            <p className="text-[clamp(0.95rem,3.4vw,1.1rem)] font-bold text-white">
              {title}
            </p>
            <p className="mt-1 text-[clamp(0.72rem,2.6vw,0.82rem)] leading-snug text-[#88837a]">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!notified) {
                setNotified(true);
                onNotify?.();
              }
            }}
            aria-live="polite"
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[clamp(0.72rem,2.6vw,0.82rem)] font-bold transition-all active:scale-95 cursor-pointer ${
              notified
                ? "cursor-default border border-[#22c55e]/40 bg-[#22c55e]/10 text-[#22c55e]"
                : "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#1a1203] shadow-[0_0_16px_rgba(246,185,28,0.45)] hover:brightness-110"
            }`}
          >
            {notified ? (
              <>
                <CheckIcon weight="bold" className="h-3.5 w-3.5" /> You&apos;re on the list
              </>
            ) : (
              "Notify me"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

