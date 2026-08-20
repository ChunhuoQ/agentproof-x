import { describe, expect, it } from "vitest";
import { demoEvaluation } from "./evaluator";

describe("demoEvaluation", () => {
  it("rewards concrete reproducible evidence", () => {
    const result = demoEvaluation({
      agent: "0xagent",
      task: "Deploy and test a smart contract on X Layer testnet",
      evidence: "The contract was deployed and verified. Twenty tests pass. Transaction hash and GitHub commit are included for reproduction.".repeat(2),
      evidenceUrl: "https://github.com/example/proof",
    });
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.verdict).toBe("verified");
  });

  it("flags weak unverifiable evidence", () => {
    const result = demoEvaluation({ agent: "0xagent", task: "Do work", evidence: "Done", evidenceUrl: "" });
    expect(result.verdict).not.toBe("verified");
    expect(result.risks.length).toBeGreaterThan(0);
  });
});

