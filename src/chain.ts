import { BrowserProvider, Contract, keccak256, toUtf8Bytes } from "ethers";
import type { Evaluation, EvaluationRequest } from "./types";

export const XLAYER_TESTNET = {
  chainId: "0x7a0",
  chainName: "X Layer testnet",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: ["https://testrpc.xlayer.tech/terigon"],
  blockExplorerUrls: ["https://www.okx.com/web3/explorer/xlayer-test"],
};

export const REGISTRY_ABI = [
  "function attest(address agent, bytes32 evidenceHash, uint8 score, string verdict, string metadataURI) returns (uint256)",
  "function attestationCount() view returns (uint256)",
  "event AttestationCreated(uint256 indexed id, address indexed agent, address indexed evaluator, bytes32 evidenceHash, uint8 score, string verdict, string metadataURI)",
];

export const DEFAULT_REGISTRY_ADDRESS = "0x5264B0718915678F61835a7218247b732ea41448";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

export async function connectWallet() {
  if (!window.ethereum) throw new Error("Install an EVM wallet such as OKX Wallet");
  const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
  await ensureXLayer();
  return accounts[0];
}

export async function ensureXLayer() {
  if (!window.ethereum) throw new Error("Wallet not found");
  try {
    await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: XLAYER_TESTNET.chainId }] });
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code !== 4902) throw error;
    await window.ethereum.request({ method: "wallet_addEthereumChain", params: [XLAYER_TESTNET] });
  }
}

export function hashEvidence(input: EvaluationRequest, evaluation: Evaluation) {
  return keccak256(toUtf8Bytes(JSON.stringify({ input, evaluation })));
}

export async function publishAttestation(
  agent: string,
  evidenceHash: string,
  evaluation: Evaluation,
  metadataUri = ""
) {
  const address = (import.meta.env.VITE_REGISTRY_ADDRESS as string | undefined) || DEFAULT_REGISTRY_ADDRESS;
  if (!window.ethereum) throw new Error("Wallet not found");
  await ensureXLayer();
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const contract = new Contract(address, REGISTRY_ABI, signer);
  const transaction = await contract.attest(agent, evidenceHash, evaluation.score, evaluation.verdict, metadataUri);
  return transaction.wait();
}
