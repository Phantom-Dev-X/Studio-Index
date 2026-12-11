import { useEffect, useState } from "react";
import { X } from "@phosphor-icons/react";
import {
  UpdateOrder,
  type OrderStatus,
  type PaymentStatus,
} from "../../../../services/dashboard/dashboardOrders/UpdateOrder";
import { changedOrderFields } from "../../../../services/dashboard/dashboardOrders/orderEdit";
import type { SupabaseOrderRow } from "../../../../services/dashboard/dashboardOrders/GetOrders";

export interface EditableOrder {
  id: string;
  orderNumber: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  deliveryAddress: string;
  deliveryFee: number | null;
}

interface EditOrderModalProps {
  order: EditableOrder;
  onClose: () => void;
  onSaved: (updated: SupabaseOrderRow) => void;
}

export function EditOrderModal({
  order,
  onClose,
  onSaved,
}: EditOrderModalProps) {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    order.paymentStatus,
  );
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(
    order.orderStatus,
  );
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    order.deliveryAddress,
  );
  const [deliveryFeeInput, setDeliveryFeeInput] = useState<string>(
    order.deliveryFee !== null && order.deliveryFee !== undefined
      ? String(order.deliveryFee)
      : "",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaymentStatus(order.paymentStatus);
    setOrderStatus(order.orderStatus);
    setDeliveryAddress(order.deliveryAddress);
    setDeliveryFeeInput(
      order.deliveryFee !== null && order.deliveryFee !== undefined
        ? String(order.deliveryFee)
        : "",
    );
    setError(null);
  }, [order]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order.id) return;

    const trimmedFee = deliveryFeeInput.trim();
    const parsedFee = trimmedFee === "" ? null : Number(trimmedFee);
    if (parsedFee !== null && (!Number.isFinite(parsedFee) || parsedFee < 0)) {
      setError("Delivery fee must be a valid non-negative number.");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      const updates = changedOrderFields(order, {
        paymentStatus, orderStatus, deliveryAddress, deliveryFee: parsedFee,
      });
      const updated = await UpdateOrder(order.id, updates);
      if (updated) onSaved(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update order.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={() => { if (!isSaving) onClose(); }}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#14110c] border border-[#2a2419] shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#231e15]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Edit Order #{order.orderNumber}
            </h2>
            <p className="text-xs text-[#88837a] mt-0.5">
              Update payment status, order status, and delivery details
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="w-8 h-8 rounded-lg bg-[#1d1912] hover:bg-[#2a2419] text-[#88837a] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            {error && (
              <div className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as PaymentStatus)
                  }
                  className="w-full bg-[#0c0b09] border border-[#231e15] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded" disabled>Refunded (not supported)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                  Order Status
                </label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                  className="w-full bg-[#0c0b09] border border-[#231e15] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                Delivery Fee
              </label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="Leave blank if not calculated"
                value={deliveryFeeInput}
                onChange={(e) => setDeliveryFeeInput(e.target.value)}
                className="w-full bg-[#0c0b09] border border-[#231e15] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                Delivery Address
              </label>
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                rows={3}
                className="w-full bg-[#0c0b09] border border-[#231e15] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 px-5 py-4 border-t border-[#231e15]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#1d1912] text-[#a39d90] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a2419] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#c9a227] text-[#14110c] font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e3c97e] transition-colors cursor-pointer"
            >
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
