'use client';

import { useMemo } from "react";
import { TrendingUp, Target, Users, Sparkles } from "lucide-react";
import dayjs from "dayjs";
import { useSalesStore, selectLeads } from "@/store/useSalesStore";
import { computePipeline, computeVelocity } from "@/lib/analytics";

const metricCards = [
  {
    id: "total-leads",
    label: "Total Qualified Schools",
    icon: Users,
    gradient: "from-sky-400/90 via-sky-500/70 to-indigo-500/60",
  },
  {
    id: "pipeline-value",
    label: "Active Pipeline Value",
    icon: Target,
    gradient: "from-emerald-400/80 via-emerald-500/60 to-teal-500/60",
  },
  {
    id: "conversion-rate",
    label: "Win Rate (rolling 90d)",
    icon: TrendingUp,
    gradient: "from-purple-400/80 via-purple-500/60 to-fuchsia-500/60",
  },
  {
    id: "engagement",
    label: "Accounts Engaged (7 days)",
    icon: Sparkles,
    gradient: "from-amber-400/80 via-orange-500/60 to-rose-500/60",
  },
];

export const SummaryMetrics = () => {
  const leads = useSalesStore(selectLeads);

  const { totalLeads, activeValue, winRate, engaged } = useMemo(() => {
    const pipeline = computePipeline(leads);
    const velocity = computeVelocity(leads);
    const wonCount =
      pipeline.byStatus.find((item) => item.status === "Closed Won")?.count ??
      0;
    const attempted =
      pipeline.byStatus.find((item) => item.status !== "New")?.count ?? 1;

    const conversion = attempted > 0 ? (wonCount / leads.length) * 100 : 0;

    return {
      totalLeads: leads.length,
      activeValue: pipeline.activeValue,
      winRate: conversion,
      engaged: velocity.engaged7,
    };
  }, [leads]);

  const values: Record<string, string> = {
    "total-leads": totalLeads.toString(),
    "pipeline-value": `₹${(activeValue / 1_00_000).toFixed(1)}L`,
    "conversion-rate": `${winRate.toFixed(1)}%`,
    engagement: engaged.toString(),
  };

  const deltaText = `Updated ${dayjs().format("MMM D, HH:mm")}`;

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metricCards.map(({ id, label, icon: Icon, gradient }) => (
        <article
          key={id}
          className="relative overflow-hidden rounded-3xl border border-white/5 bg-white/5 p-6 text-slate-100 shadow-xl shadow-slate-950/40"
        >
          <div
            className={`absolute inset-0 -z-10 bg-gradient-to-br ${gradient} blur-3xl opacity-40`}
          />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">{label}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {values[id]}
              </p>
            </div>
            <span className="rounded-full bg-white/10 p-3 text-white">
              <Icon className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-6 text-xs uppercase tracking-[0.3em] text-slate-300/70">
            {deltaText}
          </p>
        </article>
      ))}
    </section>
  );
};
