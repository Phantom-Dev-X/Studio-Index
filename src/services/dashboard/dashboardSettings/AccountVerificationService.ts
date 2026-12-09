import supabase from "../../../lib/supabase";

/**
 * Account Verification Service
 * 
 * Supports multiple providers for NUBAN account name resolution:
 * - Paystack (requires secret key)
 * - Flutterwave (requires secret key) 
 * - Monnify (requires secret key)
 * - Custom provider via Supabase Edge Function
 */

export interface VerifyAccountResponse {
  account_name: string;
  account_number: string;
  bank_code: string;
  bank_name: string;
  success: boolean;
  message?: string;
}

export interface VerificationProvider {
  id: string;
  name: string;
  requiresSecretKey: boolean;
  verifyAccount: (accountNumber: string, bankCode: string) => Promise<VerifyAccountResponse>;
}

// Paystack verification (most common in Nigeria)
async function verifyWithPaystack(
  accountNumber: string,
  bankCode: string,
  secretKey?: string
): Promise<VerifyAccountResponse> {
  const key = secretKey || import.meta.env.VITE_PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error("Paystack secret key not configured");
  }

  const response = await fetch(
    `https://api.paystack.co/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!data.status) {
    throw new Error(data.message || "Failed to verify account");
  }

  return {
    success: true,
    account_name: data.data.account_name,
    account_number: data.data.account_number,
    bank_code: bankCode,
    bank_name: data.data.bank_name || "",
  };
}

// Flutterwave verification
async function verifyWithFlutterwave(
  accountNumber: string,
  bankCode: string,
  secretKey?: string
): Promise<VerifyAccountResponse> {
  const key = secretKey || import.meta.env.VITE_FLUTTERWAVE_SECRET_KEY;
  if (!key) {
    throw new Error("Flutterwave secret key not configured");
  }

  const response = await fetch(
    `https://api.flutterwave.com/v3/accounts/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (data.status !== "success") {
    throw new Error(data.message || "Failed to verify account");
  }

  return {
    success: true,
    account_name: data.data.account_name,
    account_number: data.data.account_number,
    bank_code: bankCode,
    bank_name: data.data.bank_name || "",
  };
}

// Monnify verification
async function verifyWithMonnify(
  _accountNumber: string,
  _bankCode: string,
  _secretKey?: string
): Promise<VerifyAccountResponse> {
  const key = _secretKey || import.meta.env.VITE_MONNIFY_SECRET_KEY;
  if (!key) {
    throw new Error("Monnify secret key not configured");
  }

  // Monnify uses a different endpoint - would need their specific API
  // This is a placeholder for the actual implementation
  throw new Error("Monnify verification not yet implemented");
}

// Try verification via Supabase Edge Function (server-side, secure)
async function verifyViaEdgeFunction(
  accountNumber: string,
  bankCode: string
): Promise<VerifyAccountResponse> {
  const sb = supabase!;

  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  if (sessionError || !sessionData.session) {
    throw new Error("Not authenticated");
  }

  const { data, error } = await sb.functions.invoke("verify-bank-account", {
    body: { account_number: accountNumber, bank_code: bankCode },
  });

  if (error) {
    throw new Error(error.message || "Edge function error");
  }

  return data as VerifyAccountResponse;
}

/**
 * Main verification function - tries available providers in order
 * Priority: Edge Function (most secure) > Paystack > Flutterwave
 */
export async function verifyBankAccount(
  accountNumber: string,
  bankCode: string,
  preferredProvider?: "paystack" | "flutterwave" | "monnify" | "edge"
): Promise<VerifyAccountResponse> {
  const errors: string[] = [];

  // If specific provider requested, try only that one
  if (preferredProvider) {
    try {
      switch (preferredProvider) {
        case "edge":
          return await verifyViaEdgeFunction(accountNumber, bankCode);
        case "paystack":
          return await verifyWithPaystack(accountNumber, bankCode);
        case "flutterwave":
          return await verifyWithFlutterwave(accountNumber, bankCode);
        case "monnify":
          return await verifyWithMonnify(accountNumber, bankCode);
      }
    } catch (error) {
      throw error;
    }
  }

  // Auto-detect: try edge function first (server-side, secure)
  try {
    return await verifyViaEdgeFunction(accountNumber, bankCode);
  } catch (error) {
    errors.push(`Edge function: ${error instanceof Error ? error.message : "Failed"}`);
  }

  // Fallback to Paystack if configured
  if (import.meta.env.VITE_PAYSTACK_SECRET_KEY) {
    try {
      return await verifyWithPaystack(accountNumber, bankCode);
    } catch (error) {
      errors.push(`Paystack: ${error instanceof Error ? error.message : "Failed"}`);
    }
  }

  // Fallback to Flutterwave if configured
  if (import.meta.env.VITE_FLUTTERWAVE_SECRET_KEY) {
    try {
      return await verifyWithFlutterwave(accountNumber, bankCode);
    } catch (error) {
      errors.push(`Flutterwave: ${error instanceof Error ? error.message : "Failed"}`);
    }
  }

  throw new Error(`All verification providers failed: ${errors.join("; ")}`);
}

/**
 * Check if verification is available (any provider configured)
 */
export function isVerificationAvailable(): boolean {
  return !!(
    import.meta.env.VITE_PAYSTACK_SECRET_KEY ||
    import.meta.env.VITE_FLUTTERWAVE_SECRET_KEY ||
    import.meta.env.VITE_MONNIFY_SECRET_KEY ||
    supabase // Edge function available if supabase configured
  );
}

/**
 * Get list of available verification providers
 */
export function getAvailableProviders(): string[] {
  const providers: string[] = [];
  if (import.meta.env.VITE_PAYSTACK_SECRET_KEY) providers.push("paystack");
  if (import.meta.env.VITE_FLUTTERWAVE_SECRET_KEY) providers.push("flutterwave");
  if (import.meta.env.VITE_MONNIFY_SECRET_KEY) providers.push("monnify");
  if (supabase) providers.push("edge");
  return providers;
}