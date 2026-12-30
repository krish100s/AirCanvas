import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '@/components/common/Button.jsx';

function CtaSection() {
  return (
    <section className="bg-obsidian py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-border-strong bg-graphite px-6 py-16 text-center sm:px-12 sm:py-20"
        >
          {/* Drifting architectural grid overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-air-grid-drift mask-radial-fade opacity-75"
          />

          {/* Slowly moving subtle lime light wash */}
          <div
            aria-hidden="true"
            className="animate-ambient-sweep pointer-events-none absolute -top-24 left-1/3 h-72 w-96 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(182, 255, 59, 0.14) 0%, rgba(101, 163, 13, 0.04) 50%, transparent 75%)',
            }}
          />

          {/* Crisp top Neon Lime accent line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-neon-lime to-transparent"
          />

          <div className="relative mx-auto max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-neon-lime"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-lime opacity-65" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-neon-lime" />
              </span>
              Zero Touch · Zero Limits
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-3xl font-bold tracking-[-0.025em] text-soft-white sm:text-5xl"
            >
              Ready to Create Beyond Touch?
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-metallic-silver"
            >
              Step into the AirCanvas Studio and prepare your workspace for
              effortless, hand-tracked creation right inside the browser.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <Button
                to="/studio"
                size="lg"
                magnetic
                className="group shadow-[0_0_28px_-8px_rgba(182,255,59,0.5)] hover:shadow-[0_0_36px_-4px_rgba(182,255,59,0.65)]"
              >
                Enter AirCanvas Studio
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={2.5}
                />
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default CtaSection;
