"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Remonte en haut à chaque navigation (les transitions restent fluides via CSS). */
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}
