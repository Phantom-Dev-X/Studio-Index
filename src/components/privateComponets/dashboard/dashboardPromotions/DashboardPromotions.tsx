import { useState } from "react";
import Header from "../dashboardHome/Header";
import { SideNavbar } from "../dashboardHome/SideNavbar";
import ComingSoon, { SoonPill } from "../shared/ComingSoon";
import {
  TagIcon,
  PercentIcon,
  GiftIcon,
  TrendUpIcon,
  TicketIcon,
  MegaphoneIcon,
  CopyIcon,
  CheckIcon,
  PlusIcon,
  ClockIcon,
  UsersThreeIcon,
  SparkleIcon,
} from "@phosphor-icons/react";

type PromoCampaign = {
  id: string;
  code: string;
  type: string;
  discount: string;
  minSpend?: string;
  usageCount: number;
  usageLimit?: number;
  status: "Active" | "Scheduled" | "Flash Sale" | "Expired";
  expiry: string;
  badgeColor: string;
};

const PROMO_CAMPAIGNS: PromoCampaign[] = [
  {
    id: "1",
    code: "LUXURY20",
    type: "Percentage Discount",
    discount: "20% OFF",
    minSpend: "₦50,000",
    usageCount: 184,
    usageLimit: 500,
    status: "Active",
    expiry: "Expires in 4 days",
    badgeColor: "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30",
  },
  {
    id: "2",
    code: "FIRST5K",
    type: "Fixed Amount Voucher",
    discount: "₦5,000 OFF",
    minSpend: "₦25,000",
    usageCount: 142,
    status: "Active",
    expiry: "No expiration",
    badgeColor: "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30",
  },
  {
    id: "3",
    code: "BOGO-GOLD",
    type: "Bundle & Save",
    discount: "Buy 2 Get 1 Free",
    minSpend: "Selected Chains",
    usageCount: 68,
    usageLimit: 100,
    status: "Flash Sale",
    expiry: "Ends in 12 hours",
    badgeColor: "bg-[#f6b91c]/15 text-[#f6b91c] border-[#f6b91c]/30",
  },
  {
    id: "4",
    code: "VIP-BLACK",
    type: "Exclusive VIP Tier",
    discount: "30% OFF",
    minSpend: "₦150,000",
    usageCount: 0,
    usageLimit: 50,
    status: "Scheduled",
    expiry: "Starts Dec 1, 2026",
    badgeColor: "bg-[#3b82f6]/15 text-[#3b82f6] border-[#3b82f6]/30",
  },
  {
    id: "5",
    code: "RECOVER10",
    type: "Automated WhatsApp Bot",
    discount: "10% OFF",
    minSpend: "Abandoned Cart",
    usageCount: 92,
    status: "Active",
    expiry: "Automated trigger",
    badgeColor: "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30",
  },
];

