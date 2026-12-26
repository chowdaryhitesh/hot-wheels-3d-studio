import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Download,
  FolderOpen,
  Grid2x2,
  Loader2,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  CAR_MODEL_MAP,
  DECAL_TYPES,
  FRONT_BUMPER_STYLES,
  getColorLabel,
  getOptionLabel,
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
import type { CameraPreset, ViewerCaptureHandle } from '../../types/car';
import { sanitizeFileName, triggerDataUrlDownload } from '../../utils/imageExport';

const SHEET_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

interface RightSummaryPanelProps {
  captureRef: React.RefObject<ViewerCaptureHandle | null>;
}

export const RightSummaryPanel: React.FC<RightSummaryPanelProps> = ({ captureRef }) => {
  const config = useStudioStore((s) => s.currentConfig);
  const designName = useStudioStore((s) => s.designName);
  const editingDesignId = useStudioStore((s) => s.editingDesignId);
  const transparentExport = useStudioStore((s) => s.transparentExport);
  const setDesignName = useStudioStore((s) => s.setDesignName);
  const setTransparentExport = useStudioStore((s) => s.setTransparentExport);
  const resetConfig = useStudioStore((s) => s.resetConfig);
  const saveCurrentDesign = useStudioStore((s) => s.saveCurrentDesign);
  const showToast = useStudioStore((s) => s.showToast);

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportScale, setExportScale] = useState<1 | 2>(2);
  const [selectedAngles, setSelectedAngles] = useState<number[]>([0, 90, 180, 270]);

  const modelMeta = CAR_MODEL_MAP[config.model];
  const baseFile = sanitizeFileName(designName || modelMeta.name);

  const handleSave = async (saveAsNew = false) => {
    setSaving(true);
    try {
      let thumb = '';
      if (captureRef.current) {
        try {
          thumb = await captureRef.current.captureThumbnail();
        } catch {
          thumb = '';
        }
      }
      const saved = await saveCurrentDesign(thumb, saveAsNew);
      showToast(saveAsNew ? `Saved new build "${saved.name}"` : `Saved "${saved.name}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save design');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCurrent = async () => {
    if (!captureRef.current) {
      showToast('3D viewer is not ready yet.');
      return;
    }
    setExporting('current');
    try {
      const url = await captureRef.current.captureCurrent({
        transparent: transparentExport,
        scale: exportScale,
      });
      triggerDataUrlDownload(url, `${baseFile}-studio.png`);
      showToast('High-resolution PNG downloaded!');
    } catch {
      showToast('Could not capture canvas image.');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPreset = async (preset: CameraPreset, label: string) => {
    if (!captureRef.current) {
      showToast('3D viewer is not ready yet.');
      return;
    }
    setExporting(preset);
    try {
      const url = await captureRef.current.capturePreset(preset, {
        transparent: transparentExport,
        scale: exportScale,
      });
      triggerDataUrlDownload(url, `${baseFile}-${preset}.png`);
      showToast(`${label} PNG downloaded!`);
    } catch {
      showToast(`Failed to capture ${label.toLowerCase()} view.`);
    } finally {
      setExporting(null);
    }
  };

  const handleDownload360Sheet = async () => {
    if (!captureRef.current || selectedAngles.length === 0) {
      showToast('Select at least one angle for the 360° capture.');
      return;
    }
    setExporting('sheet');
    try {
      const sorted = [...selectedAngles].sort((a, b) => a - b);
      const url = await captureRef.current.capture360Sheet(
        sorted,
        {
          title: designName || modelMeta.name,
          subtitle: `${modelMeta.name} • ${modelMeta.category}`,
          details: [
            getColorLabel(config.bodyColor),
            getOptionLabel(PAINT_FINISHES, config.paintFinish),
            `${getOptionLabel(WHEEL_STYLES, config.wheelStyle)} Wheels`,
          ],
        },
        { transparent: transparentExport, scale: 1 },
      );
      triggerDataUrlDownload(url, `${baseFile}-360-sheet.png`);
      showToast('360° multi-angle contact sheet downloaded!');
    } catch {
      showToast('Failed to generate 360° sheet.');
    } finally {
      setExporting(null);
    }
  };

  const toggleAngle = (deg: number) => {
    setSelectedAngles((prev) =>
      prev.includes(deg) ? prev.filter((a) => a !== deg) : [...prev, deg],
    );
  };

  const specRows: [string, string][] = [
    ['Model', `${modelMeta.name} (${modelMeta.category})`],
    ['Body Color', `${getColorLabel(config.bodyColor)} · ${config.bodyColor.toUpperCase()}`],
    ['Finish', getOptionLabel(PAINT_FINISHES, config.paintFinish)],
    ['Wheels', getOptionLabel(WHEEL_STYLES, config.wheelStyle)],
    ['Windows', getOptionLabel(WINDOW_TINTS, config.windowTint)],
    ['Decal', getOptionLabel(DECAL_TYPES, config.decalType)],
    ['Text Decal', config.customText.trim() || 'None'],
    ['Spoiler', getOptionLabel(SPOILER_STYLES, config.spoiler)],
    ['Front Bumper', getOptionLabel(FRONT_BUMPER_STYLES, config.frontBumper)],
    ['Side Skirts', getOptionLabel(SIDE_SKIRT_STYLES, config.sideSkirts)],
    ['Roof', getOptionLabel(ROOF_ACCESSORIES, config.roofAccessory)],
    ['Headlights', getOptionLabel(HEADLIGHT_COLORS, config.headlightColor)],
    ['Taillights', getOptionLabel(TAILLIGHT_COLORS, config.taillightColor)],
  ];

  return (
    <aside
      aria-label="Design summary and export actions"
      className="flex h-full w-full flex-col overflow-hidden bg-[#0e1017]"
    >
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Design name & save */}
        <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#141720] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="design-name-input"
              className="text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Design Name
            </label>
            {editingDesignId && (
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                Editing Saved
              </span>
            )}
          </div>
          <input
            id="design-name-input"
            type="text"
            maxLength={48}
            value={designName}
            onChange={(e) => setDesignName(e.target.value)}
            placeholder="Name your die-cast build..."
            className="w-full rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-2 text-sm font-medium text-white placeholder:text-zinc-500 focus:border-[#e6192e] focus:outline-none"
          />

          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#e6192e] px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-[#e6192e]/20 transition hover:bg-[#ff2a3c] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {editingDesignId ? 'Update Design' : 'Save Design'}
            </button>
            {editingDesignId && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave(true)}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
              >
                Save New
              </button>
            )}
          </div>

          <Link
            to="/designs"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            View My Saved Designs
          </Link>
        </div>

        {/* High-res Image Export */}
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#141720] p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-display text-base font-bold tracking-wide text-white">
              <Camera className="h-4 w-4 text-[#ff2a3c]" />
              Image Studio Export
            </h2>
            <div className="flex rounded-md border border-white/10 bg-[#0b0d13] p-0.5 text-[10px]">
              {([1, 2] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setExportScale(s)}
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    exportScale === s ? 'bg-[#e6192e] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-2 text-xs text-zinc-300">
            <span>Transparent Background</span>
            <input
              type="checkbox"
              checked={transparentExport}
              onChange={(e) => setTransparentExport(e.target.checked)}
              className="h-4 w-4 accent-[#e6192e]"
            />
          </label>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => void handleDownloadCurrent()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3.5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-60"
          >
            {exporting === 'current' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PNG
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['front', 'Front'],
                ['side', 'Side'],
                ['rear', 'Rear'],
              ] as const
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                disabled={exporting !== null}
                onClick={() => void handleDownloadPreset(preset, `${label} View`)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#0b0d13] px-2 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-white/25 hover:text-white disabled:opacity-60"
              >
                {exporting === preset && <Loader2 className="h-3 w-3 animate-spin" />}
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2 border-t border-white/10 pt-2.5">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>360° Snapshot Angles</span>
              <span>{selectedAngles.length} selected</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {SHEET_ANGLES.map((deg) => {
                const active = selectedAngles.includes(deg);
                return (
                  <button
                    key={deg}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAngle(deg)}
                    className={`rounded border py-1 text-[10px] font-semibold transition ${
                      active
                        ? 'border-[#e6192e]/70 bg-[#e6192e]/20 text-white'
                        : 'border-white/10 bg-[#0b0d13] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {deg}°
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={exporting !== null || selectedAngles.length === 0}
              onClick={() => void handleDownload360Sheet()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-semibold text-zinc-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              {exporting === 'sheet' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Grid2x2 className="h-3.5 w-3.5" />
              )}
              Export 360° Sheet PNG
            </button>
          </div>
        </div>

        {/* Selected Customization Specs */}
        <div className="rounded-xl border border-white/10 bg-[#141720] p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-display text-base font-bold tracking-wide text-white">
              Build Sheet
            </h2>
            <span
              className="h-3.5 w-7 rounded-sm border border-white/25"
              style={{ backgroundColor: config.bodyColor }}
              title={config.bodyColor}
            />
          </div>
          <dl className="divide-y divide-white/5 text-xs">
            {specRows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2 py-1.5">
                <dt className="text-zinc-500">{k}</dt>
                <dd className="truncate text-right font-medium text-zinc-200">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Reset */}
        <button
          type="button"
          onClick={() => {
            resetConfig();
            showToast(`Reset ${modelMeta.name} to factory defaults`);
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Customization
        </button>
      </div>
    </aside>
  );
};
