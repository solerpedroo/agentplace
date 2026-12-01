"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { readCheckpoint } from "@/lib/discovery/checkpoint";
import { STORAGE_KEY } from "@/lib/store/pulse-persistence";
import { EVIDENCE_LABELS } from "@/lib/discovery/diagnostic";
import { workspaceSchema, workspaceStateSchema as stateSchema } from "@/lib/workspace-view";

type Workspace = z.infer<typeof workspaceSchema>;
const opportunityStatus = { ready: "Pronta para teste", clarify: "Aguardando esclarecimentos",
  no_need: "Sem demanda de automação", not_viable: "Inviável neste piloto" };
const reportRecommendation = { hire: "Recomendar contratação após validação", adjust: "Ajustar e retestar", keep: "Manter a rotina atual" };
const localCycleSchema = z.object({
  state: z.object({
    discovery: z.object({ routineLabel: z.string().max(100), baselineEvidence: z.string() }).passthrough(),
    trial: z.object({ id: z.string() }).passthrough(),
    report: z.unknown(),
  }),
});
type Transfer = {
  previewId: string;
  workspaceId: string;
  diagnosis: ReturnType<typeof readCheckpoint>;
  pulse: z.infer<typeof localCycleSchema>["state"] | null;
};

type State = z.infer<typeof stateSchema>;

class WorkspaceRequestError extends Error {
  constructor(readonly status: number) { super("workspace request failed"); }
}

async function request<T>(url: string, schema: z.ZodType<T>, options?: RequestInit) {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: options?.body ? { "content-type": "application/json" } : undefined,
  });
  if (!response.ok) throw new WorkspaceRequestError(response.status);
  return schema.parse(await response.json());
}

function explain(error: unknown) {
  if (error instanceof WorkspaceRequestError) {
    if (error.status === 401) return "A sessão expirou ou as credenciais estão incorretas. Entre novamente.";
    if (error.status === 409) return "Outro usuário atualizou este workspace. Recarregue a revisão antes de salvar.";
    if (error.status === 400) return "Confira os dados fornecidos. Somente diagnósticos e experimentos sintéticos podem ser salvos.";
    if (error.status === 404) return "Seu usuário não tem acesso a essa operação.";
    if (error.status === 503) return "O serviço de workspaces está indisponível. A demonstração continua acessível.";
  }
  return "A operação falhou. Verifique a conexão e tente novamente.";
}

