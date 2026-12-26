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
  zoomIn: () => void;
  zoomOut: () => void;
}
