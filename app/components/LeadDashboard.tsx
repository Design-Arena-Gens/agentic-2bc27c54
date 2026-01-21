'use client';

import { useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { LeadSourcingCenter } from "./sourcing/LeadSourcingCenter";
import { SummaryMetrics } from "./overview/SummaryMetrics";
import { PipelineHealth } from "./overview/PipelineHealth";
import { ProductivityBoard } from "./overview/ProductivityBoard";
import { LeadManagementHub } from "./leads/LeadManagementHub";
import { ActivityFeed } from "./leads/ActivityFeed";
import { ManagerRoster } from "./managers/ManagerRoster";
import { IntegrationSuite } from "./systems/IntegrationSuite";
import { useSalesStore, selectLastSynced } from "@/store/useSalesStore";

export const LeadDashboard = () => {
  const seedWorkspace = useSalesStore((state) => state.seedWorkspace);
  const refreshLastSynced = useSalesStore((state) => state.refreshLastSynced);
  const lastSynced = useSalesStore(selectLastSynced);

  useEffect(() => {
    seedWorkspace();
  }, [seedWorkspace]);

  return (
    <div className="flex min-h-screen flex-col gap-6 bg-slate-950 pb-16">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-sky-300/90">
              Azvasa Education · National Sales Command Center
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white md:text-3xl">
              School Growth Intelligence Agent
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Real-time lead sourcing, orchestration, and tracking for Azvasa
              Books, FOFO, and FOCO plays across PAN India.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshLastSynced}
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-white"
          >
            <RefreshCcw className="h-4 w-4 transition group-hover:rotate-180" />
            Sync Signal
            {lastSynced && (
              <span className="text-xs text-slate-400">
                {new Date(lastSynced).toLocaleTimeString()}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-6">
        <SummaryMetrics />
        <LeadSourcingCenter />
        <div className="grid gap-6 lg:grid-cols-[3fr,2fr]">
          <LeadManagementHub />
          <div className="flex flex-col gap-6">
            <PipelineHealth />
            <ProductivityBoard />
            <ActivityFeed />
            <ManagerRoster />
          </div>
        </div>
        <IntegrationSuite />
      </main>
    </div>
  );
};
