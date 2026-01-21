'use client';

import { useMemo } from "react";
import {
  Workflow,
  Cable,
  ExternalLink,
  Shield,
  BellDot,
} from "lucide-react";
import clsx from "clsx";
import { useSalesStore, selectLeads, selectManagers } from "@/store/useSalesStore";

const connectors = [
  {
    id: "zoho",
    name: "Zoho CRM",
    description:
      "Two-way sync for account ownership, stage updates, and revenue projections.",
    status: "Connected",
    latency: "Real time",
  },
  {
    id: "leadsquared",
    name: "LeadSquared",
    description: "Push fresh PAN India school leads to sales playbooks.",
    status: "Sync Ready",
    latency: "15 mins",
  },
  {
    id: "slack",
    name: "Slack Command Center",
    description: "Pipeline alerts, win notifications, and SLA nudges.",
    status: "Connected",
    latency: "Instant",
  },
  {
    id: "powerbi",
    name: "Power BI",
    description: "Executive dashboards for board-level reporting.",
    status: "Generating",
    latency: "Hourly",
  },
];

const statusPalette: Record<
  string,
  { badge: string; dot: string; label: string }
> = {
  Connected: {
    badge: "border-emerald-400/50 bg-emerald-500/10 text-emerald-100",
    dot: "bg-emerald-400",
    label: "Live",
  },
  "Sync Ready": {
    badge: "border-sky-400/50 bg-sky-500/10 text-sky-100",
    dot: "bg-sky-400",
    label: "Paused",
  },
  Generating: {
    badge: "border-amber-400/40 bg-amber-500/10 text-amber-100",
    dot: "bg-amber-400",
    label: "Building",
  },
};

export const IntegrationSuite = () => {
  const leads = useSalesStore(selectLeads);
  const managers = useSalesStore(selectManagers);

  const telemetry = useMemo(
    () => ({
      totalLeads: leads.length,
      activeManagers: managers.length,
      automationCoverage: Math.round(
        (leads.filter((lead) => lead.source.channel !== "Database").length /
          Math.max(leads.length, 1)) *
          100
      ),
    }),
    [leads, managers]
  );

  return (
    <section className="rounded-3xl border border-white/5 bg-slate-900/70 p-6 text-slate-100 shadow-2xl shadow-black/40">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.4em] text-slate-300">
            <Workflow className="h-4 w-4" />
            Integration fabric
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            CRM & Operations Alignment
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            Connect the agent with your downstream systems for zero-touch handoff.
            Every lead carries enriched metadata, assignment intelligence, and
            follow-up cadences.
          </p>
        </div>
        <div className="flex gap-3 text-xs text-slate-200">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.4em] text-slate-400">
              Automation coverage
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {telemetry.automationCoverage}%
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.4em] text-slate-400">
              Active core managers
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {telemetry.activeManagers}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.4em] text-slate-400">
              Leads in motion
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {telemetry.totalLeads}
            </p>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {connectors.map((connector) => (
          <article
            key={connector.id}
            className="relative flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {connector.name}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  {connector.description}
                </p>
              </div>
              <span
                className={clsx(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                  statusPalette[connector.status]?.badge
                )}
              >
                <span
                  className={clsx(
                    "h-2.5 w-2.5 rounded-full",
                    statusPalette[connector.status]?.dot
                  )}
                />
                {connector.status}
              </span>
            </div>
            <footer className="mt-auto flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-2">
                <Cable className="h-3.5 w-3.5" />
                {telemetry.totalLeads} synced entities
              </span>
              <a
                href="#"
                className="inline-flex items-center gap-1 text-sky-200 transition hover:text-white"
              >
                Configure <ExternalLink className="h-3 w-3" />
              </a>
            </footer>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
          <div className="flex items-center gap-2 text-slate-100">
            <Shield className="h-4 w-4 text-emerald-300" />
            <span>Data governance</span>
          </div>
          <p className="mt-2 text-slate-300">
            PII encrypted at rest · configurable retention policies · audit trails
            for every status change.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
          <div className="flex items-center gap-2 text-slate-100">
            <BellDot className="h-4 w-4 text-amber-300" />
            <span>Engagement nudges</span>
          </div>
          <p className="mt-2 text-slate-300">
            SLA-based notifications for dormant accounts and auto-escalations to
            regional heads.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
          <div className="flex items-center gap-2 text-slate-100">
            <Workflow className="h-4 w-4 text-sky-300" />
            <span>API-first design</span>
          </div>
          <p className="mt-2 text-slate-300">
            Expose REST and webhook endpoints for downstream data lakes, ERP, and
            BI pipelines.
          </p>
        </div>
      </div>
    </section>
  );
};
