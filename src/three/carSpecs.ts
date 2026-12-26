import type { CarModelId } from '../types/car';

export interface Pt2 {
  z: number;
  y: number;
}

export interface CarSpec {
  id: CarModelId;
  name: string;
  bodyWidth: number;
  bevelThickness: number;
  bevelSize: number;
  lowerGroundClearance: number;
  frontAxleZ: number;
  rearAxleZ: number;
  frontWheelRadius: number;
  rearWheelRadius: number;
  frontWheelWidth: number;
  rearWheelWidth: number;
  trackHalfWidthFront: number;
  trackHalfWidthRear: number;
  archGap: number;
  lengthMinZ: number;
  lengthMaxZ: number;
  /** Lower body silhouette outer curve from rear-bottom -> rear -> roof/hood -> front -> front-bottom (without wheel arches). */
  bodyProfile: Pt2[];
  /** Key points of cabin greenhouse sitting above beltline. */
  cabin: {
    rearBaseZ: number;
    rearTopZ: number;
    frontTopZ: number;
    frontBaseZ: number;
    baseY: number;
    topY: number;
    width: number;
    tumblehome: number;
  };
  /** Nose/tail X taper ratio (0..1, 1 = no taper). Applied past axle lines. */
  noseTaper: number;
  tailTaper: number;
  /** Subtle extra height hood dome bulge. */
  hoodBulge: { zStart: number; zEnd: number; yBase: number; height: number; width: number } | null;
  hasMidEngineBay?: boolean;
  hasSharkFin?: boolean;
  hasRearSpareTire?: boolean;
  hasPontoonFenders?: boolean;
  hasChromeBumpers?: boolean;
  grilleStyle: 'wide' | 'muscle' | 'supercar' | 'suv' | 'classic' | 'racing';
  headlightStyle: 'blade' | 'quad-rect' | 'y-led' | 'suv-block' | 'round-pod' | 'endurance';
  taillightStyle: 'quad' | 'triple-bar' | 'lightbar' | 'vertical' | 'round-twin' | 'blades';
  exhaustStyle: 'dual' | 'quad' | 'center-dual' | 'side-dual';
  mirrorPos: { x: number; y: number; z: number };
  headlightY: number;
  headlightZ: number;
  headlightX: number;
  taillightY: number;
  taillightZ: number;
  taillightX: number;
  spoilerAnchor: { y: number; z: number; width: number };
  frontBumperAnchor: { y: number; z: number; width: number };
  sideSkirtAnchor: { y: number; zRear: number; zFront: number; xOffset: number };
  roofAnchor: { y: number; z: number; width: number; length: number };
  sideDecalBounds: { zRear: number; zFront: number; yBottom: number; yTop: number };
  hoodStripeSpan: { zStart: number; zEnd: number; yStart: number; yEnd: number; width: number };
  deckStripeSpan: { zStart: number; zEnd: number; yStart: number; yEnd: number; width: number };
  cameraDistance: number;
  cameraTargetY: number;
}

