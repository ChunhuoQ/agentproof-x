import type { Evaluation, EvaluationRequest } from "./types";

export function demoEvaluation(input: EvaluationRequest): Evaluation {
  const normalized = `${input.task} ${input.evidence} ${input.evidenceUrl}`.toLowerCase();
  const evidenceSignals = [
    /https?:\/\//.test(normalized),
    /github|commit|pull request|transaction|tx hash|contract/.test(normalized),
    /test|verified|deployed|demo|benchmark/.test(normalized),
    input.evidence.length >= 180,
    input.task.length >= 24,
  ];
  const signalCount = evidenceSignals.filter(Boolean).length;
  const score = Math.min(92, 42 + signalCount * 10);
  return {
    score,
    verdict: score >= 80 ? "verified" : score >= 60 ? "review" : "high-risk",
    summary:
      score >= 80
        ? "The delivery includes concrete, reproducible evidence and appears aligned with the stated task."
        : "The delivery has useful signals, but an independent reviewer should request stronger reproducibility evidence.",
    strengths: [
      "Task and delivery evidence are explicitly linked",
      ...(evidenceSignals[1] ? ["Technical proof signal detected"] : []),
      ...(evidenceSignals[2] ? ["Testing or deployment signal detected"] : []),
    ].slice(0, 3),
    risks: [
      ...(!evidenceSignals[0] ? ["No externally verifiable URL was provided"] : []),
      ...(!evidenceSignals[3] ? ["Evidence is too brief for high-confidence review"] : []),
    ].slice(0, 3),
    model: "transparent-demo-rubric-v1",
  };
}

export async function evaluateDelivery(input: EvaluationRequest): Promise<Evaluation> {
  try {
    const response = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error(`Evaluator returned ${response.status}`);
    return (await response.json()) as Evaluation;
  } catch {
    return demoEvaluation(input);
  }
}

