import { motion } from 'motion/react';

export function HeroAnimation() {
  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden bg-black/40">
      {/* Subtle radial glow behind the animation */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(52,211,153,0.08)_0%,transparent_60%)]" />

      <svg viewBox="0 0 800 600" className="w-full h-full max-w-4xl" style={{ filter: 'drop-shadow(0 0 30px rgba(0,0,0,0.8))' }}>
        <g transform="translate(400, 320)">
          {/* --- Base Grid --- */}
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }}>
            {/* Large Base Plate */}
            <polygon points="0,150 300,0 0,-150 -300,0" fill="rgba(255,255,255,0.01)" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <polygon points="0,160 300,10 300,0 0,150" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <polygon points="-300,10 0,160 0,150 -300,0" fill="rgba(255,255,255,0.005)" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

            {/* Inner Grid Lines */}
            {[...Array(5)].map((_, i) => (
              <g key={`grid-${i}`}>
                <line x1={-240 + i * 60} y1={-30 + i * 30} x2={60 + i * 60} y2={120 - i * 30} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1={-60 - i * 60} y1={120 - i * 30} x2={240 - i * 60} y2={-30 + i * 30} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              </g>
            ))}
          </motion.g>

          {/* --- Central Processor (The Enclave) --- */}
          <motion.g
            animate={{ y: [-8, 8, -8] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Main Cube */}
            <polygon points="0,-80 80,-40 0,0 -80,-40" fill="rgba(0,0,0,0.9)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
            <polygon points="-80,-40 0,0 0,80 -80,40" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            <polygon points="0,0 80,-40 80,40 0,80" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

            {/* Inner Glowing Core */}
            <motion.polygon
              points="0,-60 40,-40 0,-20 -40,-40"
              fill="rgba(52, 211, 153, 0.15)"
              stroke="#34d399"
              strokeWidth="1"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Top details */}
            <polygon points="0,-70 20,-60 0,-50 -20,-60" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          </motion.g>

          {/* --- Peripheral Nodes --- */}
          {/* Left Node */}
          <motion.g animate={{ y: [-4, 4, -4] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}>
            <polygon points="-160,-20 -120,0 -160,20 -200,0" fill="rgba(0,0,0,0.8)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <polygon points="-200,0 -160,20 -160,40 -200,20" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <polygon points="-160,20 -120,0 -120,20 -160,40" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <motion.path
              d="M -160,10 L -80,-30"
              stroke="#34d399" strokeWidth="1.5" strokeDasharray="4 4" fill="none"
              animate={{ strokeDashoffset: [8, 0] }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </motion.g>

          {/* Right Node */}
          <motion.g animate={{ y: [-3, 3, -3] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}>
            <polygon points="160,-20 200,0 160,20 120,0" fill="rgba(0,0,0,0.8)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <polygon points="120,0 160,20 160,40 120,20" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <polygon points="160,20 200,0 200,20 160,40" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <motion.path
              d="M 160,10 L 80,-30"
              stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 4" fill="none"
              animate={{ strokeDashoffset: [0, 8] }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </motion.g>

          {/* Top Node */}
          <motion.g animate={{ y: [-5, 5, -5] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}>
            <polygon points="0,-180 40,-160 0,-140 -40,-160" fill="rgba(0,0,0,0.8)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <polygon points="-40,-160 0,-140 0,-120 -40,-140" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <polygon points="0,-140 40,-160 40,-140 0,-120" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <motion.path
              d="M 0,-130 L 0,-80"
              stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="4 4" fill="none"
              animate={{ strokeDashoffset: [8, 0] }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </motion.g>

          {/* --- Orbital Rings --- */}
          <ellipse
            cx="0" cy="-30" rx="220" ry="110"
            fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"
          />
          <motion.ellipse
            cx="0" cy="-30" rx="220" ry="110"
            fill="none" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="2" strokeDasharray="20 100"
            animate={{ rotateZ: [0, 360] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: '0 -30px' }}
          />
          <motion.ellipse
            cx="0" cy="-30" rx="160" ry="80"
            fill="none" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="1.5" strokeDasharray="40 60"
            animate={{ rotateZ: [360, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: '0 -30px' }}
          />

          {/* --- Scanning Plane --- */}
          <motion.polygon
            points="0,-100 200,0 0,100 -200,0"
            fill="rgba(52, 211, 153, 0.03)"
            stroke="rgba(52, 211, 153, 0.2)"
            strokeWidth="1"
            animate={{
              y: [-120, 120, -120],
              opacity: [0, 1, 0]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Floating Particles */}
          {[...Array(15)].map((_, i) => (
            <motion.circle
              key={`particle-${i}`}
              r="1.5"
              fill="rgba(255,255,255,0.6)"
              initial={{
                x: (Math.random() - 0.5) * 500,
                y: (Math.random() - 0.5) * 300,
                opacity: 0
              }}
              animate={{
                y: "-=80",
                opacity: [0, 1, 0]
              }}
              transition={{
                duration: 2 + Math.random() * 3,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: "linear"
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
