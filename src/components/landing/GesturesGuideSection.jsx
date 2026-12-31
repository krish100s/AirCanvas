import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '@/components/common/Button.jsx';
import SectionHeader from '@/components/common/SectionHeader.jsx';
import GestureIllustration from './GestureIllustration.jsx';
import { LANDING_GESTURE_GROUPS } from '@/constants/content.js';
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
        {/* Section Header + Studio CTA */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="Gesture Guide"
            title="Master the Gestures."
            description="Your hands are the tools. Both hands work independently at the same time — draw with your right hand while your left hand controls the Studio."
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

        {/* Two Independent Hand Control Groups */}
        <div className="mt-14 flex flex-col gap-12">
          {LANDING_GESTURE_GROUPS.map((group, groupIndex) => {
            const isLime = group.accent === 'lime';
            return (
              <div key={group.id}>
                {/* Distinct Group Header */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.42,
                    delay: groupIndex * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mb-5 flex flex-col gap-2 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold',
                        isLime
                          ? 'border-neon-lime/70 bg-neon-lime text-obsidian'
                          : 'border-soft-white/55 bg-obsidian text-soft-white'
                      )}
                    >
                      {group.badge}
                    </span>

                    <div>
                      <h3 className="flex flex-wrap items-center gap-x-2 font-mono text-xs font-semibold uppercase tracking-[0.16em]">
                        <span className={isLime ? 'text-neon-lime' : 'text-soft-white'}>
                          {group.handLabel}
                        </span>
                        <span className="text-border-strong">—</span>
                        <span className="text-metallic-silver">{group.roleLabel}</span>
                      </h3>
                    </div>
                  </div>

                  <p className="font-mono text-[11px] text-metallic-silver/90">
                    {group.summary}
                  </p>
                </motion.div>

                {/* Balanced 3-col desktop, 2-col tablet, 1-col mobile */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full"
                    >
                      <article
                        tabIndex={0}
                        aria-label={`${group.handLabel} ${item.title}: ${item.gesture}`}
                        onMouseMove={handleCardMouseMove}
                        className={cn(
                          'gesture-card relative flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-graphite/80 p-5 sm:p-6',
                          !isLime && 'gesture-card-silver'
                        )}
                      >
                        {/* Soft inner radial glow (hover & focus-visible only) */}
                        <span
                          aria-hidden="true"
                          className="gesture-card-glow pointer-events-none absolute inset-0"
                          style={{
                            background: isLime
                              ? 'radial-gradient(260px circle at var(--spot-x, 50%) var(--spot-y, 38%), rgba(182, 255, 59, 0.085), transparent 72%)'
                              : 'radial-gradient(260px circle at var(--spot-x, 50%) var(--spot-y, 38%), rgba(245, 247, 242, 0.075), transparent 72%)',
                          }}
                        />

                        {/* Subtle top hairline illumination */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            'gesture-card-glow pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent',
                            isLime ? 'via-neon-lime/65' : 'via-soft-white/55'
                          )}
                        />

                        <div className="relative z-10 flex flex-1 flex-col">
                          {/* Card Header Row */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                'gesture-card-badge inline-flex h-7 items-center gap-1.5 rounded-md border border-border-strong bg-obsidian px-2.5 font-mono text-[10px] font-semibold tracking-[0.14em]',
                                isLime ? 'text-neon-lime' : 'text-soft-white'
                              )}
                            >
                              <span className="opacity-70">{group.badge} ·</span>
                              {item.title}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-metallic-silver">
                              {item.badge}
                            </span>
                          </div>

                          {/* Recognizable Hand Pose Illustration */}
                          <div className="gesture-illu-wrap mt-4 aspect-[20/14] w-full overflow-hidden rounded-xl border border-border-subtle bg-obsidian bg-air-grid-fine">
                            <GestureIllustration
                              gestureId={item.id}
                              accent={group.accent}
                            />
                          </div>

                          {/* Gesture Instruction & Description */}
                          <p
                            className={cn(
                              'mt-5 font-mono text-[11px] font-medium',
                              isLime ? 'text-neon-lime' : 'text-soft-white'
                            )}
                          >
                            {item.gesture}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-metallic-silver">
                            {item.description}
                          </p>
                        </div>
                      </article>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default GesturesGuideSection;
