import { formatPrice } from "@/lib/format";

export function Price({ amount, compareAt, className }: { amount: number; compareAt?: number | null; className?: string }) {
  return (
    <span className={className}>
      {formatPrice(amount)}
      {compareAt && compareAt > amount ? <s className="ml-2 opacity-40">{formatPrice(compareAt)}</s> : null}
    </span>
  );
}
