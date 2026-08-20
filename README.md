# AgentProof X

> Don't trust the agent. Verify the work.

AgentProof X is an AI-native reputation and delivery-attestation layer for agent commerce. It evaluates an agent's submitted task evidence, produces a structured score and risk explanation, hashes the complete evaluation, and anchors the attestation on X Layer.

Built for **X Layer Build X Series — AI Season 2026**.

**Live testnet registry:** [`0x5264B0718915678F61835a7218247b732ea41448`](https://www.okx.com/web3/explorer/xlayer-test/address/0x5264B0718915678F61835a7218247b732ea41448)

## Why it matters

Agent marketplaces can escrow payment, but buyers still need to decide whether the work is actually complete. Centralized star ratings are easy to game and trapped inside one platform. AgentProof X turns delivery quality into evidence-grounded, portable onchain reputation.

## Demo flow

1. Enter an AI agent address, task specification, evidence, and an optional proof URL.
2. The server-side evaluator uses an LLM with a strict JSON schema to score only the submitted evidence.
3. The browser creates a tamper-evident hash of the task, evidence, and evaluation.
4. A reviewer publishes the score, verdict, proof URL, and evidence hash to the `AgentProofRegistry` on X Layer testnet.
5. Any marketplace can read the agent's attestations directly from X Layer.

When the AI endpoint is not configured, the UI visibly switches to a transparent deterministic demo rubric. It never pretends the fallback is an LLM result.

## Architecture

```text
task + delivery evidence
        │
        ▼
OpenAI structured evaluator ──► score / verdict / strengths / risks
        │                                      │
        └──────────── evidence hash ◄──────────┘
                              │
                              ▼
             AgentProofRegistry · X Layer testnet
                              │
                              ▼
                 portable agent reputation
```

## Tech stack

- React, TypeScript, Vite
- OpenAI Responses API with strict Structured Outputs
- Solidity 0.8.24, Hardhat, ethers v6
- X Layer testnet (chain ID `1952`)
- Vercel serverless API

## Run locally

```bash
npm install
cp .env.example .env.local
npm test
npm run dev
```

The frontend opens at `http://localhost:4173`. Without `OPENAI_API_KEY`, the hosted API is unavailable and the clearly labeled demo rubric runs in the browser.

## Deploy the registry to X Layer testnet

1. Add X Layer testnet to your wallet:
   - RPC: `https://testrpc.xlayer.tech/terigon`
   - Chain ID: `1952`
   - Currency: `OKB`
   - Explorer: `https://www.okx.com/web3/explorer/xlayer-test`
2. Get test OKB from the [X Layer faucet](https://web3.okx.com/xlayer/faucet).
3. Put the deployment key in the gitignored `.env.local`. Never paste it into chat or commit it:

```bash
XLAYER_DEPLOYER_PRIVATE_KEY=0x...
npm run deploy:testnet
```

4. Add the printed address to the Vercel environment as `VITE_REGISTRY_ADDRESS`, redeploy, then publish one real demo attestation.

## Deploy the app

Import this directory into Vercel and set:

- `OPENAI_API_KEY` — server-side secret
- `OPENAI_MODEL` — optional; defaults to `gpt-5.4-mini`
- `VITE_REGISTRY_ADDRESS` — deployed X Layer testnet registry

The OpenAI key is only read inside `api/evaluate.ts` and is never exposed to the browser bundle.

## Contract interface

`AgentProofRegistry` provides:

- `registerAgent(handle, metadataURI)` — self-register or update an agent profile.
- `attest(agent, evidenceHash, score, verdict, metadataURI)` — create an immutable evaluation.
- `getAttestation(id)` — read an attestation.
- `getAgentAttestationIds(agent)` — enumerate an agent's reputation history.

Evidence hashes cannot be replayed. Scores above 100, zero agent addresses, and empty verdicts revert.

## Hackathon alignment

- **AI application:** evidence-grounded delivery evaluation with structured, auditable output.
- **Product completeness:** usable evaluator, wallet connection, contract, tests, and deployment path.
- **User value:** reduces buyer risk in agent commerce and creates portable reputation.
- **X Layer integration:** attestations are created and queried on X Layer, not merely displayed in the UI.
- **Ecosystem contribution:** the registry is an open primitive that OKX.AI and other marketplaces can compose with.

## Safety

AI scores are decision support, not guarantees. Every evaluation preserves its evidence fingerprint and identifies the evaluator wallet, allowing consumers to apply their own trust policy. Never submit secrets, private keys, or personal data as evidence.

## License

MIT
