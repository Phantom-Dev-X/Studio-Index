import supabase from "../../../lib/supabase";

export interface CreateProductInput {
  name: string;
  price: number;
  image_url: string;
  status: "Published" | "Draft";
  tags: string[];
}

export async function CreateProduct(input: CreateProductInput) {
  if (!supabase) throw new Error("Supabase not initialized");
  const sb = supabase!;
  const { data: sessionData, error: sessionError } =
    await sb.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb
    .from("products")
    .insert({
      seller_id: userId,
      name: input.name,
      price: input.price,
      image_url: input.image_url,
      status: input.status,
      tags: input.tags,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
