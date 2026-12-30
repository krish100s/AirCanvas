import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import Button from '@/components/common/Button.jsx';

function ClearConfirmModal({ open, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return undefined;
    // Focus safe Cancel option on open for keyboard accessibility
    const focusTimer = setTimeout(() => {
      document.getElementById('clear-modal-cancel')?.focus();
    }, 40);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-canvas-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onCancel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-border-strong bg-graphite p-6 shadow-2xl shadow-black/70"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/35 bg-red-500/10 text-red-400">
              <Trash2 className="h-5 w-5" strokeWidth={2} />
            </div>

            <h2
              id="clear-canvas-title"
              className="mt-4 font-display text-lg font-semibold text-soft-white"
            >
              Clear the canvas?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-metallic-silver">
              This will remove all current strokes and reset your undo history.
              Export a PNG first if you want to keep your artwork.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button
                id="clear-modal-cancel"
                variant="secondary"
                size="sm"
                onClick={onCancel}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={onConfirm}
                className="border-red-500/50 bg-red-500/15 text-red-200 hover:border-red-400 hover:bg-red-500/25"
              >
                Clear Canvas
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ClearConfirmModal;
