import type {
  CarConfig,
  CarModelId,
  CarModelMeta,
  ColorSwatch,
  DecalType,
  FrontBumperStyle,
  LightColorId,
  OptionMeta,
  PaintFinish,
  RoofAccessory,
  SideSkirtStyle,
  SpoilerStyle,
  TaillightColorId,
  WheelStyle,
  WindowTint,
} from '../types/car';

export const BODY_COLORS: ColorSwatch[] = [
  { id: 'red', label: 'Red', hex: '#d91628' },
  { id: 'blue', label: 'Blue', hex: '#1458d6' },
  { id: 'black', label: 'Black', hex: '#181a1f' },
  { id: 'white', label: 'White', hex: '#e9ecef' },
  { id: 'yellow', label: 'Yellow', hex: '#f2c21a' },
  { id: 'green', label: 'Green', hex: '#178a4e' },
  { id: 'orange', label: 'Orange', hex: '#f05a14' },
  { id: 'purple', label: 'Purple', hex: '#6e28b5' },
  { id: 'silver', label: 'Silver', hex: '#b3bac4' },
  { id: 'gold', label: 'Gold', hex: '#c89b3c' },
];

export const DECAL_COLORS: ColorSwatch[] = [
  { id: 'white', label: 'Arctic White', hex: '#f4f4f5' },
  { id: 'black', label: 'Jet Black', hex: '#111216' },
  { id: 'red', label: 'Racing Red', hex: '#ff2436' },
  { id: 'yellow', label: 'Signal Yellow', hex: '#ffd21f' },
  { id: 'orange', label: 'Flame Orange', hex: '#ff6a14' },
  { id: 'cyan', label: 'Volt Cyan', hex: '#19d3ff' },
  { id: 'gold', label: 'Trophy Gold', hex: '#e5b84b' },
];

export const PAINT_FINISHES: OptionMeta<PaintFinish>[] = [
  {
    id: 'glossy',
    label: 'Glossy',
    description: 'Deep wet-look clearcoat lacquer with crisp studio reflections.',
  },
  {
    id: 'matte',
    label: 'Matte',
    description: 'Stealth satin finish that softens highlights to accentuate body creases.',
  },
  {
    id: 'metallic',
    label: 'Metallic',
    description: 'Fine aluminum flake base under clearcoat for shimmering depth.',
  },
  {
    id: 'chrome',
    label: 'Chrome',
    description: 'High-polish mirror electroplate inspired by collector chase editions.',
  },
  {
    id: 'pearl',
    label: 'Pearl',
    description: 'Iridescent multi-tone mica finish that shifts color across angles.',
  },
];

export const WHEEL_STYLES: OptionMeta<WheelStyle>[] = [
  {
    id: 'classic',
    label: 'Classic',
    description: 'Dish hubcap rims wrapped in rounded vintage whitewall-accented tires.',
  },
  {
    id: 'racing',
    label: 'Racing',
    description: '10-spoke center-lock track rims with red lock nuts and slick tires.',
  },
  {
    id: 'sport',
    label: 'Sport',
    description: 'Split 5-twin-spoke machined alloys with slotted rotors and calipers.',
  },
  {
    id: 'chrome',
    label: 'Chrome',
    description: 'Deep-dish billet mirror wheels with perimeter rivet detailing.',
  },
  {
    id: 'black-alloy',
    label: 'Black Alloy',
    description: 'Satin obsidian Y-spoke turbine rims with red pin-stripe accents.',
  },
];

export const WINDOW_TINTS: OptionMeta<WindowTint>[] = [
  {
    id: 'transparent',
    label: 'Transparent',
    description: 'Clear polycarbonate glass showcasing interior seats and cockpit.',
  },
  {
    id: 'dark',
    label: 'Dark Tinted',
    description: 'Smoked limo-tint privacy glass with strong specular sheen.',
  },
  {
    id: 'blue',
    label: 'Blue Tinted',
    description: 'Cool anodized cobalt tint echoing classic die-cast canopies.',
  },
  {
    id: 'black',
    label: 'Black',
    description: 'Full blackout opaque gloss glass for an aggressive concept look.',
  },
];

