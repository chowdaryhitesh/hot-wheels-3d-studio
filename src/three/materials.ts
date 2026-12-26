import * as THREE from 'three';
import type { PaintFinish, WindowTint } from '../types/car';
import { getProceduralTextures } from './proceduralTextures';

export interface BodyMaterialOverrides {
  clearcoat?: number | null;
  metallic?: number | null;
  roughness?: number | null;
  xray?: boolean;
  wireframe?: boolean;
}

export interface WindowMaterialOverrides {
  opacity?: number | null;
  wireframe?: boolean;
}

export function createBodyMaterial(
  colorHex: string,
  finish: PaintFinish,
  overrides?: BodyMaterialOverrides,
): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(colorHex);
  const tex = getProceduralTextures();

  let mat: THREE.MeshPhysicalMaterial;

  switch (finish) {
    case 'matte':
      mat = new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.08,
        roughness: 0.72,
        clearcoat: 0.08,
        clearcoatRoughness: 0.58,
        envMapIntensity: 0.72,
      });
      break;

    case 'metallic':
      mat = new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.82,
        roughness: 0.24,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        bumpMap: tex?.metallicFlakeBump ?? null,
        bumpScale: 0.0028,
        reflectivity: 0.98,
        envMapIntensity: 1.55,
      });
      break;

    case 'chrome':
      mat = new THREE.MeshPhysicalMaterial({
        color: color.clone().lerp(new THREE.Color('#ffffff'), 0.28),
        metalness: 0.98,
        roughness: 0.045,
        clearcoat: 1.0,
        clearcoatRoughness: 0.025,
        reflectivity: 1.0,
        envMapIntensity: 2.05,
      });
      break;

    case 'pearl':
      mat = new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.48,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.055,
        bumpMap: tex?.metallicFlakeBump ?? null,
        bumpScale: 0.002,
        iridescence: 0.95,
        iridescenceIOR: 1.48,
        iridescenceThicknessRange: [140, 500],
        envMapIntensity: 1.6,
      });
      break;

    case 'glossy':
    default:
      mat = new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.22,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 0.96,
        envMapIntensity: 1.4,
      });
      break;
  }

  if (overrides?.clearcoat !== null && overrides?.clearcoat !== undefined) {
    mat.clearcoat = overrides.clearcoat;
  }
  if (overrides?.metallic !== null && overrides?.metallic !== undefined) {
    mat.metalness = overrides.metallic;
  }
  if (overrides?.roughness !== null && overrides?.roughness !== undefined) {
    mat.roughness = overrides.roughness;
  }
  if (overrides?.xray) {
    mat.transparent = true;
    mat.opacity = 0.22;
    mat.depthWrite = false;
    mat.side = THREE.DoubleSide;
  }
  if (overrides?.wireframe) {
    mat.wireframe = true;
  }

  return mat;
}

