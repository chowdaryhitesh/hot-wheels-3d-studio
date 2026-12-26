import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CarFront,
  Check,
  Copy,
  Download,
  Pencil,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CAR_MODELS,
  CAR_MODEL_MAP,
  getColorLabel,
  getOptionLabel,
  PAINT_FINISHES,
  WHEEL_STYLES,
} from '../data/catalog';
import { useStudioStore } from '../store/useStudioStore';
import type { CarModelId, SavedDesign } from '../types/car';
import { sanitizeFileName, triggerDataUrlDownload } from '../utils/imageExport';

function downloadDesignSpecCard(design: SavedDesign): void {
  if (design.thumbnail) {
    // Embed thumbnail onto a crisp PNG card with build specs
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 960;
      c.height = 640;
      const ctx = c.getContext('2d');
      if (!ctx) {
        triggerDataUrlDownload(design.thumbnail, `${sanitizeFileName(design.name)}.jpg`);
        return;
      }
      ctx.fillStyle = '#090a0e';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 40, 40, 880, 460);
      ctx.fillStyle = '#e6192e';
      ctx.fillRect(40, 520, 6, 80);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 36px Rajdhani, Segoe UI, sans-serif';
      ctx.fillText(design.name.toUpperCase(), 62, 558);
      const model = CAR_MODEL_MAP[design.config.model];
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '500 20px Inter, Segoe UI, sans-serif';
      ctx.fillText(
        `${model.name} • ${getColorLabel(design.config.bodyColor)} • ${getOptionLabel(
          PAINT_FINISHES,
          design.config.paintFinish,
        )} • ${getOptionLabel(WHEEL_STYLES, design.config.wheelStyle)} Wheels`,
        62,
        594,
      );
      triggerDataUrlDownload(c.toDataURL('image/png'), `${sanitizeFileName(design.name)}.png`);
    };
    img.src = design.thumbnail;
    return;
  }

  // Fallback spec card when no thumbnail exists (e.g., seeded demo builds before first open)
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 420;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#0b0c12';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = design.config.bodyColor;
  ctx.fillRect(0, 0, c.width, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Rajdhani, Segoe UI, sans-serif';
  ctx.fillText(design.name.toUpperCase(), 48, 120);
  const model = CAR_MODEL_MAP[design.config.model];
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 24px Inter, Segoe UI, sans-serif';
  ctx.fillText(`${model.name} (${model.category})`, 48, 175);
  ctx.fillText(`Finish: ${getOptionLabel(PAINT_FINISHES, design.config.paintFinish)}`, 48, 225);
  ctx.fillText(`Wheels: ${getOptionLabel(WHEEL_STYLES, design.config.wheelStyle)}`, 48, 265);
  ctx.fillText(`Color: ${design.config.bodyColor.toUpperCase()}`, 48, 305);
  triggerDataUrlDownload(c.toDataURL('image/png'), `${sanitizeFileName(design.name)}-spec.png`);
}

