"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { TEE_COLORS as SWATCHES } from "@/lib/brand";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [sw, setSw] = useState<(typeof SWATCHES)[number]>(SWATCHES[0]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBig = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="grain relative h-svh min-h-[720px] overflow-hidden">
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
            className="object-contain opacity-95"
          />
        </motion.h1>
      </motion.div>

      {/* Bas de hero */}
      <motion.div style={{ opacity: fade }} className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1600px] flex-col gap-6 px-5 pb-10 md:flex-row md:items-end md:justify-between md:px-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 1, ease }} className="max-w-sm">
          <p className="eyebrow text-ocre">Édition 2026 · Collection 01</p>
          <p className="mt-3 text-sm leading-relaxed text-noir/70">
            Streetwear culturel premium. L&apos;histoire, l&apos;art et l&apos;identité du Bénin, portés avec fierté.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/boutique" className="btn btn-light">Explorer la boutique</Link>
            <Link href="/design" className="btn btn-outline">Créer mon design</Link>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="flex items-center gap-4">
          <span className="eyebrow text-noir/50">{sw.name}</span>
          <div className="flex gap-2">
            {SWATCHES.map((s) => (
              <button
                key={s.hex}
                aria-label={s.name}
                onClick={() => setSw(s)}
                className="h-6 w-6 rounded-full border border-noir/30 transition-transform duration-300 hover:scale-110"
                style={{ background: s.hex, outline: sw.hex === s.hex ? "1px solid #151515" : "none", outlineOffset: 3 }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.div style={{ opacity: fade }} className="absolute left-1/2 top-[calc(100svh-2.5rem)] z-10 hidden -translate-x-1/2 md:block">
        <span className="block h-10 w-px animate-pulse bg-noir/40" />
      </motion.div>
    </section>
  );
}
