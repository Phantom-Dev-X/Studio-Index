import supabase from "../../../lib/supabase";

export interface UpdateProductInput {
  id: string | number;
  name: string;
  price: number;
  old_price?: number;
  image_url?: string;
  status?: "Published" | "Draft";
}

export async function UpdateProduct(input: UpdateProductInput) {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const payload: Record<string, unknown> = {
    name: input.name,
    price: input.price,
  };

  if (input.old_price !== undefined) {
    payload.old_price = input.old_price;
  }
  if (input.image_url !== undefined) {
    payload.image_url = input.image_url;
  }
  if (input.status !== undefined) {
    payload.status = input.status;
  }

  const { data, error } = await sb
    .from("products")
    .update(payload)
    .eq("id", input.id)
    .eq("seller_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
