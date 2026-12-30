import { Download, Hand, PenTool, Sparkles } from 'lucide-react';
import { GESTURES, GESTURE_META } from '@/features/hand-tracking/gestureMeta.js';

export const NAV_LINKS = [
  { label: 'Home', to: '/#home', sectionId: 'home' },
  { label: 'Features', to: '/#features', sectionId: 'features' },
  { label: 'How It Works', to: '/#how-it-works', sectionId: 'how-it-works' },
  { label: 'Gestures', to: '/#gestures', sectionId: 'gestures' },
];

export const FEATURES = [
  {
    id: 'gesture-drawing',
    icon: PenTool,
    tag: 'Brush Engine',
    title: 'Gesture-powered drawing',
    description:
      'Raise one finger to draw, switch to two fingers to glide, and translate natural hand motion into crisp vector-smooth lines.',
    meta: 'Adaptive smoothing',
  },
  {
    id: 'hand-tracking',
    icon: Hand,
    tag: 'Vision Core',
    title: 'Real-time hand tracking',
    description:
      'Low-latency 21-point landmark tracking follows every subtle arc and pivot of your index fingertip directly in the browser.',
    meta: '21 landmarks · Local',
  },
  {
    id: 'touchless-ui',
    icon: Sparkles,
    tag: 'Interaction',
    title: 'No-touch interaction',
    description:
      'Navigate the Studio with two fingers and pinch to select colours, brush sizes, and tools—no stylus, tablet, or screen smudges.',
    meta: 'Zero hardware required',
  },
  {
    id: 'export-creations',
    icon: Download,
    tag: 'Output',
    title: 'Save and export creations',
    description:
      'Download finished artwork straight from your session in crisp high-resolution PNG format, ready to share or keep locally.',
    meta: 'PNG · Local save',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Enable your camera',
    description:
      'Grant quick local camera access inside the AirCanvas Studio. Video frames stay strictly on your device—nothing is uploaded.',
    status: 'LOCAL FEED',
  },
  {
    step: '02',
    title: 'Show your hand',
    description:
      'Raise your hand into frame. AirCanvas locks onto your finger landmarks in milliseconds and calibrates to your natural workspace.',
    status: '21-PT LOCK',
  },
  {
    step: '03',
    title: 'Start creating',
    description:
      'Trace ideas directly through open space with fluid full-spectrum strokes, refine details, and export your creation in a single click.',
    status: 'LIVE STROKE',
  },
];

export const LANDING_GESTURES = [
  {
    id: GESTURES.DRAW,
    title: GESTURE_META[GESTURES.DRAW].label.toUpperCase(),
    badge: '1 Finger',
    gesture: 'Raise only the index finger.',
    description:
      'Move your index finger to draw smooth strokes on the canvas.',
  },
  {
    id: GESTURES.MOVE,
    title: GESTURE_META[GESTURES.MOVE].label.toUpperCase(),
    badge: '2 Fingers',
    gesture: 'Raise index and middle fingers.',
    description: 'Navigate the cursor across the Studio without drawing.',
  },
  {
    id: GESTURES.PINCH,
    title: 'SELECT',
    badge: 'Pinch',
    gesture: 'Bring thumb and index fingertips together (pinch).',
    description: 'Select colours, brush sizes and tools using a pinch.',
  },
  {
    id: GESTURES.SCROLL,
    title: GESTURE_META[GESTURES.SCROLL].label.toUpperCase(),
    badge: '3 Fingers',
    gesture: 'Raise index, middle and ring fingers; fold thumb & pinky.',
    description:
      'Move hand up or down inside the Tool Panel to scroll controls smoothly.',
  },
  {
    id: GESTURES.ERASER,
    title: GESTURE_META[GESTURES.ERASER].label.toUpperCase(),
    badge: 'Fist',
    gesture: 'Close your hand into a fist.',
    description: 'Activate the eraser and remove unwanted strokes.',
  },
  {
    id: GESTURES.OPEN_PALM,
    title: 'CLEAR CANVAS',
    badge: '5 Fingers',
    gesture: 'Open your palm and hold it briefly.',
    description:
      'Open the canvas-clear confirmation dialog. Clearing always requires confirmation.',
  },
];
