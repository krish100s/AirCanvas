import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eraser, PenTool, RotateCcw } from 'lucide-react';
import DrawingPalette from '@/components/common/DrawingPalette.jsx';
import {
  DEFAULT_BRUSH_COLOR,
  DEFAULT_BRUSH_SIZE,
  getColorLabel,
  isDarkColor,
} from '@/constants/canvas.js';
import { cn } from '@/utils/cn.js';

// Stylized 21-point hand landmark coordinates (index finger raised to draw)
const HAND_POINTS = [
  { id: 0, x: 342, y: 318 }, // wrist
  // thumb
  { id: 1, x: 314, y: 292 },
  { id: 2, x: 296, y: 264 },
  { id: 3, x: 282, y: 238 },
  { id: 4, x: 274, y: 215 },
  // index (drawing finger — extended upward)
  { id: 5, x: 318, y: 230 },
  { id: 6, x: 306, y: 192 },
  { id: 7, x: 294, y: 158 },
  { id: 8, x: 282, y: 126 }, // fingertip
  // middle (slightly curled)
  { id: 9, x: 340, y: 224 },
  { id: 10, x: 342, y: 196 },
  { id: 11, x: 336, y: 218 },
  { id: 12, x: 330, y: 236 },
  // ring (curled)
  { id: 13, x: 360, y: 234 },
  { id: 14, x: 366, y: 212 },
  { id: 15, x: 358, y: 232 },
  { id: 16, x: 350, y: 248 },
  // pinky (curled)
  { id: 17, x: 378, y: 250 },
  { id: 18, x: 386, y: 236 },
  { id: 19, x: 378, y: 252 },
  { id: 20, x: 368, y: 266 },
];

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

const MAIN_STROKE_PATH =
  'M 54 246 C 82 142, 138 112, 162 178 C 186 244, 136 276, 124 226 C 110 168, 196 86, 282 126';
const SECONDARY_STROKE_PATH =
  'M 72 288 C 142 308, 208 266, 246 196 C 260 170, 270 148, 282 126';

// Simulated fingertip coordinate waypoints for live telemetry readout
const SIM_COORDS = [
  { x: 282, y: 126 },
  { x: 279, y: 124 },
  { x: 285, y: 129 },
  { x: 281, y: 122 },
  { x: 286, y: 125 },
  { x: 278, y: 128 },
];

