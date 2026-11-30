"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { usePulseStore } from "@/lib/store/pulse-store";
import { reportDecisionLabel } from "@/lib/utils";
import { getAgent } from "@/lib/fixtures/agents";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HirePage() {
  const report = usePulseStore((s) => s.report);
  const hire = usePulseStore((s) => s.hire);
  const requestHire = usePulseStore((s) => s.requestHire);
  const [note, setNote] = useState(
    "Gostaríamos de iniciar um piloto supervisionado com revisão humana.",
  );

  const agent = report ? getAgent(report.agentId) : null;

  if (!report) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="font-display text-2xl">Sem relatório</h1>
        <Button asChild>
          <Link href="/app/pulse">Voltar ao Pulse</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
          Próximo passo
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">
          Solicitar contratação
        </h1>
        <p className="mt-2 text-muted-foreground">
          Registre seu interesse em seguir com o agente. Nesta demonstração, a solicitação fica neste navegador e nenhum pagamento é realizado.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{agent?.name}</CardTitle>
          <CardDescription>
            Recomendação do relatório: {reportDecisionLabel[report.recommendation]}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {hire ? (
            <div className="space-y-3">
              <Badge variant="success">Solicitação registrada</Badge>
              <p className="text-sm text-muted-foreground">
                ID {hire.id} · {new Date(hire.createdAt).toLocaleString("pt-BR")}
              </p>
              <p className="text-sm">{hire.contactNote}</p>
              <Button asChild variant="outline">
                <Link href={`/app/pulse/reports/${report.id}`}>
                  Voltar ao relatório
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="note">Mensagem / contexto</Label>
                <Textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <Button
                size="lg"
                onClick={() => {
                  const h = requestHire(note);
                  if (h) toast.success("Solicitação registrada (mock)");
                }}
              >
                Confirmar solicitação
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
