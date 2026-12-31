import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getActiveDelegate,
  getHandLandmarker,
} from './handLandmarkerService.js';
import {
  clearLandmarkOverlay,
  drawHandLandmarks,
} from './landmarkRenderer.js';
import {
  getTrackingStatusMeta,
  TRACKING_STATES,
} from './trackingStatus.js';

/**
 * Maps MediaPipe HandLandmarker handedness directly to the user's physical hands.
 * Note: MediaPipe Tasks Vision reports handedness relative to a selfie-camera
 * observer (person's own hand perspective), even on the raw un-mirrored video
 * frame passed to detectForVideo().
 *   MediaPipe 'Right' -> user's physical RIGHT hand (Canvas Drawing)
 *   MediaPipe 'Left'  -> user's physical LEFT hand  (UI Control)
 *
 * The CSS-mirrored preview (`-scale-x-100`) and landmark projection
 * (`1 - landmark.x`) are handled separately in the visual layer.
 */
function resolveHandsBySide(result) {
  const landmarksList = result?.landmarks || [];
  const handednessList = result?.handednesses || [];

  const assigned = {
    left: null, // User's physical LEFT hand (UI control)
    right: null, // User's physical RIGHT hand (Canvas drawing)
  };

  const candidates = [];

  for (let i = 0; i < landmarksList.length; i += 1) {
    const landmarks = landmarksList[i];
    if (!landmarks || landmarks.length < 21) continue;

    const classification = handednessList[i]?.[0];
    const rawCategory = classification?.categoryName;
    const score = classification?.score ?? 0;

    // Direct mapping matches the user's actual physical hands
    const side =
      rawCategory === 'Right'
        ? 'right'
        : rawCategory === 'Left'
          ? 'left'
          : null;

    candidates.push({ landmarks, side, score });
  }

  // Prefer higher-confidence assignment if both detections momentarily claim the same label
  candidates.sort((a, b) => b.score - a.score);

  const leftovers = [];
  for (let i = 0; i < candidates.length; i += 1) {
    const item = candidates[i];
    if (item.side && !assigned[item.side]) {
      assigned[item.side] = item.landmarks;
    } else {
      leftovers.push(item);
    }
  }

  // Assign any colliding/unlabeled hand to the remaining open slot so tracking stays smooth
  for (let i = 0; i < leftovers.length; i += 1) {
    if (!assigned.right) {
      assigned.right = leftovers[i].landmarks;
    } else if (!assigned.left) {
      assigned.left = leftovers[i].landmarks;
    }
  }

  return assigned;
}

/**
 * Connects MediaPipe Hand Landmarker (numHands: 2) to the existing useWebcam video.
 * - Tracks Left (UI control) and Right (Canvas drawing) hands independently.
 * - Reuses a single singleton model and single requestAnimationFrame loop.
 * - Avoids 60fps React re-renders by updating state only on presence changes.
 */
