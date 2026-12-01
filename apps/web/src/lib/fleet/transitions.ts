import type { FleetStatus } from "@/lib/types";

const allowed: Record<FleetStatus, FleetStatus[]> = {
  evaluating: ["hire_requested", "cancelled"],
  hire_requested: ["active_demo", "cancelled", "paused"],
  active_demo: ["paused", "cancelled"],
  paused: ["active_demo", "cancelled"],
  cancelled: [],
};

export function canTransitionFleet(from: FleetStatus, to: FleetStatus) {
  return from === to || allowed[from].includes(to);
}