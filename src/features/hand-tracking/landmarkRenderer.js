import { GESTURES } from './gestureMeta.js';
import { getPalmCenter } from './gestureRecognizer.js';

// Standard MediaPipe 21-point hand skeleton topology.
export const HAND_CONNECTIONS = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index finger
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle finger
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Ring finger
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm knuckles
  [5, 9], [9, 13], [13, 17],
];

export const WRIST = 0;
export const THUMB_TIP = 4;
export const INDEX_FINGER_TIP = 8;
export const MIDDLE_FINGER_TIP = 12;
const INDEX_BONE_START = 5;
const MAJOR_LANDMARKS = new Set([0, 4, 5, 9, 13, 17]);

/**
 * Projects a normalized MediaPipe landmark onto the overlay canvas while
 * respecting CSS `object-cover` cropping AND mirroring X to match the
 * `-scale-x-100` selfie webcam preview.
 */
function projectLandmark(landmark, videoWidth, videoHeight, canvasWidth, canvasHeight) {
  if (!videoWidth || !videoHeight) {
    return {
      x: (1 - landmark.x) * canvasWidth,
      y: landmark.y * canvasHeight,
    };
  }

  const videoAspect = videoWidth / videoHeight;
  const canvasAspect = canvasWidth / canvasHeight;

  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (videoAspect > canvasAspect) {
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * videoAspect;
    offsetX = (canvasWidth - drawWidth) / 2;
  } else {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / videoAspect;
    offsetY = (canvasHeight - drawHeight) / 2;
  }

  const mirroredX = 1 - landmark.x;
  return {
    x: offsetX + mirroredX * drawWidth,
    y: offsetY + landmark.y * drawHeight,
  };
}

/**
 * Clears the overlay canvas cleanly.
 */
