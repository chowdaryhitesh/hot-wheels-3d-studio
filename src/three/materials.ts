import * as THREE from 'three';
import type { PaintFinish, WindowTint } from '../types/car';

export function createBodyMaterial(
  colorHex: string,
  finish: PaintFinish,
): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(colorHex);

  switch (finish) {
    case 'matte':
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.06,
        roughness: 0.78,
        clearcoat: 0.05,
        clearcoatRoughness: 0.65,
        envMapIntensity: 0.65,
      });

    case 'metallic':
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.76,
        roughness: 0.26,
        clearcoat: 0.92,
        clearcoatRoughness: 0.11,
        reflectivity: 0.95,
        envMapIntensity: 1.35,
      });

    case 'chrome':
      return new THREE.MeshPhysicalMaterial({
        color: color.clone().lerp(new THREE.Color('#ffffff'), 0.28),
        metalness: 0.98,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 1.0,
        envMapIntensity: 1.9,
      });

    case 'pearl':
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.42,
        roughness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.07,
        iridescence: 0.9,
        iridescenceIOR: 1.45,
        iridescenceThicknessRange: [120, 480],
        envMapIntensity: 1.45,
      });

    case 'glossy':
    default:
      return new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.18,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 0.92,
        envMapIntensity: 1.25,
      });
  }
}

export function createWindowMaterial(tint: WindowTint): THREE.MeshPhysicalMaterial {
  switch (tint) {
    case 'transparent':
      return new THREE.MeshPhysicalMaterial({
        color: '#b8d0e8',
        metalness: 0.05,
        roughness: 0.06,
        transmission: 0.72,
        transparent: true,
        opacity: 0.42,
        ior: 1.5,
        reflectivity: 0.9,
        envMapIntensity: 1.4,
        depthWrite: false,
      });

    case 'blue':
      return new THREE.MeshPhysicalMaterial({
        color: '#1b559e',
        metalness: 0.2,
        roughness: 0.07,
        transparent: true,
        opacity: 0.72,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 0.95,
        envMapIntensity: 1.5,
      });

    case 'black':
      return new THREE.MeshPhysicalMaterial({
        color: '#090a0d',
        metalness: 0.35,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 1.0,
        envMapIntensity: 1.65,
      });

    case 'dark':
    default:
      return new THREE.MeshPhysicalMaterial({
        color: '#161b24',
        metalness: 0.18,
        roughness: 0.06,
        transparent: true,
        opacity: 0.82,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 0.95,
        envMapIntensity: 1.5,
      });
  }
}

export const SHARED_MATERIALS = {
  carbon: new THREE.MeshStandardMaterial({
    color: '#1a1c22',
    metalness: 0.25,
    roughness: 0.42,
  }),
  trimBlack: new THREE.MeshStandardMaterial({
    color: '#121318',
    metalness: 0.12,
    roughness: 0.62,
  }),
  glossBlack: new THREE.MeshPhysicalMaterial({
    color: '#0d0e12',
    metalness: 0.25,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  }),
  chrome: new THREE.MeshStandardMaterial({
    color: '#e5e9f0',
    metalness: 0.96,
    roughness: 0.08,
    envMapIntensity: 1.7,
  }),
  gunmetal: new THREE.MeshStandardMaterial({
    color: '#4f5666',
    metalness: 0.82,
    roughness: 0.28,
  }),
  tireRubber: new THREE.MeshStandardMaterial({
    color: '#141518',
    metalness: 0.04,
    roughness: 0.88,
    side: THREE.DoubleSide,
  }),
  interiorDark: new THREE.MeshStandardMaterial({
    color: '#191b22',
    metalness: 0.05,
    roughness: 0.82,
  }),
  interiorAccent: new THREE.MeshStandardMaterial({
    color: '#b51727',
    metalness: 0.08,
    roughness: 0.65,
  }),
  brakeRotor: new THREE.MeshStandardMaterial({
    color: '#7c828f',
    metalness: 0.88,
    roughness: 0.34,
  }),
  caliperRed: new THREE.MeshStandardMaterial({
    color: '#d91628',
    metalness: 0.45,
    roughness: 0.28,
  }),
  wheelWell: new THREE.MeshStandardMaterial({
    color: '#07080a',
    metalness: 0.0,
    roughness: 0.95,
    side: THREE.DoubleSide,
  }),
};
