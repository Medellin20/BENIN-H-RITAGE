"use client";
import { useEffect, useState } from "react";

/** Évite les écarts SSR/CSR pour les données en localStorage (panier, favoris). */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
