"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { BRAND } from "@/lib/brand";

/** Bande « blocs étagés » en parallax : trois rangées qui glissent à des vitesses différentes. */
export function ParallaxBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const x3 = useTransform(scrollYProgress, [0, 1], ["-5%", "-25%"]);
  const rows = [
    { x: x1, color: BRAND.terre },
    { x: x2, color: BRAND.ivoire },
    { x: x3, color: BRAND.ocre },
  ];
  return (
    <div ref={ref} className="overflow-hidden bg-white py-20">
      {rows.map((r, i) => (
        <motion.div key={i} style={{ x: r.x }} className="flex w-[200%] gap-6 py-3">
          {Array.from({ length: 40 }).map((_, k) => (
            <svg key={k} viewBox="0 0 30 30" className="h-14 w-14 shrink-0 md:h-20 md:w-20">
              <path d="M0 30h30V0h-10v10H10v10H0z" fill={(k + i) % 3 === 0 ? r.color : "#1a1a1a"} />
            </svg>
          ))}
        </motion.div>
      ))}
    </div>
  );
}
