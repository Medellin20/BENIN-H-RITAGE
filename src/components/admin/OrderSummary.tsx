import Image from "next/image";
import { formatPrice } from "@/lib/format";
import { motifs } from "@/lib/motifs";
import { STATUS_LABEL, type Order } from "@/lib/types";

export function OrderSummary({ order }: { order: Order }) {
  const address = order.shipping_address;
  const price = (amount: number) => formatPrice(amount, order.currency);
  return (
    <section className="mt-6 grid gap-6 text-sm lg:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0">
        <h2 className="eyebrow text-ocre">Articles commandés</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {order.order_items?.map(item => {
            const motif = motifs.find(m => item.name.endsWith(` — Motif ${m.label}`));
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-3 py-4">
                {motif && (
                  <a href={`/motifs/${motif.id}.webp`} target="_blank" rel="noopener noreferrer"
                    className={motif.id.endsWith("-noir") ? "bg-ivoire" : "bg-[#303030]"}>
                    <Image src={`/motifs/${motif.id}-mini.webp`} width={64} height={84} alt={`Agrandir le motif ${motif.label}`} unoptimized className="h-20 w-16 object-contain p-1" />
                  </a>
                )}
                <div className="min-w-0 flex-[1_1_150px]">
                  <strong>{item.name}</strong>
                  <p className="mt-1">{item.color} · Taille {item.size}</p>
                  <p className="text-ivoire/70">{item.quantity} × {price(item.unit_price)}</p>
                </div>
                <strong>{price(item.quantity * item.unit_price)}</strong>
              </li>
            );
          })}
        </ul>
        {!order.order_items?.length && <p className="my-3 text-ocre">Aucun article enregistré. Vérifiez la commande avant validation.</p>}
        <dl className="mt-4 space-y-2">
          <div className="flex flex-wrap justify-between gap-2"><dt>Sous-total</dt><dd>{price(order.subtotal)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Livraison</dt><dd>{order.shipping ? price(order.shipping) : "Offerte"}</dd></div>
          <div className="flex flex-wrap justify-between gap-2 text-lg font-semibold"><dt>Total</dt><dd>{price(order.total)}</dd></div>
        </dl>
      </div>
      <div className="min-w-0 space-y-5 border border-line p-5 leading-relaxed">
        <div>
          <h2 className="eyebrow mb-2 text-ocre">Client</h2>
          <strong>{address?.full_name}</strong>
          {address?.phone && <a className="block underline" href={`tel:${address.phone.replace(/[^+0-9]/g, "")}`}>{address.phone}</a>}
          <a className="block underline" href={`mailto:${order.email}`}>{order.email}</a>
        </div>
        <div>
          <h2 className="eyebrow mb-2 text-ocre">Adresse de livraison</h2>
          {address ? <><p>{address.line1}</p><p>{address.city}, {address.country}</p></> : "Adresse non renseignée"}
          {order.tracking_number && <p>Suivi · {order.tracking_number}</p>}
        </div>
        <div>
          <h2 className="eyebrow mb-2 text-ocre">Commande · {STATUS_LABEL[order.status]}</h2>
          {order.status === "pending" && <p>Vérifiez le dépôt MoMo de {price(order.total)} sur le compte avant de sélectionner « Payée ». La capture envoyée sur WhatsApp reste dans la conversation.</p>}
        </div>
      </div>
    </section>
  );
}
