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

export async function GetOrders(): Promise<SupabaseOrderRow[]> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData.session) {
    console.log("Failed to get session:", sessionError?.message);
    return [];
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("seller_id", userId)
    .order("created_at", { ascending: false });

  if (!error) {
    return (data as SupabaseOrderRow[]) ?? [];
  }

  // Fallback in case the table is named singular "order"
  const { data: fallbackData, error: fallbackError } = await supabase
    .from("order")
    .select("*")
    .eq("seller_id", userId)
    .order("created_at", { ascending: false });

  if (fallbackError) {
    console.log("Failed in getting orders:", fallbackError.message);
    return [];
  }

  return (fallbackData as SupabaseOrderRow[]) ?? [];
}
