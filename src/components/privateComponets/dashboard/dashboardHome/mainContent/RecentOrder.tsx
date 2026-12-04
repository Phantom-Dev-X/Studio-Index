import {
  ArrowRightIcon,
  BagIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  ReceiptIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import supabase from "../../../../../lib/supabase";

interface RecentOrderItem {
  order_id: string;
  customer_name: string;
  customer_phone: string | null;
  delivery_address: string | null;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  currency: string;
  payment_status: string;
  order_image_url: string | null;
  paid_at: string | null;
  created_at: string;
}

function formatCurrency(amount: number, currency = "NGN") {
  const symbol = currency === "NGN" ? "₦" : currency === "USD" ? "$" : `${currency} `;
  return `${symbol}${Number(amount || 0).toLocaleString("en-NG")}`;
}

function formatRelativeTime(dateStr: string | null) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
  });
}

function getStatusStyles(status: string) {
  const normalized = (status || "").toLowerCase();
  if (normalized === "paid" || normalized === "completed" || normalized === "success") {
    return {
      label: "Paid",
      pill: "bg-[#20D985]/12 text-[#20D985] border-[#20D985]/25",
      dot: "bg-[#20D985]",
      Icon: CheckCircleIcon,
    };
  }
  if (normalized === "pending" || normalized === "processing") {
    return {
      label: "Pending",
      pill: "bg-[#f6b91c]/12 text-[#f6b91c] border-[#f6b91c]/25",
      dot: "bg-[#f6b91c]",
      Icon: ClockIcon,
    };
  }
  return {
    label: status || "Unpaid",
    pill: "bg-rose-500/12 text-rose-400 border-rose-500/25",
    dot: "bg-rose-400",
    Icon: WarningCircleIcon,
  };
}

