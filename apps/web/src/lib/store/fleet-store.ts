"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getAgent } from "@/lib/fixtures/agents";
import { canTransitionFleet } from "@/lib/fleet/transitions";
import type { FleetAgentRecord, FleetStatus } from "@/lib/types";

const STORAGE_KEY = "agentplace-fleet-v1";

type FleetState = {
  agents: FleetAgentRecord[];
  upsertFromHire: (input: {
    agentId: string;
    reportId: string;
    discoveryId?: string;
    routineLabel: string;
    contactNote: string;
  }) => FleetAgentRecord | null;
  transition: (id: string, status: FleetStatus, detail: string) => FleetAgentRecord | null;
};

function uid() {
  const values = crypto.getRandomValues(new Uint32Array(3));
  return `fleet_${Array.from(values, (v) => v.toString(16).padStart(8, "0")).join("")}`;
}

export const useFleetStore = create<FleetState>()(
  persist(
    (set, get) => ({
      agents: [],
      upsertFromHire: (input) => {
        const agent = getAgent(input.agentId);
        if (!agent || !input.contactNote.trim()) return null;
        const existing = get().agents.find((entry) => entry.reportId === input.reportId);
        if (existing) return existing;
        const at = new Date().toISOString();
        const record: FleetAgentRecord = {
          id: uid(),
          agentId: input.agentId,
          status: "hire_requested",
          routineLabel: input.routineLabel,
          createdAt: at,
          updatedAt: at,
          reportId: input.reportId,
          discoveryId: input.discoveryId,
          monthlyEstimate: agent.monthlyEstimate,
          contactNote: input.contactNote.trim().slice(0, 400),
          events: [{ at, status: "hire_requested", detail: "Solicitação demonstrativa registrada após relatório Pulse." }],
        };
        set({ agents: [record, ...get().agents] });
        return record;
      },
      transition: (id, status, detail) => {
        const current = get().agents.find((entry) => entry.id === id);
        if (!current || !canTransitionFleet(current.status, status)) return null;
        const at = new Date().toISOString();
        const next: FleetAgentRecord = {
          ...current,
          status,
          updatedAt: at,
          events: [...current.events, { at, status, detail: detail.trim().slice(0, 240) }],
        };
        set({ agents: get().agents.map((entry) => (entry.id === id ? next : entry)) });
        return next;
      },
    }),
    { name: STORAGE_KEY, partialize: ({ agents }) => ({ agents }) },
  ),
);