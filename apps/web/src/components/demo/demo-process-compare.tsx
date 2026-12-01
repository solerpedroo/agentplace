"use client";

import { useState } from "react";
import { motion } from "motion/react";

type Variant = "manual" | "assisted" | "degrading";

const STEPS = {
  manual: [
    { label: "Recebimento", load: 92 },
    { label: "Conferência manual", load: 100 },
    { label: "Correção", load: 78 },
    { label: "Revisão sênior", load: 86 },
  ],
  assisted: [
    { label: "Recebimento", load: 92 },
    { label: "Pulse Discovery", load: 48 },
    { label: "Agente assistido", load: 35 },
    { label: "Revisão humana", load: 42 },
  ],
  degrading: [
    { label: "Operação estável", load: 38 },
    { label: "Acurácia cai", load: 62 },
    { label: "Monitoring alerta", load: 72 },
    { label: "Recalibragem", load: 44 },
  ],
} as const;

export function DemoProcessCompare({ variant }: { variant: Variant }) {
  const steps = STEPS[variant];
  const [focus, setFocus] = useState(0);

  return (
    <div className="mt-4 rounded-2xl border border-border bg-muted/20 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fluxo · dados sintéticos</p>
      <ol className="mt-3 grid gap-2 sm:grid-cols-4">
        {steps.map((step, index) => {
          const active = index === focus;
          return (
            <li key={step.label}>
              <button
                type="button"
                onClick={() => setFocus(index)}
                className={`w-full rounded-lg border px-2 py-2 text-left text-xs transition-colors ${active ? "border-brand bg-brand/10" : "border-border bg-card"}`}
              >
                <span className="font-medium">{step.label}</span>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className={`h-full ${variant === "degrading" && index === 1 ? "bg-destructive" : "bg-brand"}`}
                    initial={false}
                    animate={{ width: `${step.load}%` }}
                    transition={{ duration: 0.35 }}
                  />
                </div>
                <span className="mt-1 block text-[10px] text-muted-foreground">carga relativa {step.load}%</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}