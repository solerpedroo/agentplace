import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand/brand-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Metodologia · AgentPlace",
  description:
    "Como o AgentPlace Pulse mede acurácia, economia e payback — e por que a IA não inventa métricas.",
};

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-atmosphere">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
        <BrandLogo variant="full" priority width={148} height={29} />
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">Voltar</Link>
        </Button>
      </header>

      <div className="mx-auto max-w-3xl space-y-8 px-6 pb-16 pt-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
            Transparência
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
            Como o AgentPlace Pulse funciona
          </h1>
          <p className="mt-3 text-muted-foreground">
            Marketplace para encontrar agentes. Pulse para diagnosticar a tarefa,
            testar com evidência e acompanhar o resultado — com métricas
            calculadas, não inventadas pela IA.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>O que você está vendo neste MVP</CardTitle>
            <CardDescription>
              Simulação controlada para pitch e validação do ciclo Pulse
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Catálogo com 3 agentes <strong>fixture</strong> (não são
              fornecedores onboarding reais). Amostra sintética de 12 documentos
              com gabarito.
            </p>
            <p>
              Predições do trial são <strong>regras determinísticas</strong> por
              agente — para contrastar qualidade e preço no relatório.
            </p>
            <p>
              Estado do Pulse persiste em <code>localStorage</code>. Não há auth
              nem billing neste MVP.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Regra de ouro</CardTitle>
            <CardDescription>
              Acurácia, economia e payback são calculados · a IA só explica
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Acurácia, erros críticos, custo baseline vs agente, economia e
              payback saem de funções em <code>lib/metrics.ts</code>.
            </p>
            <p>
              Groq (opcional, <code>GROQ_API_KEY</code>) só redige a narrativa do
              relatório a partir desses números. Sem chave, usa template local.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>LGPD / dados</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Nenhum documento real de cliente. Sem PII. Dados sintéticos para
            demonstrar Discovery → Trial → relatório Pulse.
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button variant="brand" asChild>
            <Link href="/demo">Ver demo</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/app/pulse/discovery">Começar Discovery</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
