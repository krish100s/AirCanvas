import {
  AlertCircle,
  Camera,
  CameraOff,
  Hand,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import Button from '@/components/common/Button.jsx';
import GestureGuide from '@/components/studio/GestureGuide.jsx';
import { getGestureMeta, GESTURES } from '@/features/hand-tracking/gestureMeta.js';
import { TRACKING_STATES } from '@/features/hand-tracking/trackingStatus.js';
import { cn } from '@/utils/cn.js';

const TRACKING_BADGE_STYLES = {
  [TRACKING_STATES.CAMERA_OFF]:
    'border-border-strong bg-graphite text-metallic-silver',
  [TRACKING_STATES.INITIALIZING]:
    'border-yellow-500/40 bg-yellow-500/10 text-yellow-300',
  [TRACKING_STATES.NO_HAND]:
    'border-border-strong bg-graphite text-soft-white',
  [TRACKING_STATES.HAND_DETECTED]:
    'border-neon-lime/50 bg-neon-lime/12 text-neon-lime',
  [TRACKING_STATES.ERROR]:
    'border-red-500/40 bg-red-500/10 text-red-300',
};

function HandRoleCard({ roleTitle, roleTag, detected, gesture, accent = 'lime' }) {
  const gestureMeta = getGestureMeta(gesture);
  const isActiveGesture = gesture !== GESTURES.NONE;

  return (
    <div
      className={cn(
        'rounded-lg border px-2.5 py-2 font-mono text-[10px] transition-colors duration-150',
        detected
          ? accent === 'lime'
            ? 'border-neon-lime/45 bg-neon-lime/8'
            : 'border-soft-white/35 bg-graphite/90'
          : 'border-border-subtle bg-graphite/55'
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider',
            detected
              ? accent === 'lime'
                ? 'text-neon-lime'
                : 'text-soft-white'
              : 'text-metallic-silver'
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              detected
                ? accent === 'lime'
                  ? 'bg-neon-lime'
                  : 'bg-soft-white'
                : 'bg-metallic-silver/45'
            )}
          />
          {roleTitle}
        </span>
      </div>

      <p className="mt-1 text-[9px] uppercase tracking-wider text-metallic-silver/85">
        {roleTag}
      </p>

      <p
        className={cn(
          'mt-1.5 truncate text-[10px] font-medium',
          detected
            ? isActiveGesture
              ? accent === 'lime'
                ? 'text-neon-lime'
                : 'text-soft-white'
              : 'text-soft-white'
            : 'text-metallic-silver/70'
        )}
      >
        {detected
          ? gesture === GESTURES.PINCH
            ? 'Pinch Click'
            : gestureMeta.label
          : 'Not detected'}
      </p>
    </div>
  );
}

function WebcamPanel({
  videoRef,
  status,
  error,
  isActive,
  isRequesting,
  onStart,
  onStop,
  tracking,
  leftGesture = GESTURES.NONE,
  rightGesture = GESTURES.NONE,
}) {
  const {
    overlayCanvasRef,
    status: trackingState,
    statusMeta,
    error: trackingError,
    leftDetected,
    rightDetected,
    delegate,
    retry: retryTracking,
  } = tracking;

  const isTrackingInitializing = trackingState === TRACKING_STATES.INITIALIZING;
  const isTrackingError = trackingState === TRACKING_STATES.ERROR;
  const detectedCount = (leftDetected ? 1 : 0) + (rightDetected ? 1 : 0);

  const badgeLabel =
    trackingState === TRACKING_STATES.HAND_DETECTED
      ? `${detectedCount} Hand${detectedCount === 1 ? '' : 's'}`
      : statusMeta.label;

  return (
    <aside
      aria-label="Camera and two-hand tracking panel"
      className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-graphite/85 p-4 lg:p-5"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-metallic-silver">
          Webcam Preview
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-obsidian px-2 py-0.5 font-mono text-[10px]',
            status === 'active' && 'border-neon-lime/35 text-neon-lime',
            status === 'requesting' && 'text-yellow-300',
            status === 'error' && 'text-red-300',
            status === 'idle' && 'text-metallic-silver'
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              status === 'active' && 'bg-neon-lime',
              status === 'requesting' && 'animate-pulse bg-yellow-400',
              status === 'error' && 'bg-red-400',
              status === 'idle' && 'bg-metallic-silver/60'
            )}
          />
          {status === 'active'
            ? 'LIVE'
            : status === 'requesting'
              ? 'LOADING'
              : status === 'error'
                ? 'ERROR'
                : 'OFF'}
        </span>
      </div>

      {/* Video Viewport + Dual-Hand Landmark Overlay Canvas */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border-strong bg-obsidian">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Live webcam preview"
          className={cn(
            'h-full w-full -scale-x-100 object-cover transition-opacity duration-300',
            isActive ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* Real-time 2-Hand Landmark & Fingertip Overlay */}
        <canvas
          ref={overlayCanvasRef}
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200',
            isActive ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* Live Count Pill over Video */}
        {isActive && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/10 bg-obsidian/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider backdrop-blur-md">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                detectedCount > 0 && 'bg-neon-lime',
                isTrackingInitializing && 'animate-pulse bg-yellow-400',
                isTrackingError && 'bg-red-400',
                trackingState === TRACKING_STATES.NO_HAND && 'bg-metallic-silver'
              )}
            />
            <span
              className={cn(
                detectedCount > 0
                  ? 'text-neon-lime'
                  : isTrackingInitializing
                    ? 'text-yellow-300'
                    : isTrackingError
                      ? 'text-red-300'
                      : 'text-soft-white'
              )}
            >
              {badgeLabel}
              {delegate && detectedCount > 0 ? ` · ${delegate}` : ''}
            </span>
          </div>
        )}

        {/* Idle Overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-obsidian bg-air-grid-fine px-4 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-strong bg-graphite text-metallic-silver">
              <CameraOff className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <p className="mt-3 text-xs font-medium text-soft-white">
              Camera is turned off
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-metallic-silver">
              Start Camera to enable two-hand controls: Left for UI, Right for
              drawing.
            </p>
          </div>
        )}

        {/* Requesting Overlay */}
        {isRequesting && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-obsidian/95 px-4 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-neon-lime" strokeWidth={2} />
            <p className="mt-3 text-xs font-medium text-soft-white">
              Requesting camera access…
            </p>
            <p className="mt-1 text-[11px] text-metallic-silver">
              Approve the browser prompt to start preview.
            </p>
          </div>
        )}

        {/* Camera Error Overlay */}
        {status === 'error' && error && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center bg-obsidian px-4 text-center"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/35 bg-red-500/10 text-red-400">
              <AlertCircle className="h-5 w-5" strokeWidth={2} />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-soft-white">
              {error.title}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-metallic-silver">
              {error.message}
            </p>
          </div>
        )}

        {/* Corner frame indicators when live */}
        {isActive && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-neon-lime/70"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-neon-lime/70"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 bottom-2.5 h-3 w-3 border-r border-b border-neon-lime/70"
            />
          </>
        )}
      </div>

      {/* Start / Stop Controls */}
      <div className="flex gap-2">
        {isActive ? (
          <Button
            variant="secondary"
            size="md"
            onClick={onStop}
            className="w-full border-red-500/35 text-red-300 hover:border-red-400 hover:bg-red-500/10 hover:text-red-200"
          >
            <CameraOff className="h-4 w-4" strokeWidth={2} />
            Stop Camera
          </Button>
        ) : (
          <Button
            variant="primary"
            size="md"
            onClick={onStart}
            disabled={isRequesting}
            className="w-full"
          >
            {isRequesting ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} />
            ) : (
              <Camera className="h-4 w-4" strokeWidth={2.2} />
            )}
            {isRequesting
              ? 'Starting…'
              : status === 'error'
                ? 'Retry Camera'
                : 'Start Camera'}
          </Button>
        )}
      </div>

      {/* Dual-Hand Tracking Status Cards */}
      <div className="rounded-xl border border-border-subtle bg-obsidian/80 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-soft-white">
            <Hand
              className={cn(
                'h-3.5 w-3.5',
                detectedCount > 0 ? 'text-neon-lime' : 'text-metallic-silver'
              )}
              strokeWidth={2}
            />
            Two-Hand Control
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider',
              TRACKING_BADGE_STYLES[trackingState] ||
                TRACKING_BADGE_STYLES[TRACKING_STATES.CAMERA_OFF]
            )}
          >
            {isTrackingInitializing && (
              <Loader2 className="h-2.5 w-2.5 animate-spin" strokeWidth={2.4} />
            )}
            {badgeLabel}
          </span>
        </div>

        {/* Independent Left & Right Hand Indicators */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <HandRoleCard
            roleTitle="Left Hand"
            roleTag="UI Control"
            detected={leftDetected}
            gesture={leftGesture}
            accent="white"
          />
          <HandRoleCard
            roleTitle="Right Hand"
            roleTag="Drawing"
            detected={rightDetected}
            gesture={rightGesture}
            accent="lime"
          />
        </div>

        {isTrackingError && trackingError && (
          <p className="mt-2.5 text-[11px] leading-relaxed text-red-300">
            {trackingError.message}
          </p>
        )}

        {isTrackingError && isActive && (
          <Button
            variant="secondary"
            size="sm"
            onClick={retryTracking}
            className="mt-3 w-full"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            Retry Hand Tracking
          </Button>
        )}
      </div>

      {/* Compact Two-Hand Gesture Reference Guide */}
      <GestureGuide leftGesture={leftGesture} rightGesture={rightGesture} />

      {/* Local Privacy Notice */}
      <p className="flex items-start gap-2 font-mono text-[10px] leading-relaxed text-metallic-silver/85">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neon-lime" strokeWidth={2} />
        <span>
          100% client-side MediaPipe vision. Video never leaves your browser.
        </span>
      </p>
    </aside>
  );
}

export default WebcamPanel;
