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
  computeCamberWheelCenterY,
} from '../three/automotiveLoft';
import { CAR_BLUEPRINTS, CAR_BLUEPRINT_LIST } from '../three/carBlueprints';
import { createBodyMaterial, createWindowMaterial } from '../three/materials';
import { isValidGLBHeader, MAX_IMPORT_FILE_BYTES, validateImportedModelBuffer } from '../three/modelIO';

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
    'builds valid finite compound-curved BufferGeometries with unit normals for %s',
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
      const sideDecalL = buildCurvedSideDecalGeometry(
        bp.bodyStations,
        bp.sideDecal.zRear,
        bp.sideDecal.zFront,
        bp.sideDecal.yBottom,
        bp.sideDecal.yTop,
        -1,
      );
      const hoodDecal = buildCurvedTopDecalGeometry(
        bp.bodyStations,
        bp.hoodDecal.zStart,
        bp.hoodDecal.zEnd,
        bp.hoodDecal.width,
      );
      const roofDecal = buildCurvedTopDecalGeometry(
        bp.cabinStations,
        bp.roofDecal.zStart,
        bp.roofDecal.zEnd,
        bp.roofDecal.width,
      );
      const deckDecal = buildCurvedTopDecalGeometry(
        bp.bodyStations,
        bp.deckDecal.zStart,
        bp.deckDecal.zEnd,
        bp.deckDecal.width,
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
        sideDecalL,
        hoodDecal,
        roofDecal,
        deckDecal,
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

          const nx = normal.getX(i);
          const ny = normal.getY(i);
          const nz = normal.getZ(i);
          expect(Number.isFinite(nx)).toBe(true);
          expect(Number.isFinite(ny)).toBe(true);
          expect(Number.isFinite(nz)).toBe(true);
          const len = Math.hypot(nx, ny, nz);
          expect(len).toBeGreaterThan(0.99);
          expect(len).toBeLessThan(1.01);
        }
        geom.dispose();
      }
    },
  );

  it('keeps cambered tires at or above floor plane y = 0 for all models', () => {
    for (const bp of CAR_BLUEPRINT_LIST) {
      for (const camberDeg of [0, -5, -10]) {
        const absRad = Math.abs((camberDeg * Math.PI) / 180);

        const yF = computeCamberWheelCenterY(bp.frontWheelRadius, bp.frontWheelWidth, camberDeg);
        const minYF =
          yF - (bp.frontWheelRadius * Math.cos(absRad) + (bp.frontWheelWidth / 2) * Math.sin(absRad));
        expect(minYF).toBeGreaterThanOrEqual(-1e-9);
        expect(Math.abs(minYF)).toBeLessThan(1e-9);

        const yR = computeCamberWheelCenterY(bp.rearWheelRadius, bp.rearWheelWidth, camberDeg);
        const minYR =
          yR - (bp.rearWheelRadius * Math.cos(absRad) + (bp.rearWheelWidth / 2) * Math.sin(absRad));
        expect(minYR).toBeGreaterThanOrEqual(-1e-9);
        expect(Math.abs(minYR)).toBeLessThan(1e-9);
      }
    }
  });

  it('validates GLB magic bytes and rejects malformed or oversized buffers', () => {
    const validGlb = new ArrayBuffer(12);
    new DataView(validGlb).setUint32(0, 0x46546c67, true);
    expect(isValidGLBHeader(validGlb)).toBe(true);
    expect(validateImportedModelBuffer(validGlb, 'car.glb')).toBeNull();

    const badGlb = new ArrayBuffer(12);
    new DataView(badGlb).setUint32(0, 0xdeadbeef, true);
    expect(isValidGLBHeader(badGlb)).toBe(false);
    expect(validateImportedModelBuffer(badGlb, 'fake.glb')).toMatch(/magic bytes/i);

    const validGltf = new TextEncoder().encode(JSON.stringify({ asset: { version: '2.0' } })).buffer;
    expect(validateImportedModelBuffer(validGltf, 'car.gltf')).toBeNull();

    const badGltf = new TextEncoder().encode('not-json').buffer;
    expect(validateImportedModelBuffer(badGltf, 'car.gltf')).toMatch(/valid JSON/i);

    expect(MAX_IMPORT_FILE_BYTES).toBe(25 * 1024 * 1024);
  });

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
