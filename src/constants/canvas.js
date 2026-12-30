// Full-spectrum drawing colour system, brush sizes, shapes, and canvas
// backgrounds for AirCanvas Studio. Independent of UI chrome in theme.js.

export const DRAWING_COLORS = [
  { id: 'red', label: 'Red', hex: '#EF4444' },
  { id: 'orange', label: 'Orange', hex: '#F97316' },
  { id: 'yellow', label: 'Yellow', hex: '#FACC15' },
  { id: 'green', label: 'Green', hex: '#22C55E' },
  { id: 'cyan', label: 'Cyan', hex: '#22D3EE' },
  { id: 'blue', label: 'Blue', hex: '#3B82F6' },
  { id: 'purple', label: 'Purple', hex: '#A855F7' },
  { id: 'pink', label: 'Pink', hex: '#EC4899' },
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'black', label: 'Black', hex: '#000000' },
];

export const BRUSH_SIZES = [
  { id: 'xs', label: 'Fine', size: 2, previewDot: 4 },
  { id: 'sm', label: 'Regular', size: 4, previewDot: 7 },
  { id: 'md', label: 'Medium', size: 6, previewDot: 10 },
  { id: 'lg', label: 'Bold', size: 10, previewDot: 13 },
  { id: 'xl', label: 'Marker', size: 16, previewDot: 16 },
];

export const CANVAS_BACKGROUNDS = [
  { id: 'dark', label: 'Dark', hex: '#090B09', isLightSurface: false },
  { id: 'white', label: 'White', hex: '#FFFFFF', isLightSurface: true },
  { id: 'light-grid', label: 'Light Grid', hex: '#F5F7F2', isLightSurface: true },
  { id: 'transparent', label: 'Transparent', hex: null, isLightSurface: false },
  { id: 'custom', label: 'Custom', hex: '#171C17', isLightSurface: false },
];

export const DEFAULT_BACKGROUND = 'dark';
export const DEFAULT_CUSTOM_BG_COLOR = '#171C17';

export const SHAPE_TOOLS = [
  { id: 'line', label: 'Straight Line', shortLabel: 'Line' },
  { id: 'arrow', label: 'Arrow', shortLabel: 'Arrow' },
  { id: 'rectangle', label: 'Rectangle', shortLabel: 'Rect' },
  { id: 'rounded-rect', label: 'Rounded Rectangle', shortLabel: 'Round Rect' },
  { id: 'ellipse', label: 'Circle / Ellipse', shortLabel: 'Ellipse' },
  { id: 'triangle', label: 'Triangle', shortLabel: 'Triangle' },
  { id: 'diamond', label: 'Diamond', shortLabel: 'Diamond' },
  { id: 'star', label: 'Star', shortLabel: 'Star' },
];

const SHAPE_ID_SET = new Set(SHAPE_TOOLS.map((s) => s.id));

export function isShapeTool(toolId) {
  return SHAPE_ID_SET.has(toolId);
}

export function getToolLabel(toolId) {
  if (toolId === 'brush') return 'Brush';
  if (toolId === 'eraser') return 'Eraser';
  const shape = SHAPE_TOOLS.find((s) => s.id === toolId);
  return shape ? shape.shortLabel : 'Brush';
}

export function getBackgroundLabel(backgroundId, customColor) {
  if (backgroundId === 'custom') {
    return (customColor || DEFAULT_CUSTOM_BG_COLOR).toUpperCase();
  }
  const match = CANVAS_BACKGROUNDS.find((bg) => bg.id === backgroundId);
  return match ? match.label : 'Dark';
}

export function isLightBackground(backgroundId, customColor) {
  if (backgroundId === 'white' || backgroundId === 'light-grid') return true;
  if (backgroundId === 'dark' || backgroundId === 'transparent') return false;
  if (backgroundId === 'custom' && customColor) {
    return !isDarkColor(customColor, 150);
  }
  return false;
}

export const DEFAULT_BRUSH_COLOR = '#22D3EE'; // Cyan
export const DEFAULT_BRUSH_SIZE = 4;

export function getColorLabel(hex) {
  if (!hex) return 'Custom';
  const normalized = hex.toLowerCase();
  const match = DRAWING_COLORS.find(
    (entry) => entry.hex.toLowerCase() === normalized
  );
  return match ? match.label : hex.toUpperCase();
}

export function isPresetColor(hex) {
  if (!hex) return false;
  const normalized = hex.toLowerCase();
  return DRAWING_COLORS.some(
    (entry) => entry.hex.toLowerCase() === normalized
  );
}

// Relative luminance helper so very dark strokes (like Black) remain clearly
// distinguishable on dark surfaces, and light background contrast adjusts cleanly.
export function isDarkColor(hex, threshold = 45) {
  if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
    return false;
  }
  const clean =
    hex.length === 4
      ? `${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex.slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance < threshold;
}
