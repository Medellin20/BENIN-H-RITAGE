import type { Size } from "./brand";

export const DESIGN_PRICE = 80000;
export const DESIGN_NAME = "T-shirt personnalisé";
export const palette = [
  ["Bordeaux", "#821638"], ["Terracotta", "#bf5738"], ["Safran", "#e6a728"],
  ["Forêt", "#165442"], ["Cobalt", "#284cbd"], ["Ciel", "#98c9ea"],
  ["Lilas", "#b79bdf"], ["Rose", "#f3afbf"],
] as const;

export type Artwork = { image: string; width: number; top: number };
export type Custom = Artwork & { color: string; size: Size };
