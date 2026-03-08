/**
 * Populate RiskRegistry and ComplianceGuard with sample data for demo/testing.
 *
 * This script:
 * 1. Temporarily sets the forwarder address to the deployer so we can call onReport directly
 * 2. Records several risk scores, sanctions checks, and reserve health entries
 * 3. Blocks a test address on ComplianceGuard
 * 4. Restores the original forwarder address
 *
 * Usage: PRIVATE_KEY=0x... bun run src/populate-data.ts
 */
import { ethers } from "ethers";
import { getWallet, ADDRESSES, RPC_URL } from "./common";

const RISK_REGISTRY_ABI = [
  "function onReport(bytes calldata metadata, bytes calldata report) external",
  "function setForwarderAddress(address _forwarder) external",
  "function getForwarderAddress() external view returns (address)",
  "function riskScoreCount() external view returns (uint256)",
  "function sanctionsCheckCount() external view returns (uint256)",
  "function reserveHealthCount() external view returns (uint256)",
  "function owner() external view returns (address)",
];

const COMPLIANCE_GUARD_ABI = [
  "function onReport(bytes calldata metadata, bytes calldata report) external",
  "function setForwarderAddress(address _forwarder) external",
  "function getForwarderAddress() external view returns (address)",
  "function paused() external view returns (bool)",
  "function owner() external view returns (address)",
];

// Report type bytes (first byte of report)
const TYPE_RISK_SCORE = 1;
const TYPE_SANCTIONS_CHECK = 2;
const TYPE_RESERVE_HEALTH = 3;

// ComplianceGuard action types
const ACTION_BLOCK_ADDRESS = 3;

function encodeRiskScore(
  timestamp: number,
  ethPrice: bigint, // 8 decimals like Chainlink feeds
  btcPrice: bigint,
  riskLevel: number, // 0=safe, 1=elevated, 2=critical
  drawdownBps: number,
  alertTriggered: boolean
): string {
  const data = ethers.AbiCoder.defaultAbiCoder().encode(
    ["uint256", "int256", "int256", "uint8", "uint256", "bool"],
    [timestamp, ethPrice, btcPrice, riskLevel, drawdownBps, alertTriggered]
  );
  return ethers.concat([new Uint8Array([TYPE_RISK_SCORE]), data]);
}

function encodeSanctionsCheck(
  timestamp: number,
  subject: string,
  sanctioned: boolean,
  checkHash: string
): string {
  const data = ethers.AbiCoder.defaultAbiCoder().encode(
    ["uint256", "address", "bool", "bytes32"],
    [timestamp, subject, sanctioned, checkHash]
  );
  return ethers.concat([new Uint8Array([TYPE_SANCTIONS_CHECK]), data]);
}

function encodeReserveHealth(
  timestamp: number,
  totalReserves: bigint,
  totalLiabilities: bigint,
  healthRatioBps: number,
  undercollateralized: boolean
): string {
  const data = ethers.AbiCoder.defaultAbiCoder().encode(
    ["uint256", "uint256", "uint256", "uint256", "bool"],
    [timestamp, totalReserves, totalLiabilities, healthRatioBps, undercollateralized]
  );
  return ethers.concat([new Uint8Array([TYPE_RESERVE_HEALTH]), data]);
}

function encodeBlockAddress(account: string): string {
  const data = ethers.AbiCoder.defaultAbiCoder().encode(["address"], [account]);
  return ethers.concat([new Uint8Array([ACTION_BLOCK_ADDRESS]), data]);
}

// Empty metadata (no workflow validation needed when forwarder is us)
const EMPTY_METADATA = "0x" + "00".repeat(62); // 32 + 10 + 20 = 62 bytes

