# Contributing to Hot Wheels 3D Studio

Thanks for contributing! This project is a fully client-side 3D die-cast car configurator built with React, TypeScript, Vite, Three.js, React Three Fiber, Tailwind CSS, and Zustand.

## Prerequisites

- **Node.js** `>= 20` (CI runs on Node `22`)
- **npm** `>= 10`

## Local Setup

```bash
npm ci
npm run dev
```

Open `http://localhost:5173`.

## Verification Checklist

Run these checks before opening a pull request:

```bash
npm run lint
npm run test
npm run build
```

For end-to-end WebGL browser verification:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

Playwright E2E tests do **not** overwrite tracked screenshots by default. Only pass `UPDATE_SCREENSHOTS=1` when intentionally refreshing images in `docs/screenshots/`.

## Code Guidelines

- Keep all 3D geometry original and procedural — do not commit copyrighted vehicle CAD models or brand logos.
- Dispose Three.js geometries, materials, and textures on cleanup/unmount.
- Validate untrusted inputs (imported `.glb`/`.gltf` files, persisted storage records, custom filenames).
- Keep PRs focused and include targeted unit tests under `src/test/`.

## Pull Requests

1. Branch from `main` using a descriptive name (e.g., `fix/camber-clearance`, `feat/spoiler-presets`).
2. Follow the PR checklist in `.github/pull_request_template.md`.
3. Ensure GitHub Actions CI (`Lint, Test & Build` and `Playwright WebGL E2E`) passes.