function HeroCanvasVisual() {
  const [activeTool, setActiveTool] = useState('brush');
  const [activeColor, setActiveColor] = useState(DEFAULT_BRUSH_COLOR);
  const [brushSize, setBrushSize] = useState(DEFAULT_BRUSH_SIZE);
  const [replayKey, setReplayKey] = useState(0);
  const [coords, setCoords] = useState(SIM_COORDS[0]);
  const isHoveringRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  // Subtle live simulated coordinate drift when user is not hovering
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    let step = 0;
    const interval = setInterval(() => {
      if (isHoveringRef.current) return;
      step = (step + 1) % SIM_COORDS.length;
      setCoords(SIM_COORDS[step]);
    }, 950);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  const handlePointerMove = (event) => {
    isHoveringRef.current = true;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 440);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 340);
    setCoords({ x, y });
  };

  const handlePointerLeave = () => {
    isHoveringRef.current = false;
    setCoords(SIM_COORDS[0]);
  };

  const handleReplay = () => {
    setActiveTool('brush');
    setReplayKey((prev) => prev + 1);
  };

  const handleColorChange = (hex) => {
    setActiveTool('brush');
    setActiveColor(hex);
  };

  const handleBrushSizeChange = (size) => {
    setActiveTool('brush');
    setBrushSize(size);
  };

  const isErasing = activeTool === 'eraser';
  const strokeColor = isErasing ? '#252D25' : activeColor;
  const darkStroke = !isErasing && isDarkColor(activeColor);
  const strokeLabel = isErasing ? 'ERASER' : getColorLabel(activeColor).toUpperCase();
  const renderedStrokeWidth = isErasing ? Math.max(4, brushSize) : brushSize;

  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[540px]"
    >
      {/* Subtle architectural offset backing frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-3 hidden h-full w-full rounded-2xl border border-border-subtle bg-graphite/30 sm:block"
      />

      {/* Main Floating Studio Preview Window */}
      <div className="relative overflow-hidden rounded-2xl border border-border-strong bg-graphite/92 shadow-2xl shadow-black/60 backdrop-blur-sm transition-colors duration-300 hover:border-border-strong/90">
        {/* Window Chrome Header */}
        <div className="flex items-center justify-between border-b border-border-subtle bg-obsidian/85 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-neon-lime/85" />
            <span className="ml-2 font-mono text-[11px] uppercase tracking-wider text-metallic-silver">
              AirCanvas · Live Preview
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] text-metallic-silver">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neon-lime/30 bg-graphite px-2.5 py-0.5 text-neon-lime">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-lime opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-neon-lime" />
              </span>
              HAND LOCK
            </span>
          </div>
        </div>

        {/* Interactive Canvas Viewport */}
        <div
          onMouseMove={handlePointerMove}
          onMouseLeave={handlePointerLeave}
          className="relative aspect-[44/34] w-full overflow-hidden bg-obsidian bg-air-grid-fine cursor-crosshair"
        >
          {/* Corner registration marks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-neon-lime/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-border-strong"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-border-strong"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 border-r border-b border-neon-lime/55"
          />

          {/* Top-left Coordinate Telemetry */}
          <div className="pointer-events-none absolute top-4 left-5 flex items-center gap-3 font-mono text-[10px] tracking-wider text-metallic-silver/90">
            <span>
              X:<strong className="ml-1 font-medium tabular-nums text-soft-white">{String(coords.x).padStart(3, '0')}</strong>
            </span>
            <span>
              Y:<strong className="ml-1 font-medium tabular-nums text-soft-white">{String(coords.y).padStart(3, '0')}</strong>
            </span>
            <span className="hidden text-neon-lime sm:inline">
              {isErasing ? 'ERASE MODE' : 'DRAW ACTIVE'}
            </span>
          </div>

          {/* Vector Hand Skeleton & Continuously Looping Air Strokes */}
          <svg
            viewBox="0 0 440 340"
            fill="none"
            role="img"
            aria-label="Illustration of a tracked hand drawing vibrant strokes on a floating AirCanvas viewport"
            className="h-full w-full"
          >
            <defs>
              <filter
                id="aircanvas-stroke-glow"
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
              >
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Secondary faint guide trail (looping stroke-dashoffset) */}
            <path
              key={`sec-${replayKey}-${activeColor}-${activeTool}`}
              pathLength="1000"
              d={SECONDARY_STROKE_PATH}
              stroke={isErasing ? '#252D25' : '#F5F7F2'}
              strokeOpacity={isErasing ? 0.35 : 0.24}
              strokeWidth="1.6"
              strokeLinecap="round"
              className="animate-stroke-loop-slow"
            />

            {/* Subtle contrast halo for very dark strokes (e.g. Black) on dark canvas */}
            {darkStroke && (
              <path
                key={`rim-${replayKey}-${activeColor}-${brushSize}`}
                pathLength="1000"
                d={MAIN_STROKE_PATH}
                stroke="#B8C0B8"
                strokeOpacity="0.55"
                strokeWidth={renderedStrokeWidth + 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-stroke-loop"
              />
            )}

            {/* Primary Air Stroke (SVG stroke-dasharray / stroke-dashoffset loop) */}
            <path
              key={`main-${replayKey}-${activeColor}-${activeTool}-${brushSize}`}
              pathLength="1000"
              d={MAIN_STROKE_PATH}
              stroke={strokeColor}
              strokeWidth={renderedStrokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={
                isErasing || darkStroke ? undefined : 'url(#aircanvas-stroke-glow)'
              }
              className="animate-stroke-loop"
            />

            {/* Subtle geometric trajectory nodes along the stroke */}
            {[
              { x: 54, y: 246, delay: 0.2 },
              { x: 162, y: 178, delay: 0.9 },
              { x: 124, y: 226, delay: 1.5 },
            ].map((node) => (
              <motion.circle
                key={`${node.x}-${node.y}-${replayKey}`}
                cx={node.x}
                cy={node.y}
                r="3.2"
                fill="#090B09"
                stroke={darkStroke ? '#B8C0B8' : strokeColor}
                strokeWidth="1.6"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.35, 1, 0.35], scale: [0.9, 1.18, 0.9] }
                }
                transition={{
                  duration: 3.6,
                  delay: node.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              />
            ))}

            {/* 21-Point Hand Landmark Skeleton with smooth living micro-motion */}
            <motion.g
              opacity="0.94"
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      x: [0, -3.5, 2.5, -1.5, 0],
                      y: [0, -4, 1.5, -2.5, 0],
                      rotate: [0, -0.7, 0.5, -0.3, 0],
                    }
              }
              transition={{
                duration: 6.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: '342px 318px' }}
            >
              {HAND_CONNECTIONS.map(([from, to]) => {
                const start = HAND_POINTS[from];
                const end = HAND_POINTS[to];
                const isIndexBone = from >= 5 && from <= 7 && to <= 8;
                return (
                  <line
                    key={`${from}-${to}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    stroke={isIndexBone ? '#B6FF3B' : '#B8C0B8'}
                    strokeOpacity={isIndexBone ? 0.78 : 0.34}
                    strokeWidth={isIndexBone ? 1.8 : 1.2}
                    strokeLinecap="round"
                  />
                );
              })}

              {HAND_POINTS.map((point) => {
                const isTip = point.id === 8;
                const isMajor = [0, 4, 5, 9, 13, 17].includes(point.id);
                return (
                  <motion.circle
                    key={point.id}
                    cx={point.x}
                    cy={point.y}
                    r={isTip ? 4.8 : isMajor ? 2.8 : 2}
                    fill={isTip ? activeColor : '#171C17'}
                    stroke={isTip ? '#F5F7F2' : '#B8C0B8'}
                    strokeOpacity={isTip ? 1 : 0.65}
                    strokeWidth={isTip ? 1.6 : 1.1}
                    animate={
                      !prefersReducedMotion && isMajor
                        ? {
                            r: [2.8, 3.3, 2.8],
                            strokeOpacity: [0.55, 0.95, 0.55],
                          }
                        : undefined
                    }
                    transition={{
                      duration: 2.8,
                      delay: point.id * 0.12,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                );
              })}

              {/* Moving Fingertip Tracking Reticle & Expanding Pulse Rings */}
              <motion.circle
                cx="282"
                cy="126"
                r="14"
                stroke={isErasing ? '#B8C0B8' : '#B6FF3B'}
                strokeOpacity="0.78"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '282px 126px' }}
              />
              <motion.circle
                cx="282"
                cy="126"
                r="20"
                stroke="#B6FF3B"
                strokeWidth="1"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.55, 0], scale: [0.7, 1.55] }
                }
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeOut' }}
                style={{ transformOrigin: '282px 126px' }}
              />
              <motion.circle
                cx="282"
                cy="126"
                r="20"
                stroke="#B6FF3B"
                strokeWidth="0.9"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.45, 0], scale: [0.7, 1.55] }
                }
                transition={{
                  duration: 2.1,
                  delay: 1.05,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                style={{ transformOrigin: '282px 126px' }}
              />
            </motion.g>
          </svg>

          {/* Compact Top-Right Tool Actions */}
          <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full border border-border-strong bg-graphite/90 p-1 backdrop-blur-md">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setActiveTool('brush')}
              aria-label="Preview brush tool"
              aria-pressed={activeTool === 'brush'}
              title="Brush"
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer',
                activeTool === 'brush'
                  ? 'bg-neon-lime text-obsidian'
                  : 'text-metallic-silver hover:bg-obsidian hover:text-soft-white'
              )}
            >
              <PenTool className="h-3.5 w-3.5" strokeWidth={2.2} />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setActiveTool('eraser')}
              aria-label="Preview eraser tool"
              aria-pressed={activeTool === 'eraser'}
              title="Eraser"
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer',
                activeTool === 'eraser'
                  ? 'bg-neon-lime text-obsidian'
                  : 'text-metallic-silver hover:bg-obsidian hover:text-soft-white'
              )}
            >
              <Eraser className="h-3.5 w-3.5" strokeWidth={2.2} />
            </motion.button>

            <span className="mx-0.5 h-3.5 w-px bg-border-strong" />

            <motion.button
              type="button"
              whileTap={{ rotate: -90, scale: 0.9 }}
              onClick={handleReplay}
              aria-label="Replay stroke animation"
              title="Replay stroke"
              className="flex h-7 w-7 items-center justify-center rounded-full text-metallic-silver transition-colors hover:bg-obsidian hover:text-neon-lime cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
            </motion.button>
          </div>
        </div>

        {/* Integrated Full-Spectrum Drawing Palette & Brush Size Dock */}
        <div className="border-t border-border-subtle bg-graphite px-4 py-3.5">
          <DrawingPalette
            compact
            selectedColor={activeColor}
            onColorChange={handleColorChange}
            brushSize={brushSize}
            onBrushSizeChange={handleBrushSizeChange}
            disabled={isErasing}
          />
        </div>

        {/* Footer Telemetry Strip */}
        <div className="flex items-center justify-between border-t border-border-subtle bg-obsidian/85 px-4 py-2.5 font-mono text-[10px] text-metallic-silver">
          <span>GESTURE: INDEX PINCH</span>
          <span className="inline-flex items-center gap-2 text-soft-white">
            <span>
              INK: <span className="text-neon-lime">{strokeLabel}</span>
            </span>
            {!isErasing && (
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full border border-white/25 transition-colors duration-200"
                style={{ backgroundColor: activeColor }}
              />
            )}
            <span className="text-metallic-silver">· {brushSize}px</span>
          </span>
        </div>
      </div>

      {/* Floating Compact Gesture Chip */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -2 }}
        className="mt-4 flex items-center justify-between rounded-xl border border-border-subtle bg-graphite/92 px-4 py-2.5 text-xs transition-colors hover:border-neon-lime/35 sm:absolute sm:-left-6 sm:bottom-38 sm:mt-0 sm:justify-start sm:gap-3 sm:backdrop-blur-md"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neon-lime/12 font-mono text-[11px] font-semibold text-neon-lime">
          21
        </span>
        <div>
          <p className="font-medium leading-none text-soft-white">
            Landmark Tracking
          </p>
          <p className="mt-1 font-mono text-[10px] text-metallic-silver">
            Interactive preview · Try colours & size
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default HeroCanvasVisual;