export function useHandTracking({
  videoRef,
  isCameraActive,
  onFrame,
}) {
  const overlayCanvasRef = useRef(null);
  const handsRef = useRef({ left: null, right: null });
  const onFrameRef = useRef(onFrame);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const lastTimestampRef = useRef(0);
  const statusRef = useRef(TRACKING_STATES.CAMERA_OFF);
  const presenceRef = useRef({ left: false, right: false });

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  const [status, setStatus] = useState(TRACKING_STATES.CAMERA_OFF);
  const [error, setError] = useState(null);
  const [leftDetected, setLeftDetected] = useState(false);
  const [rightDetected, setRightDetected] = useState(false);
  const [delegate, setDelegate] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const updateStatus = useCallback((nextState) => {
    if (statusRef.current !== nextState) {
      statusRef.current = nextState;
      setStatus(nextState);
    }
  }, []);

  const updatePresence = useCallback((left, right) => {
    if (presenceRef.current.left !== left) {
      presenceRef.current.left = left;
      setLeftDetected(left);
    }
    if (presenceRef.current.right !== right) {
      presenceRef.current.right = right;
      setRightDetected(right);
    }
  }, []);

  const clearOverlay = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    clearLandmarkOverlay(ctx);
  }, []);

  const resetTrackingState = useCallback(
    (nextState = TRACKING_STATES.CAMERA_OFF) => {
      handsRef.current = { left: null, right: null };
      lastVideoTimeRef.current = -1;
      clearOverlay();
      updatePresence(false, false);
      updateStatus(nextState);
    },
    [clearOverlay, updatePresence, updateStatus]
  );

  const retry = useCallback(() => {
    setError(null);
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isCameraActive) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setError(null);
      resetTrackingState(TRACKING_STATES.CAMERA_OFF);
      return undefined;
    }

    let cancelled = false;
    setError(null);
    updateStatus(TRACKING_STATES.INITIALIZING);

    const runLoop = (landmarker) => {
      const tick = (rafTime) => {
        if (cancelled) return;

        const video = videoRef.current;
        const canvas = overlayCanvasRef.current;

        if (
          video &&
          canvas &&
          video.readyState >= 2 &&
          video.videoWidth > 0 &&
          video.videoHeight > 0
        ) {
          const rect = canvas.getBoundingClientRect();
          const cssWidth = Math.max(1, Math.floor(rect.width));
          const cssHeight = Math.max(1, Math.floor(rect.height));
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetWidth = Math.round(cssWidth * dpr);
          const targetHeight = Math.round(cssHeight * dpr);

          if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
            canvas.width = targetWidth;
            canvas.height = targetHeight;
          }

          if (video.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = video.currentTime;

            const now = Math.max(performance.now(), lastTimestampRef.current + 1);
            lastTimestampRef.current = now;

            try {
              const result = landmarker.detectForVideo(video, now);
              const hands = resolveHandsBySide(result);
              handsRef.current = hands;

              // Invoke dual-hand gesture controller directly inside rAF (zero extra re-renders)
              const gestures =
                onFrameRef.current?.({
                  left: hands.left,
                  right: hands.right,
                  now,
                }) || {};

              const overlayHands = [];
              if (hands.left) {
                overlayHands.push({
                  side: 'left',
                  landmarks: hands.left,
                  gesture: gestures.left,
                });
              }
              if (hands.right) {
                overlayHands.push({
                  side: 'right',
                  landmarks: hands.right,
                  gesture: gestures.right,
                });
              }

              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                drawHandLandmarks({
                  ctx,
                  hands: overlayHands,
                  videoWidth: video.videoWidth,
                  videoHeight: video.videoHeight,
                  canvasWidth: cssWidth,
                  canvasHeight: cssHeight,
                  pulsePhase: rafTime * 0.006,
                });
              }

              const hasLeft = Boolean(hands.left);
              const hasRight = Boolean(hands.right);
              updatePresence(hasLeft, hasRight);

              if (hasLeft || hasRight) {
                updateStatus(TRACKING_STATES.HAND_DETECTED);
              } else {
                updateStatus(TRACKING_STATES.NO_HAND);
              }
            } catch (detectError) {
              console.error('[AirCanvas] Hand detection frame error:', detectError);
            }
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    getHandLandmarker()
      .then((landmarker) => {
        if (cancelled) return;
        setDelegate(getActiveDelegate());
        updateStatus(TRACKING_STATES.NO_HAND);
        runLoop(landmarker);
      })
      .catch((initError) => {
        if (cancelled) return;
        setError(initError);
        resetTrackingState(TRACKING_STATES.ERROR);
      });

    return () => {
      cancelled = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      clearOverlay();
      handsRef.current = { left: null, right: null };
    };
  }, [
    isCameraActive,
    retryCount,
    videoRef,
    clearOverlay,
    resetTrackingState,
    updatePresence,
    updateStatus,
  ]);

  return {
    overlayCanvasRef,
    handsRef,
    status,
    statusMeta: getTrackingStatusMeta(status),
    error,
    leftDetected,
    rightDetected,
    delegate,
    retry,
  };
}
