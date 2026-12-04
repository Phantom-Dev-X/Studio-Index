import { useState } from "react";
import Header from "../dashboardHome/Header";
import { SideNavbar } from "../dashboardHome/SideNavbar";
import ComingSoon, { SoonPill } from "../shared/ComingSoon";
import {
  WalletIcon,
  ShoppingBagIcon,
  ChartBarIcon,
  TargetIcon,
  TrendUpIcon,
  SparkleIcon,
  CaretRightIcon,
  CaretDownIcon,
  DownloadSimpleIcon,
  StarIcon,
  UsersIcon,
  ChartPieSliceIcon,
  HeadphonesIcon,
  WatchIcon,
  BatteryChargingVerticalIcon,
  LightbulbIcon,
  ArrowUpRightIcon,
} from "@phosphor-icons/react";

const studioAiMascot = "/studio-ai-mascot.png";

/* ---------- Types & data ---------- */

type Stat = {
  id: string;
  label: string;
  value: string;
  delta: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  line: string;
  points: number[];
};

const STATS: Stat[] = [
  {
    id: "revenue",
    label: "Total Revenue",
    value: "₦2.4M",
    delta: "+12.5%",
    icon: WalletIcon,
    iconBg: "bg-gradient-to-br from-[#ffd35c] to-[#f6b91c]",
    iconColor: "text-[#1a1203]",
    line: "#f6b91c",
    points: [20, 30, 25, 45, 40, 60, 55, 75],
  },
  {
    id: "orders",
    label: "Total Orders",
    value: "186",
    delta: "+8.2%",
    icon: ShoppingBagIcon,
    iconBg: "bg-gradient-to-br from-[#34d679] to-[#22c55e]",
    iconColor: "text-[#06220f]",
    line: "#22c55e",
    points: [15, 35, 20, 50, 35, 55, 65, 70],
  },
  {
    id: "aov",
    label: "Average Order Value",
    value: "₦12,903",
    delta: "+4.6%",
    icon: ChartBarIcon,
    iconBg: "bg-gradient-to-br from-[#5b84ff] to-[#3b6cff]",
    iconColor: "text-[#060c22]",
    line: "#3b6cff",
    points: [40, 20, 35, 30, 55, 45, 60, 65],
  },
  {
    id: "conversion",
    label: "Conversion Rate",
    value: "3.8%",
    delta: "+0.6%",
    icon: TargetIcon,
    iconBg: "bg-gradient-to-br from-[#ff8a4c] to-[#e8542a]",
    iconColor: "text-[#220905]",
    line: "#b05bff",
    points: [55, 30, 45, 25, 50, 40, 60, 72],
  },
];

type Product = {
  rank: number;
  name: string;
  revenue: string;
  growth: string;
  icon: React.ElementType;
  tint: string;
};

const TOP_PRODUCTS: Product[] = [
  {
    rank: 1,
    name: "Wireless Earbuds Pro",
    revenue: "₦680K",
    growth: "28.4%",
    icon: HeadphonesIcon,
    tint: "bg-[#efe9db]",
  },
  {
    rank: 2,
    name: "Smart Watch Ultra",
    revenue: "₦420K",
    growth: "24.1%",
    icon: WatchIcon,
    tint: "bg-[#efe9db]",
  },
  {
    rank: 3,
    name: "Power Bank 20000mAh",
    revenue: "₦310K",
    growth: "18.7%",
    icon: BatteryChargingVerticalIcon,
    tint: "bg-[#1c1a16]",
  },
];

const SALES_CHANNELS = [
  { label: "Storefront", pct: 52, color: "#f6b91c" },
  { label: "WhatsApp", pct: 37, color: "#22c55e" },
  { label: "Manual Orders", pct: 11, color: "#3b6cff" },
];