export default function DashboardPromotions() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<"All" | "Active" | "Scheduled">("All");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon code "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredCampaigns =
    activeFilter === "All"
      ? PROMO_CAMPAIGNS
      : activeFilter === "Active"
      ? PROMO_CAMPAIGNS.filter((c) => c.status === "Active" || c.status === "Flash Sale")
      : PROMO_CAMPAIGNS.filter((c) => c.status === "Scheduled");

  return (
    <div className="min-h-screen xl:h-screen w-full bg-[#070707] text-[#f5f1e6] flex font-sans antialiased selection:bg-[#f6b91c]/30 selection:text-[#f6b91c] overflow-x-hidden xl:overflow-hidden">
      {/* ─── Sidebar ─── */}
      <SideNavbar />

      {/* ─── Main Content Column ─── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen xl:h-screen xl:overflow-hidden overflow-x-hidden">
        {/* Top Navbar Header */}
        <Header />

        {/* ─── Main Content Body ─── */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#070707] relative p-3.5 sm:p-5 lg:p-7 xl:p-8 dash-scrollbar">
          {/* Subtle Ambient Radial Lighting clipped within container */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] max-w-full h-[550px] bg-[radial-gradient(ellipse_at_top,rgba(246,185,28,0.13),transparent_70%)]" />
            <div className="absolute top-1/3 right-0 w-[550px] max-w-[70vw] h-[400px] bg-[radial-gradient(circle_at_center,rgba(246,185,28,0.05),transparent_65%)]" />
            <div className="absolute bottom-10 left-0 w-[450px] max-w-[70vw] h-[350px] bg-[radial-gradient(circle_at_center,rgba(246,185,28,0.04),transparent_65%)]" />
          </div>

          <div className="w-full max-w-[1550px] 2xl:max-w-[1650px] mx-auto space-y-6 relative z-10">
            {/* ─── 1. Page Header Row ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none">
                    Promotions & Discounts
                  </h1>
                  <SoonPill />
                </div>
                <p className="text-xs sm:text-sm text-[#88837a] mt-1.5">
                  Create and manage discount codes, flash sales, automated rewards, and influencer affiliate perks.
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => showToast("Promotion builder will launch soon!")}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold text-xs shadow-[0_4px_16px_rgba(246,185,28,0.25)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  <PlusIcon size={15} weight="bold" />
                  <span>Create Promotion</span>
                </button>
              </div>
            </div>

            {/* ─── 2. Full Page Content Wrapped in Coming Soon ─── */}
            <ComingSoon
              title="Promotions & Marketing Engine"
              description="Custom discount builders, automated checkout popups, tiered bundle offers, and influencer tracking links are on the way."
              onNotify={() => showToast("You'll be notified when the Promotions engine launches!")}
            >
              <div className="space-y-6">
                {/* ─── Stats Cards (4-across) ─── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                  {/* Active Campaigns */}
                  <div className="rounded-2xl border border-[#231e15] bg-[#110f0c] p-4 sm:p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#88837a]">Active Campaigns</span>
                      <div className="w-10 h-10 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center">
                        <TagIcon size={20} weight="bold" />
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl sm:text-3xl font-black text-white leading-none">4 Live</p>
                      <p className="text-[11px] font-semibold text-[#f6b91c] mt-1.5 flex items-center gap-1">
                        <SparkleIcon size={12} weight="fill" />
                        <span>2 scheduled for next week</span>
                      </p>
                    </div>
                  </div>

                  {/* Promo Revenue */}
                  <div className="rounded-2xl border border-[#231e15] bg-[#110f0c] p-4 sm:p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#88837a]">Promo Revenue</span>
                      <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 text-[#22c55e] flex items-center justify-center">
                        <TrendUpIcon size={20} weight="bold" />
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl sm:text-3xl font-black text-white leading-none">₦1.84M</p>
                      <p className="text-[11px] font-semibold text-[#22c55e] mt-1.5 flex items-center gap-1">
                        <span>+18.4% vs last month</span>
                      </p>
                    </div>
                  </div>

                  {/* Coupons Redeemed */}
                  <div className="rounded-2xl border border-[#231e15] bg-[#110f0c] p-4 sm:p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#88837a]">Coupons Redeemed</span>
                      <div className="w-10 h-10 rounded-xl bg-[#3b82f6]/15 text-[#3b82f6] flex items-center justify-center">
                        <TicketIcon size={20} weight="bold" />
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl sm:text-3xl font-black text-white leading-none">486 Uses</p>
                      <p className="text-[11px] font-semibold text-[#3b82f6] mt-1.5 flex items-center gap-1">
                        <span>14.2% redemption rate</span>
                      </p>
                    </div>
                  </div>

                  {/* Avg Discount */}
                  <div className="rounded-2xl border border-[#231e15] bg-[#110f0c] p-4 sm:p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#88837a]">Average Savings</span>
                      <div className="w-10 h-10 rounded-xl bg-[#fb923c]/15 text-[#fb923c] flex items-center justify-center">
                        <PercentIcon size={20} weight="bold" />
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl sm:text-3xl font-black text-white leading-none">15.8%</p>
                      <p className="text-[11px] font-semibold text-[#fb923c] mt-1.5 flex items-center gap-1">
                        <span>₦8,450 avg savings / order</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* ─── Campaign List / Table Card ─── */}
                <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#1c1811]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                        <GiftIcon size={18} weight="fill" />
                      </div>
                      <div>
                        <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                          Active & Scheduled Discount Codes
                        </h2>
                        <p className="text-xs text-[#88837a] mt-0.5">
                          Coupons currently available for storefront & WhatsApp checkout
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-xl bg-[#16130e] border border-[#231e15] p-1 self-start sm:self-auto">
                      {(["All", "Active", "Scheduled"] as const).map((filter) => (
                        <button
                          key={filter}
                          type="button"
                          onClick={() => setActiveFilter(filter)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            activeFilter === filter
                              ? "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100]"
                              : "text-[#88837a] hover:text-white"
                          }`}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* List of Coupon Rows */}
                  <div className="divide-y divide-[#1c1811]">
                    {filteredCampaigns.map((camp) => (
                      <div
                        key={camp.id}
                        className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#14120e] px-2 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleCopy(camp.code)}
                            title="Click to copy code"
                            className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1a1610] border border-[#f6b91c]/30 hover:border-[#f6b91c] text-white font-mono font-bold text-xs sm:text-sm transition-all cursor-pointer shrink-0"
                          >
                            <span>{camp.code}</span>
                            {copiedCode === camp.code ? (
                              <CheckIcon size={14} className="text-[#22c55e]" weight="bold" />
                            ) : (
                              <CopyIcon size={14} className="text-[#88837a] group-hover:text-[#f6b91c]" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-bold text-white truncate">
                                {camp.discount}
                              </span>
                              <span className="text-xs text-[#88837a] hidden sm:inline">•</span>
                              <span className="text-xs text-[#88837a] truncate hidden sm:inline">
                                {camp.type}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-[#6d675b] mt-0.5">
                              {camp.minSpend && <span>Min: {camp.minSpend}</span>}
                              <span>•</span>
                              <span>
                                {camp.usageCount} {camp.usageLimit ? `/ ${camp.usageLimit}` : ""} used
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-auto">
                          <div className="flex items-center gap-1.5 text-xs text-[#88837a]">
                            <ClockIcon size={13} />
                            <span>{camp.expiry}</span>
                          </div>

                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${camp.badgeColor}`}
                          >
                            {camp.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ─── Marketing Triggers & Influencers Grid (2 Cols) ─── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Cart Recovery Automation */}
                  <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#22c55e]/15 text-[#22c55e] flex items-center justify-center">
                          <MegaphoneIcon size={19} weight="bold" />
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-white">Cart Abandonment Recovery</h3>
                          <p className="text-[11px] text-[#88837a]">Automated WhatsApp voucher dispatch</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/30 px-2 py-0.5 rounded-full">
                        Active Bot
                      </span>
                    </div>

                    <p className="text-xs text-[#b0aaa0] leading-relaxed">
                      Sends a personalized 10% discount to buyers on WhatsApp 2 hours after they leave items in their checkout cart.
                    </p>

                    <div className="p-3 rounded-xl bg-[#15120e] border border-[#231e15] flex items-center justify-between text-xs">
                      <span className="text-[#88837a]">Conversion Recovery Rate</span>
                      <span className="font-bold text-[#22c55e]">24.8% Recovered</span>
                    </div>
                  </div>

                  {/* Influencer & Affiliate Perks */}
                  <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#3b82f6]/15 text-[#3b82f6] flex items-center justify-center">
                          <UsersThreeIcon size={19} weight="bold" />
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-white">Affiliate & Influencer Links</h3>
                          <p className="text-[11px] text-[#88837a]">Vanity promo links with revenue share</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#3b82f6] bg-[#3b82f6]/10 border border-[#3b82f6]/30 px-2 py-0.5 rounded-full">
                        3 Partners
                      </span>
                    </div>

                    <p className="text-xs text-[#b0aaa0] leading-relaxed">
                      Track sales generated by social creators and brand ambassadors with custom checkout links and automated commission splits.
                    </p>

                    <div className="p-3 rounded-xl bg-[#15120e] border border-[#231e15] flex items-center justify-between text-xs">
                      <span className="text-[#88837a]">Top Affiliate Link</span>
                      <span className="font-mono text-[#f6b91c] font-semibold">studioindex.com/promo/tobi</span>
                    </div>
                  </div>
                </div>
              </div>
            </ComingSoon>
          </div>
        </main>
      </div>

      {/* ─── Toast Notice ─── */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#14120e] border border-[#f6b91c]/50 shadow-[0_8px_30px_rgba(246,185,28,0.2)] text-white px-4 py-2.5 rounded-xl text-xs flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2">
          <CheckIcon size={16} className="text-[#f6b91c]" weight="bold" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
