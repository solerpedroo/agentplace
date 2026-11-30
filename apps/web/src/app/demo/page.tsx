"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Store, FlaskConical, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand/brand-logo";
import { usePulseStore } from "@/lib/store/pulse-store";

const BEATS = [
  {
    id: "marketplace",
    icon: Store,
    eyebrow: "01 · Catálogo",
    title: "Encontre o agente certo",
    body: "Compare o preço, a tarefa que cada agente executa e as situações em que ele precisa de revisão humana.",
    accent: "var(--ap-cobalt)",
  },
  {
    id: "trial",
    icon: FlaskConical,
    eyebrow: "02 · Teste supervisionado",
    title: "Testar agente na sua rotina",
    body: "O Pulse testa o agente em uma amostra controlada. Revise os casos e veja quais respostas acertaram e quais erros exigem atenção.",
    accent: "var(--ap-navy)",
  },
  {
    id: "roi",
    icon: LineChart,
    eyebrow: "03 · Relatório",
    title: "Ver relatório e decidir",
    body: "Compare o custo e a economia estimada. Use a recomendação para decidir se vale solicitar a contratação ou ajustar o teste.",
    accent: "var(--ap-cobalt)",
  },
] as const;

function DemoGuided() {
  const search = useSearchParams();
  const router = useRouter();
  const [beat, setBeat] = useState(0);
  const current = BEATS[beat];
  const Icon = current.icon;
  const isLast = beat === BEATS.length - 1;

  function openExample() {
    const { discovery, report, seedDemo } = usePulseStore.getState();
    if (report?.id !== "rep_demo") {
      if (discovery && !window.confirm("Abrir o exemplo substituirá os dados da sessão atual neste navegador. Continuar?")) return;
      seedDemo();
    }
    const target = search.get("to");
    router.push(target && /^\/app(?:\/|$)/.test(target) && !target.includes("\\")
      ? target
      : "/app/pulse/reports/rep_demo");
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-atmosphere">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 pt-8">
        <BrandLogo variant="full" href="/" imgClassName="h-8 w-auto" priority />
        <p className="text-xs text-muted-foreground">Demo · ~2 min</p>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-12">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
          Your AI Agents, All in One Place.
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Entenda a plataforma em três passos
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Encontre, teste e contrate agentes de IA. Com o Pulse, compare o
          desempenho com sua rotina e acompanhe o resultado depois da compra.
        </p>

        <ol aria-label="Etapas da demonstração" className="mt-8 grid grid-cols-3 gap-2">
          {["Catálogo", "Teste", "Relatório"].map((label, i) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => setBeat(i)}
                aria-current={i === beat ? "step" : undefined}
                className={`min-h-11 w-full rounded-lg border px-2 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring ${
                  i === beat ? "border-brand bg-brand/10 font-semibold text-brand" : "bg-card text-muted-foreground"
                }`}
              >
                {i + 1}. {label}
              </button>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="panel-glass mt-6 rounded-3xl p-6 md:p-8"
          >
            <div className="flex items-start gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
                style={{ background: current.accent }}
                aria-hidden
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.14em]"
                  style={{ color: current.accent }}
                >
                  {current.eyebrow}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  {current.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                  {current.body}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap gap-3">
          {beat > 0 && (
            <Button size="lg" variant="outline" onClick={() => setBeat(beat - 1)}>Voltar</Button>
          )}
          <Button size="lg" onClick={isLast ? openExample : () => setBeat(beat + 1)}>
            {isLast ? "Abrir relatório de exemplo" : `Continuar para ${beat === 0 ? "o teste" : "o relatório"}`}
            <ArrowRight className="h-4 w-4" />
          </Button>
          {!isLast && (
            <Button size="lg" variant="ghost" onClick={openExample}>Ir direto ao exemplo</Button>
          )}
          {isLast && (
            <Button size="lg" variant="ghost" asChild><Link href="/app">Ir para o painel</Link></Button>
          )}
        </div>

        <p className="mt-5 text-sm text-muted-foreground">
          O exemplo usa dados fictícios e mostra um teste já concluído.
        </p>
      </main>
    </div>
  );
}

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-atmosphere">
          <p className="text-muted-foreground">Carregando demo…</p>
        </div>
      }
    >
      <DemoGuided />
    </Suspense>
  );
}
