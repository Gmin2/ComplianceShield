import { motion } from 'motion/react';

const cards = [
  {
    id: "01",
    title: "Risk Sentinel.",
    description: "Automated risk scoring via Chainlink Data Feeds. ETH/USD & BTC/USD drawdown monitoring with on-chain alerts.",
    image: "https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=800&auto=format&fit=crop",
    align: "left" as const,
  },
  {
    id: "02",
    title: "Sanctions Guard.",
    description: "Real-time OFAC screening via TEE-secured APIs. Automatic address blocking with on-chain attestations.",
    image: "https://images.unsplash.com/photo-1633265486064-086b219458ec?q=80&w=800&auto=format&fit=crop",
    align: "right" as const,
  },
  {
    id: "03",
    title: "Reserve Watchdog.",
    description: "Proof-of-reserves monitoring with TEE-secured bank APIs. Auto-pause on undercollateralization.",
    image: "https://images.unsplash.com/photo-1582139329536-e7284fece509?q=80&w=800&auto=format&fit=crop",
    align: "center" as const,
  }
];

export function Security() {
  return (
    <section className="relative py-32 border-b border-grid border-white/15 bg-hatch-pattern overflow-hidden">
      {/* Vertical Grid Lines */}
      <div className="absolute inset-0 pointer-events-none flex justify-between px-24">
        <div className="w-[1px] h-full bg-white/5"></div>
        <div className="w-[1px] h-full bg-white/5"></div>
      </div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="text-center mb-32">
          <h2 className="font-mono text-lg md:text-xl tracking-widest uppercase mb-8">[ WORKFLOWS ]</h2>
          <p className="font-sans text-base md:text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Three autonomous Chainlink CRE workflows powering real-time
            compliance monitoring, sanctions screening, and reserve verification.
          </p>
        </div>

        <div className="relative flex flex-col gap-4">
          {/* Background blueprint lines */}
          <div className="absolute top-[20%] left-0 w-full h-[1px] bg-white/10"></div>
          <div className="absolute top-[60%] left-0 w-full h-[1px] bg-white/10"></div>
          <div className="absolute top-0 left-1/4 w-[1px] h-full bg-white/10"></div>
          <div className="absolute top-0 right-1/4 w-[1px] h-full bg-white/10"></div>

          {cards.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className={`relative w-full max-w-[600px] ${
                card.align === 'left' ? 'mr-auto' :
                card.align === 'right' ? 'ml-auto' :
                'mx-auto'
              }`}
            >
              {/* Construction lines */}
              <div className="absolute -top-6 -left-6 w-12 h-[1px] bg-white/20"></div>
              <div className="absolute -top-6 -left-6 w-[1px] h-12 bg-white/20"></div>
              <div className="absolute -bottom-6 -right-6 w-12 h-[1px] bg-white/20"></div>
              <div className="absolute -bottom-6 -right-6 w-[1px] h-12 bg-white/20"></div>

              <div className="border-[3px] border-white/20 bg-[#050505] p-1 relative overflow-hidden group shadow-2xl">
                {/* Corner dots */}
                <div className="absolute top-3 left-3 w-1.5 h-1.5 rounded-full bg-white/40 z-20"></div>
                <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-white/40 z-20"></div>
                <div className="absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-white/40 z-20"></div>
                <div className="absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-white/40 z-20"></div>

                <div className="grid grid-cols-2 gap-6 p-8 relative z-10 bg-black/50">
                  <div className="flex flex-col justify-center">
                    <span className="font-mono text-[10px] tracking-widest text-white/50 mb-4">
                      [ {card.id} ]
                    </span>
                    <h3 className="font-sans text-2xl font-light tracking-tight mb-3">
                      {card.title}
                    </h3>
                    <p className="font-sans text-xs text-white/50 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div className="relative h-40 overflow-hidden border border-white/5">
                    <div className="absolute inset-0 bg-black/20 z-10 group-hover:bg-transparent transition-colors duration-500"></div>
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover dither-filter scale-105 group-hover:scale-100 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
