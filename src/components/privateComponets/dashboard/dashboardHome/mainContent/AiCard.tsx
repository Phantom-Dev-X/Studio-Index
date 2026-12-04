import { ArrowUpRightIcon } from "@phosphor-icons/react";
import aiCoreImg from "../../../../../assets/ai-studio-core.jpg";

export default function AiCard() {
  return (
    <div className="@container group min-[529px]:col-span-2 min-[1492px]:col-span-4 rounded-3xl overflow-hidden relative min-h-[340px] sm:min-h-[380px] lg:min-h-[420px] h-full flex flex-col justify-between p-5 sm:p-6 lg:p-7 bg-[#080705] border border-[#2a2214] hover:border-[#f6b91c]/50 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.85)] hover:shadow-[0_20px_50px_-12px_rgba(246,185,28,0.24)] transition-all duration-500">
      {/* Subtle Warm Top Edge Highlight */}
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f6b91c]/45 to-transparent pointer-events-none" />

      {/* Ambient Golden Glow Behind 3D Orb */}
      <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-[#f6b91c]/18 blur-3xl pointer-events-none group-hover:bg-[#f6b91c]/28 transition-colors duration-700" />

      {/* 3D Obsidian & Gold Visual embedded seamlessly into the background */}
      <div className="pointer-events-none absolute -right-12 -top-6 sm:-right-8 sm:-top-2 w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] @[440px]:w-[330px] @[440px]:h-[330px] opacity-90 group-hover:opacity-100 transition-all duration-700 ease-out group-hover:scale-105 group-hover:rotate-3">
        <img
          src={aiCoreImg}
          alt="Studio Index Co-Pilot"
          className="w-full h-full object-contain mix-blend-lighten"
          style={{
            WebkitMaskImage:
              "radial-gradient(circle at center, black 40%, transparent 72%)",
            maskImage:
              "radial-gradient(circle at center, black 40%, transparent 72%)",
          }}
        />
      </div>

      {/* Soft Vignette for Crisp Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#080705] via-[#080705]/60 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#080705]/95 via-[#080705]/50 to-transparent pointer-events-none" />

      {/* Top Editorial Eyebrow */}
      <div className="relative z-10 flex items-center gap-2.5 shrink-0">
        <span className="h-px w-6 bg-gradient-to-r from-[#f6b91c] to-[#f6b91c]/20" />
        <span className="text-[11px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-[#d8b45a]">
          Your Store Co-Pilot
        </span>
      </div>

      {/* Clean, Bold Foreground Typography */}
      <div className="relative z-10 my-auto py-4 max-w-[90%] @[420px]:max-w-[74%]">
        <h2 className="font-extrabold tracking-tight leading-[1.05] text-white text-[clamp(1.75rem,7cqw,2.75rem)] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
          Let AI{" "}
          <span className="bg-gradient-to-r from-[#ffe38f] via-[#f6b91c] to-[#d99200] bg-clip-text text-transparent">
            Work for You
          </span>
        </h2>

        <p className="text-xs sm:text-sm md:text-[15px] text-[#c7bfb2] mt-3 leading-relaxed max-w-[34ch]">
          Generate studio product photos, write descriptions that convert, and
          reply to WhatsApp buyers automatically — even while you sleep.
        </p>
      </div>

      {/* Sculpted Tactile CTA Button */}
      <div className="relative z-10 shrink-0">
        <button
          type="button"
          className="group/btn relative w-full overflow-hidden flex items-center justify-between pl-5 pr-2.5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-b from-[#ffe28a] via-[#f6b91c] to-[#dc9700] text-[#140f00] ring-1 ring-inset ring-white/45 shadow-[0_10px_28px_-6px_rgba(246,185,28,0.45),inset_0_-2px_0_rgba(120,75,0,0.35)] hover:shadow-[0_14px_34px_-6px_rgba(246,185,28,0.65),inset_0_-2px_0_rgba(120,75,0,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-200 cursor-pointer"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-12" />

          <span className="relative font-extrabold tracking-tight text-sm sm:text-base lg:text-[17px]">
            Explore AI Features
          </span>

          <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#140f00] text-[#ffd86b] flex items-center justify-center shadow-md group-hover/btn:bg-[#1f1804] transition-colors">
            <ArrowUpRightIcon
              size={18}
              weight="bold"
              className="transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
            />
          </span>
        </button>
      </div>
    </div>
  );
}
