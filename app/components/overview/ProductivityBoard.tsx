'use client';

import { useMemo } from "react";
import { Clock3, CheckCircle2, Sparkles } from "lucide-react";
import { useSalesStore, selectLeads, selectManagers } from "@/store/useSalesStore";
import { computeVelocity, computeProductMix } from "@/lib/analytics";

export const ProductivityBoard = () => {
  const leads = useSalesStore(selectLeads);
  const managers = useSalesStore(selectManagers);

  const { velocity, productMix, capacity } = useMemo(() => {
    const velocity = computeVelocity(leads);
    const productMix = computeProductMix(leads)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
    const avgLoad =
      leads.length > 0 ? leads.length / Math.max(managers.length, 1) : 0;

    return {
      velocity,
      productMix,
      capacity: avgLoad,
    };
  }, [leads, managers]);

  return (
    <section className="rounded-3xl border border-white/5 bg-white/5 p-6 text-slate-100 shadow-lg shadow-black/40">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Execution Intelligence</h2>
        <Sparkles className="h-5 w-5 text-amber-300" />
      </header>
      <div className="mt-4 space-y-4">
        <div className="rounded-2xl bg-white/5 p-4">
          <div className="flex items-center gap-3 text-slate-200">
            <Clock3 className="h-4 w-4 text-sky-300" />
            <p className="text-sm">
              {velocity.engaged7} schools engaged in the last 7 days ·{" "}
              <span className="text-sky-200">
                {velocity.newIn7} net-new sourced
              </span>
            </p>
          </div>
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <div className="flex items-center justify-between text-sm text-slate-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>Manager load benchmark</span>
            </div>
            <span className="font-semibold text-white">
              {capacity.toFixed(1)} active schools / manager
            </span>
          </div>
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-300">
            Product traction snapshot
          </p>
          <div className="mt-3 space-y-3 text-sm text-slate-200">
            {productMix.map((item) => (
              <div
                key={item.product}
                className="flex items-center justify-between"
              >
                <span>{item.product}</span>
                <span className="font-medium text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
