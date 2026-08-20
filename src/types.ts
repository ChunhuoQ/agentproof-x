export type Verdict = "verified" | "review" | "high-risk";

export interface Evaluation {
  score: number;
  verdict: Verdict;
  summary: string;
  strengths: string[];
  risks: string[];
  model: string;
}

export interface EvaluationRequest {
  agent: string;
  task: string;
  evidence: string;
  evidenceUrl: string;
}

