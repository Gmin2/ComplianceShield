import { motion } from 'motion/react';
import { ShieldCheck, ShieldAlert, Activity, Landmark } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { RISK_LABELS, formatUsd, timeAgo, truncAddr } from '../mock';
import { useRiskRegistry, useRiskHistory, useReserveHistory } from '../web3/hooks/useRiskRegistry';
import { useComplianceGuard } from '../web3/hooks/useComplianceGuard';

const riskColors = ["text-emerald-400", "text-amber-400", "text-red-400"];

function StatCard({ index, icon: Icon, label, value, sub, accent }: {
  index: number;
  icon: React.ElementType;
  label: string;
  value: string;
  sub: string;
  accent?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="border border-white/10 bg-white/[0.02] p-6 relative group hover:bg-white/[0.04] transition-colors"
    >
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/30" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/30" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/30" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/30" />

      <div className="flex items-start justify-between mb-4">
        <Icon className={`w-4 h-4 ${accent || "text-white/60"}`} strokeWidth={1.5} />
        <span className="font-mono text-[11px] font-medium tracking-widest text-white/55">{label}</span>
      </div>
      <div className={`font-mono text-3xl tracking-tight mb-1 ${accent || "text-white"}`}>{value}</div>
      <div className="font-mono text-[13px] text-white/65">{sub}</div>
    </motion.div>
  );
}

