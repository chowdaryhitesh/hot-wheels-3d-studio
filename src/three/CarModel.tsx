import React, { useEffect, useMemo } from 'react';
import { getHeadlightHex, getTaillightHex } from '../data/catalog';
import type { CarConfig, StudioInspectionState } from '../types/car';
import { DEFAULT_SCULPT } from '../types/car';
import { AccessoriesMesh } from './AccessoriesMesh';
import {
  buildCurvedSideDecalGeometry,
  buildCurvedSideGlassGeometry,
  buildCurvedTopDecalGeometry,
  buildCurvedWindshieldGeometry,
  buildLoftedBodyGeometry,
  buildLoftedCabinGeometry,
  computeCamberWheelCenterY,
} from './automotiveLoft';
import { CAR_BLUEPRINTS } from './carBlueprints';
import { buildDecalTextures, disposeDecalTextures } from './decalTextures';
import { createBodyMaterial, createWindowMaterial, getSharedMaterials } from './materials';
import { WheelAssembly } from './WheelAssembly';

const DEFAULT_INSPECTION: StudioInspectionState = {
  wireframe: false,
  xray: false,
  exploded: 0,
  showGridDimensions: false,
};

interface CarModelProps {
  config: CarConfig;
  inspection?: StudioInspectionState;
}