const AI_INSIGHTS = [
  {
    icon: TrendUpIcon,
    iconBg: "bg-[#173023]",
    iconColor: "text-[#22c55e]",
    title: "Product opportunity",
    body: "Your best-selling product is generating strong demand. Consider restocking.",
  },
  {
    icon: LightbulbIcon,
    iconBg: "bg-[#2a2210]",
    iconColor: "text-[#f6b91c]",
    title: "Growth suggestion",
    body: "Run a promotion for low-performing products.",
  },
];

// Shared chart series (7D view) — normalized 0-100
const THIS_PERIOD = [38, 44, 41, 52, 49, 58, 55, 62, 60, 68, 65, 72, 70, 78];
const LAST_PERIOD = [28, 30, 27, 33, 31, 36, 34, 38, 37, 41, 39, 43, 42, 46];
const CHART_LABELS = ["Nov 1", "Nov 8", "Nov 15", "Nov 22", "Nov 30"];

function toPath(points: number[], w: number, h: number) {
  const step = w / (points.length - 1);
  const coords = points.map((p, i) => [i * step, h - (p / 100) * h]);
  let d = `M ${coords[0][0]},${coords[0][1]}`;
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1];
    const [x1, y1] = coords[i];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return { d, last: coords[coords.length - 1] };
}

/* ---------- Small reusable bits ---------- */

