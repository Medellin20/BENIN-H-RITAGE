export const metadata = { title: "Aide" };

const SIZES = [
  ["XS", "46", "68"], ["S", "50", "70"], ["M", "54", "72"], ["L", "58", "74"], ["XL", "62", "76"], ["XXL", "66", "78"],
];

export default function Aide() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <p className="eyebrow text-ocre">Aide</p>
      <h1 className="display mt-3 text-[clamp(1.75rem,8vw,3rem)] [overflow-wrap:anywhere] md:text-6xl xl:text-7xl">Questions fréquentes</h1>

      <section id="livraison" className="mt-16 scroll-mt-28 border-t border-line pt-10">
        <h2 className="display text-2xl">Livraison & retours</h2>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-noir/70">
          <li>Cotonou et Porto-Novo : 24 à 48 h. Reste du Bénin : 2 à 4 jours. International : 5 à 10 jours.</li>
          <li>Livraison offerte dès 50 000 FCFA, sinon 2 500 FCFA.</li>
          <li>Retours acceptés sous 14 jours, pièce non portée et étiquette intacte.</li>
        </ul>
      </section>

      <section id="tailles" className="mt-16 scroll-mt-28 border-t border-line pt-10">
        <h2 className="display text-2xl">Guide des tailles</h2>
        <p className="mt-3 text-sm text-noir/60">Coupe boxy, légèrement oversize. Entre deux tailles, prenez la plus petite pour un tombé ajusté.</p>
        <table className="admin-table mt-6 w-full max-sm:[&_th]:px-1 max-sm:[&_td]:px-1 max-sm:[&_th]:tracking-normal">
          <thead><tr><th>Taille</th><th>Demi-poitrine (cm)</th><th>Longueur (cm)</th></tr></thead>
          <tbody>{SIZES.map(([s, w, l]) => <tr key={s}><td>{s}</td><td>{w}</td><td>{l}</td></tr>)}</tbody>
        </table>
      </section>

      <section id="contact" className="mt-16 scroll-mt-28 border-t border-line pt-10">
        <h2 className="display text-2xl">Contact</h2>
        <p className="mt-3 text-sm text-noir/70">Une question sur une commande ? Écrivez-nous en précisant votre numéro de commande. Réponse sous 24 h ouvrées.</p>
      </section>
    </div>
  );
}