export const CarModel: React.FC<CarModelProps> = ({
  config,
  inspection = DEFAULT_INSPECTION,
}) => {
  const bp = CAR_BLUEPRINTS[config.model];
  const mats = getSharedMaterials();

  const sculpt = useMemo(
    () => ({ ...DEFAULT_SCULPT, ...(config.sculpt ?? {}) }),
    [config.sculpt],
  );

  // Dynamically transform blueprint stations based on user's precision Sculpt parameters!
  const sculptedBp = useMemo(() => {
    const wScale = sculpt.bodyWidthScale;
    const wbScale = sculpt.wheelbaseScale;
    const roofScale = sculpt.roofHeightScale;
    const hoodScale = sculpt.hoodLengthScale;
    const haunchScale = sculpt.haunchFlareScale;

    // Continuous piecewise-linear hinge at z = 0.65 keeps hood, front fender, arch, axle, and nose aligned
    const hoodHingeZ = 0.65;
    const mapZ = (z: number) =>
      z <= hoodHingeZ ? z * wbScale : (hoodHingeZ + (z - hoodHingeZ) * hoodScale) * wbScale;

    const mapBody = bp.bodyStations.map((st) => {
      const isRearHaunch = st.z < -0.6;
      const flare = isRearHaunch ? haunchScale : 1;
      return {
        ...st,
        z: mapZ(st.z),
        bottomW: st.bottomW * wScale,
        midW: st.midW * wScale * flare,
        shoulderW: st.shoulderW * wScale * (isRearHaunch ? Math.sqrt(flare) : 1),
      };
    });

    const cabinBaseY = bp.cabinStations[0].bottomY;
    const mapCabin = bp.cabinStations.map((st) => ({
      ...st,
      z: st.z * wbScale,
      bottomW: st.bottomW * wScale,
      midW: st.midW * wScale,
      shoulderW: st.shoulderW * wScale,
      midY: cabinBaseY + (st.midY - cabinBaseY) * roofScale,
      shoulderY: cabinBaseY + (st.shoulderY - cabinBaseY) * roofScale,
      centerY: cabinBaseY + (st.centerY - cabinBaseY) * roofScale,
    }));

    const arches = bp.arches.map((a) => ({
      ...a,
      centerZ: mapZ(a.centerZ),
      radius: a.radius * sculpt.wheelScale,
      carveDepth: (a.carveDepth ?? 0.62) * wScale,
    }));

    const archFrontX = bp.trackFrontX * wScale;
    const archRearX = bp.trackRearX * wScale * haunchScale;

    return {
      ...bp,
      bodyStations: mapBody,
      cabinStations: mapCabin,
      arches,
      frontAxleZ: mapZ(bp.frontAxleZ),
      rearAxleZ: mapZ(bp.rearAxleZ),
      lengthMinZ: mapZ(bp.lengthMinZ),
      lengthMaxZ: mapZ(bp.lengthMaxZ),
      frontWheelRadius: bp.frontWheelRadius * sculpt.wheelScale,
      rearWheelRadius: bp.rearWheelRadius * sculpt.wheelScale,
      frontWheelWidth: bp.frontWheelWidth * (0.9 + sculpt.wheelScale * 0.1),
      rearWheelWidth: bp.rearWheelWidth * (0.9 + sculpt.wheelScale * 0.1),
      archFrontX,
      archRearX,
      trackFrontX: archFrontX + sculpt.trackOffset,
      trackRearX: archRearX + sculpt.trackOffset,
      headlightPos: {
        ...bp.headlightPos,
        x: bp.headlightPos.x * wScale,
        z: mapZ(bp.headlightPos.z),
      },
      taillightPos: {
        ...bp.taillightPos,
        x: bp.taillightPos.x * wScale * Math.sqrt(haunchScale),
        z: mapZ(bp.taillightPos.z),
      },
      grillePos: {
        ...bp.grillePos,
        w: bp.grillePos.w * wScale,
        z: mapZ(bp.grillePos.z),
      },
      mirrorPos: {
        ...bp.mirrorPos,
        x: bp.mirrorPos.x * wScale,
        z: mapZ(bp.mirrorPos.z),
      },
      spoilerAnchor: {
        ...bp.spoilerAnchor,
        z: mapZ(bp.spoilerAnchor.z),
        width: bp.spoilerAnchor.width * wScale * Math.sqrt(haunchScale),
      },
      frontBumperAnchor: {
        ...bp.frontBumperAnchor,
        z: mapZ(bp.frontBumperAnchor.z),
        width: bp.frontBumperAnchor.width * wScale,
      },
      sideSkirtAnchor: {
        ...bp.sideSkirtAnchor,
        zRear: mapZ(bp.sideSkirtAnchor.zRear),
        zFront: mapZ(bp.sideSkirtAnchor.zFront),
        xOffset: bp.sideSkirtAnchor.xOffset * wScale,
      },
      roofAnchor: {
        ...bp.roofAnchor,
        y: cabinBaseY + (bp.roofAnchor.y - cabinBaseY) * roofScale,
        z: bp.roofAnchor.z * wbScale,
        width: bp.roofAnchor.width * wScale,
        length: bp.roofAnchor.length * wbScale,
      },
      sideDecal: {
        ...bp.sideDecal,
        zRear: mapZ(bp.sideDecal.zRear),
        zFront: mapZ(bp.sideDecal.zFront),
      },
      hoodDecal: {
        zStart: mapZ(bp.hoodDecal.zStart),
        zEnd: mapZ(bp.hoodDecal.zEnd),
        width: bp.hoodDecal.width * wScale,
      },
      roofDecal: {
        zStart: bp.roofDecal.zStart * wbScale,
        zEnd: bp.roofDecal.zEnd * wbScale,
        width: bp.roofDecal.width * wScale,
      },
      deckDecal: {
        zStart: mapZ(bp.deckDecal.zStart),
        zEnd: mapZ(bp.deckDecal.zEnd),
        width: bp.deckDecal.width * wScale,
      },
    };
  }, [bp, sculpt]);

  const geometries = useMemo(() => {
    const body = buildLoftedBodyGeometry(sculptedBp.bodyStations, sculptedBp.arches, {
      zSlices: 56,
      halfRingPts: 18,
    });
    const cabin = buildLoftedCabinGeometry(sculptedBp.cabinStations, 24, 14);
    const windshield = buildCurvedWindshieldGeometry(sculptedBp.cabinStations, 'front', 0.022);
    const rearGlass = buildCurvedWindshieldGeometry(sculptedBp.cabinStations, 'rear', 0.022);
    const sideGlassR = buildCurvedSideGlassGeometry(sculptedBp.cabinStations, 1, 0.036);
    const sideGlassL = buildCurvedSideGlassGeometry(sculptedBp.cabinStations, -1, 0.036);
    const sideDecalR = buildCurvedSideDecalGeometry(
      sculptedBp.bodyStations,
      sculptedBp.sideDecal.zRear,
      sculptedBp.sideDecal.zFront,
      sculptedBp.sideDecal.yBottom,
      sculptedBp.sideDecal.yTop,
      1,
      0.014,
    );
    const sideDecalL = buildCurvedSideDecalGeometry(
      sculptedBp.bodyStations,
      sculptedBp.sideDecal.zRear,
      sculptedBp.sideDecal.zFront,
      sculptedBp.sideDecal.yBottom,
      sculptedBp.sideDecal.yTop,
      -1,
      0.014,
    );
    const hoodDecal = buildCurvedTopDecalGeometry(
      sculptedBp.bodyStations,
      sculptedBp.hoodDecal.zStart,
      sculptedBp.hoodDecal.zEnd,
      sculptedBp.hoodDecal.width,
      0.018,
    );
    const roofDecal = buildCurvedTopDecalGeometry(
      sculptedBp.cabinStations,
      sculptedBp.roofDecal.zStart,
      sculptedBp.roofDecal.zEnd,
      sculptedBp.roofDecal.width,
      0.016,
    );
    const deckDecal = buildCurvedTopDecalGeometry(
      sculptedBp.bodyStations,
      sculptedBp.deckDecal.zStart,
      sculptedBp.deckDecal.zEnd,
      sculptedBp.deckDecal.width,
      0.018,
    );
    return {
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
    };
  }, [sculptedBp]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const bodyMaterial = useMemo(
    () =>
      createBodyMaterial(config.bodyColor, config.paintFinish, {
        clearcoat: sculpt.clearcoat,
        metallic: sculpt.metallic,
        roughness: sculpt.roughness,
        xray: inspection.xray,
        wireframe: inspection.wireframe,
      }),
    [
      config.bodyColor,
      config.paintFinish,
      sculpt.clearcoat,
      sculpt.metallic,
      sculpt.roughness,
      inspection.xray,
      inspection.wireframe,
    ],
  );
  useEffect(() => () => bodyMaterial.dispose(), [bodyMaterial]);

  const windowMaterial = useMemo(
    () =>
      createWindowMaterial(config.windowTint, {
        opacity: sculpt.windowOpacity,
        wireframe: inspection.wireframe,
      }),
    [config.windowTint, sculpt.windowOpacity, inspection.wireframe],
  );
  useEffect(() => () => windowMaterial.dispose(), [windowMaterial]);

  const decals = useMemo(
    () =>
      buildDecalTextures(
        config.decalType,
        config.decalColor,
        config.decalNumber,
        config.customText,
      ),
    [config.decalType, config.decalColor, config.decalNumber, config.customText],
  );
  useEffect(() => () => disposeDecalTextures(decals), [decals]);

  const headlightHex = getHeadlightHex(config.headlightColor);
  const taillightHex = getTaillightHex(config.taillightColor);

  const exp = inspection.exploded;
  const expBodyY = exp * 0.25;
  const expCabinY = exp * 0.78;
  const expGlassY = exp * 1.18;
  const expWheelX = exp * 0.62;
  const expInteriorY = exp * 0.05;

  const cabinMidY = sculptedBp.cabinStations[0].bottomY;
  const cabinSeatZ = (sculptedBp.cabinStations[1].z + sculptedBp.cabinStations[2].z) * 0.5;
  const cabinFrontZ = sculptedBp.cabinStations[sculptedBp.cabinStations.length - 2].z;
  const doorHandleZ = (sculptedBp.sideDecal.zRear + sculptedBp.sideDecal.zFront) * 0.35;
  const doorHandleY = sculptedBp.sideDecal.yTop + 0.02;
  const bPillarZ = (sculptedBp.cabinStations[1].z + sculptedBp.cabinStations[2].z) * 0.42;
  const camberRad = (sculpt.wheelCamberDeg * Math.PI) / 180;
  // Lift tire center for camber so lowest tire edge rests cleanly on y = 0: R*cos(|θ|) + (W/2)*sin(|θ|)
  const wheelCenterYF = computeCamberWheelCenterY(
    sculptedBp.frontWheelRadius,
    sculptedBp.frontWheelWidth,
    sculpt.wheelCamberDeg,
  );
  const wheelCenterYR = computeCamberWheelCenterY(
    sculptedBp.rearWheelRadius,
    sculptedBp.rearWheelWidth,
    sculpt.wheelCamberDeg,
  );

  return (
    <group name={`car-${sculptedBp.id}`}>
      {/* Body + Chassis + Exterior Trim Group (moves with Ride Height & Exploded View) */}
      <group position={[0, sculpt.rideHeightOffset + expBodyY, 0]} name="chassis-assembly">
        <mesh geometry={geometries.body} material={bodyMaterial} castShadow receiveShadow />

        {/* Precision CNC Wheel-Arch Lip Collars (fixed to body width, unaffected by wheel trackOffset) */}
        {[-1, 1].map((s) => (
          <React.Fragment key={`arch-collar-${s}`}>
            <mesh
              position={[
                s * (sculptedBp.archFrontX + 0.02),
                sculptedBp.frontWheelRadius,
                sculptedBp.frontAxleZ,
              ]}
              rotation={[0, Math.PI / 2, 0]}
              material={bp.id === 'suv' ? mats.trimBlack : bodyMaterial}
              castShadow
            >
              <torusGeometry args={[sculptedBp.frontWheelRadius + 0.055, bp.id === 'suv' ? 0.044 : 0.026, 12, 36, Math.PI * 1.04]} />
            </mesh>
            <mesh
              position={[
                s * (sculptedBp.archRearX + 0.02),
                sculptedBp.rearWheelRadius,
                sculptedBp.rearAxleZ,
              ]}
              rotation={[0, Math.PI / 2, 0]}
              material={bp.id === 'suv' ? mats.trimBlack : bodyMaterial}
              castShadow
            >
              <torusGeometry args={[sculptedBp.rearWheelRadius + 0.055, bp.id === 'suv' ? 0.046 : 0.028, 12, 36, Math.PI * 1.04]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Inner Dark Wheel-Well Tubs (fixed to body width, unaffected by wheel trackOffset) */}
        {[-1, 1].map((s) => (
          <React.Fragment key={`well-${s}`}>
            <mesh
              position={[
                s * (sculptedBp.archFrontX - sculptedBp.frontWheelWidth * 0.48),
                sculptedBp.frontWheelRadius,
                sculptedBp.frontAxleZ,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.wheelWell}
            >
              <cylinderGeometry
                args={[
                  sculptedBp.frontWheelRadius + 0.05,
                  sculptedBp.frontWheelRadius + 0.05,
                  sculptedBp.frontWheelWidth + 0.14,
                  28,
                  1,
                  false,
                  0,
                  Math.PI,
                ]}
              />
            </mesh>
            <mesh
              position={[
                s * (sculptedBp.archRearX - sculptedBp.rearWheelWidth * 0.48),
                sculptedBp.rearWheelRadius,
                sculptedBp.rearAxleZ,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.wheelWell}
            >
              <cylinderGeometry
                args={[
                  sculptedBp.rearWheelRadius + 0.05,
                  sculptedBp.rearWheelRadius + 0.05,
                  sculptedBp.rearWheelWidth + 0.14,
                  28,
                  1,
                  false,
                  0,
                  Math.PI,
                ]}
              />
            </mesh>
          </React.Fragment>
        ))}

        {/* Precision Panel Shut-Lines (Door Seams + Fender Side-Gill Vents) */}
        {[-1, 1].map((s) => (
          <React.Fragment key={`seam-${s}`}>
            <mesh
              position={[
                s * (sculptedBp.bodyStations[4].midW + 0.006),
                sculptedBp.sideDecal.yTop - 0.18,
                sculptedBp.sideDecal.zFront - 0.02,
              ]}
              material={mats.wheelWell}
            >
              <boxGeometry args={[0.012, 0.46, 0.012]} />
            </mesh>
            <mesh
              position={[
                s * (sculptedBp.bodyStations[4].midW + 0.006),
                sculptedBp.sideDecal.yTop - 0.16,
                sculptedBp.sideDecal.zRear + 0.05,
              ]}
              material={mats.wheelWell}
            >
              <boxGeometry args={[0.012, 0.42, 0.012]} />
            </mesh>
            {/* Front Fender Side-Gill Extractor */}
            {bp.id !== 'classic' && (
              <mesh
                position={[
                  s * (sculptedBp.bodyStations[5].midW + 0.008),
                  sculptedBp.frontWheelRadius + 0.14,
                  sculptedBp.frontAxleZ - sculptedBp.frontWheelRadius - 0.22,
                ]}
                rotation={[0, 0, s * -0.05]}
                material={mats.glossBlack}
              >
                <boxGeometry args={[0.014, 0.16, 0.055]} />
              </mesh>
            )}
          </React.Fragment>
        ))}

        {/* Lower Front Corner Brake-Duct Air Intakes */}
        {bp.id !== 'classic' &&
          [-1, 1].map((s) => (
            <mesh
              key={`duct-${s}`}
              position={[
                s * (sculptedBp.grillePos.w * 0.56),
                sculptedBp.grillePos.y,
                sculptedBp.grillePos.z - 0.07,
              ]}
              rotation={[0, s * 0.25, 0]}
              material={mats.grille}
            >
              <boxGeometry args={[0.24, sculptedBp.grillePos.h * 0.85, 0.045]} />
            </mesh>
          ))}

        {/* Sculpted Hood Heat Extractor Vents */}
        {bp.hasHoodVents &&
          [-0.32 * sculpt.bodyWidthScale, 0.32 * sculpt.bodyWidthScale].map((vx, idx) => (
            <mesh
              key={`hv-${idx}`}
              position={[
                vx,
                bp.id === 'supercar' ? 0.675 : bp.id === 'muscle' ? 0.915 : 0.775,
                sculptedBp.frontAxleZ + 0.16,
              ]}
              rotation={[bp.id === 'supercar' ? 0.24 : bp.id === 'muscle' ? 0.04 : 0.18, 0, 0]}
              material={mats.glossBlack}
            >
              <boxGeometry args={[0.16, 0.018, 0.26]} />
            </mesh>
          ))}

        {/* Recessed Honeycomb Front Grille */}
        <group position={[0, sculptedBp.grillePos.y, sculptedBp.grillePos.z]}>
          <mesh material={mats.glossBlack}>
            <boxGeometry args={[sculptedBp.grillePos.w + 0.06, sculptedBp.grillePos.h + 0.04, 0.055]} />
          </mesh>
          <mesh position={[0, 0, 0.03]} material={mats.grille}>
            <planeGeometry args={[sculptedBp.grillePos.w, sculptedBp.grillePos.h]} />
          </mesh>
          {(bp.grilleStyle === 'classic' || bp.grilleStyle === 'suv') &&
            [-0.36, -0.18, 0, 0.18, 0.36].map((frac, idx) => (
              <mesh
                key={idx}
                position={[frac * sculptedBp.grillePos.w, 0, 0.035]}
                material={bp.grilleStyle === 'classic' ? mats.chrome : mats.gunmetal}
              >
                <boxGeometry args={[0.026, sculptedBp.grillePos.h * 0.92, 0.022]} />
              </mesh>
            ))}
          {bp.grilleStyle === 'muscle' && (
            <mesh position={[0, 0, 0.036]} material={mats.chrome}>
              <boxGeometry args={[sculptedBp.grillePos.w * 0.96, 0.022, 0.022]} />
            </mesh>
          )}
        </group>

        {/* Multi-Element Headlights with Clear Polycarbonate Lens Covers */}
        {[-1, 1].map((s) => (
          <group
            key={`hl-${s}`}
            position={[s * sculptedBp.headlightPos.x, sculptedBp.headlightPos.y, sculptedBp.headlightPos.z]}
            rotation={[bp.headlightPos.pitch, s * bp.headlightPos.yaw, 0]}
          >
            {bp.headlightStyle === 'round-pod' ? (
              <>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
                  <cylinderGeometry args={[0.125, 0.138, 0.13, 24]} />
                </mesh>
                <mesh position={[0, 0, 0.058]}>
                  <circleGeometry args={[0.1, 24]} />
                  <meshStandardMaterial
                    color={headlightHex}
                    emissive={headlightHex}
                    emissiveIntensity={2.0}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0, 0, 0.068]} material={mats.headlightGlass}>
                  <sphereGeometry args={[0.102, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
                </mesh>
              </>
            ) : (
              <>
                <mesh material={mats.glossBlack}>
                  <boxGeometry args={[0.31, bp.headlightStyle === 'suv-block' ? 0.145 : 0.088, 0.085]} />
                </mesh>
                {[-0.07, 0.07].map((px) => (
                  <mesh key={px} position={[px, 0.004, 0.045]}>
                    <circleGeometry args={[bp.headlightStyle === 'suv-block' ? 0.036 : 0.025, 16]} />
                    <meshStandardMaterial
                      color={headlightHex}
                      emissive={headlightHex}
                      emissiveIntensity={2.2}
                      toneMapped={false}
                    />
                  </mesh>
                ))}
                <mesh position={[0, bp.headlightStyle === 'suv-block' ? -0.046 : -0.028, 0.046]}>
                  <boxGeometry args={[0.27, 0.016, 0.012]} />
                  <meshStandardMaterial
                    color={headlightHex}
                    emissive={headlightHex}
                    emissiveIntensity={2.1}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0, 0, 0.056]} material={mats.headlightGlass}>
                  <boxGeometry args={[0.305, bp.headlightStyle === 'suv-block' ? 0.14 : 0.084, 0.018]} />
                </mesh>
              </>
            )}
          </group>
        ))}

        {/* Classic Chrome Split Bumpers */}
        {bp.hasChromeBumpers && (
          <>
            <mesh position={[0, 0.36, sculptedBp.lengthMaxZ + 0.04 + exp * 0.55]} castShadow material={mats.chrome}>
              <boxGeometry args={[1.28 * sculpt.bodyWidthScale, 0.082, 0.09]} />
            </mesh>
            <mesh position={[0, 0.35, sculptedBp.lengthMinZ - 0.04 - exp * 0.55]} castShadow material={mats.chrome}>
              <boxGeometry args={[1.22 * sculpt.bodyWidthScale, 0.078, 0.09]} />
            </mesh>
          </>
        )}

        {/* Mid-Engine Bay Glass & Exposed V12 Intake Plenums */}
        {bp.hasMidEngineBay && (
          <group position={[0, sculptedBp.spoilerAnchor.y + 0.01, -1.32 * sculpt.wheelbaseScale]}>
            <mesh material={mats.wheelWell}>
              <boxGeometry args={[0.68, 0.04, 0.78]} />
            </mesh>
            {[-0.17, 0.17].map((ex) => (
              <mesh key={ex} position={[ex, 0.028, 0]} material={mats.gunmetal}>
                <boxGeometry args={[0.14, 0.032, 0.58]} />
              </mesh>
            ))}
            {[-0.22, -0.08, 0.06, 0.2].map((rz) => (
              <mesh key={rz} position={[0, 0.046, rz]} material={mats.caliperRed}>
                <boxGeometry args={[0.42, 0.014, 0.022]} />
              </mesh>
            ))}
          </group>
        )}

        {/* SUV Tailgate Spare Tire */}
        {bp.hasRearSpareTire && (
          <group position={[0, 0.94, sculptedBp.lengthMinZ - 0.16 - exp * 0.45]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow material={mats.tireRubber}>
              <cylinderGeometry args={[0.36, 0.36, 0.21, 28]} />
            </mesh>
            <mesh position={[0, 0, -0.11]} rotation={[Math.PI / 2, 0, 0]} material={bodyMaterial}>
              <cylinderGeometry args={[0.25, 0.25, 0.036, 24]} />
            </mesh>
          </group>
        )}

        {/* Taillights */}
        {bp.taillightStyle === 'lightbar' ? (
          <group position={[0, sculptedBp.taillightPos.y, sculptedBp.taillightPos.z]}>
            <mesh material={mats.glossBlack}>
              <boxGeometry args={[1.48 * sculpt.bodyWidthScale, 0.088, 0.055]} />
            </mesh>
            <mesh position={[0, 0, -0.03]}>
              <boxGeometry args={[1.42 * sculpt.bodyWidthScale, 0.036, 0.014]} />
              <meshStandardMaterial
                color={taillightHex}
                emissive={taillightHex}
                emissiveIntensity={2.3}
                toneMapped={false}
              />
            </mesh>
          </group>
        ) : (
          [-1, 1].map((s) => (
            <group key={`tl-${s}`} position={[s * sculptedBp.taillightPos.x, sculptedBp.taillightPos.y, sculptedBp.taillightPos.z]}>
              {bp.taillightStyle === 'round-twin' ? (
                [-0.08, 0.08].map((ox) => (
                  <group key={ox} position={[ox, 0, 0]}>
                    <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
                      <cylinderGeometry args={[0.072, 0.072, 0.058, 20]} />
                    </mesh>
                    <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
                      <circleGeometry args={[0.055, 20]} />
                      <meshStandardMaterial
                        color={taillightHex}
                        emissive={taillightHex}
                        emissiveIntensity={2.1}
                        toneMapped={false}
                      />
                    </mesh>
                  </group>
                ))
              ) : bp.taillightStyle === 'vertical' ? (
                <mesh>
                  <boxGeometry args={[0.1, 0.34, 0.055]} />
                  <meshStandardMaterial
                    color={taillightHex}
                    emissive={taillightHex}
                    emissiveIntensity={2.0}
                    toneMapped={false}
                  />
                </mesh>
              ) : bp.taillightStyle === 'triple-bar' ? (
                [-0.1, 0, 0.1].map((ox) => (
                  <mesh key={ox} position={[ox, 0, -0.01]}>
                    <boxGeometry args={[0.06, 0.15, 0.048]} />
                    <meshStandardMaterial
                      color={taillightHex}
                      emissive={taillightHex}
                      emissiveIntensity={2.1}
                      toneMapped={false}
                    />
                  </mesh>
                ))
              ) : (
                <>
                  <mesh material={mats.glossBlack}>
                    <boxGeometry args={[0.34, 0.095, 0.05]} />
                  </mesh>
                  <mesh position={[0, 0, -0.028]}>
                    <boxGeometry args={[0.3, 0.042, 0.014]} />
                    <meshStandardMaterial
                      color={taillightHex}
                      emissive={taillightHex}
                      emissiveIntensity={2.2}
                      toneMapped={false}
                    />
                  </mesh>
                </>
              )}
            </group>
          ))
        )}

        {/* Carbon Rear Diffuser with Strakes & Hollow Exhaust Tips */}
        <group position={[0, sculptedBp.bodyStations[0].bottomY + 0.04, sculptedBp.lengthMinZ + 0.05 - exp * 0.25]}>
          <mesh material={mats.carbon}>
            <boxGeometry args={[1.18 * sculpt.bodyWidthScale, 0.13, 0.15]} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((fx) => (
            <mesh key={fx} position={[fx * sculpt.bodyWidthScale, -0.01, -0.085]} material={mats.glossBlack}>
              <boxGeometry args={[0.022, 0.11, 0.07]} />
            </mesh>
          ))}
          {(bp.exhaustStyle === 'quad'
            ? [-0.46, -0.34, 0.34, 0.46]
            : bp.exhaustStyle === 'center-dual'
              ? [-0.1, 0.1]
              : bp.exhaustStyle === 'dual'
                ? [-0.42, 0.42]
                : []
          ).map((ex) => (
            <group
              key={ex}
              position={[ex * sculpt.bodyWidthScale, bp.exhaustStyle === 'center-dual' ? 0.09 : 0.02, -0.09]}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
                <cylinderGeometry args={[0.048, 0.048, 0.14, 18, 1, true]} />
              </mesh>
              <mesh position={[0, 0, -0.068]} rotation={[0, Math.PI, 0]} material={mats.wheelWell}>
                <circleGeometry args={[0.044, 16]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Muscle Side Exit Exhaust Pipes */}
        {bp.exhaustStyle === 'side-dual' &&
          [-1, 1].map((s) => (
            <mesh
              key={`se-${s}`}
              position={[s * (0.87 * sculpt.bodyWidthScale), 0.25, -0.58 * sculpt.wheelbaseScale]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.chrome}
            >
              <cylinderGeometry args={[0.036, 0.036, 0.3, 14, 1, true]} />
            </mesh>
          ))}

        {/* Side Mirrors */}
        {[-1, 1].map((s) => (
          <group key={`mir-${s}`} position={[s * (sculptedBp.mirrorPos.x + exp * 0.45), sculptedBp.mirrorPos.y, sculptedBp.mirrorPos.z]}>
            <mesh position={[-s * 0.06, -0.038, 0]} rotation={[0, 0, s * 0.48]} material={mats.trimBlack}>
              <boxGeometry args={[0.12, 0.024, 0.048]} />
            </mesh>
            <mesh castShadow scale={[1.15, 0.72, 0.85]} material={bodyMaterial}>
              <sphereGeometry args={[0.072, 16, 12]} />
            </mesh>
            <mesh position={[0, 0, -0.056]} rotation={[0, Math.PI, 0]} material={mats.chrome}>
              <circleGeometry args={[0.048, 14]} />
            </mesh>
            <mesh position={[s * 0.05, 0, 0.048]}>
              <boxGeometry args={[0.055, 0.012, 0.01]} />
              <meshStandardMaterial color="#ffaa1d" emissive="#ffaa1d" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}

        {/* Flush Door Handles & Fuel Filler Cap */}
        {[-1, 1].map((s) => (
          <mesh
            key={`dh-${s}`}
            position={[s * (sculptedBp.bodyStations[4].shoulderW + 0.015), doorHandleY, doorHandleZ]}
            material={mats.glossBlack}
          >
            <boxGeometry args={[0.018, 0.022, 0.14]} />
          </mesh>
        ))}
        <mesh
          position={[sculptedBp.bodyStations[2].shoulderW + 0.015, sculptedBp.bodyStations[2].shoulderY - 0.12, sculptedBp.rearAxleZ - 0.18]}
          rotation={[0, Math.PI / 2, 0]}
          material={mats.trimBlack}
        >
          <ringGeometry args={[0.052, 0.062, 20]} />
        </mesh>

        {/* Branded License Plate */}
        <mesh
          position={[0, sculptedBp.bodyStations[0].bottomY + 0.28, sculptedBp.lengthMinZ - 0.032 - exp * 0.35]}
          rotation={[0, Math.PI, 0]}
          material={mats.licensePlate}
        >
          <planeGeometry args={[0.42, 0.135]} />
        </mesh>

        {/* Conformal Curved Side & Hood & Deck Decals */}
        {decals.sideRightTexture && (
          <mesh geometry={geometries.sideDecalR}>
            <meshStandardMaterial
              key={`sr-${config.decalType}-${config.decalColor}-${config.customText}-${config.decalNumber}`}
              map={decals.sideRightTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-2}
              roughness={config.paintFinish === 'matte' ? 0.72 : 0.22}
            />
          </mesh>
        )}
        {decals.sideLeftTexture && (
          <mesh geometry={geometries.sideDecalL}>
            <meshStandardMaterial
              key={`sl-${config.decalType}-${config.decalColor}-${config.customText}-${config.decalNumber}`}
              map={decals.sideLeftTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-2}
              roughness={config.paintFinish === 'matte' ? 0.72 : 0.22}
            />
          </mesh>
        )}
        {decals.topTexture && (
          <mesh geometry={geometries.hoodDecal}>
            <meshStandardMaterial
              key={`hd-${config.decalType}-${config.decalColor}-${config.decalNumber}`}
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-3}
              roughness={config.paintFinish === 'matte' ? 0.72 : 0.2}
            />
          </mesh>
        )}
        {decals.topTexture && config.decalType === 'stripes' && (
          <mesh geometry={geometries.deckDecal}>
            <meshStandardMaterial
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-3}
              roughness={config.paintFinish === 'matte' ? 0.72 : 0.22}
            />
          </mesh>
        )}
      </group>

      {/* Cabin Greenhouse Shell (separates vertically in Exploded View) */}
      <group position={[0, sculpt.rideHeightOffset + expCabinY, 0]} name="cabin-assembly">
        <mesh geometry={geometries.cabin} material={bodyMaterial} castShadow receiveShadow />

        {bp.hasSharkFin && (
          <mesh
            position={[0, sculptedBp.cabinStations[1].centerY - 0.12, -1.42 * sculpt.wheelbaseScale]}
            rotation={[0.07, 0, 0]}
            castShadow
            material={bodyMaterial}
          >
            <boxGeometry args={[0.036, 0.3, 1.12 * sculpt.wheelbaseScale]} />
          </mesh>
        )}

        {/* B-Pillar Vertical Glass Dividers */}
        {[-1, 1].map((s) => (
          <mesh
            key={`bp-${s}`}
            position={[
              s * (sculptedBp.cabinStations[2].midW + 0.032),
              (sculptedBp.cabinStations[2].midY + sculptedBp.cabinStations[2].shoulderY) * 0.5,
              bPillarZ,
            ]}
            rotation={[0, 0, s * 0.22]}
            material={mats.glossBlack}
          >
            <boxGeometry args={[0.02, 0.3 * sculpt.roofHeightScale, 0.06]} />
          </mesh>
        ))}

        {/* Windshield Wipers */}
        {[-0.22, 0.14].map((wx) => (
          <mesh
            key={`wp-${wx}`}
            position={[
              wx,
              sculptedBp.cabinStations[sculptedBp.cabinStations.length - 1].shoulderY + 0.008,
              sculptedBp.cabinStations[sculptedBp.cabinStations.length - 1].z - 0.08,
            ]}
            rotation={[0, 0.12, 0]}
            material={mats.trimBlack}
          >
            <boxGeometry args={[0.36, 0.01, 0.016]} />
          </mesh>
        ))}

        {/* Shark-Fin Roof Antenna */}
        <mesh
          position={[0, sculptedBp.roofAnchor.y + 0.038, sculptedBp.roofDecal.zStart + 0.16]}
          rotation={[-0.28, 0, 0]}
          material={mats.glossBlack}
        >
          <boxGeometry args={[0.028, 0.072, 0.12]} />
        </mesh>

        {decals.topTexture && config.decalType === 'stripes' && (
          <mesh geometry={geometries.roofDecal}>
            <meshStandardMaterial
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-3}
              roughness={config.paintFinish === 'matte' ? 0.72 : 0.22}
            />
          </mesh>
        )}
      </group>

      {/* Glass Canopy Assembly (separates higher in Exploded View) */}
      <group position={[0, sculpt.rideHeightOffset + expGlassY, 0]} name="glass-assembly">
        <mesh geometry={geometries.windshield} material={windowMaterial} />
        <mesh geometry={geometries.rearGlass} material={windowMaterial} />
        <mesh geometry={geometries.sideGlassR} material={windowMaterial} />
        <mesh geometry={geometries.sideGlassL} material={windowMaterial} />
      </group>

      {/* Interior Cockpit Assembly */}
      <group position={[0, sculpt.rideHeightOffset + expInteriorY, 0]} name="interior-assembly">
        <mesh position={[0, cabinMidY + 0.05, cabinSeatZ + 0.12]} material={mats.interiorLeather}>
          <boxGeometry args={[sculptedBp.cabinStations[1].bottomW * 1.25, 0.08, 0.85 * sculpt.wheelbaseScale]} />
        </mesh>
        {[-0.25 * sculpt.bodyWidthScale, 0.25 * sculpt.bodyWidthScale].map((sx, idx) => (
          <group key={idx} position={[sx, cabinMidY + 0.12, cabinSeatZ - 0.02]}>
            <mesh material={mats.interiorLeather}>
              <boxGeometry args={[0.3, 0.08, 0.34]} />
            </mesh>
            <mesh position={[0, 0.16, -0.14]} rotation={[-0.2, 0, 0]} material={mats.interiorAccent}>
              <boxGeometry args={[0.28, 0.28, 0.075]} />
            </mesh>
            <mesh position={[0, 0.33, -0.17]} rotation={[-0.12, 0, 0]} material={mats.interiorLeather}>
              <boxGeometry args={[0.16, 0.1, 0.06]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, cabinMidY + 0.14, cabinFrontZ + 0.02]} material={mats.interiorLeather}>
          <boxGeometry args={[sculptedBp.cabinStations[2].bottomW * 1.22, 0.14, 0.26]} />
        </mesh>
        <mesh position={[-0.24 * sculpt.bodyWidthScale, cabinMidY + 0.18, cabinFrontZ - 0.12]} rotation={[0, Math.PI, 0]} material={mats.dashScreen}>
          <planeGeometry args={[0.26, 0.082]} />
        </mesh>
        <group position={[-0.24 * sculpt.bodyWidthScale, cabinMidY + 0.19, cabinFrontZ - 0.24]} rotation={[0.38, 0, 0]}>
          <mesh material={mats.trimBlack}>
            <torusGeometry args={[0.085, 0.014, 8, 22]} />
          </mesh>
          <mesh position={[0, 0.084, 0]} material={mats.caliperRed}>
            <boxGeometry args={[0.022, 0.018, 0.02]} />
          </mesh>
        </group>
      </group>

      {/* Aero Accessories (with live Spoiler Height, Pitch & Exploded offsets) */}
      <group position={[0, sculpt.rideHeightOffset, 0]}>
        <AccessoriesMesh
          bp={sculptedBp}
          bodyMaterial={bodyMaterial}
          spoiler={config.spoiler}
          frontBumper={config.frontBumper}
          sideSkirts={config.sideSkirts}
          roofAccessory={config.roofAccessory}
          spoilerHeightScale={sculpt.spoilerHeightScale}
          spoilerPitchDeg={sculpt.spoilerPitchDeg}
          exploded={exp}
        />
      </group>

      {/* 4 Precision Concave Forged Wheels (live Scale, Track Offset, Camber, and Exploded View!) */}
      <group name="wheels-assembly">
        <group position={[sculptedBp.trackFrontX + expWheelX, wheelCenterYF, sculptedBp.frontAxleZ]} rotation={[0, 0, -camberRad]}>
          <WheelAssembly style={config.wheelStyle} radius={sculptedBp.frontWheelRadius} width={sculptedBp.frontWheelWidth} side={1} position={[0, 0, 0]} />
        </group>
        <group position={[-(sculptedBp.trackFrontX + expWheelX), wheelCenterYF, sculptedBp.frontAxleZ]} rotation={[0, 0, camberRad]}>
          <WheelAssembly style={config.wheelStyle} radius={sculptedBp.frontWheelRadius} width={sculptedBp.frontWheelWidth} side={-1} position={[0, 0, 0]} />
        </group>
        <group position={[sculptedBp.trackRearX + expWheelX, wheelCenterYR, sculptedBp.rearAxleZ]} rotation={[0, 0, -camberRad]}>
          <WheelAssembly style={config.wheelStyle} radius={sculptedBp.rearWheelRadius} width={sculptedBp.rearWheelWidth} side={1} position={[0, 0, 0]} />
        </group>
        <group position={[-(sculptedBp.trackRearX + expWheelX), wheelCenterYR, sculptedBp.rearAxleZ]} rotation={[0, 0, camberRad]}>
          <WheelAssembly style={config.wheelStyle} radius={sculptedBp.rearWheelRadius} width={sculptedBp.rearWheelWidth} side={-1} position={[0, 0, 0]} />
        </group>
      </group>
    </group>
  );
};
