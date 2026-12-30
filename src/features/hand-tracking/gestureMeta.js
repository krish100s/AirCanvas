// Gesture type identifiers & UI metadata for AirCanvas gesture drawing.

export const GESTURES = {
  NONE: 'none',
  DRAW: 'draw',
  MOVE: 'move',
  PINCH: 'pinch',
  SCROLL: 'scroll',
  ERASER: 'eraser',
  OPEN_PALM: 'open_palm',
};

export const GESTURE_META = {
  [GESTURES.NONE]: {
    id: GESTURES.NONE,
    label: 'Idle',
    hint: 'Show a gesture to begin',
    tone: 'neutral',
  },
  [GESTURES.DRAW]: {
    id: GESTURES.DRAW,
    label: 'Draw',
    hint: 'Only index finger raised',
    tone: 'accent',
  },
  [GESTURES.MOVE]: {
    id: GESTURES.MOVE,
    label: 'Move',
    hint: 'Index & middle fingers raised',
    tone: 'info',
  },
  [GESTURES.PINCH]: {
    id: GESTURES.PINCH,
    label: 'Pinch Click',
    hint: 'Pinch over any control to click',
    tone: 'accent',
  },
  [GESTURES.SCROLL]: {
    id: GESTURES.SCROLL,
    label: 'Scroll',
    hint: 'Three fingers scroll the Tool Panel',
    tone: 'accent',
  },
  [GESTURES.ERASER]: {
    id: GESTURES.ERASER,
    label: 'Eraser',
    hint: 'Closed fist to erase strokes',
    tone: 'eraser',
  },
  [GESTURES.OPEN_PALM]: {
    id: GESTURES.OPEN_PALM,
    label: 'Open Palm',
    hint: 'Hold briefly for clear prompt',
    tone: 'warning',
  },
};

export const GESTURE_GUIDE_ITEMS = [
  {
    id: GESTURES.DRAW,
    title: 'Draw',
    description: 'Raise only your index finger',
  },
  {
    id: GESTURES.MOVE,
    title: 'Cursor / Move',
    description: 'Two fingers move across Studio UI',
  },
  {
    id: GESTURES.PINCH,
    title: 'Pinch to Click',
    description: 'Select colours, sizes & buttons',
  },
  {
    id: GESTURES.SCROLL,
    title: 'Scroll Panel',
    description: 'Three fingers scroll Tool Panel',
  },
  {
    id: GESTURES.ERASER,
    title: 'Eraser',
    description: 'Close hand into a fist',
  },
  {
    id: GESTURES.OPEN_PALM,
    title: 'Clear Prompt',
    description: 'Hold open palm (confirms first)',
  },
];

export function getGestureMeta(gesture) {
  return GESTURE_META[gesture] || GESTURE_META[GESTURES.NONE];
}
