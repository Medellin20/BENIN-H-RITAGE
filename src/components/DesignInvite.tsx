"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { palette } from "@/lib/custom";
import { TShirtArt } from "./TShirtArt";

const sessionKey = "bh-design-invite";
let shown = false;

export function DesignInvite() {
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (shown) return;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
    } catch { /* Le navigateur peut bloquer le stockage. */ }

    const timer = window.setTimeout(() => {
      shown = true;
      setVisible(true);
      try { sessionStorage.setItem(sessionKey, "1"); } catch { /* Mémoire de la page uniquement. */ }
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") setVisible(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [visible]);

  if (!visible) return null;
  return (
    <motion.aside
      aria-label="Personnalisation de t-shirts"
      initial={reduced ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto max-h-[75dvh] max-w-[390px] overflow-auto rounded-3xl border border-black/10 bg-white p-3 min-[360px]:p-4 shadow-[0_12px_55px_#36041126] sm:right-6 sm:bottom-6 sm:left-auto sm:w-[390px] sm:p-5"
    >
      <button onClick={() => setVisible(false)} aria-label="Fermer le message"
        className="absolute top-1 right-1 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-ink-2">
        <X size={18} />
      </button>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative w-[29%] shrink-0 rounded-2xl bg-[#f8f2eb] py-2" aria-hidden>
          <div className="dot-grid absolute inset-0 text-ocre/15" />
          <div className="relative mx-auto aspect-square w-[94%] -rotate-6 drop-shadow-md">
            <TShirtArt id="invite" personalized color={palette[0][1]} design="tata-somba-blanc" view="back" />
            {!reduced && [palette[3], palette[4]].map(([name, hex], i) => (
              <motion.div key={name} className="absolute inset-0" initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ delay: 0.65 + i * 1.9, duration: 2.25, times: [0, 0.16, 0.84, 1] }}>
                <TShirtArt id={name} personalized color={hex} design="tata-somba-blanc" view="back" />
              </motion.div>
            ))}
          </div>
        </div>
        <div>
          <p className="flex items-center gap-1.5 pr-6 text-[10px] font-semibold tracking-widest text-ocre uppercase">
            <Sparkles size={14} aria-hidden /> L’atelier
          </p>
          <h2 className="display mt-2 text-lg leading-none sm:text-xl">Créez votre<br />propre t-shirt</h2>
          <p className="mt-2 text-xs leading-relaxed text-black/70">Choisissez la couleur et le motif au dos. Aperçu en direct.</p>
        </div>
      </div>
      <Link href="/design" onNavigate={() => setVisible(false)}
        className="group mt-2 min-[360px]:mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-bordeaux px-2 text-center text-sm font-medium text-white transition-colors hover:bg-noir">
        Personnaliser mon t-shirt
        <ArrowUpRight size={18} aria-hidden className="motion-safe:transition-transform group-hover:translate-x-0.5" />
      </Link>
    </motion.aside>
  );
}
