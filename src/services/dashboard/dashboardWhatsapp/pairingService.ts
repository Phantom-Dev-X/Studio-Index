import supabase from "../../../lib/supabase";

export type PairingStatus =
  | "waiting"
  | "code_ready"
  | "connected"
  | "expired"
  | "failed";

export type PairingRequest = {
  id: string;
  seller_id: string;
  phone_number: string;
  status: PairingStatus;
  pairing_code: string | null;
  session_id: string | null;
  error: string | null;
  created_at: string;
};

/**
 * The row is the truth; realtime only tells us when to read it again.
 * So every path funnels through here.
 */
export async function getLatestPairingRequest(
  sellerId: string,
): Promise<PairingRequest | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("pairing_requests")
    .select("*")
    .eq("seller_id", sellerId)
    // Only live work is worth resuming. An expired or failed row is history:
    // resuming it would greet the seller with yesterday's error on every load.
    .in("status", ["waiting", "code_ready", "connected"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Failed to read the pairing request:", error.message);
    return null;
  }

  return (data as PairingRequest) ?? null;
}

export async function getPairingRequest(
  requestId: string,
): Promise<PairingRequest | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("pairing_requests")
    .select("*")
    .eq("id", requestId)
    .maybeSingle();

  if (error) {
    console.error("Failed to read the pairing request:", error.message);
    return null;
  }

  return (data as PairingRequest) ?? null;
}

/**
 * Asks the bot for a pairing code. The bot is watching `status = 'waiting'`.
 */
export async function createPairingRequest(
  sellerId: string,
  phoneNumber: string,
): Promise<PairingRequest | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("pairing_requests")
    .insert({ seller_id: sellerId, phone_number: phoneNumber })
    .select()
    .single();

  if (error) {
    console.error("Failed to create the pairing request:", error.message);
    return null;
  }

  return (data as PairingRequest) ?? null;
}

/**
 * Doorbell, not delivery: on any event we re-read the row.
 * Re-subscribing also refetches, which covers changes missed while offline.
 */
export function subscribeToPairingRequest(
  requestId: string,
  onChange: () => void,
): () => void {
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`pairing-${requestId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "pairing_requests",
        filter: `id=eq.${requestId}`,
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
