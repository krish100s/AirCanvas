import { motion, useReducedMotion } from 'framer-motion';
import SectionHeader from '@/components/common/SectionHeader.jsx';
import { HOW_IT_WORKS_STEPS } from '@/constants/content.js';

function StepVisual({ step, prefersReducedMotion }) {
  if (step === '01') {
    return (
      <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-obsidian bg-air-grid-fine">
        <div className="relative flex h-16 w-24 items-center justify-center rounded-lg border border-border-strong bg-graphite">
          <span className="absolute -top-1 -left-1 h-2.5 w-2.5 border-t border-l border-neon-lime" />
          <span className="absolute -right-1 -bottom-1 h-2.5 w-2.5 border-r border-b border-neon-lime" />
          <motion.span
            animate={
              prefersReducedMotion ? undefined : { scale: [1, 1.12, 1] }
            }
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-neon-lime/75 bg-obsidian"
          >
            <motion.span
              animate={
                prefersReducedMotion ? undefined : { opacity: [0.65, 1, 0.65] }
              }
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-2.5 w-2.5 rounded-full bg-neon-lime"
            />
          </motion.span>
        </div>
        <span className="absolute right-3 bottom-2.5 font-mono text-[9px] tracking-wider text-neon-lime">
          CAM READY
        </span>
      </div>
    );
  }

  if (step === '02') {
    return (
      <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-obsidian bg-air-grid-fine">
        {/* Subtle horizontal tracking scan line */}
        <span
          aria-hidden="true"
          className="animate-scan-line pointer-events-none absolute inset-x-10 h-px bg-gradient-to-r from-transparent via-neon-lime/70 to-transparent"
        />

        <svg viewBox="0 0 120 90" fill="none" className="relative z-10 h-24 w-28" aria-hidden="true">
          <rect
            x="24"
            y="10"
            width="72"
            height="70"
            rx="10"
            stroke="#323C32"
            strokeDasharray="4 4"
          />
          <motion.g
            animate={
              prefersReducedMotion ? undefined : { y: [0, -2, 0] }
            }
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M60 72 L46 58 L40 44 M60 72 L55 42 L54 22 M60 72 L65 40 L67 24 M60 72 L75 46 L79 34"
              stroke="#B8C0B8"
              strokeOpacity="0.65"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[
              [60, 72, false],
              [40, 44, false],
              [54, 22, true],
              [67, 24, false],
              [79, 34, false],
            ].map(([cx, cy, active], idx) => (
              <motion.circle
                key={idx}
                cx={cx}
                cy={cy}
                r={active ? 4 : 2.6}
                fill={active ? '#B6FF3B' : '#171C17'}
                stroke={active ? '#F5F7F2' : '#B8C0B8'}
                strokeWidth="1.3"
                animate={
                  !prefersReducedMotion && active
                    ? { r: [3.8, 5, 3.8] }
                    : undefined
                }
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
          </motion.g>
        </svg>
        <span className="absolute right-3 bottom-2.5 font-mono text-[9px] tracking-wider text-metallic-silver">
          LOCKED
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-obsidian bg-air-grid-fine">
      <svg viewBox="0 0 180 80" fill="none" className="h-20 w-44" aria-hidden="true">
        <path
          d="M16 58 C 44 18, 72 68, 102 34 C 122 12, 146 26, 162 20"
          stroke="#B6FF3B"
          strokeOpacity="0.18"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          pathLength="1000"
          d="M16 58 C 44 18, 72 68, 102 34 C 122 12, 146 26, 162 20"
          stroke="#B6FF3B"
          strokeWidth="3.2"
          strokeLinecap="round"
          className="animate-stroke-loop"
        />
        <path
          d="M28 66 C 56 38, 92 70, 148 42"
          stroke="#F5F7F2"
          strokeOpacity="0.28"
          strokeWidth="1.4"
          strokeDasharray="3 5"
          strokeLinecap="round"
        />
        <circle cx="162" cy="20" r="4.5" fill="#B6FF3B" />
        <motion.circle
          cx="162"
          cy="20"
          r="9"
          stroke="#B6FF3B"
          strokeWidth="1"
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [0.85, 1.5, 0.85], opacity: [0.65, 0, 0.65] }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          style={{ transformOrigin: '162px 20px' }}
        />
      </svg>
      <span className="absolute right-3 bottom-2.5 font-mono text-[9px] tracking-wider text-neon-lime">
        DRAWING
      </span>
    </div>
  );
}

function HowItWorksSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-border-subtle bg-graphite/25 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeader
          eyebrow="How It Works"
          title="Three steps from empty air to finished art."
          description="No setup wizards, no drivers, and no external controllers. Open AirCanvas in your browser and start moving."
        />

        <div className="relative mt-14 grid gap-6 lg:grid-cols-3">
          {/* Animated Desktop Horizontal Connector Timeline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[1.85rem] right-12 left-12 hidden lg:block"
          >
            <div className="h-px w-full border-t border-dashed border-border-strong" />
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.05, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-neon-lime/70 via-neon-lime/40 to-neon-lime/70"
            />
            <span
              className="animate-timeline-pulse absolute -top-[3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-neon-lime shadow-[0_0_10px_rgba(182,255,59,0.9)]"
            />
          </div>

          {HOW_IT_WORKS_STEPS.map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              className="group relative flex flex-col rounded-2xl border border-border-subtle bg-obsidian p-6 transition-colors duration-300 hover:border-neon-lime/40 sm:p-7"
            >
              {/* Step Number Pill */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex h-10 items-center rounded-lg border border-border-strong bg-graphite px-3 font-mono text-sm font-semibold text-neon-lime transition-colors duration-300 group-hover:border-neon-lime/60">
                  {item.step}
                </span>
                <span className="font-mono text-[10px] tracking-[0.16em] text-metallic-silver transition-colors duration-300 group-hover:text-neon-lime">
                  {item.status}
                </span>
              </div>

              {/* Visual Diagram */}
              <div className="mt-6">
                <StepVisual
                  step={item.step}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>

              <h3 className="mt-6 text-xl font-semibold tracking-tight text-soft-white">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-metallic-silver">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