export default function WorkspacePage() {
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [selected, setSelected] = useState("");
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageAlert, setMessageAlert] = useState(false);
  const [transfer, setTransfer] = useState<Transfer | null>(null);

  const workspace = workspaces?.find((entry) => entry.id === selected);
  const endpoint = `/api/workspaces/${selected}/pulse`;

  useEffect(() => {
    const abort = new AbortController();
    request("/api/workspaces", z.array(workspaceSchema), { signal: abort.signal })
      .then((data) => {
        setWorkspaces(data);
        setSelected(data[0]?.id ?? "");
      })
      .catch((error: unknown) => {
        if (!abort.signal.aborted && !(error instanceof WorkspaceRequestError && error.status === 401)) {
          setMessage(explain(error));
        }
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const abort = new AbortController();
    request(endpoint, stateSchema, { signal: abort.signal })
      .then((data) => { if (!abort.signal.aborted) setState(data); })
      .catch((error: unknown) => {
        if (!abort.signal.aborted) setMessage(explain(error));
      });
    return () => abort.abort();
  }, [selected, endpoint]);

  async function perform(action: () => Promise<void>, alert = false) {
    setBusy(true);
    setMessage("");
    setMessageAlert(alert);
    try {
      await action();
    } catch (error) {
      if (error instanceof WorkspaceRequestError && error.status === 401) {
        setState(null);
        setSelected("");
        setWorkspaces(null);
      }
      setMessage(explain(error));
      setMessageAlert(true);
    } finally {
      setBusy(false);
    }
  }

  function notify(text: string, alert = false) {
    setMessage(text);
    setMessageAlert(alert);
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void perform(async () => {
      await request("/api/auth/session", z.unknown(), {
        method: "POST",
        body: JSON.stringify({ email: fields.get("email"), password: fields.get("password") }),
      });
      const data = await request("/api/workspaces", z.array(workspaceSchema));
      setWorkspaces(data);
      setSelected(data[0]?.id ?? "");
    });
  }

  function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void perform(async () => {
      const created = await request("/api/workspaces", workspaceSchema, {
        method: "POST", body: JSON.stringify({ name: fields.get("name") }),
      });
      setState(null);
      setWorkspaces((current) => [created, ...(current ?? [])]);
      setSelected(created.id);
      notify("Workspace criado.");
    });
  }

  function previewCheckpoint() {
    void perform(async () => {
      const localDiagnosis = readCheckpoint();
      const diagnosis = localDiagnosis?.intake.processes.every((process) => process.evidence === "synthetic")
        ? localDiagnosis : null;
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw === null ? null : localCycleSchema.safeParse(JSON.parse(raw));
      const pulse = parsed?.success && parsed.data.state.discovery.baselineEvidence === "synthetic"
        ? parsed.data.state : null;
      if (!diagnosis && !pulse) {
        notify("O navegador não contém diagnóstico ou experimento ativo com origem sintética.", true);
        return;
      }
      setTransfer({ previewId: crypto.randomUUID(), workspaceId: selected, diagnosis, pulse });
    });
  }

  function saveCheckpoint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!state || transfer?.workspaceId !== selected) return;
    const fields = new FormData(event.currentTarget);
    const diagnosis = fields.has("diagnosis") ? transfer.diagnosis : null;
    const pulse = fields.has("experiment") ? transfer.pulse : null;
    if (!diagnosis && !pulse) {
      notify("Selecione os dados que deseja copiar.", true);
      return;
    }
    void perform(async () => {
      await request(endpoint, z.object({ revision: z.number() }), {
        method: "PUT", body: JSON.stringify({ diagnosis, pulse, expectedRevision: state.revision }),
      });
      setTransfer(null);
      setState(await request(endpoint, stateSchema));
      notify("Checkpoint sintético salvo.");
    });
  }

  function setMembership(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void perform(async () => {
      await request(`/api/workspaces/${selected}/members`, z.unknown(), {
        method: "PUT", body: JSON.stringify({ userId: fields.get("userId"), role: fields.get("role") }),
      });
      notify("Acesso atualizado.");
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link href="/" aria-label="Página inicial"><BrandLogo variant="full" className="h-7 w-auto" /></Link>
          <nav aria-label="Navegação" className="flex items-center gap-3 text-sm">
            <Link href="/demo" className="underline underline-offset-4">Demonstração</Link>
            {workspaces && (
              <Button variant="outline" size="sm" disabled={busy} onClick={() => void perform(async () => {
                await request("/api/auth/session", z.unknown(), { method: "DELETE" });
                setWorkspaces(null);
                setSelected("");
                setState(null);
                setTransfer(null);
              })}>Sair</Button>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-7 px-4 py-8 sm:px-8">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Workspaces empresariais</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Acesse o histórico do Pulse e salve uma cópia sintética do trabalho deste navegador em um workspace autorizado.</p>
        </div>
        {message && <p role={messageAlert ? "alert" : "status"} className={messageAlert
          ? "rounded-md border border-destructive/50 bg-destructive/5 px-4 py-3 text-sm"
          : "rounded-md border border-border bg-muted px-4 py-3 text-sm"}>{message}</p>}
        {loading ? <p role="status">Carregando acesso…</p> : workspaces === null ? (
          <form onSubmit={signIn} className="max-w-md space-y-4 rounded-xl border border-border p-5">
            <h2 className="text-lg font-semibold">Entrar na conta</h2>
            <div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" name="email" type="email" autoComplete="username" maxLength={254} required /></div>
            <div className="space-y-2"><Label htmlFor="password">Senha</Label><Input id="password" name="password" type="password" autoComplete="current-password" maxLength={256} required /></div>
            <Button disabled={busy} type="submit">{busy ? "Entrando…" : "Entrar"}</Button>
          </form>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {workspaces.length > 0 && (
                <div className="space-y-2 rounded-xl border border-border p-4">
                  <Label htmlFor="workspace">Workspace ativo</Label>
                  <select id="workspace" disabled={busy} value={selected} onChange={(event) => { setState(null); setTransfer(null); setMessage(""); setSelected(event.target.value); }}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    {workspaces.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </div>
              )}
              <form onSubmit={createWorkspace} className="space-y-2 rounded-xl border border-border p-4">
                <Label htmlFor="workspace-name">Nome do novo workspace</Label>
                <div className="flex flex-wrap gap-2">
                  <Input id="workspace-name" name="name" minLength={2} maxLength={100} required className="min-w-36 flex-1" />
                  <Button type="submit" disabled={busy}>Criar</Button>
                </div>
              </form>
            </div>
            {workspace && (
              <section className="space-y-5 rounded-xl border border-border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">{workspace.name}</h2>
                    <p className="text-sm text-muted-foreground">{state ? `Revisão ${state.revision}` : "Carregando revisão…"}</p>
                  </div>
                  <Button variant="outline" disabled={busy} onClick={() => void perform(async () => setState(await request(endpoint, stateSchema)))}>Recarregar revisão</Button>
                </div>
                {state?.checkpoint ? (
                  <>
                    <p className="text-sm text-muted-foreground">Origem do checkpoint: execução sintética no navegador.</p>
                    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      {([
                        ["Oportunidades", state.checkpoint.opportunities.length],
                        ["Rotinas avaliadas no catálogo", state.checkpoint.recommendations.length],
                        ["Experimentos", state.checkpoint.experiments.length],
                        ["Relatórios", state.checkpoint.reports.length],
                      ] as const).map(([label, total]) => (
                        <div key={label} className="rounded-md bg-muted p-3"><dt>{label}</dt><dd className="mt-1 text-xl font-semibold">{total}</dd></div>
                      ))}
                    </dl>
                    {state.checkpoint.opportunities.length > 0 && (
                      <div>
                        <h3 className="font-semibold">Oportunidades registradas</h3>
                        <ul className="mt-2 divide-y divide-border text-sm">
                          {state.checkpoint.opportunities.map(({ process, status: opportunityState }) => {
                            const names = state.checkpoint?.recommendations
                              .find(({ processId }) => process.id === processId)?.eligible.map(({ agent }) => agent.name) ?? [];
                            return <li key={process.id} className="py-2">
                              <p className="font-medium">{process.name}</p>
                              <p className="text-muted-foreground">{opportunityStatus[opportunityState]}{names.length ? ` · Agentes compatíveis: ${names.join(", ")}` : ""}</p>
                            </li>;
                          })}
                        </ul>
                      </div>
                    )}
                    {state.checkpoint.reports.length > 0 && (
                      <div>
                        <h3 className="font-semibold">Decisões nos relatórios sintéticos</h3>
                        <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
                          {state.checkpoint.reports.map(({ id, recommendation }) => <li key={id}>{reportRecommendation[recommendation]}</li>)}
                        </ul>
                      </div>
                    )}
                  </>
                ) : state ? <p className="text-sm text-muted-foreground">Este workspace ainda não tem um checkpoint.</p> : null}
                {workspace.role !== "viewer" && (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button disabled={busy || !state} onClick={previewCheckpoint}>Revisar checkpoint para envio</Button>
                    <Link href="/app/pulse/discovery" className="text-sm underline underline-offset-4">Abrir Discovery</Link>
                  </div>
                )}
                {transfer?.workspaceId === workspace.id && (
                  <form key={transfer.previewId} onSubmit={saveCheckpoint} className="space-y-3 rounded-md border border-border p-4">
                    <h3 className="font-semibold">Copiar dados sintéticos para {workspace.name}</h3>
                    <p className="text-sm text-muted-foreground">Confira os dados do navegador que deseja copiar. A seleção substituirá o checkpoint deste workspace.</p>
                    <fieldset className="space-y-2">
                      <legend className="text-sm font-medium">Itens a copiar</legend>
                    {transfer.diagnosis && <label className="flex items-start gap-2 text-sm">
                      <input name="diagnosis" type="checkbox" className="mt-1 size-4 accent-primary" />
                      <span>Diagnóstico ({transfer.diagnosis.intake.profile.sector}) · {transfer.diagnosis.intake.processes.map(({ name, evidence }) => `${name} (${EVIDENCE_LABELS[evidence]})`).join(", ")}</span>
                    </label>}
                    {transfer.pulse && <label className="flex items-start gap-2 text-sm">
                      <input name="experiment" type="checkbox" className="mt-1 size-4 accent-primary" />
                      <span>Experimento sintético · {transfer.pulse.discovery.routineLabel}</span>
                    </label>}
                    </fieldset>
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit" disabled={busy}>Confirmar envio</Button>
                      <Button type="button" variant="outline" disabled={busy} onClick={() => setTransfer(null)}>Cancelar</Button>
                    </div>
                  </form>
                )}
                {!!state?.activity.length && (
                  <div>
                    <h3 className="font-semibold">Atividade recente</h3>
                    <ul className="mt-2 divide-y divide-border text-sm">
                      {state.activity.map((entry) => <li key={entry.revision} className="flex flex-wrap justify-between gap-1 py-2"><span>{entry.event === "workspace_created" ? "Workspace criado" : "Checkpoint sintético salvo"}</span><time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString("pt-BR")}</time></li>)}
                    </ul>
                  </div>
                )}
              </section>
            )}
            {workspace?.role === "owner" && (
              <form onSubmit={setMembership} className="space-y-3 rounded-xl border border-border p-5">
                <h2 className="text-lg font-semibold">Acesso da equipe</h2>
                <p className="text-sm text-muted-foreground">Use o identificador da conta provisionada pelo administrador.</p>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-48 flex-1 space-y-2"><Label htmlFor="user-id">Identificador da conta</Label><Input id="user-id" name="userId" maxLength={36} required /></div>
                  <div className="space-y-2"><Label htmlFor="access-role">Acesso</Label><select id="access-role" name="role" className="block h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="viewer">Leitura</option><option value="editor">Edição</option><option value="remove">Remover</option></select></div>
                  <Button variant="outline" type="submit" disabled={busy}>Atualizar acesso</Button>
                </div>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}
