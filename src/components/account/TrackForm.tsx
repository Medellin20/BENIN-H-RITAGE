"use client";
import { CopyOrderNumber } from "@/components/account/CopyOrderNumber";
import { useState } from "react";
import type { Order } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";
import { OrderTimeline } from "./OrderTimeline";
import { formatDate, formatPrice } from "@/lib/format";

export function TrackForm() {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setOrder(null);
      setError(data.error);
    } else setOrder(data.order);
  }

  return (
    <>
      <form onSubmit={onSubmit} className="mt-10 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <input name="orderNumber" required placeholder="N° de commande" className="input font-mono uppercase" />
        <input name="email" type="email" required placeholder="E-mail" className="input" />
        <button disabled={loading} className="btn btn-light">{loading ? "…" : "Suivre"}</button>
      </form>
      {error && <p className="mt-4 text-sm text-[#e0566f]">{error}</p>}
      {order && (
        <div className="mt-12 border border-line p-6 md:p-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="select-all display text-3xl">{order.order_number}</p>
              <CopyOrderNumber key={order.order_number} number={order.order_number} />
            </div>
            <p className="eyebrow text-ocre">{STATUS_LABEL[order.status]}</p>
          </div>
          <p className="mt-1 text-sm text-ivoire/50">Passée le {formatDate(order.created_at)} · {formatPrice(order.total, order.currency)}</p>
          <div className="mt-10"><OrderTimeline status={order.status} events={order.order_events} /></div>
          {order.tracking_number && <p className="mt-6 text-sm">N° transporteur : <span className="font-mono">{order.tracking_number}</span></p>}
          <ul className="mt-8 space-y-1 text-sm text-ivoire/70">
            {order.order_items?.map((it) => (
              <li key={it.id}>{it.quantity} × {it.name} — {it.color} / {it.size}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
