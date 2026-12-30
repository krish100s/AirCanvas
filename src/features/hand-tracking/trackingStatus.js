// Real-time MediaPipe Hand Landmarker status definitions.
// Gesture-based drawing is intentionally deferred to the next milestone.

export const TRACKING_STATES = {
  CAMERA_OFF: 'camera_off',
  INITIALIZING: 'initializing',
  NO_HAND: 'no_hand',
  HAND_DETECTED: 'hand_detected',
  ERROR: 'error',
};

export const TRACKING_STATUS_META = {
  [TRACKING_STATES.CAMERA_OFF]: {
    label: 'Camera Off',
    shortLabel: 'Camera Off',
    tone: 'neutral',
    description:
      'Start your camera to begin real-time 21-point hand landmark detection.',
  },
  [TRACKING_STATES.INITIALIZING]: {
    label: 'Initializing',
    shortLabel: 'Initializing',
    tone: 'pending',
    description:
      'Loading local MediaPipe Hand Landmarker model and WASM runtime…',
  },
  [TRACKING_STATES.NO_HAND]: {
    label: 'No Hand Detected',
    shortLabel: 'No Hand',
    tone: 'idle',
    description:
      'Hand Landmarker is active. Hold one hand clearly in front of the camera.',
  },
  [TRACKING_STATES.HAND_DETECTED]: {
    label: 'Hand Detected',
    shortLabel: 'Hand Detected',
    tone: 'active',
    description:
      'Tracking 21 landmarks live. Raise index to draw, index + middle to move, fist to erase.',
  },
  [TRACKING_STATES.ERROR]: {
    label: 'Tracking Error',
    shortLabel: 'Error',
    tone: 'error',
    description:
      'Could not initialize MediaPipe Hand Landmarker locally. Mouse and touch drawing remain available.',
  },
};

export function getTrackingStatusMeta(state) {
  return (
    TRACKING_STATUS_META[state] || TRACKING_STATUS_META[TRACKING_STATES.CAMERA_OFF]
  );
}
