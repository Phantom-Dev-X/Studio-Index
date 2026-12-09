import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Users,
  User,
  ShoppingBag,
  CalendarBlank,
  Export,
  CaretDown,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
  SquaresFour,
  List,
  DotsThree,
  Phone,
  WhatsappLogo,
  X,
  ClockCounterClockwise,
  ArrowUp,
  Check,
  Briefcase,
  WarningCircle,
  Pencil,
  TrashSimple,
} from "@phosphor-icons/react";
import {
  GetCustomers,
  GetNewCustomersCount,
} from "../../../../services/dashboard/dashboardCustomers/GetCustomers";
import { UpdateCustomer } from "../../../../services/dashboard/dashboardCustomers/UpdateCustomer";
import { EditCustomerModal } from "./EditCustomerModal";
import { DeleteCustomerModal } from "./DeleteCustomerModal";
import supabase from "../../../../lib/supabase";
import type {
  CustomerOrderRow,
  FirstOrderInfo,
  SellerCustomerRow,
} from "../../../../services/dashboard/dashboardCustomers/GetCustomers";

/* ──────────────── Types ──────────────── */
export interface ActivityItem {
  id: string;
  title: string;
  time: string;
  amount: number;
}

export interface CustomerData {
  id: string;
  sellerId: string;
  name: string;
  subtitle?: string;
  isGuest?: boolean;
  customerSince?: string;
  firstPaidAt: string;
  firstPaidTimestamp: number;
  avatarPath: string | null;
  avatarType: "letter" | "user" | "bag";
  avatarLetter?: string;
  avatarBg: string;
  phone: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder: string;
  lastOrderTimestamp: number;
  status: "Active" | "Guest" | "Inactive";
  verified?: boolean;
  recentActivity: ActivityItem[];
}

const AVATAR_BGS = [
  "bg-[#5d46e2]",
  "bg-[#059669]",
  "bg-[#db2777]",
  "bg-[#2563eb]",
  "bg-[#d97706]",
];

const CUSTOMER_PERIOD_OPTIONS = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This week", value: "this_week" },
  { label: "This month", value: "this_month" },
  { label: "Last 3 months", value: "last_3_months" },
  { label: "All time", value: "all_time" },
] as const;

type CustomerPeriod = (typeof CUSTOMER_PERIOD_OPTIONS)[number]["value"];
type CustomerTypeFilter = "all" | "repeat" | "one_time";
type CustomerSortOption = "newest" | "oldest" | "spent_desc" | "orders_desc";
type CustomerDropdownId = "time" | "type" | "activity" | "sort" | "detail_actions";

function matchesActivityPeriod(
  timestamp: number,
  period: CustomerPeriod,
): boolean {
  if (period === "all_time") return true;
  if (!timestamp) return false;
  const date = new Date(timestamp);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === "today") return date >= startOfToday;
  if (period === "yesterday") {
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);
    return date >= startOfYesterday && date < startOfToday;
  }
  if (period === "this_week") {
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    return date >= startOfWeek;
  }
  if (period === "this_month") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return date >= startOfMonth;
  }
  if (period === "last_3_months") {
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return date >= threeMonthsAgo;
  }
  return true;
}

function formatRelativeDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function resolveFirstOrder(
  firstOrder: FirstOrderInfo | FirstOrderInfo[] | null,
): FirstOrderInfo | null {
  if (!firstOrder) return null;
  if (Array.isArray(firstOrder)) return firstOrder[0] ?? null;
  return firstOrder;
}

function mapCustomersFromSupabase(
  rows: SellerCustomerRow[],
  ordersByPhone: Record<string, CustomerOrderRow[]>,
): CustomerData[] {
  return rows.map((row, index) => {
    const firstOrder = resolveFirstOrder(row.first_order);
    const paidOrders = ordersByPhone[row.normalized_phone] ?? [];
    const latestOrder = paidOrders[0];

    const rawName =
      row.customer_name?.trim() ||
      latestOrder?.customer_name?.trim() ||
      firstOrder?.customer_name?.trim() ||
      "";
    const displayName = rawName || row.normalized_phone;

    const totalOrders =
      paidOrders.length > 0
        ? paidOrders.length
        : row.first_paid_order_id
          ? 1
          : 0;

    const totalSpent =
      paidOrders.length > 0
        ? paidOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0)
        : Number(firstOrder?.total_amount || 0);

    const lastOrderDateStr =
      latestOrder?.paid_at ||
      latestOrder?.created_at ||
      firstOrder?.paid_at ||
      row.first_paid_at;

    const lastOrderTimestamp = lastOrderDateStr
      ? new Date(lastOrderDateStr).getTime() || 0
      : 0;

    const firstPaidYear = row.first_paid_at
      ? new Date(row.first_paid_at).getFullYear()
      : null;
    const firstPaidTimestamp = row.first_paid_at
      ? new Date(row.first_paid_at).getTime() || 0
      : 0;

    const recentActivity: ActivityItem[] =
      paidOrders.length > 0
        ? paidOrders.slice(0, 5).map((ord) => {
          const firstItemName = ord.order_items?.[0]?.product_name;
          const itemCount = ord.order_items?.length ?? 0;
          const summary = firstItemName
            ? itemCount > 1
              ? `${firstItemName} +${itemCount - 1} more`
              : firstItemName
            : "Paid order";
          return {
            id: ord.id,
            title: `${summary} · ₦${Number(ord.total_amount || 0).toLocaleString()}`,
            time: formatRelativeDate(ord.paid_at || ord.created_at),
            amount: Number(ord.total_amount || 0),
          };
        })
        : row.first_paid_order_id
          ? [
            {
              id: row.first_paid_order_id,
              title: `First paid order · ₦${Number(
                firstOrder?.total_amount || 0,
              ).toLocaleString()}`,
              time: formatRelativeDate(row.first_paid_at),
              amount: Number(firstOrder?.total_amount || 0),
            },
          ]
          : [];

    return {
      id: row.id,
      sellerId: row.seller_id,
      name: displayName,
      subtitle: rawName ? undefined : "Phone customer",
      isGuest: !rawName,
      customerSince: firstPaidYear ? String(firstPaidYear) : undefined,
      firstPaidAt: row.first_paid_at,
      firstPaidTimestamp,
      avatarType: rawName ? "letter" : "user",
      avatarLetter: rawName ? rawName.charAt(0).toUpperCase() : undefined,
      avatarPath: row.avatar_path ?? null,
      avatarBg: rawName
        ? AVATAR_BGS[index % AVATAR_BGS.length]
        : "bg-[#25221c] text-[#88837a]",
      phone: row.normalized_phone,
      email: "—",
      totalOrders,
      totalSpent,
      lastOrder: formatRelativeDate(lastOrderDateStr),
      lastOrderTimestamp,
      status: totalOrders > 1 ? "Active" : rawName ? "Active" : "Guest",
      verified: totalOrders > 0,
      recentActivity,
    };
  });
}

