export type CarModelId =
  | 'sports'
  | 'muscle'
  | 'supercar'
  | 'suv'
  | 'classic'
  | 'racing';

export type PaintFinish = 'glossy' | 'matte' | 'metallic' | 'chrome' | 'pearl';

export type WheelStyle =
  | 'classic'
  | 'racing'
  | 'sport'
  | 'chrome'
  | 'black-alloy';

export type WindowTint = 'transparent' | 'dark' | 'blue' | 'black';

export type DecalType =
  | 'none'
  | 'stripes'
  | 'number'
  | 'flames'
  | 'racing-livery';

export type SpoilerStyle =
  | 'none'
  | 'lip'
  | 'gt-wing'
  | 'swan-neck'
  | 'ducktail';

export type FrontBumperStyle = 'stock' | 'splitter' | 'aero-canards' | 'aggressive';

export type SideSkirtStyle = 'stock' | 'flared' | 'aero-blades';

export type RoofAccessory = 'none' | 'scoop' | 'light-bar' | 'roof-rack';

export type LightColorId = 'ice-white' | 'xenon-warm' | 'amber' | 'electric-blue' | 'neo-red';

export type TaillightColorId = 'ruby-red' | 'smoked-crimson' | 'hyper-orange' | 'electric-blue';

export type CameraPreset = 'hero' | 'front' | 'rear' | 'side' | 'top' | 'reset';

export interface SculptParams {
  bodyWidthScale: number;     // 0.88 .. 1.14
  wheelbaseScale: number;     // 0.90 .. 1.12
  roofHeightScale: number;    // 0.85 .. 1.12
  hoodLengthScale: number;    // 0.90 .. 1.12
  haunchFlareScale: number;   // 0.95 .. 1.12
  rideHeightOffset: number;   // -0.07 .. 0.10 (meters)
  trackOffset: number;        // -0.05 .. 0.08 (meters)
  wheelScale: number;         // 0.86 .. 1.16
  wheelCamberDeg: number;     // -10 .. 0 (degrees)
  spoilerHeightScale: number; // 0.72 .. 1.45
  spoilerPitchDeg: number;    // 0 .. 32 (degrees)
  clearcoat: number | null;   // null = finish default, 0 .. 1
  metallic: number | null;    // null = finish default, 0 .. 1
  roughness: number | null;   // null = finish default, 0.04 .. 0.92
  windowOpacity: number | null; // null = tint default, 0.15 .. 1.0
}

export const DEFAULT_SCULPT: SculptParams = {
  bodyWidthScale: 1.0,
  wheelbaseScale: 1.0,
  roofHeightScale: 1.0,
  hoodLengthScale: 1.0,
  haunchFlareScale: 1.0,
  rideHeightOffset: 0,
  trackOffset: 0,
  wheelScale: 1.0,
  wheelCamberDeg: 0,
  spoilerHeightScale: 1.0,
  spoilerPitchDeg: 6,
  clearcoat: null,
  metallic: null,
  roughness: null,
  windowOpacity: null,
};

export interface CarConfig {
  model: CarModelId;
  bodyColor: string;
  paintFinish: PaintFinish;
  wheelStyle: WheelStyle;
  windowTint: WindowTint;
  decalType: DecalType;
  decalColor: string;
  decalNumber: string;
  customText: string;
  spoiler: SpoilerStyle;
  frontBumper: FrontBumperStyle;
  sideSkirts: SideSkirtStyle;
  roofAccessory: RoofAccessory;
  headlightColor: LightColorId;
  taillightColor: TaillightColorId;
  sculpt?: Partial<SculptParams>;
}

export interface SavedDesign {
  id: string;
  name: string;
  config: CarConfig;
  thumbnail: string;
  createdAt: string;
  updatedAt: string;
}

export interface OptionMeta<T extends string = string> {
  id: T;
  label: string;
  description: string;
}

export interface ColorSwatch {
  id: string;
  label: string;
  hex: string;
}

export interface CarModelMeta {
  id: CarModelId;
  name: string;
  category: string;
  tagline: string;
  specs: {
    topSpeed: string;
    power: string;
    weight: string;
    aero: number;
  };
  defaultConfig: CarConfig;
}

export interface ImportedModelState {
  name: string;
  url: string;
  fileSizeBytes: number;
}

export interface StudioInspectionState {
  wireframe: boolean;
  xray: boolean;
  exploded: number; // 0 .. 1
  showGridDimensions: boolean;
}

export interface ViewerCaptureHandle {
  captureCurrent: (options?: { transparent?: boolean; scale?: number }) => Promise<string>;
  capturePreset: (
    preset: CameraPreset,
    options?: { transparent?: boolean; scale?: number },
  ) => Promise<string>;
  captureAngle: (
    azimuthDeg: number,
    polarDeg?: number,
    options?: { transparent?: boolean; scale?: number },
  ) => Promise<string>;
  capture360Sheet: (
    angles: number[],
    meta: { title: string; subtitle: string; details: string[] },
    options?: { transparent?: boolean; scale?: number },
  ) => Promise<string>;
  captureThumbnail: () => Promise<string>;
  exportGLB: (fileName: string) => Promise<void>;
  exportOBJ: (fileName: string) => Promise<void>;
  zoomIn: () => void;
  zoomOut: () => void;
}
