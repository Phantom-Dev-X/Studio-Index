import supabase from "../../../lib/supabase";

export interface SupabaseOrderRow {
  id?: string;
  order_id?: string;
  seller_id: string;
  customer_name?: string;
  customer_email?: string | null;
  customer_phone?: string | null;
  delivery_address?: string | null;
  product_name?: string | null;
  quantity?: number | null;
  subtotal?: number | null;
  delivery_fee?: number | null;
  total_amount?: number | null;
  total?: number | null;
  currency?: string | null;
  payment_status?: string | null;
  order_status?: string | null;
  payment_method?: string | null;
  order_image_url?: string | null;
  paid_at?: string | null;
  created_at?: string | null;
}

export async function GetOrdersByDeliveryFeeStatus(
  status: "calculated" | "not_calculated",
): Promise<SupabaseOrderRow[]> {
  if (!supabase) return [];
  const sb = supabase!;
  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  if (sessionError || !sessionData.session) {
    console.log("Failed to get session:", sessionError?.message);
    return [];
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb.rpc("get_orders_by_delivery_fee_status", {
    p_seller_id: userId,
    p_status: status,
  });

  if (error) {
    console.log("Failed to get orders by delivery fee status:", error.message);
    return [];
  }

  return (data as SupabaseOrderRow[]) ?? [];
}

export async function GetOrders(): Promise<SupabaseOrderRow[]> {
  if (!supabase) return [];
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    console.log("Failed to get session:", sessionError?.message);
    return [];
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb
    .from("orders")
    .select("*")
    .eq("seller_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.log("Failed in getting orders:", error.message);
    return [];
  }

  return (data as SupabaseOrderRow[]) ?? [];
}
