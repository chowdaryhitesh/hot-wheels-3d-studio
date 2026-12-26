import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Camera,
  CarFront,
  Layers,
  Palette,
  Rotate3D,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { HeroShowcase } from '../components/viewer/HeroShowcase';
import { CAR_MODELS, CAR_MODEL_MAP } from '../data/catalog';
import { useStudioStore } from '../store/useStudioStore';
import type { CarModelId } from '../types/car';

const FEATURES = [
  {
    icon: Rotate3D,
    title: 'Interactive 360° Turntable',
    desc: 'Inspect every fender curve, spoiler pylon, and brake caliper with silky OrbitControls and touch pinch-zoom.',
  },
  {
    icon: Palette,
    title: 'PBR Paint Finishes',
    desc: 'Switch between Glossy, Matte, Metallic, Mirror Chrome, and iridescent Pearl with any custom HEX color.',
  },
  {
    icon: Layers,
    title: 'Live Canvas Decals',
    desc: 'Apply twin stripes, swept hot-rod flames, number roundels, aero liveries, and custom door text instantly.',
  },
  {
    icon: Camera,
    title: 'Studio PNG & 360° Sheets',
    desc: 'Export high-res PNG renders, transparent cutouts, preset angles, and multi-angle turntable contact sheets.',
  },
  {
    icon: Bookmark,
    title: 'Browser-Side Garage',
    desc: 'Save, rename, duplicate, reopen, and edit unlimited custom builds persisted in IndexedDB.',
  },
  {
    icon: ShieldCheck,
    title: '100% Free & Private',
    desc: 'Zero paid APIs, zero sign-ups, zero server uploads. All 3D rendering happens right in your browser.',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const setModel = useStudioStore((s) => s.setModel);
  const setImportedModel = useStudioStore((s) => s.setImportedModel);
  const savedCount = useStudioStore((s) => s.savedDesigns.length);
  const [heroModel, setHeroModel] = useState<CarModelId>('sports');

  const openInStudio = (id: CarModelId) => {
    setImportedModel(null);
    setModel(id, true);
    navigate('/studio');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero section */}
      <section className="studio-grid-bg relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e6192e]/35 bg-[#e6192e]/12 px-3 py-1 text-xs font-semibold tracking-wider text-[#ff5a69] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Real-Time 3D Automotive Configurator
            </div>

            <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl">
              DESIGN YOUR DREAM <span className="text-[#ff2a3c]">DIE-CAST</span> CAR.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-400">
              Sculpt custom colors, metallic &amp; chrome finishes, center-lock wheels, swept flame
              decals, aero wings, and lighting on six original miniature 3D car builds — then export
              studio-quality PNGs straight from your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#e6192e] to-[#ba1122] px-6 py-3 text-sm font-bold text-white shadow-xl shadow-[#e6192e]/30 transition hover:from-[#ff2a3c] hover:to-[#d91628]"
              >
                <CarFront className="h-4 w-4" />
                Start Customizing
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/designs"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10"
              >
                <Bookmark className="h-4 w-4" />
                My Designs {savedCount > 0 ? `(${savedCount})` : ''}
              </Link>
            </div>

            {/* Interactive preview model selector */}
            <div className="pt-2">
              <span className="mb-2 block text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                Preview Live on Turntable
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CAR_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setHeroModel(m.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      heroModel === m.id
                        ? 'border-[#e6192e] bg-[#e6192e]/20 text-white'
                        : 'border-white/10 bg-[#12141c] text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#090a0f] shadow-2xl sm:h-[440px] lg:h-[500px]">
              <HeroShowcase config={CAR_MODEL_MAP[heroModel].defaultConfig} />
              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#ff2a3c] animate-pulse" />
                <span className="text-xs font-semibold text-white">
                  {CAR_MODEL_MAP[heroModel].name}
                </span>
                <span className="text-[11px] text-zinc-400">
                  {CAR_MODEL_MAP[heroModel].category}
                </span>
              </div>
              <div className="pointer-events-none absolute right-4 bottom-4 rounded-lg border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] text-zinc-300 backdrop-blur-md">
                Drag to orbit 360°
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Model Garage Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold tracking-widest text-[#ff4d5c] uppercase">
              Starting Chassis Lineup
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
              CHOOSE YOUR PLATFORM
            </h2>
          </div>
          <Link
            to="/studio"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ff4d5c] hover:text-white transition"
          >
            Open Full Studio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAR_MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => openInStudio(m.id)}
              className="metallic-panel group flex flex-col justify-between rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-[#e6192e]/50"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-widest text-[#ff4d5c] uppercase">
                    {m.category}
                  </span>
                  <span
                    className="h-5 w-10 rounded-full border border-white/20 shadow-inner"
                    style={{ backgroundColor: m.defaultConfig.bodyColor }}
                  />
                </div>
                <h3 className="font-display text-2xl font-bold text-white group-hover:text-[#ff4d5c] transition">
                  {m.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{m.tagline}</p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/5 bg-black/30 p-3 text-center text-xs">
                  <div>
                    <span className="block text-[10px] text-zinc-500">Speed</span>
                    <span className="font-semibold text-zinc-100">{m.specs.topSpeed}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-500">Power</span>
                    <span className="font-semibold text-zinc-100">{m.specs.power}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-500">Aero</span>
                    <span className="font-semibold text-zinc-100">{m.specs.aero}</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200 group-hover:text-[#ff2a3c] transition">
                  Customize {m.name}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Studio Capabilities */}
      <section className="border-t border-white/10 bg-[#0b0c12]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6">
          <div className="mb-10 text-center">
            <span className="text-xs font-semibold tracking-widest text-[#ff4d5c] uppercase">
              Studio Capabilities
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
              BUILT LIKE A REAL CONFIGURATOR
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/8 bg-[#12141c] p-5 transition hover:border-white/20"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6192e]/15 text-[#ff4d5c]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
