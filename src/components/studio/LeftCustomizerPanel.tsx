import React, { useEffect, useState } from 'react';
import {
  CarFront,
  CircleDot,
  Flame,
  Palette,
  RotateCcw,
  Sliders,
  Square,
  Wrench,
} from 'lucide-react';
import {
  BODY_COLORS,
  CAR_MODELS,
  DECAL_COLORS,
  DECAL_TYPES,
  FRONT_BUMPER_STYLES,
  HEADLIGHT_COLORS,
  PAINT_FINISHES,
  ROOF_ACCESSORIES,
  SIDE_SKIRT_STYLES,
  SPOILER_STYLES,
  TAILLIGHT_COLORS,
  WHEEL_STYLES,
  WINDOW_TINTS,
} from '../../data/catalog';
import { useStudioStore } from '../../store/useStudioStore';
import { DEFAULT_SCULPT } from '../../types/car';

type TabId = 'model' | 'paint' | 'wheels' | 'windows' | 'decals' | 'parts' | 'sculpt';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'model', label: 'Model', icon: CarFront },
  { id: 'paint', label: 'Paint', icon: Palette },
  { id: 'wheels', label: 'Wheels', icon: CircleDot },
  { id: 'windows', label: 'Glass', icon: Square },
  { id: 'decals', label: 'Decals', icon: Flame },
  { id: 'parts', label: 'Parts', icon: Wrench },
  { id: 'sculpt', label: 'Sculpt', icon: Sliders },
];

