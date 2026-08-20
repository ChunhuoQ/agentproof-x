const hre = require("hardhat");

async function main() {
  const Registry = await hre.ethers.getContractFactory("AgentProofRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  console.log("AgentProofRegistry deployed to:", await registry.getAddress());
  console.log("Network:", hre.network.name, `(chainId ${hre.network.config.chainId})`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

