import { GESTURES } from '@/features/hand-tracking/gestureMeta.js';

function PalmBase({ className = '' }) {
  return (
    <path
      d="M78 118 C74 104 74 88 80 80 C84 74 114 74 118 82 C122 92 121 108 116 118 C111 128 84 128 78 118 Z"
      fill="#171C17"
      stroke="#323C32"
      strokeWidth="1.6"
      className={className}
    />
  );
}

function GestureIllustration({ gestureId }) {
  if (gestureId === GESTURES.DRAW) {
    return (
      <svg viewBox="0 0 200 144" fill="none" className="h-full w-full" aria-hidden="true">
        {/* Flowing stroke drawn from index fingertip on hover */}
        <path
          pathLength="1000"
          d="M90 30 C118 14 140 44 166 26"
          stroke="#B6FF3B"
          strokeWidth="2.8"
          strokeLinecap="round"
          className="gesture-draw-stroke"
        />
        <PalmBase />
        {/* Curled middle, ring, pinky fingers */}
        <rect x="97" y="70" width="9" height="17" rx="4.5" fill="#1E241E" stroke="#B8C0B8" strokeOpacity="0.55" strokeWidth="1.3" />
        <rect x="107" y="73" width="8.5" height="16" rx="4.25" fill="#1E241E" stroke="#B8C0B8" strokeOpacity="0.5" strokeWidth="1.3" />
        <rect x="115.5" y="78" width="7.5" height="14" rx="3.75" fill="#1E241E" stroke="#B8C0B8" strokeOpacity="0.45" strokeWidth="1.3" />
        {/* Curled thumb across lower palm */}
        <path
          d="M78 101 C68 96 68 85 78 86 L92 90 C96 91 96 99 90 100 Z"
          fill="#1E241E"
          stroke="#B8C0B8"
          strokeOpacity="0.55"
          strokeWidth="1.3"
        />
        {/* Raised Index Finger (active on card hover) */}
        <g className="gesture-svg-part gesture-draw-finger">
          <rect
            x="84"
            y="29"
            width="11"
            height="54"
            rx="5.5"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.8"
          />
          <circle cx="89.5" cy="34" r="3.4" fill="#B6FF3B" />
          <circle
            cx="89.5"
            cy="34"
            r="9.5"
            stroke="#B6FF3B"
            strokeWidth="1.2"
            opacity="0.4"
            className="gesture-svg-part gesture-draw-ring"
            style={{ transformOrigin: '89.5px 34px' }}
          />
        </g>
        {/* Minimal skeleton line */}
        <line x1="89.5" y1="36" x2="89.5" y2="92" stroke="#B6FF3B" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
      </svg>
    );
  }

  if (gestureId === GESTURES.MOVE) {
    return (
      <svg viewBox="0 0 200 144" fill="none" className="h-full w-full" aria-hidden="true">
        {/* Floating hover cursor ring (drifts gently on card hover) */}
        <g className="gesture-svg-part gesture-move-cursor">
          <circle cx="148" cy="40" r="10" stroke="#B6FF3B" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="148" cy="40" r="2.8" fill="#B6FF3B" />
        </g>
        <PalmBase />
        {/* Curled ring & pinky */}
        <rect x="108" y="75" width="8.5" height="16" rx="4.25" fill="#1E241E" stroke="#B8C0B8" strokeOpacity="0.5" strokeWidth="1.3" />
        <rect x="116" y="80" width="7.5" height="14" rx="3.75" fill="#1E241E" stroke="#B8C0B8" strokeOpacity="0.45" strokeWidth="1.3" />
        {/* Curled thumb */}
        <path
          d="M78 102 C68 96 68 86 78 87 L92 91 C96 92 95 100 89 101 Z"
          fill="#1E241E"
          stroke="#B8C0B8"
          strokeOpacity="0.55"
          strokeWidth="1.3"
        />
        {/* Raised Index + Middle fingers in clean V */}
        <g
          className="gesture-svg-part gesture-move-fingers"
          style={{ transformOrigin: '95px 86px' }}
        >
          <rect
            x="83"
            y="30"
            width="10.5"
            height="53"
            rx="5.25"
            transform="rotate(-9 88 83)"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.8"
          />
          <rect
            x="98"
            y="26"
            width="10.5"
            height="56"
            rx="5.25"
            transform="rotate(9 103 82)"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.8"
          />
          <circle cx="80" cy="34" r="3" fill="#B6FF3B" />
          <circle cx="111" cy="31" r="3" fill="#B6FF3B" />
        </g>
      </svg>
    );
  }

  if (gestureId === GESTURES.PINCH) {
    return (
      <svg viewBox="0 0 200 144" fill="none" className="h-full w-full" aria-hidden="true">
        {/* Background upright fingers (middle, ring, pinky) */}
        <rect x="106" y="34" width="9.5" height="46" rx="4.75" fill="#171C17" stroke="#B8C0B8" strokeOpacity="0.45" strokeWidth="1.3" />
        <rect x="117" y="42" width="9" height="42" rx="4.5" fill="#171C17" stroke="#B8C0B8" strokeOpacity="0.4" strokeWidth="1.3" />
        <rect x="126.5" y="54" width="8" height="34" rx="4" fill="#171C17" stroke="#B8C0B8" strokeOpacity="0.35" strokeWidth="1.3" />

        {/* Palm */}
        <path
          d="M90 116 C86 102 88 84 96 76 C104 68 124 72 128 84 C132 96 128 112 118 118 C108 124 95 123 90 116 Z"
          fill="#171C17"
          stroke="#323C32"
          strokeWidth="1.6"
        />

        {/* Curved Index finger (gently closes/opens on hover) */}
        <g className="gesture-svg-part gesture-pinch-index">
          <path
            d="M97 78 C95 56 80 42 66 56"
            stroke="#B6FF3B"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M97 78 C95 56 80 42 66 56"
            stroke="#1E241E"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </g>

        {/* Thumb (gently closes/opens on hover) */}
        <g className="gesture-svg-part gesture-pinch-thumb">
          <path
            d="M92 98 C76 90 66 78 66 64"
            stroke="#B6FF3B"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M92 98 C76 90 66 78 66 64"
            stroke="#1E241E"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </g>

        {/* Pinch contact click pulse (active on card hover) */}
        <circle
          cx="66"
          cy="60"
          r="11"
          stroke="#B6FF3B"
          strokeWidth="1.6"
          opacity="0.38"
          className="gesture-svg-part gesture-pinch-ring"
          style={{ transformOrigin: '66px 60px' }}
        />
        <circle cx="66" cy="60" r="4.8" fill="#B6FF3B" stroke="#090B09" strokeWidth="1.5" />

        {/* Subtle target chip icon representing UI selection */}
        <rect x="148" y="34" width="24" height="24" rx="6" fill="#171C17" stroke="#B6FF3B" strokeOpacity="0.65" strokeWidth="1.2" />
        <circle cx="160" cy="46" r="5" fill="#B6FF3B" />
      </svg>
    );
  }

  if (gestureId === GESTURES.SCROLL) {
    return (
      <svg viewBox="0 0 200 144" fill="none" className="h-full w-full" aria-hidden="true">
        {/* Subtle vertical scroll track & arrows on the right (animated on card hover) */}
        <line
          x1="154"
          y1="32"
          x2="154"
          y2="112"
          stroke="#323C32"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <g className="gesture-svg-part gesture-scroll-arrows">
          <path
            d="M148 44 L154 36 L160 44"
            stroke="#B6FF3B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="151" y="60" width="6" height="24" rx="3" fill="#B6FF3B" />
          <path
            d="M148 100 L154 108 L160 100"
            stroke="#B6FF3B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <PalmBase />

        {/* Folded pinky */}
        <rect x="115" y="79" width="8" height="15" rx="4" fill="#1E241E" stroke="#B8C0B8" strokeOpacity="0.5" strokeWidth="1.3" />
        {/* Folded thumb across palm */}
        <path
          d="M78 102 C68 96 68 86 78 87 L92 91 C96 92 95 100 89 101 Z"
          fill="#1E241E"
          stroke="#B8C0B8"
          strokeOpacity="0.55"
          strokeWidth="1.3"
        />

        {/* Three raised fingers: Index + Middle + Ring (active) */}
        <g className="gesture-svg-part gesture-scroll-fingers">
          <rect
            x="80"
            y="32"
            width="9.5"
            height="50"
            rx="4.75"
            transform="rotate(-5 85 82)"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.8"
          />
          <rect
            x="94"
            y="24"
            width="10"
            height="58"
            rx="5"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.8"
          />
          <rect
            x="108"
            y="32"
            width="9.5"
            height="50"
            rx="4.75"
            transform="rotate(5 113 82)"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.8"
          />
          <circle cx="82.5" cy="36" r="2.6" fill="#B6FF3B" />
          <circle cx="99" cy="29" r="3" fill="#B6FF3B" />
          <circle cx="115" cy="36" r="2.6" fill="#B6FF3B" />
        </g>
      </svg>
    );
  }

  if (gestureId === GESTURES.ERASER) {
    return (
      <svg viewBox="0 0 200 144" fill="none" className="h-full w-full" aria-hidden="true">
        {/* Eraser sweep halo (slow spin on card hover) */}
        <circle
          cx="100"
          cy="82"
          r="40"
          stroke="#F5F7F2"
          strokeOpacity="0.32"
          strokeWidth="1.4"
          strokeDasharray="6 5"
          className="gesture-svg-part gesture-eraser-halo"
          style={{ transformOrigin: '100px 82px' }}
        />

        {/* Closed Fist Body (very slight wipe motion on card hover) */}
        <g className="gesture-svg-part gesture-eraser-fist">
          <path
            d="M74 114 C68 102 68 82 74 74 C78 68 122 68 126 75 C131 84 130 104 123 115 C116 125 82 125 74 114 Z"
            fill="#171C17"
            stroke="#B6FF3B"
            strokeOpacity="0.7"
            strokeWidth="1.7"
          />
          {/* Four folded knuckle bars */}
          <rect x="76" y="64" width="11.5" height="24" rx="5.5" fill="#1E241E" stroke="#F5F7F2" strokeOpacity="0.82" strokeWidth="1.4" />
          <rect x="88.5" y="61" width="11.5" height="27" rx="5.5" fill="#1E241E" stroke="#F5F7F2" strokeOpacity="0.82" strokeWidth="1.4" />
          <rect x="101" y="63" width="11" height="25" rx="5.5" fill="#1E241E" stroke="#F5F7F2" strokeOpacity="0.82" strokeWidth="1.4" />
          <rect x="113" y="67" width="10.5" height="21" rx="5.2" fill="#1E241E" stroke="#F5F7F2" strokeOpacity="0.82" strokeWidth="1.4" />

          {/* Folded thumb across lower knuckles */}
          <rect
            x="72"
            y="84"
            width="38"
            height="13"
            rx="6.5"
            transform="rotate(6 91 90)"
            fill="#1E241E"
            stroke="#B6FF3B"
            strokeWidth="1.6"
          />

          {/* Center anchor dot */}
          <circle cx="100" cy="106" r="3" fill="#F5F7F2" />
        </g>
      </svg>
    );
  }

  // GESTURES.OPEN_PALM (Clear Canvas prompt)
  return (
    <svg viewBox="0 0 200 144" fill="none" className="h-full w-full" aria-hidden="true">
      {/* Subtle static confirmation base ring */}
      <circle
        cx="100"
        cy="76"
        r="50"
        stroke="#B6FF3B"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      {/* Expanding confirmation ring (active only on card hover) */}
      <circle
        cx="100"
        cy="76"
        r="50"
        stroke="#B6FF3B"
        strokeWidth="1.8"
        className="gesture-palm-ring"
      />

      {/* Five spread fingers + palm (gentle pulse on card hover) */}
      <g
        className="gesture-svg-part gesture-palm-hand"
        style={{ transformOrigin: '100px 92px' }}
      >
        {/* Palm */}
        <path
          d="M80 116 C75 104 76 88 82 80 C87 74 114 74 119 82 C124 91 122 106 116 116 C110 124 86 124 80 116 Z"
          fill="#171C17"
          stroke="#B6FF3B"
          strokeOpacity="0.65"
          strokeWidth="1.6"
        />
        {/* Thumb */}
        <rect x="64" y="76" width="9.5" height="32" rx="4.75" transform="rotate(-38 69 92)" fill="#1E241E" stroke="#B6FF3B" strokeWidth="1.4" />
        {/* Index */}
        <rect x="78" y="34" width="9" height="48" rx="4.5" transform="rotate(-10 82 82)" fill="#1E241E" stroke="#B6FF3B" strokeWidth="1.4" />
        {/* Middle */}
        <rect x="95" y="26" width="9.5" height="54" rx="4.75" fill="#1E241E" stroke="#B6FF3B" strokeWidth="1.4" />
        {/* Ring */}
        <rect x="111" y="34" width="9" height="48" rx="4.5" transform="rotate(10 115 82)" fill="#1E241E" stroke="#B6FF3B" strokeWidth="1.4" />
        {/* Pinky */}
        <rect x="123" y="48" width="8" height="40" rx="4" transform="rotate(20 127 88)" fill="#1E241E" stroke="#B6FF3B" strokeWidth="1.4" />

        {/* Subtle fingertip dots */}
        {[
          [59, 77],
          [79, 38],
          [99.7, 30],
          [119.5, 38],
          [135, 52],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="2.2" fill="#B6FF3B" />
        ))}
      </g>
    </svg>
  );
}

export default GestureIllustration;
