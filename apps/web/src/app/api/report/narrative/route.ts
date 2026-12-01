import { z } from "zod";
import { getAgent } from "@/lib/fixtures/agents";
import { summarizeTrialOutcomes } from "@/lib/metrics";
import { SAMPLE_MAX, SAMPLE_MIN } from "@/lib/trial-contracts";

const MAX_BODY_BYTES = 1024;
const MAX_READ_MS = 2000;

const bodySchema = z.object({
  agentId: z.string().min(1).max(100),
  casesTotal: z.int().min(SAMPLE_MIN).max(SAMPLE_MAX),
  casesMatched: z.int().min(0),
  criticalErrors: z.int().min(0),
}).strict().refine(({ casesTotal, casesMatched, criticalErrors }) =>
  casesMatched <= casesTotal && criticalErrors <= casesTotal,
);

function invalid(status: 400 | 408 | 413 | 415) {
  return Response.json({ error: "invalid_request" }, { status });
}

/** Resumo determinístico de contagens. Substitui o payload de métricas da API anterior. */
export async function POST(req: Request) {
  const contentType = req.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return invalid(415);
  const declaredLength = Number(req.headers.get("content-length"));
  if (declaredLength > MAX_BODY_BYTES) return invalid(413);
  if (!req.body) return invalid(400);

  const reader = req.body.getReader();
  const buffer = new Uint8Array(MAX_BODY_BYTES);
  let bytes = 0;
  let timedOut = false;
  const deadline = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => undefined);
  }, MAX_READ_MS);
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (bytes + value.byteLength > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => undefined);
        return invalid(413);
      }
      buffer.set(value, bytes);
      bytes += value.byteLength;
    }
    if (timedOut) return invalid(408);
    const body: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, bytes)));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) return invalid(400);
    const agent = getAgent(parsed.data.agentId);
    if (!agent) return invalid(400);
    return Response.json({
      narrative: summarizeTrialOutcomes({ ...parsed.data, agentName: agent.name, source: "declared" }),
      source: "deterministic",
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return invalid(timedOut ? 408 : 400);
  } finally {
    clearTimeout(deadline);
    reader.releaseLock();
  }
}
