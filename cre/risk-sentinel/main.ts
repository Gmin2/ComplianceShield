import {
  CronCapability,
  EVMClient,
  handler,
  Runner,
  type Runtime,
  getNetwork,
  encodeCallMsg,
  bytesToHex,
  prepareReportRequest,
  TxStatus,
  LAST_FINALIZED_BLOCK_NUMBER,
} from "@chainlink/cre-sdk";
import {
  type Address,
  encodeFunctionData,
  decodeFunctionResult,
  encodeAbiParameters,
  parseAbiParameters,
  zeroAddress,
} from "viem";

/** Configuration for the Risk Sentinel workflow */
export type Config = {
  schedule: string;
  evms: Array<{
    chainSelectorName: string;
    riskRegistryAddress: string;
    complianceGuardAddress: string;
    gasLimit: string;
    ethFeedAddress: string;
    btcFeedAddress: string;
  }>;
  elevatedDrawdownBps: number;
  criticalDrawdownBps: number;
  previousEthPrice: number;
  previousBtcPrice: number;
};

/** Chainlink price feed ABI — latestRoundData only */
const priceFeedAbi = [
  {
    name: "latestRoundData",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "roundId", type: "uint80" },
      { name: "answer", type: "int256" },
      { name: "startedAt", type: "uint256" },
      { name: "updatedAt", type: "uint256" },
      { name: "answeredInRound", type: "uint80" },
    ],
  },
] as const;

/**
 * Fetches latest price from a Chainlink Data Feed contract.
 * Returns the answer (int256, 8 decimals for USD pairs).
 */
function fetchPrice(
  runtime: Runtime<Config>,
  evmClient: InstanceType<typeof EVMClient>,
  feedAddress: Address
): bigint {
  const callData = encodeFunctionData({
    abi: priceFeedAbi,
    functionName: "latestRoundData",
    args: [],
  });

  const result = evmClient
    .callContract(runtime, {
      call: encodeCallMsg({
        from: zeroAddress,
        to: feedAddress,
        data: callData,
      }),
      blockNumber: LAST_FINALIZED_BLOCK_NUMBER,
    })
    .result();

  const tuple = decodeFunctionResult({
    abi: priceFeedAbi,
    functionName: "latestRoundData",
    data: bytesToHex(result.data),
  }) as [bigint, bigint, bigint, bigint, bigint];

  // tuple[1] = answer
  return tuple[1];
}

/**
 * Cron trigger handler for the Risk Sentinel workflow.
 *
 * Flow:
 * 1. Fetch ETH/USD + BTC/USD from Chainlink Data Feeds
 * 2. Compute drawdown from baselines, determine risk level
 * 3. Write risk score report to RiskRegistry via CRE report
 * 4. If critical — pause protocol via ComplianceGuard
 */
export const onCronTrigger = (runtime: Runtime<Config>): string => {
  runtime.log("ComplianceShield: Risk Sentinel");

  const evmConfig = runtime.config.evms[0];
  const network = getNetwork({
    chainFamily: "evm",
    chainSelectorName: evmConfig.chainSelectorName,
    isTestnet: true,
  });
  if (!network) throw new Error("Network not found");

  const evmClient = new EVMClient(network.chainSelector.selector);

  // step 1: fetch prices
  runtime.log("[Step 1] Fetching prices...");
  const ethPrice = fetchPrice(runtime, evmClient, evmConfig.ethFeedAddress as Address);
  const btcPrice = fetchPrice(runtime, evmClient, evmConfig.btcFeedAddress as Address);

  const ethUsd = Number(ethPrice) / 1e8;
  const btcUsd = Number(btcPrice) / 1e8;
  runtime.log(`ETH/USD: $${ethUsd.toFixed(2)}, BTC/USD: $${btcUsd.toFixed(2)}`);

  // step 2: compute drawdown and risk level
  const ethDrawdown = runtime.config.previousEthPrice > 0
    ? Math.max(0, Math.round((1 - Number(ethPrice) / runtime.config.previousEthPrice) * 10000))
    : 0;
  const btcDrawdown = runtime.config.previousBtcPrice > 0
    ? Math.max(0, Math.round((1 - Number(btcPrice) / runtime.config.previousBtcPrice) * 10000))
    : 0;
  const maxDrawdown = Math.max(ethDrawdown, btcDrawdown);

  // 0=safe, 1=elevated, 2=critical
  let riskLevel = 0;
  if (maxDrawdown >= runtime.config.criticalDrawdownBps) {
    riskLevel = 2;
  } else if (maxDrawdown >= runtime.config.elevatedDrawdownBps) {
    riskLevel = 1;
  }

  const riskLabels = ["SAFE", "ELEVATED", "CRITICAL"];
  runtime.log(`[Step 2] Drawdown: ${maxDrawdown}bps, Risk: ${riskLabels[riskLevel]}`);

  // step 3: encode report and write to RiskRegistry
  runtime.log("[Step 3] Writing risk score to RiskRegistry...");
  const timestamp = BigInt(Math.floor(Date.now() / 1000));

  // build report payload: type byte (1) + abi-encoded data
  const innerData = encodeAbiParameters(
    parseAbiParameters("uint256, int256, int256, uint8, uint256, bool"),
    [timestamp, ethPrice, btcPrice, riskLevel, BigInt(maxDrawdown), riskLevel === 2]
  );
  // prepend type byte 0x01
  const reportBytes = ("0x01" + innerData.slice(2)) as `0x${string}`;

  const report = runtime.report(prepareReportRequest(reportBytes)).result();

  const writeResult = evmClient
    .writeReport(runtime, {
      receiver: evmConfig.riskRegistryAddress,
      report,
    })
    .result();

  if (writeResult.txStatus === TxStatus.SUCCESS) {
    runtime.log("[SUCCESS] Risk score written");
  }

  // step 4: if critical — pause protocol via ComplianceGuard
  if (riskLevel === 2) {
    runtime.log("[Step 4] CRITICAL - Pausing protocol...");

    const pauseData = encodeAbiParameters(
      parseAbiParameters("string"),
      [`Critical risk: drawdown ${maxDrawdown}bps`]
    );
    const pauseBytes = ("0x01" + pauseData.slice(2)) as `0x${string}`;
    const pauseReport = runtime.report(prepareReportRequest(pauseBytes)).result();

    evmClient
      .writeReport(runtime, {
        receiver: evmConfig.complianceGuardAddress,
        report: pauseReport,
      })
      .result();

    runtime.log("[SUCCESS] Protocol PAUSED");
  } else {
    runtime.log("[Step 4] Risk acceptable - no action");
  }

  return JSON.stringify({
    riskLevel: riskLabels[riskLevel],
    drawdownBps: maxDrawdown,
    ethUsd,
    btcUsd,
  });
};

/** Initializes the Risk Sentinel workflow with a cron trigger */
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
