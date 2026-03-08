import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Download, Upload, Shield, Copy, CheckCircle2 } from 'lucide-react';
import { formatTokens } from '../mock';
import { useTokenBalance } from '../web3/hooks/useTokenBalance';
import { useVaultBalance, useVaultWithdraw, useShieldedAddress } from '../web3/hooks/useVaultApi';
import { useAccount } from 'wagmi';

export function VaultPage() {
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [depositDone, setDepositDone] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const { address } = useAccount();
  const { balance: onChainBalance } = useTokenBalance();
  const { balance: privateBalance, fetchBalance } = useVaultBalance();
  const { withdraw, isLoading: withdrawing, ticket: withdrawTicket, error: withdrawError } = useVaultWithdraw();
  const { shieldedAddress: generatedShielded, generate: generateShielded, isLoading: generating, error: shieldError } = useShieldedAddress();

  useEffect(() => {
    if (address) fetchBalance();
  }, [address, fetchBalance]);

  const handleDeposit = () => {
    if (!depositAmount) return;
    setTimeout(() => {
      setDepositDone(true);
      setTimeout(() => setDepositDone(false), 3000);
    }, 600);
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !address) return;
    await withdraw(withdrawAmount);
  };

  const handleGenerateShielded = async () => {
    if (!address) return;
    await generateShielded();
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="px-6 py-6 border-b border-grid border-white/15">
        <h1 className="font-mono text-[14px] font-medium tracking-[0.2em] uppercase text-white/70">[ VAULT OPERATIONS ]</h1>
        <p className="font-sans text-[15px] text-white/60 mt-1">Deposit, withdraw & manage private balances</p>
      </div>

      {!address && (
        <div className="px-6 py-8 border-b border-grid border-white/15">
          <div className="font-mono text-[13px] text-white/40">Connect wallet to access vault operations</div>
        </div>
      )}

      {/* Balance section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-grid border-white/15">
        <div className="px-6 py-6 border-b sm:border-b-0 sm:border-r border-grid border-white/15">
          <div className="font-mono text-[11px] font-medium tracking-widest text-white/55 mb-2">ON-CHAIN BALANCE</div>
          <div className="font-mono text-4xl tracking-tight text-white/90">{formatTokens(onChainBalance)}</div>
          <div className="font-mono text-[13px] text-white/55 mt-1">DEMO tokens</div>
        </div>
        <div className="px-6 py-6">
          <div className="font-mono text-[11px] font-medium tracking-widest text-white/55 mb-2">PRIVATE VAULT BALANCE</div>
          <div className="font-mono text-4xl tracking-tight text-emerald-400/90">{formatTokens(privateBalance ?? "0")}</div>
          <div className="font-mono text-[13px] text-white/55 mt-1">DEMO tokens (private)</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Deposit */}
        <div className="border-b lg:border-b-0 lg:border-r border-grid border-white/15">
          <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <Download className="w-3.5 h-3.5 text-emerald-400/60" strokeWidth={1.5} />
              <span className="font-mono text-[13px] font-medium tracking-widest text-white/75">DEPOSIT</span>
            </div>
          </div>
          <div className="px-6 py-6 space-y-4">
            <div>
              <label className="font-mono text-[12px] font-medium tracking-widest text-white/65 block mb-2">AMOUNT (TOKENS)</label>
              <input
                type="text"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="10"
                className="w-full bg-white/[0.03] border border-white/10 px-4 py-3 font-mono text-[14px] text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
              />
            </div>
            <button
              onClick={handleDeposit}
              disabled={!depositAmount || !address}
              className="w-full py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[13px] font-medium tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed relative"
            >
              <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/50" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/50" />
              <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/50" />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/50" />
              DEPOSIT
            </button>
            {depositDone && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 font-mono text-[12px] text-emerald-400/70">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Deposit successful
              </motion.div>
            )}
          </div>
        </div>

        {/* Withdraw */}
        <div>
          <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <Upload className="w-3.5 h-3.5 text-amber-400/60" strokeWidth={1.5} />
              <span className="font-mono text-[13px] font-medium tracking-widest text-white/75">WITHDRAW</span>
            </div>
          </div>
          <div className="px-6 py-6 space-y-4">
            <div>
              <label className="font-mono text-[12px] font-medium tracking-widest text-white/65 block mb-2">AMOUNT (WEI)</label>
              <input
                type="text"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="1000000000000000000"
                className="w-full bg-white/[0.03] border border-white/10 px-4 py-3 font-mono text-[14px] text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
              />
            </div>
            <button
              onClick={handleWithdraw}
              disabled={!withdrawAmount || !address || withdrawing}
              className="w-full py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[13px] font-medium tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed relative"
            >
              <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/50" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/50" />
              <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/50" />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/50" />
              {withdrawing ? "SIGNING..." : "REQUEST TICKET"}
            </button>

            {withdrawError && (
              <div className="font-mono text-[12px] text-red-400/70">{withdrawError}</div>
            )}

            {withdrawTicket && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                <div className="font-mono text-[12px] font-medium tracking-widest text-white/65">WITHDRAWAL TICKET</div>
                <div className="bg-white/[0.03] border border-white/10 p-3 font-mono text-[12px] text-white/70 break-all">
                  {withdrawTicket}
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-white/45">Expires in 1 hour</span>
                  <button className="font-mono text-[12px] font-medium tracking-widest text-white/65 hover:text-white/60 px-3 py-1 border border-white/10">
                    REDEEM ON-CHAIN
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Shielded address section */}
      <div className="border-t border-grid border-white/15">
        <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-purple-400/60" strokeWidth={1.5} />
            <span className="font-mono text-[13px] font-medium tracking-widest text-white/75">SHIELDED ADDRESSES</span>
          </div>
        </div>

        <div className="px-6 py-6">
          <p className="font-sans text-[15px] text-white/60 mb-4 max-w-xl leading-relaxed">
            Generate privacy-preserving addresses derived via ECDH. Share these with senders — your real address stays private. Funds sent to shielded addresses are automatically credited to your account.
          </p>

          <button
            onClick={handleGenerateShielded}
            disabled={generating || !address}
            className="px-5 py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[13px] font-medium tracking-widest uppercase mb-5 relative disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/50" />
            <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/50" />
            <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/50" />
            <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/50" />
            {generating ? "SIGNING..." : "GENERATE NEW"}
          </button>

          {shieldError && (
            <div className="font-mono text-[12px] text-red-400/70 mb-4">{shieldError}</div>
          )}

          {generatedShielded && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="mb-5 border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
              <div className="font-mono text-[10px] tracking-widest text-emerald-400/50 mb-1">NEW SHIELDED ADDRESS</div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[14px] text-emerald-400/80 flex-1">{generatedShielded}</span>
                <button onClick={() => copyToClipboard(generatedShielded, "new")} className="shrink-0">
                  {copied === "new" ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.5} />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-white/50 hover:text-white/70" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15" />
    </div>
  );
}
