import { motion } from 'framer-motion';
import { cn } from '@/utils/cn.js';

function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {eyebrow && (
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-neon-lime">
          <span className="h-1.5 w-1.5 rounded-full bg-neon-lime" />
          {eyebrow}
        </p>
      )}
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-soft-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-metallic-silver sm:text-lg">
          {description}
        </p>
      )}
    </motion.div>
  );
}

export default SectionHeader;
