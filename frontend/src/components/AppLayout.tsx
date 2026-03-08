import { NavLink, Outlet, Link } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useDisconnect } from 'wagmi';
import { Clock } from './Clock';
import {
  LayoutDashboard,
  GitBranch,
  ShieldAlert,
  ArrowLeftRight,
  Vault,
  Activity,
  Settings,
} from 'lucide-react';

const navItems = [
  { to: "/dashboard", label: "DASHBOARD", icon: LayoutDashboard },
  { to: "/workflows", label: "WORKFLOWS", icon: GitBranch },
  { to: "/sanctions", label: "SANCTIONS", icon: ShieldAlert },
  { to: "/transfers", label: "TRANSFERS", icon: ArrowLeftRight },
  { to: "/vault", label: "VAULT", icon: Vault },
  { to: "/risk", label: "RISK", icon: Activity },
  { to: "/admin", label: "ADMIN", icon: Settings },
];

function WalletButton() {
  const { disconnect } = useDisconnect();

  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, mounted }) => {
        const connected = mounted && account && chain;
        return (
          <button
            onClick={connected ? () => disconnect() : openConnectModal}
            className="font-mono text-[11px] tracking-widest uppercase px-4 py-2 border border-white/15 bg-white/5 hover:bg-white/10 transition-colors"
          >
            {connected ? account.displayName : "CONNECT"}
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}

export function AppLayout() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white/30 flex justify-center">
      <div className="w-full max-w-[1600px] flex min-h-screen border-x border-grid border-white/15">

        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-56 lg:w-64 border-r border-grid border-white/15 shrink-0 bg-black">
          {/* Logo */}
          <Link to="/" className="block px-5 py-5 border-b border-grid border-white/15 flex items-center gap-3 hover:bg-white/[0.03] transition-colors">
            <div className="w-7 h-7 rounded-[100%] border border-white/40 relative flex items-center justify-center overflow-hidden shrink-0">
              <div className="absolute w-full h-[1px] bg-white/40 top-1/2 -translate-y-1/2"></div>
              <div className="w-2 h-1.5 bg-white z-10 skew-x-[30deg]"></div>
            </div>
            <div>
              <div className="font-sans font-bold tracking-[0.15em] text-[13px] leading-none">
                COMPLIANCESHIELD<span className="text-[7px] align-top ml-0.5">&trade;</span>
              </div>
              <div className="font-mono text-[7px] tracking-widest text-white/60 mt-0.5">ON-CHAIN COMPLIANCE</div>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex-1 py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-3 font-mono text-[12px] tracking-[0.15em] transition-all relative group ${
                    isActive
                      ? "text-white bg-white/[0.06]"
                      : "text-white/60 hover:text-white/70 hover:bg-white/[0.03]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 bg-white/80" />
                    )}
                    <item.icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Sidebar footer */}
          <div className="border-t border-grid border-white/15 px-5 py-4 bg-hatch-pattern">
            <div className="font-mono text-[10px] tracking-widest text-white/50 leading-relaxed">
              SEPOLIA TESTNET<br />
              CHAINLINK CRE v1.3
            </div>
          </div>
        </aside>

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="flex items-center justify-between px-6 py-4 border-b border-grid border-white/15 shrink-0">
            <Clock />
            <div className="flex items-center gap-6">
              <nav className="md:hidden flex gap-4 font-mono text-[11px] tracking-[0.12em] text-white/60">
                <NavLink to="/dashboard" className={({ isActive }) => isActive ? "text-white" : "hover:text-white/60"}>DASH</NavLink>
                <NavLink to="/workflows" className={({ isActive }) => isActive ? "text-white" : "hover:text-white/60"}>FLOW</NavLink>
                <NavLink to="/transfers" className={({ isActive }) => isActive ? "text-white" : "hover:text-white/60"}>XFER</NavLink>
                <NavLink to="/risk" className={({ isActive }) => isActive ? "text-white" : "hover:text-white/60"}>RISK</NavLink>
              </nav>
              <WalletButton />
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
