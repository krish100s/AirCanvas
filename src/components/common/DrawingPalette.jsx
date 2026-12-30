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
        'flex flex-col',
        compact ? 'gap-2.5' : 'gap-4',
        disabled && 'opacity-65',
        className
      )}
    >
      {/* Colour Swatches + Custom HTML Picker */}
      <div className={cn('flex flex-col', compact ? 'gap-2' : 'gap-2.5')}>
        {!compact && (
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-metallic-silver">
            <span>Colour Palette</span>
            <span className="font-medium text-soft-white">
              {getColorLabel(selectedColor)}
            </span>
          </div>
        )}

        {compact ? (
          /* Compact Hero Preview Row — untouched sizing */
          <div
            className="flex flex-wrap items-center gap-1.5"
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
                    'relative h-5.5 w-5.5 shrink-0 cursor-pointer rounded-full transition-transform duration-150 focus-visible:outline-none',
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

            <label
              title={
                usingCustomColor
                  ? `Custom colour (${selectedColor.toUpperCase()})`
                  : 'Pick any custom colour'
              }
              className={cn(
                'relative inline-flex h-5.5 w-5.5 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-transform duration-150',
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
                  'pointer-events-none h-3 w-3',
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
        ) : (
          /* Studio Mode — larger, evenly aligned 5×2 swatches + easy-access custom picker */
          <>
            <div
              className="grid grid-cols-5 place-items-center gap-2.5"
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
                      'relative aspect-square w-full max-w-[40px] cursor-pointer rounded-full transition-all duration-150 focus-visible:outline-none',
                      darkSwatch
                        ? 'border border-metallic-silver/50'
                        : 'border border-white/15',
                      isSelected
                        ? 'scale-105 ring-2 ring-neon-lime ring-offset-2 ring-offset-graphite'
                        : 'hover:scale-105 hover:ring-1 hover:ring-soft-white/50'
                    )}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>

            <label
              title={
                usingCustomColor
                  ? `Custom colour (${selectedColor.toUpperCase()})`
                  : 'Pick any custom colour'
              }
              className={cn(
                'relative flex h-10 w-full cursor-pointer items-center justify-between overflow-hidden rounded-xl border px-3 transition-all duration-150',
                usingCustomColor && !disabled
                  ? 'border-neon-lime bg-neon-lime/10 text-soft-white ring-1 ring-neon-lime/35'
                  : 'border-dashed border-border-strong bg-obsidian text-metallic-silver hover:border-neon-lime/70 hover:text-soft-white'
              )}
            >
              <span className="inline-flex items-center gap-2 text-xs font-medium">
                <Pipette
                  className={cn(
                    'pointer-events-none h-4 w-4',
                    usingCustomColor ? 'text-neon-lime' : 'text-current'
                  )}
                  strokeWidth={2}
                />
                <span>Custom Colour</span>
              </span>

              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase text-soft-white">
                <span className="text-metallic-silver">
                  {selectedColor.toUpperCase()}
                </span>
                <span
                  aria-hidden="true"
                  className="h-4.5 w-4.5 rounded-full border border-white/25"
                  style={{ backgroundColor: selectedColor }}
                />
              </span>

              <input
                type="color"
                value={selectedColor}
                onChange={(event) => onColorChange(event.target.value)}
                aria-label="Custom drawing colour picker"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
          </>
        )}
      </div>

      {/* Brush Size Selector */}
      {showBrushSizes && (
        <div
          className={cn(
            'flex flex-col gap-2',
            compact
              ? 'flex-row items-center justify-between gap-3'
              : 'border-t border-border-subtle pt-4'
          )}
        >
          <div className={cn('flex items-center justify-between', compact && 'w-auto')}>
            <span
              className={cn(
                'font-mono uppercase text-metallic-silver',
                compact
                  ? 'text-[10px] tracking-[0.14em]'
                  : 'text-[11px] tracking-[0.12em]'
              )}
            >
              {compact ? 'Size' : 'Brush Size'}
            </span>
            {!compact && (
              <span className="font-mono text-[11px] font-medium text-neon-lime">
                {brushSize}px
              </span>
            )}
          </div>

          <div
            className={cn(
              'flex items-center',
              compact ? 'gap-1.5' : 'grid grid-cols-5 gap-2'
            )}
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
                    'flex cursor-pointer items-center justify-center rounded-xl border transition-all duration-150',
                    compact ? 'h-7 w-7 rounded-lg' : 'h-10 w-full',
                    isSelected
                      ? 'border-neon-lime bg-neon-lime/15'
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

          {compact && (
            <span className="w-9 text-right font-mono text-[10px] text-soft-white">
              {brushSize}px
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default DrawingPalette;
