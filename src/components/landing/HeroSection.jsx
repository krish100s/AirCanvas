import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import Button from '@/components/common/Button.jsx';
import HeroCanvasVisual from './HeroCanvasVisual.jsx';
import { scrollToSection } from '@/utils/scrollToSection.js';

const HERO_STATS = [
  { value: '21-pt', label: 'Hand landmarks' },
  { value: '0%', label: 'Cloud uploads' },
  { value: '60fps', label: 'Target response' },
];

const HEADLINE_WORDS = [
  { text: 'Your', accent: false },
  { text: 'Hands.', accent: false },
  { text: 'Your', accent: false },
  { text: 'Imagination.', accent: true },
  { text: 'No', accent: true },
  { text: 'Limits.', accent: true },
];

// Deterministic lightweight floating particles (CSS-animated, zero JS loop)
const FLOATING_PARTICLES = [
  { left: '8%', top: '18%', size: 3, duration: '9s', delay: '0s', dx: '12px', dy: '-26px' },
  { left: '16%', top: '68%', size: 2.5, duration: '12s', delay: '-2s', dx: '-8px', dy: '-22px' },
  { left: '24%', top: '34%', size: 2, duration: '10.5s', delay: '-4s', dx: '14px', dy: '-18px' },
  { left: '36%', top: '14%', size: 3.5, duration: '13s', delay: '-1s', dx: '-10px', dy: '-28px' },
  { left: '44%', top: '76%', size: 2.5, duration: '11s', delay: '-5s', dx: '9px', dy: '-20px' },
  { left: '52%', top: '26%', size: 2, duration: '9.5s', delay: '-3s', dx: '11px', dy: '-24px' },
  { left: '61%', top: '82%', size: 3, duration: '12.5s', delay: '-6s', dx: '-12px', dy: '-22px' },
  { left: '72%', top: '16%', size: 2.5, duration: '10s', delay: '-2.5s', dx: '10px', dy: '-26px' },
  { left: '84%', top: '42%', size: 3, duration: '11.5s', delay: '-4.5s', dx: '-9px', dy: '-24px' },
  { left: '91%', top: '72%', size: 2, duration: '9.8s', delay: '-1.5s', dx: '-11px', dy: '-19px' },
  { left: '29%', top: '88%', size: 2, duration: '13.5s', delay: '-3.5s', dx: '8px', dy: '-25px' },
  { left: '78%', top: '8%', size: 2, duration: '11.2s', delay: '-7s', dx: '-10px', dy: '-20px' },
];

function HeroSection() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // Cursor-following subtle radial glow (updates via MotionValues, zero re-renders)
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(42);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const spotlightBackground = useMotionTemplate`radial-gradient(520px circle at ${smoothX}% ${smoothY}%, rgba(182, 255, 59, 0.085), transparent 62%)`;

  const handleMouseMove = (event) => {
    if (prefersReducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    mouseX.set(((event.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((event.clientY - rect.top) / rect.height) * 100);
  };

  const handleExploreClick = (event) => {
    event.preventDefault();
    scrollToSection('how-it-works', { behavior: 'smooth', updateHash: true });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      onMouseMove={handleMouseMove}
      className="relative scroll-mt-18 overflow-hidden border-b border-border-subtle bg-obsidian"
    >
      {/* Animated drifting architectural background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-air-grid-drift mask-radial-fade"
      />

      {/* Subtle receding perspective floor grid near bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-44 overflow-hidden opacity-45"
      >
        <div className="bg-perspective-floor h-full w-full" />
      </div>

      {/* Slowly moving ambient lime light sweep */}
      <div
        aria-hidden="true"
        className="animate-ambient-sweep pointer-events-none absolute -top-32 left-1/4 h-[380px] w-[520px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(182, 255, 59, 0.11) 0%, rgba(101, 163, 13, 0.04) 45%, transparent 72%)',
        }}
      />

      {/* Subtle cursor-following radial light effect */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: spotlightBackground }}
        />
      )}

      {/* Subtle floating neon lime particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_PARTICLES.map((particle, idx) => (
          <span
            key={idx}
            className="animate-particle-float absolute rounded-full bg-neon-lime"
            style={{
              left: particle.left,
              top: particle.top,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              '--duration': particle.duration,
              '--delay': particle.delay,
              '--drift-x': particle.dx,
              '--drift-y': particle.dy,
              boxShadow: '0 0 8px rgba(182, 255, 59, 0.5)',
            }}
          />
        ))}
      </div>

      {/* Restrained lime top-edge hairline glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-neon-lime/65 to-transparent"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-14 pb-20 sm:px-8 sm:pt-20 sm:pb-24 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:px-10 lg:pt-24 lg:pb-28">
        {/* Left Copy Column */}
        <div className="max-w-2xl">
          {/* Small Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-border-strong bg-graphite/90 px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-metallic-silver backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-lime opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-neon-lime" />
            </span>
            The future of creation is touchless
          </motion.div>

          {/* Word-by-word animated headline */}
          <h1
            aria-label="Your Hands. Your Imagination. No Limits."
            className="mt-6 flex flex-wrap gap-x-[0.26em] gap-y-1 text-[2.6rem] font-bold leading-[1.06] tracking-[-0.03em] text-soft-white sm:text-6xl lg:text-[4.25rem]"
          >
            {HEADLINE_WORDS.map((word, index) => (
              <span
                key={`${word.text}-${index}`}
                className="inline-block overflow-hidden pb-[0.06em]"
              >
                <motion.span
                  initial={{ y: '108%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.62,
                    delay: 0.08 + index * 0.075,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={
                    word.accent
                      ? 'inline-block text-neon-lime neon-text-accent'
                      : 'inline-block'
                  }
                >
                  {word.text}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Supporting Text (revealed right after headline) */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.56,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-6 max-w-xl text-base leading-relaxed text-metallic-silver sm:text-lg"
          >
            Turn the space around you into a canvas. Draw, create and express
            yourself using nothing but your hands.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.68,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Button to="/studio" size="lg" magnetic className="group">
              Start Creating
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={2.5}
              />
            </Button>

            <Button
              href="#how-it-works"
              onClick={handleExploreClick}
              variant="secondary"
              size="lg"
              className="group"
            >
              <Play className="h-3.5 w-3.5 fill-current text-neon-lime transition-transform duration-200 group-hover:scale-110" />
              Explore How It Works
            </Button>
          </motion.div>

          {/* Minimal Technical Metadata Row */}
          <motion.dl
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border-subtle pt-6"
          >
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-xl font-semibold tracking-tight text-soft-white sm:text-2xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 font-mono text-[10px] uppercase tracking-wider text-metallic-silver">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Right Interactive Visual */}
        <HeroCanvasVisual />
      </div>
    </section>
  );
}

export default HeroSection;