async function main() {
  const wallet = getWallet();
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const signer = wallet.connect(provider);

  console.log("[ComplianceShield] Populate On-Chain Data");
  console.log(`  Account: ${wallet.address}\n`);

  const registry = new ethers.Contract(ADDRESSES.riskRegistry, RISK_REGISTRY_ABI, signer);
  const guard = new ethers.Contract(ADDRESSES.complianceGuard, COMPLIANCE_GUARD_ABI, signer);

  // Verify ownership
  const registryOwner = await registry.owner();
  const guardOwner = await guard.owner();
  console.log(`  RiskRegistry owner: ${registryOwner}`);
  console.log(`  ComplianceGuard owner: ${guardOwner}`);

  if (registryOwner.toLowerCase() !== wallet.address.toLowerCase()) {
    console.error("  [error] You are not the RiskRegistry owner!");
    process.exit(1);
  }

  // Save original forwarder addresses
  const origRegistryForwarder = await registry.getForwarderAddress();
  const origGuardForwarder = await guard.getForwarderAddress();
  console.log(`  RiskRegistry forwarder: ${origRegistryForwarder}`);
  console.log(`  ComplianceGuard forwarder: ${origGuardForwarder}\n`);

  // Step 1: Temporarily set forwarder to our address
  console.log("[1/5] Setting forwarder to deployer address...");
  let tx = await registry.setForwarderAddress(wallet.address);
  await tx.wait();
  tx = await guard.setForwarderAddress(wallet.address);
  await tx.wait();
  console.log("  Done\n");

  // Step 2: Populate risk scores (10 entries over the past 10 hours)
  console.log("[2/5] Recording risk scores...");
  const now = Math.floor(Date.now() / 1000);
  const riskData = [
    { hoursAgo: 10, ethPrice: 248500000000n, btcPrice: 6832000000000n, risk: 0, drawdown: 120, alert: false },
    { hoursAgo: 9,  ethPrice: 247800000000n, btcPrice: 6815000000000n, risk: 0, drawdown: 150, alert: false },
    { hoursAgo: 8,  ethPrice: 245200000000n, btcPrice: 6780000000000n, risk: 0, drawdown: 280, alert: false },
    { hoursAgo: 7,  ethPrice: 241000000000n, btcPrice: 6720000000000n, risk: 1, drawdown: 450, alert: false },
    { hoursAgo: 6,  ethPrice: 238500000000n, btcPrice: 6690000000000n, risk: 1, drawdown: 580, alert: false },
    { hoursAgo: 5,  ethPrice: 235000000000n, btcPrice: 6650000000000n, risk: 1, drawdown: 720, alert: true },
    { hoursAgo: 4,  ethPrice: 239200000000n, btcPrice: 6710000000000n, risk: 1, drawdown: 510, alert: false },
    { hoursAgo: 3,  ethPrice: 243800000000n, btcPrice: 6760000000000n, risk: 0, drawdown: 320, alert: false },
    { hoursAgo: 2,  ethPrice: 246500000000n, btcPrice: 6800000000000n, risk: 0, drawdown: 200, alert: false },
    { hoursAgo: 1,  ethPrice: 249200000000n, btcPrice: 6845000000000n, risk: 0, drawdown: 100, alert: false },
  ];

  for (const d of riskData) {
    const report = encodeRiskScore(now - d.hoursAgo * 3600, d.ethPrice, d.btcPrice, d.risk, d.drawdown, d.alert);
    tx = await registry.onReport(EMPTY_METADATA, report);
    await tx.wait();
    process.stdout.write(".");
  }
  console.log(" Done (10 entries)\n");

  // Step 3: Populate sanctions checks
  console.log("[3/5] Recording sanctions checks...");
  const sanctionsData = [
    { hoursAgo: 8, subject: "0x1234567890abcdef1234567890abcdef12345678", sanctioned: false },
    { hoursAgo: 7, subject: "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef", sanctioned: true },
    { hoursAgo: 6, subject: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd", sanctioned: false },
    { hoursAgo: 5, subject: "0x9876543210fedcba9876543210fedcba98765432", sanctioned: false },
    { hoursAgo: 4, subject: "0xdeaddead00000000000000000000000000001234", sanctioned: true },
    { hoursAgo: 3, subject: "0x5555555555555555555555555555555555555555", sanctioned: false },
    { hoursAgo: 2, subject: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", sanctioned: false },
    { hoursAgo: 1, subject: "0x1111111111111111111111111111111111111111", sanctioned: false },
  ];

  for (const d of sanctionsData) {
    const checkHash = ethers.keccak256(ethers.toUtf8Bytes(`sanctions-check-${d.subject}-${d.hoursAgo}`));
    const report = encodeSanctionsCheck(now - d.hoursAgo * 3600, d.subject, d.sanctioned, checkHash);
    tx = await registry.onReport(EMPTY_METADATA, report);
    await tx.wait();
    process.stdout.write(".");
  }
  console.log(" Done (8 entries)\n");

  // Step 4: Populate reserve health (6 entries)
  console.log("[4/5] Recording reserve health...");
  const reserveData = [
    { hoursAgo: 6, reserves: ethers.parseEther("10500000"), liabilities: ethers.parseEther("10000000"), ratio: 10500, under: false },
    { hoursAgo: 5, reserves: ethers.parseEther("10300000"), liabilities: ethers.parseEther("10000000"), ratio: 10300, under: false },
    { hoursAgo: 4, reserves: ethers.parseEther("10100000"), liabilities: ethers.parseEther("10000000"), ratio: 10100, under: false },
    { hoursAgo: 3, reserves: ethers.parseEther("9800000"),  liabilities: ethers.parseEther("10000000"), ratio: 9800,  under: true },
    { hoursAgo: 2, reserves: ethers.parseEther("10200000"), liabilities: ethers.parseEther("10000000"), ratio: 10200, under: false },
    { hoursAgo: 1, reserves: ethers.parseEther("10400000"), liabilities: ethers.parseEther("10000000"), ratio: 10400, under: false },
  ];

  for (const d of reserveData) {
    const report = encodeReserveHealth(now - d.hoursAgo * 3600, d.reserves, d.liabilities, d.ratio, d.under);
    tx = await registry.onReport(EMPTY_METADATA, report);
    await tx.wait();
    process.stdout.write(".");
  }
  console.log(" Done (6 entries)\n");

  // Step 5: Block a test address on ComplianceGuard
  console.log("[5/5] Blocking test address on ComplianceGuard...");
  const blockReport = encodeBlockAddress("0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef");
  tx = await guard.onReport(EMPTY_METADATA, blockReport);
  await tx.wait();
  console.log("  Blocked: 0xdead...beef\n");

  // Restore original forwarder addresses
  console.log("[cleanup] Restoring original forwarder addresses...");
  tx = await registry.setForwarderAddress(origRegistryForwarder);
  await tx.wait();
  tx = await guard.setForwarderAddress(origGuardForwarder);
  await tx.wait();
  console.log("  Restored\n");

  // Verify
  const riskCount = await registry.riskScoreCount();
  const sanctionsCount = await registry.sanctionsCheckCount();
  const reserveCount = await registry.reserveHealthCount();
  const isPaused = await guard.paused();

  console.log("[result] On-chain data populated:");
  console.log(`  Risk scores:      ${riskCount}`);
  console.log(`  Sanctions checks: ${sanctionsCount}`);
  console.log(`  Reserve health:   ${reserveCount}`);
  console.log(`  Protocol paused:  ${isPaused}`);
}

main().catch(console.error);
