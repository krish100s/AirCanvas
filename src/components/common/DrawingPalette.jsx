import { Pipette } from 'lucide-react';
import {
  BRUSH_SIZES,
  DRAWING_COLORS,
  getColorLabel,
  isDarkColor,
  isPresetColor,
} from '@/constants/canvas.js';
import { cn } from '@/utils/cn.js';

function DrawingPalette({
  selectedColor,
  onColorChange,
  brushSize,
  onBrushSizeChange,
  disabled = false,
  compact = false,
  showBrushSizes = true,
  className = '',
}) {
  const normalizedSelected = (selectedColor || '').toLowerCase();
  const usingCustomColor = !isPresetColor(selectedColor);

  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        compact ? 'gap-2.5' : 'gap-4',
        disabled && 'opacity-65',
        className
      )}
    >
      {/* Colour Swatches + Custom HTML Picker */}
      <div className="flex flex-col gap-2">
        {!compact && (
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-metallic-silver">
            <span>Colour Palette</span>
            <span className="text-soft-white">
              {getColorLabel(selectedColor)}
            </span>
          </div>
        )}

        <div
          className={cn(
            'flex flex-wrap items-center',
            compact ? 'gap-1.5' : 'gap-2'
          )}
          role="group"
          aria-label="Drawing colour palette"
        >
          {DRAWING_COLORS.map((swatch) => {
            const isSelected =
              !disabled && swatch.hex.toLowerCase() === normalizedSelected;
            const darkSwatch = isDarkColor(swatch.hex);

            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => onColorChange(swatch.hex)}
                aria-label={`Select ${swatch.label} colour`}
                aria-pressed={isSelected}
                title={`${swatch.label} (${swatch.hex})`}
                className={cn(
                  'relative shrink-0 rounded-full transition-transform duration-150 cursor-pointer focus-visible:outline-none',
                  compact ? 'h-5.5 w-5.5' : 'h-7 w-7',
                  darkSwatch
                    ? 'border border-metallic-silver/45'
                    : 'border border-white/15',
                  isSelected
                    ? 'scale-110 ring-2 ring-neon-lime ring-offset-2 ring-offset-graphite'
                    : 'hover:scale-110 hover:ring-1 hover:ring-soft-white/40'
                )}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}

          {/* Custom HTML Colour Picker */}
          <label
            title={
              usingCustomColor
                ? `Custom colour (${selectedColor.toUpperCase()})`
                : 'Pick any custom colour'
            }
            className={cn(
              'relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-transform duration-150',
              compact ? 'h-5.5 w-5.5' : 'h-7 w-7',
              usingCustomColor && !disabled
                ? 'scale-110 border-white/30 ring-2 ring-neon-lime ring-offset-2 ring-offset-graphite'
                : 'border-dashed border-border-strong bg-obsidian text-metallic-silver hover:scale-110 hover:border-neon-lime hover:text-neon-lime'
            )}
            style={
              usingCustomColor ? { backgroundColor: selectedColor } : undefined
            }
          >
            <Pipette
              className={cn(
                'pointer-events-none',
                compact ? 'h-3 w-3' : 'h-3.5 w-3.5',
                usingCustomColor
                  ? isDarkColor(selectedColor)
                    ? 'text-soft-white'
                    : 'text-obsidian'
                  : 'text-current'
              )}
              strokeWidth={2.2}
            />
            <input
              type="color"
              value={selectedColor}
              onChange={(event) => onColorChange(event.target.value)}
              aria-label="Custom drawing colour picker"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      </div>

      {/* Brush Size Selector */}
      {showBrushSizes && (
        <div
          className={cn(
            'flex items-center justify-between gap-3',
            !compact && 'border-t border-border-subtle pt-3.5'
          )}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-metallic-silver">
            Size
          </span>

          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Brush size"
          >
            {BRUSH_SIZES.map((option) => {
              const isSelected = !disabled && brushSize === option.size;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onBrushSizeChange(option.size)}
                  aria-label={`${option.label} brush (${option.size}px)`}
                  aria-pressed={isSelected}
                  title={`${option.label} · ${option.size}px`}
                  className={cn(
                    'flex items-center justify-center rounded-lg border transition-colors cursor-pointer',
                    compact ? 'h-7 w-7' : 'h-8 w-8',
                    isSelected
                      ? 'border-neon-lime bg-neon-lime/12'
                      : 'border-border-subtle bg-obsidian hover:border-border-strong'
                  )}
                >
                  <span
                    className="rounded-full"
                    style={{
                      width: `${compact ? Math.max(3, option.previewDot - 2) : option.previewDot}px`,
                      height: `${compact ? Math.max(3, option.previewDot - 2) : option.previewDot}px`,
                      backgroundColor: isSelected ? '#B6FF3B' : '#B8C0B8',
                    }}
                  />
                </button>
              );
            })}
          </div>

          <span className="w-9 text-right font-mono text-[10px] text-soft-white">
            {brushSize}px
          </span>
        </div>
      )}
    </div>
  );
}

export default DrawingPalette;
