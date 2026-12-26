import type { CarModelId } from '../types/car';
import type { BodyStation, WheelCutoutSpec } from './automotiveLoft';

export interface RealisticCarBlueprint {
  id: CarModelId;
  name: string;
  bodyStations: BodyStation[];
  cabinStations: BodyStation[];
  arches: WheelCutoutSpec[];
  frontAxleZ: number;
  rearAxleZ: number;
  frontWheelRadius: number;
  rearWheelRadius: number;
  frontWheelWidth: number;
  rearWheelWidth: number;
  trackFrontX: number;
  trackRearX: number;
  lengthMinZ: number;
  lengthMaxZ: number;
  hasMidEngineBay?: boolean;
  hasSharkFin?: boolean;
  hasRearSpareTire?: boolean;
  hasChromeBumpers?: boolean;
  hasHoodVents?: boolean;
  grilleStyle: 'wide' | 'muscle' | 'supercar' | 'suv' | 'classic' | 'racing';
  headlightStyle: 'blade' | 'quad-rect' | 'y-led' | 'suv-block' | 'round-pod' | 'endurance';
  taillightStyle: 'quad' | 'triple-bar' | 'lightbar' | 'vertical' | 'round-twin' | 'blades';
  exhaustStyle: 'dual' | 'quad' | 'center-dual' | 'side-dual';
  headlightPos: { x: number; y: number; z: number; yaw: number; pitch: number };
  taillightPos: { x: number; y: number; z: number };
  grillePos: { y: number; z: number; w: number; h: number };
  mirrorPos: { x: number; y: number; z: number };
  spoilerAnchor: { y: number; z: number; width: number };
  frontBumperAnchor: { y: number; z: number; width: number };
  sideSkirtAnchor: { y: number; zRear: number; zFront: number; xOffset: number };
  roofAnchor: { y: number; z: number; width: number; length: number };
  sideDecal: { zRear: number; zFront: number; yBottom: number; yTop: number };
  hoodDecal: { zStart: number; zEnd: number; width: number };
  roofDecal: { zStart: number; zEnd: number; width: number };
  deckDecal: { zStart: number; zEnd: number; width: number };
  cameraDistance: number;
  cameraTargetY: number;
}

