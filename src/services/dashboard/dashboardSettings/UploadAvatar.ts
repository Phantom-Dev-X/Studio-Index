import supabase from "../../../lib/supabase";
import { notifySellerProfileUpdated } from "./SellerSettingsService";

const BUCKET_NAME = "store-assets";

export async function GetSellerAvatar(): Promise<string | null> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData.session) {
    return null;
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await supabase
    .from("sellers")
    .select("avatar_url")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch seller avatar:", error.message);
    return null;
  }

  return data?.avatar_url ?? null;
}

export async function UploadSellerAvatar(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file.");
  }

  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("Image must be smaller than 5MB.");
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData.session) {
    throw new Error(sessionError?.message || "Not authenticated");
  }

  const userId = sessionData.session.user.id;
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const filePath = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicUrlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  const publicUrl = publicUrlData.publicUrl;

  const { error: updateError } = await supabase
    .from("sellers")
    .update({ avatar_url: publicUrl })
    .eq("id", userId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  notifySellerProfileUpdated({ avatar_url: publicUrl });
  return publicUrl;
}
