import { useReadContracts } from "wagmi";
import { contracts } from "../addresses";
import { riskRegistryAbi } from "../abis";
import type { RiskScore, SanctionsCheck, ReserveHealth, RiskLevel } from "../../mock";

const EMPTY_RISK: RiskScore = { timestamp: 0, ethPrice: 0, btcPrice: 0, riskLevel: 0, drawdownBps: 0, alertTriggered: false };
const EMPTY_SANCTIONS: SanctionsCheck = { timestamp: 0, subject: "0x0", sanctioned: false, checkHash: "0x0" };
const EMPTY_RESERVE: ReserveHealth = { timestamp: 0, totalReserves: "0", totalLiabilities: "0", healthRatioBps: 0, undercollateralized: false };

export function useRiskRegistry() {
  const contract = { address: contracts.riskRegistry, abi: riskRegistryAbi } as const;

  const { data, isLoading } = useReadContracts({
    contracts: [
      { ...contract, functionName: "getLatestRiskScore" },
      { ...contract, functionName: "getLatestSanctionsCheck" },
      { ...contract, functionName: "getLatestReserveHealth" },
      { ...contract, functionName: "riskScoreCount" },
      { ...contract, functionName: "sanctionsCheckCount" },
      { ...contract, functionName: "reserveHealthCount" },
    ],
    query: { refetchInterval: 15_000 },
  });

  const [riskRaw, sanctionsRaw, reserveRaw, riskCount, sanctionsCount, reserveCount] = data ?? [];

  const latestRisk: RiskScore =
    riskRaw?.status === "success" && riskRaw.result
      ? {
          timestamp: Number(riskRaw.result.timestamp),
          ethPrice: Number(riskRaw.result.ethPrice),
          btcPrice: Number(riskRaw.result.btcPrice),
          riskLevel: Number(riskRaw.result.riskLevel) as RiskLevel,
          drawdownBps: Number(riskRaw.result.drawdownBps),
          alertTriggered: riskRaw.result.alertTriggered,
        }
      : EMPTY_RISK;

  const latestSanctions: SanctionsCheck =
    sanctionsRaw?.status === "success" && sanctionsRaw.result
      ? {
          timestamp: Number(sanctionsRaw.result.timestamp),
          subject: sanctionsRaw.result.subject as string,
          sanctioned: sanctionsRaw.result.sanctioned,
          checkHash: sanctionsRaw.result.checkHash as string,
        }
      : EMPTY_SANCTIONS;

  const latestReserve: ReserveHealth =
    reserveRaw?.status === "success" && reserveRaw.result
      ? {
          timestamp: Number(reserveRaw.result.timestamp),
          totalReserves: String(reserveRaw.result.totalReserves),
          totalLiabilities: String(reserveRaw.result.totalLiabilities),
          healthRatioBps: Number(reserveRaw.result.healthRatioBps),
          undercollateralized: reserveRaw.result.undercollateralized,
        }
      : EMPTY_RESERVE;

  return {
    latestRisk,
    latestSanctions,
    latestReserve,
    totalRiskScores: riskCount?.status === "success" ? Number(riskCount.result) : 0,
    totalSanctionsChecks: sanctionsCount?.status === "success" ? Number(sanctionsCount.result) : 0,
    totalReserveHealths: reserveCount?.status === "success" ? Number(reserveCount.result) : 0,
    isLoading,
  };
}

function useHistoryEntries<T>(
  functionName: "riskScores" | "sanctionsChecks" | "reserveHealths",
  count: number,
  totalCount: number,
  transform: (result: readonly unknown[]) => T,
): T[] {
  const start = Math.max(0, totalCount - count);
  const indices = Array.from({ length: Math.min(count, totalCount) }, (_, i) => start + i);

  const { data } = useReadContracts({
    contracts: indices.map((i) => ({
      address: contracts.riskRegistry,
      abi: riskRegistryAbi,
      functionName,
      args: [BigInt(i)],
    })),
    query: {
      enabled: totalCount > 0,
      refetchInterval: 15_000,
    },
  });

  if (!data || data.length === 0) return [];

  const results: T[] = [];
  for (const d of data) {
    if (d.status === "success" && d.result) {
      results.push(transform(d.result as readonly unknown[]));
    }
  }

  return results.reverse();
}

export function useRiskHistory(n: number) {
  const { totalRiskScores } = useRiskRegistry();

  return useHistoryEntries<RiskScore>(
    "riskScores",
    n,
    totalRiskScores,
    (r) => ({
      timestamp: Number(r[0]),
      ethPrice: Number(r[1]),
      btcPrice: Number(r[2]),
      riskLevel: Number(r[3]) as RiskLevel,
      drawdownBps: Number(r[4]),
      alertTriggered: r[5] as boolean,
    }),
  );
}

export function useSanctionsHistory(n: number) {
  const { totalSanctionsChecks } = useRiskRegistry();

  return useHistoryEntries<SanctionsCheck>(
    "sanctionsChecks",
    n,
    totalSanctionsChecks,
    (r) => ({
      timestamp: Number(r[0]),
      subject: r[1] as string,
      sanctioned: r[2] as boolean,
      checkHash: r[3] as string,
    }),
  );
}

export function useReserveHistory(n: number) {
  const { totalReserveHealths } = useRiskRegistry();

  return useHistoryEntries<ReserveHealth>(
    "reserveHealths",
    n,
    totalReserveHealths,
    (r) => ({
      timestamp: Number(r[0]),
      totalReserves: String(r[1]),
      totalLiabilities: String(r[2]),
      healthRatioBps: Number(r[3]),
      undercollateralized: r[4] as boolean,
    }),
  );
}
