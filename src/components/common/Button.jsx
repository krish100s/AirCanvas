import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn.js';

const VARIANT_STYLES = {
  primary:
    'btn-sheen bg-neon-lime text-obsidian border border-neon-lime hover:bg-[#c5ff63] active:bg-deep-lime active:border-deep-lime active:text-soft-white font-semibold',
  secondary:
    'bg-graphite text-soft-white border border-border-strong hover:border-neon-lime/65 hover:bg-graphite-elevated font-medium',
  ghost:
    'bg-transparent text-metallic-silver border border-transparent hover:text-soft-white hover:bg-graphite/70 font-medium',
};

const SIZE_STYLES = {
  sm: 'h-9 px-4 text-xs rounded-lg gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-sm sm:text-base rounded-xl gap-2.5',
};

const MotionLink = motion.create(Link);

function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  magnetic = false,
  className = '',
  children,
  ...props
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  const enableMagnetic = magnetic && !prefersReducedMotion;

  const handleMouseMove = (event) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * 0.16);
    rawY.set(offsetY * 0.22);
  };

  const handleMouseLeave = () => {
    if (!enableMagnetic) return;
    rawX.set(0);
    rawY.set(0);
  };

  const classes = cn(
    'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
    VARIANT_STYLES[variant],
    SIZE_STYLES[size],
    className
  );

  const motionProps = {
    style: enableMagnetic ? { x, y } : undefined,
    whileHover: prefersReducedMotion ? undefined : { scale: 1.02 },
    whileTap: prefersReducedMotion ? undefined : { scale: 0.97 },
    transition: { type: 'spring', stiffness: 420, damping: 26 },
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
  };

  if (to) {
    return (
      <MotionLink ref={ref} to={to} className={classes} {...motionProps} {...props}>
        {children}
      </MotionLink>
    );
  }

  if (href) {
    return (
      <motion.a ref={ref} href={href} className={classes} {...motionProps} {...props}>
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref}
      type="button"
      className={classes}
      {...motionProps}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export default Button;
