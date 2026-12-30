import {
  ArrowUpRight,
  Circle,
  Diamond,
  Eraser,
  Minus,
  PenTool,
  Pipette,
  Square,
  Star,
  Triangle,
} from 'lucide-react';
import DrawingPalette from '@/components/common/DrawingPalette.jsx';
import {
  CANVAS_BACKGROUNDS,
  getBackgroundLabel,
  getColorLabel,
  getToolLabel,
  isDarkColor,
  isShapeTool,
  SHAPE_TOOLS,
} from '@/constants/canvas.js';
import { cn } from '@/utils/cn.js';

function RoundedRectIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="5" width="18" height="14" rx="4.5" />
    </svg>
  );
}

const SHAPE_ICONS = {
  line: Minus,
  arrow: ArrowUpRight,
  rectangle: Square,
  'rounded-rect': RoundedRectIcon,
  ellipse: Circle,
  triangle: Triangle,
  diamond: Diamond,
  star: Star,
};

function ToolPanel({
  tool,
  onToolChange,
  selectedColor,
  onColorChange,
  brushSize,
  onBrushSizeChange,
  background,
  onBackgroundChange,
  customBgColor,
  onCustomBgColorChange,
}) {
  const isErasing = tool === 'eraser';
  const isShape = isShapeTool(tool);
  const effectiveEraserSize = Math.max(brushSize * 2, 10);
  const bgLabel = getBackgroundLabel(background, customBgColor);

  return (
    <aside
      aria-label="Drawing tools"
      className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-graphite/85 p-4 lg:p-4.5"
    >
      {/* Primary Freehand Tool Selection */}
      <div>
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-metallic-silver">
          <span>Tools</span>
          <span className="text-neon-lime">{getToolLabel(tool)}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onToolChange('brush')}
            aria-pressed={tool === 'brush'}
            title="Brush (B)"
            className={cn(
              'flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-all duration-150 cursor-pointer',
              tool === 'brush'
                ? 'border-neon-lime bg-neon-lime font-semibold text-obsidian'
                : 'border-border-subtle bg-obsidian text-metallic-silver hover:border-border-strong hover:text-soft-white'
            )}
          >
            <PenTool className="h-3.5 w-3.5" strokeWidth={2.2} />
            Brush
          </button>

          <button
            type="button"
            onClick={() => onToolChange('eraser')}
            aria-pressed={tool === 'eraser'}
            title="Eraser (E)"
            className={cn(
              'flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-all duration-150 cursor-pointer',
              tool === 'eraser'
                ? 'border-neon-lime bg-neon-lime font-semibold text-obsidian'
                : 'border-border-subtle bg-obsidian text-metallic-silver hover:border-border-strong hover:text-soft-white'
            )}
          >
            <Eraser className="h-3.5 w-3.5" strokeWidth={2.2} />
            Eraser
          </button>
        </div>
      </div>

      {/* Advanced Shape Tools (8 geometric shapes) */}
      <div className="border-t border-border-subtle pt-3.5">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-metallic-silver">
          <span>Shapes</span>
          <span className={cn(isShape ? 'text-neon-lime' : 'text-metallic-silver/70')}>
            {isShape ? 'Drag to draw' : 'Outline only'}
          </span>
        </div>

        <div
          role="group"
          aria-label="Shape tools"
          className="grid grid-cols-4 gap-1.5"
        >
          {SHAPE_TOOLS.map((shape) => {
            const Icon = SHAPE_ICONS[shape.id] || Square;
            const isSelected = tool === shape.id;
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => onToolChange(shape.id)}
                aria-label={`${shape.label} tool`}
                aria-pressed={isSelected}
                title={
                  shape.id === 'rectangle' || shape.id === 'ellipse' || shape.id === 'rounded-rect'
                    ? `${shape.label} (hold Shift for proportional)`
                    : shape.label
                }
                className={cn(
                  'flex h-10 flex-col items-center justify-center rounded-xl border transition-all duration-150 cursor-pointer',
                  isSelected
                    ? 'border-neon-lime bg-neon-lime/15 text-neon-lime shadow-[0_0_12px_-4px_rgba(182,255,59,0.5)]'
                    : 'border-border-subtle bg-obsidian text-metallic-silver hover:border-border-strong hover:text-soft-white'
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={2} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas Background Customization */}
      <div className="border-t border-border-subtle pt-3.5">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-metallic-silver">
          <span>Background</span>
          <span className="text-soft-white">{bgLabel}</span>
        </div>

        <div
          role="group"
          aria-label="Canvas background options"
          className="grid grid-cols-5 gap-1.5"
        >
          {CANVAS_BACKGROUNDS.map((bg) => {
            const isSelected = background === bg.id;

            if (bg.id === 'custom') {
              return (
                <label
                  key={bg.id}
                  title={`Custom background (${customBgColor.toUpperCase()})`}
                  className={cn(
                    'relative flex h-9 cursor-pointer items-center justify-center overflow-hidden rounded-lg border transition-all duration-150',
                    isSelected
                      ? 'border-neon-lime ring-2 ring-neon-lime/40'
                      : 'border-dashed border-border-strong bg-obsidian text-metallic-silver hover:border-neon-lime/70 hover:text-neon-lime'
                  )}
                  style={
                    isSelected ? { backgroundColor: customBgColor } : undefined
                  }
                >
                  <Pipette
                    className={cn(
                      'pointer-events-none h-3.5 w-3.5',
                      isSelected
                        ? isDarkColor(customBgColor, 140)
                          ? 'text-soft-white'
                          : 'text-obsidian'
                        : 'text-current'
                    )}
                    strokeWidth={2.2}
                  />
                  <input
                    type="color"
                    value={customBgColor}
                    onChange={(event) => onCustomBgColorChange(event.target.value)}
                    aria-label="Custom canvas background colour picker"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </label>
              );
            }

            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => onBackgroundChange(bg.id)}
                aria-label={`${bg.label} canvas background`}
                aria-pressed={isSelected}
                title={bg.label}
                className={cn(
                  'relative h-9 overflow-hidden rounded-lg border transition-all duration-150 cursor-pointer',
                  isSelected
                    ? 'border-neon-lime ring-2 ring-neon-lime/40'
                    : 'border-border-strong hover:border-soft-white/50',
                  bg.id === 'light-grid' && 'bg-canvas-light-grid',
                  bg.id === 'transparent' && 'bg-canvas-checkerboard'
                )}
                style={
                  bg.id === 'dark' || bg.id === 'white'
                    ? { backgroundColor: bg.hex }
                    : undefined
                }
              />
            );
          })}
        </div>
      </div>

      {/* Full-Spectrum Colour Palette + Custom Picker + Brush Size */}
      <div className="border-t border-border-subtle pt-3.5">
        <DrawingPalette
          selectedColor={selectedColor}
          onColorChange={onColorChange}
          brushSize={brushSize}
          onBrushSizeChange={onBrushSizeChange}
          disabled={false}
        />
      </div>

      {/* Active Tool Summary */}
      <div className="mt-auto hidden rounded-xl border border-border-subtle bg-obsidian/80 p-3 font-mono text-[10px] lg:block">
        <div className="flex items-center justify-between text-metallic-silver">
          <span>Active ink</span>
          <span className="inline-flex items-center gap-1.5 text-soft-white">
            {isErasing ? (
              'Eraser'
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                  style={{ backgroundColor: selectedColor }}
                />
                {getColorLabel(selectedColor)}
              </>
            )}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-metallic-silver">
          <span>{isShape ? 'Outline' : 'Stroke width'}</span>
          <span className="text-neon-lime">
            {isErasing ? `${effectiveEraserSize}px` : `${brushSize}px`}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-metallic-silver">
          <span>Background</span>
          <span className="text-soft-white">{bgLabel}</span>
        </div>
      </div>
    </aside>
  );
}

export default ToolPanel;