export function Dashboard() {
  const { latestRisk, latestSanctions, latestReserve, totalSanctionsChecks, isLoading } = useRiskRegistry();
  const { paused } = useComplianceGuard();
  const riskHistory = useRiskHistory(10);
  const reserveHistory = useReserveHistory(6);

  if (isLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <span className="font-mono text-[13px] text-white/40 tracking-widest animate-pulse">LOADING CONTRACT DATA...</span>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      {/* Page header */}
      <div className="px-6 py-6 border-b border-grid border-white/15 flex items-center justify-between">
        <div>
          <h1 className="font-mono text-[14px] font-medium tracking-[0.2em] uppercase text-white/70">[ DASHBOARD ]</h1>
          <p className="font-sans text-[15px] text-white/60 mt-1">System health overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${paused ? "bg-red-400" : "bg-emerald-400"} animate-pulse`} />
          <span className="font-mono text-[13px] font-medium tracking-widest text-white/75">
            {paused ? "PAUSED" : "ACTIVE"}
          </span>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border-b border-grid border-white/15">
        <div className="border-b sm:border-b-0 sm:border-r border-grid border-white/15 p-0">
          <StatCard
            index={0}
            icon={Activity}
            label="RISK LEVEL"
            value={latestRisk.timestamp ? RISK_LABELS[latestRisk.riskLevel] : "—"}
            sub={latestRisk.timestamp ? `${latestRisk.drawdownBps} bps drawdown · ${timeAgo(latestRisk.timestamp)}` : "No data yet"}
            accent={latestRisk.timestamp ? riskColors[latestRisk.riskLevel] : undefined}
          />
        </div>
        <div className="border-b sm:border-b-0 sm:border-r border-grid border-white/15 xl:border-r p-0">
          <StatCard
            index={1}
            icon={ShieldAlert}
            label="SANCTIONS"
            value={String(totalSanctionsChecks)}
            sub={latestSanctions.timestamp ? `Last: ${truncAddr(latestSanctions.subject)} · ${latestSanctions.sanctioned ? "FLAGGED" : "CLEAR"}` : "No checks yet"}
          />
        </div>
        <div className="border-b xl:border-b-0 sm:border-r border-grid border-white/15 p-0">
          <StatCard
            index={2}
            icon={Landmark}
            label="RESERVES"
            value={latestReserve.timestamp ? `${(latestReserve.healthRatioBps / 100).toFixed(1)}%` : "—"}
            sub={latestReserve.timestamp ? `Health ratio · ${timeAgo(latestReserve.timestamp)}` : "No data yet"}
            accent={latestReserve.timestamp ? (latestReserve.undercollateralized ? "text-red-400" : "text-emerald-400") : undefined}
          />
        </div>
        <div className="p-0">
          <StatCard
            index={3}
            icon={ShieldCheck}
            label="GUARD"
            value={paused ? "PAUSED" : "ACTIVE"}
            sub="Compliance guard status"
            accent={paused ? "text-red-400" : "text-emerald-400"}
          />
        </div>
      </div>

      {/* Price strip */}
      {latestRisk.timestamp > 0 && (
        <div className="border-b border-grid border-white/15 bg-white/[0.01]">
          <div className="grid grid-cols-2 divide-x divide-white/[0.06]">
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="font-mono text-[12px] font-medium tracking-widest text-white/65">ETH/USD</span>
              <span className="font-mono text-[15px]">{formatUsd(latestRisk.ethPrice)}</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="font-mono text-[12px] font-medium tracking-widest text-white/65">BTC/USD</span>
              <span className="font-mono text-[15px]">{formatUsd(latestRisk.btcPrice)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      {(riskHistory.length > 0 || reserveHistory.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-grid border-white/15">
          {/* Drawdown chart */}
          <div className="border-b lg:border-b-0 lg:border-r border-grid border-white/15 p-6">
            <div className="font-mono text-[12px] font-medium tracking-[0.15em] uppercase text-white/65 mb-4">DRAWDOWN (BPS)</div>
            {riskHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={[...riskHistory].reverse().map((s) => ({
                  time: timeAgo(s.timestamp),
                  drawdown: s.drawdownBps,
                  risk: s.riskLevel,
                }))}>
                  <defs>
                    <linearGradient id="drawdownGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34d399" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)", fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)", fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} width={40} />
                  <Tooltip
                    contentStyle={{ background: "rgba(0,0,0,0.9)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 0, fontSize: 12, fontFamily: "IBM Plex Mono" }}
                    labelStyle={{ color: "rgba(255,255,255,0.5)" }}
                    itemStyle={{ color: "#34d399" }}
                    cursor={{ stroke: "rgba(255,255,255,0.1)" }}
                  />
                  <ReferenceLine y={1500} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" label={{ value: "CRITICAL", position: "right", fill: "rgba(248,113,113,0.5)", fontSize: 9, fontFamily: "IBM Plex Mono" }} />
                  <ReferenceLine y={500} stroke="rgba(251,191,36,0.3)" strokeDasharray="4 4" label={{ value: "ELEVATED", position: "right", fill: "rgba(251,191,36,0.5)", fontSize: 9, fontFamily: "IBM Plex Mono" }} />
                  <Area type="monotone" dataKey="drawdown" stroke="#34d399" fill="url(#drawdownGrad)" strokeWidth={2} dot={{ r: 3, fill: "#34d399", strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[180px] flex items-center justify-center font-mono text-[12px] text-white/25">No risk data</div>
            )}
          </div>

          {/* Reserve health chart */}
          <div className="p-6">
            <div className="font-mono text-[12px] font-medium tracking-[0.15em] uppercase text-white/65 mb-4">RESERVE HEALTH (%)</div>
            {reserveHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={[...reserveHistory].reverse().map((h) => ({
                  time: timeAgo(h.timestamp),
                  health: h.healthRatioBps / 100,
                  under: h.undercollateralized,
                }))}>
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)", fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)", fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} width={40} domain={[0, 150]} />
                  <Tooltip
                    contentStyle={{ background: "rgba(0,0,0,0.9)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 0, fontSize: 12, fontFamily: "IBM Plex Mono" }}
                    labelStyle={{ color: "rgba(255,255,255,0.5)" }}
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, "Health"]}
                    cursor={{ fill: "rgba(255,255,255,0.05)" }}
                  />
                  <ReferenceLine y={100} stroke="rgba(255,255,255,0.2)" strokeDasharray="4 4" label={{ value: "100%", position: "right", fill: "rgba(255,255,255,0.3)", fontSize: 9, fontFamily: "IBM Plex Mono" }} />
                  <Bar
                    dataKey="health"
                    fill="rgba(52,211,153,0.5)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[180px] flex items-center justify-center font-mono text-[12px] text-white/25">No reserve data</div>
            )}
          </div>
        </div>
      )}

      {/* Bottom hatch bar */}
      <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15" />
    </div>
  );
}
