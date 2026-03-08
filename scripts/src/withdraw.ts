/**
 * Request a withdrawal ticket from the private token API.
 * The ticket can then be redeemed on-chain via the Vault.
 *
 * Usage: PRIVATE_KEY=0x... bun run src/withdraw.ts <amount_in_wei>
 *
 * Example:
 *   PRIVATE_KEY=0x... bun run src/withdraw.ts 1000000000000000000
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
  "Withdraw Tokens": [
    { name: "account", type: "address" },
    { name: "token", type: "address" },
    { name: "amount", type: "uint256" },
    { name: "timestamp", type: "uint256" },
  ],
};

async function main() {
  const amount = process.argv[2];
  if (!amount) {
    console.error("Usage: bun run src/withdraw.ts <amount_in_wei>");
    console.error("Example: bun run src/withdraw.ts 1000000000000000000");
    process.exit(1);
  }

  const wallet = getWallet();
  const account = wallet.address;

  console.log("[ComplianceShield] Withdrawal Request");
  console.log(`  Account: ${account}`);
  console.log(`  Token:   ${ADDRESSES.token}`);
  console.log(`  Amount:  ${amount} wei\n`);

  // compliance check before withdrawal
  console.log("[1/2] Compliance check");
  const client = getPublicClient();

  const isPaused = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "paused",
  });

  if (isPaused) {
    console.error("  [denied] Protocol is PAUSED — withdrawal blocked");
    process.exit(1);
  }

  const isBlocked = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "blocked",
    args: [account as `0x${string}`],
  });

  if (isBlocked) {
    console.error("  [denied] Your address is BLOCKED — withdrawal blocked");
    process.exit(1);
  }
  console.log("  Compliance checks passed");

  // request withdrawal ticket
  console.log("\n[2/2] Requesting withdrawal ticket");
  const timestamp = currentTimestamp();
  const message = { account, token: ADDRESSES.token, amount, timestamp };
  const auth = await signTypedData(wallet, EIP712_TYPES, message);

  const result = await postApi("/withdraw", { ...message, auth });

  console.log("\n[ok] Withdrawal ticket issued");
  console.log("  Redeem on-chain via the Vault contract within 1 hour.");
}

main().catch(console.error);
