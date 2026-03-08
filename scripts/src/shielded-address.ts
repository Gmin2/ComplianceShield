/**
 * Generate a shielded address using Chainlink Confidential Compute.
 *
 * Shielded addresses provide recipient privacy:
 *   - Computationally infeasible to link back to the owner without the server's key
 *   - Unlimited addresses per account, unlinkable to each other
 *   - Standard 20-byte format — looks like a regular Ethereum address
 *   - Automatic resolution: senders transfer to shielded address, server credits real account
 *
 * Usage: PRIVATE_KEY=0x... bun run src/shielded-address.ts
 */
import {
  getWallet,
  currentTimestamp,
  signTypedData,
  postApi,
} from "./common";

const EIP712_TYPES = {
  "Generate Shielded Address": [
    { name: "account", type: "address" },
    { name: "timestamp", type: "uint256" },
  ],
};

async function main() {
  const wallet = getWallet();
  const account = wallet.address;

  console.log("[ComplianceShield] Shielded Address Generator");
  console.log(`  Account: ${account}\n`);

  console.log("[1/1] Requesting shielded address from Confidential Compute");
  const timestamp = currentTimestamp();
  const message = { account, timestamp };
  const auth = await signTypedData(wallet, EIP712_TYPES, message);

  const result = await postApi("/shielded-address", { ...message, auth }) as { address: string };

  if (result.address) {
    console.log(`\n[ok] Shielded address generated`);
    console.log(`  Address: ${result.address}`);
    console.log("  Share this address with senders — your real address stays private.");
    console.log("  Funds sent here are automatically credited to your account.");
  }
}

main().catch(console.error);