export const CAR_BLUEPRINTS: Record<CarModelId, RealisticCarBlueprint> = {
  // 1. Sports Car — Sleek low-slung German/JDM grand tourer coupe
  sports: {
    id: 'sports',
    name: 'Apex GT-R',
    bodyStations: [
      { z: -2.14, bottomY: 0.25, bottomW: 0.62, midY: 0.5, midW: 0.78, shoulderY: 0.8, shoulderW: 0.7, centerY: 0.83 },
      { z: -1.85, bottomY: 0.21, bottomW: 0.78, midY: 0.52, midW: 0.9, shoulderY: 0.87, shoulderW: 0.82, centerY: 0.9 },
      { z: -1.32, bottomY: 0.19, bottomW: 0.82, midY: 0.54, midW: 0.96, shoulderY: 0.91, shoulderW: 0.85, centerY: 0.92 },
      { z: -0.78, bottomY: 0.19, bottomW: 0.8, midY: 0.52, midW: 0.88, shoulderY: 0.88, shoulderW: 0.82, centerY: 0.9 },
      { z: 0.0, bottomY: 0.19, bottomW: 0.79, midY: 0.51, midW: 0.86, shoulderY: 0.86, shoulderW: 0.8, centerY: 0.88 },
      { z: 0.72, bottomY: 0.19, bottomW: 0.8, midY: 0.5, midW: 0.89, shoulderY: 0.85, shoulderW: 0.82, centerY: 0.87, crownLift: 0.025 },
      { z: 1.32, bottomY: 0.19, bottomW: 0.8, midY: 0.5, midW: 0.93, shoulderY: 0.82, shoulderW: 0.84, centerY: 0.78, crownLift: 0.03 },
      { z: 1.88, bottomY: 0.2, bottomW: 0.74, midY: 0.45, midW: 0.84, shoulderY: 0.68, shoulderW: 0.74, centerY: 0.64, crownLift: 0.02 },
      { z: 2.18, bottomY: 0.21, bottomW: 0.56, midY: 0.39, midW: 0.67, shoulderY: 0.53, shoulderW: 0.58, centerY: 0.52 },
    ],
    cabinStations: [
      { z: -1.52, bottomY: 0.84, bottomW: 0.74, midY: 0.86, midW: 0.74, shoulderY: 0.9, shoulderW: 0.68, centerY: 0.94 },
      { z: -0.68, bottomY: 0.84, bottomW: 0.74, midY: 0.98, midW: 0.7, shoulderY: 1.19, shoulderW: 0.54, centerY: 1.28, crownLift: 0.02 },
      { z: -0.1, bottomY: 0.83, bottomW: 0.74, midY: 1.0, midW: 0.7, shoulderY: 1.22, shoulderW: 0.55, centerY: 1.31, crownLift: 0.025 },
      { z: 0.32, bottomY: 0.82, bottomW: 0.73, midY: 0.98, midW: 0.69, shoulderY: 1.18, shoulderW: 0.53, centerY: 1.26, crownLift: 0.02 },
      { z: 0.92, bottomY: 0.8, bottomW: 0.72, midY: 0.82, midW: 0.71, shoulderY: 0.85, shoulderW: 0.66, centerY: 0.88 },
    ],
    arches: [
      { centerZ: 1.32, centerY: 0.34, radius: 0.4, carveDepth: 0.62 },
      { centerZ: -1.32, centerY: 0.35, radius: 0.415, carveDepth: 0.62 },
    ],
    frontAxleZ: 1.32,
    rearAxleZ: -1.32,
    frontWheelRadius: 0.34,
    rearWheelRadius: 0.355,
    frontWheelWidth: 0.27,
    rearWheelWidth: 0.31,
    trackFrontX: 0.82,
    trackRearX: 0.84,
    lengthMinZ: -2.14,
    lengthMaxZ: 2.18,
    hasHoodVents: true,
    grilleStyle: 'wide',
    headlightStyle: 'blade',
    taillightStyle: 'quad',
    exhaustStyle: 'quad',
    headlightPos: { x: 0.5, y: 0.55, z: 2.12, yaw: 0.24, pitch: 0.22 },
    taillightPos: { x: 0.5, y: 0.68, z: -2.13 },
    grillePos: { y: 0.36, z: 2.2, w: 0.96, h: 0.16 },
    mirrorPos: { x: 0.84, y: 0.91, z: 0.56 },
    spoilerAnchor: { y: 0.86, z: -1.96, width: 1.56 },
    frontBumperAnchor: { y: 0.18, z: 2.0, width: 1.48 },
    sideSkirtAnchor: { y: 0.19, zRear: -0.84, zFront: 0.84, xOffset: 0.81 },
    roofAnchor: { y: 1.31, z: -0.14, width: 0.92, length: 0.72 },
    sideDecal: { zRear: -0.78, zFront: 0.8, yBottom: 0.32, yTop: 0.74 },
    hoodDecal: { zStart: 0.96, zEnd: 2.04, width: 0.44 },
    roofDecal: { zStart: -0.62, zEnd: 0.28, width: 0.42 },
    deckDecal: { zStart: -2.04, zEnd: -1.56, width: 0.44 },
    cameraDistance: 6.2,
    cameraTargetY: 0.66,
  },

  // 2. Muscle Car — Broad-shouldered widebody V8 fastback
  muscle: {
    id: 'muscle',
    name: 'V8 Titan',
    bodyStations: [
      { z: -2.22, bottomY: 0.27, bottomW: 0.74, midY: 0.58, midW: 0.86, shoulderY: 0.9, shoulderW: 0.8, centerY: 0.92 },
      { z: -1.9, bottomY: 0.23, bottomW: 0.83, midY: 0.58, midW: 0.94, shoulderY: 0.94, shoulderW: 0.87, centerY: 0.95 },
      { z: -1.32, bottomY: 0.21, bottomW: 0.85, midY: 0.59, midW: 0.98, shoulderY: 0.96, shoulderW: 0.89, centerY: 0.97 },
      { z: -0.74, bottomY: 0.21, bottomW: 0.82, midY: 0.56, midW: 0.91, shoulderY: 0.93, shoulderW: 0.85, centerY: 0.95 },
      { z: 0.08, bottomY: 0.21, bottomW: 0.82, midY: 0.56, midW: 0.9, shoulderY: 0.92, shoulderW: 0.84, centerY: 0.94 },
      { z: 0.78, bottomY: 0.21, bottomW: 0.82, midY: 0.56, midW: 0.91, shoulderY: 0.92, shoulderW: 0.85, centerY: 0.95, crownLift: 0.055 },
      { z: 1.38, bottomY: 0.21, bottomW: 0.83, midY: 0.56, midW: 0.95, shoulderY: 0.91, shoulderW: 0.87, centerY: 0.93, crownLift: 0.06 },
      { z: 2.02, bottomY: 0.23, bottomW: 0.79, midY: 0.55, midW: 0.89, shoulderY: 0.86, shoulderW: 0.81, centerY: 0.88, crownLift: 0.035 },
      { z: 2.28, bottomY: 0.25, bottomW: 0.68, midY: 0.52, midW: 0.78, shoulderY: 0.78, shoulderW: 0.72, centerY: 0.8 },
    ],
    cabinStations: [
      { z: -1.56, bottomY: 0.9, bottomW: 0.76, midY: 0.93, midW: 0.76, shoulderY: 0.96, shoulderW: 0.7, centerY: 0.98 },
      { z: -0.62, bottomY: 0.9, bottomW: 0.76, midY: 1.05, midW: 0.72, shoulderY: 1.25, shoulderW: 0.58, centerY: 1.33, crownLift: 0.015 },
      { z: -0.02, bottomY: 0.89, bottomW: 0.76, midY: 1.06, midW: 0.72, shoulderY: 1.27, shoulderW: 0.59, centerY: 1.35, crownLift: 0.02 },
      { z: 0.3, bottomY: 0.89, bottomW: 0.75, midY: 1.04, midW: 0.71, shoulderY: 1.24, shoulderW: 0.57, centerY: 1.32, crownLift: 0.015 },
      { z: 0.76, bottomY: 0.88, bottomW: 0.75, midY: 0.9, midW: 0.74, shoulderY: 0.93, shoulderW: 0.69, centerY: 0.95 },
    ],
    arches: [
      { centerZ: 1.38, centerY: 0.34, radius: 0.4, carveDepth: 0.63 },
      { centerZ: -1.32, centerY: 0.385, radius: 0.445, carveDepth: 0.63 },
    ],
    frontAxleZ: 1.38,
    rearAxleZ: -1.32,
    frontWheelRadius: 0.34,
    rearWheelRadius: 0.385,
    frontWheelWidth: 0.26,
    rearWheelWidth: 0.35,
    trackFrontX: 0.83,
    trackRearX: 0.87,
    lengthMinZ: -2.22,
    lengthMaxZ: 2.28,
    hasHoodVents: true,
    grilleStyle: 'muscle',
    headlightStyle: 'quad-rect',
    taillightStyle: 'triple-bar',
    exhaustStyle: 'side-dual',
    headlightPos: { x: 0.56, y: 0.64, z: 2.26, yaw: 0.08, pitch: 0.02 },
    taillightPos: { x: 0.54, y: 0.68, z: -2.21 },
    grillePos: { y: 0.56, z: 2.28, w: 1.06, h: 0.2 },
    mirrorPos: { x: 0.88, y: 0.98, z: 0.44 },
    spoilerAnchor: { y: 0.92, z: -2.08, width: 1.6 },
    frontBumperAnchor: { y: 0.22, z: 2.12, width: 1.62 },
    sideSkirtAnchor: { y: 0.21, zRear: -0.82, zFront: 0.88, xOffset: 0.85 },
    roofAnchor: { y: 1.35, z: -0.16, width: 1.0, length: 0.68 },
    sideDecal: { zRear: -0.78, zFront: 0.86, yBottom: 0.34, yTop: 0.82 },
    hoodDecal: { zStart: 0.84, zEnd: 2.18, width: 0.52 },
    roofDecal: { zStart: -0.56, zEnd: 0.26, width: 0.5 },
    deckDecal: { zStart: -2.14, zEnd: -1.62, width: 0.52 },
    cameraDistance: 6.45,
    cameraTargetY: 0.72,
  },

  // 3. Supercar — Extreme mid-engine wedge exotic with deep side air intakes
  supercar: {
    id: 'supercar',
    name: 'Valkyrie X',
    bodyStations: [
      { z: -2.24, bottomY: 0.23, bottomW: 0.72, midY: 0.54, midW: 0.88, shoulderY: 0.85, shoulderW: 0.78, centerY: 0.88 },
      { z: -1.88, bottomY: 0.19, bottomW: 0.84, midY: 0.54, midW: 0.99, shoulderY: 0.9, shoulderW: 0.88, centerY: 0.92 },
      { z: -1.3, bottomY: 0.16, bottomW: 0.88, midY: 0.52, midW: 1.02, shoulderY: 0.92, shoulderW: 0.9, centerY: 0.9 },
      { z: -0.68, bottomY: 0.16, bottomW: 0.8, midY: 0.48, midW: 0.87, shoulderY: 0.86, shoulderW: 0.84, centerY: 0.86 },
      { z: 0.08, bottomY: 0.16, bottomW: 0.8, midY: 0.46, midW: 0.86, shoulderY: 0.78, shoulderW: 0.82, centerY: 0.78 },
      { z: 0.78, bottomY: 0.16, bottomW: 0.82, midY: 0.46, midW: 0.91, shoulderY: 0.76, shoulderW: 0.84, centerY: 0.72 },
      { z: 1.36, bottomY: 0.16, bottomW: 0.84, midY: 0.44, midW: 0.96, shoulderY: 0.74, shoulderW: 0.86, centerY: 0.65 },
      { z: 1.94, bottomY: 0.17, bottomW: 0.76, midY: 0.36, midW: 0.84, shoulderY: 0.56, shoulderW: 0.72, centerY: 0.49 },
      { z: 2.28, bottomY: 0.17, bottomW: 0.52, midY: 0.28, midW: 0.62, shoulderY: 0.4, shoulderW: 0.52, centerY: 0.38 },
    ],
    cabinStations: [
      { z: -1.36, bottomY: 0.8, bottomW: 0.7, midY: 0.82, midW: 0.7, shoulderY: 0.86, shoulderW: 0.62, centerY: 0.92 },
      { z: -0.38, bottomY: 0.78, bottomW: 0.72, midY: 0.92, midW: 0.68, shoulderY: 1.11, shoulderW: 0.5, centerY: 1.19, crownLift: 0.025 },
      { z: 0.12, bottomY: 0.76, bottomW: 0.72, midY: 0.92, midW: 0.67, shoulderY: 1.12, shoulderW: 0.5, centerY: 1.2, crownLift: 0.025 },
      { z: 0.48, bottomY: 0.73, bottomW: 0.7, midY: 0.88, midW: 0.65, shoulderY: 1.04, shoulderW: 0.48, centerY: 1.1, crownLift: 0.015 },
      { z: 1.18, bottomY: 0.66, bottomW: 0.68, midY: 0.68, midW: 0.66, shoulderY: 0.71, shoulderW: 0.6, centerY: 0.73 },
    ],
    arches: [
      { centerZ: 1.36, centerY: 0.32, radius: 0.37, carveDepth: 0.66 },
      { centerZ: -1.3, centerY: 0.365, radius: 0.425, carveDepth: 0.66 },
    ],
    frontAxleZ: 1.36,
    rearAxleZ: -1.3,
    frontWheelRadius: 0.32,
    rearWheelRadius: 0.365,
    frontWheelWidth: 0.28,
    rearWheelWidth: 0.36,
    trackFrontX: 0.88,
    trackRearX: 0.91,
    lengthMinZ: -2.24,
    lengthMaxZ: 2.28,
    hasMidEngineBay: true,
    hasHoodVents: true,
    grilleStyle: 'supercar',
    headlightStyle: 'y-led',
    taillightStyle: 'lightbar',
    exhaustStyle: 'center-dual',
    headlightPos: { x: 0.5, y: 0.49, z: 2.1, yaw: 0.36, pitch: 0.26 },
    taillightPos: { x: 0.0, y: 0.71, z: -2.22 },
    grillePos: { y: 0.28, z: 2.28, w: 0.98, h: 0.14 },
    mirrorPos: { x: 0.89, y: 0.82, z: 0.74 },
    spoilerAnchor: { y: 0.88, z: -2.02, width: 1.72 },
    frontBumperAnchor: { y: 0.16, z: 2.08, width: 1.48 },
    sideSkirtAnchor: { y: 0.16, zRear: -0.78, zFront: 0.86, xOffset: 0.85 },
    roofAnchor: { y: 1.2, z: -0.04, width: 0.82, length: 0.62 },
    sideDecal: { zRear: -0.78, zFront: 0.84, yBottom: 0.27, yTop: 0.66 },
    hoodDecal: { zStart: 1.2, zEnd: 2.12, width: 0.42 },
    roofDecal: { zStart: -0.34, zEnd: 0.42, width: 0.38 },
    deckDecal: { zStart: -2.14, zEnd: -1.48, width: 0.4 },
    cameraDistance: 6.45,
    cameraTargetY: 0.6,
  },

  // 4. SUV — Sculpted modern luxury off-road flagship
  suv: {
    id: 'suv',
    name: 'Terra Ridge',
    bodyStations: [
      { z: -2.16, bottomY: 0.42, bottomW: 0.78, midY: 0.78, midW: 0.88, shoulderY: 1.14, shoulderW: 0.84, centerY: 1.16 },
      { z: -1.85, bottomY: 0.36, bottomW: 0.85, midY: 0.78, midW: 0.94, shoulderY: 1.17, shoulderW: 0.89, centerY: 1.19 },
      { z: -1.3, bottomY: 0.35, bottomW: 0.87, midY: 0.78, midW: 0.98, shoulderY: 1.18, shoulderW: 0.91, centerY: 1.2 },
      { z: -0.6, bottomY: 0.34, bottomW: 0.86, midY: 0.78, midW: 0.93, shoulderY: 1.18, shoulderW: 0.9, centerY: 1.2 },
      { z: 0.3, bottomY: 0.34, bottomW: 0.86, midY: 0.78, midW: 0.93, shoulderY: 1.17, shoulderW: 0.9, centerY: 1.19 },
      { z: 0.96, bottomY: 0.34, bottomW: 0.86, midY: 0.78, midW: 0.94, shoulderY: 1.16, shoulderW: 0.89, centerY: 1.19, crownLift: 0.03 },
      { z: 1.38, bottomY: 0.35, bottomW: 0.87, midY: 0.78, midW: 0.98, shoulderY: 1.15, shoulderW: 0.89, centerY: 1.18, crownLift: 0.03 },
      { z: 1.98, bottomY: 0.38, bottomW: 0.82, midY: 0.76, midW: 0.9, shoulderY: 1.07, shoulderW: 0.83, centerY: 1.11, crownLift: 0.02 },
      { z: 2.22, bottomY: 0.42, bottomW: 0.72, midY: 0.74, midW: 0.8, shoulderY: 0.98, shoulderW: 0.74, centerY: 1.01 },
    ],
    cabinStations: [
      { z: -2.02, bottomY: 1.14, bottomW: 0.82, midY: 1.2, midW: 0.82, shoulderY: 1.72, shoulderW: 0.72, centerY: 1.82, crownLift: 0.02 },
      { z: -1.8, bottomY: 1.14, bottomW: 0.84, midY: 1.44, midW: 0.8, shoulderY: 1.78, shoulderW: 0.73, centerY: 1.86, crownLift: 0.02 },
      { z: -0.6, bottomY: 1.14, bottomW: 0.85, midY: 1.46, midW: 0.8, shoulderY: 1.8, shoulderW: 0.74, centerY: 1.88, crownLift: 0.025 },
      { z: 0.38, bottomY: 1.14, bottomW: 0.84, midY: 1.44, midW: 0.79, shoulderY: 1.77, shoulderW: 0.72, centerY: 1.85, crownLift: 0.02 },
      { z: 0.98, bottomY: 1.13, bottomW: 0.82, midY: 1.15, midW: 0.81, shoulderY: 1.19, shoulderW: 0.76, centerY: 1.21 },
    ],
    arches: [
      { centerZ: 1.38, centerY: 0.44, radius: 0.51, carveDepth: 0.66 },
      { centerZ: -1.3, centerY: 0.44, radius: 0.51, carveDepth: 0.66 },
    ],
    frontAxleZ: 1.38,
    rearAxleZ: -1.3,
    frontWheelRadius: 0.44,
    rearWheelRadius: 0.44,
    frontWheelWidth: 0.33,
    rearWheelWidth: 0.33,
    trackFrontX: 0.87,
    trackRearX: 0.87,
    lengthMinZ: -2.16,
    lengthMaxZ: 2.22,
    hasRearSpareTire: true,
    grilleStyle: 'suv',
    headlightStyle: 'suv-block',
    taillightStyle: 'vertical',
    exhaustStyle: 'dual',
    headlightPos: { x: 0.6, y: 0.87, z: 2.18, yaw: 0.14, pitch: 0 },
    taillightPos: { x: 0.71, y: 0.95, z: -2.15 },
    grillePos: { y: 0.79, z: 2.23, w: 0.94, h: 0.34 },
    mirrorPos: { x: 0.96, y: 1.26, z: 0.66 },
    spoilerAnchor: { y: 1.84, z: -1.94, width: 1.46 },
    frontBumperAnchor: { y: 0.36, z: 2.02, width: 1.68 },
    sideSkirtAnchor: { y: 0.34, zRear: -0.7, zFront: 0.78, xOffset: 0.89 },
    roofAnchor: { y: 1.88, z: -0.72, width: 1.22, length: 1.88 },
    sideDecal: { zRear: -0.68, zFront: 0.78, yBottom: 0.52, yTop: 1.06 },
    hoodDecal: { zStart: 1.04, zEnd: 2.08, width: 0.58 },
    roofDecal: { zStart: -1.72, zEnd: 0.3, width: 0.56 },
    deckDecal: { zStart: -2.02, zEnd: -1.8, width: 0.56 },
    cameraDistance: 6.95,
    cameraTargetY: 0.98,
  },

  // 5. Classic Vintage GT — Flowing 1960s European teardrop grand tourer
  classic: {
    id: 'classic',
    name: 'Velvet 67',
    bodyStations: [
      { z: -2.12, bottomY: 0.32, bottomW: 0.5, midY: 0.5, midW: 0.64, shoulderY: 0.72, shoulderW: 0.56, centerY: 0.75 },
      { z: -1.8, bottomY: 0.26, bottomW: 0.68, midY: 0.54, midW: 0.82, shoulderY: 0.84, shoulderW: 0.74, centerY: 0.86 },
      { z: -1.26, bottomY: 0.24, bottomW: 0.76, midY: 0.58, midW: 0.9, shoulderY: 0.9, shoulderW: 0.8, centerY: 0.91 },
      { z: -0.68, bottomY: 0.23, bottomW: 0.73, midY: 0.52, midW: 0.8, shoulderY: 0.82, shoulderW: 0.74, centerY: 0.85 },
      { z: 0.14, bottomY: 0.23, bottomW: 0.72, midY: 0.51, midW: 0.79, shoulderY: 0.82, shoulderW: 0.73, centerY: 0.86, crownLift: 0.03 },
      { z: 0.8, bottomY: 0.23, bottomW: 0.73, midY: 0.54, midW: 0.84, shoulderY: 0.86, shoulderW: 0.77, centerY: 0.88, crownLift: 0.04 },
      { z: 1.32, bottomY: 0.24, bottomW: 0.74, midY: 0.56, midW: 0.88, shoulderY: 0.89, shoulderW: 0.8, centerY: 0.84, crownLift: 0.04 },
      { z: 1.9, bottomY: 0.28, bottomW: 0.64, midY: 0.52, midW: 0.76, shoulderY: 0.78, shoulderW: 0.66, centerY: 0.74, crownLift: 0.025 },
      { z: 2.18, bottomY: 0.34, bottomW: 0.44, midY: 0.48, midW: 0.56, shoulderY: 0.64, shoulderW: 0.48, centerY: 0.62 },
    ],
    cabinStations: [
      { z: -1.36, bottomY: 0.82, bottomW: 0.66, midY: 0.86, midW: 0.65, shoulderY: 0.89, shoulderW: 0.6, centerY: 0.92 },
      { z: -0.58, bottomY: 0.82, bottomW: 0.68, midY: 0.98, midW: 0.63, shoulderY: 1.2, shoulderW: 0.5, centerY: 1.3, crownLift: 0.03 },
      { z: -0.1, bottomY: 0.82, bottomW: 0.68, midY: 1.0, midW: 0.63, shoulderY: 1.22, shoulderW: 0.51, centerY: 1.32, crownLift: 0.03 },
      { z: 0.24, bottomY: 0.82, bottomW: 0.67, midY: 0.98, midW: 0.62, shoulderY: 1.18, shoulderW: 0.49, centerY: 1.28, crownLift: 0.02 },
      { z: 0.72, bottomY: 0.82, bottomW: 0.66, midY: 0.84, midW: 0.65, shoulderY: 0.86, shoulderW: 0.6, centerY: 0.89 },
    ],
    arches: [
      { centerZ: 1.32, centerY: 0.35, radius: 0.405, carveDepth: 0.6 },
      { centerZ: -1.26, centerY: 0.36, radius: 0.415, carveDepth: 0.6 },
    ],
    frontAxleZ: 1.32,
    rearAxleZ: -1.26,
    frontWheelRadius: 0.35,
    rearWheelRadius: 0.36,
    frontWheelWidth: 0.22,
    rearWheelWidth: 0.24,
    trackFrontX: 0.78,
    trackRearX: 0.79,
    lengthMinZ: -2.12,
    lengthMaxZ: 2.18,
    hasChromeBumpers: true,
    grilleStyle: 'classic',
    headlightStyle: 'round-pod',
    taillightStyle: 'round-twin',
    exhaustStyle: 'dual',
    headlightPos: { x: 0.49, y: 0.62, z: 2.08, yaw: 0.1, pitch: 0.04 },
    taillightPos: { x: 0.48, y: 0.62, z: -2.06 },
    grillePos: { y: 0.48, z: 2.21, w: 0.7, h: 0.18 },
    mirrorPos: { x: 0.78, y: 0.9, z: 0.54 },
    spoilerAnchor: { y: 0.81, z: -1.86, width: 1.28 },
    frontBumperAnchor: { y: 0.28, z: 1.98, width: 1.32 },
    sideSkirtAnchor: { y: 0.23, zRear: -0.74, zFront: 0.8, xOffset: 0.76 },
    roofAnchor: { y: 1.32, z: -0.18, width: 0.86, length: 0.64 },
    sideDecal: { zRear: -0.72, zFront: 0.76, yBottom: 0.36, yTop: 0.74 },
    hoodDecal: { zStart: 0.76, zEnd: 2.02, width: 0.38 },
    roofDecal: { zStart: -0.52, zEnd: 0.22, width: 0.36 },
    deckDecal: { zStart: -1.96, zEnd: -1.42, width: 0.38 },
    cameraDistance: 6.3,
    cameraTargetY: 0.68,
  },

  // 6. Racing Prototype — Ultra-low Le Mans endurance hypercar
  racing: {
    id: 'racing',
    name: 'Formula Strike',
    bodyStations: [
      { z: -2.3, bottomY: 0.19, bottomW: 0.78, midY: 0.52, midW: 0.94, shoulderY: 0.84, shoulderW: 0.86, centerY: 0.86 },
      { z: -1.88, bottomY: 0.15, bottomW: 0.88, midY: 0.5, midW: 1.0, shoulderY: 0.88, shoulderW: 0.92, centerY: 0.88 },
      { z: -1.36, bottomY: 0.13, bottomW: 0.9, midY: 0.48, midW: 1.02, shoulderY: 0.89, shoulderW: 0.94, centerY: 0.85 },
      { z: -0.74, bottomY: 0.13, bottomW: 0.76, midY: 0.42, midW: 0.84, shoulderY: 0.76, shoulderW: 0.78, centerY: 0.78 },
      { z: 0.12, bottomY: 0.13, bottomW: 0.76, midY: 0.41, midW: 0.82, shoulderY: 0.72, shoulderW: 0.76, centerY: 0.7 },
      { z: 0.84, bottomY: 0.13, bottomW: 0.84, midY: 0.42, midW: 0.92, shoulderY: 0.74, shoulderW: 0.84, centerY: 0.64 },
      { z: 1.44, bottomY: 0.13, bottomW: 0.88, midY: 0.44, midW: 0.99, shoulderY: 0.79, shoulderW: 0.88, centerY: 0.56, crownLift: 0.03 },
      { z: 2.02, bottomY: 0.13, bottomW: 0.82, midY: 0.34, midW: 0.88, shoulderY: 0.56, shoulderW: 0.78, centerY: 0.42 },
      { z: 2.38, bottomY: 0.14, bottomW: 0.68, midY: 0.24, midW: 0.74, shoulderY: 0.36, shoulderW: 0.64, centerY: 0.32 },
    ],
    cabinStations: [
      { z: -1.06, bottomY: 0.72, bottomW: 0.52, midY: 0.76, midW: 0.5, shoulderY: 0.82, shoulderW: 0.42, centerY: 0.88 },
      { z: -0.34, bottomY: 0.7, bottomW: 0.58, midY: 0.88, midW: 0.54, shoulderY: 1.07, shoulderW: 0.39, centerY: 1.15, crownLift: 0.025 },
      { z: 0.14, bottomY: 0.66, bottomW: 0.58, midY: 0.86, midW: 0.54, shoulderY: 1.06, shoulderW: 0.39, centerY: 1.14, crownLift: 0.025 },
      { z: 0.46, bottomY: 0.64, bottomW: 0.56, midY: 0.82, midW: 0.52, shoulderY: 0.98, shoulderW: 0.38, centerY: 1.05, crownLift: 0.015 },
      { z: 1.06, bottomY: 0.6, bottomW: 0.54, midY: 0.62, midW: 0.52, shoulderY: 0.65, shoulderW: 0.48, centerY: 0.67 },
    ],
    arches: [
      { centerZ: 1.44, centerY: 0.33, radius: 0.38, carveDepth: 0.66 },
      { centerZ: -1.36, centerY: 0.36, radius: 0.415, carveDepth: 0.66 },
    ],
    frontAxleZ: 1.44,
    rearAxleZ: -1.36,
    frontWheelRadius: 0.33,
    rearWheelRadius: 0.36,
    frontWheelWidth: 0.34,
    rearWheelWidth: 0.39,
    trackFrontX: 0.85,
    trackRearX: 0.88,
    lengthMinZ: -2.3,
    lengthMaxZ: 2.38,
    hasMidEngineBay: true,
    hasSharkFin: true,
    grilleStyle: 'racing',
    headlightStyle: 'endurance',
    taillightStyle: 'blades',
    exhaustStyle: 'center-dual',
    headlightPos: { x: 0.62, y: 0.53, z: 2.04, yaw: 0.25, pitch: 0.32 },
    taillightPos: { x: 0.72, y: 0.57, z: -2.28 },
    grillePos: { y: 0.25, z: 2.35, w: 1.18, h: 0.14 },
    mirrorPos: { x: 0.84, y: 0.78, z: 0.74 },
    spoilerAnchor: { y: 0.86, z: -2.14, width: 1.82 },
    frontBumperAnchor: { y: 0.13, z: 2.2, width: 1.66 },
    sideSkirtAnchor: { y: 0.13, zRear: -0.8, zFront: 0.9, xOffset: 0.83 },
    roofAnchor: { y: 1.15, z: -0.02, width: 0.62, length: 0.56 },
    sideDecal: { zRear: -0.78, zFront: 0.88, yBottom: 0.24, yTop: 0.64 },
    hoodDecal: { zStart: 1.12, zEnd: 2.24, width: 0.42 },
    roofDecal: { zStart: -0.3, zEnd: 0.4, width: 0.34 },
    deckDecal: { zStart: -2.18, zEnd: -1.16, width: 0.42 },
    cameraDistance: 6.65,
    cameraTargetY: 0.56,
  },
};

export const CAR_BLUEPRINT_LIST = Object.values(CAR_BLUEPRINTS);