export const LeftCustomizerPanel: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<TabId>('model');
  const config = useStudioStore((s) => s.currentConfig);
  const setModel = useStudioStore((s) => s.setModel);
  const updateConfig = useStudioStore((s) => s.updateConfig);
  const updateSculpt = useStudioStore((s) => s.updateSculpt);
  const resetSculpt = useStudioStore((s) => s.resetSculpt);
  const showToast = useStudioStore((s) => s.showToast);

  const sculpt = { ...DEFAULT_SCULPT, ...(config.sculpt ?? {}) };

  const [hexDraft, setHexDraft] = useState(config.bodyColor);

  useEffect(() => {
    setHexDraft(config.bodyColor);
  }, [config.bodyColor]);

  const handleHexInput = (val: string) => {
    setHexDraft(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val.trim())) {
      updateConfig({ bodyColor: val.trim().toLowerCase() });
    }
  };

  return (
    <aside
      aria-label="Customization options"
      className="flex h-full w-full flex-col overflow-hidden bg-[#0e1017]"
    >
      {/* Tab strip */}
      <div
        role="tablist"
        aria-label="Customization categories"
        className="grid grid-cols-7 border-b border-white/10 bg-[#0b0c12] p-1"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={active}
              title={label}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center gap-1 rounded-md px-1 py-2 text-[10px] font-semibold tracking-wide transition ${
                active
                  ? 'bg-[#e6192e]/18 text-white ring-1 ring-[#e6192e]/45'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#ff2a3c]' : ''}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable tab body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {activeTab === 'model' && (
          <div className="space-y-3">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white">
                Select Car Model
              </h2>
              <p className="text-xs text-zinc-400">
                Six original die-cast-inspired silhouettes sculpted in 3D.
              </p>
            </div>
            <div className="space-y-2.5">
              {CAR_MODELS.map((m) => {
                const selected = config.model === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`model-card-${m.id}`}
                    aria-pressed={selected}
                    onClick={() => {
                      setModel(m.id, false);
                      if (onClose && window.innerWidth < 1024) onClose();
                    }}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-[#e6192e] bg-[#e6192e]/12 shadow-lg shadow-[#e6192e]/10'
                        : 'border-white/10 bg-[#141720] hover:border-white/25 hover:bg-[#191d28]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold tracking-widest text-[#ff4d5c] uppercase">
                          {m.category}
                        </span>
                        <h3 className="font-display text-base font-bold text-white">{m.name}</h3>
                      </div>
                      <span
                        className="mt-1 h-4 w-4 shrink-0 rounded-full border border-white/20"
                        style={{ backgroundColor: m.defaultConfig.bodyColor }}
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">{m.tagline}</p>
                    <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-white/5 pt-2 text-[10px]">
                      <div>
                        <span className="block text-zinc-500">Top Speed</span>
                        <span className="font-semibold text-zinc-200">{m.specs.topSpeed}</span>
                      </div>
                      <div>
                        <span className="block text-zinc-500">Power</span>
                        <span className="font-semibold text-zinc-200">{m.specs.power}</span>
                      </div>
                      <div>
                        <span className="block text-zinc-500">Aero</span>
                        <span className="font-semibold text-zinc-200">{m.specs.aero}/100</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'paint' && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white">
                Body Color
              </h2>
              <p className="mb-3 text-xs text-zinc-400">
                Choose a factory preset or dial in any custom HEX hue.
              </p>
              <div className="grid grid-cols-5 gap-2">
                {BODY_COLORS.map((c) => {
                  const selected = config.bodyColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={`${c.label} (${c.hex})`}
                      aria-label={`Body color ${c.label}`}
                      aria-pressed={selected}
                      onClick={() => {
                        updateConfig({ bodyColor: c.hex });
                        setHexDraft(c.hex);
                      }}
                      className={`group flex flex-col items-center gap-1 rounded-lg border p-1.5 transition ${
                        selected
                          ? 'border-[#e6192e] bg-white/8'
                          : 'border-white/10 bg-[#141720] hover:border-white/30'
                      }`}
                    >
                      <span
                        className="h-7 w-full rounded-md border border-white/15 shadow-inner transition group-hover:scale-105"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-[10px] font-medium text-zinc-300">{c.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 rounded-xl border border-white/10 bg-[#141720] p-3">
                <label
                  htmlFor="custom-hex-picker"
                  className="mb-2 block text-xs font-semibold text-zinc-200"
                >
                  Custom HEX Color
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    id="custom-hex-picker"
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(config.bodyColor) ? config.bodyColor : '#d91628'}
                    onChange={(e) => {
                      updateConfig({ bodyColor: e.target.value });
                      setHexDraft(e.target.value);
                    }}
                    className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    aria-label="Custom HEX color code"
                    value={hexDraft}
                    onChange={(e) => handleHexInput(e.target.value)}
                    onBlur={() => setHexDraft(config.bodyColor)}
                    placeholder="#d91628"
                    className="w-full rounded-lg border border-white/10 bg-[#0d0f15] px-3 py-1.5 font-mono text-xs text-zinc-100 uppercase focus:border-[#e6192e] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white">
                Paint Finish
              </h2>
              <div className="mt-2 space-y-2">
                {PAINT_FINISHES.map((f) => {
                  const selected = config.paintFinish === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      title={f.description}
                      aria-pressed={selected}
                      onClick={() => updateConfig({ paintFinish: f.id })}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                        selected
                          ? 'border-[#e6192e] bg-[#e6192e]/14 text-white'
                          : 'border-white/10 bg-[#141720] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{f.label}</span>
                        {selected && (
                          <span className="rounded bg-[#e6192e] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-400">{f.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wheels' && (
          <div className="space-y-3">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white">
                Wheel Styles
              </h2>
              <p className="text-xs text-zinc-400">
                Each set includes custom sculpted spokes, rotors, and tire profiles.
              </p>
            </div>
            <div className="space-y-2">
              {WHEEL_STYLES.map((w) => {
                const selected = config.wheelStyle === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    title={w.description}
                    aria-pressed={selected}
                    onClick={() => updateConfig({ wheelStyle: w.id })}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-[#e6192e] bg-[#e6192e]/14 text-white'
                        : 'border-white/10 bg-[#141720] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{w.label} Wheels</span>
                      <CircleDot className={`h-4 w-4 ${selected ? 'text-[#ff2a3c]' : 'text-zinc-500'}`} />
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-400">{w.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'windows' && (
          <div className="space-y-3">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white">
                Window Tint
              </h2>
              <p className="text-xs text-zinc-400">
                Transparent glass reveals the interior bucket seats and steering wheel.
              </p>
            </div>
            <div className="space-y-2">
              {WINDOW_TINTS.map((w) => {
                const selected = config.windowTint === w.id;
                const swatchBg =
                  w.id === 'transparent'
                    ? 'linear-gradient(135deg,#cbd5e1 0%,#64748b 100%)'
                    : w.id === 'dark'
                      ? 'linear-gradient(135deg,#334155 0%,#0f172a 100%)'
                      : w.id === 'blue'
                        ? 'linear-gradient(135deg,#3b82f6 0%,#172554 100%)'
                        : 'linear-gradient(135deg,#1f2937 0%,#000000 100%)';
                return (
                  <button
                    key={w.id}
                    type="button"
                    title={w.description}
                    aria-pressed={selected}
                    onClick={() => updateConfig({ windowTint: w.id })}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-[#e6192e] bg-[#e6192e]/14 text-white'
                        : 'border-white/10 bg-[#141720] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <span
                      className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-white/20"
                      style={{ background: swatchBg }}
                    />
                    <div>
                      <span className="block text-sm font-semibold">{w.label}</span>
                      <span className="block text-[11px] text-zinc-400">{w.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'decals' && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white">
                Decals & Graphics
              </h2>
              <div className="mt-2 space-y-2">
                {DECAL_TYPES.map((d) => {
                  const selected = config.decalType === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      title={d.description}
                      aria-pressed={selected}
                      onClick={() => updateConfig({ decalType: d.id })}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                        selected
                          ? 'border-[#e6192e] bg-[#e6192e]/14 text-white'
                          : 'border-white/10 bg-[#141720] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{d.label}</span>
                      <span className="block text-[11px] text-zinc-400">{d.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                Decal Accent Color
              </h3>
              <div className="flex flex-wrap gap-2">
                {DECAL_COLORS.map((c) => {
                  const selected = config.decalColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      aria-label={`Decal color ${c.label}`}
                      aria-pressed={selected}
                      onClick={() => updateConfig({ decalColor: c.hex })}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        selected
                          ? 'scale-110 border-[#ff2a3c] ring-2 ring-[#ff2a3c]/40'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#141720] p-3">
              <div>
                <label
                  htmlFor="decal-number-input"
                  className="mb-1 block text-xs font-semibold text-zinc-200"
                >
                  Racing Number (01–999)
                </label>
                <input
                  id="decal-number-input"
                  type="text"
                  maxLength={3}
                  value={config.decalNumber}
                  onChange={(e) =>
                    updateConfig({ decalNumber: e.target.value.replace(/[^0-9A-Za-z]/g, '').slice(0, 3) })
                  }
                  placeholder="07"
                  className="w-full rounded-lg border border-white/10 bg-[#0d0f15] px-3 py-1.5 font-mono text-sm text-white focus:border-[#e6192e] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-text-decal-input"
                  className="mb-1 block text-xs font-semibold text-zinc-200"
                >
                  Custom Side Text Decal
                </label>
                <input
                  id="custom-text-decal-input"
                  type="text"
                  maxLength={14}
                  value={config.customText}
                  onChange={(e) => updateConfig({ customText: e.target.value })}
                  placeholder="e.g. TURBO GT"
                  className="w-full rounded-lg border border-white/10 bg-[#0d0f15] px-3 py-1.5 text-sm text-white uppercase focus:border-[#e6192e] focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-zinc-500">
                  Rendered live onto both doors in proper reading orientation.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'parts' && (
          <div className="space-y-5">
            <OptionChipGroup
              title="Rear Spoiler"
              options={SPOILER_STYLES}
              value={config.spoiler}
              onChange={(spoiler) => updateConfig({ spoiler })}
            />
            <OptionChipGroup
              title="Front Bumper"
              options={FRONT_BUMPER_STYLES}
              value={config.frontBumper}
              onChange={(frontBumper) => updateConfig({ frontBumper })}
            />
            <OptionChipGroup
              title="Side Skirts"
              options={SIDE_SKIRT_STYLES}
              value={config.sideSkirts}
              onChange={(sideSkirts) => updateConfig({ sideSkirts })}
            />
            <OptionChipGroup
              title="Roof Accessory"
              options={ROOF_ACCESSORIES}
              value={config.roofAccessory}
              onChange={(roofAccessory) => updateConfig({ roofAccessory })}
            />

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                Headlight Color
              </h3>
              <div className="grid grid-cols-5 gap-1.5">
                {HEADLIGHT_COLORS.map((c) => {
                  const selected = config.headlightColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={`${c.label}: ${c.description}`}
                      aria-label={`Headlight ${c.label}`}
                      aria-pressed={selected}
                      onClick={() => updateConfig({ headlightColor: c.id })}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 transition ${
                        selected
                          ? 'border-[#e6192e] bg-[#e6192e]/14'
                          : 'border-white/10 bg-[#141720] hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-5 w-full rounded"
                        style={{
                          backgroundColor: c.hex,
                          boxShadow: selected ? `0 0 10px ${c.hex}` : undefined,
                        }}
                      />
                      <span className="text-[9px] font-medium text-zinc-300 truncate max-w-full">
                        {c.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                Taillight Color
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {TAILLIGHT_COLORS.map((c) => {
                  const selected = config.taillightColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={`${c.label}: ${c.description}`}
                      aria-label={`Taillight ${c.label}`}
                      aria-pressed={selected}
                      onClick={() => updateConfig({ taillightColor: c.id })}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 transition ${
                        selected
                          ? 'border-[#e6192e] bg-[#e6192e]/14'
                          : 'border-white/10 bg-[#141720] hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-5 w-full rounded"
                        style={{
                          backgroundColor: c.hex,
                          boxShadow: selected ? `0 0 10px ${c.hex}` : undefined,
                        }}
                      />
                      <span className="text-[9px] font-medium text-zinc-300 truncate max-w-full">
                        {c.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sculpt' && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold tracking-wide text-white">
                  Precision Sculpt
                </h2>
                <p className="text-xs text-zinc-400">
                  Modify body proportions, stance, camber, aero pitch, and PBR paint physics directly.
                </p>
              </div>
              <button
                type="button"
                title="Reset all shape, stance, and PBR sliders"
                onClick={() => {
                  resetSculpt();
                  showToast('Reset shape & stance to factory spec');
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-[#141720] p-3">
              <h3 className="text-[11px] font-semibold tracking-wider text-[#ff4d5c] uppercase">
                Body Proportions
              </h3>
              <SculptSlider
                label="Body Width"
                value={sculpt.bodyWidthScale}
                min={0.88}
                max={1.14}
                step={0.01}
                format={(v) => `${v.toFixed(2)}x`}
                onChange={(bodyWidthScale) => updateSculpt({ bodyWidthScale })}
              />
              <SculptSlider
                label="Wheelbase Stretch"
                value={sculpt.wheelbaseScale}
                min={0.9}
                max={1.12}
                step={0.01}
                format={(v) => `${v.toFixed(2)}x`}
                onChange={(wheelbaseScale) => updateSculpt({ wheelbaseScale })}
              />
              <SculptSlider
                label="Cabin / Roof Height"
                value={sculpt.roofHeightScale}
                min={0.84}
                max={1.12}
                step={0.01}
                format={(v) => `${v.toFixed(2)}x`}
                onChange={(roofHeightScale) => updateSculpt({ roofHeightScale })}
              />
              <SculptSlider
                label="Hood Length"
                value={sculpt.hoodLengthScale}
                min={0.9}
                max={1.12}
                step={0.01}
                format={(v) => `${v.toFixed(2)}x`}
                onChange={(hoodLengthScale) => updateSculpt({ hoodLengthScale })}
              />
              <SculptSlider
                label="Rear Haunch Flare"
                value={sculpt.haunchFlareScale}
                min={0.95}
                max={1.12}
                step={0.01}
                format={(v) => `${v.toFixed(2)}x`}
                onChange={(haunchFlareScale) => updateSculpt({ haunchFlareScale })}
              />
              <SculptSlider
                label="Spoiler Height"
                value={sculpt.spoilerHeightScale}
                min={0.72}
                max={1.45}
                step={0.02}
                format={(v) => `${v.toFixed(2)}x`}
                onChange={(spoilerHeightScale) => updateSculpt({ spoilerHeightScale })}
              />
              <SculptSlider
                label="Spoiler Pitch"
                value={sculpt.spoilerPitchDeg}
                min={0}
                max={32}
                step={1}
                format={(v) => `${v.toFixed(0)}°`}
                onChange={(spoilerPitchDeg) => updateSculpt({ spoilerPitchDeg })}
              />
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-[#141720] p-3">
              <h3 className="text-[11px] font-semibold tracking-wider text-[#ff4d5c] uppercase">
                Stance &amp; Suspension
              </h3>
              <SculptSlider
                label="Ride Height"
                value={sculpt.rideHeightOffset}
                min={-0.07}
                max={0.1}
                step={0.005}
                format={(v) => `${v >= 0 ? '+' : ''}${Math.round(v * 1000)} mm`}
                onChange={(rideHeightOffset) => updateSculpt({ rideHeightOffset })}
              />
              <SculptSlider
                label="Track Offset (Poke)"
                value={sculpt.trackOffset}
                min={-0.05}
                max={0.08}
                step={0.005}
                format={(v) => `${v >= 0 ? '+' : ''}${Math.round(v * 1000)} mm`}
                onChange={(trackOffset) => updateSculpt({ trackOffset })}
              />
              <SculptSlider
                label="Wheel Diameter"
                value={sculpt.wheelScale}
                min={0.86}
                max={1.16}
                step={0.01}
                format={(v) => `${Math.round(v * 100)}%`}
                onChange={(wheelScale) => updateSculpt({ wheelScale })}
              />
              <SculptSlider
                label="Wheel Camber"
                value={sculpt.wheelCamberDeg}
                min={-10}
                max={0}
                step={0.5}
                format={(v) => `${v.toFixed(1)}°`}
                onChange={(wheelCamberDeg) => updateSculpt({ wheelCamberDeg })}
              />
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-[#141720] p-3">
              <h3 className="text-[11px] font-semibold tracking-wider text-[#ff4d5c] uppercase">
                Fine PBR Material Overrides
              </h3>
              <SculptSlider
                label="Clearcoat"
                value={sculpt.clearcoat ?? 0.9}
                min={0}
                max={1}
                step={0.02}
                format={(v) => (sculpt.clearcoat === null ? 'Auto' : `${Math.round(v * 100)}%`)}
                onChange={(clearcoat) => updateSculpt({ clearcoat })}
              />
              <SculptSlider
                label="Metallic"
                value={sculpt.metallic ?? 0.5}
                min={0}
                max={1}
                step={0.02}
                format={(v) => (sculpt.metallic === null ? 'Auto' : `${Math.round(v * 100)}%`)}
                onChange={(metallic) => updateSculpt({ metallic })}
              />
              <SculptSlider
                label="Roughness"
                value={sculpt.roughness ?? 0.22}
                min={0.04}
                max={0.92}
                step={0.02}
                format={(v) => (sculpt.roughness === null ? 'Auto' : v.toFixed(2))}
                onChange={(roughness) => updateSculpt({ roughness })}
              />
              <SculptSlider
                label="Glass Opacity"
                value={sculpt.windowOpacity ?? 0.72}
                min={0.15}
                max={1}
                step={0.02}
                format={(v) => (sculpt.windowOpacity === null ? 'Auto' : `${Math.round(v * 100)}%`)}
                onChange={(windowOpacity) => updateSculpt({ windowOpacity })}
              />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

function SculptSlider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-300">{label}</span>
        <span className="font-mono text-zinc-100">{format(value)}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-[#e6192e]"
      />
    </div>
  );
}

function OptionChipGroup<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: { id: T; label: string; description: string }[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-1.5">
        {options.map((opt) => {
          const selected = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              title={opt.description}
              aria-pressed={selected}
              onClick={() => onChange(opt.id)}
              className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition ${
                selected
                  ? 'border-[#e6192e] bg-[#e6192e]/16 text-white'
                  : 'border-white/10 bg-[#141720] text-zinc-300 hover:border-white/25'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
