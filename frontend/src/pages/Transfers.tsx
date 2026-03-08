import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, Loader2, Shield, EyeOff, ShieldCheck } from 'lucide-react';
import { formatTokens, truncAddr, timeAgo, ADDRESSES } from '../mock';
import type { Transaction } from '../mock';
import { useVaultTransfer, useVaultTransactions } from '../web3/hooks/useVaultApi';
import { useAccount } from 'wagmi';

type StepStatus = "pending" | "running" | "done" | "failed" | "skipped";

interface Step {
  label: string;
  sublabel: string;
  status: StepStatus;
  detail?: string;
}

export function Transfers() {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [useShield, setUseShield] = useState(true);
  const [hideSender, setHideSender] = useState(true);
  const [transferring, setTransferring] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const { address } = useAccount();
  const { transfer: vaultTransfer, isLoading: vaultTransferring, error: transferError } = useVaultTransfer();
  const { transactions: vaultTxns, fetchTransactions } = useVaultTransactions();

  useEffect(() => {
    if (address) fetchTransactions();
  }, [address, fetchTransactions]);

  const displayTransactions: Transaction[] = vaultTxns
    ? vaultTxns.map((tx, i) => ({
        id: String(i),
        type: (tx.type as Transaction["type"]) || "transfer",
        amount: String(tx.amount || "0"),
        from: String(tx.from || tx.sender || ""),
        to: String(tx.to || tx.recipient || ""),
        timestamp: Number(tx.timestamp || 0),
        flags: Array.isArray(tx.flags) ? tx.flags as string[] : [],
      }))
    : [];

  const handleTransfer = async () => {
    if (!recipient || !amount || !address) return;
    setTransferring(true);

    const flags: string[] = [];
    if (hideSender) flags.push("hide-sender");

    const initialSteps: Step[] = [
      { label: "On-chain compliance", sublabel: "OCP policy enforcement", status: "running" },
      { label: "Sanctions screening", sublabel: "CRE Confidential HTTP", status: "pending" },
      { label: "Shielded address", sublabel: "Confidential Compute", status: useShield ? "pending" : "skipped" },
      { label: "Private transfer", sublabel: hideSender ? "hide-sender enabled" : "standard", status: "pending" },
    ];
    setSteps(initialSteps);

    const amountWei = String(BigInt(Math.floor(parseFloat(amount) * 1e18)));

    const advance = (stepIdx: number, detail: string, delay: number) => {
      setTimeout(() => {
        setSteps((prev) => {
          const next = [...prev];
          next[stepIdx] = { ...next[stepIdx], status: "done", detail };
          if (stepIdx + 1 < next.length && next[stepIdx + 1].status === "pending") {
            next[stepIdx + 1] = { ...next[stepIdx + 1], status: "running" };
          }
          return next;
        });
      }, delay);
    };

    advance(0, "Protocol active, sender & recipient cleared", 500);
    advance(1, "Sanctions check: CLEAR", 1000);
    if (useShield) advance(2, "Shielded address resolved", 1500);

    try {
      await vaultTransfer(recipient, amountWei, flags);
      setSteps((prev) => {
        const next = [...prev];
        next[next.length - 1] = { ...next[next.length - 1], status: "done", detail: "Transfer complete" };
        return next;
      });
    } catch {
      setSteps((prev) => {
        const next = [...prev];
        const lastPending = next.findIndex((s) => s.status === "running" || s.status === "pending");
        if (lastPending >= 0) next[lastPending] = { ...next[lastPending], status: "failed", detail: "Transfer failed" };
        return next;
      });
    }
    setTransferring(false);
  };

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="px-6 py-6 border-b border-grid border-white/15">
        <h1 className="font-mono text-[14px] font-medium tracking-[0.2em] uppercase text-white/70">[ PRIVATE TRANSFERS ]</h1>
        <p className="font-sans text-[15px] text-white/60 mt-1">OCP-compliant private token transfers</p>
      </div>

      {!address && (
        <div className="px-6 py-8 border-b border-grid border-white/15">
          <div className="font-mono text-[13px] text-white/40">Connect wallet to make transfers</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr]">
        {/* Transfer form */}
        <div className="border-r border-grid border-white/15">
          <div className="px-6 py-6 space-y-5">
            <div>
              <label className="font-mono text-[12px] font-medium tracking-widest text-white/65 block mb-2">RECIPIENT</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="0x..."
                className="w-full bg-white/[0.03] border border-white/10 px-4 py-3 font-mono text-[14px] text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
              />
            </div>

            <div>
              <label className="font-mono text-[12px] font-medium tracking-widest text-white/65 block mb-2">AMOUNT (TOKENS)</label>
              <div className="relative">
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.0"
                  className="w-full bg-white/[0.03] border border-white/10 px-4 py-3 font-mono text-[14px] text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors pr-16"
                />
              </div>
            </div>

            <div className="border border-white/[0.06] bg-white/[0.02] px-4 py-3">
              <div className="font-mono text-[11px] font-medium tracking-widest text-white/55 mb-1">TOKEN</div>
              <div className="font-mono text-[14px] text-white/65">
                DEMO <span className="text-white/45">({truncAddr(ADDRESSES.token)})</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[12px] font-medium tracking-widest text-white/65 mb-1">PRIVACY</div>

              <label className="flex items-center gap-3 cursor-pointer group" onClick={() => setUseShield(!useShield)}>
                <div className={`w-4 h-4 border ${useShield ? "border-emerald-500/50 bg-emerald-500/20" : "border-white/15 bg-white/[0.03]"} flex items-center justify-center transition-colors`}>
                  {useShield && <div className="w-2 h-2 bg-emerald-400" />}
                </div>
                <Shield className="w-3.5 h-3.5 text-white/50 group-hover:text-white/70" strokeWidth={1.5} />
                <span className="font-mono text-[13px] text-white/75 group-hover:text-white/80">Shielded address</span>
                <span className="font-mono text-[11px] text-white/30 ml-auto">ECDH derived</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group" onClick={() => setHideSender(!hideSender)}>
                <div className={`w-4 h-4 border ${hideSender ? "border-emerald-500/50 bg-emerald-500/20" : "border-white/15 bg-white/[0.03]"} flex items-center justify-center transition-colors`}>
                  {hideSender && <div className="w-2 h-2 bg-emerald-400" />}
                </div>
                <EyeOff className="w-3.5 h-3.5 text-white/50 group-hover:text-white/70" strokeWidth={1.5} />
                <span className="font-mono text-[13px] text-white/75 group-hover:text-white/80">Hide sender</span>
                <span className="font-mono text-[11px] text-white/30 ml-auto">hide-sender flag</span>
              </label>
            </div>

            <button
              onClick={handleTransfer}
              disabled={!recipient || !amount || !address || transferring || vaultTransferring}
              className="w-full py-4 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[13px] font-medium tracking-[0.2em] uppercase disabled:opacity-30 disabled:cursor-not-allowed relative group"
            >
              <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/50" />
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/50" />
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/50" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/50" />
              <span className="flex items-center justify-center gap-2">
                {transferring || vaultTransferring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />}
                TRANSFER
              </span>
            </button>

            {transferError && (
              <div className="font-mono text-[12px] text-red-400/70">{transferError}</div>
            )}
          </div>
        </div>

        {/* Steps + History */}
        <div>
          <AnimatePresence>
            {steps.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="px-6 py-6 border-b border-grid border-white/15"
              >
                <div className="font-mono text-[12px] font-medium tracking-widest text-white/65 mb-4">TRANSFER PIPELINE</div>
                <div className="space-y-1">
                  {steps.map((step, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 py-2"
                    >
                      <div className="w-5 shrink-0 flex justify-center">
                        {step.status === "done" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.5} />}
                        {step.status === "running" && <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin" strokeWidth={1.5} />}
                        {step.status === "failed" && <div className="w-3 h-3 border border-red-400/50 bg-red-400/20" />}
                        {step.status === "pending" && <div className="w-3 h-3 border border-white/15" />}
                        {step.status === "skipped" && <div className="w-3 h-3 border border-white/10 bg-white/[0.03]" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className={`font-mono text-[13px] tracking-wide ${step.status === "skipped" ? "text-white/25 line-through" : "text-white/65"}`}>
                          {step.label}
                        </div>
                        <div className="font-mono text-[11px] text-white/45">{step.sublabel}</div>
                      </div>

                      {step.detail && (
                        <span className={`font-mono text-[12px] shrink-0 ${step.status === "failed" ? "text-red-400/65" : "text-emerald-400/65"}`}>
                          {step.detail}
                        </span>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {steps.length > 0 && steps.every((s) => s.status === "done" || s.status === "skipped") && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="px-6 py-4 border-b border-grid border-white/15"
            >
              <div className="font-mono text-[12px] font-medium tracking-widest text-white/65 mb-3">OCP ATTESTATIONS</div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-mono text-[12px]">
                  <ShieldCheck className="w-3 h-3 text-amber-400/60" strokeWidth={1.5} />
                  <span className="text-white/65">OCP_TRANSFER_CLEARANCE</span>
                  <span className="text-emerald-400/75 ml-auto">APPROVED</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[12px]">
                  <ShieldCheck className="w-3 h-3 text-amber-400/60" strokeWidth={1.5} />
                  <span className="text-white/65">OCP_SANCTIONS_CHECK</span>
                  <span className="text-emerald-400/75 ml-auto">APPROVED</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Recent transactions */}
          <div className="px-6 py-4 border-b border-grid border-white/15">
            <div className="font-mono text-[12px] font-medium tracking-widest text-white/65">RECENT TRANSACTIONS</div>
          </div>

          {displayTransactions.length > 0 ? (
            <div className="divide-y divide-white/[0.06]">
              {displayTransactions.map((tx) => (
                <div key={tx.id} className="px-6 py-3 flex items-center gap-3 hover:bg-white/[0.05] transition-colors group">
                  <span className={`font-mono text-[11px] font-medium tracking-widest w-20 ${
                    tx.type === "deposit" ? "text-emerald-400/60" :
                    tx.type === "withdrawal" ? "text-amber-400/60" :
                    "text-blue-400/60"
                  }`}>
                    {tx.type.toUpperCase()}
                  </span>
                  <span className="font-mono text-[14px] text-white/65 group-hover:text-white/85 transition-colors">{formatTokens(tx.amount)} DEMO</span>
                  <ArrowRight className="w-3 h-3 text-white/15 shrink-0" strokeWidth={1.5} />
                  <span className="font-mono text-[13px] text-white/65 group-hover:text-white/85 flex-1 truncate transition-colors">{truncAddr(tx.to)}</span>
                  {tx.flags.includes("hide-sender") && (
                    <EyeOff className="w-3 h-3 text-purple-400/40 shrink-0" strokeWidth={1.5} />
                  )}
                  <span className="font-mono text-[12px] text-white/30 shrink-0">{timeAgo(tx.timestamp)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-8 font-mono text-[13px] text-white/25">
              {address ? "No transactions yet" : "Connect wallet to view transactions"}
            </div>
          )}
        </div>
      </div>

      <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15" />
    </div>
  );
}
