import supabase from "../../../lib/supabase";

export interface SellerProfileData {
  id: string;
  username?: string | null;
  store_name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  full_name?: string | null;
  phone?: string | null;
  business_name?: string | null;
  tagline?: string | null;
  about?: string | null;
  bio?: string | null;
  support_email?: string | null;
  store_address?: string | null;
  whatsapp_number?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  min_order_amount?: number | null;
  business_tags?: string[] | null;
}

export const SELLER_PROFILE_UPDATED_EVENT = "seller-profile-updated";

export function notifySellerProfileUpdated(partial: Partial<SellerProfileData>) {
  window.dispatchEvent(
    new CustomEvent(SELLER_PROFILE_UPDATED_EVENT, { detail: partial }),
  );
}

export async function GetSellerProfile(): Promise<{
  profile: SellerProfileData | null;
  authEmail: string | null;
}> {
  if (!supabase) return { profile: null, authEmail: null };
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    return { profile: null, authEmail: null };
  }

  const user = sessionData.session.user;

  const { data, error } = await sb
    .from("sellers")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch seller profile:", error.message);
    return { profile: null, authEmail: user.email ?? null };
  }

  return {
    profile: (data as SellerProfileData) ?? null,
    authEmail: user.email ?? null,
  };
}

export async function GetSellerHeaderInfo(): Promise<{
  storeName: string;
  businessName: string;
  username: string;
  avatarUrl: string | null;
  fullName: string | null;
} | null> {
  if (!supabase) return null;
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    return null;
  }

  const user = sessionData.session.user;

  const { data, error } = await sb
    .from("sellers")
    .select("store_name, business_name, username, avatar_url, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    const metaName =
      (user.user_metadata?.store_name as string | undefined) || "My Store";
    return {
      storeName: metaName,
      businessName: (user.user_metadata?.business_name as string | undefined) || "",
      username: (user.user_metadata?.username as string | undefined) || "",
      avatarUrl: null,
      fullName: user.user_metadata?.full_name || null,
    };
  }

  return {
    storeName:
      data.store_name ||
      data.full_name ||
      (user.user_metadata?.store_name as string | undefined) ||
      "My Store",
    businessName: data.business_name || "",
    username: data.username || "",
    avatarUrl: data.avatar_url || null,
    fullName: data.full_name || null,
  };
}

export async function UpdateSellerProfile(
  updates: Partial<Omit<SellerProfileData, "id">>,
): Promise<SellerProfileData> {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb
    .from("sellers")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const updated = data as SellerProfileData;
  notifySellerProfileUpdated(updated);
  return updated;
}
