import {
  ArrowLeft,
  Camera,
  Download,
  Hand,
  Loader2,
  Redo2,
  Trash2,
  Undo2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '@/components/common/BrandLogo.jsx';
import Button from '@/components/common/Button.jsx';
import {
  getTrackingStatusMeta,
  TRACKING_STATES,
} from '@/features/hand-tracking/trackingStatus.js';
import { cn } from '@/utils/cn.js';

const CAMERA_BADGE_MAP = {
  idle: { label: 'Camera Off', dot: 'bg-metallic-silver/60', text: 'text-metallic-silver' },
  requesting: { label: 'Starting…', dot: 'bg-yellow-400 animate-pulse', text: 'text-yellow-300' },
  active: { label: 'Camera Live', dot: 'bg-neon-lime', text: 'text-neon-lime' },
  error: { label: 'Camera Error', dot: 'bg-red-400', text: 'text-red-300' },
};

const TRACKING_PILL_STYLE = {
  [TRACKING_STATES.CAMERA_OFF]: 'text-metallic-silver',
  [TRACKING_STATES.INITIALIZING]: 'text-yellow-300',
  [TRACKING_STATES.NO_HAND]: 'text-soft-white',
  [TRACKING_STATES.HAND_DETECTED]: 'border-neon-lime/40 text-neon-lime',
  [TRACKING_STATES.ERROR]: 'border-red-500/35 text-red-300',
};

function StudioToolbar({
  cameraStatus,
  trackingStatus,
  canUndo,
  canRedo,
  hasDrawing,
  onUndo,
  onRedo,
  onClearRequest,
  onExport,
}) {
  const camBadge = CAMERA_BADGE_MAP[cameraStatus] || CAMERA_BADGE_MAP.idle;
  const trackingMeta = getTrackingStatusMeta(trackingStatus);

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-obsidian/95 backdrop-blur-md">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Brand + Studio Title + Status Pills */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/"
            aria-label="AirCanvas Home"
            className="inline-flex items-center gap-2 rounded-lg transition-transform duration-200 hover:scale-[1.02]"
          >
            <BrandLogo compact />
            <span className="hidden font-display text-base font-semibold tracking-tight text-soft-white sm:inline">
              Air<span className="text-neon-lime">Canvas</span>
            </span>
          </Link>

          <span className="hidden h-4 w-px bg-border-strong sm:inline-block" />

          <h1 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-soft-white">
            Studio
          </h1>

          {/* Live Status Indicators */}
          <div className="hidden items-center gap-2 lg:flex">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-graphite px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider',
                camBadge.text
              )}
            >
              <Camera className="h-3 w-3" strokeWidth={2} />
              <span className={cn('h-1.5 w-1.5 rounded-full', camBadge.dot)} />
              {camBadge.label}
            </span>

            <span
              title={trackingMeta.description}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-graphite px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider',
                TRACKING_PILL_STYLE[trackingStatus] ||
                  TRACKING_PILL_STYLE[TRACKING_STATES.CAMERA_OFF]
              )}
            >
              {trackingStatus === TRACKING_STATES.INITIALIZING ? (
                <Loader2 className="h-3 w-3 animate-spin" strokeWidth={2.2} />
              ) : (
                <Hand className="h-3 w-3" strokeWidth={2} />
              )}
              {trackingMeta.label}
            </span>
          </div>
        </div>

        {/* Right: History, Clear, Export, Home */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Canvas history"
            className="flex items-center gap-1 rounded-xl border border-border-subtle bg-graphite p-1"
          >
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo last stroke"
              title="Undo (Ctrl+Z)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft-white transition-colors hover:bg-obsidian hover:text-neon-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-soft-white cursor-pointer"
            >
              <Undo2 className="h-4 w-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo stroke"
              title="Redo (Ctrl+Y)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft-white transition-colors hover:bg-obsidian hover:text-neon-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-soft-white cursor-pointer"
            >
              <Redo2 className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onClearRequest}
            disabled={!hasDrawing}
            title="Clear canvas"
            className="h-10 px-3"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-400" strokeWidth={2.2} />
            <span className="hidden sm:inline">Clear</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onExport}
            disabled={!hasDrawing}
            title="Export drawing as PNG"
            className="h-10 px-3.5"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2.4} />
            <span className="hidden sm:inline">Export PNG</span>
          </Button>

          <span className="mx-0.5 hidden h-5 w-px bg-border-subtle sm:inline-block" />

          <Button
            to="/"
            variant="ghost"
            size="sm"
            className="h-10 px-2.5 sm:px-3"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span className="hidden md:inline">Home</span>
          </Button>
        </div>
      </div>

      {/* Compact Mobile Status Strip */}
      <div className="flex items-center justify-between border-t border-border-subtle/70 bg-obsidian px-4 py-1.5 font-mono text-[10px] uppercase tracking-wider lg:hidden">
        <span className={cn('inline-flex items-center gap-1.5', camBadge.text)}>
          <span className={cn('h-1.5 w-1.5 rounded-full', camBadge.dot)} />
          {camBadge.label}
        </span>
        <span
          className={cn(
            trackingStatus === TRACKING_STATES.HAND_DETECTED
              ? 'text-neon-lime'
              : trackingStatus === TRACKING_STATES.INITIALIZING
                ? 'text-yellow-300'
                : trackingStatus === TRACKING_STATES.ERROR
                  ? 'text-red-300'
                  : 'text-metallic-silver'
          )}
        >
          {trackingMeta.label}
        </span>
      </div>
    </header>
  );
}

export default StudioToolbar;
