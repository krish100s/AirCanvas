import { motion, useReducedMotion } from 'framer-motion';
import SectionHeader from '@/components/common/SectionHeader.jsx';
import { FEATURES } from '@/constants/content.js';

function FeatureAccentVisual({ id }) {
  if (id === 'gesture-drawing') {
    return (
      <div className="flex h-12 items-center rounded-xl border border-border-subtle bg-obsidian px-4">
        <svg viewBox="0 0 180 28" fill="none" className="h-6 w-full" aria-hidden="true">
          <path
            d="M4 20 C 32 4, 58 24, 90 12 C 122 0, 148 22, 176 8"
            stroke="#B6FF3B"
            strokeOpacity="0.22"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            pathLength="1000"
            d="M4 20 C 32 4, 58 24, 90 12 C 122 0, 148 22, 176 8"
            stroke="#B6FF3B"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="animate-stroke-loop-slow"
          />
          <circle cx="90" cy="12" r="2.8" fill="#090B09" stroke="#F5F7F2" strokeWidth="1.4" />
          <circle cx="176" cy="8" r="3" fill="#B6FF3B" />
        </svg>
      </div>
    );
  }

  if (id === 'hand-tracking') {
    return (
      <div className="flex h-12 items-center justify-between rounded-xl border border-border-subtle bg-obsidian px-4 font-mono text-[10px] text-metallic-silver">
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3, 4].map((node) => {
            const isActive = node === 2;
            return (
              <span
                key={node}
                className={
                  isActive
                    ? 'relative flex h-2.5 w-2.5'
                    : 'h-2 w-2 rounded-full border border-border-strong bg-graphite transition-colors duration-300 group-hover:border-neon-lime/50'
                }
              >
                {isActive && (
                  <>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-lime opacity-65" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-neon-lime" />
                  </>
                )}
              </span>
            );
          })}
        </div>
        <span className="text-neon-lime">INDEX · LOCKED</span>
      </div>
    );
  }

  if (id === 'touchless-ui') {
    return (
      <div className="flex h-12 items-center gap-2 rounded-xl border border-border-subtle bg-obsidian px-3 font-mono text-[10px]">
        <span className="rounded-md bg-neon-lime px-2.5 py-1 font-semibold text-obsidian transition-transform duration-300 group-hover:scale-[1.03]">
          Index · Draw
        </span>
        <span className="rounded-md border border-border-strong bg-graphite px-2.5 py-1 text-metallic-silver transition-colors duration-300 group-hover:border-neon-lime/35 group-hover:text-soft-white">
          2-Finger · Move
        </span>
        <span className="hidden rounded-md border border-border-subtle px-2.5 py-1 text-metallic-silver/80 transition-colors duration-300 group-hover:border-border-strong sm:inline">
          Pinch · Select
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-12 items-center justify-between rounded-xl border border-border-subtle bg-obsidian px-4 font-mono text-[10px]">
      <div className="flex items-center gap-2">
        <span className="rounded border border-neon-lime/45 bg-graphite px-2 py-0.5 text-soft-white transition-colors duration-300 group-hover:border-neon-lime">
          .png
        </span>
        <span className="rounded border border-border-subtle bg-graphite/60 px-2 py-0.5 text-metallic-silver">
          Local Save
        </span>
      </div>
      <span className="text-metallic-silver transition-colors duration-300 group-hover:text-neon-lime">
        Hi-DPI Export
      </span>
    </div>
  );
}

function FeaturesSection() {
  const prefersReducedMotion = useReducedMotion();

  const handleCardMouseMove = (event) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty('--spot-x', `${x}px`);
    event.currentTarget.style.setProperty('--spot-y', `${y}px`);
  };

  return (
    <section
      id="features"
      className="scroll-mt-20 border-b border-border-subtle bg-obsidian py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="Capabilities"
            title="Built for fluid, touchless expression."
            description="Every interaction is tuned for clarity and immediacy—turning natural hand motion into a dependable creative instrument."
          />
          <p className="font-mono text-xs text-metallic-silver">
            04 core modules · Local processing
          </p>
        </div>

        {/* Architectural 2x2 Grid */}
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.id}
                onMouseMove={handleCardMouseMove}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                className="feature-card-sheen group relative flex flex-col justify-between rounded-2xl border border-border-subtle bg-graphite/75 p-7 transition-[border-color,box-shadow,background-color] duration-300 hover:border-neon-lime/55 hover:bg-graphite/95 hover:shadow-[0_14px_40px_-18px_rgba(182,255,59,0.22)] sm:p-8"
              >
                {/* Cursor-following subtle inner spotlight (CSS vars, zero re-renders) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(182, 255, 59, 0.09), transparent 68%)',
                  }}
                />

                {/* Top illuminated hairline on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-lime/0 to-transparent transition-all duration-300 group-hover:via-neon-lime/80"
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4">
                    <motion.div
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { scale: 1.08, rotate: -6 }
                      }
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-strong bg-obsidian text-neon-lime transition-[border-color,box-shadow,transform] duration-300 group-hover:border-neon-lime/65 group-hover:shadow-[0_0_20px_rgba(182,255,59,0.2)]"
                    >
                      <Icon
                        className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                        strokeWidth={1.85}
                      />
                    </motion.div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-metallic-silver transition-colors duration-300 group-hover:text-neon-lime">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-soft-white sm:text-2xl">
                    {feature.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-metallic-silver sm:text-[15px]">
                    {feature.description}
                  </p>
                </div>

                <div className="relative z-10 mt-8 space-y-3">
                  <FeatureAccentVisual id={feature.id} />
                  <p className="font-mono text-[11px] text-metallic-silver/90">
                    {feature.meta}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FeaturesSection;