export const DECAL_TYPES: OptionMeta<DecalType>[] = [
  {
    id: 'none',
    label: 'None',
    description: 'Clean uninterrupted factory bodywork.',
  },
  {
    id: 'stripes',
    label: 'Racing Stripes',
    description: 'Twin center stripes with crisp flanking pinstripes over hood and roof.',
  },
  {
    id: 'number',
    label: 'Number Stickers',
    description: 'Heritage motorsport roundel badge with your custom racing number.',
  },
  {
    id: 'flames',
    label: 'Flame Graphics',
    description: 'Swept layered die-cast flame licks trailing from nose along flanks.',
  },
  {
    id: 'racing-livery',
    label: 'Racing Livery',
    description: 'Angular apex chevrons, speed lines, and checkered finish graphics.',
  },
];

export const SPOILER_STYLES: OptionMeta<SpoilerStyle>[] = [
  { id: 'none', label: 'None', description: 'Clean rear deck profile.' },
  { id: 'lip', label: 'Lip', description: 'Low-profile trunk edge Gurney flap.' },
  { id: 'ducktail', label: 'Ducktail', description: 'Integrated sculpted retro upturn spoiler.' },
  { id: 'gt-wing', label: 'GT Wing', description: 'Tall twin-pylon track wing with endplates.' },
  { id: 'swan-neck', label: 'Swan-Neck', description: 'Top-mounted motorsport wing for maximum downforce.' },
];

export const FRONT_BUMPER_STYLES: OptionMeta<FrontBumperStyle>[] = [
  { id: 'stock', label: 'Stock', description: 'Factory sculpted front fascia.' },
  { id: 'splitter', label: 'Splitter', description: 'Extended carbon-style chin splitter with tie rods.' },
  { id: 'aero-canards', label: 'Aero Canards', description: 'Splitter paired with corner dive planes.' },
  { id: 'aggressive', label: 'Aggressive', description: 'Extended track nose with bumper guard / heavy valence.' },
];

export const SIDE_SKIRT_STYLES: OptionMeta<SideSkirtStyle>[] = [
  { id: 'stock', label: 'Stock', description: 'Clean rocker panels.' },
  { id: 'flared', label: 'Flared', description: 'Widened box-section lower body extensions.' },
  { id: 'aero-blades', label: 'Aero Blades', description: 'Carbon blades with rear fin winglets.' },
];

export const ROOF_ACCESSORIES: OptionMeta<RoofAccessory>[] = [
  { id: 'none', label: 'None', description: 'Clean uninterrupted roofline.' },
  { id: 'scoop', label: 'Roof Scoop', description: 'Forward-facing intake ram-air scoop.' },
  { id: 'light-bar', label: 'Light Bar', description: 'Rally LED array mounted above the windshield.' },
  { id: 'roof-rack', label: 'Roof Rack', description: 'Utility crossbars and expedition cargo rails.' },
];

export const HEADLIGHT_COLORS: (OptionMeta<LightColorId> & { hex: string })[] = [
  { id: 'ice-white', label: 'Ice White', hex: '#eef6ff', description: 'Crisp LED daylight projectors.' },
  { id: 'xenon-warm', label: 'Warm Xenon', hex: '#fff0c7', description: 'Classic halogen grand-tourer beam.' },
  { id: 'amber', label: 'Amber', hex: '#ffaa1d', description: 'Endurance GT yellow-amber fog optics.' },
  { id: 'electric-blue', label: 'Electric Blue', hex: '#3cbaff', description: 'High-Kelvin laser headlight accent.' },
  { id: 'neo-red', label: 'Neo Red', hex: '#ff2b42', description: 'Show-car crimson halo accent.' },
];

