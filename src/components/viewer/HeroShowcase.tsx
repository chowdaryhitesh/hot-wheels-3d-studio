import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CarModel } from '../../three/CarModel';
import type { CarConfig } from '../../types/car';
import { StudioErrorBoundary } from './StudioErrorBoundary';
import { StudioLighting, StudioStageFloor } from './CarViewer';

interface HeroShowcaseProps {
  config: CarConfig;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({ config }) => {
  const [contextLost, setContextLost] = useState(false);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [viewerKey, setViewerKey] = useState(0);

  useEffect(() => {
    if (!canvasEl) return;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, [canvasEl]);

  return (
    <StudioErrorBoundary onReset={() => setViewerKey((k) => k + 1)}>
      <div className="relative h-full w-full" data-testid="hero-showcase">
        <Canvas
          key={viewerKey}
          shadows
          dpr={[1, 2]}
          camera={{ position: [4.85, 2.05, 4.65], fov: 35, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
          onCreated={({ gl }) => {
            setCanvasEl(gl.domElement);
          }}
        >
          <color attach="background" args={['#090a0f']} />
          <fog attach="fog" args={['#090a0f', 10, 26]} />
          <StudioLighting />
          <CarModel config={config} />
          <StudioStageFloor visible shadowKey={config.model} />
          <OrbitControls
            target={[0, 0.65, 0]}
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={1.6}
            minPolarAngle={0.45}
            maxPolarAngle={Math.PI / 2 - 0.08}
          />
        </Canvas>
        {contextLost && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#090a0f]/95 p-6 text-center backdrop-blur-sm">
            <p className="font-display text-lg font-bold text-white">WebGL Context Lost</p>
            <p className="text-sm text-zinc-400">Your graphics driver reset the preview session.</p>
            <button
              type="button"
              onClick={() => {
                setContextLost(false);
                setViewerKey((k) => k + 1);
              }}
              className="rounded-lg bg-[#e6192e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff2a3c]"
            >
              Restore Preview
            </button>
          </div>
        )}
      </div>
    </StudioErrorBoundary>
  );
};
