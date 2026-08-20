const fs = require("node:fs");
const path = require("node:path");
const { Wallet } = require("ethers");

const envPath = path.resolve(__dirname, "../.env.local");
const current = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
const existing = current.match(/^XLAYER_DEPLOYER_PRIVATE_KEY=(.+)$/m)?.[1]?.trim();

if (existing) {
  const wallet = new Wallet(existing);
  console.log(`Existing test wallet preserved: ${wallet.address}`);
  process.exit(0);
}

const wallet = Wallet.createRandom();
const base = current || [
  "# Local secrets. This file is gitignored.",
  "VITE_REGISTRY_ADDRESS=",
  "OPENAI_API_KEY=",
  "OPENAI_MODEL=gpt-5.4-mini",
  "XLAYER_DEPLOYER_PRIVATE_KEY=",
  "",
].join("\n");

const next = /^XLAYER_DEPLOYER_PRIVATE_KEY=.*$/m.test(base)
  ? base.replace(/^XLAYER_DEPLOYER_PRIVATE_KEY=.*$/m, `XLAYER_DEPLOYER_PRIVATE_KEY=${wallet.privateKey}`)
  : `${base.trimEnd()}\nXLAYER_DEPLOYER_PRIVATE_KEY=${wallet.privateKey}\n`;

fs.writeFileSync(envPath, next, { encoding: "utf8", mode: 0o600 });
fs.chmodSync(envPath, 0o600);
console.log(`Created X Layer testnet-only wallet: ${wallet.address}`);
console.log("Private key stored in .env.local with file mode 600; it was not printed.");

