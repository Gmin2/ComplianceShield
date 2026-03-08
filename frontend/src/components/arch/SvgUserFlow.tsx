import { motion } from 'motion/react';

export function SvgUserFlow() {
  return (
    <svg viewBox="0 0 800 500" className="w-full h-full bg-black font-mono">
      <defs>
        <filter id="flow-glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="flow-emeraldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(52,211,153,0.15)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      {/* Title */}
      <text x="400" y="30" fill="rgba(255,255,255,0.4)" fontSize="11" textAnchor="middle" letterSpacing="0.1em">
        USER JOURNEY
      </text>

      {/* ─── Step 1: Connect Wallet ─── */}
      <g transform="translate(120, 130)">
        <motion.rect
          x="-50" y="-40" width="100" height="80" rx="8"
          fill="rgba(52,211,153,0.05)" stroke="#34d399" strokeWidth="1.5"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Wallet icon */}
        <rect x="-14" y="-20" width="28" height="20" rx="3" fill="none" stroke="#34d399" strokeWidth="1.5" />
        <rect x="6" y="-14" width="8" height="8" rx="4" fill="none" stroke="#34d399" strokeWidth="1.5" />
        <line x1="-14" y1="-12" x2="14" y2="-12" stroke="#34d399" strokeWidth="1" />
        <text x="0" y="18" fill="#34d399" fontSize="10" textAnchor="middle" fontWeight="600">CONNECT</text>
        <text x="0" y="30" fill="#34d399" fontSize="10" textAnchor="middle" fontWeight="600">WALLET</text>
        <text x="0" y="55" fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle">MetaMask · WalletConnect</text>

        {/* Step number */}
        <circle cx="-50" cy="-40" r="10" fill="rgba(52,211,153,0.15)" stroke="#34d399" strokeWidth="1" />
        <text x="-50" y="-36" fill="#34d399" fontSize="9" textAnchor="middle" fontWeight="600">1</text>
      </g>

      {/* Arrow 1→2 */}
      <path d="M 175,130 L 230,130" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <motion.circle r="3" fill="#34d399" filter="url(#flow-glow)"
        animate={{ cx: [175, 230] }} cy={130}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      />

      {/* ─── Step 2: Dashboard ─── */}
      <g transform="translate(300, 130)">
        <motion.rect
          x="-55" y="-40" width="110" height="80" rx="8"
          fill="rgba(59,130,246,0.05)" stroke="#3b82f6" strokeWidth="1.5"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        />
        {/* Dashboard grid icon */}
        <rect x="-15" y="-22" width="12" height="8" rx="1" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
        <rect x="3" y="-22" width="12" height="8" rx="1" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
        <rect x="-15" y="-10" width="12" height="8" rx="1" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
        <rect x="3" y="-10" width="12" height="8" rx="1" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
        <text x="0" y="18" fill="#3b82f6" fontSize="10" textAnchor="middle" fontWeight="600">DASHBOARD</text>
        <text x="0" y="30" fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle">Risk · Reserves · Guard</text>
        <text x="0" y="55" fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle">System health overview</text>

        <circle cx="-55" cy="-40" r="10" fill="rgba(59,130,246,0.15)" stroke="#3b82f6" strokeWidth="1" />
        <text x="-55" y="-36" fill="#3b82f6" fontSize="9" textAnchor="middle" fontWeight="600">2</text>
      </g>

      {/* Arrow 2→3 (branches down to two paths) */}
      <path d="M 360,130 L 400,130 L 400,200" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <path d="M 400,200 C 400,240 340,260 300,290" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
      <path d="M 400,200 C 400,240 460,260 500,290" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

      <motion.circle r="3" fill="#3b82f6" filter="url(#flow-glow)"
        animate={{ offsetDistance: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
        style={{ offsetPath: `path('M 400,200 C 400,240 340,260 300,290')` }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      />
      <motion.circle r="3" fill="#a855f7" filter="url(#flow-glow)"
        animate={{ offsetDistance: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
        style={{ offsetPath: `path('M 400,200 C 400,240 460,260 500,290')` }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: 0.5 }}
      />

      {/* ─── Step 3A: Sanctions Check ─── */}
      <g transform="translate(240, 340)">
        <motion.rect
          x="-55" y="-40" width="110" height="80" rx="8"
          fill="rgba(59,130,246,0.05)" stroke="#3b82f6" strokeWidth="1.5"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
        {/* Shield check icon */}
        <path d="M-8,-22 L0,-26 L8,-22 L8,-12 C8,-4 0,0 0,0 C0,0 -8,-4 -8,-12 Z" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
        <path d="M-3,-14 L-1,-12 L4,-17" fill="none" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="0" y="18" fill="#3b82f6" fontSize="10" textAnchor="middle" fontWeight="600">SANCTIONS</text>
        <text x="0" y="30" fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle">Screen addresses</text>

        <circle cx="-55" cy="-40" r="10" fill="rgba(59,130,246,0.15)" stroke="#3b82f6" strokeWidth="1" />
        <text x="-55" y="-36" fill="#3b82f6" fontSize="9" textAnchor="middle" fontWeight="600">3</text>
      </g>

      {/* ─── Step 3B: Transfer ─── */}
      <g transform="translate(560, 340)">
        <motion.rect
          x="-55" y="-40" width="110" height="80" rx="8"
          fill="rgba(168,85,247,0.05)" stroke="#a855f7" strokeWidth="1.5"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        />
        {/* Arrow/send icon */}
        <path d="M-8,-12 L8,-20 L8,-4 Z" fill="none" stroke="#a855f7" strokeWidth="1.5" />
        <line x1="-14" y1="-12" x2="0" y2="-12" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" />
        <text x="0" y="18" fill="#a855f7" fontSize="10" textAnchor="middle" fontWeight="600">TRANSFER</text>
        <text x="0" y="30" fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle">Private · Shielded</text>

        <circle cx="-55" cy="-40" r="10" fill="rgba(168,85,247,0.15)" stroke="#a855f7" strokeWidth="1" />
        <text x="-55" y="-36" fill="#a855f7" fontSize="9" textAnchor="middle" fontWeight="600">3</text>
      </g>

      {/* Arrows from 3A and 3B converge to Step 4 */}
      <path d="M 300,385 C 300,420 350,440 400,440" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
      <path d="M 500,385 C 500,420 450,440 400,440" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

      <motion.circle r="3" fill="#3b82f6" filter="url(#flow-glow)"
        animate={{ offsetDistance: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
        style={{ offsetPath: `path('M 300,385 C 300,420 350,440 400,440')` }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 2 }}
      />
      <motion.circle r="3" fill="#a855f7" filter="url(#flow-glow)"
        animate={{ offsetDistance: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
        style={{ offsetPath: `path('M 500,385 C 500,420 450,440 400,440')` }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 2.5 }}
      />

      {/* ─── Step 4: OCP Attestation ─── */}
      <g transform="translate(400, 460)">
        <motion.rect
          x="-65" y="-18" width="130" height="36" rx="18"
          fill="rgba(251,191,36,0.1)" stroke="#fbbf24" strokeWidth="1.5"
          animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle cx="-45" cy="0" r="8" fill="#fbbf24" />
        <path d="M-48,0 L-46,2 L-42,-2" fill="none" stroke="#000" strokeWidth="1.5" />
        <text x="5" y="4" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="600">OCP ATTESTATION</text>

        <circle cx="-65" cy="-18" r="10" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" strokeWidth="1" />
        <text x="-65" y="-14" fill="#fbbf24" fontSize="9" textAnchor="middle" fontWeight="600">4</text>
      </g>

      {/* ─── Right side: Compliance Pipeline Detail ─── */}
      <g transform="translate(680, 130)">
        <text x="0" y="-20" fill="rgba(255,255,255,0.35)" fontSize="9" textAnchor="middle" letterSpacing="0.08em">BEHIND THE SCENES</text>

        {[
          { label: 'Policy Check', color: '#34d399' },
          { label: 'TEE Screening', color: '#a855f7' },
          { label: 'Risk Eval', color: '#3b82f6' },
          { label: 'EVM Write', color: '#fbbf24' },
        ].map((step, i) => (
          <g key={step.label} transform={`translate(0, ${i * 50})`}>
            <motion.rect
              x="-45" y="-14" width="90" height="28" rx="4"
              fill="rgba(255,255,255,0.02)" stroke={step.color} strokeWidth="1" opacity={0.6}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 0.6, x: 0 }}
              transition={{ delay: 0.5 + i * 0.15, duration: 0.6 }}
            />
            <motion.text
              x="0" y="3" fill={step.color} fontSize="9" textAnchor="middle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.15 }}
            >{step.label}</motion.text>

            {/* Connecting line to next step */}
            {i < 3 && (
              <line x1="0" y1="14" x2="0" y2="36" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2 2" />
            )}
          </g>
        ))}

        {/* Flowing dot through pipeline */}
        <motion.circle
          r="3" fill="#34d399" filter="url(#flow-glow)"
          cx={0}
          animate={{ cy: [-14, 186] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
      </g>
    </svg>
  );
}
