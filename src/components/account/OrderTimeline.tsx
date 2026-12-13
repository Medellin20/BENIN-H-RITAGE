import { Check } from "lucide-react";
import { STATUS_FLOW, STATUS_LABEL, type OrderStatus } from "@/lib/types";
import { formatDate } from "@/lib/format";
import clsx from "clsx";

export function OrderTimeline({ status, events = [], light }: { status: OrderStatus; events?: { status: OrderStatus; created_at: string }[]; light?: boolean }) {
  if (status === "cancelled") return <p className="text-sm text-[#e0566f]">Commande annulée.</p>;
  if (status === "pending") return <p className="text-sm text-ocre">En attente de confirmation du paiement.</p>;
  const reached = STATUS_FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STATUS_FLOW.map((s, i) => {
        const done = i <= reached;
        const ev = events.find((e) => e.status === s);
        return (
          <li key={s} className="relative">
            <div className={clsx("h-[3px]", done ? "bg-ocre" : light ? "bg-noir/10" : "bg-ivoire/10")} />
            <div className="mt-3 flex items-center gap-2">
              <span className={clsx("grid h-5 w-5 place-items-center rounded-full", done ? "bg-ocre text-noir" : light ? "border border-noir/20" : "border border-ivoire/20")}>
                {done && <Check size={12} />}
              </span>
              <span className={clsx("text-xs font-medium", !done && "opacity-40")}>{STATUS_LABEL[s]}</span>
            </div>
            {ev && <p className="mt-1 pl-7 font-mono text-[0.65rem] opacity-50">{formatDate(ev.created_at)}</p>}
          </li>
        );
      })}
    </ol>
  );
}
