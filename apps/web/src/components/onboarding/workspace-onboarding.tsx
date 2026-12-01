"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "agentplace-workspace-onboarding-v1";

const STEPS = [
  { title: "Diagnóstico primeiro", body: "O Pulse mapeia rotinas e prioriza onde automatizar antes de escolher um agente.", href: "/app/pulse/discovery", cta: "Ir ao Discovery" },
  { title: "Painel integrado", body: "A visão geral consolida investimento, frota, alertas e próxima ação da sua sessão.", href: "/app", cta: "Ver painel" },
  { title: "Demonstração isolada", body: "Use a jornada Contabilis Prime para a banca — não mistura com seu diagnóstico real.", href: "/demo/story", cta: "Abrir demo" },
] as const;

export function WorkspaceOnboarding() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY) === "done") return;
    setVisible(true);
  }, []);

  if (!visible) return null;

  const current = STEPS[step];

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "done");
    setVisible(false);
  }

  function restart() {
    localStorage.removeItem(STORAGE_KEY);
    setStep(0);
    setVisible(true);
  }

  return (
    <aside aria-labelledby="onboarding-title" className="rounded-2xl border border-brand/30 bg-brand/5 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand">Onboarding · passo {step + 1}/{STEPS.length}</p>
          <h2 id="onboarding-title" className="mt-1 font-display text-lg font-semibold">{current.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{current.body}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={dismiss} aria-label="Dispensar onboarding"><X className="size-4" /></Button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {step < STEPS.length - 1 ? (
          <Button size="sm" onClick={() => setStep(step + 1)}>Continuar</Button>
        ) : (
          <Button size="sm" onClick={dismiss}>Começar a trabalhar</Button>
        )}
        <Button size="sm" variant="outline" asChild><Link href={current.href}>{current.cta}</Link></Button>
        <Button type="button" size="sm" variant="ghost" onClick={restart} className="ml-auto text-xs">Reiniciar tour</Button>
      </div>
    </aside>
  );
}

export function resetWorkspaceOnboardingForTests() {
  localStorage.removeItem(STORAGE_KEY);
}