import { describe, expect, it } from 'vitest';
import { CAR_MODELS } from '../data/catalog';
import {
  buildCabinGeometry,
  buildFenderFlareGeometry,
  buildGlassPanelGeometry,
  buildLowerBodyGeometry,
  isProfileValid,
} from '../three/bodyBuilder';
import { CAR_SPECS, CAR_SPEC_LIST } from '../three/carSpecs';
import { createBodyMaterial, createWindowMaterial } from '../three/materials';

describe('3D procedural geometry invariants', () => {
  it('defines 6 distinct car models matching specs', () => {
    expect(CAR_MODELS).toHaveLength(6);
    expect(CAR_SPEC_LIST).toHaveLength(6);
    for (const model of CAR_MODELS) {
      expect(CAR_SPECS[model.id]).toBeDefined();
      expect(isProfileValid(CAR_SPECS[model.id].bodyProfile)).toBe(true);
    }
  });

  it.each(CAR_SPEC_LIST.map((s) => [s.id, s]))(
    'builds valid finite BufferGeometries for %s',
    (_, spec) => {
      const lower = buildLowerBodyGeometry(spec);
      const cabin = buildCabinGeometry(spec);
      const flare = buildFenderFlareGeometry(spec.frontWheelRadius + spec.archGap);
      const windshield = buildGlassPanelGeometry(spec, 'windshield');
      const rearGlass = buildGlassPanelGeometry(spec, 'rear');
      const sideGlass = buildGlassPanelGeometry(spec, 'side');

      for (const geom of [lower, cabin, flare, windshield, rearGlass, sideGlass]) {
        const pos = geom.getAttribute('position');
        const normal = geom.getAttribute('normal');
        expect(pos.count).toBeGreaterThan(0);
        expect(normal.count).toBe(pos.count);
        for (let i = 0; i < pos.count; i++) {
          expect(Number.isFinite(pos.getX(i))).toBe(true);
          expect(Number.isFinite(pos.getY(i))).toBe(true);
          expect(Number.isFinite(pos.getZ(i))).toBe(true);
        }
        geom.dispose();
      }
    },
  );

  it('creates distinct PBR materials for every paint finish and window tint', () => {
    const finishes = ['glossy', 'matte', 'metallic', 'chrome', 'pearl'] as const;
    const mats = finishes.map((f) => createBodyMaterial('#d91628', f));
    // Matte should have higher roughness than chrome and glossy
    expect(mats[1].roughness).toBeGreaterThan(mats[0].roughness);
    expect(mats[3].metalness).toBeGreaterThan(0.9);
    expect(mats[4].iridescence).toBeGreaterThan(0.5);
    mats.forEach((m) => m.dispose());

    const tints = ['transparent', 'dark', 'blue', 'black'] as const;
    const glassMats = tints.map((t) => createWindowMaterial(t));
    expect(glassMats[0].transparent).toBe(true);
    expect(glassMats[0].opacity).toBeLessThan(glassMats[1].opacity);
    glassMats.forEach((m) => m.dispose());
  });
});
