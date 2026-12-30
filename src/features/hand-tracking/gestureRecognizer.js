import { GESTURES } from './gestureMeta.js';

// Landmark indices from MediaPipe Hand Landmarker (21 points)
const WRIST = 0;
const THUMB_IP = 3;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const INDEX_PIP = 6;
const INDEX_TIP = 8;
const MIDDLE_MCP = 9;
const MIDDLE_PIP = 10;
const MIDDLE_TIP = 12;
const RING_MCP = 13;
const RING_PIP = 14;
const RING_TIP = 16;
const PINKY_MCP = 17;
const PINKY_PIP = 18;
const PINKY_TIP = 20;

// Scale-invariant pinch hysteresis thresholds (relative to palm size)
const PINCH_ENTER_RATIO = 0.34;
const PINCH_EXIT_RATIO = 0.48;

// Consecutive frames required before switching committed gesture (debouncing)
const CONFIRM_FRAMES = {
  [GESTURES.SCROLL]: 3,
  [GESTURES.DRAW]: 3,
  [GESTURES.MOVE]: 3,
  [GESTURES.PINCH]: 2,
  [GESTURES.ERASER]: 4,
  [GESTURES.OPEN_PALM]: 5,
  [GESTURES.NONE]: 4,
};

// Ergonomic padding margins so users can comfortably reach screen/canvas edges
const WORKSPACE_PAD = 0.08;
const VIEWPORT_PAD_X = 0.07;
const VIEWPORT_PAD_Y = 0.06;

/**
 * Maps a normalized webcam landmark point (mirrored X to match selfie preview)
 * into full browser viewport coordinates so the MOVE/PINCH hand cursor can
 * reach every toolbar, tool panel, colour swatch, canvas, and webcam control.
 */
