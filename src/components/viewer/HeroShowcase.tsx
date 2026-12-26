import React from 'react';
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
  return (
    <StudioErrorBoundary>
      <div className="relative h-full w-full" data-testid="hero-showcase">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4.95, 2.15, 4.75], fov: 36, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
        >
          <color attach="background" args={['#090a0f']} />
          <fog attach="fog" args={['#090a0f', 10, 26]} />
          <StudioLighting />
          <CarModel config={config} />
          <StudioStageFloor visible />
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
      </div>
    </StudioErrorBoundary>
  );
};
