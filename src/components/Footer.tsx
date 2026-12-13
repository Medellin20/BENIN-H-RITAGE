"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Newsletter } from "./Newsletter";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="relative overflow-hidden border-t border-line bg-noir">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 py-20 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="eyebrow text-ocre">Le cercle Héritage</p>
          <h3 className="display mt-4 text-3xl md:text-4xl">Les drops, avant tout le monde.</h3>
          <Newsletter />
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm md:col-span-6 md:col-start-7 md:grid-cols-3">
          <FooterCol title="Boutique" links={[["Tout voir", "/boutique"], ["Essentiels", "/boutique?collection=essentiels"], ["Architecture", "/boutique?collection=architecture"], ["Royaumes", "/boutique?collection=royaumes"]]} />
          <FooterCol title="Maison" links={[["Notre héritage", "/histoire"], ["Favoris", "/favoris"], ["Mon compte", "/compte"]]} />
          <FooterCol title="Aide" links={[["Suivre ma commande", "/suivi"], ["Livraison & retours", "/aide#livraison"], ["Guide des tailles", "/aide#tailles"], ["Contact", "/aide#contact"]]} />
        </div>
      </div>
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Logo className="w-full text-ivoire" />
      </div>
      <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-3 px-5 py-8 text-[0.7rem] text-ivoire/40 md:flex-row md:px-10">
        <span className="font-mono">© {new Date().getFullYear()} BENIN HÉRITAGE · Streetwear culturel premium · Cotonou</span>
        <span className="font-mono">Identité visuelle : @Mr_Francegbe</span>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="eyebrow mb-4 text-ivoire/40">{title}</p>
      <ul className="space-y-2.5">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="text-ivoire/75 transition-colors hover:text-ocre">
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
