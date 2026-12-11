import { useEffect, useState, useMemo } from "react";
import {
  Package,
  Clock,
  CheckCircle,
  ArrowUp,
  CaretDown,
  CaretLeft,
  CaretRight,
  CalendarBlank,
  Export,
  MagnifyingGlass,
  WhatsappLogo,
  MapPin,
  Envelope,
  EnvelopeSimple,
  DotsThree,
  X,
  Phone,
  Check,
  WarningCircle,
} from "@phosphor-icons/react";
import { GetOrders, GetOrdersByDeliveryFeeStatus } from "../../../../services/dashboard/dashboardOrders/GetOrders";
import type { SupabaseOrderRow } from "../../../../services/dashboard/dashboardOrders/GetOrders";
import { DeleteOrder } from "../../../../services/dashboard/dashboardOrders/UpdateOrder";
import { EditOrderModal } from "./EditOrderModal";
import supabase from "../../../../lib/supabase";

/* ─── Interfaces ─── */
type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded";

interface TimelineStep {
  title: string;
  time?: string;
  completed: boolean;
  current?: boolean;
}

interface OrderItem {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    initials: string;
    avatarColor: string;
    email: string;
    phone: string;
  };
  product: {
    name: string;
    quantity: number;
    unitPrice: number;
    image: string;
    itemSummary: string;
  };
  date: string;
  rawCreatedAt?: string | null;
  subtotal: number;
  total: number;
  deliveryFee: number | null;
  deliveryFeeCalculated: boolean;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  orderStatus: OrderStatus;
  deliveryAddress: string;
  timeline: TimelineStep[];
}

