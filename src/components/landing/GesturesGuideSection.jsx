import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '@/components/common/Button.jsx';
import SectionHeader from '@/components/common/SectionHeader.jsx';
import GestureIllustration from './GestureIllustration.jsx';
import { LANDING_GESTURES } from '@/constants/content.js';
import { cn } from '@/utils/cn.js';

function GesturesGuideSection() {
  const prefersReducedMotion = useReducedMotion();

  const handleCardMouseMove = (event) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <section
      id="gestures"
      className="scroll-mt-20 border-b border-border-subtle bg-obsidian py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="Gesture Guide"
            title="Master the Gestures."
            description="Your hands are the tools. Learn the gestures and create beyond touch."
          />

          <div className="shrink-0">
            <Button to="/studio" size="md" magnetic className="group">
              Try AirCanvas Studio
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={2.4}
              />
            </Button>
          </div>
        </div>

        {/* Balanced 3 + 2 centered grid on desktop, 2-col on tablet, 1-col on mobile */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {LANDING_GESTURES.map((item, index) => {
            // Equal-width cards: Row 1 has 3 cards, Row 2 has 2 centered cards
            const placementClass =
              index === 3
                ? 'lg:col-span-2 lg:col-start-2'
                : index === 4
                  ? 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[calc(50%-0.625rem)] lg:col-span-2 lg:max-w-none'
                  : 'lg:col-span-2';

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.48,
                  delay: index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn('h-full', placementClass)}
              >
                <article
                  tabIndex={0}
                  aria-label={`${item.title} gesture: ${item.gesture}`}
                  onMouseMove={handleCardMouseMove}
                  className="gesture-card relative flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-graphite/80 p-5 sm:p-6"
                >
                  {/* Very soft radial Neon Lime glow inside card (hover & focus-visible only) */}
                  <span
                    aria-hidden="true"
                    className="gesture-card-glow pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(260px circle at var(--spot-x, 50%) var(--spot-y, 38%), rgba(182, 255, 59, 0.085), transparent 72%)',
                    }}
                  />

                  {/* Subtle top hairline illumination on hover & focus-visible */}
                  <span
                    aria-hidden="true"
                    className="gesture-card-glow pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-lime/65 to-transparent"
                  />

                  <div className="relative z-10 flex flex-1 flex-col">
                    {/* Card Header Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="gesture-card-badge inline-flex h-7 items-center rounded-md border border-border-strong bg-obsidian px-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-neon-lime">
                        0{index + 1} · {item.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-metallic-silver">
                        {item.badge}
                      </span>
                    </div>

                    {/* Recognizable Hand Pose Illustration */}
                    <div className="gesture-illu-wrap mt-4 aspect-[20/14] w-full overflow-hidden rounded-xl border border-border-subtle bg-obsidian bg-air-grid-fine">
                      <GestureIllustration gestureId={item.id} />
                    </div>

                    {/* Gesture Instruction & Description */}
                    <p className="mt-5 font-mono text-[11px] font-medium text-neon-lime">
                      {item.gesture}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-metallic-silver">
                      {item.description}
                    </p>
                  </div>
                </article>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default GesturesGuideSection;
