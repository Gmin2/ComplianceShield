import { motion } from 'motion/react';

export function SvgProblem() {
  return (
    <svg viewBox="0 0 800 500" className="w-full h-full bg-black font-mono">
      <defs>
        <radialGradient id="problem-redGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(248,113,113,0.2)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <filter id="problem-glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Title */}
      <text x="400" y="35" fill="rgba(255,255,255,0.4)" fontSize="11" textAnchor="middle" letterSpacing="0.1em">
        DeFi WITHOUT COMPLIANCE INFRASTRUCTURE
      </text>

      {/* Central DeFi Protocol Box */}
      <g transform="translate(400, 250)">
        <motion.rect
          x="-70" y="-45" width="140" height="90" rx="8"
          fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"
          animate={{ stroke: ['rgba(255,255,255,0.3)', 'rgba(248,113,113,0.6)', 'rgba(255,255,255,0.3)'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <text x="0" y="-15" fill="#fff" fontSize="14" textAnchor="middle" fontWeight="600">DeFi Protocol</text>
        <text x="0" y="5" fill="rgba(255,255,255,0.5)" fontSize="10" textAnchor="middle">Treasury · Vault · Token</text>
        <text x="0" y="25" fill="rgba(248,113,113,0.6)" fontSize="10" textAnchor="middle">NO COMPLIANCE LAYER</text>
      </g>

      {/* Red danger glow behind protocol */}
      <circle cx="400" cy="250" r="120" fill="url(#problem-redGlow)" />

      {/* Threat 1: Regulatory Fine (top-left) */}
      <g transform="translate(140, 120)">
        <motion.g
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect x="-55" y="-30" width="110" height="60" rx="6" fill="rgba(248,113,113,0.05)" stroke="#f87171" strokeWidth="1.5" />
          {/* Gavel icon */}
          <rect x="-10" y="-15" width="20" height="6" rx="2" fill="#f87171" />
          <rect x="-3" y="-9" width="6" height="18" rx="1" fill="#f87171" />
          <text x="0" y="20" fill="#f87171" fontSize="10" textAnchor="middle" fontWeight="600">$50M FINE</text>
        </motion.g>
        <text x="0" y="45" fill="rgba(255,255,255,0.5)" fontSize="9" textAnchor="middle">Regulatory Action</text>
      </g>

      {/* Connection: Regulatory → Protocol */}
      <motion.line
        x1="200" y1="145" x2="335" y2="220"
        stroke="rgba(248,113,113,0.4)" strokeWidth="1.5" strokeDasharray="6 4"
        animate={{ strokeDashoffset: [0, -20] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      />

      {/* Threat 2: Data Breach (top-right) */}
      <g transform="translate(660, 120)">
        <motion.g
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        >
          <rect x="-55" y="-30" width="110" height="60" rx="6" fill="rgba(248,113,113,0.05)" stroke="#f87171" strokeWidth="1.5" />
          {/* Broken shield */}
          <path d="M-8,-18 L0,-22 L8,-18 L8,-6 C8,2 0,8 0,8 C0,8 -8,2 -8,-6 Z" fill="none" stroke="#f87171" strokeWidth="1.5" />
          <line x1="-4" y1="-14" x2="4" y2="-2" stroke="#f87171" strokeWidth="1.5" />
          <text x="0" y="20" fill="#f87171" fontSize="10" textAnchor="middle" fontWeight="600">DATA LEAKED</text>
        </motion.g>
        <text x="0" y="45" fill="rgba(255,255,255,0.5)" fontSize="9" textAnchor="middle">Sensitive Data Exposed</text>
      </g>

      {/* Connection: Data Breach → Protocol */}
      <motion.line
        x1="600" y1="145" x2="465" y2="220"
        stroke="rgba(248,113,113,0.4)" strokeWidth="1.5" strokeDasharray="6 4"
        animate={{ strokeDashoffset: [0, -20] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 0.3 }}
      />

      {/* Threat 3: Sanctions Violation (bottom-left) */}
      <g transform="translate(140, 380)">
        <motion.g
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        >
          <rect x="-55" y="-30" width="110" height="60" rx="6" fill="rgba(248,113,113,0.05)" stroke="#f87171" strokeWidth="1.5" />
          {/* X mark */}
          <circle cx="0" cy="-8" r="12" fill="none" stroke="#f87171" strokeWidth="1.5" />
          <line x1="-6" y1="-14" x2="6" y2="-2" stroke="#f87171" strokeWidth="2" />
          <line x1="6" y1="-14" x2="-6" y2="-2" stroke="#f87171" strokeWidth="2" />
          <text x="0" y="20" fill="#f87171" fontSize="10" textAnchor="middle" fontWeight="600">SANCTIONED</text>
        </motion.g>
        <text x="0" y="45" fill="rgba(255,255,255,0.5)" fontSize="9" textAnchor="middle">Unscreened Addresses</text>
      </g>

      {/* Connection: Sanctions → Protocol */}
      <motion.line
        x1="200" y1="360" x2="335" y2="285"
        stroke="rgba(248,113,113,0.4)" strokeWidth="1.5" strokeDasharray="6 4"
        animate={{ strokeDashoffset: [0, -20] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 0.6 }}
      />

      {/* Threat 4: Undercollateralized (bottom-right) */}
      <g transform="translate(660, 380)">
        <motion.g
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        >
          <rect x="-55" y="-30" width="110" height="60" rx="6" fill="rgba(248,113,113,0.05)" stroke="#f87171" strokeWidth="1.5" />
          {/* Down arrow / collapse */}
          <path d="M-8,-16 L0,-10 L8,-16" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
          <path d="M-8,-8 L0,-2 L8,-8" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
          <text x="0" y="20" fill="#f87171" fontSize="10" textAnchor="middle" fontWeight="600">INSOLVENT</text>
        </motion.g>
        <text x="0" y="45" fill="rgba(255,255,255,0.5)" fontSize="9" textAnchor="middle">No Reserve Monitoring</text>
      </g>

      {/* Connection: Undercollat → Protocol */}
      <motion.line
        x1="600" y1="360" x2="465" y2="285"
        stroke="rgba(248,113,113,0.4)" strokeWidth="1.5" strokeDasharray="6 4"
        animate={{ strokeDashoffset: [0, -20] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 0.9 }}
      />

      {/* Pulsing danger ring around protocol */}
      <motion.circle
        cx="400" cy="250" r="80" fill="none" stroke="rgba(248,113,113,0.3)" strokeWidth="1"
        animate={{ r: [80, 110], opacity: [0.6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
      />
      <motion.circle
        cx="400" cy="250" r="80" fill="none" stroke="rgba(248,113,113,0.3)" strokeWidth="1"
        animate={{ r: [80, 110], opacity: [0.6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 1.25 }}
      />

      {/* Bottom caption */}
      <text x="400" y="470" fill="rgba(255,255,255,0.35)" fontSize="10" textAnchor="middle">
        Without automated compliance, every protocol is one transaction away from disaster
      </text>
    </svg>
  );
}
