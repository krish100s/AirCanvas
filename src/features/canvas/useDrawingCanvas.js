import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_BACKGROUND,
  DEFAULT_BRUSH_COLOR,
  DEFAULT_BRUSH_SIZE,
  DEFAULT_CUSTOM_BG_COLOR,
  isShapeTool,
} from '@/constants/canvas.js';
import {
  exportDrawingAsPng,
  getCanvasPoint,
  renderAllStrokes,
  renderStroke,
} from './strokeEngine.js';

const MIN_POINTER_SHAPE_DIST = 3;
const MIN_GESTURE_SHAPE_DIST = 6;

/**
 * Manages AirCanvas drawing state (freehand brush, eraser, and 8 shape tools),
 * independent canvas backgrounds, atomic vector-stroke history (undo/redo),
 * cached offscreen rendering, DPR-aware resizing, pointer/touch drawing,
 * clear, and background-aware PNG export.
 */
export function useDrawingCanvas() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const committedCanvasRef = useRef(null); // Offscreen cache of committed strokes/shapes
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const strokesRef = useRef([]);
  const activeStrokeRef = useRef(null);
  const isDrawingRef = useRef(false);
  const strokeSourceRef = useRef(null); // 'pointer' | 'gesture' | null
  const toolRef = useRef('brush');
  const colorRef = useRef(DEFAULT_BRUSH_COLOR);
  const brushSizeRef = useRef(DEFAULT_BRUSH_SIZE);
  const backgroundRef = useRef(DEFAULT_BACKGROUND);
  const customBgColorRef = useRef(DEFAULT_CUSTOM_BG_COLOR);

  const [tool, setTool] = useState('brush'); // 'brush' | 'eraser' | shape ID
  const [color, setColor] = useState(DEFAULT_BRUSH_COLOR);
  const [brushSize, setBrushSize] = useState(DEFAULT_BRUSH_SIZE);
  const [background, setBackground] = useState(DEFAULT_BACKGROUND);
  const [customBgColor, setCustomBgColor] = useState(DEFAULT_CUSTOM_BG_COLOR);
  const [history, setHistory] = useState({ strokes: [], redoStack: [] });
  const [isDrawing, setIsDrawing] = useState(false);

  const strokes = history.strokes;
  const redoStack = history.redoStack;

  // Keep refs synchronized for ResizeObserver, export, & zero-re-render gesture strokes.
  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);

  useEffect(() => {
    toolRef.current = tool;
  }, [tool]);

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    brushSizeRef.current = brushSize;
  }, [brushSize]);

  useEffect(() => {
    backgroundRef.current = background;
  }, [background]);

  useEffect(() => {
    customBgColorRef.current = customBgColor;
  }, [customBgColor]);

  const syncCommittedCache = useCallback((nextStrokes = strokesRef.current) => {
    const { width, height, dpr } = sizeRef.current;
    if (!width || !height) return;

    if (!committedCanvasRef.current) {
      committedCanvasRef.current = document.createElement('canvas');
    }
    const cache = committedCanvasRef.current;
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (cache.width !== targetW || cache.height !== targetH) {
      cache.width = targetW;
      cache.height = targetH;
    }

    const cacheCtx = cache.getContext('2d');
    if (!cacheCtx) return;
    cacheCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderAllStrokes(cacheCtx, nextStrokes, width, height);
  }, []);

  const compositeActiveFrame = useCallback((activeStroke) => {
    const canvas = canvasRef.current;
    const cache = committedCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { dpr } = sizeRef.current;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (cache && cache.width > 0 && cache.height > 0) {
      ctx.drawImage(cache, 0, 0);
    }
    ctx.restore();

    if (activeStroke) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderStroke(ctx, activeStroke);
    }
  }, []);

  const redraw = useCallback(
    (nextStrokes = strokesRef.current) => {
      syncCommittedCache(nextStrokes);
      compositeActiveFrame(activeStrokeRef.current);
    },
    [compositeActiveFrame, syncCommittedCache]
  );

  // Resize canvas cleanly whenever its wrapper changes size, preserving strokes & shapes.
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        sizeRef.current.width === width &&
        sizeRef.current.height === height &&
        canvas.width === Math.round(width * dpr) &&
        canvas.height === Math.round(height * dpr)
      ) {
        return;
      }

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      syncCommittedCache(strokesRef.current);
      compositeActiveFrame(activeStrokeRef.current);
    };

    updateCanvasSize();

    const observer = new ResizeObserver(updateCanvasSize);
    observer.observe(container);
    window.addEventListener('resize', updateCanvasSize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [compositeActiveFrame, syncCommittedCache]);

  // Redraw whenever committed history changes.
  useEffect(() => {
    redraw(strokes);
  }, [strokes, redraw]);

  const shouldCommitStroke = (stroke, source) => {
    if (!stroke) return false;
    if (stroke.kind === 'shape') {
      const dist = Math.hypot(
        stroke.end.x - stroke.start.x,
        stroke.end.y - stroke.start.y
      );
      const minDist =
        source === 'gesture' ? MIN_GESTURE_SHAPE_DIST : MIN_POINTER_SHAPE_DIST;
      return dist >= minDist;
    }
    return Boolean(stroke.points && stroke.points.length > 0);
  };

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      event.preventDefault();
      canvas.setPointerCapture?.(event.pointerId);

      const point = getCanvasPoint(event, canvas);
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      let newStroke;
      if (isShapeTool(tool)) {
        newStroke = {
          id,
          kind: 'shape',
          shape: tool,
          color,
          size: brushSize,
          start: point,
          end: point,
          proportional: Boolean(event.shiftKey),
        };
      } else {
        const effectiveSize =
          tool === 'eraser' ? Math.max(brushSize * 2, 10) : brushSize;
        newStroke = {
          id,
          kind: 'freehand',
          tool,
          color,
          size: effectiveSize,
          points: [point],
        };
      }

      activeStrokeRef.current = newStroke;
      isDrawingRef.current = true;
      strokeSourceRef.current = 'pointer';
      setIsDrawing(true);

      compositeActiveFrame(newStroke);
    },
    [tool, color, brushSize, compositeActiveFrame]
  );

  const handlePointerMove = useCallback(
    (event) => {
      if (
        !isDrawingRef.current ||
        !activeStrokeRef.current ||
        strokeSourceRef.current !== 'pointer'
      ) {
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas) return;

      event.preventDefault();

      const stroke = activeStrokeRef.current;
      if (stroke.kind === 'shape') {
        stroke.end = getCanvasPoint(event, canvas);
        stroke.proportional = Boolean(event.shiftKey);
        compositeActiveFrame(stroke);
        return;
      }

      // Capture coalesced events when available for extra-smooth freehand curves.
      const nativeEvent = event.nativeEvent || event;
      const events =
        typeof nativeEvent.getCoalescedEvents === 'function'
          ? nativeEvent.getCoalescedEvents()
          : [nativeEvent];

      for (let i = 0; i < events.length; i += 1) {
        const point = getCanvasPoint(events[i], canvas);
        const last = stroke.points[stroke.points.length - 1];
        if (!last || Math.hypot(point.x - last.x, point.y - last.y) >= 1.2) {
          stroke.points.push(point);
        }
      }

      compositeActiveFrame(stroke);
    },
    [compositeActiveFrame]
  );

  const finalizeStroke = useCallback(
    (event) => {
      if (
        !isDrawingRef.current ||
        !activeStrokeRef.current ||
        strokeSourceRef.current !== 'pointer'
      ) {
        return;
      }
      const canvas = canvasRef.current;
      if (canvas && event?.pointerId !== undefined) {
        try {
          canvas.releasePointerCapture?.(event.pointerId);
        } catch {
          // Safe to ignore if pointer capture was already released.
        }
      }

      const completed = activeStrokeRef.current;
      activeStrokeRef.current = null;
      isDrawingRef.current = false;
      strokeSourceRef.current = null;
      setIsDrawing(false);

      if (shouldCommitStroke(completed, 'pointer')) {
        setHistory((prev) => ({
          strokes: [...prev.strokes, completed],
          redoStack: [],
        }));
      } else {
        compositeActiveFrame(null);
      }
    },
    [compositeActiveFrame]
  );

  // Imperative stroke API for real-time hand-gesture drawing (zero re-renders during draw)
  // Pass 'eraser' for fist gesture; 'auto' draws active shape if selected or freehand brush.
  const beginExternalStroke = useCallback(
    (point, requestedMode = 'auto') => {
      if (strokeSourceRef.current === 'pointer') return false;
      const canvas = canvasRef.current;
      if (!canvas || !point) return false;

      const resolvedTool =
        requestedMode === 'eraser'
          ? 'eraser'
          : isShapeTool(toolRef.current)
            ? toolRef.current
            : 'brush';

      const currentSize = brushSizeRef.current;
      const id = `g-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      let newStroke;
      if (isShapeTool(resolvedTool)) {
        newStroke = {
          id,
          kind: 'shape',
          shape: resolvedTool,
          color: colorRef.current,
          size: currentSize,
          start: point,
          end: point,
          proportional: false,
        };
      } else {
        const effectiveSize =
          resolvedTool === 'eraser' ? Math.max(currentSize * 2, 16) : currentSize;
        newStroke = {
          id,
          kind: 'freehand',
          tool: resolvedTool,
          color: colorRef.current,
          size: effectiveSize,
          points: [point],
        };
      }

      activeStrokeRef.current = newStroke;
      isDrawingRef.current = true;
      strokeSourceRef.current = 'gesture';
      setIsDrawing(true);

      compositeActiveFrame(newStroke);
      return true;
    },
    [compositeActiveFrame]
  );

  const moveExternalStroke = useCallback(
    (point) => {
      if (
        !isDrawingRef.current ||
        !activeStrokeRef.current ||
        strokeSourceRef.current !== 'gesture' ||
        !point
      ) {
        return;
      }

      const stroke = activeStrokeRef.current;
      if (stroke.kind === 'shape') {
        stroke.end = point;
        compositeActiveFrame(stroke);
        return;
      }

      const last = stroke.points[stroke.points.length - 1];
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < 1.5) {
        return;
      }

      stroke.points.push(point);
      compositeActiveFrame(stroke);
    },
    [compositeActiveFrame]
  );

  const endExternalStroke = useCallback(() => {
    if (
      !isDrawingRef.current ||
      !activeStrokeRef.current ||
      strokeSourceRef.current !== 'gesture'
    ) {
      return;
    }

    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    strokeSourceRef.current = null;
    setIsDrawing(false);

    if (shouldCommitStroke(completed, 'gesture')) {
      setHistory((prev) => ({
        strokes: [...prev.strokes, completed],
        redoStack: [],
      }));
    } else {
      compositeActiveFrame(null);
    }
  }, [compositeActiveFrame]);

  const getCanvasSize = useCallback(() => sizeRef.current, []);

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.strokes.length === 0) return prev;
      const last = prev.strokes[prev.strokes.length - 1];
      return {
        strokes: prev.strokes.slice(0, -1),
        redoStack: [...prev.redoStack, last],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.redoStack.length === 0) return prev;
      const restored = prev.redoStack[prev.redoStack.length - 1];
      return {
        strokes: [...prev.strokes, restored],
        redoStack: prev.redoStack.slice(0, -1),
      };
    });
  }, []);

  const clearCanvas = useCallback(() => {
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    strokeSourceRef.current = null;
    setIsDrawing(false);
    setHistory({ strokes: [], redoStack: [] });
    redraw([]);
  }, [redraw]);

  const exportPng = useCallback(() => {
    const { width, height } = sizeRef.current;
    return exportDrawingAsPng({
      strokes: strokesRef.current,
      width,
      height,
      background: backgroundRef.current,
      customBgColor: customBgColorRef.current,
    });
  }, []);

  const selectColor = useCallback((hex) => {
    setColor(hex);
    // Keep selected shape tool active if drawing shapes; only switch off Eraser
    setTool((prev) => (prev === 'eraser' ? 'brush' : prev));
  }, []);

  const selectCustomBackground = useCallback((hex) => {
    setCustomBgColor(hex);
    setBackground('custom');
  }, []);

  return {
    containerRef,
    canvasRef,
    tool,
    setTool,
    color,
    selectColor,
    brushSize,
    setBrushSize,
    background,
    setBackground,
    customBgColor,
    selectCustomBackground,
    strokeCount: strokes.length,
    hasDrawing: strokes.length > 0 || isDrawing,
    isDrawing,
    canUndo: strokes.length > 0,
    canRedo: redoStack.length > 0,
    undo,
    redo,
    clearCanvas,
    exportPng,
    beginExternalStroke,
    moveExternalStroke,
    endExternalStroke,
    getCanvasSize,
    pointerHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: finalizeStroke,
      onPointerCancel: finalizeStroke,
      onPointerLeave: finalizeStroke,
    },
  };
}
