import Link from "next/link";
import { ArrowRight, ClipboardList, FlaskConical, FileBarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand/brand-logo";
import { LandingHeroViz } from "@/components/charts/landing-hero-viz";

const steps = [
  { title: "Defina a tarefa", icon: ClipboardList, body: "Escolha um agente e informe como a rotina funciona hoje. Registre os erros que o teste precisa evitar." },
  { title: "Teste e revise", icon: FlaskConical, body: "Acompanhe a execução em uma amostra. Compare as respostas do agente com o resultado esperado." },
  { title: "Veja se vale contratar", icon: FileBarChart2, body: "Compare o custo, veja os erros críticos e use a recomendação do Pulse para decidir o próximo passo." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <BrandLogo variant="full" href="/" priority imgClassName="h-7 w-auto sm:h-8" />
          <nav aria-label="Navegação principal" className="flex shrink-0 items-center gap-2">
            <Link href="#como-funciona" className="hidden rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">Como funciona</Link>
            <Button variant="outline" size="sm" asChild><Link href="/app">Abrir painel</Link></Button>
          </nav>
        </div>
      </header>

      <main>
        <section aria-labelledby="hero-title" className="bg-atmosphere">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-9 sm:px-8 sm:py-14 lg:grid-cols-[1.04fr_1fr] lg:gap-14 lg:py-18">
            <div>
              <h1 id="hero-title" className="font-display max-w-2xl text-4xl font-semibold leading-[1.04] tracking-tight sm:text-5xl xl:text-6xl">
                Saiba se um agente de IA vale a contratação
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Encontre agentes de diferentes fornecedores. O Pulse, produto do AgentPlace, compara as respostas e o custo do agente com a sua rotina antes de você decidir.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="lg" variant="brand" asChild>
                  <Link href="/demo">Ver demonstração <ArrowRight className="size-4" aria-hidden="true" /></Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-card" asChild>
                  <Link href="/app/marketplace">Explorar catálogo</Link>
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">A demonstração usa um teste já concluído com dados fictícios.</p>
            </div>
            <LandingHeroViz />
          </div>
        </section>

        <section id="como-funciona" aria-labelledby="pulse-steps-heading" className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
          <h2 id="pulse-steps-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">Como o Pulse orienta a decisão</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map(({ title, body, icon: Icon }, index) => (
              <li key={title} className="rounded-2xl border border-border bg-card p-5">
                <Icon className="size-5 text-brand" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">{index + 1}. {title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
          <Link href="/methodology" className="mt-5 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-brand hover:underline">Ver como os resultados são calculados <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </section>
      </main>
    </div>
  );
}
