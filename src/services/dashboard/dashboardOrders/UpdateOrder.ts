import supabase from "../../../lib/supabase";

export type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded";
export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface UpdateOrderPayload {
  payment_status?: PaymentStatus;
  order_status?: OrderStatus;
  delivery_address?: string;
  delivery_fee?: number | null;
}

export async function UpdateOrder(
  orderId: string,
  updates: UpdateOrderPayload,
): Promise<void> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const updateData: Record<string, unknown> = {};
  if (updates.payment_status !== undefined) {
    updateData.payment_status = updates.payment_status;
  }
  if (updates.order_status !== undefined) {
    updateData.order_status = updates.order_status;
  }
  if (updates.delivery_address !== undefined) {
    updateData.delivery_address = updates.delivery_address;
  }
  if (updates.delivery_fee !== undefined) {
    updateData.delivery_fee = updates.delivery_fee;
  }

  if (Object.keys(updateData).length === 0) return;

  let { error } = await sb
    .from("orders")
    .update(updateData)
    .eq("id", orderId)
    .eq("seller_id", userId);

  if (error) throw new Error(error.message);
}

export async function DeleteOrder(orderId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  let { error, count } = await sb
    .from("orders")
    .delete({ count: "exact" })
    .eq("id", orderId)
    .eq("seller_id", userId);

  if (error) throw new Error(error.message);

  if (count === 0) {
    throw new Error(
      "You might not have permission to delete this order, or it no longer exists.",
    );
  }
}
