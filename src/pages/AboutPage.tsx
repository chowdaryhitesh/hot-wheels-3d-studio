import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CarFront,
  Keyboard,
  MousePointerClick,
  Palette,
  ShieldCheck,
  Sliders,
  Smartphone,
} from 'lucide-react';
import { PAINT_FINISHES } from '../data/catalog';

const SHORTCUTS = [
  ['Drag / Swipe', 'Orbit 360° around the car horizontally & vertically'],
  ['Scroll / Pinch', 'Smoothly zoom in to inspect calipers, lights, and interior'],
  ['R', 'Reset camera to Hero 3/4 view'],
  ['Space', 'Toggle automatic 360° turntable rotation'],
  ['Ctrl / Cmd + Z', 'Undo last customization step (up to 50 steps)'],
  ['Ctrl / Cmd + Shift + Z', 'Redo customization step'],
  ['Ctrl / Cmd + Y', 'Redo customization step'],
];

const STACK = [
  'React 18 + TypeScript + Vite',
  'Three.js + React Three Fiber + Drei',
  'Tailwind CSS v4 + Lucide React',
  'Zustand State Management',
  'IndexedDB Persistence (+ LocalStorage Fallback)',
  'Vitest + React Testing Library + Playwright E2E',
];

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1160px] space-y-10 px-4 py-12 sm:px-6">
      {/* Header */}
      <section className="space-y-4">
        <span className="text-xs font-semibold tracking-widest text-[#ff4d5c] uppercase">
          Studio Guide &amp; Architecture
        </span>
        <h1 className="font-display text-4xl font-bold tracking-wide text-white sm:text-5xl">
          ABOUT HOT WHEELS <span className="text-[#ff2a3c]">3D STUDIO</span>
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-zinc-400">
          Hot Wheels 3D Studio is a fully client-side interactive miniature die-cast car
          customizer built with real-time WebGL and procedural Three.js geometry. Every chassis,
          fender flare, wheel spoke, caliper, headlight, decal texture, and aero wing renders
          locally in your browser at interactive frame rates.
        </p>
        <div className="pt-2">
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 rounded-xl bg-[#e6192e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#ff2a3c]"
          >
            <CarFront className="h-4 w-4" />
            Open 3D Studio
          </Link>
        </div>
      </section>

      {/* Controls & Shortcuts */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="metallic-panel rounded-2xl p-6 space-y-4">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <Keyboard className="h-5 w-5 text-[#ff4d5c]" />
            Controls &amp; Shortcuts
          </h2>
          <dl className="divide-y divide-white/5 text-sm">
            {SHORTCUTS.map(([key, desc]) => (
              <div key={key} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="shrink-0 rounded-md border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-100">
                  {key}
                </dt>
                <dd className="text-right text-xs text-zinc-400">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="metallic-panel rounded-2xl p-6 space-y-4">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <MousePointerClick className="h-5 w-5 text-[#ff4d5c]" />
            Quick Workflow
          </h2>
          <ol className="space-y-3 text-sm text-zinc-300">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6192e]/20 text-xs font-bold text-[#ff4d5c]">
                1
              </span>
              <span>
                Pick from 6 distinct sculpted platforms: Sports, Muscle, Supercar, SUV, Classic
                Vintage, or Endurance Racing Prototype.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6192e]/20 text-xs font-bold text-[#ff4d5c]">
                2
              </span>
              <span>
                Mix body colors, custom HEX shades, finishes, wheels, tints, decals, custom door
                text, aero kits, and lights in real time.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6192e]/20 text-xs font-bold text-[#ff4d5c]">
                3
              </span>
              <span>
                Fine-tune proportions, stance, camber, and PBR physics in the{' '}
                <strong className="text-white">Sculpt</strong> tab, then inspect topology with{' '}
                <strong className="text-white">Wireframe</strong>,{' '}
                <strong className="text-white">X-Ray</strong>,{' '}
                <strong className="text-white">Exploded View</strong>, and{' '}
                <strong className="text-white">CAD Grid</strong> dimensions.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6192e]/20 text-xs font-bold text-[#ff4d5c]">
                4
              </span>
              <span>
                Use <strong className="text-white">Compare</strong> to inspect your build side-by-side
                against your starting baseline, save to <strong className="text-white">My Designs</strong>,
                import custom <strong className="text-white">.GLB / .GLTF</strong> models, or export
                transparent PNGs, 360° contact sheets, <strong className="text-white">.GLB</strong>, and{' '}
                <strong className="text-white">.OBJ</strong> meshes.
              </span>
            </li>
          </ol>
        </div>
      </section>

      {/* Sculpt, CAD & 3D Model I/O */}
      <section className="metallic-panel rounded-2xl p-6 space-y-3">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
          <Sliders className="h-5 w-5 text-[#ff4d5c]" />
          Precision Sculpt, CAD Inspection &amp; 3D I/O
        </h2>
        <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-zinc-400 sm:grid-cols-3">
          <div>
            <h3 className="mb-1 text-sm font-semibold text-white">Sculpt Tab</h3>
            <p>
              Adjust body width, wheelbase stretch, roof height, hood length, rear haunch flare,
              spoiler height and pitch, ride height, track poke, wheel diameter, camber angle, and
              per-build clearcoat, metallic, roughness, and glass opacity overrides.
            </p>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-semibold text-white">CAD &amp; Inspection</h3>
            <p>
              Toggle live mesh wireframe topology, X-Ray ghost bodywork to expose the interior
              cockpit, an exploded assembly slider (0–100%), and metric L × W × H millimeter
              blueprint callouts.
            </p>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-semibold text-white">.GLB / .OBJ Export &amp; Import</h3>
            <p>
              Export builds to binary <code>.GLB</code> or Wavefront <code>.OBJ</code> for Blender,
              CAD, or slicers. Import self-contained local <code>.GLB</code> / <code>.GLTF</code>{' '}
              files (up to 25 MB, validated magic bytes, external URIs blocked) for live finish testing.
            </p>
          </div>
        </div>
      </section>

      {/* Paint Finish Physics */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
          <Palette className="h-5 w-5 text-[#ff4d5c]" />
          Material &amp; Paint Finishes
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PAINT_FINISHES.map((f) => (
            <div key={f.id} className="rounded-xl border border-white/10 bg-[#12141c] p-4">
              <h3 className="font-display text-lg font-bold text-white">{f.label}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech & Privacy */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#12141c] p-5 space-y-2">
          <Camera className="h-5 w-5 text-[#ff4d5c]" />
          <h3 className="font-display text-xl font-bold text-white">Local PNG Rendering</h3>
          <p className="text-xs leading-relaxed text-zinc-400">
            All screenshots, 2x exports, transparent cutouts, and 360° multi-angle contact sheets
            are generated right inside your WebGL canvas with zero external or paid APIs.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141c] p-5 space-y-2">
          <Smartphone className="h-5 w-5 text-[#ff4d5c]" />
          <h3 className="font-display text-xl font-bold text-white">Touch &amp; Mobile Ready</h3>
          <p className="text-xs leading-relaxed text-zinc-400">
            Pinch to zoom, swipe to orbit, and slide open compact Customize and Export drawers on
            phones and tablets.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141c] p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-[#ff4d5c]" />
          <h3 className="font-display text-xl font-bold text-white">Open-Source Stack</h3>
          <ul className="space-y-1 text-xs text-zinc-400">
            {STACK.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Original Design Notice */}
      <footer className="rounded-2xl border border-white/8 bg-[#0d0f15] p-5 text-xs leading-relaxed text-zinc-500">
        <strong className="text-zinc-300">Disclaimer:</strong> Hot Wheels 3D Studio is an
        independent fan-inspired showcase project featuring 100% original procedural 3D miniature
        car designs and custom emblems. It is not affiliated with, endorsed by, or sponsored by
        Mattel, Inc., and contains no copyrighted brand logos or proprietary vehicle CAD assets.
      </footer>
    </div>
  );
};
