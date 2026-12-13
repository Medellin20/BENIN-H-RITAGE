"use client";
import { useOptimistic, useTransition } from "react";
import { toggleActive } from "@/app/admin/actions";
import clsx from "clsx";

export function ActiveToggle({ id, active }: { id: string; active: boolean }) {
  const [opt, setOpt] = useOptimistic(active);
  const [, start] = useTransition();
  return (
    <button
      role="switch"
      aria-checked={opt}
      onClick={() => start(async () => { setOpt(!opt); await toggleActive(id, !opt); })}
      className={clsx("relative h-5 w-9 rounded-full transition-colors", opt ? "bg-vert" : "bg-ivoire/15")}
    >
      <span className={clsx("absolute top-0.5 h-4 w-4 rounded-full bg-ivoire transition-all", opt ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}