export function clearLandmarkOverlay(ctx) {
  if (!ctx) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

function drawSingleHand({
  ctx,
  landmarks,
  side,
  videoWidth,
  videoHeight,
  canvasWidth,
  canvasHeight,
  pulsePhase,
  gesture,
}) {
  if (!landmarks || landmarks.length < 21) return;

  const isRightHand = side === 'right'; // RIGHT = Drawing (Neon Lime)
  const accentStroke = isRightHand ? 'rgba(182, 255, 59, 0.92)' : 'rgba(245, 247, 242, 0.85)';
  const accentSolid = isRightHand ? '#B6FF3B' : '#F5F7F2';
  const baseBone = isRightHand ? 'rgba(182, 255, 59, 0.36)' : 'rgba(184, 192, 184, 0.52)';
  const majorStroke = isRightHand ? '#B6FF3B' : '#F5F7F2';

  const pts = landmarks.map((lm) =>
    projectLandmark(lm, videoWidth, videoHeight, canvasWidth, canvasHeight)
  );

  // 1. Skeleton connections
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < HAND_CONNECTIONS.length; i += 1) {
    const [from, to] = HAND_CONNECTIONS[i];
    const start = pts[from];
    const end = pts[to];
    const isIndexBone = from >= INDEX_BONE_START && to <= INDEX_FINGER_TIP;
    const isMiddleBone = from >= 9 && to <= 12;
    const isRingBone = from >= 13 && to <= 16;

    const highlight = isRightHand
      ? isIndexBone
      : gesture === GESTURES.SCROLL
        ? isIndexBone || isMiddleBone || isRingBone
        : gesture === GESTURES.MOVE
          ? isIndexBone || isMiddleBone
          : isIndexBone;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = highlight ? accentStroke : baseBone;
    ctx.lineWidth = highlight ? 2.2 : 1.35;
    ctx.stroke();
  }

  // 2. Landmark joints
  for (let i = 0; i < pts.length; i += 1) {
    if (i === INDEX_FINGER_TIP) continue;
    const p = pts[i];
    const isMajor = MAJOR_LANDMARKS.has(i);

    ctx.beginPath();
    ctx.arc(p.x, p.y, isMajor ? 3.2 : 2.1, 0, Math.PI * 2);
    ctx.fillStyle = '#090B09';
    ctx.fill();
    ctx.strokeStyle = isMajor ? majorStroke : '#B8C0B8';
    ctx.lineWidth = isMajor ? 1.4 : 1;
    ctx.stroke();
  }

  // 3. Gesture-aware fingertip / palm indicator
  const tip = pts[INDEX_FINGER_TIP];
  const thumb = pts[THUMB_TIP];
  const middle = pts[MIDDLE_FINGER_TIP];
  const ringRadius = 10 + Math.sin(pulsePhase) * 2.2;

  if (!isRightHand && gesture === GESTURES.PINCH) {
    // Left hand pinch-to-click bridge & pulse
    const midX = (tip.x + thumb.x) / 2;
    const midY = (tip.y + thumb.y) / 2;

    ctx.beginPath();
    ctx.moveTo(thumb.x, thumb.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.strokeStyle = '#B6FF3B';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY, ringRadius + 1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(182, 255, 59, 0.22)';
    ctx.fill();
    ctx.strokeStyle = '#B6FF3B';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = '#B6FF3B';
    ctx.fill();
    ctx.strokeStyle = '#090B09';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (isRightHand && gesture === GESTURES.ERASER) {
    // Right hand closed-fist eraser ring
    const center = projectLandmark(
      getPalmCenter(landmarks),
      videoWidth,
      videoHeight,
      canvasWidth,
      canvasHeight
    );

    ctx.beginPath();
    ctx.arc(center.x, center.y, ringRadius + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 247, 242, 0.14)';
    ctx.fill();
    ctx.strokeStyle = '#F5F7F2';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (!isRightHand && gesture === GESTURES.SCROLL) {
    // Left hand 3-finger scroll reticle anchored at middle fingertip
    ctx.beginPath();
    ctx.arc(middle.x, middle.y, ringRadius + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(182, 255, 59, 0.12)';
    ctx.fill();
    ctx.strokeStyle = '#B6FF3B';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(middle.x, middle.y, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#B6FF3B';
    ctx.fill();
  } else {
    const isActiveDraw = isRightHand && gesture === GESTURES.DRAW;
    const isActiveMove = !isRightHand && gesture === GESTURES.MOVE;

    ctx.beginPath();
    ctx.arc(tip.x, tip.y, ringRadius + (isActiveDraw ? 5 : 3), 0, Math.PI * 2);
    ctx.fillStyle = isRightHand
      ? 'rgba(182, 255, 59, 0.14)'
      : 'rgba(245, 247, 242, 0.1)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tip.x, tip.y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isActiveMove ? '#F5F7F2' : accentStroke;
    ctx.lineWidth = isActiveDraw ? 2 : 1.4;
    ctx.setLineDash(isActiveDraw ? [] : [4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(tip.x, tip.y, isActiveDraw ? 4.8 : 4, 0, Math.PI * 2);
    ctx.fillStyle = accentSolid;
    ctx.fill();
    ctx.strokeStyle = '#090B09';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // 4. Compact wrist badge ('R' for Right/Draw, 'L' for Left/UI)
  const wrist = pts[WRIST];
  const badgeText = isRightHand ? 'R' : 'L';
  ctx.beginPath();
  ctx.arc(wrist.x, wrist.y + 12, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = isRightHand ? '#B6FF3B' : '#090B09';
  ctx.fill();
  ctx.strokeStyle = isRightHand ? '#090B09' : '#F5F7F2';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = isRightHand ? '#090B09' : '#F5F7F2';
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, wrist.x, wrist.y + 12.5);

  ctx.restore();
}

/**
 * Renders both detected hands simultaneously onto the webcam overlay canvas
 * with distinct Neon Energy styling so Left (UI) and Right (Draw) are unmistakable.
 */
export function drawHandLandmarks({
  ctx,
  hands = [],
  videoWidth,
  videoHeight,
  canvasWidth,
  canvasHeight,
  pulsePhase = 0,
}) {
  clearLandmarkOverlay(ctx);

  if (!hands.length || !canvasWidth || !canvasHeight) {
    return;
  }

  for (let i = 0; i < hands.length; i += 1) {
    const hand = hands[i];
    if (!hand?.landmarks) continue;
    drawSingleHand({
      ctx,
      landmarks: hand.landmarks,
      side: hand.side,
      videoWidth,
      videoHeight,
      canvasWidth,
      canvasHeight,
      pulsePhase,
      gesture: hand.gesture || GESTURES.NONE,
    });
  }
}