/* ──────────────── Smooth Curved SVG Wave Component ──────────────── */
interface CurvedWaveProps {
  color: string;
  gradientId: string;
  pathD: string;
}

function CurvedWave({ color, gradientId, pathD }: CurvedWaveProps) {
  return (
    <svg
      viewBox="0 0 160 55"
      className="w-full h-full"
      fill="none"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={`${pathD} L 160 55 L 0 55 Z`} fill={`url(#${gradientId})`} />
      <path
        d={pathD}
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardCustomers() {
  const [customers, setCustomers] = useState<CustomerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newCustomersCount, setNewCustomersCount] = useState(0);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState<CustomerTypeFilter>("all");
  const [activityFilter, setActivityFilter] = useState<CustomerPeriod>("all_time");
  const [sortOrder, setSortOrder] = useState<CustomerSortOption>("newest");
  const [timeRange, setTimeRange] = useState<CustomerPeriod>("this_month");
  const [openDropdown, setOpenDropdown] = useState<CustomerDropdownId | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Edit / Delete modals & table row action menu
  const [editCustomer, setEditCustomer] = useState<CustomerData | null>(null);
  const [deleteCustomer, setDeleteCustomer] = useState<CustomerData | null>(null);
  const [avatarUrls, setAvatarUrls] = useState<Record<string, string>>({});
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});
  const [rowActionMenu, setRowActionMenu] = useState<{
    customer: CustomerData;
    top: number;
    left: number;
  } | null>(null);

  const loadCustomersData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ customers: rows, ordersByPhone }, newCount] = await Promise.all([
        GetCustomers(),
        GetNewCustomersCount(timeRange),
      ]);
      const mapped = mapCustomersFromSupabase(rows, ordersByPhone);
      setCustomers(mapped);
      setNewCustomersCount(newCount);
      setSelectedCustomerId((prev) =>
        prev && mapped.some((c) => c.id === prev) ? prev : mapped[0]?.id ?? "",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load customers.",
      );
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadCustomersData();
  }, [loadCustomersData]);

  useEffect(() => {
    if (!openDropdown && !rowActionMenu) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-customer-dropdown]")) {
        setOpenDropdown(null);
      }
      if (!target?.closest("[data-row-action-menu]")) {
        setRowActionMenu(null);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setRowActionMenu(null);
      }
    }
    function handleScroll() {
      setRowActionMenu(null);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [openDropdown, rowActionMenu]);

  // Selected customer object
  const selectedCustomer = useMemo(() => {
    return (
      customers.find((c) => c.id === selectedCustomerId) || customers[0] || null
    );
  }, [customers, selectedCustomerId]);

  // Signed URLs for all customer avatars in table, grid, and detail panel
  useEffect(() => {
    let cancelled = false;
    const paths = Array.from(
      new Set(
        customers
          .map((c) => c.avatarPath)
          .filter((p): p is string => Boolean(p)),
      ),
    );
    if (!supabase || paths.length === 0) {
      setAvatarUrls({});
      return;
    }
    const sb = supabase;
    (async () => {
      const { data, error } = await sb.storage
        .from("seller-customer-avatars")
        .createSignedUrls(paths, 3600);
      if (cancelled || error || !data) {
        if (!cancelled) setAvatarUrls({});
        return;
      }
      const nextMap: Record<string, string> = {};
      for (const item of data) {
        if (item.path && item.signedUrl && !item.error) {
          nextMap[item.path] = item.signedUrl;
        }
      }
      setAvatarUrls(nextMap);
      setBrokenAvatars({});
    })();
    return () => {
      cancelled = true;
    };
  }, [customers]);

  // Filter, Search & Sort Logic
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((cust) => {
        const q = searchQuery.toLowerCase().trim();
        const matchSearch =
          !q ||
          cust.name.toLowerCase().includes(q) ||
          cust.phone.toLowerCase().includes(q) ||
          cust.id.toLowerCase().includes(q);

        if (!matchSearch) return false;

        if (customerFilter === "repeat" && cust.totalOrders < 2) return false;
        if (customerFilter === "one_time" && cust.totalOrders !== 1) return false;

        if (!matchesActivityPeriod(cust.lastOrderTimestamp, activityFilter)) {
          return false;
        }

        return true;
      })
      .slice()
      .sort((a, b) => {
        if (sortOrder === "oldest") {
          return a.firstPaidTimestamp - b.firstPaidTimestamp;
        }
        if (sortOrder === "spent_desc") {
          return b.totalSpent - a.totalSpent;
        }
        if (sortOrder === "orders_desc") {
          return b.totalOrders - a.totalOrders;
        }
        return b.firstPaidTimestamp - a.firstPaidTimestamp;
      });
  }, [customers, searchQuery, customerFilter, activityFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, customerFilter, activityFilter, sortOrder, customers.length]);

  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCustomers.slice(start, start + PAGE_SIZE);
  }, [filteredCustomers, currentPage]);

  const totalCustomersCount = customers.length;
  const repeatCustomersCount = useMemo(
    () => customers.filter((c) => c.totalOrders > 1).length,
    [customers],
  );
  const totalCustomerSpend = useMemo(
    () => customers.reduce((sum, c) => sum + c.totalSpent, 0),
    [customers],
  );
  const activeTimeLabel =
    CUSTOMER_PERIOD_OPTIONS.find((o) => o.value === timeRange)?.label ??
    "This month";

  // Copy to clipboard helper
  const handleCopy = (text: string, label: string) => {
    if (!text || text === "—") return;
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  // Export CSV handler
  const handleExport = () => {
    if (filteredCustomers.length === 0) return;
    setIsExporting(true);
    setExportNotice("Exporting customers to CSV...");

    setTimeout(() => {
      const escapeCsv = (val: unknown) =>
        `"${String(val ?? "").replace(/"/g, '""')}"`;
      const csvHeader =
        "ID,Name,Phone,Total Orders,Total Spent,Last Order,Customer Since\n";
      const csvRows = filteredCustomers
        .map((c) =>
          [
            c.id,
            c.name,
            c.phone,
            c.totalOrders,
            c.totalSpent,
            c.lastOrder,
            c.customerSince || "—",
          ]
            .map(escapeCsv)
            .join(","),
        )
        .join("\n");
      const blob = new Blob([csvHeader + csvRows], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `studio-index-customers-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      setExportNotice("Customers export completed!");
      setTimeout(() => setExportNotice(null), 2500);
    }, 300);
  };

  // WhatsApp click handler
  const handleWhatsApp = (targetCustomer?: CustomerData | null) => {
    const cust = targetCustomer ?? selectedCustomer;
    if (!cust) return;
    const cleanPhone = cust.phone.replace(/[^0-9]/g, "");
    const intlPhone = cleanPhone.startsWith("0")
      ? `234${cleanPhone.slice(1)}`
      : cleanPhone;
    window.open(
      `https://wa.me/${intlPhone}?text=Hello%20${encodeURIComponent(
        cust.name
      )},%20thank%20you%20for%20shopping%20with%20Studio%20Index!`,
      "_blank"
    );
  };

  // Open edit modal for a customer
  const handleEditCustomer = (c: CustomerData) => {
    setRowActionMenu(null);
    setOpenDropdown(null);
    setEditCustomer(c);
  };

  // Save edited customer name / avatar
  const handleSaveCustomer = async (updates: {
    name: string;
    avatarPath: string | null;
  }) => {
    if (!editCustomer) return;
    await UpdateCustomer({
      customerId: editCustomer.id,
      sellerId: editCustomer.sellerId,
      name: updates.name,
      avatarPath: updates.avatarPath,
    });
    setEditCustomer(null);
    await loadCustomersData();
  };

  // Open delete confirmation modal for a customer
  const handleDeleteCustomer = (c: CustomerData) => {
    setRowActionMenu(null);
    setOpenDropdown(null);
    setDeleteCustomer(c);
  };

  // Shared avatar renderer (uses Supabase signed URL when ready, otherwise placeholder)
  const renderCustomerAvatar = (
    cust: CustomerData,
    size: "sm" | "md" | "lg",
  ) => {
    const sizeClasses =
      size === "lg"
        ? "w-14 h-14 text-2xl"
        : size === "md"
          ? "w-10 h-10 text-sm"
          : "w-8 h-8 text-xs";
    const iconSize = size === "lg" ? 24 : size === "md" ? 18 : 14;
    const avatarPath = cust.avatarPath;
    const avatarUrl =
      avatarPath && !brokenAvatars[avatarPath] ? avatarUrls[avatarPath] : null;

    if (avatarUrl) {
      return (
        <img
          key={`${cust.id}-${avatarPath}`}
          src={avatarUrl}
          alt={`${cust.name} avatar`}
          onError={() => {
            if (avatarPath) {
              setBrokenAvatars((prev) => ({ ...prev, [avatarPath]: true }));
            }
          }}
          className={`${sizeClasses} rounded-full object-cover border border-[#302b22] shrink-0`}
        />
      );
    }

    if (cust.avatarType === "letter") {
      return (
        <div
          className={`${sizeClasses} rounded-full ${cust.avatarBg} text-white font-bold flex items-center justify-center shrink-0 ${size === "lg" ? "font-extrabold shadow-lg" : "shadow-sm"}`}
        >
          {cust.avatarLetter}
        </div>
      );
    }

    if (cust.avatarType === "bag") {
      return (
        <div
          className={`${sizeClasses} rounded-full ${cust.avatarBg} flex items-center justify-center shrink-0 border border-[#302b22]`}
        >
          <ShoppingBag size={iconSize} weight="fill" />
        </div>
      );
    }

    return (
      <div
        className={`${sizeClasses} rounded-full ${cust.avatarBg} flex items-center justify-center shrink-0 border border-[#302b22]`}
      >
        <User size={iconSize} weight="fill" />
      </div>
    );
  };

  return (
    <>
      {/* ─── Notification Toast ─── */}
      {exportNotice && (
        <div className="fixed top-20 right-6 z-50 bg-[#14120e] border border-[#f6b91c]/40 shadow-[0_8px_30px_rgba(246,185,28,0.2)] text-white px-4 py-2.5 rounded-xl text-xs flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2">
          <Check size={16} className="text-[#f6b91c]" weight="bold" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* ─── Main Container: Scrollable container ─── */}
      <main className="flex-1 p-3.5 sm:p-5 lg:p-6 overflow-y-auto xl:overflow-y-auto dash-scrollbar">
        <div className="w-full max-w-[1650px] mx-auto flex flex-col space-y-4 sm:space-y-5">

          {/* ─── 1. Page Title & Action Bar ─── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pt-1">
            {/* Left Title with Gold Icon */}
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-transparent flex items-center justify-center shrink-0">
                <Users
                  size={38}
                  weight="fill"
                  className="text-[#f6b91c] drop-shadow-[0_0_12px_rgba(246,185,28,0.45)]"
                />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-none">
                  Customers
                </h1>
                <p className="text-xs sm:text-sm text-[#88837a] mt-1 leading-snug">
                  View and manage your customers, both registered and guest buyers.
                </p>
              </div>
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-2.5 sm:gap-3 self-start sm:self-auto shrink-0">
              {/* Date Dropdown */}
              <div data-customer-dropdown className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === "time" ? null : "time"))
                  }
                  className="flex items-center gap-2 bg-[#12100d] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#c4beb3] hover:text-white px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer shadow-sm"
                >
                  <CalendarBlank size={15} className="text-[#88837a]" />
                  <span>{activeTimeLabel}</span>
                  <CaretDown size={12} className="text-[#88837a]" />
                </button>
                {openDropdown === "time" && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-40 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {CUSTOMER_PERIOD_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setTimeRange(opt.value);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${timeRange === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Export Customers Button */}
              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting}
                className="flex items-center gap-2 bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] font-bold px-4 py-2 rounded-xl text-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(246,185,28,0.3)] active:scale-95 cursor-pointer shadow-md disabled:opacity-50"
              >
                <Export size={16} weight="bold" />
                <span>{isExporting ? "Exporting..." : "Export Customers"}</span>
              </button>
            </div>
          </div>

          {/* ─── 2. Top Stats Cards Grid (2 per row on mobile, 4 on desktop) ─── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-4">

            {/* Card 1: Total Customers */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/50 p-4 sm:p-5 flex flex-col justify-between min-h-[135px] transition-all duration-300 group shadow-md">
              <div className="flex items-start gap-3.5 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-[#f6b91c]/15 border border-[#f6b91c]/30 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(246,185,28,0.2)]">
                  <Users size={22} weight="fill" className="text-[#f6b91c]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-[#88837a] block truncate">
                    Total Customers
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 truncate">
                    {totalCustomersCount}
                  </h3>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#10b981] mt-1">
                    <ArrowUp size={12} weight="bold" />
                    <span>Paid customers</span>
                  </div>
                </div>
              </div>
              {/* Yellow Curved Wave */}
              <div className="absolute right-0 bottom-0 w-[55%] h-[50px] pointer-events-none overflow-hidden">
                <CurvedWave
                  color="#f6b91c"
                  gradientId="wave-yellow"
                  pathD="M 0 45 Q 35 48, 60 32 T 110 38 T 160 15"
                />
              </div>
            </div>

            {/* Card 2: Registered Customers */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] hover:border-[#3b82f6]/50 p-4 sm:p-5 flex flex-col justify-between min-h-[135px] transition-all duration-300 group shadow-md">
              <div className="flex items-start gap-3.5 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-[#2563eb]/20 border border-[#3b82f6]/35 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.25)]">
                  <User size={22} weight="fill" className="text-[#3b82f6]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-[#88837a] block truncate">
                    New Customers
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 truncate">
                    {newCustomersCount}
                  </h3>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#10b981] mt-1">
                    <ArrowUp size={12} weight="bold" />
                    <span>{activeTimeLabel}</span>
                  </div>
                </div>
              </div>
              {/* Blue Curved Wave */}
              <div className="absolute right-0 bottom-0 w-[55%] h-[50px] pointer-events-none overflow-hidden">
                <CurvedWave
                  color="#3b82f6"
                  gradientId="wave-blue"
                  pathD="M 0 42 Q 40 46, 75 35 T 125 18 T 160 22"
                />
              </div>
            </div>

            {/* Card 3: Guest Buyers */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] hover:border-white/30 p-4 sm:p-5 flex flex-col justify-between min-h-[135px] transition-all duration-300 group shadow-md">
              <div className="flex items-start gap-3.5 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(255,255,255,0.12)]">
                  <User size={22} weight="fill" className="text-[#d1d5db]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-[#88837a] block truncate">
                    Total Customer Spend
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 truncate">
                    ₦{totalCustomerSpend.toLocaleString()}
                  </h3>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#10b981] mt-1">
                    <ArrowUp size={12} weight="bold" />
                    <span>Lifetime paid</span>
                  </div>
                </div>
              </div>
              {/* Silver / Gray Curved Wave */}
              <div className="absolute right-0 bottom-0 w-[55%] h-[50px] pointer-events-none overflow-hidden">
                <CurvedWave
                  color="#9ca3af"
                  gradientId="wave-gray"
                  pathD="M 0 48 Q 45 42, 80 40 T 120 28 T 160 20"
                />
              </div>
            </div>

            {/* Card 4: Repeat Customers */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] hover:border-[#10b981]/50 p-4 sm:p-5 flex flex-col justify-between min-h-[135px] transition-all duration-300 group shadow-md">
              <div className="flex items-start gap-3.5 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-[#10b981]/20 border border-[#10b981]/35 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
                  <ShoppingBag size={22} weight="fill" className="text-[#10b981]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-[#88837a] block truncate">
                    Repeat Customers
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 truncate">
                    {repeatCustomersCount}
                  </h3>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#10b981] mt-1">
                    <ArrowUp size={12} weight="bold" />
                    <span>2+ paid orders</span>
                  </div>
                </div>
              </div>
              {/* Green Curved Wave */}
              <div className="absolute right-0 bottom-0 w-[55%] h-[50px] pointer-events-none overflow-hidden">
                <CurvedWave
                  color="#10b981"
                  gradientId="wave-green"
                  pathD="M 0 40 Q 30 45, 65 30 T 115 36 T 160 12"
                />
              </div>
            </div>
          </div>

          {/* ─── 3. Filter & Search Controls Bar ─── */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-1">
            {/* Search by name, phone or order ID */}
            <div className="flex-1 max-w-full lg:max-w-[460px] relative">
              <div className="flex items-center gap-3 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/60 focus-within:ring-2 focus-within:ring-[#f6b91c]/15 rounded-full px-4 py-2.5 transition-all duration-200">
                <MagnifyingGlass
                  size={18}
                  className="text-[#6a6456] shrink-0"
                  weight="bold"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, phone or order ID..."
                  className="w-full bg-transparent text-[#f5f1e6] placeholder:text-[#5a5649] text-xs sm:text-sm outline-none border-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-[#88837a] hover:text-white cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Dropdown Filters & Grid/List Toggle */}
            <div className="flex items-center flex-wrap sm:flex-nowrap gap-2 sm:gap-2.5 self-start lg:self-auto">
              {/* Filter 1: Customer Type */}
              <div data-customer-dropdown className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === "type" ? null : "type"))
                  }
                  className="flex items-center gap-2 bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#c4beb3] hover:text-white px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer"
                >
                  <span>
                    {customerFilter === "all"
                      ? "All Customers"
                      : customerFilter === "repeat"
                        ? "Repeat Buyers"
                        : "One-Time Buyers"}
                  </span>
                  <CaretDown size={12} className="text-[#88837a]" />
                </button>
                {openDropdown === "type" && (
                  <div className="absolute left-0 top-full mt-2 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {(
                      [
                        { label: "All Customers", value: "all" },
                        { label: "Repeat Buyers", value: "repeat" },
                        { label: "One-Time Buyers", value: "one_time" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setCustomerFilter(opt.value);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${customerFilter === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Filter 2: Activity Period */}
              <div data-customer-dropdown className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === "activity" ? null : "activity",
                    )
                  }
                  className="flex items-center gap-2 bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#c4beb3] hover:text-white px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer"
                >
                  <span>
                    {activityFilter === "all_time"
                      ? "All Activity"
                      : CUSTOMER_PERIOD_OPTIONS.find(
                        (o) => o.value === activityFilter,
                      )?.label ?? "All Activity"}
                  </span>
                  <CaretDown size={12} className="text-[#88837a]" />
                </button>
                {openDropdown === "activity" && (
                  <div className="absolute left-0 top-full mt-2 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {[
                      { label: "All Activity", value: "all_time" as const },
                      { label: "Bought Today", value: "today" as const },
                      { label: "Bought Yesterday", value: "yesterday" as const },
                      { label: "Bought This Week", value: "this_week" as const },
                      { label: "Bought This Month", value: "this_month" as const },
                      {
                        label: "Bought Last 3 Months",
                        value: "last_3_months" as const,
                      },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setActivityFilter(opt.value);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${activityFilter === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Filter 3: Sort */}
              <div data-customer-dropdown className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === "sort" ? null : "sort"))
                  }
                  className="flex items-center gap-2 bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#c4beb3] hover:text-white px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer"
                >
                  <span>
                    {sortOrder === "newest"
                      ? "Sort: Newest"
                      : sortOrder === "oldest"
                        ? "Sort: Oldest"
                        : sortOrder === "spent_desc"
                          ? "Total Spent: High"
                          : "Most Orders"}
                  </span>
                  <CaretDown size={12} className="text-[#88837a]" />
                </button>
                {openDropdown === "sort" && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {(
                      [
                        { label: "Sort: Newest", value: "newest" },
                        { label: "Sort: Oldest", value: "oldest" },
                        { label: "Total Spent: High", value: "spent_desc" },
                        { label: "Most Orders", value: "orders_desc" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setSortOrder(opt.value);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${sortOrder === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Grid / List View Toggle Switcher */}
              <div className="flex items-center bg-[#110f0c] border border-[#231e15] rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === "grid"
                    ? "bg-[#f6b91c] text-[#111] shadow-[0_0_12px_rgba(246,185,28,0.4)]"
                    : "text-[#88837a] hover:text-white"
                    }`}
                  title="Grid View"
                >
                  <SquaresFour size={16} weight="fill" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === "table"
                    ? "bg-[#f6b91c] text-[#111] shadow-[0_0_12px_rgba(246,185,28,0.4)]"
                    : "text-[#88837a] hover:text-white"
                    }`}
                  title="Table View"
                >
                  <List size={16} weight="bold" />
                </button>
              </div>
            </div>
          </div>

          {/* ─── 4. Main Split Area: Customer Table + Customer Detail Panel ─── */}
          <div className="flex flex-col xl:flex-row items-start gap-4 lg:gap-5">

            {/* ─── Left Section: Table / Grid View ─── */}
            <div
              className={`w-full transition-all duration-300 ${selectedCustomer ? "xl:w-[68%] 2xl:w-[70%]" : "xl:w-full"
                }`}
            >
              {/* Table / Grid Container */}
              {viewMode === "table" ? (
                <div className="rounded-2xl bg-[#0f0e0b]/90 border border-[#231e15] overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                      {/* Table Header */}
                      <thead>
                        <tr className="border-b border-[#1c1812] bg-[#14120e]/60 text-[#7a7469] text-xs font-semibold">
                          <th className="py-3.5 px-4 sm:px-5">Customer</th>
                          <th className="py-3.5 px-4">Contact Info</th>
                          <th className="py-3.5 px-4 text-center">Total Orders</th>
                          <th className="py-3.5 px-4">Total Spent</th>
                          <th className="py-3.5 px-4">Last Order</th>
                          <th className="py-3.5 px-4 text-center">Status</th>
                          <th className="py-3.5 px-4 text-center">Actions</th>
                        </tr>
                      </thead>

                      {/* Table Body */}
                      <tbody className="divide-y divide-[#18150f] text-xs">
                        {loading ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="py-12 text-center text-[#88837a] text-sm"
                            >
                              Loading customers...
                            </td>
                          </tr>
                        ) : error ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="py-12 text-center text-rose-400 text-sm"
                            >
                              <div className="flex flex-col items-center gap-2">
                                <div className="flex items-center gap-1.5">
                                  <WarningCircle size={16} weight="bold" />
                                  <span>{error}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={loadCustomersData}
                                  className="px-3 py-1.5 rounded-lg bg-[#1c1811] border border-[#2e271c] text-xs text-white hover:border-[#f6b91c]/50 cursor-pointer"
                                >
                                  Retry
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : filteredCustomers.length === 0 ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="py-12 text-center text-[#7a7469] text-sm"
                            >
                              {customers.length === 0
                                ? "No paid customers yet."
                                : `No customers found matching "${searchQuery}"`}
                            </td>
                          </tr>
                        ) : (
                          paginatedCustomers.map((cust) => {
                            const isSelected =
                              selectedCustomer?.id === cust.id;

                            return (
                              <tr
                                key={cust.id}
                                onClick={() => {
                                  setSelectedCustomerId(cust.id);
                                }}
                                className={`transition-all duration-150 cursor-pointer ${isSelected
                                  ? "bg-[#18140c] shadow-[inset_0_0_15px_rgba(246,185,28,0.06)] ring-1 ring-inset ring-[#f6b91c]/50"
                                  : "hover:bg-[#14120e]"
                                  }`}
                              >
                                {/* Column 1: Customer */}
                                <td className="py-3.5 px-4 sm:px-5">
                                  <div className="flex items-center gap-3">
                                    {/* Avatar */}
                                    {renderCustomerAvatar(cust, "sm")}

                                    {/* Name & Subtitle */}
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="font-semibold text-white truncate text-xs sm:text-sm">
                                          {cust.name}
                                        </span>
                                      </div>
                                      <p className="text-[#7a7469] text-[11px] truncate mt-0.5">
                                        {cust.customerSince
                                          ? `Customer since ${cust.customerSince}`
                                          : cust.subtitle || "Customer"}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                {/* Column 2: Contact Info */}
                                <td className="py-3.5 px-4">
                                  <div className="space-y-1 text-[#b0aaa0] text-xs">
                                    {cust.phone && (
                                      <div className="flex items-center gap-1.5">
                                        <Phone
                                          size={13}
                                          className="text-[#6a6456] shrink-0"
                                        />
                                        <span className="truncate">
                                          {cust.phone}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* Column 3: Total Orders */}
                                <td className="py-3.5 px-4 font-bold text-white text-center whitespace-nowrap">
                                  {cust.totalOrders}
                                </td>

                                {/* Column 4: Total Spent */}
                                <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                                  ₦{cust.totalSpent.toLocaleString()}
                                </td>

                                {/* Column 5: Last Order */}
                                <td className="py-3.5 px-4 text-[#88837a] whitespace-nowrap">
                                  {cust.lastOrder}
                                </td>

                                {/* Column 6: Status */}
                                <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                  {cust.status === "Active" ? (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 text-xs font-semibold">
                                      Active
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#3b82f6]/15 text-[#3b82f6] border border-[#3b82f6]/30 text-xs font-semibold">
                                      Guest
                                    </span>
                                  )}
                                </td>

                                {/* Column 7: Actions */}
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    type="button"
                                    data-row-action-menu
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (rowActionMenu?.customer.id === cust.id) {
                                        setRowActionMenu(null);
                                        return;
                                      }
                                      const rect =
                                        e.currentTarget.getBoundingClientRect();
                                      const menuWidth = 176;
                                      const menuHeight = 168;
                                      const openUp =
                                        rect.bottom + menuHeight >
                                        window.innerHeight - 12;
                                      setRowActionMenu({
                                        customer: cust,
                                        top: openUp
                                          ? rect.top - menuHeight - 6
                                          : rect.bottom + 6,
                                        left: Math.max(
                                          12,
                                          Math.min(
                                            rect.right - menuWidth,
                                            window.innerWidth - menuWidth - 12,
                                          ),
                                        ),
                                      });
                                    }}
                                    className="p-1.5 text-[#7a7469] hover:text-[#f6b91c] hover:bg-[#1f1b13] rounded-lg transition-colors cursor-pointer"
                                    title="Customer Options"
                                  >
                                    <DotsThree size={20} weight="bold" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* ─── Table Pagination Footer ─── */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-[#14120e]/40 border-t border-[#1c1812] text-xs">
                    <span className="text-[#88837a]">
                      {filteredCustomers.length === 0
                        ? "Showing 0 of 0 customers"
                        : `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                          currentPage * PAGE_SIZE,
                          filteredCustomers.length,
                        )} of ${filteredCustomers.length} customers`}
                    </span>

                    {/* Pagination buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="w-6 h-6 rounded-full hover:bg-[#1f1b13] text-[#88837a] hover:text-[#f6b91c] text-xs flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Previous page"
                      >
                        <CaretLeft size={13} weight="bold" />
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`w-6 h-6 rounded-full text-xs flex items-center justify-center transition-colors cursor-pointer ${page === currentPage
                              ? "bg-[#f6b91c] text-[#111] font-bold shadow-sm"
                              : "hover:bg-[#1f1b13] text-[#88837a] hover:text-white"
                              }`}
                          >
                            {page}
                          </button>
                        ),
                      )}
                      <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="w-6 h-6 rounded-full hover:bg-[#1f1b13] text-[#88837a] hover:text-[#f6b91c] text-xs flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Next page"
                      >
                        <CaretRight size={13} weight="bold" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* ─── Grid View ─── */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {paginatedCustomers.map((cust) => {
                    const isSelected = selectedCustomer?.id === cust.id;
                    return (
                      <div
                        key={cust.id}
                        onClick={() => {
                          setSelectedCustomerId(cust.id);
                        }}
                        className={`rounded-2xl p-4 bg-[#110f0c] border transition-all cursor-pointer shadow-md ${isSelected
                          ? "border-[#f6b91c] shadow-[0_0_20px_rgba(246,185,28,0.15)] ring-1 ring-[#f6b91c]"
                          : "border-[#231e15] hover:border-[#f6b91c]/40"
                          }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {renderCustomerAvatar(cust, "md")}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-white truncate text-sm">
                                  {cust.name}
                                </h4>
                              </div>
                              <p className="text-[#88837a] text-xs truncate mt-0.5">
                                {cust.phone}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cust.status === "Active"
                              ? "bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30"
                              : "bg-[#3b82f6]/15 text-[#3b82f6] border border-[#3b82f6]/30"
                              }`}
                          >
                            {cust.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-[#1c1812] text-xs">
                          <div>
                            <span className="text-[#7a7469] block text-[11px]">
                              Total Orders
                            </span>
                            <span className="font-bold text-white text-sm">
                              {cust.totalOrders}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#7a7469] block text-[11px]">
                              Total Spent
                            </span>
                            <span className="font-bold text-[#f6b91c] text-sm">
                              ₦{cust.totalSpent.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ─── Right Section: Customer Details Card ─── */}
            {selectedCustomer && (
              <div className="w-full xl:w-[32%] 2xl:w-[30%] shrink-0">
                <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-5 shadow-2xl relative">

                  {/* Top Close Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedCustomerId("")}
                    className="absolute top-4 right-4 text-[#88837a] hover:text-white p-1 rounded-lg hover:bg-[#1b1812] transition-colors cursor-pointer"
                    title="Close panel"
                  >
                    <X size={18} weight="bold" />
                  </button>

                  {/* Customer Avatar & Header */}
                  <div className="flex items-center gap-3.5 pr-6">
                    {renderCustomerAvatar(selectedCustomer, "lg")}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                          {selectedCustomer.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[#88837a] mt-0.5">
                        {selectedCustomer.customerSince
                          ? `Customer since: ${selectedCustomer.customerSince}`
                          : selectedCustomer.subtitle || "Guest Account"}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex items-center gap-2 pt-1">
                    {/* WhatsApp Button */}
                    <button
                      type="button"
                      onClick={() => handleWhatsApp()}
                      className="flex-1 flex items-center justify-center gap-2 bg-[#17140e] border border-[#2e271c] hover:border-[#f6b91c]/60 text-[#f6b91c] hover:bg-[#201c13] font-semibold text-xs py-2.5 px-3 rounded-xl transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.98]"
                    >
                      <WhatsappLogo size={17} weight="bold" />
                      <span>Message on WhatsApp</span>
                    </button>

                    {/* More Options Button */}
                    <div data-customer-dropdown className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown((prev) =>
                            prev === "detail_actions" ? null : "detail_actions",
                          )
                        }
                        className="w-10 h-10 rounded-xl bg-[#17140e] border border-[#2e271c] hover:border-[#f6b91c]/50 text-[#88837a] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        title="Customer options"
                      >
                        <DotsThree size={20} weight="bold" />
                      </button>

                      {openDropdown === "detail_actions" && (
                        <div className="absolute right-0 top-full mt-2 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1.5 z-50">
                          <button
                            type="button"
                            onClick={() => handleEditCustomer(selectedCustomer)}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#1f1b13] hover:text-[#f6b91c] transition-colors cursor-pointer text-left"
                          >
                            <Pencil size={14} weight="bold" />
                            <span>Edit customer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleCopy(selectedCustomer.phone, "Phone");
                              setOpenDropdown(null);
                            }}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#1f1b13] hover:text-white transition-colors cursor-pointer text-left"
                          >
                            <Phone size={14} weight="bold" />
                            <span>Copy phone</span>
                          </button>
                          <div className="my-1 border-t border-[#231e15]" />
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomer(selectedCustomer)}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors cursor-pointer text-left"
                          >
                            <TrashSimple size={14} weight="bold" />
                            <span>Delete customer</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section 1: Contact Information */}
                  <div className="space-y-2.5 pt-1 border-t border-[#1a1711]">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-[#b0aaa0]">
                        Contact Information
                      </h4>
                      {selectedCustomer.verified && (
                        <span className="bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                          Verified
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 text-xs">
                      {/* Phone */}
                      <div
                        onClick={() => handleCopy(selectedCustomer.phone, "Phone")}
                        className="flex items-center gap-2.5 text-[#d4cfc5] hover:text-white cursor-pointer group"
                        title="Click to copy phone"
                      >
                        <Phone
                          size={14}
                          className="text-[#88837a] group-hover:text-[#f6b91c]"
                        />
                        <span className="flex-1 truncate">
                          {selectedCustomer.phone}
                        </span>
                        {copiedField === "Phone" && (
                          <span className="text-[10px] text-[#10b981] font-semibold">
                            Copied!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Customer Summary */}
                  <div className="space-y-2.5 pt-1 border-t border-[#1a1711]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <Briefcase size={16} weight="fill" className="text-[#f6b91c]" />
                      <span>Customer Summary</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between text-[#88837a]">
                        <span>Total Orders</span>
                        <span className="text-white font-semibold">
                          {selectedCustomer.totalOrders}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[#88837a]">
                        <span>Total Spent</span>
                        <span className="text-white font-bold">
                          ₦{selectedCustomer.totalSpent.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[#88837a]">
                        <span>Last Order</span>
                        <span className="text-[#c4beb3]">
                          {selectedCustomer.lastOrder}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Recent Activity */}
                  <div className="space-y-3 pt-1 border-t border-[#1a1711]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <ClockCounterClockwise
                        size={16}
                        weight="bold"
                        className="text-[#f6b91c]"
                      />
                      <span>Recent Activity</span>
                    </div>

                    {/* Vertical timeline */}
                    <div className="relative pl-5 space-y-3 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[#2b2416]">
                      {selectedCustomer.recentActivity.length === 0 ? (
                        <p className="text-xs text-[#7a7469]">
                          No paid orders recorded yet.
                        </p>
                      ) : (
                        selectedCustomer.recentActivity.map((act) => (
                          <div
                            key={act.id}
                            className="relative flex items-center justify-between text-xs"
                          >
                            {/* Glowing Amber Dot */}
                            <div className="absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full bg-[#f6b91c] shadow-[0_0_8px_rgba(246,185,28,0.7)]" />
                            <span className="text-[#d4cfc5] truncate pr-2">
                              {act.title}
                            </span>
                            <span className="text-[#7a7469] text-[11px] whitespace-nowrap">
                              {act.time}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Table Row Actions Floating Menu */}
      {rowActionMenu && (
        <div
          data-row-action-menu
          style={{
            top: `${rowActionMenu.top}px`,
            left: `${rowActionMenu.left}px`,
          }}
          className="fixed z-50 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1.5"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedCustomerId(rowActionMenu.customer.id);
              setRowActionMenu(null);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#1f1b13] hover:text-white transition-colors cursor-pointer text-left"
          >
            <User size={14} weight="bold" />
            <span>View details</span>
          </button>
          <button
            type="button"
            onClick={() => handleEditCustomer(rowActionMenu.customer)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#1f1b13] hover:text-[#f6b91c] transition-colors cursor-pointer text-left"
          >
            <Pencil size={14} weight="bold" />
            <span>Edit customer</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleWhatsApp(rowActionMenu.customer);
              setRowActionMenu(null);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#1f1b13] hover:text-[#f6b91c] transition-colors cursor-pointer text-left"
          >
            <WhatsappLogo size={14} weight="bold" />
            <span>Message WhatsApp</span>
          </button>
          <div className="my-1 border-t border-[#231e15]" />
          <button
            type="button"
            onClick={() => handleDeleteCustomer(rowActionMenu.customer)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors cursor-pointer text-left"
          >
            <TrashSimple size={14} weight="bold" />
            <span>Delete customer</span>
          </button>
        </div>
      )}

      {/* Edit customer modal */}
      <EditCustomerModal
        customer={
          editCustomer
            ? {
                id: editCustomer.id,
                seller_id: editCustomer.sellerId,
                normalized_phone: editCustomer.phone,
                first_paid_order_id: null,
                first_paid_at: editCustomer.firstPaidAt,
                created_at: editCustomer.firstPaidAt,
                customer_name: editCustomer.isGuest ? "" : editCustomer.name,
                avatar_path: editCustomer.avatarPath,
                first_order: null,
              }
            : null
        }
        onClose={() => setEditCustomer(null)}
        onSave={handleSaveCustomer}
      />

      {/* Delete customer confirmation modal */}
      <DeleteCustomerModal
        customer={
          deleteCustomer
            ? {
                id: deleteCustomer.id,
                name: deleteCustomer.name,
                seller_id: deleteCustomer.sellerId,
              }
            : null
        }
        onClose={() => setDeleteCustomer(null)}
        onDeleted={async () => {
          const deletedId = deleteCustomer?.id;
          setDeleteCustomer(null);
          if (selectedCustomerId === deletedId) {
            setSelectedCustomerId("");
          }
          await loadCustomersData();
        }}
      />
    </>
  );
}
