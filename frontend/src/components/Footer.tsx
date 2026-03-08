import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="relative">
      {/* Main CTA Area */}
      <div className="py-40 flex flex-col items-center justify-center text-center px-6 border-b border-grid border-white/15 relative overflow-hidden">
        {/* Background side panels with corner brackets */}
        <div className="absolute top-0 left-0 w-[100px] h-full border-r border-grid border-white/15 bg-hatch-pattern opacity-50">
          <div className="absolute top-4 left-4 w-3 h-3 border-t border-l border-white/30"></div>
          <div className="absolute top-4 right-4 w-3 h-3 border-t border-r border-white/30"></div>
          <div className="absolute bottom-4 left-4 w-3 h-3 border-b border-l border-white/30"></div>
          <div className="absolute bottom-4 right-4 w-3 h-3 border-b border-r border-white/30"></div>
        </div>
        <div className="absolute top-0 right-0 w-[100px] h-full border-l border-grid border-white/15 bg-hatch-pattern opacity-50">
          <div className="absolute top-4 left-4 w-3 h-3 border-t border-l border-white/30"></div>
          <div className="absolute top-4 right-4 w-3 h-3 border-t border-r border-white/30"></div>
          <div className="absolute bottom-4 left-4 w-3 h-3 border-b border-l border-white/30"></div>
          <div className="absolute bottom-4 right-4 w-3 h-3 border-b border-r border-white/30"></div>
        </div>

        <div className="mb-12 flex items-center gap-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[100%] border border-white/40 relative flex items-center justify-center overflow-hidden">
              <div className="absolute w-full h-[1px] bg-white/40 top-1/2 -translate-y-1/2"></div>
              <div className="w-2.5 h-2 bg-white z-10 skew-x-[30deg]"></div>
            </div>
            <div>
              <div className="font-sans font-bold tracking-widest text-sm">
                COMPLIANCESHIELD<span className="text-[8px] align-top leading-none ml-0.5">&trade;</span>
              </div>
              <div className="font-mono text-[7px] tracking-widest text-white/50 uppercase">
                ON-CHAIN COMPLIANCE INFRASTRUCTURE
              </div>
            </div>
          </div>
        </div>

        <h2 className="font-sans text-5xl md:text-6xl lg:text-7xl font-light tracking-tight mb-16 max-w-4xl leading-[1.1]">
          DeFi Without Compliance<br/>Is a Ticking Time Bomb.
        </h2>

        <Link to="/dashboard" className="relative px-10 py-5 bg-white/[0.07] border border-white/15 hover:bg-white/10 transition-colors group inline-block">
          <div className="absolute -top-[1px] -left-[1px] w-2 h-2 border-t border-l border-white/50"></div>
          <div className="absolute -top-[1px] -right-[1px] w-2 h-2 border-t border-r border-white/50"></div>
          <div className="absolute -bottom-[1px] -left-[1px] w-2 h-2 border-b border-l border-white/50"></div>
          <div className="absolute -bottom-[1px] -right-[1px] w-2 h-2 border-b border-r border-white/50"></div>
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-white/80 group-hover:text-white transition-colors">
            LAUNCH APP &mdash; DASHBOARD
          </span>
        </Link>
      </div>

      {/* Bottom Links Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 p-8 border-b border-grid border-white/15 bg-black relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

        <div className="relative z-10 flex flex-col justify-end">
          <p className="font-mono text-[10px] tracking-widest text-white/40 mb-2">[ LINKS ]</p>
          <div className="flex gap-6 font-mono text-[11px] tracking-widest uppercase text-white/80">
            <Link to="/dashboard" className="hover:text-white transition-colors">DASHBOARD,</Link>
            <Link to="/workflows" className="hover:text-white transition-colors">WORKFLOWS,</Link>
            <Link to="/risk" className="hover:text-white transition-colors">RISK MONITOR</Link>
          </div>
        </div>

        <div className="relative z-10 flex flex-col justify-end items-end text-right mt-8 md:mt-0">
          <p className="font-mono text-[10px] tracking-widest text-white/50 uppercase leading-relaxed">
            COMPLIANCESHIELD PROTOCOL<br/>
            POWERED BY CHAINLINK CRE \ SEPOLIA TESTNET
          </p>
        </div>
      </div>
    </footer>
  );
}
