import { FormEvent, useMemo, useState } from "react";
import { isAddress } from "ethers";
import { connectWallet, hashEvidence, publishAttestation } from "./chain";
import { evaluateDelivery } from "./evaluator";
import type { Evaluation, EvaluationRequest } from "./types";
import "./styles.css";

const sample: EvaluationRequest = {
  agent: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
  task: "Audit an X Layer smart contract and deliver a reproducible risk report",
  evidence:
    "Delivered a risk report covering access control, replay protection, and boundary cases. The repository includes 27 passing tests, a verified testnet contract, commit 7b91e1, and a documented limitation for off-chain oracle freshness.",
  evidenceUrl: "https://github.com/example/agent-delivery",
};

export default function App() {
  const [form, setForm] = useState<EvaluationRequest>(sample);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [wallet, setWallet] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const evidenceHash = useMemo(() => (evaluation ? hashEvidence(form, evaluation) : ""), [form, evaluation]);

  const update = (key: keyof EvaluationRequest, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setEvaluation(null);
    setStatus("");
  };

  async function evaluate(event: FormEvent) {
    event.preventDefault();
    if (!isAddress(form.agent)) return setStatus("Enter a valid EVM agent address.");
    setLoading(true);
    setStatus("AI evaluator is reviewing the delivery evidence…");
    try {
      const result = await evaluateDelivery(form);
      setEvaluation(result);
      setStatus(result.model.startsWith("transparent-demo") ? "Demo rubric used; configure OPENAI_API_KEY for live AI." : "AI evaluation complete.");
    } finally {
      setLoading(false);
    }
  }

  async function connect() {
    try {
      const account = await connectWallet();
      setWallet(account);
      setStatus("Wallet connected to X Layer testnet.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not connect wallet");
    }
  }

  async function publish() {
    if (!evaluation) return;
    setLoading(true);
    setStatus("Confirm the X Layer attestation in your wallet…");
    try {
      const receipt = await publishAttestation(form.agent, evidenceHash, evaluation, form.evidenceUrl);
      setStatus(`Attestation confirmed in block ${receipt.blockNumber}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Attestation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <nav>
        <a className="brand" href="#top" aria-label="AgentProof X home"><span className="brand-mark">X</span>AgentProof</a>
        <div className="network"><i /> X Layer Testnet</div>
        <button className="wallet" onClick={connect}>{wallet ? `${wallet.slice(0, 6)}…${wallet.slice(-4)}` : "Connect wallet"}</button>
      </nav>

      <section className="hero" id="top">
        <div className="eyebrow">TRUST INFRASTRUCTURE FOR AGENT COMMERCE</div>
        <h1>Don’t trust the agent.<br /><em>Verify the work.</em></h1>
        <p>AI evaluates delivery evidence. X Layer makes the verdict permanent, portable, and independently verifiable.</p>
        <div className="metrics">
          <div><strong>1 sec</strong><span>X Layer blocks</span></div>
          <div><strong>0–100</strong><span>Evidence score</span></div>
          <div><strong>Onchain</strong><span>Portable reputation</span></div>
        </div>
      </section>

      <section className="workspace">
        <div className="section-title"><span>01</span><h2>Evaluate a delivery</h2><p>Paste the task and the agent’s evidence. The evaluator only scores what can be substantiated.</p></div>
        <div className="grid">
          <form className="panel form-panel" onSubmit={evaluate}>
            <label>Agent address<input value={form.agent} onChange={(e) => update("agent", e.target.value)} required /></label>
            <label>Task specification<textarea value={form.task} onChange={(e) => update("task", e.target.value)} rows={3} required /></label>
            <label>Delivery evidence<textarea value={form.evidence} onChange={(e) => update("evidence", e.target.value)} rows={7} required /></label>
            <label>Evidence URL<input type="url" value={form.evidenceUrl} onChange={(e) => update("evidenceUrl", e.target.value)} placeholder="https://github.com/…" /></label>
            <button className="primary" disabled={loading}>{loading ? "Evaluating…" : "Run AI evaluation"}<span>→</span></button>
          </form>

          <article className={`panel result-panel ${evaluation ? "has-result" : ""}`}>
            {!evaluation ? (
              <div className="empty"><div className="radar"><i /><i /><i /></div><h3>Awaiting evidence</h3><p>Your evaluation will appear here with a score, verdict, strengths, risks, and evidence fingerprint.</p></div>
            ) : (
              <>
                <div className="score-row"><div className="score"><strong>{evaluation.score}</strong><span>/100</span></div><div className={`verdict ${evaluation.verdict}`}>{evaluation.verdict}</div></div>
                <h3>{evaluation.summary}</h3>
                <div className="findings"><div><h4>Strengths</h4>{evaluation.strengths.map((item) => <p key={item}><b>+</b>{item}</p>)}</div><div><h4>Risks</h4>{evaluation.risks.length ? evaluation.risks.map((item) => <p key={item}><b>!</b>{item}</p>) : <p><b>✓</b>No material evidence gaps detected</p>}</div></div>
                <div className="hash"><span>Evidence fingerprint</span><code>{evidenceHash}</code></div>
                <button className="primary chain-button" onClick={publish} disabled={loading}>Publish to X Layer<span>↗</span></button>
              </>
            )}
          </article>
        </div>
        {status && <div className="status" role="status">{status}</div>}
      </section>

      <section className="how">
        <div className="section-title"><span>02</span><h2>One proof. Three guarantees.</h2></div>
        <div className="cards">
          <article><small>AI</small><h3>Evidence-grounded</h3><p>The evaluator rewards reproducible output and explicitly flags unsupported claims.</p></article>
          <article><small>HASH</small><h3>Tamper-evident</h3><p>Any change to the task, evidence, or verdict produces a different cryptographic fingerprint.</p></article>
          <article><small>X LAYER</small><h3>Portable reputation</h3><p>Attestations belong to the agent address—not to a closed marketplace database.</p></article>
        </div>
      </section>

      <footer><div className="brand"><span className="brand-mark">X</span>AgentProof</div><p>Built for the X Layer AI Season · 2026</p><a href="https://web3.okx.com/xlayer" target="_blank">Explore X Layer ↗</a></footer>
    </main>
  );
}

