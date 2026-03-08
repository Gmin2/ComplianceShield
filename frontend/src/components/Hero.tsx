import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Clock } from './Clock';
import { HeroAnimation } from './HeroAnimation';

export function Hero() {
  return (
    <section className="relative h-screen max-h-screen flex flex-col border-b border-grid border-white/15 overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="grid grid-cols-3 items-center px-6 py-4 border-b border-grid border-white/15">
        <div className="flex items-center">
          <Clock />
        </div>
        <div className="text-center font-sans font-bold tracking-[0.2em] text-[13px] flex items-center justify-center">
          COMPLIANCESHIELD<span className="text-[8px] align-top leading-none mt-0.5 ml-0.5">&trade;</span>
        </div>
        <div className="flex justify-end items-center gap-8">
          <nav className="hidden md:flex gap-8 font-mono text-[9px] tracking-[0.15em] text-white/50">
            <Link to="/dashboard" className="hover:text-white transition-colors">DASHBOARD</Link>
            <Link to="/workflows" className="hover:text-white transition-colors">WORKFLOWS</Link>
            <Link to="/architecture" className="hover:text-white transition-colors">ARCHITECTURE</Link>
          </nav>
          <Link to="/dashboard" className="font-mono text-[10px] tracking-widest uppercase px-4 py-2 border border-white/20 bg-white/5 hover:bg-white/10 transition-colors">
            LAUNCH APP
          </Link>
        </div>
      </header>

      {/* Massive Headline */}
      <div className="px-6 py-8 border-b border-grid border-white/15 flex items-center justify-center overflow-hidden w-full">
        <motion.h1
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="font-serif text-[10vw] md:text-[7vw] lg:text-[6.5vw] leading-[0.85] tracking-tight text-center whitespace-nowrap w-full"
        >
          On-Chain <span className="italic">Compliance</span>
        </motion.h1>
      </div>

      {/* Sub-header Bar */}
      <div className="grid grid-cols-1 md:grid-cols-[120px_1fr_auto] border-b border-grid border-white/15">
        <div className="border-b md:border-b-0 md:border-r border-grid border-white/15 flex items-center justify-center py-4 px-6">
          <div className="w-14 h-6 rounded-[100%] border border-white/40 relative flex items-center justify-center overflow-hidden">
            <div className="absolute w-full h-[1px] bg-white/40 top-1/2 -translate-y-1/2"></div>
            <div className="w-4 h-3 bg-white z-10 skew-x-[30deg]"></div>
          </div>
        </div>
        <div className="border-b md:border-b-0 md:border-r border-grid border-white/15 flex items-center px-6 py-4 md:py-0 bg-hatch-pattern">
          <p className="font-mono text-[11px] tracking-widest uppercase leading-relaxed text-white">
            Powered by Chainlink<br/>CRE &amp; Data Feeds.
          </p>
        </div>
        <div className="flex flex-col justify-center px-6 py-4">
          <p className="font-mono text-[10px] tracking-widest text-white/60 mb-1">[ COMPLIANCE INFRASTRUCTURE ]</p>
          <p className="font-sans text-[11px] text-white/40">Risk monitoring, sanctions screening &amp; reserve health.</p>
        </div>
      </div>

      {/* Main Visual Area */}
      <div className="flex-1 relative overflow-hidden bg-black min-h-0">
        <div className="absolute top-1/4 left-1/4 z-10 text-white/30 font-mono text-xs select-none">+</div>
        <div className="absolute top-1/4 right-1/4 z-10 text-white/30 font-mono text-xs select-none">+</div>
        <div className="absolute bottom-1/4 left-1/3 z-10 text-white/30 font-mono text-xs select-none">+</div>
        <div className="absolute bottom-1/3 right-1/4 z-10 text-white/30 font-mono text-xs select-none">+</div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
          className="w-full h-full"
        >
          <HeroAnimation />
        </motion.div>

        <div className="absolute bottom-12 right-12 text-right z-10">
          <p className="font-mono text-[10px] tracking-widest text-white/80 uppercase">
            [ On-Chain ] Compliance<br/>Infrastructure for DeFi
          </p>
        </div>

        <div className="absolute bottom-0 left-0 w-full h-8 bg-hatch-pattern border-t border-grid border-white/15 z-10"></div>
      </div>
    </section>
  );
}
