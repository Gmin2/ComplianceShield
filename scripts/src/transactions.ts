/**
 * List private transaction history — shows deposits, transfers, and withdrawals.
 *
 * Usage: PRIVATE_KEY=0x... bun run src/transactions.ts [limit]
 */
import {
  getWallet,
  currentTimestamp,
  signTypedData,
  postApi,
} from "./common";

const EIP712_TYPES = {
  "List Transactions": [
    { name: "account", type: "address" },
    { name: "timestamp", type: "uint256" },
    { name: "cursor", type: "string" },
    { name: "limit", type: "uint256" },
  ],
};

async function main() {
  const wallet = getWallet();
  const account = wallet.address;
  const timestamp = currentTimestamp();
  const limit = parseInt(process.argv[2] ?? "10", 10);

  console.log("[ComplianceShield] Transaction History");
  console.log(`  Account: ${account}\n`);

  const message = { account, timestamp, cursor: "", limit };
  const auth = await signTypedData(wallet, EIP712_TYPES, message);

  await postApi("/transactions", { account, timestamp, auth, limit });
}

main().catch(console.error);
