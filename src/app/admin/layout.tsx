export const dynamic = "force-dynamic";
import Link from "next/link";
import { LayoutDashboard, Package, Boxes, ShoppingCart, Store } from "lucide-react";
import { Logo } from "@/components/Logo";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Dashboard", robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/stocks", label: "Stocks", icon: Boxes },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase } = await requireAdmin();
  return (
    <div className="flex min-h-svh bg-[#0d0d0d]">
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-line px-5 py-8 md:flex">
        <Link href="/admin" className="text-ivoire"><Logo className="w-28" /></Link>
        <p className="eyebrow mt-3 text-ocre">Admin</p>
        <nav className="mt-10 flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 text-sm text-ivoire/70 hover:bg-ivoire/5 hover:text-ivoire">
              <Icon size={16} /> {label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-auto flex items-center gap-3 px-3 py-2.5 text-sm text-ivoire/50 hover:text-ivoire">
          <Store size={16} /> Voir la boutique
        </Link>
      </aside>
      <div className="min-w-0 flex-1">
        <nav className="flex gap-4 overflow-x-auto border-b border-line px-5 py-4 text-sm md:hidden">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="whitespace-nowrap">{n.label}</Link>)}
        </nav>
        <div className="px-5 py-10 md:px-10">
          {supabase ? children : (
            <div className="max-w-xl border border-ocre/40 bg-ocre/10 p-8">
              <h1 className="display text-3xl">Dashboard indisponible</h1>
              <p className="mt-4 text-sm leading-relaxed">Le dashboard administrateur lit et écrit dans Supabase. Renseignez les clés dans <code className="font-mono">.env.local</code>, exécutez les migrations, puis passez votre profil en <code className="font-mono">role = &apos;admin&apos;</code> (voir README).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