export function mapLandmarkToViewport(point, viewportWidth, viewportHeight) {
  const mirroredX = 1 - point.x;
  const spanX = 1 - VIEWPORT_PAD_X * 2;
  const spanY = 1 - VIEWPORT_PAD_Y * 2;
  const normX = Math.min(1, Math.max(0, (mirroredX - VIEWPORT_PAD_X) / spanX));
  const normY = Math.min(1, Math.max(0, (point.y - VIEWPORT_PAD_Y) / spanY));

  return {
    x: normX * viewportWidth,
    y: normY * viewportHeight,
  };
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Determines whether a non-thumb finger is extended using wrist-relative
 * distances so detection stays accurate across slight hand tilts.
 */
function isFingerExtended(landmarks, mcpIdx, pipIdx, tipIdx) {
  const wrist = landmarks[WRIST];
  const tipDist = dist2D(wrist, landmarks[tipIdx]);
  const pipDist = dist2D(wrist, landmarks[pipIdx]);
  const mcpDist = dist2D(wrist, landmarks[mcpIdx]);
  return tipDist > pipDist * 1.1 && tipDist > mcpDist * 1.24;
}

function isFingerCurled(landmarks, pipIdx, tipIdx) {
  const wrist = landmarks[WRIST];
  const tipDist = dist2D(wrist, landmarks[tipIdx]);
  const pipDist = dist2D(wrist, landmarks[pipIdx]);
  return tipDist < pipDist * 1.05;
}

function isThumbExtended(landmarks) {
  const anchor = landmarks[PINKY_MCP];
  const tipDist = dist2D(anchor, landmarks[THUMB_TIP]);
  const ipDist = dist2D(anchor, landmarks[THUMB_IP]);
  return tipDist > ipDist * 1.1;
}

/**
 * Returns the palm center point (used as a steady cursor anchor when fist-erasing).
 */
export function getPalmCenter(landmarks) {
  const indices = [WRIST, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP];
  let x = 0;
  let y = 0;
  for (let i = 0; i < indices.length; i += 1) {
    x += landmarks[indices[i]].x;
    y += landmarks[indices[i]].y;
  }
  return { x: x / indices.length, y: y / indices.length };
}

/**
 * Stateful gesture classifier with pinch hysteresis and frame-count debouncing.
 * Prevents jittery rapid mode switching without adding React state overhead.
 */
export function createGestureClassifier() {
  let isPinching = false;
  let committedGesture = GESTURES.NONE;
  let candidateGesture = GESTURES.NONE;
  let candidateFrames = 0;

  function reset() {
    isPinching = false;
    committedGesture = GESTURES.NONE;
    candidateGesture = GESTURES.NONE;
    candidateFrames = 0;
  }

  function classify(landmarks) {
    if (!landmarks || landmarks.length < 21) {
      reset();
      return {
        gesture: GESTURES.NONE,
        rawGesture: GESTURES.NONE,
        pinchRatio: 1,
        isPinching: false,
      };
    }

    const palmSize = Math.max(dist2D(landmarks[WRIST], landmarks[MIDDLE_MCP]), 0.05);
    const pinchDistance = dist2D(landmarks[THUMB_TIP], landmarks[INDEX_TIP]);
    const pinchRatio = pinchDistance / palmSize;

    const indexExt = isFingerExtended(landmarks, INDEX_MCP, INDEX_PIP, INDEX_TIP);
    const middleExt = isFingerExtended(landmarks, MIDDLE_MCP, MIDDLE_PIP, MIDDLE_TIP);
    const ringExt = isFingerExtended(landmarks, RING_MCP, RING_PIP, RING_TIP);
    const pinkyExt = isFingerExtended(landmarks, PINKY_MCP, PINKY_PIP, PINKY_TIP);
    const thumbExt = isThumbExtended(landmarks);

    const indexCurled = isFingerCurled(landmarks, INDEX_PIP, INDEX_TIP);
    const middleCurled = isFingerCurled(landmarks, MIDDLE_PIP, MIDDLE_TIP);
    const ringCurled = isFingerCurled(landmarks, RING_PIP, RING_TIP);
    const pinkyCurled = isFingerCurled(landmarks, PINKY_PIP, PINKY_TIP);

    const isFist = indexCurled && middleCurled && ringCurled && pinkyCurled;

    // Dedicated three-finger SCROLL pose: Index + Middle + Ring raised; Thumb + Pinky folded.
    // Given highest priority so it never conflicts with MOVE, PINCH, or OPEN_PALM.
    const isThreeFingerScroll =
      indexExt && middleExt && ringExt && !pinkyExt && !thumbExt;

    if (isThreeFingerScroll) {
      isPinching = false;
    } else if (isPinching) {
      // Hysteresis for thumb-index pinch so it never buzzes near threshold
      if (pinchRatio > PINCH_EXIT_RATIO) {
        isPinching = false;
      }
    } else if (pinchRatio < PINCH_ENTER_RATIO && !isFist) {
      isPinching = true;
    }

    let rawGesture = GESTURES.NONE;

    if (isThreeFingerScroll) {
      rawGesture = GESTURES.SCROLL;
    } else if (isPinching && !isFist) {
      rawGesture = GESTURES.PINCH;
    } else if (isFist) {
      rawGesture = GESTURES.ERASER;
    } else if (indexExt && middleExt && ringExt && pinkyExt && thumbExt) {
      rawGesture = GESTURES.OPEN_PALM;
    } else if (indexExt && middleExt && !ringExt && !pinkyExt) {
      rawGesture = GESTURES.MOVE;
    } else if (indexExt && !middleExt && !ringExt && !pinkyExt) {
      rawGesture = GESTURES.DRAW;
    } else {
      rawGesture = GESTURES.NONE;
    }

    // Temporal debouncing
    if (rawGesture === committedGesture) {
      candidateGesture = rawGesture;
      candidateFrames = 0;
    } else if (rawGesture === candidateGesture) {
      candidateFrames += 1;
      const needed = CONFIRM_FRAMES[rawGesture] ?? 3;
      if (candidateFrames >= needed) {
        committedGesture = rawGesture;
        candidateFrames = 0;
      }
    } else {
      candidateGesture = rawGesture;
      candidateFrames = 1;
    }

    return {
      gesture: committedGesture,
      rawGesture,
      pinchRatio,
      isPinching: committedGesture === GESTURES.PINCH || isPinching,
    };
  }

  return { classify, reset };
}

/**
 * Adaptive Exponential Moving Average (EMA) smoother.
 * Applies stronger smoothing during tiny hand tremor and faster response
 * during deliberate broad strokes.
 */
export function createPointSmoother() {
  let smoothed = null;

  function reset() {
    smoothed = null;
  }

  function next(point) {
    if (!point) return null;
    if (!smoothed) {
      smoothed = { x: point.x, y: point.y };
      return { ...smoothed };
    }

    const delta = Math.hypot(point.x - smoothed.x, point.y - smoothed.y);
    // In canvas CSS px: tiny tremor (<5px) -> smooth (0.20–0.25); fast sweep (45px+) -> responsive (0.65)
    const alpha = Math.min(0.65, Math.max(0.2, 0.2 + (delta / 45) * 0.45));

    smoothed = {
      x: smoothed.x + (point.x - smoothed.x) * alpha,
      y: smoothed.y + (point.y - smoothed.y) * alpha,
    };
    return { ...smoothed };
  }

  return { next, reset };
}

/**
 * Maps a normalized webcam landmark point (mirrored X to match selfie preview)
 * into canvas CSS pixel coordinates with a comfortable edge padding margin.
 */
export function mapLandmarkToCanvas(point, canvasWidth, canvasHeight) {
  const mirroredX = 1 - point.x;
  const span = 1 - WORKSPACE_PAD * 2;
  const normX = Math.min(1, Math.max(0, (mirroredX - WORKSPACE_PAD) / span));
  const normY = Math.min(1, Math.max(0, (point.y - WORKSPACE_PAD) / span));

  return {
    x: normX * canvasWidth,
    y: normY * canvasHeight,
  };
}
