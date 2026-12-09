import supabase from "../../../lib/supabase";

export interface BankAccount {
  id: string;
  bank_name: string;
  bank_code: string; // Now required
  account_number: string;
  account_name: string;
  account_type: 'current' | 'savings';
  currency: string;
  is_primary: boolean;
  is_verified: boolean;
  verification_ref: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface UpsertBankAccountData {
  bank_name: string;
  account_number: string;
  account_name: string;
  bank_code: string; // Required now - use empty string if unknown
  account_type?: 'current' | 'savings';
  currency?: string;
  is_primary?: boolean;
  is_verified?: boolean;
  verification_ref?: string | null;
  metadata?: Record<string, unknown>;
}

export async function getBankAccounts(): Promise<{ accounts: BankAccount[] | null; error: string | null }> {
  if (!supabase) return { accounts: null, error: "Supabase not initialized" };
  const sb = supabase!;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  if (sessionError || !sessionData.session) {
    return { accounts: null, error: sessionError?.message || "Not authenticated" };
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb.rpc("get_seller_bank_accounts", {
    p_seller_id: userId,
  });

  if (error) {
    console.error("Failed to fetch bank accounts:", error.message);
    return { accounts: null, error: error.message };
  }

  return { accounts: (data as BankAccount[]) ?? [], error: null };
}

export async function upsertBankAccount(
  data: UpsertBankAccountData
): Promise<{ account: BankAccount | null; error: string | null }> {
  if (!supabase) return { account: null, error: "Supabase not initialized" };
  const sb = supabase!;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  if (sessionError || !sessionData.session) {
    return { account: null, error: sessionError?.message || "Not authenticated" };
  }

  const userId = sessionData.session.user.id;

  const { data: result, error } = await sb.rpc("upsert_seller_bank_account", {
    p_seller_id: userId,
    p_bank_name: data.bank_name,
    p_account_number: data.account_number,
    p_account_name: data.account_name,
    p_bank_code: data.bank_code || "",
    p_account_type: data.account_type ?? "current",
    p_currency: data.currency ?? "NGN",
    p_is_primary: data.is_primary ?? false,
    p_is_verified: data.is_verified ?? false,
    p_verification_ref: data.verification_ref ?? null,
    p_metadata: data.metadata ?? {},
  });

  if (error) {
    console.error("Failed to upsert bank account:", error.message);
    return { account: null, error: error.message };
  }

  return { account: (result as BankAccount) ?? null, error: null };
}

export async function setPrimaryBankAccount(
  accountId: string
): Promise<{ account: BankAccount | null; error: string | null }> {
  if (!supabase) return { account: null, error: "Supabase not initialized" };
  const sb = supabase!;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  if (sessionError || !sessionData.session) {
    return { account: null, error: sessionError?.message || "Not authenticated" };
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb.rpc("set_primary_bank_account", {
    p_account_id: accountId,
    p_seller_id: userId,
  });

  if (error) {
    console.error("Failed to set primary bank account:", error.message);
    return { account: null, error: error.message };
  }

  return { account: (data as BankAccount) ?? null, error: null };
}

export async function deleteBankAccount(
  accountId: string
): Promise<{ success: boolean; error: string | null }> {
  if (!supabase) return { success: false, error: "Supabase not initialized" };
  const sb = supabase!;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  if (sessionError || !sessionData.session) {
    return { success: false, error: sessionError?.message || "Not authenticated" };
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await sb.rpc("delete_seller_bank_account", {
    p_account_id: accountId,
    p_seller_id: userId,
  });

  if (error) {
    console.error("Failed to delete bank account:", error.message);
    return { success: false, error: error.message };
  }

  return { success: data as boolean, error: null };
}