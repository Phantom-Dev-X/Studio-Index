import supabase from "../../../lib/supabase";

export async function UpdateCustomer({
  customerId,
  sellerId,
  name,
  avatarPath,
}: {
  customerId: string;
  sellerId: string;
  name: string;
  avatarPath: string | null;
}): Promise<void> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;

  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const { error } = await sb
    .from("seller_customers")
    .update({ customer_name: name, avatar_path: avatarPath })
    .eq("id", customerId)
    .eq("seller_id", sellerId);

  if (error) throw new Error(error.message);
}
