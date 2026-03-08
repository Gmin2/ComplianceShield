import { ethers } from "ethers";
import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";

/** Vault API base URL */
export const API_BASE_URL = "https://convergence2026-token-api.cldev.cloud";

/** EIP-712 domain for the private token API */
export const EIP712_DOMAIN = {
  name: "CompliantPrivateTokenDemo",
  version: "0.0.1",
  chainId: 11155111,
  verifyingContract: "0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13" as `0x${string}`,
};

/** Deployed contract addresses */
export const ADDRESSES = {
  vault: "0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13" as `0x${string}`,
  token: "0x765157b939a1C417991b29003aC3ad81ae6BebB1" as `0x${string}`,
  policyEngine: "0x81adA64b6a6730f65264689AD18c1c4da4394754" as `0x${string}`,
  riskRegistry: "0x18325E75fe862D93bEC029303cCe280EbD0DDef2" as `0x${string}`,
  complianceGuard: "0xefC3837e4f568102AfbC053F5f71ab1BCC541d7d" as `0x${string}`,
};

/** Sepolia RPC URL */
export const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

/** Get an ethers Wallet from the PRIVATE_KEY environment variable */
export function getWallet(envVar = "PRIVATE_KEY"): ethers.Wallet {
  const privateKey = process.env[envVar];
  if (!privateKey) {
    console.error(`Error: ${envVar} environment variable is not set.`);
    process.exit(1);
  }
  return new ethers.Wallet(privateKey);
}

/** Get a viem public client for reading on-chain state */
export function getPublicClient() {
  return createPublicClient({
    chain: sepolia,
    transport: http(RPC_URL),
  });
}

/** Get current timestamp in seconds */
export function currentTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

/** Sign EIP-712 typed data */
export async function signTypedData(
  wallet: ethers.Wallet,
  types: Record<string, ethers.TypedDataField[]>,
  message: Record<string, unknown>
): Promise<string> {
  return wallet.signTypedData(EIP712_DOMAIN, types, message);
}

/** POST a JSON body to the private token API */
export async function postApi(
  endpoint: string,
  body: Record<string, unknown>
): Promise<unknown> {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log(`  POST ${url}`);

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error(`  Error (${response.status}): ${JSON.stringify(data)}`);
    throw new Error(`API call failed: ${response.status}`);
  }

  console.log(`  Response: ${JSON.stringify(data, null, 2)}`);
  return data;
}

/**
 * OCP (Onchain Compliance Protocol) attestation types.
 * Aligns with Chainlink's compliance standard — CCID-compatible attestation schemas.
 */
export const OCP_ATTESTATION_TYPES = {
  sanctions: "OCP_SANCTIONS_CHECK",
  risk: "OCP_RISK_ASSESSMENT",
  reserve: "OCP_RESERVE_HEALTH",
  transfer: "OCP_TRANSFER_CLEARANCE",
} as const;

export interface OCPAttestation {
  type: string;
  subject: string;
  timestamp: number;
  result: "APPROVED" | "DENIED" | "FLAGGED";
  confidence: number;
  source: string;
  details: Record<string, unknown>;
}

/** Build a standardized OCP attestation object */
export function buildOCPAttestation(
  type: string,
  subject: string,
  result: OCPAttestation["result"],
  details: Record<string, unknown> = {}
): OCPAttestation {
  return {
    type,
    subject,
    timestamp: currentTimestamp(),
    result,
    confidence: 1.0,
    source: "ComplianceShield/CRE",
    details,
  };
}

/** ComplianceGuard ABI — just the functions we need */
export const complianceGuardAbi = [
  {
    name: "paused",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    name: "blocked",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    name: "checkTransferAllowed",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
    ],
    outputs: [],
  },
] as const;
