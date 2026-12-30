import { cn } from '@/utils/cn.js';

function BrandLogo({ className = '', compact = false }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-graphite">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M7 22C9.5 12.5 15 7.5 21.5 9.5C24.8 10.5 25.2 14.8 21 16.8C16.8 18.8 14.2 15.8 16.4 11.5"
            stroke="#B6FF3B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="8.5" r="2" fill="#F5F7F2" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight text-soft-white">
          Air<span className="text-neon-lime">Canvas</span>
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
