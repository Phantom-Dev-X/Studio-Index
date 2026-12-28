import supabase from "../../../lib/supabase";

/**
 * The bot lives in a different Supabase project, so the dashboard cannot read
 * its session table. These three columns on `sellers` are the bot's mirror of
 * the only facts this page needs: is the store connected, and is the assistant
 * paused.
 */
export type StoreStatus = {
  whatsapp_connected_number: string | null;
  whatsapp_connected_at: string | null;
  ai_paused_at: string | null;
};

export async function getStoreStatus(
  sellerId: string,
): Promise<StoreStatus | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("sellers")
    .select("whatsapp_connected_number, whatsapp_connected_at, ai_paused_at")
    .eq("id", sellerId)
    .maybeSingle();

  if (error) {
    console.error("Failed to read the store status:", error.message);
    return null;
  }

  return (data as StoreStatus) ?? null;
}

/**
 * Pausing writes a timestamp; unpausing clears it back to null. The bot reads
 * this before the assistant answers anything.
 */
export async function setAiPaused(
  sellerId: string,
  paused: boolean,
): Promise<boolean> {
  if (!supabase) return false;

  const { error } = await supabase
    .from("sellers")
    .update({ ai_paused_at: paused ? new Date().toISOString() : null })
    .eq("id", sellerId);

  if (error) {
    console.error("Failed to change the assistant state:", error.message);
    return false;
  }

  return true;
}

/** Doorbell again: tells us when the bot writes connection state. */
export function subscribeToStore(
  sellerId: string,
  onChange: () => void,
): () => void {
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`store-${sellerId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "sellers",
        filter: `id=eq.${sellerId}`,
      },
      () => onChange(),
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") onChange();
    });

  return () => {
    supabase?.removeChannel(channel);
  };
}
