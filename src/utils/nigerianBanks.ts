// Major Nigerian banks - focused on commercial banks and major MFBs that people actually use
export interface NigerianBank {
  name: string;
  code: string; // NIBSS bank code
  type: 'commercial' | 'mfb' | 'payment_service_bank' | 'other';
  popular: boolean; // Top tier banks most people use
}

// Popular/major banks first (what most sellers will use)
export const MAJOR_NIGERIAN_BANKS: NigerianBank[] = [
  // Tier 1 - Major Commercial Banks (most common)
  { name: "Access Bank", code: "044", type: "commercial", popular: true },
  { name: "First Bank of Nigeria", code: "011", type: "commercial", popular: true },
  { name: "Guaranty Trust Bank (GTBank)", code: "058", type: "commercial", popular: true },
  { name: "United Bank for Africa (UBA)", code: "033", type: "commercial", popular: true },
  { name: "Zenith Bank", code: "057", type: "commercial", popular: true },

  // Tier 2 - Popular Commercial Banks
  { name: "Fidelity Bank", code: "070", type: "commercial", popular: true },
  { name: "First City Monument Bank (FCMB)", code: "214", type: "commercial", popular: true },
  { name: "Sterling Bank", code: "232", type: "commercial", popular: true },
  { name: "Union Bank of Nigeria", code: "032", type: "commercial", popular: true },
  { name: "Wema Bank", code: "035", type: "commercial", popular: true },

  // Tier 3 - Major Digital/MFB Banks (very popular for online sellers)
  { name: "Kuda Microfinance Bank", code: "50211", type: "mfb", popular: true },
  { name: "Moniepoint Microfinance Bank", code: "50515", type: "mfb", popular: true },
  { name: "OPay Digital Services", code: "50505", type: "payment_service_bank", popular: true },
  { name: "PalmPay", code: "50506", type: "payment_service_bank", popular: true },
  { name: "SmartCash Microfinance Bank", code: "50520", type: "mfb", popular: false },

  // Tier 4 - Other Notable Banks
  { name: "Providus Bank", code: "101", type: "commercial", popular: false },
  { name: "Polaris Bank", code: "076", type: "commercial", popular: false },
  { name: "Stanbic IBTC Bank", code: "221", type: "commercial", popular: false },
  { name: "Standard Chartered Bank", code: "068", type: "commercial", popular: false },
  { name: "Citibank Nigeria", code: "023", type: "commercial", popular: false },
  { name: "Keystone Bank", code: "082", type: "commercial", popular: false },
  { name: "Heritage Bank", code: "030", type: "commercial", popular: false },
  { name: "Unity Bank", code: "215", type: "commercial", popular: false },
  { name: "SunTrust Bank", code: "100", type: "commercial", popular: false },

  // Additional MFBs
  { name: "FairMoney Microfinance Bank", code: "50512", type: "mfb", popular: false },
  { name: "VFD Microfinance Bank", code: "50513", type: "mfb", popular: false },
  { name: "Sparkle Microfinance Bank", code: "51310", type: "mfb", popular: false },
];

// All banks combined (major + others)
export const ALL_NIGERIAN_BANKS: NigerianBank[] = MAJOR_NIGERIAN_BANKS;

// Re-export for convenience
export const NIGERIAN_BANKS = ALL_NIGERIAN_BANKS;

// Search banks by name or code
export function searchBanks(query: string): NigerianBank[] {
  const q = query.toLowerCase().trim();
  if (!q) return MAJOR_NIGERIAN_BANKS; // Return popular banks by default

  return ALL_NIGERIAN_BANKS.filter(
    (bank) =>
      bank.name.toLowerCase().includes(q) ||
      bank.code.includes(q)
  );
}

// Get bank by code
export function getBankByCode(code: string): NigerianBank | undefined {
  return ALL_NIGERIAN_BANKS.find((bank) => bank.code === code);
}

// Get bank by name (case-insensitive)
export function getBankByName(name: string): NigerianBank | undefined {
  return ALL_NIGERIAN_BANKS.find(
    (bank) => bank.name.toLowerCase() === name.toLowerCase()
  );
}

// Get popular banks for quick selection
export function getPopularBanks(): NigerianBank[] {
  return MAJOR_NIGERIAN_BANKS.filter((bank) => bank.popular);
}