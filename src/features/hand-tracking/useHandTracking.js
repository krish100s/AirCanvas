import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getActiveDelegate,
  getHandLandmarker,
} from './handLandmarkerService.js';
import {
  clearLandmarkOverlay,
  drawHandLandmarks,
  INDEX_FINGER_TIP,
} from './landmarkRenderer.js';
import {
  getTrackingStatusMeta,
  TRACKING_STATES,
} from './trackingStatus.js';

/**
 * Connects MediaPipe Hand Landmarker to the existing useWebcam video element.
 * - Initializes the singleton model strictly once when the camera becomes active.
 * - Detects 1 hand (21 landmarks) in real time inside requestAnimationFrame.
 * - Renders landmarks + Neon Lime index fingertip indicator on overlayCanvasRef.
 * - Exposes raw landmarksRef for future gesture drawing without 60fps re-renders.
 */
export function useHandTracking({
  videoRef,
  isCameraActive,
  onFrame,
}) {
  const overlayCanvasRef = useRef(null);
  const landmarksRef = useRef(null);
  const onFrameRef = useRef(onFrame);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const lastTimestampRef = useRef(0);
  const lastTelemetryUpdateRef = useRef(0);
  const statusRef = useRef(TRACKING_STATES.CAMERA_OFF);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  const [status, setStatus] = useState(TRACKING_STATES.CAMERA_OFF);
  const [error, setError] = useState(null);
  const [indexTip, setIndexTip] = useState(null);
  const [landmarkCount, setLandmarkCount] = useState(0);
  const [handedness, setHandedness] = useState(null);
  const [delegate, setDelegate] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const updateStatus = useCallback((nextState) => {
    if (statusRef.current !== nextState) {
      statusRef.current = nextState;
      setStatus(nextState);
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
      landmarksRef.current = null;
      lastVideoTimeRef.current = -1;
      clearOverlay();
      setIndexTip(null);
      setLandmarkCount(0);
      setHandedness(null);
      updateStatus(nextState);
    },
    [clearOverlay, updateStatus]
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
          // Match overlay canvas backing buffer cleanly to displayed container size.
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

            // MediaPipe requires strictly monotonically increasing timestamps.
            const now = Math.max(performance.now(), lastTimestampRef.current + 1);
            lastTimestampRef.current = now;

            try {
              const result = landmarker.detectForVideo(video, now);
              const detectedLandmarks = result?.landmarks?.[0] || null;
              landmarksRef.current = detectedLandmarks;

              // Invoke gesture handler hook directly in rAF (zero extra React re-renders)
              const activeGesture =
                onFrameRef.current?.({
                  landmarks: detectedLandmarks,
                  now,
                }) || undefined;

              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                drawHandLandmarks({
                  ctx,
                  landmarks: detectedLandmarks,
                  videoWidth: video.videoWidth,
                  videoHeight: video.videoHeight,
                  canvasWidth: cssWidth,
                  canvasHeight: cssHeight,
                  pulsePhase: rafTime * 0.006,
                  gesture: activeGesture,
                });
              }

              if (detectedLandmarks && detectedLandmarks.length === 21) {
                updateStatus(TRACKING_STATES.HAND_DETECTED);

                // Throttle React state updates (~10 Hz) for smooth telemetry readout.
                if (now - lastTelemetryUpdateRef.current >= 100) {
                  lastTelemetryUpdateRef.current = now;
                  const tip = detectedLandmarks[INDEX_FINGER_TIP];
                  setIndexTip({
                    x: 1 - tip.x, // Mirrored to match selfie preview
                    y: tip.y,
                    z: tip.z,
                  });
                  setLandmarkCount(detectedLandmarks.length);

                  const rawLabel =
                    result?.handednesses?.[0]?.[0]?.categoryName || null;
                  // Swap label for mirrored selfie preview so user's right hand reads Right.
                  const mirroredLabel =
                    rawLabel === 'Left'
                      ? 'Right'
                      : rawLabel === 'Right'
                        ? 'Left'
                        : null;
                  setHandedness(mirroredLabel);
                }
              } else {
                if (statusRef.current !== TRACKING_STATES.NO_HAND) {
                  updateStatus(TRACKING_STATES.NO_HAND);
                  setIndexTip(null);
                  setLandmarkCount(0);
                  setHandedness(null);
                }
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
      landmarksRef.current = null;
    };
  }, [isCameraActive, retryCount, videoRef, clearOverlay, resetTrackingState, updateStatus]);

  return {
    overlayCanvasRef,
    landmarksRef,
    status,
    statusMeta: getTrackingStatusMeta(status),
    error,
    indexTip,
    landmarkCount,
    handedness,
    delegate,
    retry,
  };
}
