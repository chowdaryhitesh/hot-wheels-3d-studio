import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Columns2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
  FileText,
} from 'lucide-react';
import { LeftCustomizerPanel } from '../components/studio/LeftCustomizerPanel';
import { RightSummaryPanel } from '../components/studio/RightSummaryPanel';
import { CarViewer } from '../components/viewer/CarViewer';
import { CAR_MODEL_MAP } from '../data/catalog';
import { useStudioStore } from '../store/useStudioStore';
import type { CameraPreset, ViewerCaptureHandle } from '../types/car';

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'front', label: 'Front' },
  { id: 'rear', label: 'Rear' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
  { id: 'reset', label: 'Reset' },
];

export const StudioPage: React.FC = () => {
  const captureRef = useRef<ViewerCaptureHandle | null>(null);
  const viewerShellRef = useRef<HTMLDivElement | null>(null);

  const currentConfig = useStudioStore((s) => s.currentConfig);
  const baselineConfig = useStudioStore((s) => s.baselineConfig);
  const cameraPreset = useStudioStore((s) => s.cameraPreset);
  const cameraRequestId = useStudioStore((s) => s.cameraRequestId);
  const autoRotate = useStudioStore((s) => s.autoRotate);
  const transparentExport = useStudioStore((s) => s.transparentExport);
  const compareMode = useStudioStore((s) => s.compareMode);
  const isFullscreen = useStudioStore((s) => s.isFullscreen);
  const inspection = useStudioStore((s) => s.inspection);
  const importedModel = useStudioStore((s) => s.importedModel);
  const setImportedModel = useStudioStore((s) => s.setImportedModel);
  const historyPastLen = useStudioStore((s) => s.historyPast.length);
  const historyFutureLen = useStudioStore((s) => s.historyFuture.length);

  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const randomize = useStudioStore((s) => s.randomize);
  const requestCameraPreset = useStudioStore((s) => s.requestCameraPreset);
  const toggleAutoRotate = useStudioStore((s) => s.toggleAutoRotate);
  const setAutoRotate = useStudioStore((s) => s.setAutoRotate);
  const setCompareMode = useStudioStore((s) => s.setCompareMode);
  const setBaselineToCurrent = useStudioStore((s) => s.setBaselineToCurrent);
  const setFullscreen = useStudioStore((s) => s.setFullscreen);
  const showToast = useStudioStore((s) => s.showToast);

  const [mobileDrawer, setMobileDrawer] = useState<'none' | 'left' | 'right'>('none');

  const handleImportError = useCallback(
    (msg: string) => {
      setImportedModel(null);
      showToast(msg);
    },
    [setImportedModel, showToast],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditing) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        requestCameraPreset('reset');
      } else if (e.key === ' ') {
        const isInteractiveControl =
          target &&
          (target.tagName === 'BUTTON' ||
            target.tagName === 'A' ||
            Boolean(target.closest('button, a, [role="button"]')));
        if (isInteractiveControl) return;
        e.preventDefault();
        toggleAutoRotate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, requestCameraPreset, toggleAutoRotate]);

  // Sync fullscreen API state
  useEffect(() => {
    const onFsChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [setFullscreen]);

  const handleToggleFullscreen = async () => {
    const el = viewerShellRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else {
          setFullscreen(true);
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setFullscreen(!isFullscreen);
    }
  };

  const modelMeta = CAR_MODEL_MAP[currentConfig.model];

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-0 supports-[height:100dvh]:h-[calc(100dvh-4rem)] w-full flex-col overflow-hidden bg-[#08080b]">
      {/* Mobile / Tablet Quick Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0c0e14] px-3 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileDrawer('left')}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#151821] px-3 py-2 text-xs font-semibold text-white"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff2a3c]" />
          Customize
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawer('right')}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#151821] px-3 py-2 text-xs font-semibold text-white"
        >
          <FileText className="h-3.5 w-3.5 text-[#ff2a3c]" />
          Save &amp; Export
        </button>
      </div>

      {/* Main 3-Column Studio Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Left Sidebar */}
        <div className="hidden w-[300px] shrink-0 border-r border-white/10 lg:block xl:w-[320px]">
          <LeftCustomizerPanel />
        </div>

        {/* Center Interactive 3D Viewer */}
        <main
          ref={viewerShellRef}
          aria-label="Interactive 3D car viewer"
          className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#090a0f]"
        >
          {/* Viewer Top Action Toolbar */}
          <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d0f15]/85 px-3 py-1.5 backdrop-blur-md">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff2a3c]" />
              <div className="leading-tight">
                <span className="block font-display text-sm font-bold tracking-wide text-white">
                  {importedModel ? importedModel.name : modelMeta.name}
                </span>
                <span className="block text-[10px] text-zinc-400">
                  {importedModel ? 'Imported 3D Model' : modelMeta.category}
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#0d0f15]/85 p-1 backdrop-blur-md">
              <button
                type="button"
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
                disabled={historyPastLen === 0}
                onClick={undo}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-200 transition hover:bg-white/10 disabled:opacity-35"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Redo (Ctrl+Y)"
                aria-label="Redo"
                disabled={historyFutureLen === 0}
                onClick={redo}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-200 transition hover:bg-white/10 disabled:opacity-35"
              >
                <Redo2 className="h-4 w-4" />
              </button>

              <span className="mx-0.5 h-4 w-px bg-white/15" />

              <button
                type="button"
                title="Generate random car design"
                onClick={() => {
                  randomize();
                  showToast('Generated random build!');
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#e6192e]/20 px-2.5 text-xs font-semibold text-[#ff6675] transition hover:bg-[#e6192e]/35 hover:text-white"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Randomize</span>
              </button>

              <button
                type="button"
                title="Compare current design with baseline"
                aria-pressed={compareMode}
                onClick={() => setCompareMode(!compareMode)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                  compareMode
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-200 hover:bg-white/10'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Compare</span>
              </button>

              {compareMode && (
                <button
                  type="button"
                  title="Snapshot current car as new Before baseline"
                  onClick={() => {
                    setBaselineToCurrent();
                    showToast('Updated Before baseline snapshot');
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 px-2 text-[11px] font-medium text-zinc-200 hover:bg-white/10"
                >
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  <span className="hidden md:inline">Set Before</span>
                </button>
              )}

              <button
                type="button"
                title="Toggle 360° auto-rotation (Space)"
                aria-pressed={autoRotate}
                onClick={toggleAutoRotate}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                  autoRotate
                    ? 'bg-[#e6192e] text-white'
                    : 'text-zinc-200 hover:bg-white/10'
                }`}
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">Auto 360°</span>
              </button>

              <button
                type="button"
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen 3D viewer'}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                onClick={() => void handleToggleFullscreen()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-200 transition hover:bg-white/10"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* 3D Canvas Area (Single or Split Before/After Compare) */}
          <div className="relative flex-1 min-h-0">
            {compareMode ? (
              <div className="grid h-full w-full grid-cols-1 divide-y divide-white/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="relative h-full min-h-0">
                  <span className="pointer-events-none absolute top-16 left-3 z-10 rounded-md border border-white/15 bg-black/75 px-2.5 py-1 text-[11px] font-bold tracking-wider text-zinc-300 uppercase backdrop-blur-md">
                    Before · {CAR_MODEL_MAP[baselineConfig.model].name}
                  </span>
                  <CarViewer
                    config={baselineConfig}
                    inspection={inspection}
                    cameraPreset={cameraPreset}
                    cameraRequestId={cameraRequestId}
                    autoRotate={autoRotate}
                    transparentBg={transparentExport}
                    onUserInteract={() => setAutoRotate(false)}
                  />
                </div>
                <div className="relative h-full min-h-0">
                  <span className="pointer-events-none absolute top-16 left-3 z-10 rounded-md border border-[#e6192e]/50 bg-[#e6192e]/85 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase backdrop-blur-md">
                    After · {CAR_MODEL_MAP[currentConfig.model].name}
                  </span>
                  <CarViewer
                    config={currentConfig}
                    inspection={inspection}
                    importedModel={importedModel}
                    onImportError={handleImportError}
                    cameraPreset={cameraPreset}
                    cameraRequestId={cameraRequestId}
                    autoRotate={autoRotate}
                    transparentBg={transparentExport}
                    captureRef={captureRef}
                    onUserInteract={() => setAutoRotate(false)}
                  />
                </div>
              </div>
            ) : (
              <CarViewer
                config={currentConfig}
                inspection={inspection}
                importedModel={importedModel}
                onImportError={handleImportError}
                cameraPreset={cameraPreset}
                cameraRequestId={cameraRequestId}
                autoRotate={autoRotate}
                transparentBg={transparentExport}
                captureRef={captureRef}
                onUserInteract={() => setAutoRotate(false)}
              />
            )}
          </div>

          {/* Bottom Floating Camera Presets & Zoom Bar */}
          <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#0d0f15]/88 p-1 backdrop-blur-md">
              {CAMERA_PRESETS.map((p) => {
                const active = cameraPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => requestCameraPreset(p.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#e6192e] text-white'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {p.id === 'reset' && <RotateCcw className="h-3 w-3" />}
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/10 bg-[#0d0f15]/88 p-1 backdrop-blur-md">
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                onClick={() => captureRef.current?.zoomOut()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-200 transition hover:bg-white/10"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                onClick={() => captureRef.current?.zoomIn()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-200 transition hover:bg-white/10"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>
        </main>

        {/* Desktop Right Summary Sidebar */}
        <div className="hidden w-[290px] shrink-0 border-l border-white/10 lg:block xl:w-[310px]">
          <RightSummaryPanel captureRef={captureRef} />
        </div>

        {/* Mobile / Tablet Slide-over Drawers */}
        {mobileDrawer !== 'none' && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileDrawer('none')}
              aria-hidden="true"
            />
            <div
              className={`relative z-10 flex h-full w-full max-w-[340px] flex-col border-white/15 bg-[#0e1017] shadow-2xl ${
                mobileDrawer === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <span className="font-display text-base font-bold tracking-wide text-white">
                  {mobileDrawer === 'left' ? 'CUSTOMIZE BUILD' : 'SUMMARY & EXPORT'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawer('none')}
                  aria-label="Close panel"
                  className="rounded-lg p-1.5 text-zinc-300 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="min-h-0 flex-1">
                {mobileDrawer === 'left' ? (
                  <LeftCustomizerPanel onClose={() => setMobileDrawer('none')} />
                ) : (
                  <RightSummaryPanel captureRef={captureRef} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
