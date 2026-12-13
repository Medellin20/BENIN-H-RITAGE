"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { BRAND } from "@/lib/brand";
import { designSvg } from "@/lib/designs";
import { Logo } from "../Logo";

export const CHAPTERS = [
  {
    n: "01",
    kicker: "L'origine",
    title: "Tout commence par le point",
    text: "Le point placé avant BENIN représente un territoire, une existence, et surtout une origine : celle d'une histoire, d'une culture et d'un héritage qui traversent les générations.",
    bg: BRAND.noir,
    art: "point",
  },
  {
    n: "02",
    kicker: "Abomey · 1625–1900",
    title: "Les palais des rois",
    text: "Douze rois se sont succédé à la tête du royaume du Danxomè. Leurs palais de terre, inscrits au patrimoine mondial de l'UNESCO en 1985, racontent leur règne en bas-reliefs : des murs qui parlent.",
    bg: BRAND.terre,
    art: "reliefs",
  },
  {
    n: "03",
    kicker: "Danxomè · XVIIe–XIXe s.",
    title: "Les Agojie",
    text: "Corps militaire féminin du royaume, les Agojie ont incarné le courage et la discipline pendant plus de deux siècles. Leur mémoire est une fierté nationale, et une source d'inspiration.",
    bg: BRAND.bordeaux,
    art: "agojie",
  },
  {
    n: "04",
    kicker: "Ganvié · Atacora",
    title: "Bâtir avec la terre et l'eau",
    text: "Maisons sur pilotis du lac Nokoué, tata somba aux volumes superposés du nord-ouest : l'architecture béninoise est un rythme de pleins et de vides. Les blocs et les fentes de notre logo en sont la lecture contemporaine.",
    bg: BRAND.vert,
    art: "ganvie",
  },
  {
    n: "05",
    kicker: "Transmission",
    title: "Un héritage vivant",
    text: "La culture n'est pas seulement un souvenir du passé : c'est une richesse vivante, qui se réinterprète et se porte aujourd'hui. Chaque pièce est une page de cette histoire.",
    bg: BRAND.noir,
    art: "logo",
  },
] as const;

function ChapterArt({ art, bg }: { art: string; bg: string }) {
  if (art === "point")
    return (
      <div className="relative grid h-full w-full place-items-center">
        <div className="dot-grid absolute inset-0 text-ivoire/15" />
        <motion.span
          className="relative block aspect-square w-[42%] rounded-full bg-ivoire"
          initial={{ scale: 0.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    );
  if (art === "logo")
    return (
      <div className="grid h-full w-full place-items-center p-[12%] text-ivoire">
        <Logo className="w-full" />
      </div>
    );
  const ink = BRAND.ivoire;
  return (
    <svg viewBox="-20 -20 240 240" className="h-full w-full p-[10%]">
      <g dangerouslySetInnerHTML={{ __html: designSvg(art, ink, bg) }} />
    </svg>
  );
}

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(CHAPTERS.length - 1, Math.floor(v * CHAPTERS.length))));
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const ch = CHAPTERS[active];

  return (
    <section ref={ref} id="histoire" className="relative" style={{ height: `${CHAPTERS.length * 100}vh` }}>
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden md:flex-row">
        {/* visuel */}
        <motion.div className="relative h-[45svh] md:h-full md:w-1/2" animate={{ backgroundColor: ch.bg }} transition={{ duration: 0.9 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={ch.art}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <ChapterArt art={ch.art} bg={ch.bg} />
            </motion.div>
          </AnimatePresence>
          <span className="display absolute bottom-4 left-5 text-[22vw] leading-none text-ivoire/10 md:text-[12vw]">{ch.n}</span>
        </motion.div>

        {/* texte */}
        <div className="relative flex flex-1 flex-col justify-center bg-noir px-6 py-10 md:px-16">
          <p className="eyebrow text-ocre">Notre héritage</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={ch.n}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="eyebrow mt-8 text-ivoire/50">
                {ch.n} — {ch.kicker}
              </p>
              <h2 className="display mt-4 text-4xl md:text-6xl xl:text-7xl">{ch.title}</h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-ivoire/70 md:text-lg">{ch.text}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-12 flex items-center gap-4">
            <div className="h-px flex-1 bg-ivoire/15">
              <motion.div className="h-px bg-ocre" style={{ width: bar }} />
            </div>
            <span className="font-mono text-xs text-ivoire/50">
              {ch.n} / 0{CHAPTERS.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