export const TAILLIGHT_COLORS: (OptionMeta<TaillightColorId> & { hex: string })[] = [
  { id: 'ruby-red', label: 'Ruby Red', hex: '#ff1f33', description: 'Signature vibrant crimson tail blades.' },
  { id: 'smoked-crimson', label: 'Smoked', hex: '#9e1121', description: 'Darkened track-spec crimson lenses.' },
  { id: 'hyper-orange', label: 'Hyper Orange', hex: '#ff6614', description: 'High-visibility amber-orange glow.' },
  { id: 'electric-blue', label: 'Electric Blue', hex: '#28a8ff', description: 'Futuristic concept tail bar.' },
];

export const CAR_MODELS: CarModelMeta[] = [
  {
    id: 'sports',
    name: 'Apex GT-R',
    category: 'Sports Car',
    tagline: 'Balanced fastback coupe sculpted for canyon curves and track days.',
    specs: { topSpeed: '198 MPH', power: '580 HP', weight: '1,420 kg', aero: 84 },
    defaultConfig: {
      model: 'sports',
      bodyColor: '#d91628',
      paintFinish: 'metallic',
      wheelStyle: 'sport',
      windowTint: 'dark',
      decalType: 'stripes',
      decalColor: '#f4f4f5',
      decalNumber: '07',
      customText: 'APEX',
      spoiler: 'lip',
      frontBumper: 'splitter',
      sideSkirts: 'aero-blades',
      roofAccessory: 'none',
      headlightColor: 'ice-white',
      taillightColor: 'ruby-red',
    },
  },
  {
    id: 'muscle',
    name: 'V8 Titan',
    category: 'Muscle Car',
    tagline: 'Long-hood street brawler with staggered tires and raw V8 stance.',
    specs: { topSpeed: '176 MPH', power: '710 HP', weight: '1,690 kg', aero: 68 },
    defaultConfig: {
      model: 'muscle',
      bodyColor: '#f05a14',
      paintFinish: 'glossy',
      wheelStyle: 'chrome',
      windowTint: 'dark',
      decalType: 'flames',
      decalColor: '#ffd21f',
      decalNumber: '69',
      customText: 'TITAN V8',
      spoiler: 'ducktail',
      frontBumper: 'aggressive',
      sideSkirts: 'flared',
      roofAccessory: 'scoop',
      headlightColor: 'xenon-warm',
      taillightColor: 'ruby-red',
    },
  },
  {
    id: 'supercar',
    name: 'Valkyrie X',
    category: 'Supercar',
    tagline: 'Cab-forward mid-engine wedge engineered around pure airflow.',
    specs: { topSpeed: '234 MPH', power: '890 HP', weight: '1,290 kg', aero: 96 },
    defaultConfig: {
      model: 'supercar',
      bodyColor: '#1458d6',
      paintFinish: 'pearl',
      wheelStyle: 'racing',
      windowTint: 'blue',
      decalType: 'racing-livery',
      decalColor: '#f4f4f5',
      decalNumber: '12',
      customText: 'VX-12',
      spoiler: 'swan-neck',
      frontBumper: 'aero-canards',
      sideSkirts: 'aero-blades',
      roofAccessory: 'scoop',
      headlightColor: 'electric-blue',
      taillightColor: 'ruby-red',
    },
  },
  {
    id: 'suv',
    name: 'Terra Ridge',
    category: 'SUV',
    tagline: 'High-clearance trail machine built with rugged armor and commanding glass.',
    specs: { topSpeed: '132 MPH', power: '475 HP', weight: '2,280 kg', aero: 52 },
    defaultConfig: {
      model: 'suv',
      bodyColor: '#178a4e',
      paintFinish: 'matte',
      wheelStyle: 'black-alloy',
      windowTint: 'dark',
      decalType: 'none',
      decalColor: '#f4f4f5',
      decalNumber: '44',
      customText: 'OVERLAND',
      spoiler: 'none',
      frontBumper: 'aggressive',
      sideSkirts: 'flared',
      roofAccessory: 'roof-rack',
      headlightColor: 'amber',
      taillightColor: 'ruby-red',
    },
  },
  {
    id: 'classic',
    name: 'Velvet 67',
    category: 'Classic Vintage',
    tagline: 'Curvy pontoon-fender grand tourer drenched in mirror chrome charm.',
    specs: { topSpeed: '148 MPH', power: '340 HP', weight: '1,180 kg', aero: 62 },
    defaultConfig: {
      model: 'classic',
      bodyColor: '#c89b3c',
      paintFinish: 'glossy',
      wheelStyle: 'classic',
      windowTint: 'transparent',
      decalType: 'number',
      decalColor: '#f4f4f5',
      decalNumber: '24',
      customText: 'VELVET',
      spoiler: 'none',
      frontBumper: 'stock',
      sideSkirts: 'stock',
      roofAccessory: 'none',
      headlightColor: 'xenon-warm',
      taillightColor: 'ruby-red',
    },
  },
  {
    id: 'racing',
    name: 'Formula Strike',
    category: 'Racing Car',
    tagline: 'Ultra-low endurance track prototype with shark fin and downforce aero.',
    specs: { topSpeed: '248 MPH', power: '960 HP', weight: '1,030 kg', aero: 99 },
    defaultConfig: {
      model: 'racing',
      bodyColor: '#181a1f',
      paintFinish: 'metallic',
      wheelStyle: 'racing',
      windowTint: 'black',
      decalType: 'racing-livery',
      decalColor: '#ff2436',
      decalNumber: '01',
      customText: 'STRIKE',
      spoiler: 'gt-wing',
      frontBumper: 'aero-canards',
      sideSkirts: 'aero-blades',
      roofAccessory: 'scoop',
      headlightColor: 'amber',
      taillightColor: 'hyper-orange',
    },
  },
];

