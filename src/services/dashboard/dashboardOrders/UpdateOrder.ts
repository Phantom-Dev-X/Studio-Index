import supabase from "../../../lib/supabase";
import type { SupabaseOrderRow } from "./GetOrders";
import { toDatabaseOrderUpdate } from "./orderEdit";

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
): Promise<SupabaseOrderRow | null> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const updateData = toDatabaseOrderUpdate(updates);

  if (Object.keys(updateData).length === 0) return null;

  const { data, error } = await sb
    .from("orders")
    .update(updateData)
    .eq("id", orderId)
    .eq("seller_id", userId)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Order was not updated. It may no longer exist or you may not have permission.");
  return data as SupabaseOrderRow;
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
