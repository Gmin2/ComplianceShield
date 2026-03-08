import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Settings, ShieldOff, UserX, CheckCircle2, Lock, Activity,
  ShieldAlert, GitBranch, ExternalLink, Copy, Clock4,
} from 'lucide-react';
import { truncAddr, timeAgo, ADDRESSES, RISK_LABELS } from '../mock';
import { useRiskRegistry, useSanctionsHistory } from '../web3/hooks/useRiskRegistry';
import { useComplianceGuard, useIsOwner, useUnpause, useUnblock } from '../web3/hooks/useComplianceGuard';
import { usePublicClient } from 'wagmi';
import { contracts } from '../web3/addresses';

export function Admin() {
  const [unblockAddr, setUnblockAddr] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [blockedAddresses, setBlockedAddresses] = useState<string[]>([]);

  const isOwner = useIsOwner();
  const { latestRisk, latestReserve, totalRiskScores, totalSanctionsChecks, totalReserveHealths } = useRiskRegistry();
  const { paused } = useComplianceGuard();
  const { unpause, isPending: unpausePending, isSuccess: unpauseSuccess } = useUnpause();
  const { unblock, isPending: unblockPending, isSuccess: unblockSuccess } = useUnblock();
  const publicClient = usePublicClient();
  const sanctionsHistory = useSanctionsHistory(5);

  useEffect(() => {
    if (!publicClient) return;
    publicClient
      .getLogs({
        address: contracts.complianceGuard,
        event: {
          type: "event",
          name: "AddressBlocked",
          inputs: [
            { name: "account", type: "address", indexed: true },
            { name: "timestamp", type: "uint256", indexed: false },
          ],
        },
        fromBlock: 0n,
        toBlock: "latest",
      })
      .then((logs) => {
        const addrs = logs.map((l) => l.args.account as string).filter(Boolean);
        if (addrs.length > 0) setBlockedAddresses([...new Set(addrs)]);
      })
      .catch(() => {});
  }, [publicClient]);

  const handleUnpause = () => unpause();

  const handleUnblock = (addr?: string) => {
    const target = addr || unblockAddr;
    if (!target) return;
    unblock(target as `0x${string}`);
    setUnblockAddr("");
  };

  const copyAddr = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const contractsList = [
    { label: "RiskRegistry", address: ADDRESSES.riskRegistry, icon: Activity },
    { label: "ComplianceGuard", address: ADDRESSES.complianceGuard, icon: ShieldAlert },
    { label: "SimpleToken (DEMO)", address: ADDRESSES.token, icon: GitBranch },
    { label: "Vault", address: ADDRESSES.vault, icon: Lock },
    { label: "PolicyEngine", address: ADDRESSES.policyEngine, icon: Settings },
  ];

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="px-6 py-6 border-b border-grid border-white/15 flex items-center justify-between">
        <div>
          <h1 className="font-mono text-[14px] font-medium tracking-[0.2em] uppercase text-white/70">[ ADMIN ]</h1>
          <p className="font-sans text-[15px] text-white/60 mt-1">Owner-only protocol controls & system overview</p>
        </div>
        <div className="flex items-center gap-2">
          {isOwner ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={1.5} />
          ) : (
            <Lock className="w-4 h-4 text-red-400/50" strokeWidth={1.5} />
          )}
          <span className="font-mono text-[13px] font-medium text-white/65">{isOwner ? "OWNER" : "NOT OWNER"}</span>
        </div>
      </div>

      {/* System overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-grid border-white/15">
        <div className="px-5 py-5 border-r border-b sm:border-b-0 border-grid border-white/15">
          <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-2">PROTOCOL</div>
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${paused ? "bg-red-400" : "bg-emerald-400"} animate-pulse`} />
            <span className={`font-mono text-xl font-medium ${paused ? "text-red-400" : "text-emerald-400"}`}>
              {paused ? "PAUSED" : "ACTIVE"}
            </span>
          </div>
        </div>
        <div className="px-5 py-5 border-r border-b sm:border-b-0 border-grid border-white/15">
          <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-2">RISK LEVEL</div>
          <div className={`font-mono text-xl font-medium ${latestRisk.riskLevel === 0 ? "text-emerald-400" : latestRisk.riskLevel === 1 ? "text-amber-400" : "text-red-400"}`}>
            {latestRisk.timestamp > 0 ? RISK_LABELS[latestRisk.riskLevel] : "—"}
          </div>
          {latestRisk.timestamp > 0 && <div className="font-mono text-[11px] text-white/35 mt-0.5">{timeAgo(latestRisk.timestamp)}</div>}
        </div>
        <div className="px-5 py-5 border-r border-grid border-white/15">
          <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-2">BLOCKED</div>
          <span className="font-mono text-xl font-medium text-white/80">{blockedAddresses.length}</span>
          <div className="font-mono text-[11px] text-white/35 mt-0.5">addresses</div>
        </div>
        <div className="px-5 py-5">
          <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-2">RESERVES</div>
          <span className={`font-mono text-xl font-medium ${latestReserve.undercollateralized ? "text-red-400" : "text-emerald-400"}`}>
            {latestReserve.timestamp > 0 ? `${(latestReserve.healthRatioBps / 100).toFixed(1)}%` : "—"}
          </span>
          <div className="font-mono text-[11px] text-white/35 mt-0.5">health ratio</div>
        </div>
      </div>

      {/* Workflow status */}
      <div className="border-b border-grid border-white/15">
        <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <Clock4 className="w-3.5 h-3.5 text-white/50" strokeWidth={1.5} />
            <span className="font-mono text-[13px] font-medium tracking-widest text-white/65">CRE WORKFLOW STATUS</span>
          </div>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {[
            { name: "Risk Sentinel", schedule: "*/5 * * * *", records: totalRiskScores, status: "running" },
            { name: "Sanctions Guard", schedule: "HTTP trigger", records: totalSanctionsChecks, status: "running" },
            { name: "Reserve Watchdog", schedule: "*/10 * * * *", records: totalReserveHealths, status: "running" },
          ].map((wf) => (
            <div key={wf.name} className="px-6 py-3.5 flex items-center gap-4 hover:bg-white/[0.05] transition-colors">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="font-mono text-[14px] text-white/85 w-40 shrink-0">{wf.name}</span>
              <span className="font-mono text-[12px] text-white/45 w-32 shrink-0">{wf.schedule}</span>
              <span className="font-mono text-[12px] text-white/55 flex-1">{wf.records} records</span>
              <span className="font-mono text-[11px] font-medium tracking-widest text-emerald-400/75 uppercase">{wf.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Unpause */}
        <div className="border-b lg:border-b-0 lg:border-r border-grid border-white/15">
          <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <ShieldOff className="w-3.5 h-3.5 text-amber-400/70" strokeWidth={1.5} />
              <span className="font-mono text-[13px] font-medium tracking-widest text-white/65">UNPAUSE PROTOCOL</span>
            </div>
          </div>
          <div className="px-6 py-6 space-y-4">
            <p className="font-sans text-[14px] text-white/55 leading-relaxed">
              Manually unpause the protocol if paused by the Risk Sentinel during a critical drawdown event. Only the contract owner can execute this action.
            </p>
            <button
              onClick={handleUnpause}
              disabled={!isOwner || !paused || unpausePending}
              className="px-6 py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[12px] tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/[0.08] disabled:hover:border-white/25 relative"
            >
              <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/50" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/50" />
              <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/50" />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/50" />
              {unpausePending ? "CONFIRMING..." : "UNPAUSE"}
            </button>
            {unpauseSuccess && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 font-mono text-[12px] text-emerald-400/80">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Protocol unpaused successfully
              </motion.div>
            )}
          </div>
        </div>

        {/* Unblock address */}
        <div>
          <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <UserX className="w-3.5 h-3.5 text-amber-400/70" strokeWidth={1.5} />
              <span className="font-mono text-[13px] font-medium tracking-widest text-white/65">UNBLOCK ADDRESS</span>
            </div>
          </div>
          <div className="px-6 py-6 space-y-4">
            <div>
              <label className="font-mono text-[12px] font-medium tracking-widest text-white/55 block mb-2">ADDRESS TO UNBLOCK</label>
              <input
                type="text"
                value={unblockAddr}
                onChange={(e) => setUnblockAddr(e.target.value)}
                placeholder="0x..."
                className="w-full bg-white/[0.03] border border-white/10 px-4 py-3 font-mono text-[14px] text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
              />
            </div>
            <button
              onClick={() => handleUnblock()}
              disabled={!isOwner || !unblockAddr || unblockPending}
              className="px-6 py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[12px] tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/[0.08] disabled:hover:border-white/25 relative"
            >
              <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/50" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/50" />
              <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/50" />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/50" />
              {unblockPending ? "CONFIRMING..." : "UNBLOCK"}
            </button>
            {unblockSuccess && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 font-mono text-[12px] text-emerald-400/80">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Address unblocked successfully
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Blocked addresses list */}
      <div className="border-t border-grid border-white/15">
        <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02] flex items-center justify-between">
          <span className="font-mono text-[13px] font-medium tracking-widest text-white/65">BLOCKED ADDRESSES</span>
          <span className="font-mono text-[11px] text-white/35">{blockedAddresses.length} total</span>
        </div>
        {blockedAddresses.length > 0 ? (
          <div className="divide-y divide-white/[0.06]">
            {blockedAddresses.map((addr, i) => (
              <div key={i} className="px-6 py-3.5 flex items-center gap-4 hover:bg-white/[0.05] transition-colors group">
                <UserX className="w-3.5 h-3.5 text-red-400/50 shrink-0" strokeWidth={1.5} />
                <span className="font-mono text-[14px] text-white/65 group-hover:text-white/85 flex-1 transition-colors">{addr}</span>
                <span className="font-mono text-[11px] text-white/25 group-hover:text-white/45 transition-colors shrink-0">Blocked by CRE</span>
                <button
                  onClick={() => handleUnblock(addr)}
                  disabled={!isOwner || unblockPending}
                  className="font-mono text-[11px] font-medium tracking-widest text-white/35 hover:text-red-400 px-3 py-1.5 border border-white/10 hover:border-red-400/30 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
                >
                  UNBLOCK
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-6 font-mono text-[13px] text-white/25">No blocked addresses</div>
        )}
      </div>

      {/* Contract addresses */}
      <div className="border-t border-grid border-white/15">
        <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <Settings className="w-3.5 h-3.5 text-white/50" strokeWidth={1.5} />
            <span className="font-mono text-[13px] font-medium tracking-widest text-white/65">DEPLOYED CONTRACTS</span>
            <span className="font-mono text-[11px] text-white/25 ml-auto">SEPOLIA</span>
          </div>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {contractsList.map((c) => (
            <div key={c.label} className="px-6 py-3 flex items-center gap-4 hover:bg-white/[0.05] transition-colors group">
              <c.icon className="w-3.5 h-3.5 text-white/30 shrink-0" strokeWidth={1.5} />
              <span className="font-mono text-[13px] font-medium text-white/55 w-40 shrink-0">{c.label}</span>
              <span className="font-mono text-[13px] text-white/65 group-hover:text-white/85 flex-1 truncate transition-colors">{c.address}</span>
              <button
                onClick={() => copyAddr(c.address, c.label)}
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {copied === c.label ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.5} />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-white/40 hover:text-white/70" strokeWidth={1.5} />
                )}
              </button>
              <ExternalLink className="w-3 h-3 text-white/15 group-hover:text-white/40 shrink-0 transition-colors" strokeWidth={1.5} />
            </div>
          ))}
        </div>
      </div>

      {/* Recent sanctions activity */}
      <div className="border-t border-grid border-white/15">
        <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-3.5 h-3.5 text-white/50" strokeWidth={1.5} />
            <span className="font-mono text-[13px] font-medium tracking-widest text-white/65">RECENT SANCTIONS CHECKS</span>
          </div>
        </div>
        {sanctionsHistory.length > 0 ? (
          <div className="divide-y divide-white/[0.06]">
            {sanctionsHistory.map((check, i) => (
              <div key={i} className="px-6 py-3 flex items-center gap-4 hover:bg-white/[0.05] transition-colors group">
                {check.sanctioned ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400/60 shrink-0" strokeWidth={1.5} />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/60 shrink-0" strokeWidth={1.5} />
                )}
                <span className="font-mono text-[14px] text-white/65 group-hover:text-white/85 flex-1 transition-colors">{truncAddr(check.subject)}</span>
                <span className={`font-mono text-[12px] font-medium tracking-widest shrink-0 ${check.sanctioned ? "text-red-400/75" : "text-emerald-400/65"}`}>
                  {check.sanctioned ? "FLAGGED" : "CLEAR"}
                </span>
                <span className="font-mono text-[11px] text-white/25 group-hover:text-white/45 shrink-0 transition-colors">{check.checkHash}</span>
                <span className="font-mono text-[12px] text-white/35 shrink-0">{timeAgo(check.timestamp)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-6 font-mono text-[13px] text-white/25">No sanctions checks recorded</div>
        )}
      </div>

      <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15" />
    </div>
  );
}
