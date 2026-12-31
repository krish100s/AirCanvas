import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Hand, MousePointer2, PenTool } from 'lucide-react';
import {
  isDarkColor,
  isLightBackground,
  isShapeTool,
} from '@/constants/canvas.js';
import { getGestureMeta, GESTURES } from '@/features/hand-tracking/gestureMeta.js';
import { cn } from '@/utils/cn.js';

function CanvasStage({
  containerRef,
  canvasRef,
  gestureCursorRef,
  leftGesture = GESTURES.NONE,
  rightGesture = GESTURES.NONE,
  openPalmProgress = 0,
  tool,
  color,
  brushSize,
  background = 'dark',
  customBgColor = '#171C17',
  hasDrawing,
  strokeCount,
  pointerHandlers,
}) {
  const stageRef = useRef(null);
  const mouseCursorRef = useRef(null);

  const isErasing = tool === 'eraser';
  const isShape = isShapeTool(tool);
  const lightBg = isLightBackground(background, customBgColor);
  const leftMeta = getGestureMeta(leftGesture);
  const rightMeta = getGestureMeta(rightGesture);
  const showGestureBadge =
    leftGesture !== GESTURES.NONE || rightGesture !== GESTURES.NONE;
  const indicatorSize = Math.max(
    isErasing ? Math.max(brushSize * 2, 10) : isShape ? 16 : brushSize,
    8
  );

  // Update brush/eraser/shape cursor directly via DOM ref (zero re-renders per mousemove)
  const handleStageMove = (event) => {
    if (event.pointerType !== 'mouse' || !stageRef.current || !mouseCursorRef.current) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const el = mouseCursorRef.current;
    el.style.opacity = '1';
    el.style.transform = `translate3d(${x - indicatorSize / 2}px, ${y - indicatorSize / 2}px, 0)`;
  };

  const handleStageLeave = () => {
    if (mouseCursorRef.current) {
      mouseCursorRef.current.style.opacity = '0';
    }
  };

  const surfaceClass =
    background === 'light-grid'
      ? 'bg-canvas-light-grid'
      : background === 'transparent'
        ? 'bg-canvas-checkerboard'
        : background === 'dark'
          ? 'bg-obsidian bg-air-grid-fine'
          : '';

  const surfaceStyle =
    background === 'white'
      ? { backgroundColor: '#FFFFFF' }
      : background === 'custom'
        ? { backgroundColor: customBgColor }
        : undefined;

  return (
    <section
      aria-label="Drawing canvas area"
      className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-2xl border border-border-strong bg-obsidian shadow-2xl shadow-black/50 lg:min-h-[580px]"
    >
      {/* Interactive Canvas Container (background lives here, independent of strokes/eraser) */}
      <div
        ref={(node) => {
          containerRef.current = node;
          stageRef.current = node;
        }}
        onPointerMove={handleStageMove}
        onPointerLeave={handleStageLeave}
        style={surfaceStyle}
        className={cn(
          'relative flex-1 overflow-hidden cursor-crosshair select-none transition-colors duration-200',
          surfaceClass
        )}
      >
        {/* Subtle Corner Registration Marks */}
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l',
            lightBg ? 'border-deep-lime/65' : 'border-neon-lime/45'
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r',
            lightBg ? 'border-obsidian/25' : 'border-border-strong'
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l',
            lightBg ? 'border-obsidian/25' : 'border-border-strong'
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute right-3 bottom-3 h-4 w-4 border-r border-b',
            lightBg ? 'border-deep-lime/65' : 'border-neon-lime/45'
          )}
        />

        {/* Helpful Empty-State Prompt (contrast adapts cleanly to Light/Dark backgrounds) */}
        <AnimatePresence>
          {!hasDrawing && (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            >
              <div
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-2xl border',
                  lightBg
                    ? 'border-obsidian/15 bg-obsidian/5 text-deep-lime'
                    : 'border-border-strong bg-graphite/90 text-neon-lime'
                )}
              >
                <PenTool className="h-5 w-5" strokeWidth={1.85} />
              </div>
              <p
                className={cn(
                  'mt-4 font-display text-lg font-semibold tracking-tight',
                  lightBg ? 'text-obsidian' : 'text-soft-white'
                )}
              >
                {isShape ? 'Click and drag to draw a shape' : 'Start drawing on the canvas'}
              </p>
              <p
                className={cn(
                  'mt-1.5 max-w-xs text-sm',
                  lightBg ? 'text-obsidian/65' : 'text-metallic-silver'
                )}
              >
                {isShape
                  ? 'Use mouse, touch, or one raised finger to drag shapes cleanly.'
                  : 'Click and drag with your mouse or use touch to sketch freely.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Brush / Eraser / Shape Cursor Preview (Mouse only, zero re-renders) */}
        <span
          ref={mouseCursorRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 rounded-full opacity-0 transition-opacity duration-75"
          style={{
            width: `${indicatorSize}px`,
            height: `${indicatorSize}px`,
            transform: 'translate3d(-100px, -100px, 0)',
            border: isErasing
              ? lightBg
                ? '1.5px dashed #090B09'
                : '1.5px dashed #F5F7F2'
              : isShape
                ? `1.5px solid ${lightBg && !isDarkColor(color, 180) ? '#65A30D' : color}`
                : isDarkColor(color) && !lightBg
                  ? '1.5px solid #B8C0B8'
                  : `1.5px solid ${color}`,
            backgroundColor: isErasing
              ? lightBg
                ? 'rgba(9, 11, 9, 0.08)'
                : 'rgba(245, 247, 242, 0.08)'
              : isShape
                ? 'transparent'
                : isDarkColor(color) && !lightBg
                  ? 'rgba(0, 0, 0, 0.55)'
                  : `${color}28`,
          }}
        />

        {/* Live Dual-Hand Gesture Status Pills on Canvas */}
        <AnimatePresence>
          {showGestureBadge && (
            <motion.div
              key="gesture-hud"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-none absolute top-3.5 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2"
            >
              {rightGesture !== GESTURES.NONE && (
                <div
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] backdrop-blur-md',
                    rightGesture === GESTURES.DRAW &&
                      'border-neon-lime/55 bg-obsidian/85 text-neon-lime',
                    rightGesture === GESTURES.ERASER &&
                      'border-soft-white/45 bg-obsidian/85 text-soft-white',
                    rightGesture === GESTURES.OPEN_PALM &&
                      'border-yellow-400/55 bg-obsidian/90 text-yellow-300'
                  )}
                >
                  <Hand className="h-3 w-3" strokeWidth={2.2} />
                  <span>
                    R:{' '}
                    {rightGesture === GESTURES.OPEN_PALM
                      ? 'Hold to Clear…'
                      : rightMeta.label}
                  </span>
                  {rightGesture === GESTURES.OPEN_PALM && openPalmProgress > 0 && (
                    <span className="h-1.5 w-10 overflow-hidden rounded-full bg-border-strong">
                      <span
                        className="block h-full bg-yellow-400 transition-[width] duration-75"
                        style={{ width: `${Math.round(openPalmProgress * 100)}%` }}
                      />
                    </span>
                  )}
                </div>
              )}

              {leftGesture !== GESTURES.NONE && (
                <div
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] backdrop-blur-md',
                    leftGesture === GESTURES.PINCH
                      ? 'border-neon-lime bg-neon-lime/15 text-neon-lime'
                      : leftGesture === GESTURES.SCROLL
                        ? 'border-neon-lime/55 bg-obsidian/85 text-neon-lime'
                        : 'border-soft-white/35 bg-obsidian/85 text-soft-white'
                  )}
                >
                  <Hand className="h-3 w-3" strokeWidth={2.2} />
                  <span>
                    L:{' '}
                    {leftGesture === GESTURES.PINCH
                      ? 'Pinch Click'
                      : leftMeta.label}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Zero-Re-Render Hand Gesture Cursor (updated directly via DOM ref in rAF) */}
        <span
          ref={gestureCursorRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 rounded-full opacity-0 transition-opacity duration-100"
          style={{
            width: '20px',
            height: '20px',
            transform: 'translate3d(-100px, -100px, 0)',
          }}
        />

        {/* Transparent DPR-Aware Drawing Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="AirCanvas drawing surface"
          className="relative z-0 block h-full w-full touch-none"
          {...pointerHandlers}
        />
      </div>

      {/* Bottom Canvas Telemetry & Shortcut Hint Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-graphite/80 px-4 py-2 font-mono text-[10px] text-metallic-silver">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-soft-white">
            <MousePointer2 className="h-3 w-3 text-neon-lime" strokeWidth={2} />
            Mouse &amp; Touch
          </span>
          <span className="text-border-strong">|</span>
          <span>
            Items:{' '}
            <strong className="font-medium text-neon-lime tabular-nums">
              {strokeCount}
            </strong>
          </span>
        </div>

        <p className="hidden text-metallic-silver/85 sm:block">
          {isShape ? (
            <>
              Hold <span className="text-soft-white">Shift</span> for square/circle ·{' '}
            </>
          ) : null}
          <span className="text-soft-white">B</span> Brush ·{' '}
          <span className="text-soft-white">E</span> Eraser ·{' '}
          <span className="text-soft-white">Ctrl+Z</span> Undo ·{' '}
          <span className="text-soft-white">Ctrl+Y</span> Redo
        </p>
      </div>
    </section>
  );
}

export default CanvasStage;
