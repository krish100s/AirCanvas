import { DEFAULT_CUSTOM_BG_COLOR } from '@/constants/canvas.js';
import { COLORS } from '@/constants/theme.js';

/**
 * Computes pointer coordinates in CSS pixels relative to the canvas element.
 */
export function getCanvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

/**
 * Normalizes a drag box between start & end points, locking to a square/circle
 * bounding box when `proportional` is true (e.g., Shift key held).
 */
function getNormalizedBox(start, end, proportional = false) {
  let dx = end.x - start.x;
  let dy = end.y - start.y;

  if (proportional) {
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    dx = Math.sign(dx || 1) * side;
    dy = Math.sign(dy || 1) * side;
  }

  const x = dx >= 0 ? start.x : start.x + dx;
  const y = dy >= 0 ? start.y : start.y + dy;
  const w = Math.abs(dx);
  const h = Math.abs(dy);

  return { x, y, w, h, endX: start.x + dx, endY: start.y + dy };
}

/**
 * Renders any of the 8 AirCanvas outline-only geometric shapes onto a 2D context.
 */
function renderShape(ctx, stroke) {
  const { shape, start, end, color, size, proportional = false } = stroke;
  if (!start || !end) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const { x, y, w, h, endX, endY } = getNormalizedBox(start, end, proportional);
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.beginPath();

  switch (shape) {
    case 'line': {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      break;
    }

    case 'arrow': {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const len = Math.hypot(dx, dy);
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);

      if (len > 4) {
        const angle = Math.atan2(dy, dx);
        const headLen = Math.min(Math.max(size * 3.5, 12), Math.max(10, len * 0.4));
        const wingAngle = Math.PI / 6; // 30deg crisp arrowhead
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - headLen * Math.cos(angle - wingAngle),
          end.y - headLen * Math.sin(angle - wingAngle)
        );
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - headLen * Math.cos(angle + wingAngle),
          end.y - headLen * Math.sin(angle + wingAngle)
        );
      }
      break;
    }

    case 'rectangle': {
      ctx.rect(x, y, w, h);
      break;
    }

    case 'rounded-rect': {
      const r = Math.min(18, w * 0.22, h * 0.22);
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
      } else {
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      }
      break;
    }

    case 'ellipse': {
      ctx.ellipse(cx, cy, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
      break;
    }

    case 'triangle': {
      // Apex points in the direction of vertical drag (up by default when dragging down)
      const apexTop = start.y <= endY;
      if (apexTop) {
        ctx.moveTo(cx, y);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
      } else {
        ctx.moveTo(cx, y + h);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    }

    case 'diamond': {
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w, cy);
      ctx.lineTo(cx, y + h);
      ctx.lineTo(x, cy);
      ctx.closePath();
      break;
    }

    case 'star': {
      const rx = w / 2;
      const ry = h / 2;
      const innerScale = 0.44;
      const spikes = 5;

      for (let i = 0; i < spikes * 2; i += 1) {
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        const scale = i % 2 === 0 ? 1 : innerScale;
        const px = cx + Math.cos(angle) * rx * scale;
        const py = cy + Math.sin(angle) * ry * scale;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      break;
    }

    default:
      ctx.restore();
      return;
  }

  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a single freehand stroke or geometric shape onto a 2D canvas context.
 * Uses midpoint quadratic smoothing for fluid curves and destination-out for eraser.
 */
export function renderStroke(ctx, stroke) {
  if (!stroke) return;

  if (stroke.kind === 'shape') {
    renderShape(ctx, stroke);
    return;
  }

  if (!stroke.points || stroke.points.length === 0) return;

  const { tool, color, size, points } = stroke;
  const isEraser = tool === 'eraser';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size;
  ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
  ctx.strokeStyle = isEraser ? 'rgba(0,0,0,1)' : color;
  ctx.fillStyle = isEraser ? 'rgba(0,0,0,1)' : color;

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x, points[0].y, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    ctx.quadraticCurveTo(current.x, current.y, midX, midY);
  }

  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

/**
 * Clears the canvas context and replays all strokes & shapes in order.
 */
export function renderAllStrokes(ctx, strokes, width, height) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  if (!width || !height || strokes.length === 0) return;

  for (let i = 0; i < strokes.length; i += 1) {
    renderStroke(ctx, strokes[i]);
  }
}

/**
 * Draws the selected canvas background onto an export context (never touching
 * the drawing history stack). Leaves canvas genuinely transparent for 'transparent'.
 */
export function drawExportBackground(
  ctx,
  width,
  height,
  background = 'dark',
  customBgColor = DEFAULT_CUSTOM_BG_COLOR
) {
  if (background === 'transparent') {
    return;
  }

  ctx.save();
  if (background === 'white') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
  } else if (background === 'light-grid') {
    ctx.fillStyle = '#F5F7F2';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(23, 28, 23, 0.1)';
    ctx.lineWidth = 1;
    const step = 24;

    ctx.beginPath();
    for (let gx = step; gx < width; gx += step) {
      ctx.moveTo(gx + 0.5, 0);
      ctx.lineTo(gx + 0.5, height);
    }
    for (let gy = step; gy < height; gy += step) {
      ctx.moveTo(0, gy + 0.5);
      ctx.lineTo(width, gy + 0.5);
    }
    ctx.stroke();
  } else if (background === 'custom') {
    ctx.fillStyle = customBgColor || DEFAULT_CUSTOM_BG_COLOR;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = COLORS.obsidian;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

/**
 * Composites all drawing strokes & shapes onto an offscreen canvas with the
 * currently selected background and triggers a local high-DPI PNG download.
 */
export function exportDrawingAsPng({
  strokes,
  width,
  height,
  background = 'dark',
  customBgColor = DEFAULT_CUSTOM_BG_COLOR,
}) {
  if (!width || !height) return false;

  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = Math.round(width * scale);
  exportCanvas.height = Math.round(height * scale);

  const exportCtx = exportCanvas.getContext('2d');
  if (!exportCtx) return false;

  // Render strokes & shapes on a transparent layer first so eraser destination-out
  // reveals the chosen background cleanly without ever erasing the background.
  const drawingLayer = document.createElement('canvas');
  drawingLayer.width = exportCanvas.width;
  drawingLayer.height = exportCanvas.height;
  const drawingCtx = drawingLayer.getContext('2d');
  if (!drawingCtx) return false;

  drawingCtx.scale(scale, scale);
  for (let i = 0; i < strokes.length; i += 1) {
    renderStroke(drawingCtx, strokes[i]);
  }

  exportCtx.save();
  exportCtx.scale(scale, scale);
  drawExportBackground(exportCtx, width, height, background, customBgColor);
  exportCtx.restore();

  exportCtx.drawImage(drawingLayer, 0, 0);

  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '-',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join('');

  const link = document.createElement('a');
  link.download = `aircanvas-${stamp}.png`;
  link.href = exportCanvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return true;
}