export const CAR_MODEL_MAP: Record<CarModelId, CarModelMeta> = CAR_MODELS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CarModelId, CarModelMeta>,
);

export const getHeadlightHex = (id: LightColorId): string =>
  HEADLIGHT_COLORS.find((c) => c.id === id)?.hex ?? '#eef6ff';

export const getTaillightHex = (id: TaillightColorId): string =>
  TAILLIGHT_COLORS.find((c) => c.id === id)?.hex ?? '#ff1f33';

export const getOptionLabel = <T extends string>(
  list: OptionMeta<T>[],
  id: T,
): string => list.find((item) => item.id === id)?.label ?? id;

export const getColorLabel = (hex: string): string => {
  const match = BODY_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.label : hex.toUpperCase();
};

export function createRandomConfig(currentModel?: CarModelId): CarConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const modelMeta = pick(CAR_MODELS);
  const bodyColor = pick(BODY_COLORS).hex;
  const decalColorCandidates = DECAL_COLORS.filter(
    (c) => c.hex.toLowerCase() !== bodyColor.toLowerCase(),
  );
  const randomNumber = String(Math.floor(Math.random() * 98) + 1).padStart(2, '0');
  const words = ['APEX', 'TURBO', 'NITRO', 'DRIFT', 'NOVA', 'VIPER', 'BOLT', 'FURY', 'STRIKE'];

  return {
    model: currentModel && Math.random() < 0.35 ? currentModel : modelMeta.id,
    bodyColor,
    paintFinish: pick(PAINT_FINISHES).id,
    wheelStyle: pick(WHEEL_STYLES).id,
    windowTint: pick(WINDOW_TINTS).id,
    decalType: pick(DECAL_TYPES).id,
    decalColor: pick(decalColorCandidates).hex,
    decalNumber: randomNumber,
    customText: pick(words),
    spoiler: pick(SPOILER_STYLES).id,
    frontBumper: pick(FRONT_BUMPER_STYLES).id,
    sideSkirts: pick(SIDE_SKIRT_STYLES).id,
    roofAccessory: pick(ROOF_ACCESSORIES).id,
    headlightColor: pick(HEADLIGHT_COLORS).id,
    taillightColor: pick(TAILLIGHT_COLORS).id,
  };
}
