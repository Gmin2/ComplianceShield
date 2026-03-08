/**
 * Check private balance in the Vault + on-chain ComplianceGuard status.
 *
 * Usage: PRIVATE_KEY=0x... bun run src/check-balances.ts
 */
import {
  getWallet,
  getPublicClient,
  currentTimestamp,
  signTypedData,
  postApi,
  ADDRESSES,
  complianceGuardAbi,
} from "./common";

const EIP712_TYPES = {
  "Retrieve Balances": [
    { name: "account", type: "address" },
    { name: "timestamp", type: "uint256" },
  ],
};

async function main() {
  const wallet = getWallet();
  const account = wallet.address;

  console.log("[ComplianceShield] Balance Check");
  console.log(`  Account: ${account}\n`);

  // 1. Check on-chain compliance status
  console.log("[1/2] On-chain compliance status");
  const client = getPublicClient();

  const isPaused = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "paused",
  });
  console.log(`  ComplianceGuard paused: ${isPaused}`);

  const isBlocked = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "blocked",
    args: [account as `0x${string}`],
  });
  console.log(`  Address blocked: ${isBlocked}`);

  if (isPaused) {
    console.log("  [warn] Protocol is PAUSED — operations may be restricted");
  }
  if (isBlocked) {
    console.log("  [warn] Your address is BLOCKED — transfers will be denied");
  }

  // 2. Check private balance via API
  console.log("\n[2/2] Private vault balance");
  const timestamp = currentTimestamp();
  const message = { account, timestamp };
  const auth = await signTypedData(wallet, EIP712_TYPES, message);

  await postApi("/balances", { ...message, auth });
}

main().catch(console.error);
