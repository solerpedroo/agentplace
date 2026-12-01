"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ClipboardList, FlaskConical, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand/brand-logo";

const BEATS = [
  {
    id: "discovery",
    icon: ClipboardList,
    label: "Diagnóstico",
    title: "Descubra onde a equipe perde tempo",
    body: "Mapeie a rotina, informe volume, esforço e riscos e aprove uma oportunidade antes de buscar um agente compatível.",
    accent: "var(--ap-cobalt)",
  },
  {
    id: "trial",
    icon: FlaskConical,
    label: "Teste",
    title: "Teste com critérios acordados",
    body: "Compare as respostas com a referência, revise os casos e identifique os erros que mudam a decisão.",
    accent: "var(--ap-navy)",
  },
  {
    id: "roi",
    icon: LineChart,
    label: "Relatório",
    title: "Ver relatório e decidir",
    body: "Veja a qualidade, os custos e a economia potencial para decidir se vale contratar, ajustar ou manter o processo atual.",
    accent: "var(--ap-cobalt)",
  },
] as const;

const exampleReport = "/app/pulse/reports/demo";

export default function DemoPage() {
  const [beat, setBeat] = useState(0);
  const reduceMotion = useReducedMotion();
  const current = BEATS[beat];
  const Icon = current.icon;
  const isLast = beat === BEATS.length - 1;

  return (
    <div className="relative flex min-h-screen flex-col bg-atmosphere">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 pt-8">
        <BrandLogo variant="full" href="/" imgClassName="h-8 w-auto" priority />
        <p className="text-xs text-muted-foreground">Demo · ~2 min</p>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-12">
        <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Conheça o ciclo do Pulse
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Do gargalo operacional à decisão de investimento, com um diagnóstico,
          um teste supervisionado e um relatório.
        </p>

        <ol aria-label="Etapas da demonstração" className="mt-8 grid grid-cols-3 gap-2">
          {BEATS.map(({ label }, i) => (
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
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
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
                <h2 className="font-display text-2xl font-semibold">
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
          {isLast ? (
            <Button size="lg" asChild>
              <Link href={exampleReport}>Abrir relatório de exemplo <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </Button>
          ) : (
            <>
              <Button size="lg" onClick={() => setBeat(beat + 1)}>
                {beat === 0 ? "Conhecer o teste" : "Conhecer o relatório"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="ghost" asChild><Link href={exampleReport}>Ir direto ao exemplo</Link></Button>
            </>
          )}
        </div>

        <p className="mt-5 text-sm text-muted-foreground">
          Os relatórios de exemplo usam dados sintéticos e ficam separados da sua sessão.{" "}
          <Link className="font-medium text-brand underline underline-offset-4" href="/demo/story">
            Jornada completa Contabilis Prime
          </Link>
        </p>
        {isLast && (
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-brand">
            <Link className="underline underline-offset-4" href="/app/pulse/reports/demo-ajustar">Exemplo com ajustes necessários</Link>
            <Link className="underline underline-offset-4" href="/app/pulse/reports/demo-manter">Exemplo de processo preservado</Link>
          </div>
        )}
      </main>
    </div>
  );
}
