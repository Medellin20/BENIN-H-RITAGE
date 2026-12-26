"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { BRAND } from "@/lib/brand";
import { shirtMotif } from "@/lib/motifs";
import { TShirtArt } from "../TShirtArt";

const HeroScene = dynamic(() => import("../three/HeroScene"), {
  ssr: false,
  loading: () => null,
});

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
  const yBig2 = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.85]);

  return (
    <section ref={ref} className="grain relative h-svh min-h-[720px] overflow-hidden" style={{ background: `radial-gradient(ellipse at 50% 55%, ${sw.bg} 0%, #0A0A0A 70%)`, transition: "background 1s" }}>
      {/* Typographie monumentale en parallax */}
      <motion.div style={{ y: yBig }} className="pointer-events-none absolute inset-x-0 top-[16%] select-none max-md:top-[14%] text-center">
        <motion.h1
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 1.3, ease, delay: 0.2 }}
          className="display text-[14.5vw] leading-[0.8] text-ivoire/[0.92]"
        >
          Patrimoine
        </motion.h1>
      </motion.div>
      <motion.div style={{ y: yBig2 }} className="pointer-events-none absolute inset-x-0 bottom-[24%] hidden select-none text-center md:block">
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: 1, letterSpacing: "0.32em" }}
          transition={{ duration: 1.6, ease, delay: 0.6 }}
          className="display text-[7vw] text-transparent md:text-[5.5vw]"
          style={{ WebkitTextStroke: "1px rgba(244,240,232,.55)" }}
        >
          à porter
        </motion.p>
      </motion.div>

      {/* Scène 3D */}
      <motion.div style={{ opacity: fade, scale }} className="absolute inset-0">
        <div className="absolute inset-0 hidden md:block">
          <HeroScene color={sw.hex} design={shirtMotif("logo", sw.hex).id} />
        </div>
        <div className="absolute inset-x-[12%] top-[26%] bottom-[22%] md:hidden">
          <TShirtArt color={sw.hex} design={shirtMotif("logo", sw.hex).id} id="hero-m" className="drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]" />
        </div>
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
