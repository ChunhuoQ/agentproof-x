import type { VercelRequest, VercelResponse } from "@vercel/node";
import OpenAI from "openai";

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["score", "verdict", "summary", "strengths", "risks"],
  properties: {
    score: { type: "integer", minimum: 0, maximum: 100 },
    verdict: { type: "string", enum: ["verified", "review", "high-risk"] },
    summary: { type: "string", minLength: 1, maxLength: 320 },
    strengths: { type: "array", maxItems: 3, items: { type: "string" } },
    risks: { type: "array", maxItems: 3, items: { type: "string" } },
  },
} as const;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI evaluator is not configured" });
  }

  const { agent, task, evidence, evidenceUrl } = req.body ?? {};
  if (![agent, task, evidence].every((value) => typeof value === "string" && value.trim())) {
    return res.status(400).json({ error: "agent, task, and evidence are required" });
  }
  if (String(evidence).length > 12_000) {
    return res.status(413).json({ error: "Evidence exceeds 12,000 characters" });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      store: false,
      instructions:
        "You are an independent AI delivery auditor for an onchain agent marketplace. " +
        "Judge only the supplied evidence. Reward concrete outputs, reproducible links, scope coverage, and explicit limitations. " +
        "Do not infer facts that are not present. Use high-risk when evidence is contradictory, empty in substance, or potentially malicious.",
      input: JSON.stringify({ agent, task, evidence, evidenceUrl: evidenceUrl || null }),
      text: {
        format: {
          type: "json_schema",
          name: "agent_delivery_evaluation",
          strict: true,
          schema,
        },
      },
    });

    const evaluation = JSON.parse(response.output_text);
    return res.status(200).json({ ...evaluation, model: process.env.OPENAI_MODEL || "gpt-5.4-mini" });
  } catch (error) {
    console.error("AI evaluation failed", error instanceof Error ? error.message : "unknown error");
    return res.status(502).json({ error: "AI evaluation failed" });
  }
}

