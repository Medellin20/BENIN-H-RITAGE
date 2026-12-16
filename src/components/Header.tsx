"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { cartCount, useCart, useFavorites } from "@/lib/store";
import { useHydrated } from "./useHydrated";
import clsx from "clsx";

const NAV = [
  { href: "/boutique", label: "Boutique" },
  { href: "/boutique?collection=architecture", label: "Architecture" },
  { href: "/boutique?collection=royaumes", label: "Royaumes" },
  { href: "/histoire", label: "Héritage" },
  { href: "/suivi", label: "Suivi" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.lines));
  const setOpen = useCart((s) => s.setOpen);
  const favs = useFavorites((s) => s.ids.length);
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  useEffect(() => {
    if (!menu) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setMenu(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          overHero ? "bg-transparent py-6" : "border-b border-line bg-noir/85 py-3 backdrop-blur-xl",
        )}
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 md:px-10">
          <nav className="hidden flex-1 items-center gap-8 lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="group relative text-[0.78rem] uppercase tracking-[0.14em] text-ivoire/80 hover:text-ivoire">
                {n.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-ocre transition-all duration-500 group-hover:w-full" />
              </Link>
            ))}
          </nav>
          <div className="flex-1 lg:hidden">
            <button aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(true)}>
              <Menu size={22} />
            </button>
          </div>
          <Link href="/" aria-label="BENIN HÉRITAGE — accueil" className="text-ivoire">
            <Logo className={clsx("transition-all duration-500", overHero ? "h-12 w-[118px]" : "h-10 w-[110px]")} />
          </Link>
          <div className="flex flex-1 items-center justify-end gap-4 md:gap-6">
            <Link href="/boutique?focus=search" aria-label="Rechercher" className="hidden md:block">
              <Search size={19} strokeWidth={1.6} />
            </Link>
            <Link href="/favoris" aria-label="Favoris" className="relative">
              <Heart size={19} strokeWidth={1.6} />
              {hydrated && favs > 0 && <Badge n={favs} />}
            </Link>
            <Link href="/compte" aria-label="Mon compte" className="hidden md:block">
              <User size={19} strokeWidth={1.6} />
            </Link>
            <button aria-label="Panier" className="relative" onClick={() => setOpen(true)}>
              <ShoppingBag size={19} strokeWidth={1.6} />
              {hydrated && count > 0 && <Badge n={count} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain bg-noir px-6 py-6"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between">
              <Link href="/" aria-label="Accueil" onNavigate={() => setMenu(false)}>
                <Logo className="h-10 w-[110px]" />
              </Link>
              <button aria-label="Fermer" onClick={() => setMenu(false)}>
                <X size={24} />
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-4 sm:mt-16 sm:gap-5">
              {[...NAV, { href: "/boutique?focus=search", label: "Rechercher" }, { href: "/favoris", label: "Favoris" }, { href: "/compte", label: "Mon compte" }].map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
                  <Link href={n.href} onNavigate={() => setMenu(false)} className="display block text-3xl sm:text-4xl">
                    {n.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-bordeaux px-1 text-[0.6rem] font-semibold text-ivoire">
      {n}
    </span>
  );
}
