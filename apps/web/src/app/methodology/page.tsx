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
    "Como o AgentPlace Pulse diagnostica processos, avalia uma amostra sintética e estima retorno.",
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
            O Pulse parte da operação atual. A equipe identifica gargalos, aprova
            o diagnóstico e combina os critérios de um teste supervisionado.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Como o teste funciona</CardTitle>
            <CardDescription>
              Triagem local de texto sintético
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              O catálogo tem três perfis ilustrativos. O executor local recebe
              apenas o texto da amostra. Uma etapa separada compara cada resposta
              com o gabarito e registra as divergências para revisão humana.
            </p>
            <p>
              As medidas descrevem a classificação feita pelo executor local.
              Desempenho de fornecedores, leitura de arquivos e integrações
              exigem testes próprios.
            </p>
            <p>
              Os três exemplos de decisão usam dados sintéticos e podem ser
              abertos sem substituir o diagnóstico ou os testes em andamento.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Como interpretar o retorno</CardTitle>
            <CardDescription>
              O relatório separa capacidade, projeção e resultado realizado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Capacidade liberada é a diferença estimada de horas entre o trabalho
              atual e a revisão prevista. A projeção financeira usa a parcela que
              a equipe consegue converter em economia e desconta os custos recorrentes.
            </p>
            <p>
              O ROI usa um horizonte de 12 meses e inclui o investimento inicial.
              O payback aparece quando há investimento inicial e projeção mensal
              positiva. A economia realizada exige acompanhamento após implantação.
              Um investimento que não se paga no horizonte anual exige ajuste
              antes de recomendar contratação.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dados e privacidade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Use descrições gerais e valores agregados. O diagnóstico, os testes e
              as intenções de contratação são salvos no navegador. Reserve documentos
              de clientes e dados pessoais para um ambiente com controles de acesso,
              isolamento e descarte.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li><span className="font-medium text-foreground">O que entra no Pulse:</span> rotinas declaradas, volumes, custos horários, critérios de sucesso e amostras sintéticas de texto.</li>
              <li><span className="font-medium text-foreground">O que vai ao executor local:</span> apenas o texto de cada caso da amostra — sem identificadores de clientes.</li>
              <li><span className="font-medium text-foreground">Aprovação humana obrigatória:</span> revisão de casos críticos no teste, registro de contratação, ativação na frota, pausa e qualquer recalibragem sugerida.</li>
              <li><span className="font-medium text-foreground">Integrações:</span> catálogo e monitoring demonstrativos; integrações ERP/OCR reais exigem avaliação própria não incluída no MVP local.</li>
              <li><span className="font-medium text-foreground">Groq (opcional):</span> entrevista adaptativa usa fallback local sem <code className="text-xs">GROQ_API_KEY</code>; com chave, apenas texto sintético autorizado é enviado ao provedor.</li>
            </ul>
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
