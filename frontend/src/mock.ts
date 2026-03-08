/** Types, constants and utility functions */

export const ADDRESSES = {
  riskRegistry: "0x18325E75fe862D93bEC029303cCe280EbD0DDef2",
  complianceGuard: "0xefC3837e4f568102AfbC053F5f71ab1BCC541d7d",
  token: "0x765157b939a1C417991b29003aC3ad81ae6BebB1",
  vault: "0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13",
  policyEngine: "0x81adA64b6a6730f65264689AD18c1c4da4394754",
};

export type RiskLevel = 0 | 1 | 2;
export const RISK_LABELS = ["SAFE", "ELEVATED", "CRITICAL"] as const;

export interface RiskScore {
  timestamp: number;
  ethPrice: number;
  btcPrice: number;
  riskLevel: RiskLevel;
  drawdownBps: number;
  alertTriggered: boolean;
}

export interface SanctionsCheck {
  timestamp: number;
  subject: string;
  sanctioned: boolean;
  checkHash: string;
}

export interface ReserveHealth {
  timestamp: number;
  totalReserves: string;
  totalLiabilities: string;
  healthRatioBps: number;
  undercollateralized: boolean;
}

export interface OCPAttestation {
  type: string;
  subject: string;
  approved: boolean;
  timestamp: number;
  dataHash: string;
}

export interface EventLogEntry {
  id: string;
  type: "risk" | "sanctions" | "reserve" | "pause" | "unpause" | "block" | "ocp";
  timestamp: number;
  summary: string;
  txHash: string;
}

export interface Transaction {
  id: string;
  type: "deposit" | "transfer" | "withdrawal";
  amount: string;
  from: string;
  to: string;
  timestamp: number;
  flags: string[];
}

/** Format a wei amount to token units */
export function formatTokens(wei: string): string {
  const n = Number(wei) / 1e18;
  return n % 1 === 0 ? n.toFixed(0) : n.toFixed(2);
}

/** Format a price from 8-decimal int to USD */
export function formatUsd(price: number): string {
  return "$" + (price / 1e8).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Truncate an address */
export function truncAddr(addr: string): string {
  if (addr.length <= 12) return addr;
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

/** Relative time from timestamp */
export function timeAgo(ts: number): string {
  const diff = Math.floor(Date.now() / 1000) - ts;
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
