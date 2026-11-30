"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { X, ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePulseStore } from "@/lib/store/pulse-store";

const STORAGE_KEY = "agentplace-demo-coach-v1";

type CoachStep = {
  id: "workspace" | "trial" | "report";
  match: (pathname: string) => boolean;
  title: string;
  what: string;
  where: string;
  nextLabel: string;
  nextHref: string;
};

const STEPS: CoachStep[] = [
  {
    id: "workspace",
    match: (p) => p === "/app" || p === "/app/",
    title: "Workspace",
    what: "Visão geral do ciclo Pulse: marketplace, trial e ROI num só lugar.",
    where: "Você está no hub operacional — início da jornada demo.",
    nextLabel: "Ver relatório",
    nextHref: "/app/pulse/reports/rep_demo",
  },
  {
    id: "trial",
    match: (p) => p.startsWith("/app/pulse/trials/"),
    title: "Trial",
    what: "Aqui o agente roda na sua amostra e um humano revisa os casos.",
    where: "Ciclo Pulse · etapa Trial (evidência antes da compra).",
    nextLabel: "Ver relatório",
    nextHref: "/app/pulse/reports/rep_demo",
  },
  {
    id: "report",
    match: (p) => p.startsWith("/app/pulse/reports/"),
    title: "Relatório ROI",
    what: "Comparação auditável: acurácia, custo, economia e recomendação.",
    where: "Ciclo Pulse · etapa ROI — decisão com evidência.",
    nextLabel: "Solicitar contratação",
    nextHref: "/app/pulse/hire",
  },
];

function readDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { dismissed?: boolean };
    return Boolean(parsed.dismissed);
  } catch {
    return false;
  }
}

function writeDismissed() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ dismissed: true }));
}

export function DemoCoach() {
  const pathname = usePathname();
  const demoMode = usePulseStore((s) => s.demoMode);
  const report = usePulseStore((s) => s.report);
  const trial = usePulseStore((s) => s.trial);
  const [dismissed, setDismissed] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDismissed(readDismissed());
    setReady(true);
  }, []);

  const step = useMemo(() => {
    return STEPS.find((s) => s.match(pathname)) ?? null;
  }, [pathname]);

  const resolvedHref = useMemo(() => {
    if (!step) return "#";
    if (step.id === "workspace" || step.id === "trial") {
      if (report) return `/app/pulse/reports/${report.id}`;
      if (trial) return `/app/pulse/trials/${trial.id}`;
    }
    if (step.id === "report" && report?.recommendation !== "hire") return "/app/pulse/discovery";
    return step.nextHref;
  }, [step, report, trial]);

  const dismiss = useCallback(() => {
    writeDismissed();
    setDismissed(true);
  }, []);

  if (!ready || !demoMode || dismissed || !step) return null;

  return (
    <AnimatePresence>
      <motion.aside
        key={step.id}
        role="complementary"
        aria-label="Guia da demo AgentPlace"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-lg md:left-auto md:right-6 md:mx-0"
      >
        <div
          className="rounded-2xl border p-4 shadow-[0_18px_48px_oklch(0.28_0.05_250/0.22)] backdrop-blur-xl"
          style={{
            background: "oklch(0.28 0.055 250 / 0.94)",
            borderColor: "oklch(0.82 0.14 130 / 0.35)",
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                className="text-[10px] font-medium uppercase tracking-[0.16em]"
                style={{ color: "oklch(0.88 0.14 130)" }}
              >
                Demo · {step.title}
              </p>
              <p className="mt-1 font-display text-base font-semibold text-white">
                O que é isto?
              </p>
              <p className="mt-1 text-sm leading-relaxed text-white/80">
                {step.what}
              </p>
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.82_0.14_130)]"
              aria-label="Fechar guia da demo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm text-white/75">
            <MapPin
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: "oklch(0.88 0.14 130)" }}
              aria-hidden
            />
            <span>{step.where}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="bg-brand text-brand-foreground hover:opacity-95">
              <Link href={resolvedHref}>
                {step.id === "report" && report?.recommendation !== "hire" ? "Ajustar teste" : step.nextLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-white/70 hover:bg-white/10 hover:text-white"
              onClick={dismiss}
            >
              Dispensar guia
            </Button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
