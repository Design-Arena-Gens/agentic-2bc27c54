'use client';

import { FormEvent, useState } from "react";
import { UserCircle2, Plus, Phone, Mail } from "lucide-react";
import clsx from "clsx";
import { useSalesStore, selectManagers } from "@/store/useSalesStore";
import { productLines, regions } from "@/lib/leadGenerator";
import { ProductLine } from "@/lib/types";

export const ManagerRoster = () => {
  const managers = useSalesStore(selectManagers);
  const addManager = useSalesStore((state) => state.addManager);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    region: "",
    strengths: [] as string[],
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name || !form.email) return;
    const id = `mgr-${Date.now()}`;
    addManager({
      id,
      name: form.name,
      email: form.email,
      phone: form.phone || "+91",
      regionFocus: form.region ? [form.region] : [],
      strengths: (form.strengths.length > 0
        ? form.strengths
        : productLines) as ProductLine[],
      activeLeads: 0,
    });
    setForm({ name: "", email: "", phone: "", region: "", strengths: [] });
  };

  return (
    <section className="rounded-3xl border border-white/5 bg-slate-900/80 p-6 text-slate-100 shadow-xl shadow-black/40">
      <header className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Manager Roster</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.3em] text-slate-400">
            Ownership & coverage
          </p>
        </div>
        <UserCircle2 className="h-5 w-5 text-slate-300" />
      </header>
      <div className="mt-4 space-y-4">
        {managers.map((manager) => (
          <article
            key={manager.id}
            className="rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">{manager.name}</p>
                <p className="mt-1 text-xs text-slate-300">
                  Coverage: {manager.regionFocus.join(", ") || "Pan India"}
                </p>
              </div>
              <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                {manager.activeLeads} schools
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {manager.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {manager.phone}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] uppercase tracking-wide text-slate-200">
              {manager.strengths.map((strength) => (
                <span
                  key={strength}
                  className="rounded-full bg-white/10 px-2 py-1"
                >
                  {strength}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-3 rounded-2xl border border-dashed border-white/20 bg-slate-950/60 p-4"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Add field manager
        </p>
        <input
          value={form.name}
          onChange={(event) =>
            setForm((state) => ({ ...state, name: event.target.value }))
          }
          placeholder="Full name"
          className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
        <input
          value={form.email}
          onChange={(event) =>
            setForm((state) => ({ ...state, email: event.target.value }))
          }
          placeholder="Email ID"
          className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
        <input
          value={form.phone}
          onChange={(event) =>
            setForm((state) => ({ ...state, phone: event.target.value }))
          }
          placeholder="Phone (+91...)"
          className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
        <select
          value={form.region}
          onChange={(event) =>
            setForm((state) => ({ ...state, region: event.target.value }))
          }
          className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
        >
          <option value="">Region focus</option>
          {regions.map((region) => (
            <option key={region.state} value={region.state}>
              {region.state}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {productLines.map((product) => {
            const active = form.strengths.includes(product);
            return (
              <button
                key={product}
                type="button"
                onClick={() =>
                  setForm((state) => {
                    const current = new Set(state.strengths);
                    if (current.has(product)) {
                      current.delete(product);
                    } else {
                      current.add(product);
                    }
                    return { ...state, strengths: Array.from(current) };
                  })
                }
                className={clsx(
                  "rounded-full border px-3 py-1 text-xs transition",
                  active
                    ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-100"
                    : "border-white/10 bg-white/5 text-slate-200 hover:border-emerald-200/40 hover:text-white"
                )}
              >
                {product}
              </button>
            );
          })}
        </div>
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:border-emerald-400/50 hover:bg-emerald-500/20"
        >
          <Plus className="h-4 w-4" />
          Add manager
        </button>
      </form>
    </section>
  );
};
