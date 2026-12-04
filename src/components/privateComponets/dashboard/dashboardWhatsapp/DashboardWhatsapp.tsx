import {
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  BellRingingIcon,
  BookOpenIcon,
  CaretRightIcon,
  ChartBarIcon,
  ChatCircleDotsIcon,
  GearSixIcon,
  LockSimpleIcon,
  CheckCircleIcon,
  LightningIcon,
  ShoppingBagIcon,
  TrendUpIcon,
  UserIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import Header from "../dashboardHome/Header";
import { SideNavbar } from "../dashboardHome/SideNavbar";
import { Sparkline } from "../dashboardHome/mainContent/sparklinesGraph";

const robot = "/whatsapp-robot.png";

const stats = [
  {
    label: "Total Inquiries",
    value: "248",
    trend: "+18%",
    up: true,
    icon: ChatCircleDotsIcon,
    c: "#f6b91c",
    sparkData: [12, 14, 18, 15, 22, 28, 25, 35, 42, 48],
  },
  {
    label: "Confirmed Orders",
    value: "64",
    trend: "+22%",
    up: true,
    icon: ShoppingBagIcon,
    c: "#22c55e",
    sparkData: [4, 8, 7, 12, 10, 15, 18, 22, 26, 30],
  },
  {
    label: "WhatsApp Sales",
    value: "₦485K",
    trend: "+27%",
    up: true,
    icon: null,
    c: "#3b6cff",
    sparkData: [50, 75, 60, 110, 95, 140, 180, 210, 250],
  },
  {
    label: "Awaiting Attention",
    value: "12",
    trend: "-14%",
    up: false,
    icon: BellRingingIcon,
    c: "#ef4444",
    sparkData: [28, 24, 26, 20, 22, 18, 16, 14, 12],
  },
];

const actions = [
  {
    title: "View Conversations",
    sub: "Check and respond to messages",
    icon: ChatCircleDotsIcon,
  },
  {
    title: "Update Knowledge Base",
    sub: "Teach your assistant more",
    icon: BookOpenIcon,
  },
  {
    title: "Create Automation",
    sub: "Set up smart replies",
    icon: LightningIcon,
  },
  {
    title: "View Analytics",
    sub: "Track performance",
    icon: ChartBarIcon,
  },
];

const chats = [
  {
    name: "Amaka",
    unread: 1,
    msg: "How much is this shoe?",
    time: "2m ago",
    status: "Handled",
    av: "A",
    bg: "bg-[#5d46e2]",
  },
  {
    name: "Guest Customer",
    unread: 0,
    msg: "Do you have this in black?",
    time: "5m ago",
    status: "Pending",
    av: "user",
    bg: "bg-[#3a3a3f]",
  },
  {
    name: "David",
    unread: 0,
    msg: "Can I get this delivered to Abuja?",
    time: "8m ago",
    status: "Handled",
    av: "wa",
    bg: "bg-[#16a34a]",
  },
  {
    name: "Kemi",
    unread: 0,
    msg: "What's the price?",
    time: "12m ago",
    status: "Pending",
    av: "K",
    bg: "bg-[#5d46e2]",
  },
];

const yLabels = ["300", "200", "100", "0"];
const xLabels = ["Nov 1", "Nov 8", "Nov 15", "Nov 22", "Nov 30"];

export default function WhatsAppAssistantPage() {
  const [active, setActive] = useState(true);
  const [notify, setNotify] = useState(false);

  return (
    <div className="min-h-screen xl:h-screen w-full bg-[#080706] text-[#f5f1e6] flex font-sans antialiased selection:bg-[#f6b91c]/30 selection:text-[#f6b91c] xl:overflow-hidden">
      {/* ─── Sidebar ─── */}
      <SideNavbar />

      {/* ─── Main Content Column ─── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen xl:h-screen xl:overflow-hidden">
        {/* Top Navbar Header */}
        <Header />

        {/* ─── Main Content Body with Smooth Scrollbar ─── */}
        <main className="flex-1 overflow-y-auto bg-[#080706] text-white px-4 sm:px-6 lg:px-8 py-5 lg:py-6 dash-scrollbar">
          <div className="w-full max-w-[1600px] 2xl:max-w-[1680px] mx-auto flex flex-col gap-5 sm:gap-6">
            
            {/* Title row */}
            <div className="relative">
              {/* Mobile robot */}
              <div className="lg:hidden absolute -right-3 -top-5 w-[52%] max-w-[300px] aspect-[9/7] pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(246,185,28,0.28),transparent)]" />
                <div className="absolute left-[2%] right-0 top-[44%] bottom-[8%] -rotate-[10deg] rounded-[50%] border-[3px] border-[#f6b91c] shadow-[0_0_20px_rgba(246,185,28,0.8),inset_0_0_20px_rgba(246,185,28,0.5)] opacity-80" />
                <img
                  src={robot}
                  alt="WhatsApp AI assistant mascot"
                  className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_12px_28px_rgba(246,185,28,0.35)]"
                />
              </div>

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex flex-col gap-3 max-w-[58%] lg:max-w-none min-w-0">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <span className="w-[clamp(40px,12vw,48px)] h-[clamp(40px,12vw,48px)] sm:w-[70px] sm:h-[70px] rounded-2xl bg-gradient-to-br from-[#2fd36b] to-[#0e9f45] grid place-items-center shrink-0 shadow-[0_8px_30px_rgba(34,197,94,0.35)]">
                      <WhatsappLogoIcon size={34} weight="fill" className="text-white" />
                    </span>
                    <div className="min-w-0">
                      <h1 className="text-[clamp(22px,6.8vw,26px)] sm:text-[32px] font-bold tracking-tight leading-[1.05] lg:leading-tight">
                        WhatsApp Assistant
                      </h1>
                      <p className="hidden lg:block text-[#c9c3b4] text-base">
                        Automate responses, handle inquiries and turn more chats into sales.
                      </p>
                    </div>
                  </div>
                  <p className="lg:hidden text-[#c9c3b4] text-[clamp(11px,3.3vw,14px)] sm:text-base leading-snug">
                    Automate responses, handle inquiries and turn more chats into sales.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActive(!active)}
                  className={`self-start hidden lg:flex items-center gap-3 rounded-full border pl-4 pr-2 py-2 cursor-pointer transition-colors ${
                    active
                      ? "border-[#22c55e]/40 bg-[#052e16]/40 text-[#4ade80] lg:border-[#231e15] lg:bg-[#0d0b08] lg:text-white"
                      : "border-[#231e15] bg-[#0d0b08] text-[#a89f88] lg:text-white"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      active
                        ? "bg-[#22c55e] shadow-[0_0_8px_#22c55e]"
                        : "bg-[#6a6456]"
                    }`}
                  />
                  <span className="text-sm font-semibold">
                    {active ? "Assistant is Active" : "Assistant is Paused"}
                  </span>
                  <span
                    className={`w-12 h-7 rounded-full p-0.5 flex transition-colors ${
                      active
                        ? "bg-[#22c55e] lg:bg-[#f6b91c] justify-end"
                        : "bg-[#2a261d] justify-start"
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-white shadow" />
                  </span>
                </button>
                <button
                  type="button"
                  className="lg:hidden self-start inline-flex items-center gap-2 bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold rounded-full py-2.5 px-4 text-[clamp(12px,3.5vw,15px)] active:scale-95 transition-transform cursor-pointer"
                >
                  <GearSixIcon size={18} weight="bold" />
                  Manage Assistant Settings
                  <ArrowRightIcon size={16} weight="bold" />
                </button>
              </div>
            </div>

            {/* Stats using Sparkline */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
              {stats.map((s) => {
                const Ico = s.icon;
                const gradId = `spark-${s.label.replace(/\s+/g, "")}`;
                return (
                  <div
                    key={s.label}
                    className="relative overflow-hidden rounded-2xl border p-3 sm:p-5 min-h-[96px] sm:min-h-[130px] transition-all hover:scale-[1.01]"
                    style={{
                      borderColor: `${s.c}40`,
                      background: `radial-gradient(120% 120% at 0% 0%, ${s.c}22 0%, #0d0b08 60%)`,
                    }}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-4 relative z-10">
                      <span
                        className="w-9 h-9 sm:w-14 sm:h-14 [&>svg]:w-5 [&>svg]:h-5 sm:[&>svg]:w-7 sm:[&>svg]:h-7 rounded-full grid place-items-center shrink-0"
                        style={{ background: `${s.c}2e`, color: s.c }}
                      >
                        {Ico ? (
                          <Ico size={28} weight="fill" />
                        ) : (
                          <span className="text-base sm:text-2xl font-bold">₦</span>
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[clamp(20px,6vw,34px)] font-bold leading-none">
                          {s.value}
                        </div>
                        <div className="text-[clamp(10px,3vw,14px)] text-[#e5e0d2] mt-1 sm:mt-1.5 leading-tight">
                          {s.label}
                        </div>
                        <div
                          className={`text-[clamp(10px,3vw,14px)] font-semibold mt-0.5 sm:mt-1 flex items-center gap-1 ${
                            s.up ? "text-[#22c55e]" : "text-[#ef4444]"
                          }`}
                        >
                          {s.up ? (
                            <ArrowUpIcon size={14} weight="bold" />
                          ) : (
                            <ArrowDownIcon size={14} weight="bold" />
                          )}
                          {s.trend}
                        </div>
                      </div>
                    </div>

                    {/* Sparkline from sparklinesGraph.tsx */}
                    <div className="absolute right-0 bottom-0 w-[45%] sm:w-[55%] h-[42px] sm:h-[55px] pointer-events-none overflow-hidden opacity-85">
                      <Sparkline
                        data={s.sparkData}
                        color={s.c}
                        gradientId={gradId}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ───────── Mobile / tablet layout (below lg) ───────── */}
            <div className="lg:hidden flex flex-col gap-5">
              {/* Quick Actions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="flex items-center gap-2 text-[clamp(16px,5vw,20px)] font-bold">
                    <LightningIcon size={26} weight="fill" className="text-[#f6b91c]" />
                    Quick Actions
                  </h3>
                  <button
                    type="button"
                    className="text-[#f6b91c] text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    See all <ArrowRightIcon size={16} weight="bold" />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {actions.map((a) => {
                    const Ico = a.icon;
                    return (
                      <button
                        key={a.title}
                        type="button"
                        className="flex flex-col items-center gap-2 rounded-2xl border border-[#f6b91c]/30 bg-gradient-to-b from-[#1b1409] to-[#0d0b08] px-1 py-3 text-center text-[clamp(9px,2.8vw,12px)] sm:text-sm leading-tight text-white cursor-pointer active:scale-95 transition-transform"
                      >
                        <Ico
                          size={28}
                          weight="fill"
                          className="text-[#f6b91c] w-[clamp(20px,6vw,28px)] h-[clamp(20px,6vw,28px)]"
                        />
                        <span>{a.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recent Conversations */}
              <div className="rounded-3xl border border-[#f6b91c]/25 bg-gradient-to-b from-[#16110a] to-[#0d0b08] p-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#2a2112]">
                  <h3 className="flex items-center gap-2 text-[clamp(14px,4.6vw,18px)] font-bold">
                    <ChatCircleDotsIcon size={26} className="text-[#f6b91c]" />
                    Recent Conversations
                  </h3>
                  <span className="flex items-center gap-2 rounded-full bg-[#22c55e]/15 text-[#4ade80] text-sm font-semibold px-3 py-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" /> Live
                  </span>
                </div>
                <div className="divide-y divide-[#2a2112]">
                  {chats.slice(0, 3).map((c) => (
                    <div key={c.name} className="flex items-center gap-3.5 py-3.5 cursor-pointer">
                      <span
                        className={`w-[clamp(40px,12vw,48px)] h-[clamp(40px,12vw,48px)] rounded-full grid place-items-center text-white font-bold text-lg shrink-0 ${c.bg}`}
                      >
                        {c.av === "user" ? (
                          <UserIcon size={26} weight="fill" className="text-[#d4d4d8]" />
                        ) : c.av === "wa" ? (
                          <WhatsappLogoIcon size={30} weight="fill" />
                        ) : (
                          c.av
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold truncate">{c.name}</div>
                        <div className="text-[clamp(11px,3.3vw,14px)] text-[#c9c3b4] truncate">
                          {c.msg}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-xs text-[#a89f88]">{c.time}</span>
                        {c.unread > 0 && (
                          <span className="w-6 h-6 rounded-full bg-[#16a34a] text-xs font-bold grid place-items-center">
                            {c.unread}
                          </span>
                        )}
                      </div>
                      <CaretRightIcon size={20} className="text-white shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero + Quick actions (desktop) */}
            <div className="hidden lg:grid grid-cols-1 xl:grid-cols-[5fr_2fr] gap-4">
              <div
                className="relative overflow-hidden rounded-3xl border border-[#f6b91c]/30 min-h-[330px] lg:min-h-[330px]"
                style={{
                  background:
                    "radial-gradient(60% 90% at 78% 50%, rgba(246,185,28,0.22) 0%, rgba(246,185,28,0.05) 45%, #0c0a07 75%)",
                }}
              >
                <div className="relative z-10 p-6 sm:p-8 max-w-full md:max-w-[58%] flex flex-col h-full justify-center">
                  <span className="self-start rounded-full border border-[#f6b91c]/50 bg-[#f6b91c]/10 text-[#f6b91c] text-sm font-semibold px-4 py-1.5 mb-5">
                    Smart. Fast. Always On.
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold leading-[1.15] tracking-tight">
                    Your AI Sales Assistant
                    <br />
                    is working <span className="text-[#f6b91c]">24/7!</span>
                  </h2>
                  <p className="text-[#c9c3b4] text-sm sm:text-base mt-4 max-w-[420px] leading-relaxed">
                    Answer customer questions, recommend products and help close more
                    sales — automatically.
                  </p>
                  <button
                    type="button"
                    className="mt-6 self-start inline-flex items-center gap-2.5 bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold rounded-full py-3 px-6 text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(246,185,28,0.35)] active:scale-95 cursor-pointer"
                  >
                    <GearSixIcon size={20} weight="bold" />
                    Manage Assistant Settings
                    <ArrowRightIcon size={18} weight="bold" />
                  </button>
                </div>

                {/* Robot + orbit ring */}
                <div className="hidden md:block absolute right-0 top-0 h-full w-[48%] pointer-events-none">
                  <div className="absolute left-[8%] right-[2%] top-[22%] bottom-[10%] -rotate-[8deg] rounded-[50%] border-[3px] border-[#f6b91c] shadow-[0_0_28px_rgba(246,185,28,0.8),inset_0_0_28px_rgba(246,185,28,0.5)] opacity-80" />
                  <img
                    src={robot}
                    alt="WhatsApp AI assistant mascot"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[52%] w-[92%] max-h-[105%] object-contain drop-shadow-[0_18px_40px_rgba(246,185,28,0.35)]"
                  />
                  <span className="absolute left-[6%] top-[26%] text-[#f6b91c] text-xl">✦</span>
                  <span className="absolute right-[10%] top-[10%] text-[#f6b91c] text-xs">✦</span>
                  <span className="absolute right-[4%] bottom-[28%] text-[#f6b91c] text-sm">✦</span>
                  <span className="absolute left-[2%] bottom-[16%] text-[#f6b91c] text-base">✦</span>
                </div>
              </div>

              <div className="rounded-3xl border border-[#231e15] bg-[#0d0b08] p-5 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg sm:text-xl font-bold">Quick Actions</h3>
                  <button
                    type="button"
                    className="text-[#f6b91c] text-sm font-medium flex items-center gap-1.5 cursor-pointer hover:opacity-80"
                  >
                    See all <ArrowRightIcon size={15} weight="bold" />
                  </button>
                </div>
                <div className="flex flex-col gap-3 flex-1 justify-between">
                  {actions.map((a) => {
                    const Ico = a.icon;
                    return (
                      <button
                        key={a.title}
                        type="button"
                        className="group flex items-center gap-3.5 rounded-xl border border-[#231e15] bg-[#110f0c] hover:border-[#f6b91c]/50 px-4 py-3 text-left transition-colors cursor-pointer flex-1"
                      >
                        <span className="text-[#f6b91c] shrink-0">
                          <Ico size={28} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm sm:text-[15px] font-semibold truncate">
                            {a.title}
                          </span>
                          <span className="block text-xs text-[#88837a] truncate">
                            {a.sub}
                          </span>
                        </span>
                        <CaretRightIcon
                          size={18}
                          className="text-[#b0aaa0] group-hover:text-[#f6b91c] shrink-0"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Conversations + Performance */}
            <div className="grid grid-cols-1 xl:grid-cols-[4fr_5fr] gap-4">
              <div className="hidden lg:block rounded-3xl border border-[#231e15] bg-[#0d0b08] p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="flex items-center gap-3 text-lg font-bold">
                    <span className="w-3 h-3 rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e]" />
                    Recent Conversations
                  </h3>
                  <button
                    type="button"
                    className="text-[#f6b91c] text-sm font-medium flex items-center gap-1.5 cursor-pointer hover:opacity-80"
                  >
                    See all <ArrowRightIcon size={15} weight="bold" />
                  </button>
                </div>
                <div className="divide-y divide-[#1a1712]">
                  {chats.map((c) => (
                    <div
                      key={c.msg}
                      className="flex items-center gap-3.5 py-3 cursor-pointer hover:bg-[#110f0c] -mx-2 px-2 rounded-xl transition-colors"
                    >
                      <span
                        className={`w-11 h-11 rounded-full grid place-items-center text-white font-bold text-lg shrink-0 ${c.bg}`}
                      >
                        {c.av === "user" ? (
                          <UserIcon size={24} weight="fill" className="text-[#b8b8bd]" />
                        ) : c.av === "wa" ? (
                          <WhatsappLogoIcon size={26} weight="fill" />
                        ) : (
                          c.av
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-[15px] font-semibold truncate">
                          {c.msg}
                        </div>
                        <div className="text-xs text-[#88837a]">{c.time}</div>
                      </div>
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs sm:text-sm font-medium shrink-0 ${
                          c.status === "Handled"
                            ? "bg-[#22c55e]/15 text-[#4ade80]"
                            : "bg-[#f6b91c]/15 text-[#f6b91c]"
                        }`}
                      >
                        {c.status}
                      </span>
                      <CaretRightIcon size={18} className="text-[#b0aaa0] shrink-0" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative rounded-3xl border border-[#231e15] bg-[#0d0b08] p-4 sm:p-5 overflow-hidden">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="flex items-center gap-2.5 text-[clamp(15px,4.6vw,18px)] font-bold">
                    <TrendUpIcon size={24} weight="bold" className="text-[#f6b91c]" />
                    Performance Overview
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f6b91c]/40 bg-[#f6b91c]/10 text-[#f6b91c] text-[11px] sm:text-xs font-semibold uppercase tracking-wider px-2.5 py-1 shrink-0">
                    <LockSimpleIcon size={13} weight="fill" /> Soon
                  </span>
                </div>

                <div className="relative min-h-[250px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none blur-[3px] opacity-50"
                  >
                    <div className="flex items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-[#d4cfc5] mb-3">
                      {[
                        ["Inquiries", "#f6b91c"],
                        ["Orders", "#22c55e"],
                        ["Sales", "#3b6cff"],
                      ].map(([n, c]) => (
                        <span key={n} className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ background: c }}
                          />{" "}
                          {n}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <div className="flex flex-col justify-between text-xs text-[#d4cfc5] h-[130px] sm:h-[190px] pr-1 text-right">
                        {yLabels.map((l) => (
                          <span key={l}>{l}</span>
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="relative h-[130px] sm:h-[190px]">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="absolute left-0 right-0 border-t border-[#1a1712]"
                              style={{ top: `${(i / 3) * 100}%` }}
                            />
                          ))}
                          <svg
                            viewBox="0 0 600 200"
                            preserveAspectRatio="none"
                            className="absolute inset-0 w-full h-full overflow-visible"
                          >
                            <path
                              d="M0,105 C50,90 90,70 150,78 S230,100 290,66 S380,50 440,62 S520,36 600,20"
                              fill="none"
                              stroke="#f6b91c"
                              strokeWidth="2.5"
                              vectorEffect="non-scaling-stroke"
                            />
                            <path
                              d="M0,140 C50,135 90,120 150,128 S240,140 300,110 S380,100 440,108 S530,84 600,70"
                              fill="none"
                              stroke="#22c55e"
                              strokeWidth="2.5"
                              vectorEffect="non-scaling-stroke"
                            />
                            <path
                              d="M0,176 C60,170 100,175 160,166 S250,176 310,160 S380,158 440,150 S530,148 600,150"
                              fill="none"
                              stroke="#3b6cff"
                              strokeWidth="2.5"
                              vectorEffect="non-scaling-stroke"
                            />
                          </svg>
                          {/* marker line + dots at Nov 22 */}
                          <div
                            className="absolute top-0 bottom-0 w-px bg-white/25"
                            style={{ left: "75%" }}
                          />
                          <span
                            className="absolute w-2.5 h-2.5 rounded-full bg-[#f6b91c] -translate-x-1/2 -translate-y-1/2"
                            style={{ left: "75%", top: "27%" }}
                          />
                          <span
                            className="absolute w-2.5 h-2.5 rounded-full bg-[#22c55e] -translate-x-1/2 -translate-y-1/2"
                            style={{ left: "75%", top: "49%" }}
                          />
                          <span
                            className="absolute w-2.5 h-2.5 rounded-full bg-[#3b6cff] -translate-x-1/2 -translate-y-1/2"
                            style={{ left: "75%", top: "78%" }}
                          />
                          <div
                            className="absolute -top-1 rounded-xl border border-[#2a2519] bg-[#0b0906]/95 backdrop-blur px-3 py-2 text-xs leading-relaxed shadow-xl"
                            style={{ left: "calc(75% - 150px)" }}
                          >
                            <div className="mb-1 text-[#e5e0d2]">Nov 24</div>
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-[#f6b91c]" />
                              Inquiries: 276
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
                              Orders: 98
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-[#3b6cff]" />
                              Sales: ₦420K
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-between text-xs text-[#d4cfc5] mt-2">
                          {xLabels.map((l) => (
                            <span key={l}>{l}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Coming soon lock */}
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center gap-2.5 px-4 rounded-2xl bg-gradient-to-b from-[#0d0b08]/20 via-[#0d0b08]/60 to-[#0d0b08]/80">
                    <span className="relative grid place-items-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#ffd35c] to-[#f6b91c] text-[#161100] shadow-[0_0_32px_rgba(246,185,28,0.45)]">
                      <span className="absolute -inset-1.5 rounded-full border border-[#f6b91c]/30" />
                      <LockSimpleIcon size={24} weight="fill" />
                    </span>
                    <div className="text-[clamp(14px,4.2vw,18px)] font-bold">
                      Coming Soon
                    </div>
                    <p className="text-[clamp(11px,3.2vw,14px)] text-[#c9c3b4] max-w-[300px] leading-snug">
                      Deeper performance insights, with inquiries, orders and sales
                      trends in one view, are on the way.
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotify(!notify)}
                      className={`mt-1 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[clamp(11px,3.2vw,14px)] font-bold transition-all cursor-pointer active:scale-95 ${
                        notify
                          ? "bg-[#22c55e]/15 text-[#4ade80] border border-[#22c55e]/40"
                          : "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100]"
                      }`}
                    >
                      {notify ? (
                        <CheckCircleIcon size={16} weight="fill" />
                      ) : (
                        <BellRingingIcon size={16} weight="bold" />
                      )}
                      {notify ? "You’re on the list" : "Notify me"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Growth banner (mobile) */}
            <div className="lg:hidden rounded-3xl p-[1px] bg-gradient-to-br from-[#f6b91c]/70 via-[#f6b91c]/10 to-[#f6b91c]/40 shadow-[0_10px_40px_rgba(246,185,28,0.12)]">
              <div className="relative overflow-hidden rounded-[23px] bg-[#0c0a07] p-3.5 sm:p-5 flex items-center gap-3">
                <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-[#f6b91c]/20 blur-3xl pointer-events-none" />
                <svg
                  viewBox="0 0 200 60"
                  preserveAspectRatio="none"
                  className="absolute right-0 bottom-0 w-[60%] h-[55%] opacity-30 pointer-events-none"
                >
                  <defs>
                    <linearGradient id="bn" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#f6b91c" stopOpacity="0.5" />
                      <stop offset="1" stopColor="#f6b91c" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,50 C30,48 50,40 80,36 S130,28 150,16 S185,6 200,2 L200,60 L0,60Z"
                    fill="url(#bn)"
                  />
                  <path
                    d="M0,50 C30,48 50,40 80,36 S130,28 150,16 S185,6 200,2"
                    fill="none"
                    stroke="#f6b91c"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="relative shrink-0 w-[clamp(38px,11vw,48px)] h-[clamp(38px,11vw,48px)] rounded-xl bg-gradient-to-br from-[#f6b91c]/25 to-[#f6b91c]/5 border border-[#f6b91c]/30 grid place-items-center text-[#f6b91c]">
                  <TrendUpIcon size={24} weight="bold" />
                </span>
                <div className="relative min-w-0 flex-1">
                  <div className="text-[clamp(9px,2.6vw,11px)] font-semibold uppercase tracking-[0.14em] text-[#f6b91c]/80">
                    AI Insight
                  </div>
                  <div className="font-bold leading-snug text-[clamp(13px,3.9vw,17px)] mt-0.5">
                    Your AI Sales Assistant is helping you{" "}
                    <span className="bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] bg-clip-text text-transparent">
                      grow!
                    </span>
                  </div>
                  <div className="mt-1.5 text-[clamp(10px,2.9vw,13px)] text-[#a89f88] leading-relaxed">
                    Sales from WhatsApp are up by{" "}
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#22c55e]/15 text-[#4ade80] font-semibold px-2 py-0.5 align-middle">
                      <ArrowUpIcon size={11} weight="bold" />
                      27%
                    </span>{" "}
                    this week.
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="View details"
                  className="relative shrink-0 inline-flex items-center justify-center gap-1.5 h-10 w-10 sm:w-auto sm:px-4 rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold text-sm cursor-pointer active:scale-95 transition-transform"
                >
                  <span className="hidden sm:inline">View Details</span>
                  <ArrowRightIcon size={16} weight="bold" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
