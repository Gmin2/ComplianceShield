import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Database, ExternalLink } from 'lucide-react';
import { Clock } from '../components/Clock';
import { ADDRESSES } from '../mock';
import {
  SvgProblem,
  SvgParadox,
  SvgSolution,
  SvgUserFlow,
  SvgRiskSentinel,
  SvgSanctionsGuard,
  SvgReserveWatchdog,
  SvgPrivacy,
  SvgAttestations,
  SvgFullArchitecture,
} from '../components/arch';

/* ── Section data ── */
const sections = [
  {
    id: "problem",
    tag: "THE PROBLEM",
    title: "DeFi Protocols Are Flying Blind on Compliance.",
    description: "Without automated compliance infrastructure, DeFi protocols face regulatory fines, data breaches, unscreened sanctioned addresses, and undercollateralized reserves. Every unmonitored transaction is a liability waiting to happen.",
    bullets: [
      "Regulatory actions cost protocols tens of millions in fines",
      "Sensitive API keys and banking data are exposed in plaintext",
      "Sanctioned addresses transact freely without real-time screening",
      "Reserve health goes unchecked until insolvency hits",
    ],
    Svg: SvgProblem,
  },
  {
    id: "paradox",
    tag: "THE PARADOX",
    title: "Compliance Demands Transparency. Privacy Demands Secrecy.",
    description: "DeFi faces a fundamental tension: institutions need privacy to protect trade secrets and user data, but regulators demand transparency to monitor risks and enforce sanctions. Traditional systems force a choice between the two.",
    bullets: [
      "Sanctions screening requires real-time API access to OFAC/EU lists",
      "Reserve audits expose proprietary banking relationships",
      "Risk monitoring reveals portfolio strategy and thresholds",
    ],
    Svg: SvgParadox,
  },
  {
    id: "solution",
    tag: "THE SOLUTION",
    title: "TEE Enclaves Resolve the Paradox",
    description: "ComplianceShield uses Trusted Execution Environments (TEEs) to process sensitive data off-chain. The enclave ingests private inputs, runs verifiable compliance checks, and outputs cryptographic attestations to the blockchain — without ever revealing the underlying data.",
    bullets: [
      "All API keys and credentials stay hidden inside TEEs",
      "Compliance verdicts are written as immutable on-chain records",
      "Zero sensitive data exposure — only pass/fail results leave the enclave",
    ],
    Svg: SvgSolution,
  },
  {
    id: "userflow",
    tag: "USER FLOW",
    title: "From Wallet Connection to Verified Compliance.",
    description: "Users connect their wallet and immediately see system health on the Dashboard. From there, they can screen addresses against global sanctions lists or execute private transfers — every action automatically generates an immutable OCP attestation on-chain.",
    bullets: [
      "Connect wallet via MetaMask or WalletConnect in one click",
      "Dashboard shows real-time risk level, reserves, and guard status",
      "Sanctions screening and private transfers branch from the same flow",
      "Every compliance action ends with a verifiable on-chain attestation",
    ],
    Svg: SvgUserFlow,
  },
  {
    id: "risk",
    tag: "RISK SENTINEL",
    title: "Automated Market Risk Monitoring",
    description: "Continuous market monitoring powered by Chainlink Data Feeds. The Risk Engine evaluates protocol health against predefined thresholds. If critical risk levels are breached, it automatically triggers the ComplianceGuard to pause operations.",
    bullets: [
      "Cron trigger fires every 5 minutes for continuous monitoring",
      "Reads live ETH/USD and BTC/USD price feeds",
      "Auto-pauses protocol via ComplianceGuard if drawdown hits critical thresholds",
      "Three risk levels: SAFE (< 500bps), ELEVATED, CRITICAL (> 1500bps)",
    ],
    Svg: SvgRiskSentinel,
  },
  {
    id: "sanctions",
    tag: "SANCTIONS GUARD",
    title: "TEE-Secured Sanctions Screening",
    description: "Real-time screening against global sanctions lists (OFAC, EU) within a secure enclave. Addresses are checked confidentially via HTTP APIs. Only the final verdict — Approved or Denied — is attested on-chain, protecting user privacy while ensuring compliance.",
    bullets: [
      "HTTP trigger receives address check requests in real-time",
      "Confidential HTTP calls sanctions APIs with hidden credentials",
      "APPROVED addresses get OCP attestation on-chain",
      "DENIED addresses are automatically blocked via ComplianceGuard",
    ],
    Svg: SvgSanctionsGuard,
  },
  {
    id: "reserve",
    tag: "RESERVE WATCHDOG",
    title: "Real-Time Reserve Health Monitoring",
    description: "Bridging off-chain assets with on-chain liabilities. The Watchdog securely queries bank APIs to verify fiat reserves, comparing them against token supply. If the collateralization ratio drops below 100%, protective measures are instantly activated.",
    bullets: [
      "Bank API credentials stay hidden inside TEE enclave",
      "Compares off-chain reserves against on-chain liabilities",
      "Health ratio written to RiskRegistry as attestation",
      "Auto-pauses ComplianceGuard if undercollateralized",
    ],
    Svg: SvgReserveWatchdog,
  },
  {
    id: "privacy",
    tag: "PRIVACY LAYER",
    title: "Shielded Transfers with Hidden Identities",
    description: "Shielded transfers ensure that sender, recipient, and amounts remain confidential. Using ECDH key derivation, transactions are executed privately while still carrying an OCP-compliant attestation.",
    bullets: [
      "ECDH key derivation creates one-time shielded addresses",
      "Hide-sender mode conceals the originating wallet",
      "Encrypted transfer tunnel protects amount and metadata",
      "Every transfer includes OCP compliance attestation on-chain",
    ],
    Svg: SvgPrivacy,
  },
  {
    id: "attestations",
    tag: "OCP ATTESTATIONS",
    title: "Immutable On-Chain Audit Trail",
    description: "Every compliance check generates an immutable On-Chain Privacy (OCP) attestation. These attestations form a continuous, verifiable audit trail that regulators can inspect without accessing the underlying sensitive data.",
    bullets: [
      "Three workflow sources feed into a single attestation engine",
      "Each attestation includes timestamp, type, and verdict",
      "Blockchain provides immutability and public verifiability",
      "Regulators can audit compliance history without accessing private data",
    ],
    Svg: SvgAttestations,
  },
];

