'use client';

import { FormEvent, useMemo, useState } from "react";
import { Brain, DownloadCloud, Loader2 } from "lucide-react";
import clsx from "clsx";
import {
  generateLead,
  leadStatuses,
  productLines,
  regions,
  stateCatalog,
} from "@/lib/leadGenerator";
import { LeadStatus, ProductLine } from "@/lib/types";
import { useSalesStore } from "@/store/useSalesStore";

type GenerationOptions = {
  count: number;
  focusProducts: string[];
  preferredStates: string[];
  stage: string;
};

const defaultOptions: GenerationOptions = {
  count: 10,
  focusProducts: productLines,
  preferredStates: [],
  stage: "New",
};

export const LeadSourcingCenter = () => {
  const [options, setOptions] = useState<GenerationOptions>(defaultOptions);
  const [isGenerating, setIsGenerating] = useState(false);
  const bulkAddLeads = useSalesStore((state) => state.bulkAddLeads);

  const productPressure = useMemo(
    () =>
      productLines.map((product) => ({
        product,
        active: options.focusProducts.includes(product),
      })),
    [options.focusProducts]
  );

  const randomFrom = <T,>(items: T[]) =>
    items[Math.floor(Math.random() * items.length)];

  const handleGenerate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsGenerating(true);
    const leads = Array.from({ length: options.count }, () => {
      const override: Parameters<typeof generateLead>[0] = {
        status: options.stage as LeadStatus,
      };

      if (options.focusProducts.length > 0) {
        const selection = options.focusProducts.filter(
          () => Math.random() > 0.35
        );
        override.productFit =
          (selection.length > 0 ? selection : options.focusProducts.slice(0, 2)) as ProductLine[];
      }

      if (options.preferredStates.length > 0) {
        const stateName = randomFrom(options.preferredStates);
        const regionMeta = stateCatalog.find(
          (region) => region.state === stateName
        );
        if (regionMeta) {
          override.location = {
            state: regionMeta.state,
            zone: regionMeta.zone,
            city: randomFrom(regionMeta.cities),
          };
        }
      }

      return generateLead(override);
    });

    bulkAddLeads(leads);
    setTimeout(() => setIsGenerating(false), 400);
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 text-slate-100 shadow-2xl shadow-black/40">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.4em] text-sky-300">
            <Brain className="h-4 w-4" />
            Intelligent lead sourcing
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            Autonomous Discovery Engine
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Deploy focused lead sweeps by state, product, and pipeline priority.
            The agent enriches profiles with contact intelligence and revenue
            potential benchmarks before hand-off.
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/10 px-4 py-3 text-xs text-slate-200">
          <p>Recommended batch size · <span className="font-semibold text-white">10</span></p>
          <p className="mt-1 text-slate-400">Adaptive heuristics tuned for education vertical</p>
        </div>
      </header>

      <form
        onSubmit={handleGenerate}
        className="mt-6 grid gap-6 lg:grid-cols-[2fr,3fr]"
      >
        <div className="space-y-4">
          <label className="block text-xs uppercase tracking-[0.3em] text-slate-400">
            Batch size
            <input
              type="number"
              min={1}
              max={50}
              value={options.count}
              onChange={(event) =>
                setOptions((state) => ({
                  ...state,
                  count: Number(event.target.value),
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
          </label>

          <label className="block text-xs uppercase tracking-[0.3em] text-slate-400">
            Stage handoff
            <select
              value={options.stage}
              onChange={(event) =>
                setOptions((state) => ({
                  ...state,
                  stage: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {leadStatuses.slice(0, 6).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Product priorities
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {productPressure.map(({ product, active }) => (
                <button
                  key={product}
                  type="button"
                  onClick={() => {
                    setOptions((state) => {
                      const current = new Set(state.focusProducts);
                      if (current.has(product)) {
                        current.delete(product);
                      } else {
                        current.add(product);
                      }
                      return { ...state, focusProducts: Array.from(current) };
                    });
                  }}
                  className={clsx(
                    "rounded-full border px-4 py-2 text-xs font-medium transition",
                    active
                      ? "border-emerald-400/70 bg-emerald-400/10 text-emerald-100"
                      : "border-white/10 bg-white/5 text-slate-200 hover:border-emerald-200/40 hover:text-white"
                  )}
                >
                  {product}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Regional acceleration
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {regions.map((region) => {
                const active = options.preferredStates.includes(region.state);
                return (
                  <button
                    key={region.state}
                    type="button"
                    onClick={() =>
                      setOptions((state) => {
                        const current = new Set(state.preferredStates);
                        if (current.has(region.state)) {
                          current.delete(region.state);
                        } else {
                          current.add(region.state);
                        }
                        return { ...state, preferredStates: Array.from(current) };
                      })
                    }
                    className={clsx(
                      "flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition",
                      active
                        ? "border-sky-400/60 bg-sky-400/10 text-sky-100"
                        : "border-white/10 bg-white/5 text-slate-200 hover:border-sky-200/40 hover:text-white"
                    )}
                  >
                    <span>{region.state}</span>
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      {region.zone}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-300">
              Agent output
            </p>
            <ul className="mt-2 space-y-2 text-sm text-slate-200">
              <li>• School intelligence enriched with decision maker data</li>
              <li>• Fit scoring for Azvasa Books, FOFO, FOCO product lines</li>
              <li>• Revenue potential calibrated to student strength & board</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="flex w-full items-center justify-center gap-2 rounded-3xl border border-emerald-400/70 bg-emerald-500/20 px-5 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:cursor-wait disabled:opacity-70"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating lead intelligence...
              </>
            ) : (
              <>
                <DownloadCloud className="h-4 w-4" />
                Source {options.count} prioritized schools
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};
