"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type CyclePhase = {
  id: string;
  label: string;
  hint: string;
  href: string;
  active: boolean;
  done: boolean;
};

const NAVY = "oklch(0.32 0.06 250)";
const LIME = "oklch(0.78 0.15 130)";

export function PulseCycleDiagram({
  phases,
}: {
  phases: CyclePhase[];
}) {
  return (
    <nav
      aria-label="Ciclo Pulse: Discovery, Trial e ROI"
      className="panel-glass overflow-hidden rounded-3xl p-5 md:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p
            className="text-[10px] font-medium uppercase tracking-[0.16em]"
            style={{ color: NAVY }}
          >
            Ciclo Pulse
          </p>
          <p className="mt-1 font-display text-lg font-semibold">
            Discovery → Trial → ROI
          </p>
        </div>
        <p className="max-w-xs text-xs text-muted-foreground">
          Diagnóstico, evidência e decisão — nesta ordem.
        </p>
      </div>

      <ol className="mt-6 flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
        {phases.map((phase, i) => (
          <li
            key={phase.id}
            className="flex flex-1 items-stretch md:min-w-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex flex-1"
            >
              <Link
                href={phase.href}
                className={cn(
                  "group flex flex-1 flex-col rounded-2xl border px-4 py-4 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  phase.active
                    ? "shadow-[0_12px_32px_oklch(0.32_0.06_250/0.12)]"
                    : "hover:border-brand/40",
                )}
                style={
                  phase.active
                    ? {
                        borderColor: LIME,
                        background: "oklch(0.32 0.06 250 / 0.06)",
                      }
                    : phase.done
                      ? {
                          borderColor: "oklch(0.32 0.06 250 / 0.25)",
                          background: "oklch(0.32 0.06 250 / 0.03)",
                        }
                      : undefined
                }
              >
                <span className="flex items-center gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
                    style={{
                      background: phase.active || phase.done ? NAVY : "var(--muted-foreground)",
                    }}
                    aria-hidden
                  >
                    {i + 1}
                  </span>
                  <span className="font-display text-base font-semibold">
                    {phase.label}
                  </span>
                </span>
                <span className="mt-2 flex-1 text-sm text-muted-foreground">
                  {phase.hint}
                </span>
                <span
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium opacity-80 transition group-hover:opacity-100"
                  style={{ color: phase.active ? NAVY : "var(--brand)" }}
                >
                  Abrir
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </motion.div>

            {i < phases.length - 1 && (
              <div
                className="mx-1 hidden w-6 shrink-0 items-center justify-center md:flex"
                aria-hidden
              >
                <span
                  className="h-0.5 w-full rounded-full"
                  style={{
                    background: phases[i].done
                      ? LIME
                      : "oklch(0.85 0.02 210)",
                  }}
                />
              </div>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
