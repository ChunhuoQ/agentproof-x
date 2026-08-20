const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AgentProofRegistry", function () {
  async function deploy() {
    const [owner, evaluator, agent] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("AgentProofRegistry");
    const registry = await Registry.deploy();
    await registry.waitForDeployment();
    return { registry, owner, evaluator, agent };
  }

  it("registers an agent profile", async function () {
    const { registry, agent } = await deploy();
    await expect(registry.connect(agent).registerAgent("@proofbot", "ipfs://profile"))
      .to.emit(registry, "AgentRegistered")
      .withArgs(agent.address, "@proofbot", "ipfs://profile");
    const profile = await registry.profiles(agent.address);
    expect(profile.handle).to.equal("@proofbot");
  });

  it("records a unique evaluation attestation", async function () {
    const { registry, evaluator, agent } = await deploy();
    const hash = ethers.keccak256(ethers.toUtf8Bytes("delivery evidence"));
    await expect(
      registry.connect(evaluator).attest(agent.address, hash, 88, "verified", "ipfs://evaluation")
    ).to.emit(registry, "AttestationCreated");

    const proof = await registry.getAttestation(1);
    expect(proof.agent).to.equal(agent.address);
    expect(proof.evaluator).to.equal(evaluator.address);
    expect(proof.score).to.equal(88);
    expect(await registry.getAgentAttestationIds(agent.address)).to.deep.equal([1n]);
  });

  it("rejects invalid scores and replayed evidence", async function () {
    const { registry, evaluator, agent } = await deploy();
    const hash = ethers.keccak256(ethers.toUtf8Bytes("same evidence"));
    await expect(
      registry.connect(evaluator).attest(agent.address, hash, 101, "verified", "")
    ).to.be.revertedWithCustomError(registry, "InvalidScore");

    await registry.connect(evaluator).attest(agent.address, hash, 75, "review", "");
    await expect(
      registry.connect(evaluator).attest(agent.address, hash, 75, "review", "")
    ).to.be.revertedWithCustomError(registry, "EvidenceAlreadyUsed");
  });
});

