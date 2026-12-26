import { describe, expect, it } from 'vitest';
import { CAR_MODELS } from '../data/catalog';
import {
  buildAirfoilWingGeometry,
  buildCurvedSideDecalGeometry,
  buildCurvedSideGlassGeometry,
  buildCurvedTopDecalGeometry,
  buildCurvedWindshieldGeometry,
  buildLoftedBodyGeometry,
  buildLoftedCabinGeometry,
} from '../three/automotiveLoft';
import { CAR_BLUEPRINTS, CAR_BLUEPRINT_LIST } from '../three/carBlueprints';
import { createBodyMaterial, createWindowMaterial } from '../three/materials';

describe('3D lofted automotive geometry invariants', () => {
  it('defines 6 distinct realistic car blueprints matching catalog', () => {
    expect(CAR_MODELS).toHaveLength(6);
    expect(CAR_BLUEPRINT_LIST).toHaveLength(6);
    for (const model of CAR_MODELS) {
      expect(CAR_BLUEPRINTS[model.id]).toBeDefined();
      expect(CAR_BLUEPRINTS[model.id].bodyStations.length).toBeGreaterThanOrEqual(7);
      expect(CAR_BLUEPRINTS[model.id].cabinStations.length).toBeGreaterThanOrEqual(4);
    }
  });

  it.each(CAR_BLUEPRINT_LIST.map((b) => [b.id, b]))(
    'builds valid finite compound-curved BufferGeometries for %s',
    (_, bp) => {
      const body = buildLoftedBodyGeometry(bp.bodyStations, bp.arches);
      const cabin = buildLoftedCabinGeometry(bp.cabinStations);
      const windshield = buildCurvedWindshieldGeometry(bp.cabinStations, 'front');
      const rearGlass = buildCurvedWindshieldGeometry(bp.cabinStations, 'rear');
      const sideGlassR = buildCurvedSideGlassGeometry(bp.cabinStations, 1);
      const sideGlassL = buildCurvedSideGlassGeometry(bp.cabinStations, -1);
      const sideDecalR = buildCurvedSideDecalGeometry(
        bp.bodyStations,
        bp.sideDecal.zRear,
        bp.sideDecal.zFront,
        bp.sideDecal.yBottom,
        bp.sideDecal.yTop,
        1,
      );
      const hoodDecal = buildCurvedTopDecalGeometry(
        bp.bodyStations,
        bp.hoodDecal.zStart,
        bp.hoodDecal.zEnd,
        bp.hoodDecal.width,
      );
      const airfoil = buildAirfoilWingGeometry(bp.spoilerAnchor.width);

      for (const geom of [
        body,
        cabin,
        windshield,
        rearGlass,
        sideGlassR,
        sideGlassL,
        sideDecalR,
        hoodDecal,
        airfoil,
      ]) {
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
