import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { CarConfig, StudioInspectionState } from '../types/car';
import { DEFAULT_SCULPT } from '../types/car';
import { createBodyMaterial, createWindowMaterial } from './materials';
import { isAllowedModelResourceUri, validateImportedModelBuffer } from './modelIO';

interface ImportedCarModelProps {
  url: string;
  config: CarConfig;
  inspection: StudioInspectionState;
  onError?: (message: string) => void;
}

const BODY_HINT = /body|paint|carpaint|chassis|hood|door|fender|roof|bumper|shell|exterior/i;
const GLASS_HINT = /glass|window|windshield|canopy/i;

function disposeMaterialWithTextures(
  mat: THREE.Material,
  disposedMaterials: Set<THREE.Material>,
  disposedTextures: Set<THREE.Texture>,
): void {
  if (disposedMaterials.has(mat)) return;
  disposedMaterials.add(mat);

  for (const value of Object.values(mat)) {
    if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
      disposedTextures.add(value);
      value.dispose();
    }
  }
  mat.dispose();
}

function disposeObjectTree(
  root: THREE.Object3D,
  origMaterialsMap?: WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>,
): void {
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (!(node as THREE.Mesh).isMesh) return;
    const mesh = node as THREE.Mesh;

    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      disposedGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }

    const orig = origMaterialsMap?.get(mesh);
    if (orig) {
      const origList = Array.isArray(orig) ? orig : [orig];
      for (const m of origList) {
        disposeMaterialWithTextures(m, disposedMaterials, disposedTextures);
      }
      origMaterialsMap?.delete(mesh);
    }

    const current = mesh.material;
    if (current) {
      const curList = Array.isArray(current) ? current : [current];
      for (const m of curList) {
        disposeMaterialWithTextures(m, disposedMaterials, disposedTextures);
      }
    }
  });
}

export const ImportedCarModel: React.FC<ImportedCarModelProps> = ({
  url,
  config,
  inspection,
  onError,
}) => {
  const [sceneRoot, setSceneRoot] = useState<THREE.Group | null>(null);
  const origMaterialsRef = useRef(new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>());
  const sculpt = useMemo(
    () => ({ ...DEFAULT_SCULPT, ...(config.sculpt ?? {}) }),
    [config.sculpt],
  );

  useEffect(() => {
    let active = true;
    let loadedRoot: THREE.Group | null = null;
    const origMaterialsMap = origMaterialsRef.current;
    const controller = new AbortController();

    if (!isAllowedModelResourceUri(url)) {
      setSceneRoot(null);
      onError?.('Blocked unsupported 3D model URI scheme. Use a local .glb or .gltf file.');
      return;
    }

    const blockedExternalUris: string[] = [];
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((resourceUrl) => {
      if (isAllowedModelResourceUri(resourceUrl)) {
        return resourceUrl;
      }
      blockedExternalUris.push(resourceUrl);
      // Returning an empty data URI cancels any external network fetch safely
      return 'data:,';
    });
    const loader = new GLTFLoader(manager);

    const loadModel = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        const buffer = await response.arrayBuffer();
        if (!active) return;

        const validationError = validateImportedModelBuffer(buffer);
        if (validationError) {
          setSceneRoot(null);
          onError?.(validationError);
          return;
        }

        loader.parse(
          buffer,
          '',
          (gltf) => {
            if (!active) {
              disposeObjectTree(gltf.scene);
              return;
            }
            if (blockedExternalUris.length > 0) {
              disposeObjectTree(gltf.scene);
              setSceneRoot(null);
              onError?.(
                'This .gltf references external resources which are blocked for security. Export a self-contained .glb instead.',
              );
              return;
            }

            const root = gltf.scene.clone(true);
            loadedRoot = root;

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

            // Enable shadows & record original materials in a WeakMap (never mesh.userData!)
            root.traverse((node) => {
              if ((node as THREE.Mesh).isMesh) {
                const mesh = node as THREE.Mesh;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                if (!origMaterialsMap.has(mesh)) {
                  origMaterialsMap.set(mesh, mesh.material);
                }
              }
            });

            setSceneRoot(root);
          },
          () => {
            if (active) {
              setSceneRoot(null);
              onError?.('Could not parse the selected 3D model. Please use a valid .glb or .gltf file.');
            }
          },
        );
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === 'AbortError')) return;
        setSceneRoot(null);
        onError?.('Could not load the selected 3D model. Please use a valid .glb or .gltf file.');
      }
    };

    void loadModel();

    return () => {
      active = false;
      controller.abort();
      if (loadedRoot) {
        disposeObjectTree(loadedRoot, origMaterialsMap);
        loadedRoot = null;
      }
      setSceneRoot(null);
    };
  }, [url, onError]);

  // Apply live paint, finish, window tint, wireframe, and X-ray overrides to imported meshes
  useEffect(() => {
    if (!sceneRoot) return;
    const origMaterialsMap = origMaterialsRef.current;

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
    const clonedMaterials: THREE.Material[] = [];

    sceneRoot.traverse((node) => {
      if (!(node as THREE.Mesh).isMesh) return;
      const mesh = node as THREE.Mesh;
      const orig = origMaterialsMap.get(mesh);
      const matName = Array.isArray(orig) ? orig.map((m) => m.name).join(' ') : orig?.name ?? '';
      const combined = `${mesh.name} ${matName}`;

      if (GLASS_HINT.test(combined)) {
        mesh.material = glassMat;
      } else if (BODY_HINT.test(combined)) {
        mesh.material = bodyMat;
      } else if (orig) {
        // Clone before mutating wireframe so shared GLTF materials are never mutated in place
        if (inspection.wireframe) {
          if (Array.isArray(orig)) {
            const clones = orig.map((m) => {
              const c = m.clone();
              if ('wireframe' in c) {
                (c as THREE.MeshStandardMaterial).wireframe = true;
              }
              clonedMaterials.push(c);
              return c;
            });
            mesh.material = clones;
          } else {
            const clone = orig.clone();
            if ('wireframe' in clone) {
              (clone as THREE.MeshStandardMaterial).wireframe = true;
            }
            clonedMaterials.push(clone);
            mesh.material = clone;
          }
        } else {
          mesh.material = orig;
        }
      }
    });

    return () => {
      // Restore original refs before disposing temporary override materials
      sceneRoot.traverse((node) => {
        if (!(node as THREE.Mesh).isMesh) return;
        const mesh = node as THREE.Mesh;
        const orig = origMaterialsMap.get(mesh);
        if (orig) {
          mesh.material = orig;
        }
      });
      bodyMat.dispose();
      glassMat.dispose();
      for (const m of clonedMaterials) {
        m.dispose();
      }
    };
  }, [
    sceneRoot,
    config.bodyColor,
    config.paintFinish,
    config.windowTint,
    sculpt,
    inspection.wireframe,
    inspection.xray,
  ]);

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
