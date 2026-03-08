import { motion } from 'motion/react';
import { Activity, Landmark, TrendingDown } from 'lucide-react';
import { RISK_LABELS, formatUsd, timeAgo } from '../mock';
import type { RiskLevel } from '../mock';
import { useRiskRegistry, useRiskHistory, useReserveHistory } from '../web3/hooks/useRiskRegistry';

const riskColors: Record<RiskLevel, string> = { 0: "text-emerald-400", 1: "text-amber-400", 2: "text-red-400" };
const riskBarColors: Record<RiskLevel, string> = { 0: "bg-emerald-400", 1: "bg-amber-400", 2: "bg-red-400" };

function BarRow({ label, value, max, color, sub }: { label: string; value: number; max: number; color: string; sub?: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-4 py-2">
      <span className="font-mono text-[12px] font-medium text-white/55 w-14 shrink-0 text-right">{label}</span>
      <div className="flex-1 h-3 bg-white/[0.04] border border-white/[0.06] relative">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
          className={`absolute inset-y-0 left-0 ${color}`}
          style={{ opacity: 0.6 }}
        />
      </div>
      <span className="font-mono text-[12px] text-white/65 w-16 shrink-0">{sub || `${value} bps`}</span>
    </div>
  );
}

export function Risk() {
  const { latestRisk, latestReserve, isLoading } = useRiskRegistry();
  const riskHistory = useRiskHistory(10);
  const reserveHistory = useReserveHistory(6);

  const reversedRisk = [...riskHistory].reverse();
  const reversedReserve = [...reserveHistory].reverse();

  if (isLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <span className="font-mono text-[13px] text-white/40 tracking-widest animate-pulse">LOADING...</span>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="px-6 py-6 border-b border-grid border-white/15">
        <h1 className="font-mono text-[14px] font-medium tracking-[0.2em] uppercase text-white/70">[ RISK MONITOR ]</h1>
        <p className="font-sans text-[15px] text-white/60 mt-1">Risk analytics & reserve health tracking</p>
      </div>

      {/* Current risk score card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-grid border-white/15">
        <div className="border-b lg:border-b-0 lg:border-r border-grid border-white/15 px-6 py-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-3.5 h-3.5 text-white/60" strokeWidth={1.5} />
            <span className="font-mono text-[12px] font-medium tracking-widest text-white/65">CURRENT RISK SCORE</span>
          </div>

          {latestRisk.timestamp > 0 ? (
            <>
              <div className="flex items-baseline gap-4 mb-4">
                <span className={`font-mono text-5xl tracking-tighter ${riskColors[latestRisk.riskLevel]}`}>
                  {RISK_LABELS[latestRisk.riskLevel]}
                </span>
                <span className="font-mono text-[13px] text-white/55">{timeAgo(latestRisk.timestamp)}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-1">ETH/USD</div>
                  <div className="font-mono text-[15px] text-white/75">{formatUsd(latestRisk.ethPrice)}</div>
                </div>
                <div className="border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-1">BTC/USD</div>
                  <div className="font-mono text-[15px] text-white/75">{formatUsd(latestRisk.btcPrice)}</div>
                </div>
                <div className="border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-1">DRAWDOWN</div>
                  <div className="font-mono text-[15px] text-white/75">{latestRisk.drawdownBps} bps</div>
                </div>
                <div className="border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-1">ALERT</div>
                  <div className={`font-mono text-[15px] ${latestRisk.alertTriggered ? "text-red-400" : "text-white/75"}`}>
                    {latestRisk.alertTriggered ? "TRIGGERED" : "NONE"}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="font-mono text-[14px] text-white/30">No risk data recorded yet</div>
          )}
        </div>

        {/* Reserve health card */}
        <div className="px-6 py-6">
          <div className="flex items-center gap-2 mb-4">
            <Landmark className="w-3.5 h-3.5 text-white/60" strokeWidth={1.5} />
            <span className="font-mono text-[12px] font-medium tracking-widest text-white/65">RESERVE HEALTH</span>
          </div>

          {latestReserve.timestamp > 0 ? (
            <>
              <div className="flex items-baseline gap-4 mb-4">
                <span className={`font-mono text-5xl tracking-tighter ${latestReserve.undercollateralized ? "text-red-400" : "text-emerald-400"}`}>
                  {(latestReserve.healthRatioBps / 100).toFixed(1)}%
                </span>
                <span className="font-mono text-[13px] text-white/55">{timeAgo(latestReserve.timestamp)}</span>
              </div>

              <div className="mb-4">
                <div className="h-4 bg-white/[0.04] border border-white/[0.06] relative">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((latestReserve.healthRatioBps / 15000) * 100, 100)}%` }}
                    transition={{ duration: 0.8 }}
                    className={`absolute inset-y-0 left-0 ${latestReserve.undercollateralized ? "bg-red-400/50" : "bg-emerald-400/40"}`}
                  />
                  <div className="absolute top-0 bottom-0 border-r border-white/30 border-dashed" style={{ left: `${(10000 / 15000) * 100}%` }} />
                  <span className="absolute font-mono text-[7px] text-white/50" style={{ left: `${(10000 / 15000) * 100}%`, top: -14 }}>100%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-1">RESERVES</div>
                  <div className="font-mono text-[15px] text-white/75">${(Number(latestReserve.totalReserves) / 1e9).toFixed(0)}B</div>
                </div>
                <div className="border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-1">LIABILITIES</div>
                  <div className="font-mono text-[15px] text-white/75">${(Number(latestReserve.totalLiabilities) / 1e9).toFixed(0)}B</div>
                </div>
              </div>
            </>
          ) : (
            <div className="font-mono text-[14px] text-white/30">No reserve data recorded yet</div>
          )}
        </div>
      </div>

      {/* Risk history chart */}
      <div className="border-b border-grid border-white/15">
        <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-3.5 h-3.5 text-white/60" strokeWidth={1.5} />
            <span className="font-mono text-[13px] font-medium tracking-widest text-white/75">RISK SCORE HISTORY</span>
          </div>
        </div>
        <div className="px-6 py-6">
          {reversedRisk.length > 0 ? (
            reversedRisk.map((score, i) => (
              <BarRow
                key={i}
                label={timeAgo(score.timestamp)}
                value={score.drawdownBps}
                max={2000}
                color={riskBarColors[score.riskLevel]}
                sub={RISK_LABELS[score.riskLevel]}
              />
            ))
          ) : (
            <div className="font-mono text-[13px] text-white/25 py-4">No risk history recorded</div>
          )}
        </div>
      </div>

      {/* Reserve history chart */}
      <div className="border-b border-grid border-white/15">
        <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <Landmark className="w-3.5 h-3.5 text-white/60" strokeWidth={1.5} />
            <span className="font-mono text-[13px] font-medium tracking-widest text-white/75">RESERVE HEALTH HISTORY</span>
          </div>
        </div>
        <div className="px-6 py-6">
          {reversedReserve.length > 0 ? (
            reversedReserve.map((health, i) => (
              <BarRow
                key={i}
                label={timeAgo(health.timestamp)}
                value={health.healthRatioBps}
                max={15000}
                color={health.undercollateralized ? "bg-red-400" : "bg-emerald-400"}
                sub={`${(health.healthRatioBps / 100).toFixed(1)}%`}
              />
            ))
          ) : (
            <div className="font-mono text-[13px] text-white/25 py-4">No reserve history recorded</div>
          )}
        </div>
      </div>

      <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15" />
    </div>
  );
}