/* ─── Glowing Sparkline Wave SVG Component ─── */
function StatSparkline({ color, pathD }: { color: string; pathD: string }) {
  const gradientId = `grad-${color.replace("#", "")}`;
  return (
    <svg
      viewBox="0 0 160 55"
      className="w-full h-full"
      fill="none"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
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

/* ─── Reusable Order Details View Component ─── */
function OrderDetailsView({
  order,
  onClose,
  isEditingStatus,
  currentStatus,
  onStatusChange,
  onSaveStatus,
  onCancelEdit,
}: {
  order: OrderItem;
  onClose?: () => void;
  isEditingStatus?: boolean;
  currentStatus?: string;
  onStatusChange?: (status: string) => void;
  onSaveStatus?: () => void;
  onCancelEdit?: () => void;
}) {
  return (
    <div className="space-y-4 text-white">
      {/* Card Header & Close */}
      <div className="flex items-center justify-between border-b border-[#1c1811] pb-3">
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Order details
        </h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[#88837a] hover:text-[#f6b91c] p-1.5 rounded-lg hover:bg-[#16140e] transition-colors cursor-pointer"
            title="Close details"
          >
            <X size={18} weight="bold" />
          </button>
        )}
      </div>

      {/* Order Number, Payment Status pill & Placed date */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4
            title={order.orderNumber}
            className="text-base sm:text-lg font-bold text-white tracking-tight truncate max-w-[190px]"
          >
            {order.orderNumber}
          </h4>
          <p className="text-xs text-[#88837a] mt-0.5">
            Placed: {order.date}
          </p>
        </div>
        <div className="shrink-0">
          {isEditingStatus ? (
            <div className="flex items-center gap-2">
              <select
                value={currentStatus || order.paymentStatus}
                onChange={(e) => onStatusChange?.(e.target.value as "Paid" | "Pending" | "Failed")}
                className="px-2 py-1 text-xs bg-[#0a0a0a] border border-[#27272a] rounded-lg text-white focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
              <button
                type="button"
                onClick={onSaveStatus}
                className="px-2.5 py-1 bg-[#10b981] text-[#111111] text-xs font-bold rounded-lg hover:bg-[#34d399] transition-colors cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={onCancelEdit}
                className="px-2.5 py-1 text-xs text-[#ef4444] hover:bg-[#ef4444]/20 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <span className={`text-xs font-semibold ${order.paymentStatus === "Paid" ? "text-[#10b981]" : order.paymentStatus === "Failed" ? "text-rose-400" : "text-[#ff941c]"}`}>
              {order.paymentStatus}
            </span>
          )}
        </div>
      </div>

      {/* Customer Card Box with WhatsApp button */}
      <div className="rounded-xl bg-[#0c0a08] border border-[#231e15] p-3 sm:p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-full ${order.customer.avatarColor} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm`}
          >
            {order.customer.initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-xs sm:text-sm truncate">
              {order.customer.name}
            </p>
            <p className="text-[11px] text-[#88837a] truncate flex items-center gap-1 mt-0.5">
              <EnvelopeSimple size={12} />
              <span>{order.customer.email || "Email not given"}</span>
            </p>
            <p className="text-[11px] text-[#88837a] truncate flex items-center gap-1 mt-0.5">
              <Phone size={12} />
              <span>{order.customer.phone || "Phone number not given"}</span>
            </p>
          </div>
        </div>

        {/* Contact Actions */}
        <div className="flex flex-wrap gap-2 shrink-0">
          {/* WhatsApp Action button */}
          {order.customer.phone ? (
            <a
              href={`https://wa.me/${order.customer.phone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#25d366]/15 hover:bg-[#25d366]/25 border border-[#25d366]/35 text-[#25d366] text-[11px] font-semibold transition-all duration-200 cursor-pointer text-center leading-tight"
            >
              <WhatsappLogo size={14} weight="fill" />
              <span className="hidden sm:inline">WhatsApp</span>
              <span className="sm:hidden">WA</span>
            </a>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-zinc-800/50 border border-zinc-700/50 text-zinc-500 text-[11px] font-semibold cursor-not-allowed opacity-50 grayscale">
              <WhatsappLogo size={14} weight="fill" />
              <span className="hidden sm:inline">WhatsApp</span>
              <span className="sm:hidden">WA</span>
            </div>
          )}

          {/* Email Action button */}
          {order.customer.email ? (
            <a
              href={`mailto:${order.customer.email}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/35 text-blue-400 text-[11px] font-semibold transition-all duration-200 cursor-pointer text-center leading-tight"
            >
              <Envelope size={14} weight="fill" />
              <span className="hidden sm:inline">Email</span>
              <span className="sm:hidden">@</span>
            </a>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-zinc-800/50 border border-zinc-700/50 text-zinc-500 text-[11px] font-semibold cursor-not-allowed opacity-50 grayscale">
              <Envelope size={14} weight="fill" />
              <span className="hidden sm:inline">Email</span>
              <span className="sm:hidden">@</span>
            </div>
          )}
        </div>
      </div>

      {/* Product Item Row */}
      <div className="flex items-center justify-between gap-3 py-2 border-b border-[#1c1811]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 overflow-hidden">
            {order.product.image ? (
              <img
                src={order.product.image}
                alt={order.product.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <Package size={20} className="text-[#88837a]" />
            )}
          </div>
          <div className="min-w-0">
            <h5 className="font-semibold text-white text-xs sm:text-sm truncate">
              {order.product.name}
            </h5>
            <p className="text-[#88837a] text-xs mt-0.5">
              {order.product.itemSummary}
            </p>
          </div>
        </div>
        <span className="font-bold text-white text-xs sm:text-sm shrink-0">
          ₦{order.subtotal.toLocaleString()}
        </span>
      </div>

      {/* Financial Breakdown */}
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between text-[#88837a]">
          <span>Subtotal</span>
          <span className="text-white font-medium">
            ₦{order.subtotal.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between text-[#88837a]">
          <span>Delivery</span>
          <span className="text-white font-medium">
            {order.deliveryFee !== null ? `₦${order.deliveryFee.toLocaleString()}` : "Not set"}
          </span>
        </div>
        <div className="flex justify-between text-sm sm:text-base font-bold text-white pt-1 border-t border-[#1c1811]">
          <span>Total</span>
          <span>₦{order.total.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-[#88837a]">Payment:</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/20 text-[#10b981] text-[11px] font-semibold">
            {order.paymentMethod}
          </span>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="pt-2 border-t border-[#1c1811] space-y-1">
        <span className="text-xs text-[#88837a] font-medium block">
          Delivery Address:
        </span>
        <div className="flex items-start gap-2 text-xs text-white">
          <MapPin size={15} className="text-[#f6b91c] shrink-0 mt-0.5" />
          <p className="leading-relaxed">{order.deliveryAddress}</p>
        </div>
      </div>

      {/* Order Progress Steps Timeline */}
      <div className="pt-2 border-t border-[#1c1811] space-y-2.5">
        <div className="space-y-2.5 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[#231e15]">
          {order.timeline.map((step, idx) => (
            <div key={idx} className="flex items-start gap-3 relative pl-6">
              {/* Dot */}
              <div
                className={`absolute left-0 top-0.5 w-4 h-4 rounded-full flex items-center justify-center ${step.completed && !step.current
                  ? "bg-[#22c55e] text-black"
                  : step.current
                    ? "bg-[#f6b91c] text-black animate-pulse"
                    : "bg-[#231e15] border border-[#383124]"
                  }`}
              >
                {step.completed && !step.current && (
                  <Check size={10} weight="bold" />
                )}
                {step.current && (
                  <div className="w-1.5 h-1.5 rounded-full bg-black" />
                )}
              </div>
              <div>
                <p
                  className={`text-xs font-semibold ${step.completed || step.current ? "text-white" : "text-[#6a6456]"
                    }`}
                >
                  {step.title}
                </p>
                {step.time && (
                  <p className="text-[11px] text-[#88837a] mt-0.5">
                    {step.time}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-2 border-t border-[#1c1811]">
        {order.customer.email ? (
          <a
            href={`mailto:${order.customer.email}`}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#14120e] hover:bg-[#1c1812] border border-[#231e15] hover:border-[#f6b91c]/30 text-white font-medium text-xs sm:text-sm transition-all duration-200 cursor-pointer no-underline text-center"
          >
            <EnvelopeSimple size={16} />
            <span>Contact customer</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 text-zinc-500 opacity-50 cursor-not-allowed font-medium text-xs sm:text-sm transition-all duration-200 grayscale"
          >
            <EnvelopeSimple size={16} />
            <span>Contact customer</span>
          </button>
        )}
      </div>
    </div>
  );
}

const DATE_RANGE_OPTIONS = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This week", value: "this_week" },
  { label: "This month", value: "this_month" },
  { label: "Last 3 months", value: "last_3_months" },
  { label: "All time", value: "all_time" },
] as const;

type DateRangeValue = (typeof DATE_RANGE_OPTIONS)[number]["value"];

function matchesDateRange(
  rawDate: string | null | undefined,
  range: DateRangeValue,
): boolean {
  if (range === "all_time") return true;
  if (!rawDate) return false;
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (range === "today") {
    return date >= startOfToday;
  }
  if (range === "yesterday") {
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);
    return date >= startOfYesterday && date < startOfToday;
  }
  if (range === "this_week") {
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    return date >= startOfWeek;
  }
  if (range === "this_month") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return date >= startOfMonth;
  }
  if (range === "last_3_months") {
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return date >= threeMonthsAgo;
  }
  return true;
}

const AVATAR_COLORS = [
  "bg-[#8b5cf6]",
  "bg-[#2563eb]",
  "bg-[#059669]",
  "bg-[#d97706]",
  "bg-[#db2777]",
];

function normalizePaymentStatus(raw?: string | null): PaymentStatus {
  const value = (raw || "").trim().toLowerCase();
  if (value === "paid" || value === "completed" || value === "success") return "Paid";
  if (value === "failed" || value === "declined" || value === "error") return "Failed";
  if (value === "refunded") return "Refunded";
  return "Pending";
}

function normalizeOrderStatus(raw?: string | null, paymentStatus?: PaymentStatus): OrderStatus {
  const value = (raw || "").trim().toLowerCase();
  if (value === "processing") return "Processing";
  if (value === "shipped") return "Shipped";
  if (value === "delivered" || value === "completed") return "Delivered";
  if (value === "cancelled" || value === "canceled" || value === "failed") return "Cancelled";
  if (paymentStatus === "Paid") return "Processing";
  return "Pending";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function mapSupabaseOrderToOrderItem(
  row: SupabaseOrderRow,
  index: number,
): OrderItem {
  const id = String(row.id ?? row.order_id ?? index + 1);
  void id.replace(/-/g, "").slice(0, 6).toUpperCase();
  const customerName = row.customer_name?.trim() || "Customer";
  const paymentStatus = normalizePaymentStatus(row.payment_status);
  const orderStatus = normalizeOrderStatus(row.order_status, paymentStatus);
  const quantity = Number(row.quantity ?? 1) || 1;
  const deliveryFee = row.delivery_fee !== null && row.delivery_fee !== undefined ? Number(row.delivery_fee) : null;
  const deliveryFeeCalculated = deliveryFee !== null;
  const displayDeliveryFee = deliveryFee ?? 0;
  const total = Number(row.total_amount ?? row.total ?? row.subtotal ?? 0) || 0;
  const unitPrice = Math.max(0, Math.round((total - displayDeliveryFee) / quantity));
  const productName = row.product_name?.trim() || "Store Order";
  const createdDate = row.created_at ? new Date(row.created_at) : null;
  const formattedDate =
    createdDate && !Number.isNaN(createdDate.getTime())
      ? createdDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      : "—";

  const subtotal = Number(row.subtotal ?? Math.max(0, total - displayDeliveryFee)) || 0;
  const isPaid = paymentStatus === "Paid";

  return {
    id,
    orderNumber: id,
    customer: {
      name: customerName,
      initials: getInitials(customerName),
      avatarColor: AVATAR_COLORS[index % AVATAR_COLORS.length],
      email: row.customer_email || "",
      phone: row.customer_phone || "",
    },
    product: {
      name: productName,
      quantity,
      unitPrice,
      image: row.order_image_url || "",
      itemSummary: row.quantity
        ? `${productName} · ${quantity} ${quantity === 1 ? "item" : "items"}`
        : productName,
    },
    date: formattedDate,
    rawCreatedAt: row.created_at ?? null,
    subtotal,
    total,
    deliveryFee,
    deliveryFeeCalculated,
    paymentStatus,
    paymentMethod: row.payment_method || `${paymentStatus} · Online`,
    orderStatus,
    deliveryAddress: row.delivery_address || "No delivery address provided",
    timeline: [
      {
        title: "Order placed",
        time: formattedDate,
        completed: true,
        current: false,
      },
      {
        title: isPaid ? "Payment confirmed" : `Payment ${paymentStatus.toLowerCase()}`,
        time: row.paid_at ? formattedDate : undefined,
        completed: isPaid,
        current: paymentStatus === "Pending",
      },
    ],
  };
}

export default function DashboardOrders() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [deliveryFilter, setDeliveryFilter] = useState<string>("All");
  const [statsDateRange, setStatsDateRange] = useState<DateRangeValue>("all_time");
  const [tableDateRange, setTableDateRange] = useState<DateRangeValue>("all_time");
  const [isStatsDateOpen, setIsStatsDateOpen] = useState(false);
  const [isPaymentDropdownOpen, setIsPaymentDropdownOpen] = useState(false);
  const [isDeliveryDropdownOpen, setIsDeliveryDropdownOpen] = useState(false);
  const [isTableDateOpen, setIsTableDateOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [isOrderActionsOpen, setIsOrderActionsOpen] = useState(false);
  const [orderActionsTargetId, setOrderActionsTargetId] = useState<string>("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStatus, setEditingStatus] = useState<boolean>(false);
  const [newStatus, setNewStatus] = useState<"Paid" | "Pending" | "Failed">("Pending");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [isDeletingOrder, setIsDeletingOrder] = useState(false);

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      try {
        const rows =
          deliveryFilter === "Calculated" || deliveryFilter === "Not Calculated"
            ? await GetOrdersByDeliveryFeeStatus(
              deliveryFilter === "Calculated" ? "calculated" : "not_calculated",
            )
            : await GetOrders();
        const mapped = rows.map(mapSupabaseOrderToOrderItem);
        setOrders(mapped);
        if (mapped.length > 0) {
          setSelectedOrderId(mapped[0].id);
        }
      } catch (err) {
        console.error("Failed to load orders:", err);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [deliveryFilter]);

  useEffect(() => {
    if (!isStatsDateOpen && !isPaymentDropdownOpen && !isDeliveryDropdownOpen && !isTableDateOpen && !isOrderActionsOpen) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-orders-dropdown]") && !target?.closest("[data-order-actions]")) {
        setIsStatsDateOpen(false);
        setIsPaymentDropdownOpen(false);
        setIsDeliveryDropdownOpen(false);
        setIsTableDateOpen(false);
        setIsOrderActionsOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsStatsDateOpen(false);
        setIsPaymentDropdownOpen(false);
        setIsDeliveryDropdownOpen(false);
        setIsTableDateOpen(false);
        setIsOrderActionsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isStatsDateOpen, isPaymentDropdownOpen, isDeliveryDropdownOpen, isTableDateOpen, isOrderActionsOpen]);

  const statsOrders = useMemo(
    () => orders.filter((o) => matchesDateRange(o.rawCreatedAt, statsDateRange)),
    [orders, statsDateRange],
  );

  const totalOrdersCount = statsOrders.length;
  const pendingPaymentCount = useMemo(
    () => statsOrders.filter((o) => o.paymentStatus === "Pending").length,
    [statsOrders],
  );
  const failedPaymentCount = useMemo(
    () => statsOrders.filter((o) => o.paymentStatus === "Failed").length,
    [statsOrders],
  );
  const paidPaymentCount = useMemo(
    () => statsOrders.filter((o) => o.paymentStatus === "Paid").length,
    [statsOrders],
  );

  const paidRevenue = useMemo(
    () =>
      statsOrders
        .filter((o) => o.paymentStatus === "Paid")
        .reduce((sum, o) => sum + o.total, 0),
    [statsOrders],
  );
  const pendingRevenue = useMemo(
    () =>
      statsOrders
        .filter((o) => o.paymentStatus === "Pending")
        .reduce((sum, o) => sum + o.total, 0),
    [statsOrders],
  );
  const avgOrderValue = useMemo(
    () =>
      statsOrders.length > 0
        ? Math.round(
          statsOrders.reduce((sum, o) => sum + o.total, 0) / statsOrders.length,
        )
        : 0,
    [statsOrders],
  );

  const statsDateLabel =
    DATE_RANGE_OPTIONS.find((opt) => opt.value === statsDateRange)?.label ??
    "All time";
  const tableDateLabel =
    DATE_RANGE_OPTIONS.find((opt) => opt.value === tableDateRange)?.label ??
    "All time";

  // Selected Order for Details panel (defaults to the first order)
  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || orders[0],
    [orders, selectedOrderId],
  );

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Table date filter
      if (!matchesDateRange(order.rawCreatedAt, tableDateRange)) return false;

      // Payment filter
      if (paymentFilter !== "All" && order.paymentStatus !== paymentFilter) return false;

      // Delivery Fee filter
      if (deliveryFilter === "Calculated" && !order.deliveryFeeCalculated) return false;
      if (deliveryFilter === "Not Calculated" && order.deliveryFeeCalculated) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesId = order.orderNumber.toLowerCase().includes(query);
        const matchesCustomer = order.customer.name.toLowerCase().includes(query);
        const matchesProduct = order.product.name.toLowerCase().includes(query);
        if (!matchesId && !matchesCustomer && !matchesProduct) return false;
      }

      return true;
    });
  }, [orders, tableDateRange, paymentFilter, deliveryFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [tableDateRange, paymentFilter, searchQuery, orders.length]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, currentPage]);

  const deleteOrder = async () => {
    if (!orderToDelete || isDeletingOrder) return;
    setIsDeletingOrder(true);
    try {
      await DeleteOrder(orderToDelete);
      setOrders((prev) => prev.filter((o) => o.id !== orderToDelete));
      if (selectedOrderId === orderToDelete) {
        setSelectedOrderId("");
        setIsMobileModalOpen(false);
      }
      setIsDeleteModalOpen(false);
      setOrderToDelete(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete order.";
      console.error("Delete order error:", message);
      setIsDeleteModalOpen(false);
      setOrderToDelete(null);
      window.alert(`Failed to delete order: ${message}`);
    } finally {
      setIsDeletingOrder(false);
    }
  };

  const handleExportOrders = () => {
    if (filteredOrders.length === 0) return;

    const escapeCsv = (value: unknown) => {
      const str = String(value ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Order ID",
      "Customer Name",
      "Phone",
      "Email",
      "Date",
      "Subtotal",
      "Delivery Fee",
      "Total",
      "Payment Status",
      "Delivery Address",
    ];

    const rows = filteredOrders.map((o) =>
      [
        o.orderNumber,
        o.customer.name,
        o.customer.phone,
        o.customer.email,
        o.date,
        o.subtotal,
        o.deliveryFee,
        o.total,
        o.paymentStatus,
        o.deliveryAddress,
      ]
        .map(escapeCsv)
        .join(","),
    );

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle clicking an order row:
  // On desktop, it updates the side-by-side view.
  // On mobile / screens where side-by-side isn't possible, it opens the modal popup!
  const handleOrderClick = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsMobileModalOpen(true);
  };

  return (
    <>
      <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-y-auto xl:overflow-hidden xl:min-h-0 xl:flex xl:flex-col dash-scrollbar">
        {/* Max-width container to prevent over-stretching on TVs / large ultra-wides */}
        <div className="w-full max-w-[1600px] 2xl:max-w-[1680px] mx-auto flex-1 xl:min-h-0 flex flex-col space-y-3 sm:space-y-4">

          {/* ─── 1. Page Title & Action Bar (Shrink-0) ─── */}
          <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#f6b91c]/15 border border-[#f6b91c]/25 flex items-center justify-center text-[#f6b91c] shrink-0 shadow-[0_0_16px_rgba(246,185,28,0.12)]">
                <Package size={26} weight="fill" className="text-[#f6b91c]" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-none">
                  Orders
                </h1>
                <p className="text-[11px] sm:text-xs text-[#88837a] mt-1 font-normal">
                  Track, manage and fulfil your customer orders.
                </p>
              </div>
            </div>

            {/* Right Side Buttons: Stats Date Filter + Export Orders */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              <div data-orders-dropdown className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsStatsDateOpen((prev) => !prev);
                    setIsPaymentDropdownOpen(false);
                    setIsTableDateOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#d4cfc5] text-xs font-medium transition-all duration-200 cursor-pointer"
                >
                  <CalendarBlank size={15} className="text-[#88837a]" />
                  <span>{statsDateLabel}</span>
                  <CaretDown size={13} className="text-[#88837a]" />
                </button>
                {isStatsDateOpen && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50 text-left">
                    {DATE_RANGE_OPTIONS.map((opt) => (
                      <div
                        key={opt.value}
                        onClick={() => {
                          setStatsDateRange(opt.value);
                          setIsStatsDateOpen(false);
                        }}
                        className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${statsDateRange === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleExportOrders}
                disabled={filteredOrders.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] font-bold text-xs shadow-[0_4px_16px_rgba(246,185,28,0.25)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <Export size={15} weight="bold" />
                <span>Export Orders</span>
              </button>
            </div>
          </div>

          {/* ─── 2. Top 4 Stat Cards Row (Shrink-0, compact height) ─── */}
          <div className="shrink-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {/* 1. Total Orders */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] p-3.5 sm:p-4 flex flex-col justify-between min-h-[105px] hover:border-[#f6b91c]/50 transition-all duration-300 group">
              <div className="relative z-10 flex items-start gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#f6b91c]/15 border border-[#f6b91c]/30 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(246,185,28,0.18)]">
                  <Package size={20} weight="fill" className="text-[#f6b91c]" />
                </div>
                <div>
                  <span className="text-[11px] sm:text-xs font-medium text-[#88837a] block leading-tight">
                    Total Orders
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5 leading-none">
                    {totalOrdersCount}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#22c55e] mt-1">
                    <ArrowUp size={11} weight="bold" />
                    <span>All orders</span>
                  </div>
                </div>
              </div>
              <div className="absolute right-0 bottom-0 w-[50%] h-[45px] pointer-events-none overflow-hidden">
                <StatSparkline
                  color="#f6b91c"
                  pathD="M 0 45 C 30 40, 50 25, 75 32 C 100 38, 125 15, 160 22"
                />
              </div>
            </div>

            {/* 2. Pending */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] p-3.5 sm:p-4 flex flex-col justify-between min-h-[105px] hover:border-[#ff941c]/50 transition-all duration-300 group">
              <div className="relative z-10 flex items-start gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#ff941c]/15 border border-[#ff941c]/30 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(255,148,28,0.18)]">
                  <Clock size={20} weight="fill" className="text-[#ff941c]" />
                </div>
                <div>
                  <span className="text-[11px] sm:text-xs font-medium text-[#88837a] block leading-tight">
                    Pending
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5 leading-none">
                    {pendingPaymentCount}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#ff941c] mt-1">
                    <span>Awaiting payment</span>
                  </div>
                </div>
              </div>
              <div className="absolute right-0 bottom-0 w-[50%] h-[45px] pointer-events-none overflow-hidden">
                <StatSparkline
                  color="#ff941c"
                  pathD="M 0 50 C 35 48, 60 30, 95 38 C 120 44, 135 25, 160 30"
                />
              </div>
            </div>

            {/* 3. Failed */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] p-3.5 sm:p-4 flex flex-col justify-between min-h-[105px] hover:border-rose-500/50 transition-all duration-300 group">
              <div className="relative z-10 flex items-start gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(244,63,94,0.18)]">
                  <WarningCircle size={20} weight="fill" className="text-rose-400" />
                </div>
                <div>
                  <span className="text-[11px] sm:text-xs font-medium text-[#88837a] block leading-tight">
                    Failed
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5 leading-none">
                    {failedPaymentCount}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-400 mt-1">
                    <span>Payment failed</span>
                  </div>
                </div>
              </div>
              <div className="absolute right-0 bottom-0 w-[50%] h-[45px] pointer-events-none overflow-hidden">
                <StatSparkline
                  color="#f43f5e"
                  pathD="M 0 46 C 30 46, 65 20, 100 28 C 125 35, 140 18, 160 25"
                />
              </div>
            </div>

            {/* 4. Paid */}
            <div className="relative overflow-hidden rounded-2xl bg-[#110f0c] border border-[#231e15] p-3.5 sm:p-4 flex flex-col justify-between min-h-[105px] hover:border-[#22c55e]/50 transition-all duration-300 group">
              <div className="relative z-10 flex items-start gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(34,197,94,0.18)]">
                  <CheckCircle size={20} weight="fill" className="text-[#22c55e]" />
                </div>
                <div>
                  <span className="text-[11px] sm:text-xs font-medium text-[#88837a] block leading-tight">
                    Paid
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5 leading-none">
                    {paidPaymentCount}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#22c55e] mt-1">
                    <ArrowUp size={11} weight="bold" />
                    <span>Confirmed</span>
                  </div>
                </div>
              </div>
              <div className="absolute right-0 bottom-0 w-[50%] h-[45px] pointer-events-none overflow-hidden">
                <StatSparkline
                  color="#22c55e"
                  pathD="M 0 52 C 30 45, 60 35, 90 28 C 120 20, 140 30, 160 18"
                />
              </div>
            </div>
          </div>

          {/* ─── 3. Revenue & Order Summary Strip (Shrink-0) ─── */}
          <div className="shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#110f0c] border border-[#231e15]">
              <span className="text-xs text-[#88837a] font-medium">
                Paid Revenue
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#22c55e]">
                ₦{paidRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#110f0c] border border-[#231e15]">
              <span className="text-xs text-[#88837a] font-medium">
                Pending Value
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#ff941c]">
                ₦{pendingRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#110f0c] border border-[#231e15]">
              <span className="text-xs text-[#88837a] font-medium">
                Avg. Order Value
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#f6b91c]">
                ₦{avgOrderValue.toLocaleString()}
              </span>
            </div>
          </div>

          {/* ─── 4. Search Bar & Dropdown Filters Bar (Shrink-0) ─── */}
          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            {/* Search input */}
            <div className="flex-1 relative">
              <div className="flex items-center gap-2.5 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/50 focus-within:ring-2 focus-within:ring-[#f6b91c]/10 rounded-xl px-3.5 py-2 transition-all duration-200">
                <MagnifyingGlass
                  size={16}
                  className="text-[#6a6456] shrink-0"
                  weight="bold"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order ID, customer or product..."
                  className="w-full bg-transparent text-[#f5f1e6] placeholder:text-[#5a5649] text-xs outline-none border-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-[#88837a] hover:text-white cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Dropdowns */}
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {/* Payment Status Dropdown */}
              <div data-orders-dropdown className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaymentDropdownOpen((prev) => !prev);
                    setIsTableDateOpen(false);
                    setIsStatsDateOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#d4cfc5] text-xs font-medium transition-all duration-200 cursor-pointer"
                >
                  <span>
                    {paymentFilter === "All" ? "Payment status" : paymentFilter}
                  </span>
                  <CaretDown size={13} className="text-[#88837a]" />
                </button>
                {isPaymentDropdownOpen && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {["All", "Paid", "Pending", "Failed", "Refunded"].map((status) => (
                      <div
                        key={status}
                        onClick={() => {
                          setPaymentFilter(status);
                          setIsPaymentDropdownOpen(false);
                        }}
                        className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${paymentFilter === status
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {status === "All" ? "All Payment Statuses" : status}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delivery Fee Dropdown */}
              <div data-orders-dropdown className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsDeliveryDropdownOpen((prev) => !prev);
                    setIsPaymentDropdownOpen(false);
                    setIsTableDateOpen(false);
                    setIsStatsDateOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#d4cfc5] text-xs font-medium transition-all duration-200 cursor-pointer"
                >
                  <span>{deliveryFilter === "All" ? "Delivery Fee" : deliveryFilter}</span>
                  <CaretDown size={13} className="text-[#88837a]" />
                </button>
                {isDeliveryDropdownOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {[
                      { value: "All", label: "All Delivery Fee Status" },
                      { value: "Calculated", label: "Delivery Fee Calculated" },
                      { value: "Not Calculated", label: "Delivery Fee Not Calculated" },
                    ].map((opt) => (
                      <div
                        key={opt.value}
                        onClick={() => {
                          setDeliveryFilter(opt.value);
                          setIsDeliveryDropdownOpen(false);
                        }}
                        className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${deliveryFilter === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Table Date Dropdown */}
              <div data-orders-dropdown className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsTableDateOpen((prev) => !prev);
                    setIsPaymentDropdownOpen(false);
                    setIsStatsDateOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#110f0c] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#d4cfc5] text-xs font-medium transition-all duration-200 cursor-pointer"
                >
                  <CalendarBlank size={14} className="text-[#88837a]" />
                  <span>{tableDateLabel}</span>
                  <CaretDown size={13} className="text-[#88837a]" />
                </button>
                {isTableDateOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-44 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-1 z-50">
                    {DATE_RANGE_OPTIONS.map((opt) => (
                      <div
                        key={opt.value}
                        onClick={() => {
                          setTableDateRange(opt.value);
                          setIsTableDateOpen(false);
                        }}
                        className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-[#1f1b13] hover:text-[#f6b91c] ${tableDateRange === opt.value
                          ? "text-[#f6b91c] font-semibold"
                          : "text-[#b0aaa0]"
                          }`}
                      >
                        {opt.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ─── 5. Table (Left) & Order Details (Right on Desktop) ─── */}
          {/* On desktop: spans the remaining height with max-height to avoid over-spanning */}
          <div className="flex-1 xl:min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch xl:overflow-hidden">

            {/* ─── LEFT: Orders Table Column ─── */}
            {/* Spans remaining height with max-height bounded to viewport */}
            <div className="xl:col-span-8 flex flex-col min-h-0 h-full max-h-full xl:max-h-[calc(100vh-270px)] overflow-hidden">
              {/* Scrollable table container: on mobile max-h-[365px] fits approximately 5 orders; on desktop flex-1 max-h-full */}
              <div className="flex-1 min-h-0 max-h-[365px] sm:max-h-[390px] xl:max-h-full rounded-2xl bg-[#110f0c] border border-[#231e15] overflow-y-auto overflow-x-auto dash-scrollbar">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead className="sticky top-0 z-10 bg-[#110f0c] border-b border-[#1c1812] text-[11px] font-semibold text-[#6a6456] tracking-wider uppercase">
                    <tr>
                      <th className="py-3 px-4 sm:px-5">ORDER</th>
                      <th className="py-3 px-4">CUSTOMER</th>
                      <th className="py-3 px-4">DATE</th>
                      <th className="py-3 px-4">TOTAL</th>
                      <th className="py-3 px-4">PAYMENT</th>
                      <th className="py-3 px-4 text-center">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1c1812]/70 text-xs sm:text-sm">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#88837a]">
                          Loading orders...
                        </td>
                      </tr>
                    ) : filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#88837a]">
                          {orders.length === 0
                            ? "No orders found yet."
                            : "No orders match your filter criteria."}
                        </td>
                      </tr>
                    ) : (
                      paginatedOrders.map((order) => {
                        const isSelected = order.id === selectedOrderId;
                        return (
                          <tr
                            key={order.id}
                            onClick={() => handleOrderClick(order.id)}
                            className={`transition-all duration-150 cursor-pointer ${isSelected
                              ? "bg-[#18140c] border-y border-[#f6b91c]/50 shadow-[inset_0_0_15px_rgba(246,185,28,0.06)]"
                              : "hover:bg-[#14120e]"
                              }`}
                          >
                            {/* Order Number */}
                            <td className="py-3.5 px-4 sm:px-5 font-semibold text-white whitespace-nowrap max-w-[130px]">
                              <span
                                title={order.orderNumber}
                                className="block truncate max-w-[110px]"
                              >
                                {order.orderNumber}
                              </span>
                            </td>

                            {/* Customer Info */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`w-7 h-7 rounded-full ${order.customer.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm`}
                                >
                                  {order.customer.initials}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-white truncate text-xs">
                                    {order.customer.name}
                                  </p>
                                  <p className="text-[#88837a] text-[11px] truncate mt-0.5">
                                    {order.product.itemSummary}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Date */}
                            <td className="py-3.5 px-4 text-[#b0aaa0] text-xs whitespace-nowrap">
                              {order.date}
                            </td>

                            {/* Total */}
                            <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                              <div className="text-xs">
                                ₦{order.total.toLocaleString()}
                              </div>
                              {order.deliveryFeeCalculated ? (
                                <div className="text-[10px] text-[#88837a] mt-0.5">
                                  incl. delivery ₦{order.deliveryFee?.toLocaleString() ?? 0}
                                </div>
                              ) : (
                                <div className="text-[10px] text-[#ff941c]/80 mt-0.5">
                                  delivery fee not set
                                </div>
                              )}
                            </td>

                            {/* Payment Status Text */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`text-xs font-semibold ${order.paymentStatus === "Paid" ? "text-[#10b981]" : order.paymentStatus === "Failed" ? "text-rose-400" : "text-[#ff941c]"}`}>
                                {order.paymentStatus}
                              </span>
                            </td>

                            {/* Action */}
                            <td className="py-3.5 px-4 text-center">
                              <div data-order-actions className="relative">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOrderActionsTargetId(order.id);
                                    setIsOrderActionsOpen(true);
                                  }}
                                  className="p-1 rounded-lg text-[#88837a] hover:text-[#f6b91c] hover:bg-[#1f1b13] transition-colors cursor-pointer"
                                >
                                  <DotsThree size={18} weight="bold" />
                                </button>
                                {isOrderActionsOpen && orderActionsTargetId === order.id && (
                                  <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#14120e] border border-[#231e15] rounded-xl shadow-2xl py-2 z-50">
                                    <div className="px-3 py-1 text-[10px] text-[#88837a] uppercase tracking-wider font-semibold mb-2 border-b border-[#231e15]">
                                      Order Actions
                                    </div>
                                    <div
                                      className="px-2 py-1.5 cursor-pointer hover:bg-[#1f1b13] text-[#f6b91c] text-xs font-semibold border-b border-[#231e15]"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setIsOrderActionsOpen(false);
                                        const targetOrder = orders.find((o) => o.id === orderActionsTargetId);
                                        if (targetOrder) {
                                          setSelectedOrderId(targetOrder.id);
                                        }
                                        // Open edit modal for both desktop and mobile
                                        setIsEditModalOpen(true);
                                      }}
                                    >
                                      Edit Order
                                    </div>
                                    <div
                                      className="px-2 py-1.5 cursor-pointer hover:bg-[#1f1b13] text-[#f6b91c] text-xs font-semibold"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setIsOrderActionsOpen(false);
                                        setOrderToDelete(orderActionsTargetId);
                                        setIsDeleteModalOpen(true);
                                      }}
                                    >
                                      Delete Order
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="shrink-0 flex flex-col sm:flex-row items-center justify-between gap-2 pt-2.5">
                <p className="text-xs text-[#88837a]">
                  {filteredOrders.length === 0
                    ? "Showing 0 of 0 orders"
                    : `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                      currentPage * PAGE_SIZE,
                      filteredOrders.length,
                    )} of ${filteredOrders.length} orders`}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="w-6.5 h-6.5 rounded-full hover:bg-[#1a1712] text-[#88837a] hover:text-white font-medium text-xs flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <CaretLeft size={13} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-6.5 h-6.5 rounded-full text-xs flex items-center justify-center transition-colors cursor-pointer ${page === currentPage
                        ? "bg-[#f6b91c] text-[#111111] font-bold shadow-md"
                        : "hover:bg-[#1a1712] text-[#88837a] hover:text-white font-medium"
                        }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="w-6.5 h-6.5 rounded-full hover:bg-[#1a1712] text-[#88837a] hover:text-white font-medium text-xs flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <CaretRight size={13} />
                  </button>
                </div>
              </div>
            </div>

            {/* ─── RIGHT: Order Details Panel (Side-by-Side on Desktop only >= xl) ─── */}
            {/* On desktop: spans remaining height with max-height to avoid over-spanning */}
            <div className="hidden xl:flex xl:col-span-4 flex-col min-h-0 h-full max-h-full xl:max-h-[calc(100vh-270px)] rounded-2xl bg-[#110f0c] border border-[#231e15] overflow-hidden shadow-xl">
              <div className="flex-1 min-h-0 max-h-full overflow-y-auto p-4 sm:p-5 space-y-4 dash-scrollbar">
                {selectedOrder && (
                  <OrderDetailsView
                    order={selectedOrder}
                    isEditingStatus={editingStatus}
                    currentStatus={newStatus}
                    onStatusChange={(status) => setNewStatus(status as "Paid" | "Pending" | "Failed")}
                    onSaveStatus={() => {
                      if (!supabase) return;
                      supabase
                        .from("orders")
                        .update({ payment_status: newStatus })
                        .eq("id", selectedOrder.id)
                        .then(() => {
                          setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, paymentStatus: newStatus } : o));
                          setEditingStatus(false);
                        });
                    }}
                    onCancelEdit={() => setEditingStatus(false)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ─── Mobile / Tablet Popup Modal (< xl) ─── */}
      {isMobileModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 xl:hidden flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm transition-all duration-200">
          {/* Backdrop click to dismiss */}
          <div
            className="absolute inset-0"
            onClick={() => setIsMobileModalOpen(false)}
          />
          {/* Modal Container */}
          <div className="relative z-10 w-full sm:max-w-lg max-h-[90vh] bg-[#110f0c] border border-[#231e15] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom duration-200">
            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 dash-scrollbar">
              <OrderDetailsView
                order={selectedOrder}
                onClose={() => setIsMobileModalOpen(false)}
                isEditingStatus={editingStatus}
                currentStatus={newStatus}
                onStatusChange={(status) => setNewStatus(status as "Paid" | "Pending" | "Failed")}
                onSaveStatus={() => {
                  if (!supabase) return;
                  supabase
                    .from("orders")
                    .update({ payment_status: newStatus })
                    .eq("id", selectedOrder.id)
                    .then(() => {
                      setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, paymentStatus: newStatus } : o));
                      setEditingStatus(false);
                    });
                }}
                onCancelEdit={() => setEditingStatus(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && orderToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => {
            if (!isDeletingOrder) {
              setIsDeleteModalOpen(false);
              setOrderToDelete(null);
            }
          }}
        >
          {/* Modal Container */}
          <div
            className="relative z-10 bg-[#110f0c] border border-[#231e15] rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white mb-2">Delete Order</h3>
            <p className="text-[#b0aaa0] text-sm mb-6">
              Are you sure you want to delete this order? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={isDeletingOrder}
                onClick={() => { setIsDeleteModalOpen(false); setOrderToDelete(null); }}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800/50 border border-zinc-700 text-zinc-400 hover:bg-[#1f1b13] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingOrder}
                onClick={() => { deleteOrder(); }}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeletingOrder ? "Deleting..." : "Delete Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {isEditModalOpen && selectedOrder && (
        <EditOrderModal
          order={selectedOrder}
          onClose={() => setIsEditModalOpen(false)}
          onSaved={(updated) => {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === updated.id
                  ? {
                      ...o,
                      paymentStatus: updated.paymentStatus,
                      orderStatus: updated.orderStatus,
                      deliveryAddress: updated.deliveryAddress,
                      deliveryFee: updated.deliveryFee,
                      deliveryFeeCalculated: updated.deliveryFee !== null,
                      total: o.subtotal + (updated.deliveryFee ?? 0),
                    }
                  : o,
              ),
            );
          }}
        />
      )}
    </>
  );
}
