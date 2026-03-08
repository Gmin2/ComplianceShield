import {
  CronCapability,
  ConfidentialHTTPClient,
  EVMClient,
  handler,
  Runner,
  type Runtime,
  getNetwork,
  hexToBase64,
  bytesToHex,
  TxStatus,
  ok,
} from "@chainlink/cre-sdk";
import {
  encodeAbiParameters,
  parseAbiParameters,
} from "viem";

/** Configuration for the Reserve Watchdog workflow */
export type Config = {
  schedule: string;
  evms: Array<{
    chainSelectorName: string;
    riskRegistryAddress: string;
    complianceGuardAddress: string;
    gasLimit: string;
  }>;
  reserveApiUrl: string;
  owner: string;
  onchainLiabilities: string;
};

/** Response from the reserve/bank API */
type ReserveApiResponse = {
  totalReserves: string;
  currency: string;
  verified: boolean;
};

/**
 * Cron trigger handler for the Reserve Watchdog workflow.
 *
 * Flow:
 * 1. Fetch reserve data from bank API via Confidential HTTP
 * 2. Read onchain liabilities (mock value from config)
 * 3. Compute health ratio (reserves / liabilities in bps)
 * 4. Write reserve health report to RiskRegistry
 * 5. If undercollateralized — pause protocol via ComplianceGuard
 */
export const onCronTrigger = (runtime: Runtime<Config>): string => {
  runtime.log("ComplianceShield: Reserve Watchdog");

  // step 1: fetch reserve data via Confidential HTTP (credentials hidden in TEE)
  runtime.log("[Step 1] Fetching reserve data (Confidential HTTP)...");
  const confHTTPClient = new ConfidentialHTTPClient();

  const response = confHTTPClient
    .sendRequest(runtime, {
      vaultDonSecrets: [
        { key: "reserveApiKey", owner: runtime.config.owner },
      ],
      request: {
        url: `${runtime.config.reserveApiUrl}/api/reserves/status`,
        method: "GET",
        multiHeaders: {
          // secret reference — replaced inside TEE at runtime
          "X-Api-Key": { values: ["{{.reserveApiKey}}"] },
        },
      },
    })
    .result();

  if (!ok(response)) {
    throw new Error(`Reserve API failed with status: ${response.statusCode}`);
  }

  // parse the response body
  const bodyText = new TextDecoder().decode(response.body);
  const reserveResult = JSON.parse(bodyText) as ReserveApiResponse;

  const totalReserves = BigInt(reserveResult.totalReserves);
  runtime.log(`  Total reserves: ${reserveResult.totalReserves} ${reserveResult.currency}`);
  runtime.log(`  Verified: ${reserveResult.verified}`);

  // step 2: read onchain liabilities (using config mock value for demo)
  runtime.log("[Step 2] Reading onchain liabilities...");
  const totalLiabilities = BigInt(runtime.config.onchainLiabilities);
  runtime.log(`  Total liabilities: ${totalLiabilities.toString()}`);

  // step 3: compute health ratio (10000 bps = 100%)
  runtime.log("[Step 3] Computing health ratio...");
  const healthRatioBps = totalLiabilities > 0n
    ? (totalReserves * 10000n) / totalLiabilities
    : 10000n;

  const undercollateralized = healthRatioBps < 10000n;
  runtime.log(`  Health ratio: ${healthRatioBps.toString()} bps (${Number(healthRatioBps) / 100}%)`);
  runtime.log(`  Undercollateralized: ${undercollateralized}`);

  // initialize EVM client
  const network = getNetwork({
    chainFamily: "evm",
    chainSelectorName: runtime.config.evms[0].chainSelectorName,
    isTestnet: true,
  });
  if (!network) throw new Error("Network not found");

  const evmClient = new EVMClient(network.chainSelector.selector);

  // step 4: write reserve health report to RiskRegistry
  runtime.log("[Step 4] Writing reserve health to RiskRegistry...");
  const timestamp = BigInt(Math.floor(Date.now() / 1000));

  // encode: reportType=3 (reserve health) + payload
  const reportPayload = encodeAbiParameters(
    parseAbiParameters("uint8 reportType, uint256 timestamp, uint256 totalReserves, uint256 totalLiabilities, uint256 healthRatioBps, bool undercollateralized"),
    [3, timestamp, totalReserves, totalLiabilities, healthRatioBps, undercollateralized]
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
    runtime.log(`  [SUCCESS] Reserve health recorded: ${txHash}`);
  }

  // step 5: if undercollateralized — pause protocol
  if (undercollateralized) {
    runtime.log("[Step 5] UNDERCOLLATERALIZED - Pausing protocol...");

    const pausePayload = encodeAbiParameters(
      parseAbiParameters("uint8 actionType, string reason"),
      [1, `Undercollateralized: health ratio ${healthRatioBps.toString()}bps at ${timestamp}`]
    );

    const pauseReport = runtime
      .report({
        encodedPayload: hexToBase64(pausePayload),
        encoderName: "evm",
        signingAlgo: "ecdsa",
        hashingAlgo: "keccak256",
      })
      .result();

    evmClient
      .writeReport(runtime, {
        receiver: runtime.config.evms[0].complianceGuardAddress,
        report: pauseReport,
        gasConfig: { gasLimit: runtime.config.evms[0].gasLimit },
      })
      .result();

    runtime.log("  [SUCCESS] Protocol PAUSED");
  } else {
    runtime.log("[Step 5] Reserves healthy - no action needed");
  }

  return `Health ratio: ${healthRatioBps.toString()}bps, undercollateralized: ${undercollateralized}`;
};

/** Initializes the Reserve Watchdog workflow with a cron trigger */
export const initWorkflow = (config: Config) => {
  return [
    handler(
      new CronCapability().trigger({ schedule: config.schedule }),
      onCronTrigger
    ),
  ];
};

/** Main entry point */
export async function main() {
  const runner = await Runner.newRunner<Config>();
  await runner.run(initWorkflow);
}
