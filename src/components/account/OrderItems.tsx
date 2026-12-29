import { formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";

export function OrderItems({ order: o }: { order: Order }) {
  return (
    <div className="mt-12 grid gap-10 md:grid-cols-2">
      <ul className="divide-y divide-line border-y border-line">
        {o.order_items?.map((it) => (
          <li key={it.id} className="flex justify-between py-4 text-sm">
            <span>{it.name.split(" · Face · ")[0]} <span className="text-noir/50">· {it.color} · {it.size} · ×{it.quantity}</span></span>
            <span>{formatPrice(it.unit_price * it.quantity, o.currency)}</span>
          </li>
        ))}
        <li className="flex justify-between py-4 text-sm"><span className="text-noir/60">Livraison</span><span>{o.shipping ? formatPrice(o.shipping, o.currency) : "Offerte"}</span></li>
        <li className="flex justify-between py-4 font-semibold"><span>Total</span><span>{formatPrice(o.total, o.currency)}</span></li>
      </ul>
      {o.shipping_address && (
        <div className="text-sm leading-relaxed text-noir/70">
          <p className="eyebrow mb-3 text-noir/50">Livraison</p>
          <p>{o.shipping_address.full_name}</p>
          <p>{o.shipping_address.line1}</p>
          <p>{o.shipping_address.city}, {o.shipping_address.country}</p>
          <p>{o.shipping_address.phone}</p>
        </div>
      )}
    </div>
  );
}
