import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShieldCheck, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { truncAddr, timeAgo } from '../mock';
import { useSanctionsHistory } from '../web3/hooks/useRiskRegistry';
import { useIsBlocked } from '../web3/hooks/useComplianceGuard';

interface CheckResult {
  address: string;
  sanctioned: boolean;
  lists: string[];
  ocp: { type: string; result: string; source: string };
}

export function Sanctions() {
  const [address, setAddress] = useState("");
  const [checkAddress, setCheckAddress] = useState<`0x${string}` | undefined>(undefined);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const sanctionsHistory = useSanctionsHistory(10);
  const { blocked: isOnChainBlocked } = useIsBlocked(checkAddress);

  const handleCheck = () => {
    if (!address) return;
    setChecking(true);
    setResult(null);
    setCheckAddress(address as `0x${string}`);

    setTimeout(() => {
      const normalized = address.toLowerCase();
      const isSanctioned = normalized.includes("dead");

      setResult({
        address,
        sanctioned: isSanctioned,
        lists: isSanctioned ? ["OFAC-SDN", "EU-Sanctions"] : [],
        ocp: {
          type: "OCP_SANCTIONS_CHECK",
          result: isSanctioned ? "DENIED" : "APPROVED",
          source: "ComplianceShield/CRE",
        },
      });
      setChecking(false);
    }, 800);
  };

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="px-6 py-6 border-b border-grid border-white/15">
        <h1 className="font-mono text-[14px] font-medium tracking-[0.2em] uppercase text-white/70">[ SANCTIONS CHECK ]</h1>
        <p className="font-sans text-[15px] text-white/60 mt-1">Screen addresses against OFAC & EU sanctions lists</p>
      </div>

      {/* Search section */}
      <div className="px-6 py-8 border-b border-grid border-white/15">
        <div className="max-w-2xl">
          <label className="font-mono text-[12px] font-medium tracking-widest text-white/65 block mb-3">ETHEREUM ADDRESS</label>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" strokeWidth={1.5} />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                placeholder="0x..."
                className="w-full bg-white/[0.03] border border-white/10 px-4 pl-10 py-3 font-mono text-[14px] text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
              />
            </div>
            <button
              onClick={handleCheck}
              disabled={!address || checking}
              className="px-6 py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[13px] font-medium tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed relative"
            >
              <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/50" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/50" />
              <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/50" />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/50" />
              {checking ? "CHECKING..." : "CHECK"}
            </button>
          </div>
        </div>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-b border-grid border-white/15"
          >
            <div className="px-6 py-6">
              <div className="max-w-2xl">
                <div className={`p-5 border ${result.sanctioned ? "border-red-500/30 bg-red-500/[0.06]" : "border-emerald-500/30 bg-emerald-500/[0.06]"} mb-6 relative`}>
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/30" />
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/30" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/30" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/30" />

                  <div className="flex items-center gap-3 mb-3">
                    {result.sanctioned ? (
                      <XCircle className="w-5 h-5 text-red-400" strokeWidth={1.5} />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" strokeWidth={1.5} />
                    )}
                    <span className={`font-mono text-[15px] font-medium tracking-wide ${result.sanctioned ? "text-red-400" : "text-emerald-400"}`}>
                      {result.sanctioned ? "SANCTIONED" : "CLEAR"}
                    </span>
                  </div>
                  <div className="font-mono text-[14px] text-white/75 break-all">{result.address}</div>
                  {result.lists.length > 0 && (
                    <div className="mt-2 font-mono text-[12px] text-red-400/70">
                      Lists: {result.lists.join(", ")}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-white/10 p-4 bg-white/[0.02]">
                    <div className="font-mono text-[11px] font-medium tracking-widest text-white/55 mb-3">ON-CHAIN STATUS</div>
                    <div className="flex items-center gap-2">
                      {isOnChainBlocked ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-red-400" strokeWidth={1.5} />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.5} />
                      )}
                      <span className={`font-mono text-[14px] font-medium ${isOnChainBlocked ? "text-red-400" : "text-emerald-400"}`}>
                        {isOnChainBlocked ? "BLOCKED" : "NOT BLOCKED"}
                      </span>
                    </div>
                  </div>

                  <div className="border border-white/10 p-4 bg-white/[0.02]">
                    <div className="font-mono text-[11px] font-medium tracking-widest text-white/55 mb-3">OCP ATTESTATION</div>
                    <div className="space-y-1">
                      <div className="font-mono text-[13px] text-white/75">
                        Type: <span className="text-white/75">{result.ocp.type}</span>
                      </div>
                      <div className="font-mono text-[13px] text-white/75">
                        Result: <span className={result.ocp.result === "APPROVED" ? "text-emerald-400" : "text-red-400"}>{result.ocp.result}</span>
                      </div>
                      <div className="font-mono text-[13px] text-white/75">
                        Source: <span className="text-white/65">{result.ocp.source}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      <div className="px-6 py-5 border-b border-grid border-white/15">
        <h2 className="font-mono text-[13px] font-medium tracking-[0.2em] uppercase text-white/75">SANCTIONS HISTORY</h2>
      </div>

      {sanctionsHistory.length > 0 ? (
        <div className="divide-y divide-white/[0.06]">
          {sanctionsHistory.map((check, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="px-6 py-3.5 flex items-center gap-4 hover:bg-white/[0.05] transition-colors group"
            >
              {check.sanctioned ? (
                <XCircle className="w-3.5 h-3.5 text-red-400/60 shrink-0" strokeWidth={1.5} />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/60 shrink-0" strokeWidth={1.5} />
              )}
              <span className="font-mono text-[14px] text-white/65 group-hover:text-white/85 flex-1 transition-colors">{truncAddr(check.subject)}</span>
              <span className={`font-mono text-[12px] font-medium tracking-widest ${check.sanctioned ? "text-red-400/65" : "text-emerald-400/65"}`}>
                {check.sanctioned ? "FLAGGED" : "CLEAR"}
              </span>
              <span className="font-mono text-[11px] text-white/25 group-hover:text-white/45 transition-colors">{check.checkHash}</span>
              <span className="font-mono text-[12px] text-white/45">{timeAgo(check.timestamp)}</span>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="px-6 py-8 font-mono text-[13px] text-white/25">No sanctions checks recorded</div>
      )}

      <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15" />
    </div>
  );
}