export default function RecentOrder() {
  const [orders, setOrders] = useState<RecentOrderItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const { data, error } = await supabase.rpc("get_recent_orders", {
        p_period: "all_time",
        p_limit: 5,
      });

      if (error) {
        console.error("Error fetching recent orders:", error.message);
        setOrders([]);
      } else {
        setOrders((data as RecentOrderItem[]) || []);
      }
      setLoading(false);
    };

    fetchRecentOrders();
  }, []);

  const toggleExpand = (orderId: string) => {
    setExpandedId((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <div className="@container min-[529px]:col-span-1 min-[1492px]:col-span-4 rounded-3xl bg-[#0c0a07] border border-[#231e15] p-5 sm:p-6 lg:p-7 flex flex-col justify-between min-h-[340px] sm:min-h-[380px] lg:min-h-[420px] h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1c1811] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-[#f6b91c] shrink-0">
            <BagIcon size={22} weight="fill" className="w-5 h-5 sm:w-6 sm:h-6" />
          </span>
          <h2 className="font-bold text-white tracking-tight whitespace-nowrap text-[clamp(1rem,4.2cqw,1.4rem)]">
            Recent Orders
          </h2>
          {orders && orders.length > 0 && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#f6b91c]/12 text-[#f6b91c] border border-[#f6b91c]/25">
              {orders.length}
            </span>
          )}
        </div>
        <button
          type="button"
          className="shrink-0 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#f6b91c] hover:text-[#ffd35c] transition-colors cursor-pointer group whitespace-nowrap"
        >
          <span>View All</span>
          <ArrowRightIcon
            size={15}
            weight="bold"
            className="transition-transform group-hover:translate-x-0.5"
          />
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex-1 flex flex-col justify-center gap-3 py-3">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#15120d] border border-[#221d15] animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#221d15]" />
                <div className="space-y-2">
                  <div className="w-28 h-3.5 rounded bg-[#221d15]" />
                  <div className="w-20 h-2.5 rounded bg-[#1d1812]" />
                </div>
              </div>
              <div className="space-y-2 flex flex-col items-end">
                <div className="w-16 h-3.5 rounded bg-[#221d15]" />
                <div className="w-12 h-4 rounded-full bg-[#1d1812]" />
              </div>
            </div>
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
          <div className="relative mb-3 flex items-center justify-center w-full">
            <div className="absolute w-[45%] h-[45%] min-w-[110px] min-h-[110px] bg-[#f6b91c]/10 rounded-full blur-xl pointer-events-none" />
            <img
              src="Glowing Golden Open Box.png"
              alt="No orders"
              className="w-[40%] max-w-[200px] min-w-[110px] lg:max-w-[240px] xl:max-w-[260px] h-auto object-contain relative z-10 drop-shadow-[0_8px_18px_rgba(246,185,28,0.15)]"
            />
          </div>
          <h3 className="text-base sm:text-lg md:text-xl font-bold text-white">
            No orders yet
          </h3>
          <p className="text-xs sm:text-sm text-[#88837a] mt-1 max-w-[220px] sm:max-w-[260px] leading-relaxed">
            Orders from customers will appear here.
          </p>
        </div>
      ) : (
        /* Orders List */
        <div className="flex-1 flex flex-col justify-start gap-2.5 py-3">
          {orders.map((order) => {
            const status = getStatusStyles(order.payment_status);
            const StatusIcon = status.Icon;
            const isExpanded = expandedId === order.order_id;
            const shortId = order.order_id.slice(0, 6).toUpperCase();
            const timeLabel = formatRelativeTime(order.paid_at || order.created_at);
            const initials = (order.customer_name || "?")
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            return (
              <div
                key={order.order_id}
                onClick={() => toggleExpand(order.order_id)}
                className={`group rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                  isExpanded
                    ? "bg-gradient-to-br from-[#1d170e] via-[#15120d] to-[#100e0a] border-[#f6b91c]/45 shadow-[0_8px_24px_-8px_rgba(246,185,28,0.2)]"
                    : "bg-gradient-to-r from-[#16130e]/90 to-[#110f0c]/95 border-[#231e15] hover:border-[#f6b91c]/35 hover:bg-[#1a1610]"
                }`}
              >
                {/* Main Row */}
                <div className="flex items-center justify-between gap-3 p-3 sm:p-3.5">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Order Thumbnail */}
                    <div className="relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#261f14] to-[#17130d] border border-white/10 overflow-hidden flex items-center justify-center shadow-inner">
                      <span className="text-xs font-bold text-[#f6b91c] select-none">
                        {initials}
                      </span>
                      {order.order_image_url && (
                        <img
                          src={order.order_image_url}
                          alt={order.customer_name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="absolute inset-0 w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>

                    {/* Customer & Location */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p className="text-white text-xs sm:text-sm font-semibold truncate group-hover:text-[#f6b91c] transition-colors">
                          {order.customer_name}
                        </p>
                        <span className="hidden @[360px]:inline-block shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#221d15] text-[#9c9486] border border-[#2f281d]">
                          #{shortId}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#88837a] mt-1 min-w-0 w-full">
                        {order.delivery_address ? (
                          <>
                            <MapPinIcon size={12} weight="fill" className="text-[#f6b91c]/70 shrink-0" />
                            <span className="truncate block min-w-0">{order.delivery_address}</span>
                          </>
                        ) : (
                          <span className="truncate">{timeLabel}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Amount & Status */}
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span className="text-white text-xs sm:text-sm font-bold tracking-tight">
                      {formatCurrency(order.total_amount, order.currency)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {timeLabel && (
                        <span className="hidden @[340px]:inline text-[10px] text-[#767065]">
                          {timeLabel}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-semibold ${status.pill}`}
                      >
                        <StatusIcon size={11} weight="fill" />
                        <span>{status.label}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expandable Receipt Details */}
                {isExpanded && (
                  <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#262016] bg-[#0e0c09]/60 text-[11px] sm:text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[#9c9486]">
                      {order.customer_phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <PhoneIcon size={13} className="text-[#f6b91c]" />
                          <span>{order.customer_phone}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#767065]">
                        <ReceiptIcon size={13} className="text-[#f6b91c]" />
                        <span>ID: #{shortId}</span>
                      </span>
                    </div>

                    {order.delivery_address && (
                      <div className="flex items-start gap-1.5 text-[#b3aa9b]">
                        <MapPinIcon size={13} className="text-[#f6b91c] shrink-0 mt-0.5" />
                        <span className="leading-snug">{order.delivery_address}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-[#1e1912] text-[#88837a]">
                      <div className="flex items-center gap-3">
                        <span>
                          Subtotal:{" "}
                          <strong className="text-[#d6cec0]">
                            {formatCurrency(order.subtotal, order.currency)}
                          </strong>
                        </span>
                        <span>
                          Delivery:{" "}
                          <strong className="text-[#d6cec0]">
                            {formatCurrency(order.delivery_fee, order.currency)}
                          </strong>
                        </span>
                      </div>
                      <span className="text-[#f6b91c] font-bold">
                        {formatCurrency(order.total_amount, order.currency)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
