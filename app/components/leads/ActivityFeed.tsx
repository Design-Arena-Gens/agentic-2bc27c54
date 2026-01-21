'use client';

import { useMemo } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { MessageCircle, ArrowUpRight } from "lucide-react";
import { useSalesStore, selectLeads } from "@/store/useSalesStore";

dayjs.extend(relativeTime);

export const ActivityFeed = () => {
  const leads = useSalesStore(selectLeads);

  const timeline = useMemo(() => {
    return leads
      .flatMap((lead) =>
        lead.history.map((item) => ({
          ...item,
          lead,
        }))
      )
      .sort(
        (a, b) =>
          new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
      )
      .slice(0, 12);
  }, [leads]);

  return (
    <section className="rounded-3xl border border-white/5 bg-slate-900/80 p-6 text-slate-100 shadow-xl shadow-black/40">
      <header className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Engagement Radar</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.3em] text-slate-400">
            Latest account signals
          </p>
        </div>
        <MessageCircle className="h-5 w-5 text-sky-300" />
      </header>
      <div className="mt-4 space-y-3">
        {timeline.map((entry) => (
          <article
            key={entry.id}
            className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-400">
              <span>{entry.owner}</span>
              <span>{dayjs(entry.occurredAt).fromNow()}</span>
            </div>
            <div className="text-sm font-semibold text-white">
              {entry.summary}
            </div>
            <p className="text-xs text-slate-300">
              {entry.detail ?? `${entry.lead.schoolName} · ${entry.lead.location.city}`}
            </p>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span>{entry.lead.schoolName}</span>
              <a
                href={`mailto:${entry.lead.contact.email}`}
                className="inline-flex items-center gap-1 text-sky-200 transition hover:text-white"
              >
                Reach out <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
