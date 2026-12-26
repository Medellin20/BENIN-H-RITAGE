export const CURRENCY = "XOF";
export const TSHIRT_PRICE = 50000;

/** Devises sans décimales */
export const ZERO_DECIMAL = ["XOF", "XAF", "JPY", "KRW", "BIF", "CLP", "DJF", "GNF", "KMF", "MGA", "PYG", "RWF", "UGX", "VND", "VUV"];

export function formatPrice(amount: number, currency = CURRENCY) {
  if (currency === "XOF") {
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount).replace(/ | /g, " ") + " FCFA";
  }
  const value = ZERO_DECIMAL.includes(currency) ? amount : amount / 100;
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(value);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(iso));
}

export const FREE_SHIPPING_THRESHOLD = 50000;
export const SHIPPING_FEE = 2500;
export function shippingFor(subtotal: number) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export function formatOrderDate(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Porto-Novo", dateStyle: "medium", timeStyle: "short",
  }).format(new Date(iso));
}
