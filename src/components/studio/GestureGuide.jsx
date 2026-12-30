import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronsUpDown,
  Eraser,
  Hand,
  MousePointer2,
  PenTool,
  Trash2,
} from 'lucide-react';
import { GESTURE_GUIDE_ITEMS, GESTURES } from '@/features/hand-tracking/gestureMeta.js';
import { cn } from '@/utils/cn.js';

const GESTURE_ICONS = {
  [GESTURES.DRAW]: PenTool,
  [GESTURES.MOVE]: MousePointer2,
  [GESTURES.PINCH]: Hand,
  [GESTURES.SCROLL]: ChevronsUpDown,
  [GESTURES.ERASER]: Eraser,
  [GESTURES.OPEN_PALM]: Trash2,
};

function GestureGuide({ activeGesture }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-xl border border-border-subtle bg-obsidian/80">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left font-mono text-[10px] uppercase tracking-[0.14em] text-soft-white transition-colors hover:text-neon-lime cursor-pointer"
      >
        <span>Gesture Guide</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-metallic-silver transition-transform duration-200',
            open && 'rotate-180'
          )}
          strokeWidth={2}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border-subtle/80"
          >
            <ul className="flex flex-col gap-1 p-2">
              {GESTURE_GUIDE_ITEMS.map((item) => {
                const Icon = GESTURE_ICONS[item.id] || Hand;
                const isActive = activeGesture === item.id;
                return (
                  <li
                    key={item.id}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors duration-150',
                      isActive
                        ? 'border-neon-lime/55 bg-neon-lime/10'
                        : 'border-transparent bg-transparent'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                        isActive
                          ? 'border-neon-lime bg-neon-lime text-obsidian'
                          : 'border-border-strong bg-graphite text-metallic-silver'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'text-[11px] font-medium leading-none',
                          isActive ? 'text-neon-lime' : 'text-soft-white'
                        )}
                      >
                        {item.title}
                      </p>
                      <p className="mt-1 truncate text-[10px] leading-none text-metallic-silver">
                        {item.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GestureGuide;
