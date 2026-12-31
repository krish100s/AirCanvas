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
import { GESTURES } from '@/features/hand-tracking/gestureMeta.js';
import { cn } from '@/utils/cn.js';

const RIGHT_HAND_ITEMS = [
  { id: GESTURES.DRAW, icon: PenTool, title: 'Draw', description: 'Index finger up' },
  { id: GESTURES.ERASER, icon: Eraser, title: 'Eraser', description: 'Closed fist' },
  { id: GESTURES.OPEN_PALM, icon: Trash2, title: 'Clear Prompt', description: 'Hold open palm' },
];

const LEFT_HAND_ITEMS = [
  { id: GESTURES.MOVE, icon: MousePointer2, title: 'Move Cursor', description: 'Index + middle' },
  { id: GESTURES.SCROLL, icon: ChevronsUpDown, title: 'Scroll Panel', description: '3 fingers in panel' },
  { id: GESTURES.PINCH, icon: Hand, title: 'Pinch Click', description: 'Thumb + index' },
];

function GestureGuideRow({ item, isActive, accent }) {
  const Icon = item.icon;
  return (
    <li
      className={cn(
        'flex items-center gap-2 rounded-lg border px-2 py-1.5 transition-colors duration-150',
        isActive
          ? accent === 'lime'
            ? 'border-neon-lime/55 bg-neon-lime/10'
            : 'border-soft-white/45 bg-soft-white/10'
          : 'border-transparent'
      )}
    >
      <span
        className={cn(
          'flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md border',
          isActive
            ? accent === 'lime'
              ? 'border-neon-lime bg-neon-lime text-obsidian'
              : 'border-soft-white bg-soft-white text-obsidian'
            : 'border-border-strong bg-graphite text-metallic-silver'
        )}
      >
        <Icon className="h-3 w-3" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'text-[10.5px] font-medium leading-none',
            isActive
              ? accent === 'lime'
                ? 'text-neon-lime'
                : 'text-soft-white'
              : 'text-soft-white'
          )}
        >
          {item.title}
        </p>
        <p className="mt-0.5 truncate text-[9.5px] leading-none text-metallic-silver">
          {item.description}
        </p>
      </div>
    </li>
  );
}

function GestureGuide({ leftGesture = GESTURES.NONE, rightGesture = GESTURES.NONE }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-xl border border-border-subtle bg-obsidian/80">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left font-mono text-[10px] uppercase tracking-[0.14em] text-soft-white transition-colors hover:text-neon-lime cursor-pointer"
      >
        <span>Two-Hand Guide</span>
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
            <div className="flex flex-col gap-2.5 p-2.5">
              <div>
                <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.14em] text-neon-lime">
                  Right Hand · Drawing
                </p>
                <ul className="flex flex-col gap-0.5">
                  {RIGHT_HAND_ITEMS.map((item) => (
                    <GestureGuideRow
                      key={item.id}
                      item={item}
                      isActive={rightGesture === item.id}
                      accent="lime"
                    />
                  ))}
                </ul>
              </div>

              <div className="border-t border-border-subtle/70 pt-2">
                <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.14em] text-soft-white">
                  Left Hand · UI Control
                </p>
                <ul className="flex flex-col gap-0.5">
                  {LEFT_HAND_ITEMS.map((item) => (
                    <GestureGuideRow
                      key={item.id}
                      item={item}
                      isActive={leftGesture === item.id}
                      accent="white"
                    />
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GestureGuide;
