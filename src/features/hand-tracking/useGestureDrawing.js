import { useCallback, useEffect, useRef, useState } from 'react';
import { isDarkColor } from '@/constants/canvas.js';
import { GESTURES } from './gestureMeta.js';
import {
  createGestureClassifier,
  createPointSmoother,
  getPalmCenter,
  mapLandmarkToCanvas,
  mapLandmarkToViewport,
} from './gestureRecognizer.js';
import {
  findInteractiveTarget,
  setGestureHoverTarget,
  triggerGestureClick,
} from './pinchInteraction.js';

const INDEX_TIP = 8;
const MIDDLE_TIP = 12;
const OPEN_PALM_HOLD_MS = 850;
const CLEAR_COOLDOWN_MS = 1800;
const PINCH_CLICK_COOLDOWN_MS = 550;
const POST_DRAW_GUARD_MS = 350;
const MOVE_ANCHOR_LOCK_MS = 450;

// Tool Panel MOVE-gesture vertical scroll tuning (jitter-free, capped speed)
const SCROLL_MOVE_THRESHOLD_PX = 2.5;
const SCROLL_SPEED_MULTIPLIER = 1.65;
const MAX_SCROLL_STEP_PX = 28;
const SCROLL_SMOOTHING = 0.45;
const SCROLL_INDICATOR_HOLD_MS = 180;

/**
 * Orchestrates:
 * - Canvas-space gesture drawing (DRAW / ERASER) with adaptive smoothing
 * - Full-viewport global Neon Lime cursor (MOVE / PINCH)
 * - Single-fire edge-triggered pinch-to-click over Studio UI controls
 * - Open-palm hold-to-clear confirmation prompt
 * All per-frame cursor and drawing updates run directly via refs (zero 60fps re-renders).
 */
