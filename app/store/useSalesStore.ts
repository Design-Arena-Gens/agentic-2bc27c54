'use client';

import { create } from "zustand";
import { persist } from "zustand/middleware";
import dayjs from "dayjs";
import { generateLeads } from "@/lib/leadGenerator";
import {
  Lead,
  LeadActivity,
  LeadFilter,
  LeadStatus,
  SalesManager,
  SalesObjective,
} from "@/lib/types";

type State = {
  leads: Lead[];
  managers: SalesManager[];
  objectives: SalesObjective[];
  filters: LeadFilter;
  lastSyncedAt?: string;
};

type Actions = {
  seedWorkspace: () => void;
  addLead: (lead: Lead) => void;
  bulkAddLeads: (leads: Lead[]) => void;
  updateLeadStatus: (
    id: string,
    status: LeadStatus,
    nextStep?: string,
    activity?: Pick<LeadActivity, "summary" | "detail" | "impact" | "owner">
  ) => void;
  assignLead: (id: string, managerId?: string) => void;
  addManager: (manager: SalesManager) => void;
  updateFilters: (filters: Partial<LeadFilter>) => void;
  resetFilters: () => void;
  upsertObjective: (objective: SalesObjective) => void;
  recordActivity: (
    id: string,
    activity: Pick<LeadActivity, "summary" | "detail" | "impact" | "owner">
  ) => void;
  refreshLastSynced: () => void;
};

const addHistoryEntry = (
  lead: Lead,
  activity: Pick<LeadActivity, "summary" | "detail" | "impact" | "owner">
): Lead => {
  const entry: LeadActivity = {
    id: `${lead.id}-${Date.now()}`,
    leadId: lead.id,
    occurredAt: new Date().toISOString(),
    ...activity,
  };

  return {
    ...lead,
    history: [entry, ...lead.history],
    lastEngagedAt: entry.occurredAt,
  };
};

const initialManagers: SalesManager[] = [
  {
    id: "mgr-west",
    name: "Priya Deshpande",
    regionFocus: ["Maharashtra", "Gujarat"],
    strengths: ["Azvasa Books", "FOFO"],
    activeLeads: 0,
    email: "priya.deshpande@azvasa.com",
    phone: "+91 98765 43210",
  },
  {
    id: "mgr-south",
    name: "Rahul Iyer",
    regionFocus: ["Karnataka", "Tamil Nadu", "Kerala"],
    strengths: ["FOCO", "Azvasa Books"],
    activeLeads: 0,
    email: "rahul.iyer@azvasa.com",
    phone: "+91 99887 65432",
  },
  {
    id: "mgr-north",
    name: "Ananya Singh",
    regionFocus: ["Delhi NCR", "Uttar Pradesh", "Punjab"],
    strengths: ["FOFO", "FOCO"],
    activeLeads: 0,
    email: "ananya.singh@azvasa.com",
    phone: "+91 93450 78654",
  },
];

const initialObjectives: SalesObjective[] = [
  {
    id: "obj-q1",
    name: "Azvasa Books Q1 Pipeline",
    targetValue: 15000000,
    dueDate: dayjs().add(90, "day").toISOString(),
    description: "Build net-new curriculum adoption pipeline across Tier 1 cities.",
    ownerId: "mgr-west",
    progress: 0.35,
  },
  {
    id: "obj-fofo-expansion",
    name: "FOFO metro expansion",
    targetValue: 9000000,
    dueDate: dayjs().add(45, "day").toISOString(),
    description: "Close three FOFO flagship properties across metro cities.",
    ownerId: "mgr-north",
    progress: 0.25,
  },
];

const initialState: State = {
  leads: [],
  managers: initialManagers,
  objectives: initialObjectives,
  filters: {},
  lastSyncedAt: undefined,
};

export const useSalesStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initialState,
      seedWorkspace: () => {
        if (get().leads.length > 0) return;
        const baseLeads = generateLeads(40);
        set({
          leads: baseLeads.map((lead, index) => {
            const manager = initialManagers[index % initialManagers.length];
            return {
              ...lead,
              assignedManagerId: manager.id,
            };
          }),
          managers: initialManagers.map((manager) => ({
            ...manager,
            activeLeads: baseLeads.filter(
              (lead) => lead.assignedManagerId === manager.id
            ).length,
          })),
          lastSyncedAt: new Date().toISOString(),
        });
      },
      addLead: (lead) => {
        set((state) => ({
          leads: [lead, ...state.leads],
        }));
      },
      bulkAddLeads: (newLeads) => {
        set((state) => ({
          leads: [...newLeads, ...state.leads],
          lastSyncedAt: new Date().toISOString(),
        }));
      },
      updateLeadStatus: (id, status, nextStep, activity) => {
        set((state) => {
          const updatedLeads = state.leads.map((lead) => {
            if (lead.id !== id) return lead;
            const updatedLead = {
              ...lead,
              status,
              nextStep: nextStep ?? lead.nextStep,
              priorityScore:
                status === "Closed Won"
                  ? 100
                  : status === "Closed Lost"
                  ? 0
                  : Math.min(95, lead.priorityScore + 5),
            };

            return activity
              ? addHistoryEntry(updatedLead, activity)
              : updatedLead;
          });

          return { leads: updatedLeads };
        });
      },
      assignLead: (id, managerId) => {
        set((state) => {
          const manager = state.managers.find((item) => item.id === managerId);
          const updatedLeads = state.leads.map((lead) =>
            lead.id === id
              ? addHistoryEntry(
                  { ...lead, assignedManagerId: managerId },
                  {
                    summary: managerId
                      ? `Assigned to ${manager?.name ?? "Unmapped Manager"}`
                      : "Lead returned to unassigned pool",
                    owner: "Sales Command Center",
                    impact: managerId ? "positive" : "neutral",
                    detail: managerId
                      ? `Lead now owned by ${manager?.name ?? managerId}.`
                      : "Lead available for reassignment.",
                  }
                )
              : lead
          );

          const managersWithCounts = state.managers.map((manager) => ({
            ...manager,
            activeLeads: updatedLeads.filter(
              (lead) => lead.assignedManagerId === manager.id
            ).length,
          }));

          return {
            leads: updatedLeads,
            managers: managersWithCounts,
          };
        });
      },
      addManager: (manager) => {
        set((state) => ({
          managers: [...state.managers, { ...manager, activeLeads: 0 }],
        }));
      },
      updateFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },
      resetFilters: () => set({ filters: {} }),
      upsertObjective: (objective) => {
        set((state) => {
          const exists = state.objectives.some((o) => o.id === objective.id);
          return {
            objectives: exists
              ? state.objectives.map((o) =>
                  o.id === objective.id ? objective : o
                )
              : [...state.objectives, objective],
          };
        });
      },
      recordActivity: (id, activity) => {
        set((state) => ({
          leads: state.leads.map((lead) =>
            lead.id === id ? addHistoryEntry(lead, activity) : lead
          ),
        }));
      },
      refreshLastSynced: () => set({ lastSyncedAt: new Date().toISOString() }),
    }),
    {
      name: "sales-agent-state",
      partialize: ({ leads, managers, filters, objectives, lastSyncedAt }) => ({
        leads,
        managers,
        filters,
        objectives,
        lastSyncedAt,
      }),
    }
  )
);

export const selectLeads = (state: State) => state.leads;
export const selectManagers = (state: State) => state.managers;
export const selectObjectives = (state: State) => state.objectives;
export const selectFilters = (state: State) => state.filters;
export const selectLastSynced = (state: State) => state.lastSyncedAt;
