import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const LOCAL_WASM_PATH = '/wasm';
const LOCAL_MODEL_PATH = '/models/hand_landmarker.task';

let landmarkerInstance = null;
let initPromise = null;
let activeDelegate = null;

async function createWithDelegate(vision, delegate) {
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: LOCAL_MODEL_PATH,
      delegate,
    },
    runningMode: 'VIDEO',
    numHands: 1,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
}

function mapTrackingError(error) {
  const message = error?.message || String(error || '');

  if (message.includes('404') || message.toLowerCase().includes('fetch')) {
    return {
      code: 'model-load',
      title: 'Model file failed to load',
      message:
        'Could not load the local Hand Landmarker model (/models/hand_landmarker.task) or WASM files (/wasm). Verify the files exist in public/.',
    };
  }

  return {
    code: 'init-failed',
    title: 'Hand tracking unavailable',
    message:
      message ||
      'MediaPipe Hand Landmarker failed to initialize in this browser.',
  };
}

/**
 * Returns a shared singleton HandLandmarker instance loaded strictly from local
 * assets (public/wasm and public/models/hand_landmarker.task).
 * Reuses the in-flight promise so React re-renders and StrictMode double-mounts
 * never initialize MediaPipe twice.
 */
export async function getHandLandmarker() {
  if (landmarkerInstance) {
    return landmarkerInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(LOCAL_WASM_PATH);

      try {
        landmarkerInstance = await createWithDelegate(vision, 'GPU');
        activeDelegate = 'GPU';
      } catch (gpuError) {
        // Gracefully fall back to CPU if WebGL/GPU delegate is unavailable.
        console.warn(
          '[AirCanvas] GPU delegate unavailable, falling back to CPU:',
          gpuError
        );
        landmarkerInstance = await createWithDelegate(vision, 'CPU');
        activeDelegate = 'CPU';
      }

      return landmarkerInstance;
    } catch (error) {
      // Reset promise on failure so the user can explicitly retry.
      initPromise = null;
      landmarkerInstance = null;
      activeDelegate = null;
      throw mapTrackingError(error);
    }
  })();

  return initPromise;
}

export function getActiveDelegate() {
  return activeDelegate;
}

export function disposeHandLandmarker() {
  if (landmarkerInstance) {
    try {
      landmarkerInstance.close();
    } catch {
      // Ignore cleanup errors from partially closed WASM runtimes.
    }
    landmarkerInstance = null;
  }
  initPromise = null;
  activeDelegate = null;
}
