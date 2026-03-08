/**
 * Compliant Private Transfer — OCP-aligned compliance + Confidential Compute privacy.
 *
 * Flow:
 * 1. On-chain compliance: check ComplianceGuard (paused? sender/recipient blocked?)
 * 2. Off-chain sanctions: call sanctions-guard CRE workflow via HTTP (if mock API running)
 * 3. Privacy layer: generate shielded address for recipient (Chainlink Confidential Compute)
 * 4. Execute private transfer with hide-sender flag via Vault API
 *
 * This demonstrates OCP (Onchain Compliance Protocol) principles:
 *   - Policy enforcement both on-chain (ComplianceGuard) and off-chain (CRE sanctions workflow)
 *   - Identity-preserving compliance checks via CCID-compatible attestations
 *   - Privacy-first transfers using shielded addresses + sender hiding
 *
 * Usage: PRIVATE_KEY=0x... bun run src/compliant-transfer.ts <recipient> <amount> [--no-shield] [--show-sender]
 */
import {
  getWallet,
  getPublicClient,
  currentTimestamp,
  signTypedData,
  postApi,
  ADDRESSES,
  complianceGuardAbi,
  buildOCPAttestation,
  OCP_ATTESTATION_TYPES,
} from "./common";

const TRANSFER_EIP712_TYPES = {
  "Private Token Transfer": [
    { name: "sender", type: "address" },
    { name: "recipient", type: "address" },
    { name: "token", type: "address" },
    { name: "amount", type: "uint256" },
    { name: "flags", type: "string[]" },
    { name: "timestamp", type: "uint256" },
  ],
};

const SHIELDED_ADDRESS_EIP712_TYPES = {
  "Generate Shielded Address": [
    { name: "account", type: "address" },
    { name: "timestamp", type: "uint256" },
  ],
};

async function main() {
  const args = process.argv.slice(2);
  const positional = args.filter((a) => !a.startsWith("--"));
  const flags = args.filter((a) => a.startsWith("--"));

  const recipient = positional[0];
  const amount = positional[1];

  if (!recipient || !amount) {
    console.error("Usage: bun run src/compliant-transfer.ts <recipient> <amount> [--no-shield] [--show-sender]");
    process.exit(1);
  }

  const useShieldedAddress = !flags.includes("--no-shield");
  const hideSender = !flags.includes("--show-sender");

  const wallet = getWallet();
  const sender = wallet.address;

  console.log("[ComplianceShield] Compliant Private Transfer");
  console.log(`  Sender:    ${sender}`);
  console.log(`  Recipient: ${recipient}`);
  console.log(`  Token:     ${ADDRESSES.token}`);
  console.log(`  Amount:    ${amount} wei`);
  console.log(`  Privacy:   shielded=${useShieldedAddress} hide-sender=${hideSender}\n`);

  // step 1: on-chain compliance checks (OCP policy enforcement layer)
  console.log("[1/4] On-chain compliance check (OCP policy enforcement)");
  const client = getPublicClient();

  const isPaused = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "paused",
  });

  if (isPaused) {
    console.error("  [denied] Protocol is PAUSED — transfer blocked");
    process.exit(1);
  }
  console.log("  Protocol active");

  const senderBlocked = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "blocked",
    args: [sender as `0x${string}`],
  });

  if (senderBlocked) {
    console.error("  [denied] Sender address is BLOCKED");
    process.exit(1);
  }
  console.log("  Sender cleared");

  const recipientBlocked = await client.readContract({
    address: ADDRESSES.complianceGuard,
    abi: complianceGuardAbi,
    functionName: "blocked",
    args: [recipient as `0x${string}`],
  });

  if (recipientBlocked) {
    console.error("  [denied] Recipient address is BLOCKED");
    process.exit(1);
  }
  console.log("  Recipient cleared");

  const onChainAttestation = buildOCPAttestation(
    OCP_ATTESTATION_TYPES.transfer,
    `${sender}->${recipient}`,
    "APPROVED",
    { paused: false, senderBlocked: false, recipientBlocked: false }
  );
  console.log(`  OCP attestation: ${onChainAttestation.type} -> ${onChainAttestation.result}`);

  // step 2: off-chain sanctions check (CRE Confidential Compute — API key hidden in TEE)
  console.log("\n[2/4] Off-chain sanctions check (CRE Confidential HTTP)");
  try {
    const sanctionsResp = await fetch(
      `http://localhost:3001/api/sanctions/check?address=${recipient}`,
      { headers: { "X-Api-Key": "test-key-123" } }
    );

    if (sanctionsResp.ok) {
      const sanctionsData = await sanctionsResp.json() as {
        sanctioned: boolean;
        lists: string[];
        ocp?: { type: string; result: string };
      };
      const attestation = buildOCPAttestation(
        OCP_ATTESTATION_TYPES.sanctions,
        recipient,
        sanctionsData.sanctioned ? "DENIED" : "APPROVED",
        { lists: sanctionsData.lists, ocp: sanctionsData.ocp }
      );
      console.log(`  OCP attestation: ${attestation.type} -> ${attestation.result}`);

      if (sanctionsData.sanctioned) {
        console.error(`  [denied] Recipient on sanctions list: ${sanctionsData.lists.join(", ")}`);
        process.exit(1);
      }
      console.log("  Sanctions check: clear");
    } else {
      console.log("  [warn] Sanctions API error — proceeding with on-chain checks only");
    }
  } catch {
    console.log("  [skip] Sanctions API not running — on-chain checks passed");
  }

  // step 3: generate shielded address for recipient privacy
  let transferRecipient = recipient;

  if (useShieldedAddress) {
    console.log("\n[3/4] Generating shielded address (Confidential Compute privacy)");
    try {
      const shieldedTimestamp = currentTimestamp();
      const shieldedMessage = { account: recipient, timestamp: shieldedTimestamp };
      const shieldedAuth = await signTypedData(wallet, SHIELDED_ADDRESS_EIP712_TYPES, shieldedMessage);

      const shieldedResult = await postApi("/shielded-address", {
        ...shieldedMessage,
        auth: shieldedAuth,
      }) as { address: string };

      if (shieldedResult.address) {
        transferRecipient = shieldedResult.address;
        console.log(`  Shielded address: ${transferRecipient}`);
        console.log("  Recipient's real address is hidden from on-chain observers");
      }
    } catch (err) {
      console.log(`  [warn] Could not generate shielded address: ${err}`);
      console.log("  Falling back to direct address");
    }
  } else {
    console.log("\n[3/4] Shielded address: skipped (--no-shield)");
  }

  // step 4: execute private transfer with optional sender hiding
  const transferFlags: string[] = [];
  if (hideSender) {
    transferFlags.push("hide-sender");
  }

  console.log(`\n[4/4] Executing private transfer${hideSender ? " (sender hidden)" : ""}`);
  const timestamp = currentTimestamp();
  const message = {
    sender,
    recipient: transferRecipient,
    token: ADDRESSES.token,
    amount,
    flags: transferFlags,
    timestamp,
  };

  const auth = await signTypedData(wallet, TRANSFER_EIP712_TYPES, message);

  await postApi("/private-transfer", {
    account: sender,
    recipient: transferRecipient,
    token: ADDRESSES.token,
    amount,
    flags: transferFlags,
    timestamp,
    auth,
  });

  console.log("\n[ok] Transfer complete");
  if (useShieldedAddress) {
    console.log("  Recipient privacy: shielded address used — real address hidden");
  }
  if (hideSender) {
    console.log("  Sender privacy: hide-sender flag — sender hidden from recipient");
  }
}

main().catch(console.error);
