'use client';

import { useMemo, useState } from "react";
import { Filter, ArrowUpRight, UserPlus } from "lucide-react";
import clsx from "clsx";
import {
  useSalesStore,
  selectLeads,
  selectFilters,
  selectManagers,
} from "@/store/useSalesStore";
import { LeadStatus } from "@/lib/types";
import { leadStatuses, productLines, regions } from "@/lib/leadGenerator";

const statusPalette: Record<string, string> = {
  New: "bg-slate-500/30 text-slate-100 border border-slate-500/40",
  Contacted: "bg-sky-500/20 text-sky-100 border border-sky-500/40",
  "Discovery Call": "bg-emerald-500/20 text-emerald-100 border border-emerald-500/40",
  "Meeting Scheduled":
    "bg-indigo-500/20 text-indigo-100 border border-indigo-500/40",
  "Proposal Sent": "bg-purple-500/20 text-purple-100 border border-purple-500/40",
  Negotiation: "bg-amber-500/20 text-amber-100 border border-amber-500/40",
  "Closed Won": "bg-emerald-500/30 text-emerald-100 border border-emerald-400/60",
  "Closed Lost": "bg-rose-500/20 text-rose-100 border border-rose-500/40",
};

export const LeadManagementHub = () => {
  const leads = useSalesStore(selectLeads);
  const filters = useSalesStore(selectFilters);
  const managers = useSalesStore(selectManagers);
  const updateFilters = useSalesStore((state) => state.updateFilters);
  const resetFilters = useSalesStore((state) => state.resetFilters);
  const assignLead = useSalesStore((state) => state.assignLead);
  const updateStatus = useSalesStore((state) => state.updateLeadStatus);

  const [search, setSearch] = useState("");

  const filteredLeads = useMemo(() => {
    return leads
      .filter((lead) => {
        if (filters.status && filters.status.length > 0) {
          if (!filters.status.includes(lead.status)) return false;
        }
        if (filters.products && filters.products.length > 0) {
          if (!lead.productFit.some((p) => filters.products?.includes(p))) {
            return false;
          }
        }
        if (filters.zone && filters.zone.length > 0) {
          if (!filters.zone.includes(lead.location.zone)) return false;
        }
        if (filters.state && filters.state.length > 0) {
          if (!filters.state.includes(lead.location.state)) return false;
        }
        if (filters.assigned) {
          const assigned = Boolean(lead.assignedManagerId);
          if (filters.assigned === "assigned" && !assigned) return false;
          if (filters.assigned === "unassigned" && assigned) return false;
        }
        if (!search) return true;
        const text = search.toLowerCase();
        return (
          lead.schoolName.toLowerCase().includes(text) ||
          lead.location.city.toLowerCase().includes(text) ||
          lead.contact.name.toLowerCase().includes(text)
        );
      })
      .slice(0, 50);
  }, [leads, filters, search]);

  return (
    <section className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 text-slate-100 shadow-2xl shadow-black/40">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Lead Command Center</h2>
          <p className="mt-1 text-sm text-slate-300">
            Filter, assign, and progress PAN India school opportunities.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              updateFilters({
                assigned: filters.assigned === "assigned" ? undefined : "assigned",
              })
            }
            className={clsx(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition",
              filters.assigned === "assigned"
                ? "border-sky-300 bg-sky-400/20 text-sky-100"
                : "border-white/10 bg-white/5 text-slate-200 hover:border-sky-200/40 hover:text-white"
            )}
          >
            <UserPlus className="h-4 w-4" />
            Assigned
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-rose-200/30 hover:text-white"
          >
            <Filter className="h-4 w-4" />
            Reset
          </button>
        </div>
      </header>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="text-xs uppercase tracking-[0.3em] text-slate-400">
            Quick search
          </label>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by school, city, or contact"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-slate-400">
            Stage
          </label>
          <select
            multiple
            value={filters.status ?? []}
            onChange={(event) =>
              updateFilters({
                status: Array.from(event.target.selectedOptions).map(
                  (option) => option.value as LeadStatus
                ),
              })
            }
            className="mt-2 h-[92px] w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm focus:border-sky-300 focus:outline-none"
          >
            {leadStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-slate-400">
            Product play
          </label>
          <select
            multiple
            value={filters.products ?? []}
            onChange={(event) =>
              updateFilters({
                products: Array.from(event.target.selectedOptions).map(
                  (option) => option.value as (typeof productLines)[number]
                ),
              })
            }
            className="mt-2 h-[92px] w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm focus:border-sky-300 focus:outline-none"
          >
            {productLines.map((product) => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-300">
        {regions.map((region) => {
          const active = filters.state?.includes(region.state);
          return (
            <button
              key={region.state}
              type="button"
              onClick={() => {
                const current = new Set(filters.state ?? []);
                if (current.has(region.state)) {
                  current.delete(region.state);
                } else {
                  current.add(region.state);
                }
                updateFilters({ state: Array.from(current) });
              }}
              className={clsx(
                "rounded-full border px-3 py-1 transition",
                active
                  ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-100"
                  : "border-white/10 bg-white/5 text-slate-200 hover:border-emerald-400/30 hover:text-white"
              )}
            >
              {region.state}
            </button>
          );
        })}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/5">
        <table className="min-w-full divide-y divide-white/5 text-sm">
          <thead className="bg-slate-900/80 text-left text-xs uppercase tracking-[0.24em] text-slate-400/90">
            <tr>
              <th className="px-4 py-3">School</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3">Focus</th>
              <th className="px-4 py-3">Manager</th>
              <th className="px-4 py-3 text-right">Value</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-slate-950/40 text-slate-100">
            {filteredLeads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-900/60">
                <td className="max-w-[220px] px-4 py-4">
                  <div className="font-medium text-white">
                    {lead.schoolName}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    {lead.location.city}, {lead.location.state} ·{" "}
                    {lead.contact.name}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={clsx(
                      "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
                      statusPalette[lead.status] ?? statusPalette["New"]
                    )}
                  >
                    {lead.status}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1">
                    {lead.productFit.map((product) => (
                      <span
                        key={product}
                        className="rounded-full bg-white/10 px-2 py-1 text-[11px] uppercase tracking-wide"
                      >
                        {product}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <select
                    value={lead.assignedManagerId ?? ""}
                    onChange={(event) =>
                      assignLead(
                        lead.id,
                        event.target.value === "" ? undefined : event.target.value
                      )
                    }
                    className="w-[160px] rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {managers.map((manager) => (
                      <option key={manager.id} value={manager.id}>
                        {manager.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 text-right font-semibold text-white">
                  ₹{(lead.potentialValue / 1_00_000).toFixed(1)}L
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <select
                      value={lead.status}
                      onChange={(event) => {
                        const nextStatus = event.target.value as typeof lead.status;
                        updateStatus(lead.id, nextStatus, undefined, {
                          summary: `Stage updated to ${nextStatus}`,
                          owner: "Sales Command Center",
                          impact:
                            nextStatus === "Closed Lost"
                              ? "negative"
                              : nextStatus === "Closed Won"
                              ? "positive"
                              : "neutral",
                          detail: `Status change triggered from dashboard for ${lead.schoolName}.`,
                        });
                      }}
                      className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                    >
                      {leadStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <a
                      href={`mailto:${lead.contact.email}`}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-sky-300/50 hover:text-sky-100"
                    >
                      Engage <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredLeads.length === 0 && (
          <div className="p-6 text-center text-sm text-slate-400">
            No leads match the current filters.
          </div>
        )}
      </div>
    </section>
  );
};
