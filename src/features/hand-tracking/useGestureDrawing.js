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
const MOVE_ANCHOR_LOCK_MS = 450;

// Left-hand three-finger Tool Panel scroll tuning
const SCROLL_MOVE_THRESHOLD_PX = 2.5;
const SCROLL_SPEED_MULTIPLIER = 1.65;
const MAX_SCROLL_STEP_PX = 28;
const SCROLL_SMOOTHING = 0.45;
const SCROLL_INDICATOR_HOLD_MS = 180;

/**
 * Dual-hand independent gesture controller:
 * - RIGHT HAND (Canvas Drawing): DRAW (1 finger), ERASER (fist), OPEN_PALM (clear prompt).
 * - LEFT HAND  (UI Control):     MOVE (2 fingers), SCROLL (3 fingers in Tool Panel), PINCH (click).
 *
 * Each hand has its own classifier, smoother, and reset routine so losing one
 * hand never disrupts the other, and both hands work simultaneously.
 * All per-frame updates run via DOM refs with zero 60fps React re-renders.
 */
export function useGestureDrawing({
  drawing,
  isCameraActive,
  clearModalOpen,
  onRequestClear,
  onUiClick,
  toolPanelRef,
}) {
  const gestureCursorRef = useRef(null); // Right-hand canvas DRAW/ERASER cursor
  const globalCursorRef = useRef(null); // Left-hand full-viewport MOVE/SCROLL/PINCH cursor

  // --- RIGHT HAND (CANVAS) ISOLATED STATE ---
  const rightClassifierRef = useRef(null);
  const rightSmootherRef = useRef(null);
  if (!rightClassifierRef.current) {
    rightClassifierRef.current = createGestureClassifier();
  }
  if (!rightSmootherRef.current) {
    rightSmootherRef.current = createPointSmoother();
  }
  const rightGestureRef = useRef(GESTURES.NONE);
  const activeStrokeToolRef = useRef(null); // 'draw' | 'eraser' | null
  const openPalmStartRef = useRef(null);
  const lastProgressUpdateRef = useRef(0);
  const clearCooldownUntilRef = useRef(0);

  // --- LEFT HAND (UI CONTROL) ISOLATED STATE ---
  const leftClassifierRef = useRef(null);
  const leftSmootherRef = useRef(null);
  if (!leftClassifierRef.current) {
    leftClassifierRef.current = createGestureClassifier();
  }
  if (!leftSmootherRef.current) {
    leftSmootherRef.current = createPointSmoother();
  }
  const leftGestureRef = useRef(GESTURES.NONE);
  const pinchArmedRef = useRef(true);
  const pinchCooldownUntilRef = useRef(0);
  const hoveredHighlightRef = useRef(null);
  const lastMovePointRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const lockedPinchPointRef = useRef(null);
  const clickPulseTimerRef = useRef(null);
  const prevPanelYRef = useRef(null);
  const scrollVelocityRef = useRef(0);
  const panelScrollTimerRef = useRef(null);

  // Synced external refs so handleFrame stays completely stable
  const drawingRef = useRef(drawing);
  const clearModalOpenRef = useRef(clearModalOpen);
  const onRequestClearRef = useRef(onRequestClear);
  const onUiClickRef = useRef(onUiClick);
  const toolPanelRefHolder = useRef(toolPanelRef);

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

  useEffect(() => {
    toolPanelRefHolder.current = toolPanelRef;
  }, [toolPanelRef]);

  // Separate React states (updated only when a hand's committed gesture changes)
  const [leftGesture, setLeftGesture] = useState(GESTURES.NONE);
  const [rightGesture, setRightGesture] = useState(GESTURES.NONE);
  const [openPalmProgress, setOpenPalmProgress] = useState(0);

  // ================= LEFT HAND HELPERS =================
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
    if (panel) panel.removeAttribute('data-gesture-scrolling');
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

      // Hand UP (smaller Y) -> positive delta -> scrollTop increases (reveals lower controls)
      // Hand DOWN (larger Y) -> negative delta -> scrollTop decreases (reveals upper controls)
      const rawDeltaY = prevPanelYRef.current - point.y;
      prevPanelYRef.current = point.y;

      if (Math.abs(rawDeltaY) < SCROLL_MOVE_THRESHOLD_PX) {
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
        if (panelScrollTimerRef.current) clearTimeout(panelScrollTimerRef.current);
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

  const hideGlobalCursor = useCallback(() => {
    const el = globalCursorRef.current;
    if (el) {
      el.style.opacity = '0';
      el.dataset.state = 'idle';
    }
    clearHoverHighlight();
  }, [clearHoverHighlight]);

  const updateGlobalCursorDOM = useCallback((point, state) => {
    const el = globalCursorRef.current;
    if (!el || !point) return;
    el.style.opacity = '1';
    el.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
    el.dataset.state = state;
  }, []);

  const pulseGlobalCursor = useCallback(() => {
    const el = globalCursorRef.current;
    if (!el) return;
    el.dataset.clickPulse = 'false';
    void el.offsetWidth;
    el.dataset.clickPulse = 'true';
    if (clickPulseTimerRef.current) clearTimeout(clickPulseTimerRef.current);
    clickPulseTimerRef.current = setTimeout(() => {
      if (globalCursorRef.current) {
        globalCursorRef.current.dataset.clickPulse = 'false';
      }
    }, 450);
  }, []);

  const resetLeftHand = useCallback(() => {
    leftClassifierRef.current.reset();
    leftSmootherRef.current.reset();
    lockedPinchPointRef.current = null;
    lastMovePointRef.current = null;
    lastMoveTimeRef.current = 0;
    pinchArmedRef.current = true;
    resetPanelScroll();
    hideGlobalCursor();
    if (leftGestureRef.current !== GESTURES.NONE) {
      leftGestureRef.current = GESTURES.NONE;
      setLeftGesture(GESTURES.NONE);
    }
  }, [hideGlobalCursor, resetPanelScroll]);

  // ================= RIGHT HAND HELPERS =================
  const hideCanvasCursor = useCallback(() => {
    const el = gestureCursorRef.current;
    if (el) el.style.opacity = '0';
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
    }
  }, []);

  const resetRightHand = useCallback(() => {
    stopActiveGestureStroke();
    rightClassifierRef.current.reset();
    rightSmootherRef.current.reset();
    openPalmStartRef.current = null;
    hideCanvasCursor();
    if (rightGestureRef.current !== GESTURES.NONE) {
      rightGestureRef.current = GESTURES.NONE;
      setRightGesture(GESTURES.NONE);
    }
    setOpenPalmProgress(0);
  }, [hideCanvasCursor, stopActiveGestureStroke]);

  const resetAllHands = useCallback(() => {
    resetLeftHand();
    resetRightHand();
  }, [resetLeftHand, resetRightHand]);

  // Reset both hands when camera turns off
  useEffect(() => {
    if (!isCameraActive) {
      resetAllHands();
    }
  }, [isCameraActive, resetAllHands]);

  // Cooldown when Clear modal closes so an open right palm doesn't re-open it immediately
  const prevModalRef = useRef(clearModalOpen);
  useEffect(() => {
    if (prevModalRef.current && !clearModalOpen) {
      clearCooldownUntilRef.current = performance.now() + CLEAR_COOLDOWN_MS;
      openPalmStartRef.current = null;
      setOpenPalmProgress(0);
    }
    prevModalRef.current = clearModalOpen;
  }, [clearModalOpen]);

  // ================= LEFT HAND PROCESSOR (UI CONTROL ONLY) =================
  const processLeftHand = useCallback(
    (landmarks, now) => {
      if (!landmarks || landmarks.length < 21) {
        if (leftGestureRef.current !== GESTURES.NONE) {
          resetLeftHand();
        }
        return GESTURES.NONE;
      }

      const { gesture: rawClassified, isPinching } =
        leftClassifierRef.current.classify(landmarks);

      // Left hand exclusively owns UI gestures: MOVE, SCROLL, PINCH
      const allowedGesture =
        rawClassified === GESTURES.MOVE ||
        rawClassified === GESTURES.SCROLL ||
        rawClassified === GESTURES.PINCH
          ? rawClassified
          : GESTURES.NONE;

      const prevGesture = leftGestureRef.current;

      // Re-arm pinch click strictly after thumb & index separate cleanly
      if (!isPinching && allowedGesture !== GESTURES.PINCH) {
        pinchArmedRef.current = true;
        lockedPinchPointRef.current = null;
      }

      if (allowedGesture !== prevGesture) {
        leftGestureRef.current = allowedGesture;
        setLeftGesture(allowedGesture);

        if (
          (allowedGesture === GESTURES.MOVE && prevGesture !== GESTURES.PINCH) ||
          (allowedGesture === GESTURES.SCROLL && prevGesture !== GESTURES.MOVE)
        ) {
          leftSmootherRef.current.reset();
        }

        if (allowedGesture !== GESTURES.SCROLL || prevGesture !== GESTURES.SCROLL) {
          resetPanelScroll();
        }

        // Lock cursor at last aimed MOVE position when pinching so small swatches stay targeted
        if (allowedGesture === GESTURES.PINCH) {
          if (
            lastMovePointRef.current &&
            now - lastMoveTimeRef.current <= MOVE_ANCHOR_LOCK_MS
          ) {
            lockedPinchPointRef.current = { ...lastMovePointRef.current };
          } else {
            lockedPinchPointRef.current = null;
          }
        }
      }

      if (allowedGesture === GESTURES.SCROLL) {
        clearHoverHighlight();
        const rawViewport = mapLandmarkToViewport(
          landmarks[MIDDLE_TIP],
          window.innerWidth,
          window.innerHeight
        );
        const smoothViewport = leftSmootherRef.current.next(rawViewport);
        updateGlobalCursorDOM(smoothViewport, 'scroll');
        applyPanelGestureScroll(smoothViewport);
        return allowedGesture;
      }

      resetPanelScroll();

      if (allowedGesture === GESTURES.MOVE || allowedGesture === GESTURES.PINCH) {
        const rawViewport = mapLandmarkToViewport(
          landmarks[INDEX_TIP],
          window.innerWidth,
          window.innerHeight
        );
        const smoothViewport = leftSmootherRef.current.next(rawViewport);

        const activePoint =
          allowedGesture === GESTURES.PINCH && lockedPinchPointRef.current
            ? lockedPinchPointRef.current
            : smoothViewport;

        if (allowedGesture === GESTURES.MOVE) {
          lastMovePointRef.current = activePoint;
          lastMoveTimeRef.current = now;
        }

        const target = findInteractiveTarget(activePoint.x, activePoint.y);
        setGestureHoverTarget(
          hoveredHighlightRef.current,
          target?.highlightElement || null
        );
        hoveredHighlightRef.current = target?.highlightElement || null;

        const cursorState =
          allowedGesture === GESTURES.PINCH
            ? 'pinch'
            : target
              ? 'hover'
              : 'move';
        updateGlobalCursorDOM(activePoint, cursorState);

        // Edge-triggered single click per pinch (never affects right-hand drawing)
        if (
          allowedGesture === GESTURES.PINCH &&
          pinchArmedRef.current &&
          now >= pinchCooldownUntilRef.current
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

        return allowedGesture;
      }

      hideGlobalCursor();
      return GESTURES.NONE;
    },
    [
      applyPanelGestureScroll,
      clearHoverHighlight,
      hideGlobalCursor,
      pulseGlobalCursor,
      resetLeftHand,
      resetPanelScroll,
      updateGlobalCursorDOM,
    ]
  );

  // ================= RIGHT HAND PROCESSOR (CANVAS DRAWING ONLY) =================
  const processRightHand = useCallback(
    (landmarks, now) => {
      const api = drawingRef.current;

      if (!landmarks || landmarks.length < 21) {
        if (
          rightGestureRef.current !== GESTURES.NONE ||
          activeStrokeToolRef.current !== null
        ) {
          resetRightHand();
        }
        return GESTURES.NONE;
      }

      const { gesture: rawClassified } =
        rightClassifierRef.current.classify(landmarks);

      // Right hand exclusively owns canvas gestures: DRAW, ERASER, OPEN_PALM
      const allowedGesture =
        rawClassified === GESTURES.DRAW ||
        rawClassified === GESTURES.ERASER ||
        rawClassified === GESTURES.OPEN_PALM
          ? rawClassified
          : GESTURES.NONE;

      const prevGesture = rightGestureRef.current;

      if (allowedGesture !== prevGesture) {
        rightGestureRef.current = allowedGesture;
        setRightGesture(allowedGesture);

        if (
          allowedGesture !== GESTURES.OPEN_PALM &&
          openPalmStartRef.current !== null
        ) {
          openPalmStartRef.current = null;
          setOpenPalmProgress(0);
        }

        if (
          allowedGesture !== GESTURES.DRAW &&
          allowedGesture !== GESTURES.ERASER
        ) {
          stopActiveGestureStroke();
        } else if (
          (allowedGesture === GESTURES.DRAW &&
            activeStrokeToolRef.current === 'eraser') ||
          (allowedGesture === GESTURES.ERASER &&
            activeStrokeToolRef.current === 'draw')
        ) {
          stopActiveGestureStroke();
          rightSmootherRef.current.reset();
        }

        if (prevGesture === GESTURES.NONE) {
          rightSmootherRef.current.reset();
        }
      }

      // Pause canvas drawing & erasing while clear confirmation modal is open
      if (clearModalOpenRef.current) {
        stopActiveGestureStroke();
        hideCanvasCursor();
        return allowedGesture;
      }

      const { width, height } = api.getCanvasSize();
      if (!width || !height) return allowedGesture;

      if (allowedGesture === GESTURES.DRAW) {
        const mapped = mapLandmarkToCanvas(landmarks[INDEX_TIP], width, height);
        const smoothed = rightSmootherRef.current.next(mapped);
        updateCanvasCursorDOM(smoothed, allowedGesture);

        if (activeStrokeToolRef.current !== 'draw') {
          const started = api.beginExternalStroke(smoothed, 'auto');
          if (started) activeStrokeToolRef.current = 'draw';
        } else {
          api.moveExternalStroke(smoothed);
        }
      } else if (allowedGesture === GESTURES.ERASER) {
        const mapped = mapLandmarkToCanvas(
          getPalmCenter(landmarks),
          width,
          height
        );
        const smoothed = rightSmootherRef.current.next(mapped);
        updateCanvasCursorDOM(smoothed, allowedGesture);

        if (activeStrokeToolRef.current !== 'eraser') {
          const started = api.beginExternalStroke(smoothed, 'eraser');
          if (started) activeStrokeToolRef.current = 'eraser';
        } else {
          api.moveExternalStroke(smoothed);
        }
      } else if (allowedGesture === GESTURES.OPEN_PALM) {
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

      return allowedGesture;
    },
    [hideCanvasCursor, resetRightHand, stopActiveGestureStroke, updateCanvasCursorDOM]
  );

  // Invoked directly inside useHandTracking's single requestAnimationFrame loop
  const handleFrame = useCallback(
    ({ left, right, now }) => {
      // Process both hands completely independently in the same frame
      const resolvedLeft = processLeftHand(left, now);
      const resolvedRight = processRightHand(right, now);
      return { left: resolvedLeft, right: resolvedRight };
    },
    [processLeftHand, processRightHand]
  );

  useEffect(() => {
    return () => {
      if (clickPulseTimerRef.current) clearTimeout(clickPulseTimerRef.current);
      resetAllHands();
    };
  }, [resetAllHands]);

  return {
    gestureCursorRef,
    globalCursorRef,
    leftGesture,
    rightGesture,
    openPalmProgress,
    handleFrame,
    resetAllHands,
  };
}
