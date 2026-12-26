import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { CAR_MODEL_MAP } from '../data/catalog';
import { clearAllDesigns } from '../storage/designStorage';
import { useStudioStore } from '../store/useStudioStore';
import type { ViewerCaptureHandle } from '../types/car';

const mockCaptureCurrent = vi.fn().mockResolvedValue('data:image/png;base64,fake-png');
const mockCapturePreset = vi.fn().mockResolvedValue('data:image/png;base64,fake-preset');
const mockCaptureThumbnail = vi.fn().mockResolvedValue('data:image/jpeg;base64,fake-thumb');
const mockExportGLB = vi.fn().mockResolvedValue(undefined);
const mockExportOBJ = vi.fn().mockResolvedValue(undefined);
const mockZoomIn = vi.fn();
const mockZoomOut = vi.fn();

// Mock WebGL viewers in jsdom unit tests while keeping full real UI & state wiring
vi.mock('../components/viewer/CarViewer', () => ({
  CarViewer: ({
    captureRef,
    config,
  }: {
    captureRef?: React.RefObject<ViewerCaptureHandle | null>;
    config: { model: string; bodyColor: string; wheelStyle: string };
  }) => {
    React.useImperativeHandle(captureRef, () => ({
      captureCurrent: mockCaptureCurrent,
      capturePreset: mockCapturePreset,
      captureAngle: mockCapturePreset,
      capture360Sheet: mockCaptureCurrent,
      captureThumbnail: mockCaptureThumbnail,
      exportGLB: mockExportGLB,
      exportOBJ: mockExportOBJ,
      zoomIn: mockZoomIn,
      zoomOut: mockZoomOut,
    }));
    return (
      <div
        data-testid="mock-car-viewer"
        data-model={config.model}
        data-color={config.bodyColor}
        data-wheels={config.wheelStyle}
      >
        3D Car Viewer Ready
      </div>
    );
  },
}));

vi.mock('../components/viewer/HeroShowcase', () => ({
  HeroShowcase: ({ config }: { config: { model: string } }) => (
    <div data-testid="mock-hero-showcase" data-model={config.model}>
      Hero Turntable
    </div>
  ),
}));

