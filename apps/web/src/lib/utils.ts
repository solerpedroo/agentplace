import type { ReportDecision, TrialStatus } from "@/lib/types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatMinutes(minutes: number) {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h}h ${m}min` : `${h}h`;
}


export const trialStatusLabel: Record<TrialStatus, string> = {
  queued: "Na fila",
  running: "Em execução",
  needs_review: "Aguardando revisão",
  completed: "Concluído",
  failed: "Falha na execução",
};

export const reportDecisionLabel: Record<ReportDecision, string> = {
  hire: "Solicitar contratação",
  adjust: "Ajustar e testar novamente",
  keep: "Manter a rotina atual",
};
