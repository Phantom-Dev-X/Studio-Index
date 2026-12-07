import supabase from "../../../lib/supabase";

export async function DeleteProduct(id: string | number) {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const { error } = await sb
    .from("products")
    .delete()
    .eq("id", id)
    .eq("seller_id", userId);

  if (error) {
    throw new Error(error.message);
  }
}
