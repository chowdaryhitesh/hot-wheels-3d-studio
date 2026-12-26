# Hot Wheels 3D Studio — Design Your Dream Die-Cast Car

**Live Demo:** [https://hot-wheels-3d-studio.vercel.app](https://hot-wheels-3d-studio.vercel.app)

An interactive 3D miniature die-cast car customization studio built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS, and Zustand. Design original miniature cars in real time, inspect them from every 360° angle, export high-resolution PNG renders, multi-angle turntable contact sheets, and `.GLB` / `.OBJ` 3D meshes directly in the browser, and save builds locally in IndexedDB.

> **Disclaimer:** Hot Wheels 3D Studio is an independent fan-inspired project featuring 100% original procedural 3D car geometry and custom emblems. It is not affiliated with, endorsed by, or sponsored by Mattel, Inc., and uses no copyrighted brand logos or proprietary vehicle models.

## Screenshots

| Home Showcase | 3D Customization Studio |
| --- | --- |
| ![Home showcase](docs/screenshots/home.png) | ![Studio Sports Car](docs/screenshots/studio-sports.png) |

| Custom Supercar & Flame Decals | Rear View & Pearl Finish |
| --- | --- |
| ![Studio Supercar](docs/screenshots/studio-supercar.png) | ![Rear view](docs/screenshots/studio-rear.png) |

| Saved Designs Garage (IndexedDB) | Mobile Responsive Studio |
| --- | --- |
| ![Saved Designs](docs/screenshots/designs.png) | ![Mobile Studio](docs/screenshots/studio-mobile.png) |

## Features

- **6 Original Lofted 3D Car Models**: Compound-curved multi-station Catmull-Rom surface lofts with feathered recessed wheel arches, wrap-around curved windshields and side glass, interior leather bucket seats with headrests and digital gauge cluster, flush door handles, fuel filler cap, wipers, sculpted teardrop side mirrors, recessed honeycomb grilles, multi-element LED projectors with clear polycarbonate covers, carbon rear diffusers, and hollow chrome exhausts ([automotiveLoft.ts](src/three/automotiveLoft.ts), [carBlueprints.ts](src/three/carBlueprints.ts), [proceduralTextures.ts](src/three/proceduralTextures.ts)).
  - **Apex GT-R** (Sports Car)
  - **V8 Titan** (Muscle Car)
  - **Valkyrie X** (Supercar)
  - **Terra Ridge** (SUV)
  - **Velvet 67** (Classic Vintage)
  - **Formula Strike** (Endurance Racing Prototype)
- **Complete Real-Time Customization**:
  - **10 Body Color Presets** + **Custom HEX Color Picker**
  - **5 PBR Paint Finishes**: Glossy, Matte, Metallic, Chrome, and iridescent Pearl
  - **5 Multi-Part Wheel Designs**: Classic (whitewall + dog-dish hubcap), Racing (10-spoke center-lock), Sport (split 5-twin-spoke), Chrome (deep-dish riveted billet), Black Alloy (Y-spoke with red pinstripe)
  - **4 Window Tints**: Transparent (reveals cockpit), Dark Tinted, Blue Tinted, Black
  - **Decals & Graphics** (live HTML5 `CanvasTexture`): Racing Stripes, Number Stickers (custom `01–999`), Swept Flame Graphics, Racing Livery, and Custom Door Text Decal
  - **Additional Components**: Spoilers (None, Lip, Ducktail, GT Wing, Swan-Neck), Front Bumpers (Stock, Splitter, Aero Canards, Aggressive / SUV Bull Bar), Side Skirts (Stock, Flared, Aero Blades), Roof Accessories (None, Roof Scoop, Light Bar, Roof Rack), Headlight Colors, and Taillight Colors
- **360° Interactive Studio Viewer**:
  - Smooth OrbitControls (drag/swipe to orbit, scroll/pinch to zoom)
  - Camera presets: `Hero`, `Front`, `Rear`, `Side`, `Top`, `Reset`
  - Auto 360° turntable toggle, Zoom In/Out buttons, Fullscreen viewer
  - **Before / After Compare Mode**: Side-by-side baseline vs. current build viewports with independent orbit controls and shared camera presets / auto-rotate
  - **Randomize Build** button & **50-step Undo / Redo** (`Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y`)
  - WebGL ErrorBoundary and `webglcontextlost` / `webglcontextrestored` recovery
- **3D Modeling, Precision Sculpt & CAD Tools**:
  - **Sculpt Tab**: Live sliders for body width, wheelbase stretch, cabin/roof height, hood length, rear haunch flare, spoiler height & pitch angle, ride height (`mm`), wheel offset/track poke, wheel diameter, camber angle (`°`, floor-clearance compensated), and fine PBR material overrides (clearcoat, metallic, roughness, glass opacity).
  - **Inspection Extras**: Real-time **Wireframe** topology view, **X-Ray** ghost bodywork (exposing interior cockpit & chassis), **Exploded Assembly View** slider (`0–100%`), and dynamic metric **CAD Blueprint Grid** (`L × W × H` mm callouts).
  - **Import & Export 3D Models**: Binary **`.GLB`** (`GLTFExporter`) and Wavefront **`.OBJ`** (`OBJExporter`) export for Blender / Fusion 360 / slicers, plus custom **`.GLB / .GLTF` Import** (`GLTFLoader`) with 25 MB size cap, binary magic-byte header validation, external URI blocking, auto-centering/scaling, and live paint & glass overrides.
- **Browser-Side Image Export (Zero Paid APIs)**:
  - High-resolution PNG export (`1x` / `2x`)
  - Transparent background cutout option
  - One-click Front, Side, and Rear view exports
  - Multi-angle **360° Contact Sheet PNG** generator (selectable `0°–315°` angles)
- **Saved Designs Garage**:
  - Persist builds with live canvas thumbnails via **IndexedDB** (automatic **LocalStorage** fallback with runtime schema validation & sanitization)
  - Search, filter by car model, reopen/edit, duplicate, rename, download PNG card, and delete with confirmation
- **Responsive Design**: Full 3-column desktop studio, collapsible Customize & Save/Export slide-over drawers on tablet and mobile, plus keyboard shortcuts (`R`, `Space`, `Ctrl+Z`, `Ctrl+Shift+Z`, `Ctrl+Y`).

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, React Router DOM
- **3D Engine:** Three.js, React Three Fiber, `@react-three/drei`
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **State & Storage:** Zustand, IndexedDB (with validated LocalStorage fallback)
- **Testing & CI:** Vitest, React Testing Library, jsdom, Playwright (Chromium + SwiftShader WebGL), GitHub Actions CI (`.github/workflows/ci.yml`), Dependabot
- **Deployment:** Vercel (Vite SPA with security headers & immutable asset caching in `vercel.json`)

## Prerequisites

- **Node.js** `>= 20` (CI runs on Node `22`)
- **npm** `>= 10`

## Getting Started

```bash
# Clone the repository
git clone https://github.com/chowdaryhitesh/hot-wheels-3d-studio.git
cd hot-wheels-3d-studio

# Install dependencies
npm ci

# Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Vite dev server |
| `npm run lint` | Run ESLint across TypeScript/TSX sources |
| `npm run test` | Run Vitest + React Testing Library unit, storage & geometry tests |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test:e2e` | Run Playwright end-to-end WebGL browser tests |

## Project Structure

```text
.github/
  workflows/ci.yml        # GitHub Actions: lint, unit tests, build, Playwright E2E
  dependabot.yml          # Weekly npm & GitHub Actions dependency updates
  ISSUE_TEMPLATE/         # Bug report & feature request templates
  pull_request_template.md
src/
  components/
    layout/               # Navbar & brand emblem
    studio/               # LeftCustomizerPanel & RightSummaryPanel
    ui/                   # Toast notifications
    viewer/               # CarViewer, HeroShowcase, StudioDimensionsOverlay, StudioErrorBoundary
  data/                   # Car catalog, color swatches, finishes, randomizer
  pages/                  # HomePage, StudioPage, DesignsPage, AboutPage
  storage/                # Validated IndexedDB + LocalStorage persistence layer
  store/                  # Zustand studio store with undo/redo, deep-cloned sculpt & history
  three/                  # AccessoriesMesh, automotiveLoft, carBlueprints, CarModel, decalTextures,
                          # ImportedCarModel, materials, modelIO, proceduralTextures, WheelAssembly
  types/                  # Strict TypeScript interfaces
  utils/                  # Filename sanitizer, PNG download & 360° contact sheet compositor
  test/                   # App, designStorage, geometry, imageExport & studioStore unit tests
e2e/                      # Playwright E2E WebGL tests
docs/screenshots/         # Verified rendered screenshots (updated only when UPDATE_SCREENSHOTS=1)
```

## Testing

```bash
# Run unit, store, storage, and geometry invariant tests
npm run test

# Install Chromium (first time) and run E2E browser tests
npx playwright install chromium
npm run build
npm run test:e2e

# Intentionally refresh tracked screenshots under docs/screenshots/
UPDATE_SCREENSHOTS=1 npm run test:e2e
```

## Known Limitations

- **Compare Mode Camera Controls:** Before/After panes share camera preset triggers and auto-rotate state, while manual mouse/touch orbit is independent per pane.
- **Imported `.GLB`/`.GLTF` Overrides:** Automatic body-paint and window-tint overrides match mesh/material names heuristically (e.g., `body`, `paint`, `glass`, `window`). External non-`blob:`/`data:` resource URIs referenced inside `.gltf` files are blocked for security — use self-contained `.glb` files.
- **Local-Only Persistence:** Saved designs are stored per browser and origin in IndexedDB (with `localStorage` fallback); there is no cloud account sync.
- **High-Res Export Caps:** `2x` PNG exports depend on the client device's WebGL `MAX_TEXTURE_SIZE` and GPU memory.

## Contributing & Security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).
