import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { CarConfig, StudioInspectionState } from '../types/car';
import { DEFAULT_SCULPT } from '../types/car';
import { createBodyMaterial, createWindowMaterial } from './materials';

interface ImportedCarModelProps {
  url: string;
  config: CarConfig;
  inspection: StudioInspectionState;
  onError?: (message: string) => void;
}

const BODY_HINT = /body|paint|carpaint|chassis|hood|door|fender|roof|bumper|shell|exterior/i;
const GLASS_HINT = /glass|window|windshield|canopy/i;

export const ImportedCarModel: React.FC<ImportedCarModelProps> = ({
  url,
  config,
  inspection,
  onError,
}) => {
  const [sceneRoot, setSceneRoot] = useState<THREE.Group | null>(null);
  const sculpt = useMemo(
    () => ({ ...DEFAULT_SCULPT, ...(config.sculpt ?? {}) }),
    [config.sculpt],
  );

  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (!active) return;
        const root = gltf.scene.clone(true);

        // Normalize imported model size to ~4.4m length resting cleanly on y = 0
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const maxHorizontal = Math.max(size.x, size.z, 0.001);
        const scale = 4.4 / maxHorizontal;
        root.scale.setScalar(scale);
        root.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const center = scaledBox.getCenter(new THREE.Vector3());
        root.position.set(-center.x, -scaledBox.min.y, -center.z);

        // Enable shadows & tag original materials
        root.traverse((node) => {
          if ((node as THREE.Mesh).isMesh) {
            const mesh = node as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (!mesh.userData.__origMat) {
              mesh.userData.__origMat = mesh.material;
            }
          }
        });

        setSceneRoot(root);
      },
      undefined,
      () => {
        if (active) {
          onError?.('Could not parse the selected 3D model. Please use a valid .glb or .gltf file.');
        }
      },
    );

    return () => {
      active = false;
    };
  }, [url, onError]);

  // Apply live paint, finish, window tint, wireframe, and X-ray overrides to imported meshes
  useEffect(() => {
    if (!sceneRoot) return;

    const bodyMat = createBodyMaterial(config.bodyColor, config.paintFinish, {
      clearcoat: sculpt.clearcoat,
      metallic: sculpt.metallic,
      roughness: sculpt.roughness,
      xray: inspection.xray,
      wireframe: inspection.wireframe,
    });
    const glassMat = createWindowMaterial(config.windowTint, {
      opacity: sculpt.windowOpacity,
      wireframe: inspection.wireframe,
    });

    sceneRoot.traverse((node) => {
      if (!(node as THREE.Mesh).isMesh) return;
      const mesh = node as THREE.Mesh;
      const orig = mesh.userData.__origMat as THREE.Material | THREE.Material[] | undefined;
      const matName = Array.isArray(orig) ? orig.map((m) => m.name).join(' ') : orig?.name ?? '';
      const combined = `${mesh.name} ${matName}`;

      if (GLASS_HINT.test(combined)) {
        mesh.material = glassMat;
      } else if (BODY_HINT.test(combined)) {
        mesh.material = bodyMat;
      } else if (orig) {
        mesh.material = orig;
        const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of list) {
          if ('wireframe' in m) {
            (m as THREE.MeshStandardMaterial).wireframe = inspection.wireframe;
          }
        }
      }
    });

    return () => {
      bodyMat.dispose();
      glassMat.dispose();
    };
  }, [sceneRoot, config.bodyColor, config.paintFinish, config.windowTint, sculpt, inspection.wireframe, inspection.xray]);

  if (!sceneRoot) return null;

  return (
    <group
      name="imported-car-root"
      position={[0, sculpt.rideHeightOffset, 0]}
      scale={[sculpt.bodyWidthScale, sculpt.roofHeightScale, sculpt.wheelbaseScale]}
    >
      <primitive object={sceneRoot} />
    </group>
  );
};