export const DesignsPage: React.FC = () => {
  const navigate = useNavigate();
  const savedDesigns = useStudioStore((s) => s.savedDesigns);
  const designsLoaded = useStudioStore((s) => s.designsLoaded);
  const storageBackend = useStudioStore((s) => s.storageBackend);
  const loadDesign = useStudioStore((s) => s.loadDesign);
  const setImportedModel = useStudioStore((s) => s.setImportedModel);
  const duplicateDesign = useStudioStore((s) => s.duplicateDesign);
  const renameDesign = useStudioStore((s) => s.renameDesign);
  const deleteDesign = useStudioStore((s) => s.deleteDesign);
  const seedDemoDesigns = useStudioStore((s) => s.seedDemoDesigns);
  const showToast = useStudioStore((s) => s.showToast);

  const [query, setQuery] = useState('');
  const [modelFilter, setModelFilter] = useState<CarModelId | 'all'>('all');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedDesigns.filter((d) => {
      if (modelFilter !== 'all' && d.config.model !== modelFilter) return false;
      if (!q) return true;
      const modelName = CAR_MODEL_MAP[d.config.model].name.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        modelName.includes(q) ||
        d.config.customText.toLowerCase().includes(q)
      );
    });
  }, [savedDesigns, query, modelFilter]);

  const handleOpen = (id: string) => {
    setImportedModel(null);
    const loaded = loadDesign(id);
    if (loaded) {
      navigate('/studio');
      showToast(`Opened "${loaded.name}" in studio`);
    }
  };

  const commitRename = async (id: string) => {
    if (renameDraft.trim()) {
      await renameDesign(id, renameDraft);
      showToast('Design renamed');
    }
    setRenamingId(null);
  };

  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1440px] px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-widest text-[#ff4d5c] uppercase">
            Personal Die-Cast Garage · Stored in {storageBackend === 'indexeddb' ? 'IndexedDB' : 'LocalStorage'}
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-wide text-white">
            MY SAVED DESIGNS
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Reopen any build in the 3D studio, duplicate variants, rename, or export PNG images.
          </p>
        </div>

        <Link
          to="/studio"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e6192e] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#e6192e]/25 transition hover:bg-[#ff2a3c]"
        >
          <CarFront className="h-4 w-4" />
          New Design
        </Link>
      </div>

      {/* Filters */}
      {savedDesigns.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved builds..."
              aria-label="Search saved designs"
              className="w-full rounded-xl border border-white/10 bg-[#12141c] py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-zinc-500 focus:border-[#e6192e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by car model"
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value as CarModelId | 'all')}
            className="rounded-xl border border-white/10 bg-[#12141c] px-3.5 py-2.5 text-sm text-zinc-200 focus:border-[#e6192e] focus:outline-none"
          >
            <option value="all">All Models ({savedDesigns.length})</option>
            {CAR_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.category})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Loading / Empty / Grid */}
      {!designsLoaded ? (
        <div className="rounded-2xl border border-white/10 bg-[#11131b] p-12 text-center text-sm text-zinc-400">
          Loading saved garage builds…
        </div>
      ) : savedDesigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#101219] px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6192e]/15 text-[#ff4d5c]">
            <Bookmark className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">Your Garage Is Empty</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Customize a car in the 3D Studio and hit Save Design to keep snapshots, paint specs,
            and decals stored right in your browser.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 rounded-xl bg-[#e6192e] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff2a3c]"
            >
              <CarFront className="h-4 w-4" />
              Design Your First Car
            </Link>
            <button
              type="button"
              onClick={() => {
                void seedDemoDesigns();
                showToast('Loaded 3 sample garage builds');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/10"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              Load Demo Builds
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#101219] p-12 text-center">
          <p className="text-sm text-zinc-400">No saved designs match your current search filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((design) => {
            const modelMeta = CAR_MODEL_MAP[design.config.model];
            const isRenaming = renamingId === design.id;
            const isDeleting = confirmDeleteId === design.id;
            return (
              <article
                key={design.id}
                data-testid={`saved-design-card-${design.id}`}
                className="metallic-panel flex flex-col overflow-hidden rounded-2xl transition hover:border-white/20"
              >
                {/* Preview thumbnail */}
                <button
                  type="button"
                  onClick={() => handleOpen(design.id)}
                  className="group relative aspect-video w-full overflow-hidden bg-[#0a0b10] text-left"
                >
                  {design.thumbnail ? (
                    <img
                      src={design.thumbnail}
                      alt={design.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col items-center justify-center gap-2"
                      style={{
                        background: `radial-gradient(circle at 50% 45%, ${design.config.bodyColor}55, #0a0b10 72%)`,
                      }}
                    >
                      <CarFront className="h-12 w-12 text-white/80" />
                      <span className="text-xs font-medium text-zinc-300">
                        Click to open in 3D Studio
                      </span>
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-200 uppercase backdrop-blur-md">
                    {modelMeta.category}
                  </span>
                  <span
                    className="absolute top-2.5 right-2.5 h-5 w-5 rounded-full border border-white/30 shadow"
                    style={{ backgroundColor: design.config.bodyColor }}
                    title={design.config.bodyColor}
                  />
                </button>

                {/* Card content */}
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-1.5">
                    {isRenaming ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void commitRename(design.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="w-full rounded-lg border border-[#e6192e] bg-[#0b0d13] px-2.5 py-1 text-sm text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Confirm rename"
                          onClick={() => void commitRename(design.id)}
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Cancel rename"
                          onClick={() => setRenamingId(null)}
                          className="rounded-lg bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-xl font-bold leading-snug text-white">
                          {design.name}
                        </h3>
                        <button
                          type="button"
                          title="Rename design"
                          aria-label={`Rename ${design.name}`}
                          onClick={() => {
                            setRenamingId(design.id);
                            setRenameDraft(design.name);
                          }}
                          className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <p className="text-xs text-zinc-400">
                      {modelMeta.name} · {getOptionLabel(PAINT_FINISHES, design.config.paintFinish)}{' '}
                      · {getOptionLabel(WHEEL_STYLES, design.config.wheelStyle)} Wheels
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Updated {new Date(design.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Card Actions */}
                  {isDeleting ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-2">
                      <span className="text-xs font-medium text-red-200">Delete build?</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDesign(design.id);
                            setConfirmDeleteId(null);
                            showToast(`Deleted "${design.name}"`);
                          }}
                          className="rounded-lg bg-[#e6192e] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#ff2a3c]"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-white/20"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 border-t border-white/5 pt-3">
                      <button
                        type="button"
                        onClick={() => handleOpen(design.id)}
                        className="flex-1 rounded-lg bg-[#e6192e] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#ff2a3c]"
                      >
                        Edit in Studio
                      </button>
                      <button
                        type="button"
                        title="Duplicate design"
                        aria-label={`Duplicate ${design.name}`}
                        onClick={async () => {
                          await duplicateDesign(design.id);
                          showToast(`Duplicated "${design.name}"`);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 transition hover:bg-white/15"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Download design image"
                        aria-label={`Download ${design.name}`}
                        onClick={() => {
                          downloadDesignSpecCard(design);
                          showToast(`Downloaded "${design.name}" image`);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 transition hover:bg-white/15"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete design"
                        aria-label={`Delete ${design.name}`}
                        onClick={() => setConfirmDeleteId(design.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-400 transition hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