export const CAR_SPECS: Record<CarModelId, CarSpec> = {
  sports: {
    id: 'sports',
    name: 'Apex GT-R',
    bodyWidth: 1.66,
    bevelThickness: 0.085,
    bevelSize: 0.045,
    lowerGroundClearance: 0.2,
    frontAxleZ: 1.32,
    rearAxleZ: -1.32,
    frontWheelRadius: 0.34,
    rearWheelRadius: 0.35,
    frontWheelWidth: 0.27,
    rearWheelWidth: 0.31,
    trackHalfWidthFront: 0.81,
    trackHalfWidthRear: 0.83,
    archGap: 0.055,
    lengthMinZ: -2.18,
    lengthMaxZ: 2.24,
    bodyProfile: [
      { z: -2.16, y: 0.26 },
      { z: -2.18, y: 0.56 },
      { z: -2.1, y: 0.84 },
      { z: -1.85, y: 0.9 },
      { z: -1.42, y: 0.91 },
      { z: -0.78, y: 0.86 },
      { z: 0.62, y: 0.84 },
      { z: 1.38, y: 0.78 },
      { z: 1.94, y: 0.64 },
      { z: 2.21, y: 0.49 },
      { z: 2.24, y: 0.28 },
      { z: 2.12, y: 0.2 },
    ],
    cabin: {
      rearBaseZ: -1.56,
      rearTopZ: -0.58,
      frontTopZ: 0.22,
      frontBaseZ: 0.96,
      baseY: 0.83,
      topY: 1.29,
      width: 1.4,
      tumblehome: 0.19,
    },
    noseTaper: 0.84,
    tailTaper: 0.88,
    hoodBulge: { zStart: 0.96, zEnd: 1.88, yBase: 0.76, height: 0.055, width: 0.64 },
    grilleStyle: 'wide',
    headlightStyle: 'blade',
    taillightStyle: 'quad',
    exhaustStyle: 'quad',
    mirrorPos: { x: 0.9, y: 0.91, z: 0.62 },
    headlightY: 0.44,
    headlightZ: 2.24,
    headlightX: 0.56,
    taillightY: 0.67,
    taillightZ: -2.14,
    taillightX: 0.56,
    spoilerAnchor: { y: 0.89, z: -1.96, width: 1.54 },
    frontBumperAnchor: { y: 0.21, z: 2.06, width: 1.52 },
    sideSkirtAnchor: { y: 0.21, zRear: -0.9, zFront: 0.9, xOffset: 0.81 },
    roofAnchor: { y: 1.29, z: -0.18, width: 1.0, length: 0.78 },
    sideDecalBounds: { zRear: -0.84, zFront: 0.84, yBottom: 0.31, yTop: 0.75 },
    hoodStripeSpan: { zStart: 0.96, zEnd: 2.06, yStart: 0.84, yEnd: 0.58, width: 0.48 },
    deckStripeSpan: { zStart: -2.06, zEnd: -1.5, yStart: 0.87, yEnd: 0.91, width: 0.48 },
    cameraDistance: 6.45,
    cameraTargetY: 0.66,
  },

  muscle: {
    id: 'muscle',
    name: 'V8 Titan',
    bodyWidth: 1.76,
    bevelThickness: 0.07,
    bevelSize: 0.04,
    lowerGroundClearance: 0.22,
    frontAxleZ: 1.38,
    rearAxleZ: -1.32,
    frontWheelRadius: 0.34,
    rearWheelRadius: 0.385,
    frontWheelWidth: 0.26,
    rearWheelWidth: 0.35,
    trackHalfWidthFront: 0.82,
    trackHalfWidthRear: 0.86,
    archGap: 0.055,
    lengthMinZ: -2.26,
    lengthMaxZ: 2.34,
    bodyProfile: [
      { z: -2.24, y: 0.29 },
      { z: -2.26, y: 0.76 },
      { z: -2.14, y: 0.92 },
      { z: -1.56, y: 0.96 },
      { z: -0.85, y: 0.94 },
      { z: 0.45, y: 0.92 },
      { z: 1.55, y: 0.91 },
      { z: 2.2, y: 0.86 },
      { z: 2.34, y: 0.72 },
      { z: 2.32, y: 0.3 },
      { z: 2.18, y: 0.22 },
    ],
    cabin: {
      rearBaseZ: -1.58,
      rearTopZ: -0.58,
      frontTopZ: 0.12,
      frontBaseZ: 0.72,
      baseY: 0.9,
      topY: 1.34,
      width: 1.48,
      tumblehome: 0.16,
    },
    noseTaper: 0.92,
    tailTaper: 0.93,
    hoodBulge: { zStart: 0.76, zEnd: 2.02, yBase: 0.9, height: 0.11, width: 0.68 },
    grilleStyle: 'muscle',
    headlightStyle: 'quad-rect',
    taillightStyle: 'triple-bar',
    exhaustStyle: 'side-dual',
    mirrorPos: { x: 0.95, y: 0.97, z: 0.44 },
    headlightY: 0.64,
    headlightZ: 2.27,
    headlightX: 0.6,
    taillightY: 0.67,
    taillightZ: -2.24,
    taillightX: 0.56,
    spoilerAnchor: { y: 0.93, z: -2.1, width: 1.64 },
    frontBumperAnchor: { y: 0.23, z: 2.18, width: 1.68 },
    sideSkirtAnchor: { y: 0.22, zRear: -0.84, zFront: 0.94, xOffset: 0.85 },
    roofAnchor: { y: 1.34, z: -0.2, width: 1.06, length: 0.68 },
    sideDecalBounds: { zRear: -0.84, zFront: 0.9, yBottom: 0.34, yTop: 0.84 },
    hoodStripeSpan: { zStart: 0.78, zEnd: 2.18, yStart: 0.96, yEnd: 0.9, width: 0.58 },
    deckStripeSpan: { zStart: -2.16, zEnd: -1.62, yStart: 0.93, yEnd: 0.97, width: 0.58 },
    cameraDistance: 6.75,
    cameraTargetY: 0.7,
  },

  supercar: {
    id: 'supercar',
    name: 'Valkyrie X',
    bodyWidth: 1.84,
    bevelThickness: 0.085,
    bevelSize: 0.05,
    lowerGroundClearance: 0.16,
    frontAxleZ: 1.36,
    rearAxleZ: -1.32,
    frontWheelRadius: 0.31,
    rearWheelRadius: 0.365,
    frontWheelWidth: 0.28,
    rearWheelWidth: 0.36,
    trackHalfWidthFront: 0.87,
    trackHalfWidthRear: 0.9,
    archGap: 0.04,
    lengthMinZ: -2.26,
    lengthMaxZ: 2.32,
    bodyProfile: [
      { z: -2.22, y: 0.24 },
      { z: -2.26, y: 0.62 },
      { z: -2.16, y: 0.88 },
      { z: -1.6, y: 0.92 },
      { z: -0.95, y: 0.88 },
      { z: 0.35, y: 0.8 },
      { z: 1.36, y: 0.78 },
      { z: 1.88, y: 0.62 },
      { z: 2.24, y: 0.41 },
      { z: 2.32, y: 0.24 },
      { z: 2.15, y: 0.16 },
    ],
    cabin: {
      rearBaseZ: -1.42,
      rearTopZ: -0.32,
      frontTopZ: 0.38,
      frontBaseZ: 1.18,
      baseY: 0.76,
      topY: 1.19,
      width: 1.34,
      tumblehome: 0.26,
    },
    noseTaper: 0.78,
    tailTaper: 0.86,
    hoodBulge: null,
    hasMidEngineBay: true,
    grilleStyle: 'supercar',
    headlightStyle: 'y-led',
    taillightStyle: 'lightbar',
    exhaustStyle: 'center-dual',
    mirrorPos: { x: 0.97, y: 0.84, z: 0.76 },
    headlightY: 0.4,
    headlightZ: 2.34,
    headlightX: 0.6,
    taillightY: 0.72,
    taillightZ: -2.23,
    taillightX: 0.6,
    spoilerAnchor: { y: 0.89, z: -2.02, width: 1.7 },
    frontBumperAnchor: { y: 0.17, z: 2.15, width: 1.56 },
    sideSkirtAnchor: { y: 0.17, zRear: -0.84, zFront: 0.94, xOffset: 0.88 },
    roofAnchor: { y: 1.19, z: -0.02, width: 0.84, length: 0.66 },
    sideDecalBounds: { zRear: -0.82, zFront: 0.88, yBottom: 0.26, yTop: 0.69 },
    hoodStripeSpan: { zStart: 1.2, zEnd: 2.14, yStart: 0.8, yEnd: 0.46, width: 0.46 },
    deckStripeSpan: { zStart: -2.12, zEnd: -1.48, yStart: 0.9, yEnd: 0.93, width: 0.44 },
    cameraDistance: 6.7,
    cameraTargetY: 0.6,
  },

  suv: {
    id: 'suv',
    name: 'Terra Ridge',
    bodyWidth: 1.82,
    bevelThickness: 0.07,
    bevelSize: 0.04,
    lowerGroundClearance: 0.36,
    frontAxleZ: 1.38,
    rearAxleZ: -1.32,
    frontWheelRadius: 0.44,
    rearWheelRadius: 0.44,
    frontWheelWidth: 0.33,
    rearWheelWidth: 0.33,
    trackHalfWidthFront: 0.87,
    trackHalfWidthRear: 0.87,
    archGap: 0.08,
    lengthMinZ: -2.2,
    lengthMaxZ: 2.24,
    bodyProfile: [
      { z: -2.18, y: 0.42 },
      { z: -2.2, y: 0.96 },
      { z: -2.12, y: 1.16 },
      { z: -1.2, y: 1.18 },
      { z: 0.9, y: 1.17 },
      { z: 1.78, y: 1.12 },
      { z: 2.16, y: 1.02 },
      { z: 2.24, y: 0.78 },
      { z: 2.2, y: 0.42 },
      { z: 2.02, y: 0.36 },
    ],
    cabin: {
      rearBaseZ: -2.06,
      rearTopZ: -1.94,
      frontTopZ: 0.42,
      frontBaseZ: 0.98,
      baseY: 1.14,
      topY: 1.84,
      width: 1.62,
      tumblehome: 0.12,
    },
    noseTaper: 0.94,
    tailTaper: 0.95,
    hoodBulge: { zStart: 1.02, zEnd: 2.02, yBase: 1.14, height: 0.055, width: 0.84 },
    hasRearSpareTire: true,
    grilleStyle: 'suv',
    headlightStyle: 'suv-block',
    taillightStyle: 'vertical',
    exhaustStyle: 'dual',
    mirrorPos: { x: 1.02, y: 1.24, z: 0.68 },
    headlightY: 0.86,
    headlightZ: 2.21,
    headlightX: 0.67,
    taillightY: 0.95,
    taillightZ: -2.19,
    taillightX: 0.74,
    spoilerAnchor: { y: 1.83, z: -1.98, width: 1.48 },
    frontBumperAnchor: { y: 0.38, z: 2.12, width: 1.74 },
    sideSkirtAnchor: { y: 0.34, zRear: -0.76, zFront: 0.82, xOffset: 0.89 },
    roofAnchor: { y: 1.84, z: -0.78, width: 1.24, length: 1.98 },
    sideDecalBounds: { zRear: -0.74, zFront: 0.82, yBottom: 0.48, yTop: 1.06 },
    hoodStripeSpan: { zStart: 1.04, zEnd: 2.12, yStart: 1.18, yEnd: 1.07, width: 0.62 },
    deckStripeSpan: { zStart: -1.9, zEnd: 0.35, yStart: 1.845, yEnd: 1.845, width: 0.62 },
    cameraDistance: 7.1,
    cameraTargetY: 0.96,
  },

  classic: {
    id: 'classic',
    name: 'Velvet 67',
    bodyWidth: 1.56,
    bevelThickness: 0.12,
    bevelSize: 0.06,
    lowerGroundClearance: 0.24,
    frontAxleZ: 1.32,
    rearAxleZ: -1.26,
    frontWheelRadius: 0.35,
    rearWheelRadius: 0.36,
    frontWheelWidth: 0.22,
    rearWheelWidth: 0.24,
    trackHalfWidthFront: 0.77,
    trackHalfWidthRear: 0.78,
    archGap: 0.06,
    lengthMinZ: -2.14,
    lengthMaxZ: 2.22,
    bodyProfile: [
      { z: -2.06, y: 0.3 },
      { z: -2.14, y: 0.54 },
      { z: -1.98, y: 0.78 },
      { z: -1.55, y: 0.89 },
      { z: -0.95, y: 0.86 },
      { z: 0.5, y: 0.84 },
      { z: 1.15, y: 0.88 },
      { z: 1.78, y: 0.82 },
      { z: 2.16, y: 0.64 },
      { z: 2.22, y: 0.38 },
      { z: 2.02, y: 0.24 },
    ],
    cabin: {
      rearBaseZ: -1.36,
      rearTopZ: -0.58,
      frontTopZ: 0.16,
      frontBaseZ: 0.68,
      baseY: 0.82,
      topY: 1.3,
      width: 1.3,
      tumblehome: 0.18,
    },
    noseTaper: 0.76,
    tailTaper: 0.72,
    hoodBulge: { zStart: 0.72, zEnd: 1.98, yBase: 0.84, height: 0.06, width: 0.52 },
    hasPontoonFenders: true,
    hasChromeBumpers: true,
    grilleStyle: 'classic',
    headlightStyle: 'round-pod',
    taillightStyle: 'round-twin',
    exhaustStyle: 'dual',
    mirrorPos: { x: 0.84, y: 0.9, z: 0.56 },
    headlightY: 0.68,
    headlightZ: 2.12,
    headlightX: 0.56,
    taillightY: 0.62,
    taillightZ: -2.07,
    taillightX: 0.52,
    spoilerAnchor: { y: 0.83, z: -1.92, width: 1.36 },
    frontBumperAnchor: { y: 0.25, z: 2.08, width: 1.4 },
    sideSkirtAnchor: { y: 0.24, zRear: -0.78, zFront: 0.84, xOffset: 0.78 },
    roofAnchor: { y: 1.3, z: -0.22, width: 0.92, length: 0.66 },
    sideDecalBounds: { zRear: -0.78, zFront: 0.82, yBottom: 0.35, yTop: 0.76 },
    hoodStripeSpan: { zStart: 0.74, zEnd: 2.04, yStart: 0.89, yEnd: 0.73, width: 0.42 },
    deckStripeSpan: { zStart: -1.96, zEnd: -1.42, yStart: 0.8, yEnd: 0.89, width: 0.42 },
    cameraDistance: 6.5,
    cameraTargetY: 0.66,
  },

  racing: {
    id: 'racing',
    name: 'Formula Strike',
    bodyWidth: 1.9,
    bevelThickness: 0.075,
    bevelSize: 0.045,
    lowerGroundClearance: 0.13,
    frontAxleZ: 1.44,
    rearAxleZ: -1.36,
    frontWheelRadius: 0.33,
    rearWheelRadius: 0.36,
    frontWheelWidth: 0.34,
    rearWheelWidth: 0.39,
    trackHalfWidthFront: 0.87,
    trackHalfWidthRear: 0.9,
    archGap: 0.045,
    lengthMinZ: -2.32,
    lengthMaxZ: 2.42,
    bodyProfile: [
      { z: -2.3, y: 0.22 },
      { z: -2.32, y: 0.66 },
      { z: -2.02, y: 0.86 },
      { z: -1.2, y: 0.88 },
      { z: -0.5, y: 0.79 },
      { z: 0.65, y: 0.72 },
      { z: 1.45, y: 0.76 },
      { z: 2.08, y: 0.52 },
      { z: 2.42, y: 0.28 },
      { z: 2.38, y: 0.14 },
      { z: 2.1, y: 0.13 },
    ],
    cabin: {
      rearBaseZ: -1.16,
      rearTopZ: -0.28,
      frontTopZ: 0.34,
      frontBaseZ: 1.06,
      baseY: 0.72,
      topY: 1.14,
      width: 1.06,
      tumblehome: 0.24,
    },
    noseTaper: 0.8,
    tailTaper: 0.88,
    hoodBulge: null,
    hasMidEngineBay: true,
    hasSharkFin: true,
    grilleStyle: 'racing',
    headlightStyle: 'endurance',
    taillightStyle: 'blades',
    exhaustStyle: 'center-dual',
    mirrorPos: { x: 0.95, y: 0.82, z: 0.74 },
    headlightY: 0.34,
    headlightZ: 2.44,
    headlightX: 0.6,
    taillightY: 0.58,
    taillightZ: -2.29,
    taillightX: 0.74,
    spoilerAnchor: { y: 0.87, z: -2.14, width: 1.82 },
    frontBumperAnchor: { y: 0.14, z: 2.26, width: 1.66 },
    sideSkirtAnchor: { y: 0.14, zRear: -0.84, zFront: 0.96, xOffset: 0.91 },
    roofAnchor: { y: 1.14, z: 0.02, width: 0.66, length: 0.6 },
    sideDecalBounds: { zRear: -0.84, zFront: 0.94, yBottom: 0.22, yTop: 0.66 },
    hoodStripeSpan: { zStart: 1.08, zEnd: 2.22, yStart: 0.74, yEnd: 0.36, width: 0.44 },
    deckStripeSpan: { zStart: -2.2, zEnd: -1.25, yStart: 0.85, yEnd: 0.9, width: 0.44 },
    cameraDistance: 6.9,
    cameraTargetY: 0.58,
  },
};

export const CAR_SPEC_LIST = Object.values(CAR_SPECS);
