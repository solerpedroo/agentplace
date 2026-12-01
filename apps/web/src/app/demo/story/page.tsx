"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DemoProcessCompare } from "@/components/demo/demo-process-compare";
import { STORY_CHAPTERS, type StoryChapter } from "@/lib/demo/story-chapters";
import {
  QUICK_PATH,
  readStoryProgress,
  storyChapterIndex,
  writeStoryProgress,
  type StoryMode,
  type StoryProgress,
} from "@/lib/demo/story-progress";

export default function DemoStoryPage() {
  const [progress, setProgress] = useState<StoryProgress>({ mode: "explore", step: 0 });
  const [hydrated, setHydrated] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const saved = readStoryProgress();
    if (saved) setProgress(saved);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStoryProgress(progress);
  }, [progress, hydrated]);

  const reset = useCallback(() => {
    writeStoryProgress(null);
    setProgress({ mode: "explore", step: 0 });
  }, []);

  const activeIndex = storyChapterIndex(progress);
  const current: StoryChapter = STORY_CHAPTERS[activeIndex];
  const Icon = current.icon;
  const maxStep = progress.mode === "quick" ? QUICK_PATH.length - 1 : STORY_CHAPTERS.length - 1;
  const isLast = progress.step >= maxStep;

  function setMode(mode: StoryMode) {
    setProgress({ mode, step: 0 });
  }

  function goNext() {
    setProgress((prev) => ({ ...prev, step: Math.min(prev.step + 1, maxStep) }));
  }

  function goPrev() {
    setProgress((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
  }

  function jumpToChapter(index: number) {
    setProgress({ mode: "explore", step: index });
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-atmosphere">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-6 pt-8">
        <BrandLogo variant="full" href="/" imgClassName="h-8 w-auto" priority />
        <div className="flex items-center gap-2">
          <Badge variant="outline">Demo · Contabilis Prime</Badge>
          <Button type="button" variant="ghost" size="sm" onClick={reset}><RotateCcw className="size-4" aria-hidden /> Reiniciar</Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-6 py-10">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">Jornada de demonstração</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Como a operação evolui com o AgentPlace
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Sete momentos conectados aos motores reais do produto. Relatórios e monitoring marcados como sintéticos não alteram sua sessão de trabalho.
        </p>

        <motion.div layout className="mt-6 flex flex-wrap gap-2">
          <Button size="sm" variant={progress.mode === "explore" ? "secondary" : "outline"} onClick={() => setMode("explore")}>Exploratória completa</Button>
          <Button size="sm" variant={progress.mode === "quick" ? "secondary" : "outline"} onClick={() => setMode("quick")}>Rápida para banca (~3 min)</Button>
          <Button size="sm" variant="outline" asChild><Link href="/app">Área de trabalho</Link></Button>
        </motion.div>

        <ol aria-label="Momentos da demonstração" className="mt-8 grid gap-2 sm:grid-cols-7">
          {STORY_CHAPTERS.map((beat, i) => {
            const active = activeIndex === i;
            return (
              <li key={beat.id}>
                <button
                  type="button"
                  onClick={() => jumpToChapter(i)}
                  aria-current={active ? "step" : undefined}
                  className={`min-h-14 w-full rounded-lg border px-2 py-2 text-left text-xs focus-visible:outline-2 focus-visible:outline-ring ${active ? "border-brand bg-brand/10 font-semibold text-brand" : "bg-card text-muted-foreground"}`}
                >
                  <span className="block font-mono text-[10px]">{beat.moment}</span>
                  {beat.title.split(" ").slice(0, 2).join(" ")}
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.article
            key={`${progress.mode}-${activeIndex}`}
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: reduceMotion ? 0 : 0.28 }}
            className="panel-glass mt-6 rounded-3xl p-6 md:p-8"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-brand-foreground" aria-hidden>
                <Icon className="size-6" />
              </div>
              <div className="min-w-0 space-y-2">
                <p className="text-sm text-muted-foreground">{current.subtitle}</p>
                <h2 className="font-display text-2xl font-semibold">{current.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{current.narrative}</p>
                {current.synthetic && <Badge variant="secondary">Cenário sintético identificado</Badge>}
                {(current.id === "before" || current.id === "gaps" || current.id === "trial" || current.id === "monitor") && (
                  <DemoProcessCompare
                    variant={
                      current.id === "before" || current.id === "gaps"
                        ? "manual"
                        : current.id === "monitor"
                          ? "degrading"
                          : "assisted"
                    }
                  />
                )}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap gap-3">
          {progress.step > 0 && (
            <Button size="lg" variant="outline" onClick={goPrev}>Momento anterior</Button>
          )}
          <Button size="lg" asChild>
            <Link href={current.href}>{current.cta}<ArrowRight className="size-4" /></Link>
          </Button>
          {!isLast ? (
            <Button size="lg" variant="secondary" onClick={goNext}>Próximo momento</Button>
          ) : (
            <Button size="lg" variant="outline" asChild><Link href="/app">Encerrar na área de trabalho</Link></Button>
          )}
        </div>
      </main>
    </div>
  );
}