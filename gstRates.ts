// src/utils/gstRates.ts

// Simple mapping: HSN prefix → GST rate (%)
export const GST_RATE_MAP: Record<string, number> = {
  // Textiles & clothing (common in your store)
  "50": 5,    // Silk
  "51": 5,    // Wool
  "52": 5,    // Cotton
  "53": 5,    // Vegetable fibers
  "54": 5,    // Man-made filaments
  "55": 5,    // Man-made staple fibers
  "61": 5,    // Knitted apparel
  "62": 5,    // Not knitted apparel
  "63": 5,    // Other made-up textiles

  // Footwear, headgear, etc.
  "64": 18,
  "65": 18,

  // Electronics / machinery
  "84": 18,
  "85": 18,

  // Jewellery
  "71": 3,

  // Default fallback for unknown HSN
  "default": 18,
};

export function getGstRateFromHsn(hsn: string): number {
  if (!hsn || typeof hsn !== "string") return 18;

  // Take first 2 digits (chapter) or first 4 if you want more precision
  const chapter = hsn.trim().slice(0, 2);

  return GST_RATE_MAP[chapter] || GST_RATE_MAP["default"];
}