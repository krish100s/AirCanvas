import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import StudioToolbar from '@/components/studio/StudioToolbar.jsx';
import ToolPanel from '@/components/studio/ToolPanel.jsx';
import CanvasStage from '@/components/studio/CanvasStage.jsx';
import WebcamPanel from '@/components/studio/WebcamPanel.jsx';
import ClearConfirmModal from '@/components/studio/ClearConfirmModal.jsx';
import GlobalHandCursor from '@/components/studio/GlobalHandCursor.jsx';
import { useDrawingCanvas } from '@/features/canvas/useDrawingCanvas.js';
import { useGestureDrawing } from '@/features/hand-tracking/useGestureDrawing.js';
import { useHandTracking } from '@/features/hand-tracking/useHandTracking.js';
import { useWebcam } from '@/hooks/useWebcam.js';

function StudioPage() {
  const drawing = useDrawingCanvas();
  const webcam = useWebcam();
  const toolPanelRef = useRef(null);

  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const handleOpenClearPrompt = useCallback(() => {
    setClearModalOpen(true);
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  const handleGestureUiClick = useCallback(
    ({ label, isColorInput }) => {
      if (isColorInput) {
        showToast('Custom colour picker activated');
      } else if (label) {
        const lower = label.toLowerCase();
        if (lower.includes('export png') || lower === 'clear canvas') return;
        showToast(label);
      }
    },
    [showToast]
  );

  const gestureDrawing = useGestureDrawing({
    drawing,
    isCameraActive: webcam.isActive,
    clearModalOpen,
    onRequestClear: handleOpenClearPrompt,
    onUiClick: handleGestureUiClick,
    toolPanelRef,
  });

  const handTracking = useHandTracking({
    videoRef: webcam.videoRef,
    isCameraActive: webcam.isActive,
    onFrame: gestureDrawing.handleFrame,
  });

  // Auto-dismiss transient feedback toast.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const { undo, redo, setTool } = drawing;

  // Keyboard shortcuts: B (Brush), E (Eraser), Ctrl/Cmd+Z (Undo), Ctrl/Cmd+Y or Shift+Z (Redo).
  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (isEditable || clearModalOpen) return;

      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      if (mod && key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
        return;
      }

      if ((mod && key === 'y') || (mod && key === 'z' && event.shiftKey)) {
        event.preventDefault();
        redo();
        return;
      }

      if (!mod && !event.altKey) {
        if (key === 'b') setTool('brush');
        if (key === 'e') setTool('eraser');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearModalOpen, undo, redo, setTool]);

  const handleConfirmClear = () => {
    drawing.clearCanvas();
    setClearModalOpen(false);
    showToast('Canvas cleared');
  };

  const handleExport = () => {
    const ok = drawing.exportPng();
    if (ok) {
      showToast('PNG exported to your device');
    }
  };

  return (
    <div className="flex min-h-svh flex-col bg-obsidian text-soft-white">
      {/* Top Toolbar */}
      <StudioToolbar
        cameraStatus={webcam.status}
        trackingStatus={handTracking.status}
        canUndo={drawing.canUndo}
        canRedo={drawing.canRedo}
        hasDrawing={drawing.hasDrawing}
        onUndo={drawing.undo}
        onRedo={drawing.redo}
        onClearRequest={() => setClearModalOpen(true)}
        onExport={handleExport}
      />

      {/* Main Responsive Workspace Grid */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-[276px_minmax(0,1fr)_290px] lg:gap-5">
        {/* Tool Panel: Left rail on desktop, below canvas on mobile */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="order-2 flex flex-col lg:order-1"
        >
          <ToolPanel
            panelRef={toolPanelRef}
            tool={drawing.tool}
            onToolChange={drawing.setTool}
            selectedColor={drawing.color}
            onColorChange={drawing.selectColor}
            brushSize={drawing.brushSize}
            onBrushSizeChange={drawing.setBrushSize}
            background={drawing.background}
            onBackgroundChange={drawing.setBackground}
            customBgColor={drawing.customBgColor}
            onCustomBgColorChange={drawing.selectCustomBackground}
          />
        </motion.div>

        {/* Drawing Canvas Stage: Center on desktop, top priority on mobile */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 flex flex-col lg:order-2"
        >
          <CanvasStage
            containerRef={drawing.containerRef}
            canvasRef={drawing.canvasRef}
            gestureCursorRef={gestureDrawing.gestureCursorRef}
            leftGesture={gestureDrawing.leftGesture}
            rightGesture={gestureDrawing.rightGesture}
            openPalmProgress={gestureDrawing.openPalmProgress}
            tool={drawing.tool}
            color={drawing.color}
            brushSize={drawing.brushSize}
            background={drawing.background}
            customBgColor={drawing.customBgColor}
            hasDrawing={drawing.hasDrawing}
            strokeCount={drawing.strokeCount}
            pointerHandlers={drawing.pointerHandlers}
          />
        </motion.div>

        {/* Webcam Panel: Right rail on desktop, bottom on mobile */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="order-3 flex flex-col"
        >
          <WebcamPanel
            videoRef={webcam.videoRef}
            status={webcam.status}
            error={webcam.error}
            isActive={webcam.isActive}
            isRequesting={webcam.isRequesting}
            onStart={webcam.startCamera}
            onStop={webcam.stopCamera}
            tracking={handTracking}
            leftGesture={gestureDrawing.leftGesture}
            rightGesture={gestureDrawing.rightGesture}
          />
        </motion.div>
      </main>

      {/* Subtle Creator Credit */}
      <footer className="border-t border-border-subtle/50 px-4 py-3 text-center">
        <p className="group inline-flex items-center justify-center gap-1 font-mono text-[11px] tracking-wide text-metallic-silver/70 transition-colors duration-200 hover:text-metallic-silver">
          <span>Made with</span>
          <span
            aria-label="love"
            className="text-neon-lime/80 transition-transform duration-200 group-hover:scale-110 group-hover:text-neon-lime"
          >
            ♥
          </span>
          <span>by</span>
          <span className="font-medium text-neon-lime/85 transition-colors duration-200 group-hover:text-neon-lime">
            Krish Soni
          </span>
        </p>
      </footer>

      {/* Clear Confirmation Modal */}
      <ClearConfirmModal
        open={clearModalOpen}
        onCancel={() => setClearModalOpen(false)}
        onConfirm={handleConfirmClear}
      />

      {/* Full-Viewport Global Hand Cursor (MOVE / PINCH) */}
      <GlobalHandCursor cursorRef={gestureDrawing.globalCursorRef} />

      {/* Transient Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-neon-lime/45 bg-graphite px-4 py-2 font-mono text-xs text-soft-white shadow-xl shadow-black/60"
          >
            <Check className="h-3.5 w-3.5 text-neon-lime" strokeWidth={2.5} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default StudioPage;
