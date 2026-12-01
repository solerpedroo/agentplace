import { z } from "zod";
import { extractWithGroq } from "@/lib/intelligence/groq";
import {
  advanceInterview, interviewSchema, interviewStatus, maxInterviewTurnLength,
  maxInterviewTurns, syntheticInterviewOpening,
} from "@/lib/intelligence/interview";
import {
  assertSameOrigin, authenticatedRequest, configuredSupabase, reserveInterviewRequest,
} from "@/lib/server/workspace-session";

const MAX_BODY = 180_000;
const BODY_TIMEOUT_MS = 2_000;

const bodySchema = z.object({
  state: interviewSchema,
  text: z.string().trim().min(1).max(maxInterviewTurnLength),
  workspaceId: z.uuid().optional(),
  synthetic: z.boolean().optional(),
}).strict();

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const timeout = AbortSignal.any([request.signal, AbortSignal.timeout(BODY_TIMEOUT_MS)]);
  const cancel = () => { void reader.cancel().catch(() => undefined); };
  timeout.addEventListener("abort", cancel, { once: true });
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (!timeout.aborted) {
      const { value, done } = await reader.read();
      if (timeout.aborted) return null;
      if (done) return JSON.parse(body + decoder.decode()) as unknown;
      size += value.byteLength;
      if (size > MAX_BODY) {
        cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    return null;
  } catch {
    return null;
  } finally {
    timeout.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return Response.json({ error: "unsupported_media_type" }, { status: 415, headers });
  if (Number(request.headers.get("content-length")) > MAX_BODY) return Response.json({ error: "body_too_large" }, { status: 413, headers });
  const parsed = bodySchema.safeParse(await readBody(request));
  if (!parsed.success) return Response.json({ error: "invalid_body" }, { status: 400, headers });
  const { state, text, workspaceId, synthetic } = parsed.data;
  const key = process.env.GROQ_API_KEY;
  let provider: Awaited<ReturnType<typeof extractWithGroq>> = null;
  // Send the canonical fixture, never caller-provided strings or state. A
  // checkbox alone cannot establish authorization to export operational data.
  if (process.env.PULSE_GROQ_ENABLED === "true" && key && synthetic && workspaceId
      && text === syntheticInterviewOpening && state.turns.length < maxInterviewTurns && !request.signal.aborted) {
    try {
      assertSameOrigin(request, configuredSupabase());
      const session = await authenticatedRequest(request);
      if (!request.signal.aborted && await reserveInterviewRequest(session, workspaceId) && !request.signal.aborted) {
        provider = await extractWithGroq(syntheticInterviewOpening, key, request.signal);
      }
    } catch {
      // Login, quota or provider failures retain the local journey.
    }
  }
  const updated = advanceInterview(state, text, provider?.output);
  const lastTurnId = updated.turns.at(-1)?.id;
  const inferenceUsed = provider && Object.values(updated.facts)
    .some((fact) => fact?.origin === "inferred" && fact.evidenceId === lastTurnId);
  return Response.json({
    state: updated,
    status: interviewStatus(updated),
    engine: inferenceUsed ? "groq" : "local",
    provider: provider ? { model: provider.model, elapsedMs: provider.elapsedMs, usage: provider.usage } : null,
  }, { headers });
}
