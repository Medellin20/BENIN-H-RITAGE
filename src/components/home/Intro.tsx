"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Logo } from "../Logo";

/** Ouverture : le point apparaît, puis le logo — « tout commence par le point ». Une fois par session. */
export function Intro() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("bh-intro")) return;
    setShow(true);
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => {
      sessionStorage.setItem("bh-intro", "1");
      setShow(false);
      document.documentElement.style.overflow = "";
    }, 2300);
    return () => {
      clearTimeout(t);
      document.documentElement.style.overflow = "";
    };
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-noir"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.span
            className="absolute h-5 w-5 rounded-full bg-ivoire"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1, 1, 60], opacity: [1, 1, 1, 0] }}
            transition={{ duration: 1.4, times: [0, 0.3, 0.6, 1], ease: "easeInOut" }}
          />
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.6 }} className="text-ivoire">
            <Logo className="w-[min(70vw,420px)]" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
