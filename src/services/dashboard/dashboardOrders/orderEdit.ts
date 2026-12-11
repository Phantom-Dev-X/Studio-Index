import type { UpdateOrderPayload } from "./UpdateOrder";

export interface EditableOrderValues {
  paymentStatus: NonNullable<UpdateOrderPayload["payment_status"]>;
  orderStatus: NonNullable<UpdateOrderPayload["order_status"]>;
  deliveryAddress: string;
  deliveryFee: number | null;
}

/** Compare display values, never write a derived status or placeholder unless edited. */
export function changedOrderFields(original: EditableOrderValues, edited: EditableOrderValues): UpdateOrderPayload {
  const updates: UpdateOrderPayload = {};
  if (edited.paymentStatus !== original.paymentStatus) updates.payment_status = edited.paymentStatus;
  if (edited.orderStatus !== original.orderStatus) updates.order_status = edited.orderStatus;
  if (edited.deliveryAddress.trim() !== original.deliveryAddress.trim()) updates.delivery_address = edited.deliveryAddress.trim();
  if (edited.deliveryFee !== original.deliveryFee) updates.delivery_fee = edited.deliveryFee;
  return updates;
}

export function toDatabaseOrderUpdate(updates: UpdateOrderPayload): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (updates.payment_status !== undefined) {
    if (!["Paid", "Pending", "Failed"].includes(updates.payment_status)) {
      throw new Error("Refunded is not supported. Marking an order refunded does not issue a refund.");
    }
    data.payment_status = updates.payment_status.toLowerCase();
  }
  if (updates.order_status !== undefined) {
    if (!["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].includes(updates.order_status)) {
      throw new Error("Invalid order status.");
    }
    data.order_status = updates.order_status.toLowerCase();
  }
  if (updates.delivery_address !== undefined) data.delivery_address = updates.delivery_address;
  if (updates.delivery_fee !== undefined) {
    if (updates.delivery_fee !== null && (!Number.isFinite(updates.delivery_fee) || updates.delivery_fee < 0)) {
      throw new Error("Delivery fee must be a valid non-negative number.");
    }
    data.delivery_fee = updates.delivery_fee;
  }
  return data;
}
