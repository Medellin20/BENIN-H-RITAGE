"use client";
import { ArrowUp, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Newsletter } from "./Newsletter";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid grid-cols-1 items-center gap-x-12 border-b border-line py-10 md:grid-cols-2 md:py-14">
          <div>
            <p className="eyebrow text-ocre">Le cercle Héritage</p>
            <h2 className="display mt-3 text-2xl md:text-3xl xl:text-4xl">Les drops en avant-première</h2>
          </div>
          <Newsletter />
        </div>

        <div className="grid gap-10 py-10 lg:grid-cols-4 lg:py-16">
          <div>
            <Link href="/" aria-label="Accueil BENIN HÉRITAGE" className="block w-40 xl:w-48">
              <Logo className="w-full text-noir" />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-noir/75">
              Du streetwear inspiré du patrimoine béninois.
            </p>
            <p className="mt-3 flex items-center gap-2 text-sm">
              <MapPin size={16} className="text-ocre" aria-hidden /> Cotonou, Bénin
            </p>
          </div>
          <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-4 gap-y-8 text-sm sm:grid-cols-3 lg:col-span-3">
            <FooterCol title="Boutique" links={[
              ["Tout voir", "/boutique"],
              ["Personnaliser mon t-shirt", "/design"],
              ["Essentiels", "/boutique?collection=essentiels"],
              ["Architecture", "/boutique?collection=architecture"],
              ["Royaumes", "/boutique?collection=royaumes"],
            ]} />
            <FooterCol title="Maison" links={[
              ["Notre héritage", "/histoire"],
              ["Mes favoris", "/favoris"],
            ]} />
            <FooterCol title="Service client" links={[
              ["Suivre ma commande", "/suivi"],
              ["Livraison et retours", "/aide#livraison"],
              ["Guide des tailles", "/aide#tailles"],
              ["Contact", "/aide#contact"],
            ]} />
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line py-6 text-xs text-noir/65">
          <span>© {new Date().getFullYear()} BENIN HÉRITAGE</span>
          <span>Identité visuelle par @Mr_Francegbe</span>
          <a href="#top" className="flex min-h-11 items-center gap-3 text-noir hover:text-ocre">
            Haut de page <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="last:col-span-2 sm:last:col-span-1">
      <h2 className="eyebrow mb-3 text-ocre">{title}</h2>
      <ul className="space-y-1">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="inline-flex min-h-9 items-center text-noir/80 transition-colors hover:text-ocre">
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
