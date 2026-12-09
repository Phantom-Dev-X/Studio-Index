import supabase from "../../../lib/supabase";

export interface FirstOrderInfo {
  customer_name: string | null;
  customer_phone: string | null;
  paid_at: string | null;
  total_amount: number | null;
  currency: string | null;
}

export interface SellerCustomerRow {
  id: string;
  seller_id: string;
  normalized_phone: string;
  first_paid_order_id: string | null;
  first_paid_at: string;
  created_at: string;
  customer_name: string | null;
  avatar_path: string | null;
  first_order: FirstOrderInfo | FirstOrderInfo[] | null;
}

export interface CustomerOrderItemRow {
  id: string;
  product_name: string;
  product_image_url: string | null;
  quantity: number;
  unit_price: number;
}

export interface CustomerOrderRow {
  id: string;
  customer_name: string | null;
  customer_phone: string | null;
  total_amount: number;
  currency: string;
  payment_status: string;
  status: string;
  paid_at: string | null;
  created_at: string;
  order_items?: CustomerOrderItemRow[];
}

export function normalizePhoneKey(phone: string | null | undefined): string {
  if (!phone) return "";
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+234")) return digits;
  if (digits.startsWith("234") && digits.length >= 13) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`;
  }
  return digits;
}

export interface CustomersFetchResult {
  customers: SellerCustomerRow[];
  ordersByPhone: Record<string, CustomerOrderRow[]>;
}

export async function GetCustomers(): Promise<CustomersFetchResult> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const [customersRes, ordersRes] = await Promise.all([
    sb
      .from("seller_customers")
      .select(
        `
        id,
        seller_id,
        normalized_phone,
        customer_name,
        avatar_path,
        first_paid_order_id,
        first_paid_at,
        created_at,
        first_order:orders!seller_customers_first_paid_order_id_fkey(
          customer_name,
          customer_phone,
          paid_at,
          total_amount,
          currency
        )
      `,
      )
      .eq("seller_id", userId)
      .order("first_paid_at", { ascending: false }),
    sb
      .from("orders")
      .select(
        `
        id,
        customer_name,
        customer_phone,
        total_amount,
        currency,
        payment_status,
        status,
        paid_at,
        created_at,
        order_items(
          id,
          product_name,
          product_image_url,
          quantity,
          unit_price
        )
      `,
      )
      .eq("seller_id", userId)
      .eq("payment_status", "paid")
      .order("paid_at", { ascending: false }),
  ]);

  if (customersRes.error) {
    throw new Error(customersRes.error.message);
  }
  if (ordersRes.error) {
    throw new Error(ordersRes.error.message);
  }

  const ordersByPhone: Record<string, CustomerOrderRow[]> = {};
  for (const order of (ordersRes.data ?? []) as CustomerOrderRow[]) {
    const key = normalizePhoneKey(order.customer_phone);
    if (!key) continue;
    if (!ordersByPhone[key]) ordersByPhone[key] = [];
    ordersByPhone[key].push(order);
  }

  return {
    customers: (customersRes.data ?? []) as SellerCustomerRow[],
    ordersByPhone,
  };
}

export async function GetNewCustomersCount(
  period:
    | "today"
    | "yesterday"
    | "this_week"
    | "this_month"
    | "last_3_months"
    | "all_time" = "this_month",
): Promise<number> {
  if (!supabase) return 0;
  const sb = supabase!;
  const { data, error } = await sb.rpc("get_total_new_customers", {
    p_period: period,
  });

  if (error) {
    console.error("Failed to fetch new customers count:", error.message);
    return 0;
  }

  return Number(data ?? 0);
}
