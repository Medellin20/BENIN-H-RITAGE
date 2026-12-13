/** Palette officielle — Charte graphique BENIN HÉRITAGE (page 11) */
export const BRAND = {
  noir: "#0A0A0A", // Noir Encre — logo, textes, fonds forts
  ivoire: "#F4F0E8", // Ivoire Calicot — fonds clairs
  bordeaux: "#700820", // Bordeaux Héritage — couleur d'origine, accent
  terre: "#9A4A2B", // Terre d'Abomey — collections
  ocre: "#C58B2A", // Ocre Dahomey — accent premium
  vert: "#1E4A36", // Vert Palmeraie — accent secondaire
} as const;

export const TEE_COLORS = [
  { name: "Noir Encre", hex: BRAND.noir },
  { name: "Ivoire Calicot", hex: BRAND.ivoire },
  { name: "Bordeaux Héritage", hex: BRAND.bordeaux },
  { name: "Terre d'Abomey", hex: BRAND.terre },
  { name: "Ocre Dahomey", hex: BRAND.ocre },
  { name: "Vert Palmeraie", hex: BRAND.vert },
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof SIZES)[number];

/** Encre d'impression : le logo reste strictement noir ou blanc/ivoire. */
export function inkFor(teeHex: string): string {
  const h = teeHex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? BRAND.noir : BRAND.ivoire;
}