function Sparkline({ points, color }: { points: number[]; color: string }) {
  const { d } = toPath(points, 100, 32);
  const gradId = `spark-${color.replace("#", "")}`;
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className="h-9 sm:h-10 w-full"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </linearGradient>
      </defs>
      <path
        d={d}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Donut({
  segments,
  size = 128,
}: {
  segments: { pct: number; color: string }[];
  size?: number;
}) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="-rotate-90 shrink-0"
    >
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#1a1610"
        strokeWidth="11"
      />
      {segments.map((s, i) => {
        const len = (s.pct / 100) * c;
        const currentOffset = segments
          .slice(0, i)
          .reduce((acc, curr) => acc + (curr.pct / 100) * c, 0);
        return (
          <circle
            key={i}
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth="11"
            strokeDasharray={`${len} ${c - len}`}
            strokeDashoffset={-currentOffset}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function Mascot({
  wrapperClassName = "",
  imgClassName = "",
}: {
  wrapperClassName?: string;
  imgClassName?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center ${wrapperClassName}`}
    >
      {/* decorative glow ring, CSS only */}
      <div className="absolute inset-0 -z-10 scale-90 rounded-full bg-[#f6b91c] opacity-25 blur-2xl" />
      <div className="absolute inset-0 -z-10 scale-60 animate-pulse rounded-full bg-[#ffd35c] opacity-20 blur-xl" />
      <img
        src={studioAiMascot}
        alt="Studio AI assistant mascot"
        className={`h-full w-full object-contain drop-shadow-[0_0_24px_rgba(246,185,28,0.5)] ${imgClassName}`}
      />
    </div>
  );
}

function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-[#231e15] bg-[#0c0a07] p-1 shadow-inner">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`rounded-full px-3 sm:px-4 py-1.5 text-[clamp(0.72rem,0.4vw+0.55rem,0.85rem)] font-semibold transition-all active:scale-95 cursor-pointer ${
            value === opt
              ? "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#1a1203] shadow-[0_0_14px_rgba(246,185,28,0.45)]"
              : "text-[#88837a] hover:text-[#c9c3b4]"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

/* ---------- Page sections ---------- */

function StatCard({ stat }: { stat: Stat }) {
  const Icon = stat.icon;
  return (
    <div className="group rounded-2xl border border-[#231e15] bg-[#0d0b08]/90 backdrop-blur-md p-4 sm:p-5 lg:p-6 transition-all duration-300 hover:border-[#f6b91c]/40 hover:shadow-[0_8px_24px_rgba(0,0,0,0.5)] flex flex-col justify-between">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 sm:h-11 w-10 sm:w-11 shrink-0 items-center justify-center rounded-xl shadow-md ${stat.iconBg}`}
        >
          <Icon
            weight="bold"
            className={`h-5 w-5 sm:h-5.5 sm:w-5.5 ${stat.iconColor}`}
          />
        </div>
        <span className="truncate text-[clamp(0.78rem,0.5vw+0.6rem,0.95rem)] font-medium text-[#88837a]">
          {stat.label}
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[clamp(1.5rem,2.2vw+0.8rem,2.5rem)] font-black leading-none tracking-tight text-white truncate">
            {stat.value}
          </p>
          <p className="mt-1.5 flex items-center gap-1 text-[clamp(0.72rem,0.4vw+0.55rem,0.88rem)] font-semibold text-[#22c55e]">
            <TrendUpIcon weight="bold" className="h-3.5 w-3.5" /> {stat.delta}
          </p>
        </div>
        <div className="w-20 sm:w-24 shrink-0 pb-0.5">
          <Sparkline points={stat.points} color={stat.line} />
        </div>
      </div>
    </div>
  );
}

function SalesPerformanceCard() {
  const [metric, setMetric] = useState<"Revenue" | "Orders">("Revenue");
  const [range, setRange] = useState<"7D" | "30D" | "90D">("7D");
  const w = 600;
  const h = 220;
  const thisPath = toPath(THIS_PERIOD, w, h);
  const lastPath = toPath(LAST_PERIOD, w, h);

  return (
    <div className="rounded-3xl border border-[#231e15] bg-[#0d0b08]/90 backdrop-blur-md p-5 sm:p-6 lg:p-7 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex items-center gap-2.5">
          <TrendUpIcon weight="bold" className="h-5 w-5 text-[#f6b91c]" />
          <h3 className="text-[clamp(1.05rem,1.2vw+0.65rem,1.4rem)] font-bold text-white tracking-tight">
            Sales Performance
          </h3>
        </div>
        <button className="hidden items-center gap-1 text-[clamp(0.75rem,0.4vw+0.6rem,0.875rem)] font-semibold text-[#f6b91c] hover:underline lg:flex cursor-pointer">
          View Details <CaretRightIcon weight="bold" className="h-3.5 w-3.5" />
        </button>
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <SegmentedControl
            options={["Revenue", "Orders"] as const}
            value={metric}
            onChange={() => setMetric}
          />
          <SegmentedControl
            options={["7D", "30D", "90D"] as const}
            value={range}
            onChange={() => setRange}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4 text-[clamp(0.72rem,0.4vw+0.55rem,0.85rem)] text-[#c9c3b4]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#f6b91c]" /> This Period
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#6b655a]" /> Last Period
        </span>
      </div>

      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          className="h-44 w-full sm:h-60"
        >
          <defs>
            <linearGradient id="fillGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f6b91c" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f6b91c" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.2, 0.4, 0.6, 0.8].map((g) => (
            <line
              key={g}
              x1="0"
              x2={w}
              y1={h * g}
              y2={h * g}
              stroke="#1b1710"
              strokeWidth="1"
            />
          ))}
          <path
            d={`${thisPath.d} L ${w},${h} L 0,${h} Z`}
            fill="url(#fillGold)"
            stroke="none"
          />
          <path
            d={lastPath.d}
            fill="none"
            stroke="#5c564a"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={thisPath.d}
            fill="none"
            stroke="#f6b91c"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
          <circle
            cx={thisPath.last[0]}
            cy={thisPath.last[1]}
            r="5"
            fill="#f6b91c"
            stroke="#080706"
            strokeWidth="2"
          />
        </svg>
        <div className="pointer-events-none absolute right-2 top-0 rounded-xl border border-[#3a3221] bg-[#13100b]/95 backdrop-blur px-3 py-2 text-right shadow-xl sm:right-4">
          <p className="text-[clamp(0.85rem,0.7vw+0.6rem,1.1rem)] font-bold text-white">
            {metric === "Revenue" ? "₦1.8M" : "214"}
          </p>
          <p className="text-[clamp(0.65rem,0.4vw+0.5rem,0.78rem)] text-[#88837a]">
            Nov 30
          </p>
        </div>
      </div>

      <div className="mt-2 flex justify-between text-[clamp(0.68rem,0.4vw+0.55rem,0.8rem)] text-[#7a7469] px-1">
        {CHART_LABELS.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}

function AiInsightsCard({ variant }: { variant: "desktop" | "mobile" }) {
  if (variant === "mobile") {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-[#3a3221] bg-gradient-to-br from-[#171108] to-[#0d0b08] p-4 sm:p-5 shadow-lg">
        <div className="flex items-center gap-3.5">
          <Mascot wrapperClassName="h-14 sm:h-16 w-20 sm:w-24 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <SparkleIcon weight="fill" className="h-4 w-4 text-[#f6b91c]" />
              <span className="text-[clamp(0.88rem,1vw+0.6rem,1.05rem)] font-bold text-white">
                Studio AI Insights
              </span>
              <span className="rounded-full bg-[#6c3bff] px-2 py-0.5 text-[0.65rem] font-bold text-white">
                AI Powered
              </span>
            </div>
            <p className="mt-1 truncate text-[clamp(0.75rem,0.5vw+0.55rem,0.875rem)] text-[#c9c3b4]">
              Your sales are up by{" "}
              <span className="font-semibold text-[#22c55e]">12.5%</span> this
              period!
            </p>
          </div>
          <button className="shrink-0 rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] px-3.5 py-2 text-[clamp(0.72rem,0.4vw+0.55rem,0.82rem)] font-bold text-[#1a1203] shadow-[0_0_16px_rgba(246,185,28,0.45)] transition-transform active:scale-95 cursor-pointer">
            Get Tips
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#3a3221] bg-gradient-to-br from-[#171108] via-[#120e07] to-[#0d0b08] p-6 lg:p-7 shadow-xl">
      <div className="flex items-center gap-2">
        <SparkleIcon weight="fill" className="h-4 w-4 text-[#f6b91c]" />
        <span className="text-[clamp(0.92rem,0.8vw+0.65rem,1.1rem)] font-bold text-white">
          Studio AI Insights
        </span>
        <span className="rounded-full bg-[#6c3bff] px-2.5 py-0.5 text-[0.65rem] font-bold text-white">
          AI Powered
        </span>
      </div>

      <h4 className="mt-3 text-[clamp(1.15rem,1.4vw+0.65rem,1.5rem)] font-bold leading-snug text-white">
        Your business is showing{" "}
        <span className="text-[#22c55e]">positive growth!</span>
      </h4>

      <p className="mt-2 text-[clamp(0.82rem,0.5vw+0.6rem,0.95rem)] text-[#c9c3b4] leading-relaxed max-w-[280px]">
        Sales increased by{" "}
        <span className="font-semibold text-[#f6b91c]">12.5%</span> compared to
        the previous period.
      </p>

      <Mascot wrapperClassName="absolute -right-3 top-3 h-28 sm:h-32 w-36 sm:w-44 opacity-95 pointer-events-none" />

      <div className="mt-6 space-y-3.5 border-t border-[#231e15] pt-4 flex-1">
        {AI_INSIGHTS.map((ins) => {
          const Icon = ins.icon;
          return (
            <button
              key={ins.title}
              className="flex w-full items-start gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-[#18140c] cursor-pointer"
            >
              <div
                className={`mt-0.5 flex h-7 sm:h-8 w-7 sm:w-8 shrink-0 items-center justify-center rounded-full shadow ${ins.iconBg}`}
              >
                <Icon weight="bold" className={`h-4 w-4 ${ins.iconColor}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[clamp(0.82rem,0.5vw+0.6rem,0.95rem)] font-semibold text-white">
                  {ins.title}
                </p>
                <p className="text-[clamp(0.72rem,0.4vw+0.55rem,0.82rem)] leading-snug text-[#88837a] mt-0.5">
                  {ins.body}
                </p>
              </div>
              <CaretRightIcon
                weight="bold"
                className="mt-1 h-3.5 w-3.5 shrink-0 text-[#6b655a]"
              />
            </button>
          );
        })}
      </div>

      <button className="mt-5 flex items-center justify-center gap-2 rounded-full border border-[#f6b91c] bg-[#f6b91c]/10 py-2.5 text-[clamp(0.78rem,0.5vw+0.55rem,0.9rem)] font-semibold text-[#f6b91c] transition-colors hover:bg-[#f6b91c]/20 active:scale-95 cursor-pointer shadow-sm">
        <span>View Detailed Insights</span>
        <ArrowUpRightIcon weight="bold" className="h-4 w-4" />
      </button>
    </div>
  );
}

function TopProductsCard() {
  return (
    <div className="rounded-3xl border border-[#231e15] bg-[#0d0b08]/90 backdrop-blur-md p-5 sm:p-6 shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <StarIcon weight="fill" className="h-4 w-4 text-[#f6b91c]" />
          <h3 className="text-[clamp(1rem,1vw+0.65rem,1.25rem)] font-bold text-white tracking-tight">
            Top Products
          </h3>
        </div>
        <button className="flex items-center gap-1 text-[clamp(0.75rem,0.4vw+0.55rem,0.85rem)] font-semibold text-[#f6b91c] hover:underline cursor-pointer">
          See all <CaretRightIcon weight="bold" className="h-3 w-3" />
        </button>
      </div>

      <ul className="mt-4 divide-y divide-[#1a1712] flex-1 flex flex-col justify-around">
        {TOP_PRODUCTS.map((p) => {
          const Icon = p.icon;
          return (
            <li
              key={p.rank}
              className="flex items-center gap-3.5 py-3.5 first:pt-1"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f1b14] text-[0.7rem] font-bold text-[#f6b91c]">
                {p.rank}
              </span>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${p.tint}`}
              >
                <Icon
                  weight="fill"
                  className={
                    p.tint.includes("1c1a16")
                      ? "h-5 w-5 text-[#f6b91c]"
                      : "h-5 w-5 text-[#1a1712]"
                  }
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[clamp(0.82rem,0.5vw+0.6rem,0.95rem)] font-semibold text-white">
                  {p.name}
                </p>
                <p className="text-[clamp(0.72rem,0.4vw+0.55rem,0.85rem)] text-[#88837a] mt-0.5">
                  {p.revenue}
                </p>
              </div>
              <span className="flex items-center gap-1 text-[clamp(0.75rem,0.4vw+0.55rem,0.88rem)] font-semibold text-[#22c55e]">
                {p.growth} <TrendUpIcon weight="bold" className="h-3.5 w-3.5" />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CustomerInsightsCard() {
  return (
    <div className="rounded-3xl border border-[#231e15] bg-[#0d0b08]/90 backdrop-blur-md p-5 sm:p-6 shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <UsersIcon weight="fill" className="h-4 w-4 text-[#f6b91c]" />
          <h3 className="text-[clamp(1rem,1vw+0.65rem,1.25rem)] font-bold text-white tracking-tight">
            Customer Insights
          </h3>
        </div>
        <button className="hidden items-center gap-1 text-[clamp(0.75rem,0.4vw+0.55rem,0.85rem)] font-semibold text-[#f6b91c] hover:underline lg:flex cursor-pointer">
          See all <CaretRightIcon weight="bold" className="h-3 w-3" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-5">
        <div className="relative shrink-0">
          <Donut
            segments={[
              { pct: 68, color: "#f6b91c" },
              { pct: 32, color: "#2a261d" },
            ]}
            size={112}
          />
          <span className="absolute inset-0 flex items-center justify-center text-[clamp(1.2rem,1.5vw+0.6rem,1.5rem)] font-extrabold text-white">
            68%
          </span>
        </div>
        <div className="space-y-2 text-[clamp(0.78rem,0.5vw+0.55rem,0.9rem)]">
          <p className="flex items-center gap-2 text-[#c9c3b4]">
            <span className="h-2 w-2 rounded-full bg-[#f6b91c]" /> New Customers{" "}
            <span className="font-semibold text-white">68%</span>
          </p>
          <p className="flex items-center gap-2 text-[#c9c3b4]">
            <span className="h-2 w-2 rounded-full bg-[#2a261d]" /> Returning
            Customers <span className="font-semibold text-white">32%</span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#1a1712] pt-4 text-center">
        <div>
          <p className="text-[clamp(0.92rem,0.8vw+0.65rem,1.15rem)] font-bold text-white">
            32.5%
          </p>
          <p className="text-[clamp(0.65rem,0.4vw+0.5rem,0.78rem)] text-[#88837a] mt-0.5">
            Repeat Rate
          </p>
        </div>
        <div>
          <p className="text-[clamp(0.92rem,0.8vw+0.65rem,1.15rem)] font-bold text-white">
            ₦18,720
          </p>
          <p className="text-[clamp(0.65rem,0.4vw+0.5rem,0.78rem)] text-[#88837a] mt-0.5">
            Avg. Spend
          </p>
        </div>
        <div>
          <p className="text-[clamp(0.92rem,0.8vw+0.65rem,1.15rem)] font-bold text-white">
            1,248
          </p>
          <p className="text-[clamp(0.65rem,0.4vw+0.5rem,0.78rem)] text-[#88837a] mt-0.5">
            Customers
          </p>
        </div>
      </div>
    </div>
  );
}

function SalesChannelsCard() {
  return (
    <div className="rounded-3xl border border-[#231e15] bg-[#0d0b08]/90 backdrop-blur-md p-5 sm:p-6 shadow-xl flex flex-col justify-between">
      <div className="flex items-center gap-2.5">
        <ChartPieSliceIcon weight="fill" className="h-4 w-4 text-[#f6b91c]" />
        <h3 className="text-[clamp(1rem,1vw+0.65rem,1.25rem)] font-bold text-white tracking-tight">
          Sales Channels
        </h3>
      </div>

      <div className="mt-4 flex items-center gap-5">
        <Donut
          segments={SALES_CHANNELS.map((c) => ({ pct: c.pct, color: c.color }))}
          size={112}
        />
        <div className="space-y-2 text-[clamp(0.78rem,0.5vw+0.55rem,0.9rem)]">
          {SALES_CHANNELS.map((c) => (
            <p key={c.label} className="flex items-center gap-2 text-[#c9c3b4]">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: c.color }}
              />{" "}
              {c.label}{" "}
              <span className="font-semibold text-white">{c.pct}%</span>
            </p>
          ))}
        </div>
      </div>

      <p className="mt-5 border-t border-[#1a1712] pt-3.5 text-[clamp(0.72rem,0.4vw+0.55rem,0.85rem)] text-[#88837a] leading-relaxed">
        Storefront continues to be your top performing sales channel.
      </p>

      <button className="mt-3 flex items-center gap-1.5 text-[clamp(0.75rem,0.4vw+0.55rem,0.88rem)] font-semibold text-[#f6b91c] hover:underline cursor-pointer">
        View Details <CaretRightIcon weight="bold" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function PageHeader() {
  const [range, setRange] = useState("Last 30 days");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between pt-1">
      <div className="flex items-start gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd35c] to-[#f6b91c] shadow-[0_0_24px_rgba(246,185,28,0.4)]">
          <TrendUpIcon weight="bold" className="h-6 w-6 text-[#1a1203]" />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[clamp(1.4rem,2.5vw+0.6rem,2.4rem)] font-black leading-tight text-white tracking-tight">
              Analytics &amp; Insights
            </h1>
            <SoonPill />
          </div>
          <p className="mt-1 max-w-xl text-[clamp(0.82rem,0.7vw+0.55rem,1.05rem)] text-[#9e988d] leading-relaxed">
            Understand your store&apos;s performance and discover opportunities
            to grow.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2.5 self-start lg:self-auto shrink-0">
        <div className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full border border-[#231e15] bg-[#0d0b08]/90 px-4 py-2.5 text-[clamp(0.75rem,0.5vw+0.55rem,0.88rem)] font-medium text-white transition-colors hover:border-[#3a3221] active:scale-95 cursor-pointer shadow-sm"
          >
            {range}{" "}
            <CaretDownIcon
              weight="bold"
              className="h-3.5 w-3.5 text-[#88837a]"
            />
          </button>
          {open && (
            <div className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-xl border border-[#231e15] bg-[#110f0c] shadow-2xl">
              {["Last 7 days", "Last 30 days", "Last 90 days"].map((o) => (
                <button
                  key={o}
                  onClick={() => {
                    setRange(o);
                    setOpen(false);
                  }}
                  className="block w-full px-4 py-2.5 text-left text-xs sm:text-sm text-[#c9c3b4] hover:bg-[#1a1712] cursor-pointer"
                >
                  {o}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          aria-label="Export report"
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] px-4 sm:px-5 py-2.5 text-[clamp(0.75rem,0.5vw+0.55rem,0.88rem)] font-bold text-[#1a1203] shadow-[0_0_20px_rgba(246,185,28,0.4)] transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          <DownloadSimpleIcon weight="bold" className="h-4 w-4" />
          <span>Export Report</span>
        </button>
      </div>
    </div>
  );
}

/* ---------- Default export with SideNavbar, Header & Ambient Radial Glows ---------- */

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen xl:h-screen w-full bg-[#060504] text-[#f5f1e6] flex font-sans antialiased selection:bg-[#f6b91c]/30 selection:text-[#f6b91c] xl:overflow-hidden">
      {/* ─── Sidebar ─── */}
      <SideNavbar />

      {/* ─── Main Content Column ─── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen xl:h-screen xl:overflow-hidden">
        {/* Top Navbar Header */}
        <Header />

        {/* ─── Main Content Body ─── */}
        <main className="flex-1 overflow-y-auto bg-[#080706] p-3.5 sm:p-5 lg:p-7 xl:p-8 text-[#c9c3b4] dash-scrollbar">
          <div className="w-full max-w-[1600px] 2xl:max-w-[1680px] mx-auto space-y-6">
            <PageHeader />

            {/* Wrapped in ComingSoon component */}
            <ComingSoon
              title="Analytics & Insights"
              description="Deeper revenue breakdowns, predictive analytics, and automated conversion insights are on the way. Be the first to know when it launches."
            >
              <div className="space-y-6">
                {/* Stat cards: 2x2 on mobile, 4-across on desktop */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5">
                  {STATS.map((s) => (
                    <StatCard key={s.id} stat={s} />
                  ))}
                </div>

                {/* Desktop: chart + AI insights side by side */}
                <div className="hidden gap-5 lg:grid lg:grid-cols-[2fr_1fr]">
                  <SalesPerformanceCard />
                  <AiInsightsCard variant="desktop" />
                </div>
                <div className="hidden gap-5 lg:grid lg:grid-cols-3">
                  <TopProductsCard />
                  <CustomerInsightsCard />
                  <SalesChannelsCard />
                </div>

                {/* Mobile: single column, AI insights as a compact banner */}
                <div className="space-y-4 lg:hidden">
                  <SalesPerformanceCard />
                  <TopProductsCard />
                  <CustomerInsightsCard />
                  <AiInsightsCard variant="mobile" />
                  <SalesChannelsCard />
                </div>
              </div>
            </ComingSoon>
          </div>
        </main>
      </div>
    </div>
  );
}