/* ── Contracts list ── */
const contracts = [
  { name: "RiskRegistry", address: ADDRESSES.riskRegistry },
  { name: "ComplianceGuard", address: ADDRESSES.complianceGuard },
  { name: "SimpleToken (DEMO)", address: ADDRESSES.token },
  { name: "Vault", address: ADDRESSES.vault },
  { name: "PolicyEngine", address: ADDRESSES.policyEngine },
];

const standards = [
  { abbr: "OCP", full: "Onchain Compliance Protocol" },
  { abbr: "CRE", full: "Chainlink Runtime Environment" },
  { abbr: "ODP", full: "Onchain Data Protocol" },
  { abbr: "CCID", full: "Confidential Compute" },
];

/* ── Sticky scroll section with intersection observer ── */
function StickyWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    sectionRefs.current.forEach((ref, index) => {
      if (!ref) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveIndex(index);
          }
        },
        { threshold: 0.4, rootMargin: "-10% 0px -40% 0px" }
      );
      observer.observe(ref);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const ActiveSvg = sections[activeIndex].Svg;

  return (
    <div className="border-b border-grid border-white/15">
      {/* Section label */}
      <div className="px-6 py-3 border-b border-grid border-white/15 bg-white/[0.02]">
        <span className="font-mono text-[12px] font-medium tracking-widest text-white/55">HOW IT WORKS</span>
      </div>

      {/* Desktop: sticky left SVG + scrollable right text */}
      <div className="hidden lg:flex">
        {/* Sticky SVG panel */}
        <div className="w-1/2 border-r border-grid border-white/15">
          <div className="sticky top-0 h-screen flex items-center justify-center p-8">
            <div className="w-full aspect-[8/5] bg-black rounded-xl border border-white/10 overflow-hidden relative">
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/30 m-2 z-10" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white/30 m-2 z-10" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white/30 m-2 z-10" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/30 m-2 z-10" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full"
                >
                  <ActiveSvg />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Active section indicator */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
              {sections.map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    i === activeIndex ? "bg-white/70 scale-125" : "bg-white/15"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable text sections */}
        <div className="w-1/2">
          {sections.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => { sectionRefs.current[i] = el; }}
              className="min-h-screen flex items-center border-b border-grid border-white/[0.06] last:border-b-0"
            >
              <div className="px-10 xl:px-14 py-16">
                <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-4">
                  [ {String(i + 1).padStart(2, '0')} — {s.tag} ]
                </div>
                <h2 className="font-serif text-3xl xl:text-[42px] xl:leading-[1.12] leading-[1.15] tracking-tight mb-6 text-white font-semibold">
                  {s.title}
                </h2>
                <p className="font-sans text-[16px] text-white/70 leading-relaxed mb-6 max-w-lg font-normal">
                  {s.description}
                </p>
                {s.bullets && (
                  <ul className="space-y-2.5">
                    {s.bullets.map((b, j) => (
                      <li key={j} className="flex items-start gap-2.5 font-mono text-[12px] text-white/60 leading-relaxed font-normal">
                        <span className="text-white/35 mt-0.5 shrink-0">{'>'}</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: alternating layout (no sticky) */}
      <div className="lg:hidden">
        {sections.map((s, i) => (
          <div key={s.id} className="border-b border-grid border-white/[0.06] last:border-b-0">
            {/* SVG */}
            <div className="aspect-[8/5] bg-black border-b border-grid border-white/[0.06] overflow-hidden relative">
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/20 m-1.5 z-10" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white/20 m-1.5 z-10" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-white/20 m-1.5 z-10" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white/20 m-1.5 z-10" />
              <s.Svg />
            </div>
            {/* Text */}
            <div className="px-6 py-8">
              <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-2">
                [ {String(i + 1).padStart(2, '0')} — {s.tag} ]
              </div>
              <h2 className="font-serif text-2xl leading-[1.15] tracking-tight mb-4 text-white font-semibold">
                {s.title}
              </h2>
              <p className="font-sans text-[15px] text-white/70 leading-relaxed mb-4">
                {s.description}
              </p>
              {s.bullets && (
                <ul className="space-y-2">
                  {s.bullets.map((b, j) => (
                    <li key={j} className="flex items-start gap-2 font-mono text-[12px] text-white/55 leading-relaxed">
                      <span className="text-white/30 mt-0.5 shrink-0">{'>'}</span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Page ── */
export function Architecture() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white/30 flex justify-center">
      <div className="w-full max-w-[1600px] flex flex-col min-h-screen border-x border-grid border-white/15">

        {/* ── Top nav ── */}
        <header className="grid grid-cols-3 items-center px-6 py-4 border-b border-grid border-white/15 shrink-0">
          <div className="flex items-center">
            <Clock />
          </div>
          <Link to="/" className="text-center font-sans font-bold tracking-[0.2em] text-[13px] flex items-center justify-center hover:opacity-80 transition-opacity">
            COMPLIANCESHIELD<span className="text-[8px] align-top leading-none mt-0.5 ml-0.5">&trade;</span>
          </Link>
          <div className="flex justify-end items-center gap-8">
            <nav className="hidden md:flex gap-8 font-mono text-[9px] tracking-[0.15em] text-white/50">
              <Link to="/dashboard" className="hover:text-white transition-colors">DASHBOARD</Link>
              <Link to="/workflows" className="hover:text-white transition-colors">WORKFLOWS</Link>
              <span className="text-white">ARCHITECTURE</span>
            </nav>
            <Link to="/dashboard" className="font-mono text-[10px] tracking-widest uppercase px-4 py-2 border border-white/20 bg-white/5 hover:bg-white/10 transition-colors">
              LAUNCH APP
            </Link>
          </div>
        </header>

        {/* ── Hero intro ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] border-b border-grid border-white/15">
          <div className="flex flex-col justify-center px-8 lg:px-14 py-12 lg:py-20 border-b lg:border-b-0 lg:border-r border-grid border-white/15">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-4">[ ARCHITECTURE WALKTHROUGH ]</div>
              <h1 className="font-serif text-4xl lg:text-5xl xl:text-6xl leading-[1.1] tracking-tight mb-6">
                Private <span className="italic">Compliance</span><br />for DeFi
              </h1>
              <p className="font-sans text-[15px] text-white/60 leading-relaxed mb-8 max-w-lg">
                ComplianceShield is a private automated compliance engine for DeFi treasuries.
                It monitors market risk, enforces sanctions, tracks reserve health — all inside
                TEEs powered by Chainlink CRE.
              </p>
              <div className="flex flex-wrap gap-3 mb-8">
                {standards.map((s) => (
                  <div key={s.abbr} className="px-3 py-1.5 border border-white/10 bg-white/[0.03] font-mono text-[11px]">
                    <span className="text-white/80">{s.abbr}</span>
                    <span className="text-white/30 ml-2">{s.full}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-4">
                <Link to="/dashboard" className="px-5 py-3 border border-white/30 bg-white/[0.12] hover:bg-white/[0.18] hover:border-white/45 transition-all font-mono text-[11px] tracking-widest uppercase">
                  LAUNCH APP
                </Link>
                <Link to="/workflows" className="px-5 py-3 border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] transition-all font-mono text-[11px] tracking-widest uppercase text-white/60 hover:text-white/90">
                  VIEW WORKFLOWS
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Data flow pipeline */}
          <div className="flex flex-col justify-center px-8 lg:px-10 py-10">
            <div className="font-mono text-[11px] font-medium tracking-widest text-white/50 mb-8">[ DATA FLOW PIPELINE ]</div>

            {/* Vertical pipeline with connecting lines */}
            <div className="relative pl-8">
              {/* Vertical connecting line */}
              <div className="absolute left-[11px] top-3 bottom-3 w-px bg-gradient-to-b from-emerald-500/30 via-purple-500/20 to-amber-500/30" />

              {[
                { label: "Cron / HTTP Trigger", color: "text-emerald-400", dotColor: "bg-emerald-400", borderColor: "border-emerald-500/30", desc: "Initiates workflow on schedule or request" },
                { label: "CRE Workflow", color: "text-purple-400", dotColor: "bg-purple-400", borderColor: "border-purple-500/30", desc: "Orchestrates compliance logic in TEE" },
                { label: "Data Feeds / Conf. HTTP", color: "text-blue-400", dotColor: "bg-blue-400", borderColor: "border-blue-500/30", desc: "Fetches prices & calls external APIs privately" },
                { label: "Risk Engine", color: "text-white/80", dotColor: "bg-white/60", borderColor: "border-white/20", desc: "Evaluates thresholds & computes risk scores" },
                { label: "EVM Write", color: "text-amber-400", dotColor: "bg-amber-400", borderColor: "border-amber-500/30", desc: "Writes reports & triggers on-chain actions" },
                { label: "OCP Attestation", color: "text-amber-400", dotColor: "bg-amber-400", borderColor: "border-amber-500/30", desc: "Immutable compliance record on-chain" },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
                  className="relative flex items-start gap-4 mb-6 last:mb-0"
                >
                  {/* Dot on the line */}
                  <div className={`absolute -left-8 top-1.5 w-[7px] h-[7px] rounded-full ${step.dotColor} ring-2 ring-black`} />

                  <div className="flex-1">
                    <div className={`font-mono text-[13px] font-medium ${step.color} mb-0.5`}>{step.label}</div>
                    <div className="font-sans text-[12px] text-white/45">{step.desc}</div>
                  </div>

                  {/* Step number */}
                  <div className="font-mono text-[9px] text-white/15 mt-0.5">{String(i + 1).padStart(2, '0')}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sticky walkthrough ── */}
        <StickyWalkthrough />

        {/* ── Full Architecture SVG (full-width) ── */}
        <div className="border-b border-grid border-white/15">
          <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] font-medium tracking-widest text-white/50">
                [ 08 — FULL ARCHITECTURE ]
              </span>
              <span className="font-mono text-[11px] tracking-widest text-white/35">
                COMPLETE SYSTEM OVERVIEW
              </span>
            </div>
          </div>
          <div className="bg-black p-4 lg:p-8">
            <div className="w-full aspect-[2/1] bg-black rounded-xl border border-white/10 overflow-hidden relative max-w-[1200px] mx-auto">
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/30 m-2 z-10" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white/30 m-2 z-10" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white/30 m-2 z-10" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/30 m-2 z-10" />
              <SvgFullArchitecture />
            </div>
          </div>
          <div className="px-6 py-4 border-t border-grid border-white/15">
            <p className="font-sans text-[14px] text-white/50 leading-relaxed max-w-3xl mx-auto text-center">
              Five layers — from triggers to privacy — working together as an autonomous compliance engine.
              Chainlink CRE orchestrates the workflows, Data Feeds provide market data, Confidential Compute
              protects sensitive operations, and OCP attestations create the immutable audit trail.
            </p>
          </div>
        </div>

        {/* ── Deployed Contracts ── */}
        <div className="border-b border-grid border-white/15">
          <div className="px-6 py-4 border-b border-grid border-white/15 bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-amber-400/60" strokeWidth={1.5} />
              <span className="font-mono text-[13px] font-medium tracking-widest text-white/70">DEPLOYED CONTRACTS</span>
            </div>
            <span className="font-mono text-[11px] text-white/40">SEPOLIA TESTNET</span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {contracts.map((c) => (
              <a
                key={c.name}
                href={`https://sepolia.etherscan.io/address/${c.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 flex items-center gap-4 hover:bg-white/[0.05] transition-colors group"
              >
                <Database className="w-3.5 h-3.5 text-amber-400/30 shrink-0" strokeWidth={1.5} />
                <span className="font-mono text-[13px] font-medium text-white/60 w-44 shrink-0">{c.name}</span>
                <span className="font-mono text-[13px] text-white/50 group-hover:text-white/75 flex-1 truncate transition-colors">
                  {c.address}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50 shrink-0 transition-colors" strokeWidth={1.5} />
              </a>
            ))}
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="h-8 bg-hatch-pattern border-t border-grid border-white/15 shrink-0" />
      </div>
    </div>
  );
}