export function createWindowMaterial(
  tint: WindowTint,
  overrides?: WindowMaterialOverrides,
): THREE.MeshPhysicalMaterial {
  let mat: THREE.MeshPhysicalMaterial;

  switch (tint) {
    case 'transparent':
      mat = new THREE.MeshPhysicalMaterial({
        color: '#bdd4eb',
        metalness: 0.08,
        roughness: 0.04,
        transparent: true,
        opacity: 0.34,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        reflectivity: 0.95,
        envMapIntensity: 1.65,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      break;

    case 'blue':
      mat = new THREE.MeshPhysicalMaterial({
        color: '#1b559e',
        metalness: 0.24,
        roughness: 0.05,
        transparent: true,
        opacity: 0.68,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.98,
        envMapIntensity: 1.75,
        side: THREE.DoubleSide,
      });
      break;

    case 'black':
      mat = new THREE.MeshPhysicalMaterial({
        color: '#07080b',
        metalness: 0.38,
        roughness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        reflectivity: 1.0,
        envMapIntensity: 1.85,
        side: THREE.DoubleSide,
      });
      break;

    case 'dark':
    default:
      mat = new THREE.MeshPhysicalMaterial({
        color: '#11161e',
        metalness: 0.22,
        roughness: 0.045,
        transparent: true,
        opacity: 0.78,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.98,
        envMapIntensity: 1.75,
        side: THREE.DoubleSide,
      });
      break;
  }

  if (overrides?.opacity !== null && overrides?.opacity !== undefined) {
    mat.opacity = overrides.opacity;
    mat.transparent = overrides.opacity < 0.99;
    mat.depthWrite = overrides.opacity >= 0.95;
  }
  if (overrides?.wireframe) {
    mat.wireframe = true;
  }

  return mat;
}

let cachedShared: ReturnType<typeof createSharedMaterials> | null = null;

function createSharedMaterials() {
  const tex = getProceduralTextures();
  return {
    carbon: new THREE.MeshPhysicalMaterial({
      color: '#d4d8df',
      map: tex?.carbonMap ?? null,
      bumpMap: tex?.carbonBump ?? null,
      bumpScale: 0.008,
      metalness: 0.35,
      roughness: 0.28,
      clearcoat: 0.75,
      clearcoatRoughness: 0.14,
    }),
    grille: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: tex?.grilleMap ?? null,
      bumpMap: tex?.grilleAlpha ?? null,
      bumpScale: 0.025,
      metalness: 0.45,
      roughness: 0.55,
    }),
    trimBlack: new THREE.MeshStandardMaterial({
      color: '#13151a',
      metalness: 0.16,
      roughness: 0.58,
    }),
    glossBlack: new THREE.MeshPhysicalMaterial({
      color: '#0b0c10',
      metalness: 0.3,
      roughness: 0.11,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#ebeff5',
      metalness: 0.98,
      roughness: 0.06,
      envMapIntensity: 1.9,
      side: THREE.DoubleSide,
    }),
    gunmetal: new THREE.MeshStandardMaterial({
      color: '#4e5563',
      metalness: 0.86,
      roughness: 0.22,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
    }),
    tireRubber: new THREE.MeshStandardMaterial({
      color: '#16171a',
      bumpMap: tex?.tireTreadBump ?? null,
      bumpScale: 0.02,
      metalness: 0.05,
      roughness: 0.86,
      side: THREE.DoubleSide,
    }),
    tireSidewall: new THREE.MeshStandardMaterial({
      color: '#181a1f',
      metalness: 0.04,
      roughness: 0.78,
      side: THREE.DoubleSide,
    }),
    interiorLeather: new THREE.MeshStandardMaterial({
      color: '#1e2026',
      metalness: 0.08,
      roughness: 0.68,
    }),
    interiorAccent: new THREE.MeshStandardMaterial({
      color: '#b51828',
      metalness: 0.1,
      roughness: 0.55,
    }),
    brakeRotor: new THREE.MeshStandardMaterial({
      color: '#e5e7eb',
      map: tex?.rotorMap ?? null,
      bumpMap: tex?.rotorMap ?? null,
      bumpScale: 0.015,
      metalness: 0.88,
      roughness: 0.32,
    }),
    caliperRed: new THREE.MeshPhysicalMaterial({
      color: '#dc1a2d',
      metalness: 0.45,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
    caliperGold: new THREE.MeshPhysicalMaterial({
      color: '#d49d2a',
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    }),
    headlightGlass: new THREE.MeshPhysicalMaterial({
      color: '#f0f7ff',
      metalness: 0.05,
      roughness: 0.03,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.8,
      depthWrite: false,
    }),
    wheelWell: new THREE.MeshStandardMaterial({
      color: '#050608',
      metalness: 0.0,
      roughness: 0.98,
      side: THREE.DoubleSide,
    }),
    licensePlate: new THREE.MeshStandardMaterial({
      map: tex?.plateMap ?? null,
      color: tex?.plateMap ? '#ffffff' : '#1f232d',
      metalness: 0.25,
      roughness: 0.4,
    }),
    dashScreen: new THREE.MeshStandardMaterial({
      map: tex?.dashScreenMap ?? null,
      emissiveMap: tex?.dashScreenMap ?? null,
      emissive: '#ffffff',
      emissiveIntensity: 0.85,
      roughness: 0.15,
    }),
  };
}

export function getSharedMaterials() {
  if (!cachedShared) {
    cachedShared = createSharedMaterials();
  }
  return cachedShared;
}

export const SHARED_MATERIALS = new Proxy({} as ReturnType<typeof createSharedMaterials>, {
  get(_target, prop: keyof ReturnType<typeof createSharedMaterials>) {
    return getSharedMaterials()[prop];
  },
});
