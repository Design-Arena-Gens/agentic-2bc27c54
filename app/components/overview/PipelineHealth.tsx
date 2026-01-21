'use client';

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Formatter } from "recharts/types/component/DefaultTooltipContent";
import { BadgeAlert } from "lucide-react";
import { useSalesStore, selectLeads } from "@/store/useSalesStore";
import { computePipeline } from "@/lib/analytics";

const tooltipFormatter: Formatter<number | string, string> = (value, key) => {
  const numeric =
    typeof value === "number"
      ? value
      : Number.parseFloat((value as string) || "0");
  if (key === "value") {
    return [`₹${numeric.toFixed(1)}L`, "Value"];
  }
  return [numeric.toFixed(0), "Leads"];
};

export const PipelineHealth = () => {
  const leads = useSalesStore(selectLeads);

  const data = useMemo(() => {
    const pipeline = computePipeline(leads);

    return pipeline.byStatus.map((item) => ({
      status: item.status,
      value: Number((item.value / 1_00_000).toFixed(1)),
      count: item.count,
    }));
  }, [leads]);

  return (
    <section className="rounded-3xl border border-white/5 bg-white/5 p-6 text-slate-100 shadow-lg shadow-black/40">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Pipeline Health</h2>
          <p className="mt-1 text-sm text-slate-300">
            Weighted value by stage · ₹ in lakhs
          </p>
        </div>
        <span className="rounded-full bg-white/10 p-2 text-slate-200">
          <BadgeAlert className="h-5 w-5" />
        </span>
      </header>
      <div className="mt-6 h-56 w-full">
        <ResponsiveContainer>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="pipelineGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="status"
              tick={{ fill: "#cbd5f5", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "rgba(148, 163, 184, 0.2)" }}
            />
            <YAxis
              tick={{ fill: "#cbd5f5", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "rgba(148, 163, 184, 0.2)" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                borderRadius: "14px",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                color: "#e2e8f0",
              }}
              formatter={tooltipFormatter}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#38bdf8"
              strokeWidth={2}
              fill="url(#pipelineGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <footer className="mt-4 flex justify-between text-xs text-slate-300">
        <span>
          {data.slice(0, 3).map((item) => item.status).join(" · ")}
        </span>
        <span>{new Date().toLocaleDateString()}</span>
      </footer>
    </section>
  );
};
