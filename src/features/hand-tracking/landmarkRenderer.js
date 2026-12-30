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

export const THUMB_TIP = 4;
export const INDEX_FINGER_TIP = 8;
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
    // Video is wider than box -> horizontally cropped on left & right.
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * videoAspect;
    offsetX = (canvasWidth - drawWidth) / 2;
  } else {
    // Video is taller than box -> vertically cropped on top & bottom.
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

/**
 * Renders the 21 detected hand landmarks, bone connections, and a clear
 * Neon Lime index fingertip indicator on the webcam overlay canvas.
 */
export function drawHandLandmarks({
  ctx,
  landmarks,
  videoWidth,
  videoHeight,
  canvasWidth,
  canvasHeight,
  pulsePhase = 0,
  gesture = GESTURES.NONE,
}) {
  clearLandmarkOverlay(ctx);

  if (!landmarks || landmarks.length < 21 || !canvasWidth || !canvasHeight) {
    return;
  }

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

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = isIndexBone
      ? 'rgba(182, 255, 59, 0.92)'
      : 'rgba(184, 192, 184, 0.58)';
    ctx.lineWidth = isIndexBone ? 2.4 : 1.5;
    ctx.stroke();
  }

  // 2. Landmark joints
  for (let i = 0; i < pts.length; i += 1) {
    if (i === INDEX_FINGER_TIP) continue;
    const p = pts[i];
    const isMajor = MAJOR_LANDMARKS.has(i);

    ctx.beginPath();
    ctx.arc(p.x, p.y, isMajor ? 3.5 : 2.3, 0, Math.PI * 2);
    ctx.fillStyle = '#090B09';
    ctx.fill();
    ctx.strokeStyle = isMajor ? '#F5F7F2' : '#B8C0B8';
    ctx.lineWidth = isMajor ? 1.5 : 1.1;
    ctx.stroke();
  }

  // 3. Gesture-aware visual feedback on webcam overlay
  const tip = pts[INDEX_FINGER_TIP];
  const thumb = pts[THUMB_TIP];
  const ringRadius = 11 + Math.sin(pulsePhase) * 2.5;

  if (gesture === GESTURES.PINCH) {
    // Visual pinch indicator connecting thumb & index fingertips
    const midX = (tip.x + thumb.x) / 2;
    const midY = (tip.y + thumb.y) / 2;

    ctx.beginPath();
    ctx.moveTo(thumb.x, thumb.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.strokeStyle = '#B6FF3B';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY, ringRadius + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(182, 255, 59, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#B6FF3B';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#B6FF3B';
    ctx.fill();
    ctx.strokeStyle = '#090B09';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (gesture === GESTURES.ERASER) {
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
  } else {
    const isMove = gesture === GESTURES.MOVE;
    const isDraw = gesture === GESTURES.DRAW;

    // Soft outer halo
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, ringRadius + (isDraw ? 6 : 4), 0, Math.PI * 2);
    ctx.fillStyle = isMove
      ? 'rgba(184, 192, 184, 0.12)'
      : 'rgba(182, 255, 59, 0.16)';
    ctx.fill();

    // Pulsing tracking reticle ring
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isMove
      ? 'rgba(245, 247, 242, 0.8)'
      : 'rgba(182, 255, 59, 0.92)';
    ctx.lineWidth = isDraw ? 2 : 1.5;
    ctx.setLineDash(isDraw ? [] : [4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Solid fingertip dot
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, isDraw ? 5.2 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isMove ? '#F5F7F2' : '#B6FF3B';
    ctx.fill();
    ctx.strokeStyle = isMove ? '#090B09' : '#F5F7F2';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  ctx.restore();
}