export function useGestureDrawing({
  drawing,
  isCameraActive,
  clearModalOpen,
  onRequestClear,
  onUiClick,
  toolPanelRef,
}) {
  const gestureCursorRef = useRef(null); // Canvas-space DRAW/ERASER cursor
  const globalCursorRef = useRef(null); // Full-viewport MOVE/PINCH cursor

  const classifierRef = useRef(null);
  const strokeSmootherRef = useRef(null);
  const viewportSmootherRef = useRef(null);

  if (!classifierRef.current) {
    classifierRef.current = createGestureClassifier();
  }
  if (!strokeSmootherRef.current) {
    strokeSmootherRef.current = createPointSmoother();
  }
  if (!viewportSmootherRef.current) {
    viewportSmootherRef.current = createPointSmoother();
  }

  const lastGestureRef = useRef(GESTURES.NONE);
  const activeStrokeToolRef = useRef(null); // 'brush' | 'eraser' | null
  const openPalmStartRef = useRef(null);
  const lastProgressUpdateRef = useRef(0);
  const clearCooldownUntilRef = useRef(0);

  // Pinch-to-click state (edge-triggered, strictly one click per pinch)
  const pinchArmedRef = useRef(true);
  const pinchCooldownUntilRef = useRef(0);
  const postDrawGuardUntilRef = useRef(0);
  const hoveredHighlightRef = useRef(null);
  const lastMovePointRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const lockedPinchPointRef = useRef(null);
  const clickPulseTimerRef = useRef(null);

  // MOVE-gesture Tool Panel vertical scroll refs (zero 60fps re-renders)
  const prevPanelYRef = useRef(null);
  const scrollVelocityRef = useRef(0);
  const panelScrollTimerRef = useRef(null);
  const toolPanelRefHolder = useRef(toolPanelRef);

  useEffect(() => {
    toolPanelRefHolder.current = toolPanelRef;
  }, [toolPanelRef]);

  // Synced refs so handleFrame stays completely stable
  const drawingRef = useRef(drawing);
  const clearModalOpenRef = useRef(clearModalOpen);
  const onRequestClearRef = useRef(onRequestClear);
  const onUiClickRef = useRef(onUiClick);

  useEffect(() => {
    drawingRef.current = drawing;
  }, [drawing]);

  useEffect(() => {
    clearModalOpenRef.current = clearModalOpen;
  }, [clearModalOpen]);

  useEffect(() => {
    onRequestClearRef.current = onRequestClear;
  }, [onRequestClear]);

  useEffect(() => {
    onUiClickRef.current = onUiClick;
  }, [onUiClick]);

  const [activeGesture, setActiveGesture] = useState(GESTURES.NONE);
  const [openPalmProgress, setOpenPalmProgress] = useState(0);

  const clearHoverHighlight = useCallback(() => {
    if (hoveredHighlightRef.current) {
      setGestureHoverTarget(hoveredHighlightRef.current, null);
      hoveredHighlightRef.current = null;
    }
  }, []);

  const clearPanelScrollIndicator = useCallback(() => {
    if (panelScrollTimerRef.current) {
      clearTimeout(panelScrollTimerRef.current);
      panelScrollTimerRef.current = null;
    }
    const panel = toolPanelRefHolder.current?.current;
    if (panel) {
      panel.removeAttribute('data-gesture-scrolling');
    }
  }, []);

  const resetPanelScroll = useCallback(() => {
    prevPanelYRef.current = null;
    scrollVelocityRef.current = 0;
    clearPanelScrollIndicator();
  }, [clearPanelScrollIndicator]);

  const applyPanelGestureScroll = useCallback(
    (point) => {
      const panel = toolPanelRefHolder.current?.current;
      if (!panel || !point || clearModalOpenRef.current) {
        resetPanelScroll();
        return;
      }

      const maxScroll = panel.scrollHeight - panel.clientHeight;
      if (maxScroll <= 1) {
        resetPanelScroll();
        return;
      }

      const rect = panel.getBoundingClientRect();
      const inside =
        point.x >= rect.left &&
        point.x <= rect.right &&
        point.y >= rect.top &&
        point.y <= rect.bottom;

      if (!inside) {
        resetPanelScroll();
        return;
      }

      if (prevPanelYRef.current === null) {
        prevPanelYRef.current = point.y;
        return;
      }

      // Hand UP (smaller Y) -> positive delta -> scrollTop increases (reveals controls below)
      // Hand DOWN (larger Y) -> negative delta -> scrollTop decreases (reveals controls above)
      const rawDeltaY = prevPanelYRef.current - point.y;
      prevPanelYRef.current = point.y;

      if (Math.abs(rawDeltaY) < SCROLL_MOVE_THRESHOLD_PX) {
        // Keep hand still -> stop scrolling immediately
        scrollVelocityRef.current = 0;
        clearPanelScrollIndicator();
        return;
      }

      const scaled = rawDeltaY * SCROLL_SPEED_MULTIPLIER;
      const clamped = Math.max(
        -MAX_SCROLL_STEP_PX,
        Math.min(MAX_SCROLL_STEP_PX, scaled)
      );
      const smoothedStep =
        scrollVelocityRef.current * (1 - SCROLL_SMOOTHING) +
        clamped * SCROLL_SMOOTHING;
      scrollVelocityRef.current = smoothedStep;

      const nextTop = Math.max(
        0,
        Math.min(maxScroll, panel.scrollTop + smoothedStep)
      );
      const didScroll = Math.abs(nextTop - panel.scrollTop) > 0.25;
      panel.scrollTop = nextTop;

      if (didScroll) {
        panel.dataset.gestureScrolling = rawDeltaY > 0 ? 'up' : 'down';
        if (panelScrollTimerRef.current) {
          clearTimeout(panelScrollTimerRef.current);
        }
        panelScrollTimerRef.current = setTimeout(() => {
          const el = toolPanelRefHolder.current?.current;
          if (el) el.removeAttribute('data-gesture-scrolling');
          panelScrollTimerRef.current = null;
        }, SCROLL_INDICATOR_HOLD_MS);
      } else {
        clearPanelScrollIndicator();
      }
    },
    [clearPanelScrollIndicator, resetPanelScroll]
  );

  const hideCanvasCursor = useCallback(() => {
    const el = gestureCursorRef.current;
    if (el) el.style.opacity = '0';
  }, []);

  const hideGlobalCursor = useCallback(() => {
    const el = globalCursorRef.current;
    if (el) {
      el.style.opacity = '0';
      el.dataset.state = 'idle';
    }
    clearHoverHighlight();
  }, [clearHoverHighlight]);

  const pulseGlobalCursor = useCallback(() => {
    const el = globalCursorRef.current;
    if (!el) return;
    el.dataset.clickPulse = 'false';
    // Force reflow so rapid consecutive clicks replay the CSS pulse cleanly
    void el.offsetWidth;
    el.dataset.clickPulse = 'true';
    if (clickPulseTimerRef.current) clearTimeout(clickPulseTimerRef.current);
    clickPulseTimerRef.current = setTimeout(() => {
      if (globalCursorRef.current) {
        globalCursorRef.current.dataset.clickPulse = 'false';
      }
    }, 450);
  }, []);

  const updateGlobalCursorDOM = useCallback((point, state) => {
    const el = globalCursorRef.current;
    if (!el || !point) return;
    el.style.opacity = '1';
    el.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
    el.dataset.state = state;
  }, []);

  const updateCanvasCursorDOM = useCallback((point, gesture) => {
    const el = gestureCursorRef.current;
    if (!el || !point) return;

    const { color, brushSize } = drawingRef.current;
    let size = Math.max(brushSize + 4, 12);
    let border = `2px solid ${isDarkColor(color) ? '#B8C0B8' : color}`;
    let background = isDarkColor(color) ? 'rgba(0,0,0,0.6)' : `${color}30`;
    let shadow = isDarkColor(color) ? 'none' : `0 0 12px ${color}55`;

    if (gesture === GESTURES.ERASER) {
      size = Math.max(brushSize * 2, 18);
      border = '1.8px dashed #F5F7F2';
      background = 'rgba(245, 247, 242, 0.1)';
      shadow = 'none';
    }

    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.border = border;
    el.style.backgroundColor = background;
    el.style.boxShadow = shadow;
    el.style.opacity = '1';
    el.style.transform = `translate3d(${point.x - size / 2}px, ${point.y - size / 2}px, 0)`;
  }, []);

  const stopActiveGestureStroke = useCallback(() => {
    if (activeStrokeToolRef.current !== null) {
      activeStrokeToolRef.current = null;
      drawingRef.current.endExternalStroke();
      postDrawGuardUntilRef.current = performance.now() + POST_DRAW_GUARD_MS;
    }
  }, []);

  const resetGestureState = useCallback(() => {
    stopActiveGestureStroke();
    classifierRef.current.reset();
    strokeSmootherRef.current.reset();
    viewportSmootherRef.current.reset();
    openPalmStartRef.current = null;
    lockedPinchPointRef.current = null;
    lastMovePointRef.current = null;
    lastMoveTimeRef.current = 0;
    pinchArmedRef.current = true;
    resetPanelScroll();
    hideCanvasCursor();
    hideGlobalCursor();
    if (lastGestureRef.current !== GESTURES.NONE) {
      lastGestureRef.current = GESTURES.NONE;
      setActiveGesture(GESTURES.NONE);
    }
    setOpenPalmProgress(0);
  }, [hideCanvasCursor, hideGlobalCursor, resetPanelScroll, stopActiveGestureStroke]);

  // Reset cleanly when camera stops
  useEffect(() => {
    if (!isCameraActive) {
      resetGestureState();
    }
  }, [isCameraActive, resetGestureState]);

  // Short cooldown when Clear modal closes so open palm doesn't immediately re-open it
  const prevModalRef = useRef(clearModalOpen);
  useEffect(() => {
    if (prevModalRef.current && !clearModalOpen) {
      clearCooldownUntilRef.current = performance.now() + CLEAR_COOLDOWN_MS;
      openPalmStartRef.current = null;
      setOpenPalmProgress(0);
    }
    prevModalRef.current = clearModalOpen;
  }, [clearModalOpen]);

  // Invoked directly inside useHandTracking's requestAnimationFrame loop
  const handleFrame = useCallback(
    ({ landmarks, now }) => {
      const api = drawingRef.current;

      if (!landmarks || landmarks.length < 21) {
        if (
          lastGestureRef.current !== GESTURES.NONE ||
          activeStrokeToolRef.current !== null
        ) {
          resetGestureState();
        }
        return GESTURES.NONE;
      }

      const { gesture, isPinching } = classifierRef.current.classify(landmarks);
      const prevGesture = lastGestureRef.current;

      // Re-arm pinch click strictly after thumb & index separate cleanly
      if (!isPinching && gesture !== GESTURES.PINCH) {
        pinchArmedRef.current = true;
        lockedPinchPointRef.current = null;
      }

      if (gesture !== prevGesture) {
        lastGestureRef.current = gesture;
        setActiveGesture(gesture);

        if (gesture !== GESTURES.OPEN_PALM && openPalmStartRef.current !== null) {
          openPalmStartRef.current = null;
          setOpenPalmProgress(0);
        }

        // Entering any non-drawing gesture commits the active stroke cleanly
        if (gesture !== GESTURES.DRAW && gesture !== GESTURES.ERASER) {
          stopActiveGestureStroke();
        } else if (
          (gesture === GESTURES.DRAW && activeStrokeToolRef.current === 'eraser') ||
          (gesture === GESTURES.ERASER && activeStrokeToolRef.current === 'draw')
        ) {
          stopActiveGestureStroke();
          strokeSmootherRef.current.reset();
        }

        // When entering MOVE or SCROLL from idle/draw, reset viewport smoother cleanly
        if (
          (gesture === GESTURES.MOVE && prevGesture !== GESTURES.PINCH) ||
          (gesture === GESTURES.SCROLL && prevGesture !== GESTURES.MOVE)
        ) {
          viewportSmootherRef.current.reset();
        }

        // Reset panel scroll tracking whenever leaving or freshly entering SCROLL
        if (gesture !== GESTURES.SCROLL || prevGesture !== GESTURES.SCROLL) {
          resetPanelScroll();
        }

        // Lock cursor at last aimed MOVE position when pinching so small swatches stay targeted
        if (gesture === GESTURES.PINCH) {
          if (
            lastMovePointRef.current &&
            now - lastMoveTimeRef.current <= MOVE_ANCHOR_LOCK_MS
          ) {
            lockedPinchPointRef.current = { ...lastMovePointRef.current };
          } else {
            lockedPinchPointRef.current = null;
          }
        }

        if (prevGesture === GESTURES.NONE) {
          strokeSmootherRef.current.reset();
        }
      }

      // --- DEDICATED THREE-FINGER TOOL PANEL SCROLL (SCROLL gesture only) ---
      if (gesture === GESTURES.SCROLL) {
        hideCanvasCursor();
        clearHoverHighlight();

        const rawViewport = mapLandmarkToViewport(
          landmarks[MIDDLE_TIP],
          window.innerWidth,
          window.innerHeight
        );
        const smoothViewport = viewportSmootherRef.current.next(rawViewport);

        updateGlobalCursorDOM(smoothViewport, 'scroll');
        applyPanelGestureScroll(smoothViewport);
        return gesture;
      }

      // Leaving SCROLL immediately stops & resets panel scroll tracking
      resetPanelScroll();

      // --- GLOBAL CURSOR & PINCH-TO-CLICK (MOVE / PINCH gestures, unchanged) ---
      if (gesture === GESTURES.MOVE || gesture === GESTURES.PINCH) {
        hideCanvasCursor();

        const rawViewport = mapLandmarkToViewport(
          landmarks[INDEX_TIP],
          window.innerWidth,
          window.innerHeight
        );
        const smoothViewport = viewportSmootherRef.current.next(rawViewport);

        const activePoint =
          gesture === GESTURES.PINCH && lockedPinchPointRef.current
            ? lockedPinchPointRef.current
            : smoothViewport;

        if (gesture === GESTURES.MOVE) {
          lastMovePointRef.current = activePoint;
          lastMoveTimeRef.current = now;
        }

        const target = findInteractiveTarget(activePoint.x, activePoint.y);
        setGestureHoverTarget(
          hoveredHighlightRef.current,
          target?.highlightElement || null
        );
        hoveredHighlightRef.current = target?.highlightElement || null;

        const cursorVisualState =
          gesture === GESTURES.PINCH
            ? 'pinch'
            : target
              ? 'hover'
              : 'move';
        updateGlobalCursorDOM(activePoint, cursorVisualState);

        // Edge-triggered single click on PINCH transition (only when armed & safe)
        if (
          gesture === GESTURES.PINCH &&
          pinchArmedRef.current &&
          activeStrokeToolRef.current === null &&
          now >= pinchCooldownUntilRef.current &&
          now >= postDrawGuardUntilRef.current
        ) {
          pinchArmedRef.current = false;
          pinchCooldownUntilRef.current = now + PINCH_CLICK_COOLDOWN_MS;
          pulseGlobalCursor();

          if (target?.element) {
            const result = triggerGestureClick(target.element);
            if (result.clicked) {
              onUiClickRef.current?.(result);
            }
          }
        }

        return gesture;
      }

      // Leaving MOVE / PINCH hides global cursor, scroll tracking & hover highlight immediately
      resetPanelScroll();
      hideGlobalCursor();

      // Pause canvas drawing & erasing while clear confirmation modal is open
      if (clearModalOpenRef.current) {
        stopActiveGestureStroke();
        hideCanvasCursor();
        return gesture;
      }

      // --- CANVAS-SPACE DRAWING, ERASING, AND OPEN-PALM CLEAR ---
      const { width, height } = api.getCanvasSize();
      if (!width || !height) return gesture;

      if (gesture === GESTURES.DRAW) {
        const mapped = mapLandmarkToCanvas(landmarks[INDEX_TIP], width, height);
        const smoothed = strokeSmootherRef.current.next(mapped);
        updateCanvasCursorDOM(smoothed, gesture);

        if (activeStrokeToolRef.current !== 'draw') {
          const started = api.beginExternalStroke(smoothed, 'auto');
          if (started) activeStrokeToolRef.current = 'draw';
        } else {
          api.moveExternalStroke(smoothed);
        }
      } else if (gesture === GESTURES.ERASER) {
        const mapped = mapLandmarkToCanvas(
          getPalmCenter(landmarks),
          width,
          height
        );
        const smoothed = strokeSmootherRef.current.next(mapped);
        updateCanvasCursorDOM(smoothed, gesture);

        if (activeStrokeToolRef.current !== 'eraser') {
          const started = api.beginExternalStroke(smoothed, 'eraser');
          if (started) activeStrokeToolRef.current = 'eraser';
        } else {
          api.moveExternalStroke(smoothed);
        }
      } else if (gesture === GESTURES.OPEN_PALM) {
        stopActiveGestureStroke();
        hideCanvasCursor();

        if (api.hasDrawing && now >= clearCooldownUntilRef.current) {
          if (openPalmStartRef.current === null) {
            openPalmStartRef.current = now;
          }
          const elapsed = now - openPalmStartRef.current;
          const progress = Math.min(1, elapsed / OPEN_PALM_HOLD_MS);

          if (now - lastProgressUpdateRef.current >= 50 || progress >= 1) {
            lastProgressUpdateRef.current = now;
            setOpenPalmProgress(progress);
          }

          if (progress >= 1) {
            openPalmStartRef.current = null;
            clearCooldownUntilRef.current = now + CLEAR_COOLDOWN_MS;
            setOpenPalmProgress(0);
            onRequestClearRef.current?.();
          }
        }
      } else {
        stopActiveGestureStroke();
        hideCanvasCursor();
      }

      return gesture;
    },
    [
      applyPanelGestureScroll,
      clearHoverHighlight,
      hideCanvasCursor,
      hideGlobalCursor,
      pulseGlobalCursor,
      resetGestureState,
      resetPanelScroll,
      stopActiveGestureStroke,
      updateCanvasCursorDOM,
      updateGlobalCursorDOM,
    ]
  );

  // Clean up cursors, hover attributes, timers, and active strokes on unmount
  useEffect(() => {
    return () => {
      if (clickPulseTimerRef.current) clearTimeout(clickPulseTimerRef.current);
      resetGestureState();
    };
  }, [resetGestureState]);

  return {
    gestureCursorRef,
    globalCursorRef,
    activeGesture,
    openPalmProgress,
    handleFrame,
    resetGestureState,
  };
}
