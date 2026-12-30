/**
 * Fixed full-viewport Neon Lime hand cursor updated strictly via DOM refs
 * inside requestAnimationFrame (zero React re-renders at 60fps).
 */
function GlobalHandCursor({ cursorRef }) {
  return (
    <div
      ref={cursorRef}
      data-gesture-cursor="true"
      data-state="idle"
      aria-hidden="true"
      className="global-hand-cursor pointer-events-none fixed top-0 left-0 z-[100] opacity-0"
      style={{ transform: 'translate3d(-100px, -100px, 0)' }}
    >
      <span className="global-hand-cursor-ring" />
      <span className="global-hand-cursor-dot" />
      <span className="global-hand-cursor-pulse" />
    </div>
  );
}

export default GlobalHandCursor;
