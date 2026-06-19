# TECHFEST // Circuit — 3D Interactive Landing Page

A scroll-driven 3D website for a fictional college tech fest, built around one concept: **the whole site is a single circuit board, and scrolling is flying a camera over it.** No stacked hero-image-plus-particles template — every section (hero, about, events, schedule, register) is a real location on a procedurally built PCB rendered in Three.js, with the camera gliding between them as you scroll.

## Live Preview
This needs to be served over HTTP (ES module imports don't work from `file://`):

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```
Or open it with the VS Code "Live Server" extension, or deploy to GitHub Pages / Netlify / Vercel (all work with zero config since there's no build step).

## Concept
- **Hero**: camera hovers above a glowing CPU at the board's center, rotating gently, with mouse-parallax tilt
- **About**: camera flies forward over a cluster of amber/green data traces
- **Events**: camera glides sideways across four raised "component" blocks, one per event track
- **Schedule**: camera follows a literal trace path — a tube geometry with a glowing pulse traveling along it in a loop, the schedule rendered as a signal
- **Register**: camera pulls back to reveal a closing "power node" with rotating rings — the literal end of the circuit

Camera movement is driven by named waypoints (position + look-at target) interpolated with smoothstep easing based on scroll progress, then further smoothed frame-to-frame with `lerp` so scrolling feels like a glide, not a snap.

## Design System
| Token | Value | Use |
|---|---|---|
| `--bg` | `#06080A` | Base / fog color |
| `--trace` | `#39FF88` | Primary glow — circuit traces, vias, CTAs |
| `--amber` | `#FFB627` | Secondary glow — waypoints, register CTA |
| `--text` | `#E8EDEA` | Primary text |
| `--panel-glass` | `rgba(10,14,12,0.55)` | Frosted content panels over the 3D scene |

**Type:** Chakra Petch (display — squared, stencil-like) · Inter (body) · JetBrains Mono (data/specs)

## Tech Stack
- **Three.js r160** (loaded via import map from a CDN — no bundler, no build step)
- Vanilla HTML/CSS/JS for everything else
- All 3D geometry (board, traces, vias, chips, tube-path schedule) is procedurally generated in `scene.js` — no external 3D model files

## Structure
```
techfest-3d/
├── index.html      # Markup: loader, fixed canvas, nav, 5 scroll panels
├── styles.css       # Design tokens, fixed-canvas + scrolling-panel architecture
├── scene.js         # Three.js scene, procedural PCB geometry, scroll-driven camera
├── script.js        # Form handling, anchor scroll, accessibility hooks
└── README.md
```

## How the scroll-3D architecture works
The `<canvas>` is `position: fixed`, full-viewport, sitting behind everything (`z-index: 0`). The page's actual scrollable height comes from five `100vh` content panels in normal document flow (`z-index: 10`) layered on top. `scene.js` reads `window.scrollY` against total scroll height every frame to get a 0–1 progress value, looks up the two nearest camera waypoints, and eases between them — so the "scrolling" the user feels is really just scrubbing a camera animation.

## Accessibility & Performance
- Respects `prefers-reduced-motion` (disables CSS animations/transitions)
- Visible keyboard focus states throughout
- Event cards are keyboard-focusable
- Capped pixel ratio at 2x to control GPU load on high-DPI screens
- Procedural geometry only (no texture/model downloads) keeps initial load light

## Browser Support
Requires WebGL and ES module support — all modern evergreen browsers (Chrome, Firefox, Safari, Edge). Mobile is supported but the 3D scene is intentionally simplified by the panel-overlay approach so content stays readable even before the GPU finishes a frame.

## License
Free to use and adapt for your own projects.
