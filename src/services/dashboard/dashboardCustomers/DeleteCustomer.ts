import supabase from "../../../lib/supabase";

const AVATAR_BUCKET = "seller-customer-avatars";

export async function DeleteCustomer({
  customerId,
  sellerId: _sellerId,
}: {
  customerId: string;
  sellerId: string;
}): Promise<void> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;

  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const { data: rpcData, error: rpcError } = await sb.rpc("delete_seller_customer", {
    p_customer_id: customerId,
  });

  if (rpcError) throw new Error(rpcError.message);

  const avatarPath = rpcData as string | null | undefined;
  if (!avatarPath) return;

  const { error: storageError } = await sb.storage
    .from(AVATAR_BUCKET)
    .remove([avatarPath]);

  if (storageError) {
    throw new Error(storageError.message);
  }
}
