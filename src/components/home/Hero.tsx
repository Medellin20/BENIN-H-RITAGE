"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { BRAND } from "@/lib/brand";

const SWATCHES = [
  { name: "Noir Encre", hex: BRAND.noir, bg: "#151515" },
  { name: "Bordeaux Héritage", hex: BRAND.bordeaux, bg: "#1a0a0e" },
  { name: "Ocre Dahomey", hex: BRAND.ocre, bg: "#16110a" },
  { name: "Vert Palmeraie", hex: BRAND.vert, bg: "#0b1410" },
  { name: "Ivoire Calicot", hex: BRAND.ivoire, bg: "#121212" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [sw, setSw] = useState(SWATCHES[1]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBig = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="grain relative h-svh min-h-[720px] overflow-hidden" style={{ background: `radial-gradient(ellipse at 50% 55%, ${sw.bg} 0%, #0A0A0A 70%)`, transition: "background 1s" }}>
      <motion.div style={{ y: yBig }} className="pointer-events-none absolute inset-x-0 top-[14%] bottom-[58%] select-none md:top-[16%] md:bottom-[24%]">
        <motion.h1
          initial={{ opacity: 0, y: "15%" }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.3, ease, delay: 0.2 }}
          className="relative mx-auto h-full w-[90%]"
        >
          <Image
            src="/brand/logo-benin.svg"
            alt="Bénin"
            fill
            preload
            className="object-contain opacity-95 invert"
          />
        </motion.h1>
      </motion.div>

      {/* Bas de hero */}
      <motion.div style={{ opacity: fade }} className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1600px] flex-col gap-6 px-5 pb-10 md:flex-row md:items-end md:justify-between md:px-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 1, ease }} className="max-w-sm">
          <p className="eyebrow text-ocre">Édition 2026 · Collection 01</p>
          <p className="mt-3 text-sm leading-relaxed text-ivoire/70">
            Streetwear culturel premium. L&apos;histoire, l&apos;art et l&apos;identité du Bénin, portés avec fierté.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="/boutique" className="btn btn-light">Explorer la boutique</Link>
            <Link href="/histoire" className="btn btn-outline hidden sm:inline-flex">Notre héritage</Link>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="flex items-center gap-4">
          <span className="eyebrow text-ivoire/50">{sw.name}</span>
          <div className="flex gap-2">
            {SWATCHES.map((s) => (
              <button
                key={s.hex}
                aria-label={s.name}
                onClick={() => setSw(s)}
                className="h-6 w-6 rounded-full border border-ivoire/30 transition-transform duration-300 hover:scale-110"
                style={{ background: s.hex, outline: sw.hex === s.hex ? "1px solid #F4F0E8" : "none", outlineOffset: 3 }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.div style={{ opacity: fade }} className="absolute left-1/2 top-[calc(100svh-2.5rem)] z-10 hidden -translate-x-1/2 md:block">
        <span className="block h-10 w-px animate-pulse bg-ivoire/40" />
      </motion.div>
    </section>
  );
}
