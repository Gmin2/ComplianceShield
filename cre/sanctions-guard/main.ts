import {
  HTTPCapability,
  ConfidentialHTTPClient,
  EVMClient,
  handler,
  Runner,
  type Runtime,
  type HTTPPayload,
  getNetwork,
  hexToBase64,
  bytesToHex,
  TxStatus,
  decodeJson,
  ok,
} from "@chainlink/cre-sdk";
import {
  encodeAbiParameters,
  parseAbiParameters,
  keccak256,
  toHex,
} from "viem";

/** Configuration for the Sanctions Guard workflow */
export type Config = {
  evms: Array<{
    chainSelectorName: string;
    riskRegistryAddress: string;
    complianceGuardAddress: string;
    gasLimit: string;
  }>;
  sanctionsApiUrl: string;
  owner: string;
};

/** Incoming HTTP payload for a transfer check request */
type SanctionsPayload = {
  address: string;
  token: string;
  amount: string;
  action: string;
};

/** Response from the sanctions API */
type SanctionsApiResponse = {
  address: string;
  sanctioned: boolean;
  lists: string[];
  timestamp: number;
};

/**
 * HTTP trigger handler for the Sanctions Guard workflow.
 *
 * Flow:
 * 1. Parse incoming transfer check request
 * 2. Query sanctions API via Confidential HTTP (API key hidden in TEE)
 * 3. Write sanctions check attestation to RiskRegistry
 * 4. If sanctioned — block the address on ComplianceGuard
 */
export const onHttpTrigger = (
  runtime: Runtime<Config>,
  payload: HTTPPayload
): string => {
  if (!payload.input || payload.input.length === 0) {
    return "Empty request";
  }

  runtime.log("ComplianceShield: Sanctions Guard");

  // step 1: parse the incoming payload
  const inputData = decodeJson(payload.input) as SanctionsPayload;
  runtime.log(`[Step 1] Checking address: ${inputData.address}`);
  runtime.log(`  Action: ${inputData.action}, Token: ${inputData.token}, Amount: ${inputData.amount}`);

  // step 2: call sanctions API via Confidential HTTP (API key hidden in TEE)
  runtime.log("[Step 2] Querying sanctions API (Confidential HTTP)...");
  const confHTTPClient = new ConfidentialHTTPClient();

  const response = confHTTPClient
    .sendRequest(runtime, {
      vaultDonSecrets: [
        { key: "sanctionsApiKey", owner: runtime.config.owner },
      ],
      request: {
        url: `${runtime.config.sanctionsApiUrl}/api/sanctions/check?address=${inputData.address}`,
        method: "GET",
        multiHeaders: {
          // secret reference — replaced inside TEE at runtime
          "X-Api-Key": { values: ["{{.sanctionsApiKey}}"] },
        },
      },
    })
    .result();

  if (!ok(response)) {
    throw new Error(`Sanctions API failed with status: ${response.statusCode}`);
  }

  // parse the response body
  const bodyText = new TextDecoder().decode(response.body);
  const apiResult = JSON.parse(bodyText) as SanctionsApiResponse;
  runtime.log(`  Result: sanctioned=${apiResult.sanctioned}, lists=${JSON.stringify(apiResult.lists)}`);

  // initialize EVM client
  const network = getNetwork({
    chainFamily: "evm",
    chainSelectorName: runtime.config.evms[0].chainSelectorName,
    isTestnet: true,
  });
  if (!network) throw new Error("Network not found");

  const evmClient = new EVMClient(network.chainSelector.selector);

  // step 3: write sanctions check attestation to RiskRegistry
  runtime.log("[Step 3] Writing sanctions check to RiskRegistry...");
  const timestamp = BigInt(Math.floor(Date.now() / 1000));
  // deterministic hash of this particular check
  const checkHash = keccak256(toHex(`${inputData.address}:${inputData.action}:${timestamp}`));

  // encode: reportType=2 (sanctions check) + payload
  const reportPayload = encodeAbiParameters(
    parseAbiParameters("uint8 reportType, uint256 timestamp, address subject, bool sanctioned, bytes32 checkHash"),
    [2, timestamp, inputData.address as `0x${string}`, apiResult.sanctioned, checkHash]
  );

  const reportResponse = runtime
    .report({
      encodedPayload: hexToBase64(reportPayload),
      encoderName: "evm",
      signingAlgo: "ecdsa",
      hashingAlgo: "keccak256",
    })
    .result();

  const writeResult = evmClient
    .writeReport(runtime, {
      receiver: runtime.config.evms[0].riskRegistryAddress,
      report: reportResponse,
      gasConfig: { gasLimit: runtime.config.evms[0].gasLimit },
    })
    .result();

  if (writeResult.txStatus === TxStatus.SUCCESS) {
    const txHash = bytesToHex(writeResult.txHash || new Uint8Array(32));
    runtime.log(`  [SUCCESS] Sanctions check recorded: ${txHash}`);
  }

  // step 4: if sanctioned — block address on ComplianceGuard
  if (apiResult.sanctioned) {
    runtime.log("[Step 4] SANCTIONED ADDRESS - Blocking via ComplianceGuard...");

    const blockPayload = encodeAbiParameters(
      parseAbiParameters("uint8 actionType, address account"),
      [3, inputData.address as `0x${string}`]
    );

    const blockReport = runtime
      .report({
        encodedPayload: hexToBase64(blockPayload),
        encoderName: "evm",
        signingAlgo: "ecdsa",
        hashingAlgo: "keccak256",
      })
      .result();

    evmClient
      .writeReport(runtime, {
        receiver: runtime.config.evms[0].complianceGuardAddress,
        report: blockReport,
        gasConfig: { gasLimit: runtime.config.evms[0].gasLimit },
      })
      .result();

    runtime.log("  [SUCCESS] Address BLOCKED");
    return "DENIED";
  }

  runtime.log("[Step 4] Address is clean - transfer APPROVED");
  return "APPROVED";
};

/** Initializes the Sanctions Guard workflow with an HTTP trigger */
export const initWorkflow = (config: Config) => {
  const http = new HTTPCapability();

  return [
    handler(
      http.trigger({ authorizedKeys: [] }),
      onHttpTrigger
    ),
  ];
};

/** Main entry point */
export async function main() {
  const runner = await Runner.newRunner<Config>();
  await runner.run(initWorkflow);
}
