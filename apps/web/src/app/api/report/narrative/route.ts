import { NextResponse } from "next/server";
import { z } from "zod";
import { buildFallbackNarrative } from "@/lib/metrics";
import type { ReportDecision, ReportMetrics } from "@/lib/types";

const bodySchema = z.object({
  agentName: z.string(),
  metrics: z.object({
    accuracy: z.number(),
    criticalErrors: z.number(),
    casesTotal: z.number(),
    casesMatched: z.number(),
    baselineMinutesTotal: z.number(),
    agentMinutesTotal: z.number(),
    minutesSaved: z.number(),
    baselineCost: z.number(),
    agentCost: z.number(),
    netMonthlySavings: z.number(),
    roiMultiple: z.number().nullable(),
    paybackDays: z.number().nullable(),
  }),
  recommendation: z.enum(["hire", "adjust", "keep"]),
  premises: z.object({
    monthlyVolume: z.number(),
    baselineMinutesPerCase: z.number(),
    baselineHourlyCost: z.number(),
    agentPricePerUnit: z.number(),
  }),
});

export async function POST(req: Request) {
  const json = await req.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const { agentName, metrics, recommendation, premises } = parsed.data;
  const fallback = buildFallbackNarrative({
    agentName,
    metrics: metrics as ReportMetrics,
    recommendation: recommendation as ReportDecision,
    premises,
  });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ narrative: fallback, source: "fallback" });
  }

  try {
    const Groq = (await import("groq-sdk")).default;
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "Você redige um parágrafo curto (3–5 frases) em português brasileiro para um relatório ROI B2B. NÃO invente números. Use apenas os métricas e premissas fornecidas. Tom profissional, direto.",
        },
        {
          role: "user",
          content: JSON.stringify({
            agentName,
            metrics,
            recommendation,
            premises,
          }),
        },
      ],
    });
    const narrative =
      completion.choices[0]?.message?.content?.trim() || fallback;
    return NextResponse.json({ narrative, source: "groq" });
  } catch {
    return NextResponse.json({ narrative: fallback, source: "fallback" });
  }
}
