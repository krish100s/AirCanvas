# AirCanvas — Create Beyond Touch

> A real-time, browser-native, gesture-controlled drawing studio powered by **React**, **Vite**, **Tailwind CSS v4**, and **MediaPipe Hand Landmarker** — running **100% locally in your browser** with zero backend or cloud storage.

![React](https://img.shields.io/badge/React-19-090B09?style=flat-square&logo=react&logoColor=B6FF3B)
![Vite](https://img.shields.io/badge/Vite-8-090B09?style=flat-square&logo=vite&logoColor=B6FF3B)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-090B09?style=flat-square&logo=tailwindcss&logoColor=B6FF3B)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Tasks_Vision-090B09?style=flat-square&logo=google&logoColor=B6FF3B)
![JavaScript](https://img.shields.io/badge/Language-JavaScript-090B09?style=flat-square&logo=javascript&logoColor=B6FF3B)
![Privacy](https://img.shields.io/badge/Privacy-100%25_Local-65A30D?style=flat-square)

---

## Overview & Purpose

**AirCanvas – Create Beyond Touch** explores how natural hand gestures can replace traditional touchscreens, mice, and styluses for creative expression on the web. By combining **MediaPipe's 21-point Hand Landmarker** with a custom **HTML5 Canvas vector-stroke engine**, AirCanvas turns any standard webcam into a responsive, touchless digital whiteboard — while still supporting seamless mouse, touch, and keyboard input.

Built as a portfolio project demonstrating real-time computer vision integration, modular React architecture, performance-conscious canvas rendering, smooth motion design, and local-first privacy engineering.

---

## Key Features

- **Real-time hand tracking** with 21-point skeletal landmark overlay and mirrored `object-cover` alignment.
- **Full gesture control** — draw, move a global viewport cursor, pinch-click Studio UI buttons, erase with a fist, and trigger clear confirmation with an open palm.
- **Zero-re-render performance** — per-frame cursor movement, MediaPipe inference, and active strokes run directly via refs and `requestAnimationFrame`.
- **Cached offscreen canvas rendering** — committed strokes and shapes are cached onto an offscreen canvas so active drawing stays smooth (`O(active_stroke)` per frame).
- **Mouse, touch & stylus support** — unified Pointer Events (`getCoalescedEvents()` smoothing) with `touch-none` handling.
- **8 outline-only vector shape tools** with live drag previews and `Shift` proportionality locking.
- **5 customizable canvas backgrounds** including a light graph-paper grid and genuine transparent alpha PNG export.
- **Full-spectrum drawing palette** (10 vibrant presets + custom HTML colour picker + 5 brush sizes).
- **Atomic Undo / Redo history**, **Clear confirmation modal**, **high-DPI PNG export**, and **route-level code splitting**.
- **Neon Energy UI** — dark Obsidian (`#090B09`), Graphite (`#171C17`), Soft White (`#F5F7F2`), Metallic Silver (`#B8C0B8`), Deep Lime (`#65A30D`), and Neon Lime (`#B6FF3B`) with full `prefers-reduced-motion` support.

---

## Hand Gestures

All gestures are classified using **scale-invariant wrist-relative geometry**, **pinch hysteresis** (to prevent flicker), and **consecutive-frame debouncing**. Adaptive EMA smoothing reduces tremor while keeping fast sweeps responsive.

| Gesture | Hand Pose | Action |
| --- | --- | --- |
| **Draw** | Only **index finger** raised | Draws freehand strokes (or drags the currently selected shape tool) along your mirrored index fingertip |
| **Cursor / Move** | **Index + middle fingers** raised | Glides the **global Neon Lime cursor** across the entire Studio viewport (toolbar, tools, shapes, palette, canvas, webcam panel, and modals) without drawing |
| **Select (Pinch)** | **Thumb + index** fingertips brought together | Single edge-triggered click per pinch to select colours, brush sizes, shapes, backgrounds, Brush, Eraser, Undo, Redo, Clear, or Export PNG |
| **Eraser** | **Closed fist** | Activates eraser mode anchored at the steady palm center to remove strokes and shapes |
| **Clear Canvas** | **Open palm** (all 5 fingers extended, held briefly) | Opens the **Clear the canvas?** confirmation dialog after an `850ms` hold progress bar — **never clears automatically** |

> **Safety Guards:** Pinch clicking locks onto your last aimed two-finger position (`450ms`), requires fingers to separate before re-arming, enforces a `550ms` click cooldown and `350ms` post-draw guard, ignores disabled/non-interactive controls, and safely ends active strokes when a hand leaves the frame.

---

## Shape Tools (8)

All shapes render as crisp **outline-only** vector items with transparent interiors, inheriting your selected drawing colour and brush size. Each shape commits as **one Undo/Redo entry**, erases cleanly with the eraser, works with both mouse/touch and the one-finger `DRAW` gesture, and supports holding `Shift` for proportional squares/circles.

| # | Shape | Notes |
| --- | --- | --- |
| 1 | **Straight Line** | Smooth round-capped line segment |
| 2 | **Arrow** | Shaft with proportional crisp 30° arrowhead |
| 3 | **Rectangle** | Hold `Shift` for a perfect square |
| 4 | **Rounded Rectangle** | Adaptive corner radius; hold `Shift` for rounded square |
| 5 | **Circle / Ellipse** | Hold `Shift` for a perfect circle |
| 6 | **Triangle** | Isosceles triangle orienting cleanly to drag direction |
| 7 | **Diamond** | Symmetric 4-point rhombus |
| 8 | **Star** | Crisp 5-point geometric star |

---

## Background Customization (5)

Canvas backgrounds sit independently behind the transparent drawing layer — they resize automatically, **never enter the drawing history**, and **can never be erased**.

| Option | Preview / Export Behaviour |
| --- | --- |
| **Dark** (`#090B09`) | Default Obsidian workspace with subtle fine grid; exports with `#090B09` fill |
| **White** (`#FFFFFF`) | Clean high-contrast whiteboard; empty-state & cursor contrast adapt automatically |
| **Light Grid** (`#F5F7F2`) | Subtle `24px` graph-paper grid rendered both on-screen and on exported PNG |
| **Transparent** | Subtle checkerboard preview on-screen; exports a **genuinely alpha-transparent PNG** |
| **Custom Colour** | Built-in HTML colour picker (`<input type="color">`); exports exact chosen hex |

---

## Full-Spectrum Drawing Palette & Controls

While the Studio chrome strictly follows the **Neon Energy** theme, artwork colour is completely unrestricted:

- **10 vibrant presets:** Red (`#EF4444`), Orange (`#F97316`), Yellow (`#FACC15`), Green (`#22C55E`), Cyan (`#22D3EE`, default), Blue (`#3B82F6`), Purple (`#A855F7`), Pink (`#EC4899`), White (`#FFFFFF`), and Black (`#000000`).
- **Custom Colour Picker:** Native HTML `<input type="color">` picker (`Pipette` button) for any hex colour.
- **5 Brush Sizes:** Fine (`2px`), Regular (`4px`), Medium (`6px`), Bold (`10px`), and Marker (`16px`).
- **Brush & Eraser:** Smooth midpoint quadratic Bezier curves, single-tap dots, and `destination-out` transparent-layer erasing (so underlying backgrounds and grids remain intact).
- **Undo & Redo:** Atomic, React StrictMode-safe stroke & shape history stack.
- **Clear Canvas:** Protected by a keyboard-accessible confirmation modal (`Escape` to cancel, safe focus on **Cancel**).
- **PNG Export:** High-DPI (`devicePixelRatio`, capped at `2×`) local download (`aircanvas-YYYYMMDD-HHMMSS.png`) respecting all strokes, shapes, erased regions, and the active background.

### Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `B` | Switch to **Brush** |
| `E` | Switch to **Eraser** |
| `Ctrl+Z` / `Cmd+Z` | **Undo** |
| `Ctrl+Y` / `Ctrl+Shift+Z` / `Cmd+Shift+Z` | **Redo** |
| `Shift` (while dragging shape) | Lock proportional **square / circle** |
| `Escape` | Close Clear confirmation modal |

---

## Screenshots

> Add real captured screenshots to the `screenshots/` folder using the filenames listed below (see [`screenshots/README.md`](./screenshots/README.md)). No placeholder or fake images are committed.

| Section | Expected File | Status |
| --- | --- | --- |
| **Landing Page** | `screenshots/landing-page.png` | _Placeholder — add screenshot_ |
| **Studio Workspace** | `screenshots/studio-workspace.png` | _Placeholder — add screenshot_ |
| **Hand Tracking & Gestures** | `screenshots/hand-tracking.png` | _Placeholder — add screenshot_ |
| **Shape Tools** | `screenshots/shape-tools.png` | _Placeholder — add screenshot_ |
| **Background Customization** | `screenshots/background-customization.png` | _Placeholder — add screenshot_ |

---

## Tech Stack

| Category | Technology |
| --- | --- |
| **UI Framework** | React 19 (JavaScript, no TypeScript) |
| **Build Tool** | Vite 8 (with route-level `React.lazy` code splitting) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Routing** | React Router DOM 7 |
| **Animations** | Framer Motion 15 + lightweight CSS/SVG keyframes |
| **Icons** | Lucide React |
| **Computer Vision** | `@mediapipe/tasks-vision` (local WASM + `hand_landmarker.task`) |
| **Rendering** | HTML5 Canvas 2D API with offscreen committed-layer cache |

---

## Installation & Running Locally

### Prerequisites

- **Node.js** `18+` (developed on Node `24`) and **npm**
- A modern browser with WebGL/WASM and `getUserMedia` support (Chrome, Edge, Firefox, or Safari)
- A webcam (optional — mouse, touch, and shape tools work without a camera)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/aircanvas.git
   cd aircanvas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open **`http://localhost:5173`** in your browser *(note: browser webcam permissions require `localhost` or `HTTPS`)*.

4. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

---

## Project Folder Structure

```text
aircanvas/
├── public/
│   ├── favicon.svg
│   ├── models/
│   │   └── hand_landmarker.task         # Local MediaPipe Hand Landmarker model (tracked)
│   └── wasm/                            # Local MediaPipe WASM runtime files (tracked)
│       ├── vision_wasm_internal.js
│       ├── vision_wasm_internal.wasm
│       ├── vision_wasm_module_internal.js
│       └── vision_wasm_module_internal.wasm
├── screenshots/
│   └── README.md                        # Guide for adding real project screenshots
├── src/
│   ├── app/
│   │   ├── App.jsx                      # Root MotionConfig + RouterProvider
│   │   └── router.jsx                   # Routes with lazy-loaded StudioPage
│   ├── components/
│   │   ├── common/
│   │   │   ├── BrandLogo.jsx            # AirCanvas geometric SVG logo
│   │   │   ├── Button.jsx               # Reusable animated/magnetic button
│   │   │   ├── DrawingPalette.jsx       # Full-spectrum swatches, custom picker & sizes
│   │   │   └── SectionHeader.jsx        # Landing section heading component
│   │   ├── landing/
│   │   │   ├── CtaSection.jsx           # Call-to-action banner
│   │   │   ├── FeaturesSection.jsx      # Capabilities grid
│   │   │   ├── GestureIllustration.jsx  # Hover-animated inline SVG hand poses
│   │   │   ├── GesturesGuideSection.jsx # "Master the Gestures" 5-card guide
│   │   │   ├── HeroCanvasVisual.jsx     # Interactive hero studio preview
│   │   │   ├── HeroSection.jsx          # Animated hero with perspective grid & particles
│   │   │   └── HowItWorksSection.jsx    # 3-step animated timeline
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx            # Landing layout + cross-route hash scrolling
│   │   │   ├── Footer.jsx               # Landing footer + creator credit
│   │   │   └── Navbar.jsx               # Sticky nav, scroll-spy & mobile drawer
│   │   └── studio/
│   │       ├── CanvasStage.jsx          # Responsive drawing stage & adaptive contrast
│   │       ├── ClearConfirmModal.jsx    # Accessible clear-confirmation dialog
│   │       ├── GestureGuide.jsx         # Collapsible Studio gesture reference
│   │       ├── GlobalHandCursor.jsx     # Full-viewport Neon Lime hand cursor
│   │       ├── StudioToolbar.jsx        # Top bar (status, undo/redo, clear, export)
│   │       ├── ToolPanel.jsx            # Tools, 8 shapes, 5 backgrounds & palette
│   │       └── WebcamPanel.jsx          # Camera controls, landmark overlay & telemetry
│   ├── constants/
│   │   ├── canvas.js                    # Drawing colours, sizes, shapes & backgrounds
│   │   ├── content.js                   # Landing navigation & section copy
│   │   └── theme.js                     # Neon Energy UI color palette tokens
│   ├── features/
│   │   ├── canvas/
│   │   │   ├── strokeEngine.js          # Freehand smoothing, 8 shapes & PNG export
│   │   │   └── useDrawingCanvas.js      # History cache, resize, pointer & shape engine
│   │   └── hand-tracking/
│   │       ├── gestureMeta.js           # Shared gesture IDs, labels & guide metadata
│   │       ├── gestureRecognizer.js     # Classifier, hysteresis, debouncing & smoothing
│   │       ├── handLandmarkerService.js # Singleton MediaPipe loader (GPU→CPU fallback)
│   │       ├── landmarkRenderer.js      # 21-point webcam overlay renderer
│   │       ├── pinchInteraction.js      # Hit-testing & single-fire pinch-to-click
│   │       ├── trackingStatus.js        # Tracking state definitions
│   │       ├── useGestureDrawing.js     # Gesture loop, cursors & hold-to-clear guard
│   │       └── useHandTracking.js       # rAF MediaPipe hook tied to useWebcam
│   ├── hooks/
│   │   └── useWebcam.js                 # getUserMedia lifecycle, errors & track cleanup
│   ├── pages/
│   │   ├── HomePage.jsx                 # Main landing page
│   │   └── StudioPage.jsx               # Interactive AirCanvas Studio workspace
│   ├── styles/
│   │   └── index.css                    # Tailwind v4 @theme tokens, animations & surfaces
│   ├── utils/
│   │   ├── cn.js                        # Class name merge helper
│   │   └── scrollToSection.js           # Navbar-offset smooth scrolling & scroll-spy
│   └── main.jsx                         # Application entry point
├── .gitignore
├── index.html
├── jsconfig.json
├── package.json
└── vite.config.js
```

---

## Privacy & Security

- **100% client-side processing:** Camera frames are processed locally inside your browser using **local** MediaPipe assets (`public/models/hand_landmarker.task` and `public/wasm/`).
- **Zero data transmission:** No backend, no Firebase/Supabase, no cloud uploads, no analytics, and no persistent storage (`localStorage` / `sessionStorage` are not used).
- **Explicit permission model:** Camera access is requested **only** when you click **Start Camera**. All media tracks are immediately released when you click **Stop Camera** or leave `/studio`.
- **Clean dependency audit:** Verified `0 vulnerabilities` via `npm audit --omit=dev`.
- *(Note: `index.html` links Google Fonts CSS for `Space Grotesk`, `Inter`, and `JetBrains Mono`, which transmits no user or camera data and degrades gracefully to system fonts offline.)*

---

## Future Improvements

- **Multi-format export** (`.svg` vector export and `.webp`)
- **Shape fill toggle** (solid / semi-transparent fill alongside outline-only mode)
- **Text & sticky-note tools** for whiteboard annotations
- **Two-hand gestures** (pinch-to-zoom canvas & pan)
- **Local session persistence** (optional IndexedDB autosave / project export & import)
- **Layers & opacity controls**

---

## Developer

**Made with ♥ by Krish Soni**
Computer Engineering Student · AirCanvas – Create Beyond Touch