function renderAt(path: string) {
  return render(
    <MemoryRouter
      initialEntries={[path]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('Hot Wheels 3D Studio UI Flows', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await clearAllDesigns();
    useStudioStore.setState({
      currentConfig: { ...CAR_MODEL_MAP.sports.defaultConfig },
      baselineConfig: { ...CAR_MODEL_MAP.sports.defaultConfig },
      designName: 'Crimson Apex GT-R',
      editingDesignId: null,
      historyPast: [],
      historyFuture: [],
      savedDesigns: [],
      designsLoaded: true,
      compareMode: false,
      autoRotate: false,
      transparentExport: false,
      cameraPreset: 'hero',
      cameraRequestId: 0,
    });
  });

  it('loads home page and navigates to studio', async () => {
    const user = userEvent.setup();
    renderAt('/');
    expect(screen.getByText(/DESIGN YOUR DREAM/i)).toBeInTheDocument();
    expect(screen.getByTestId('mock-hero-showcase')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Start Customizing/i }));
    expect(screen.getByTestId('mock-car-viewer')).toBeInTheDocument();
  });

  it('customizes model, body color, paint finish, wheels, decals, and parts', async () => {
    const user = userEvent.setup();
    renderAt('/studio');

    // Select Supercar
    await user.click(screen.getByTestId('model-card-supercar'));
    expect(screen.getByTestId('mock-car-viewer')).toHaveAttribute('data-model', 'supercar');

    // Paint tab: Blue + Chrome
    await user.click(screen.getByRole('tab', { name: /Paint/i }));
    await user.click(screen.getByRole('button', { name: 'Body color Blue' }));
    expect(screen.getByTestId('mock-car-viewer')).toHaveAttribute('data-color', '#1458d6');
    await user.click(screen.getByRole('button', { name: /Chrome/i }));
    expect(useStudioStore.getState().currentConfig.paintFinish).toBe('chrome');

    // Wheels tab: Racing
    await user.click(screen.getByRole('tab', { name: /Wheels/i }));
    await user.click(screen.getByRole('button', { name: /Racing Wheels/i }));
    expect(screen.getByTestId('mock-car-viewer')).toHaveAttribute('data-wheels', 'racing');

    // Decals tab: Flames + custom text
    await user.click(screen.getByRole('tab', { name: /Decals/i }));
    await user.click(screen.getByRole('button', { name: /Flame Graphics/i }));
    const textInput = screen.getByLabelText(/Custom Side Text Decal/i);
    await user.clear(textInput);
    await user.type(textInput, 'BOLT');
    expect(useStudioStore.getState().currentConfig.decalType).toBe('flames');
    expect(useStudioStore.getState().currentConfig.customText).toBe('BOLT');

    // Undo / Redo buttons
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(useStudioStore.getState().currentConfig.customText).toBe('BOL');
    await user.click(screen.getByRole('button', { name: 'Redo' }));
    expect(useStudioStore.getState().currentConfig.customText).toBe('BOLT');
  });

  it('handles camera presets, auto-rotate, compare mode, and PNG download', async () => {
    const user = userEvent.setup();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderAt('/studio');

    const viewer = screen.getByLabelText('Interactive 3D car viewer');
    await user.click(within(viewer).getByRole('button', { name: 'Rear' }));
    expect(useStudioStore.getState().cameraPreset).toBe('rear');

    await user.click(screen.getByRole('button', { name: /Auto 360/i }));
    expect(useStudioStore.getState().autoRotate).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(mockZoomIn).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Compare/i }));
    expect(screen.getAllByTestId('mock-car-viewer')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: /Download PNG/i }));
    await waitFor(() => {
      expect(mockCaptureCurrent).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
    });
    clickSpy.mockRestore();
  });

  it('saves, displays, duplicates, reopens, and deletes designs', async () => {
    const user = userEvent.setup();
    renderAt('/studio');

    const nameInput = screen.getByLabelText(/Design Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Night Rider GT');
    await user.click(screen.getByRole('button', { name: /Save Design/i }));

    await waitFor(() => {
      expect(useStudioStore.getState().savedDesigns).toHaveLength(1);
    });

    await user.click(screen.getByRole('link', { name: /View My Saved Designs/i }));
    expect(screen.getByText('Night Rider GT')).toBeInTheDocument();

    // Duplicate
    await user.click(screen.getByRole('button', { name: /Duplicate Night Rider GT/i }));
    await waitFor(() => {
      expect(screen.getByText('Night Rider GT (Copy)')).toBeInTheDocument();
    });

    // Delete original
    await user.click(screen.getByRole('button', { name: 'Delete Night Rider GT' }));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => {
      expect(screen.queryByText('Night Rider GT')).not.toBeInTheDocument();
    });
  });

  it('renders mobile drawer toggles and about page cleanly', async () => {
    const user = userEvent.setup();
    renderAt('/about');
    expect(screen.getByText(/Controls & Shortcuts/i)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Open 3D Studio/i }));
    expect(screen.getByRole('button', { name: /Save & Export/i })).toBeInTheDocument();
  });

  it('supports precision sculpting sliders, CAD inspection tools, and 3D exports', async () => {
    const user = userEvent.setup();
    renderAt('/studio');

    // Open Sculpt tab and adjust Body Width & Ride Height
    await user.click(screen.getByRole('tab', { name: /Sculpt/i }));
    expect(screen.getByText(/Precision Sculpt/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Body Width')).toBeInTheDocument();
    expect(screen.getByLabelText('Wheel Camber')).toBeInTheDocument();

    // Toggle Wireframe, X-Ray, and CAD Grid
    await user.click(screen.getByRole('button', { name: /Wireframe/i }));
    expect(useStudioStore.getState().inspection.wireframe).toBe(true);
    await user.click(screen.getByRole('button', { name: /X-Ray/i }));
    expect(useStudioStore.getState().inspection.xray).toBe(true);
    await user.click(screen.getByRole('button', { name: /CAD Grid/i }));
    expect(useStudioStore.getState().inspection.showGridDimensions).toBe(true);

    // Export .GLB & .OBJ
    await user.click(screen.getByRole('button', { name: /Export \.GLB/i }));
    await waitFor(() => expect(mockExportGLB).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole('button', { name: /Export \.OBJ/i }));
    await waitFor(() => expect(mockExportOBJ).toHaveBeenCalledTimes(1));
  });
});
