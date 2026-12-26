import React, { useEffect, useMemo } from 'react';
import { getHeadlightHex, getTaillightHex } from '../data/catalog';
import type { CarConfig } from '../types/car';
import { AccessoriesMesh } from './AccessoriesMesh';
import {
  buildCurvedSideDecalGeometry,
  buildCurvedSideGlassGeometry,
  buildCurvedTopDecalGeometry,
  buildCurvedWindshieldGeometry,
  buildLoftedBodyGeometry,
  buildLoftedCabinGeometry,
} from './automotiveLoft';
import { CAR_BLUEPRINTS } from './carBlueprints';
import { buildDecalTextures, disposeDecalTextures } from './decalTextures';
import { createBodyMaterial, createWindowMaterial, getSharedMaterials } from './materials';
import { WheelAssembly } from './WheelAssembly';

interface CarModelProps {
  config: CarConfig;
}

export const CarModel: React.FC<CarModelProps> = ({ config }) => {
  const bp = CAR_BLUEPRINTS[config.model];
  const mats = getSharedMaterials();

  const geometries = useMemo(() => {
    const body = buildLoftedBodyGeometry(bp.bodyStations, bp.arches, {
      zSlices: 52,
      halfRingPts: 18,
    });
    const cabin = buildLoftedCabinGeometry(bp.cabinStations, 24, 14);
    const windshield = buildCurvedWindshieldGeometry(bp.cabinStations, 'front', 0.022);
    const rearGlass = buildCurvedWindshieldGeometry(bp.cabinStations, 'rear', 0.022);
    const sideGlassR = buildCurvedSideGlassGeometry(bp.cabinStations, 1, 0.036);
    const sideGlassL = buildCurvedSideGlassGeometry(bp.cabinStations, -1, 0.036);
    const sideDecalR = buildCurvedSideDecalGeometry(
      bp.bodyStations,
      bp.sideDecal.zRear,
      bp.sideDecal.zFront,
      bp.sideDecal.yBottom,
      bp.sideDecal.yTop,
      1,
      0.014,
    );
    const sideDecalL = buildCurvedSideDecalGeometry(
      bp.bodyStations,
      bp.sideDecal.zRear,
      bp.sideDecal.zFront,
      bp.sideDecal.yBottom,
      bp.sideDecal.yTop,
      -1,
      0.014,
    );
    const hoodDecal = buildCurvedTopDecalGeometry(
      bp.bodyStations,
      bp.hoodDecal.zStart,
      bp.hoodDecal.zEnd,
      bp.hoodDecal.width,
      0.018,
    );
    const roofDecal = buildCurvedTopDecalGeometry(
      bp.cabinStations,
      bp.roofDecal.zStart,
      bp.roofDecal.zEnd,
      bp.roofDecal.width,
      0.016,
    );
    const deckDecal = buildCurvedTopDecalGeometry(
      bp.bodyStations,
      bp.deckDecal.zStart,
      bp.deckDecal.zEnd,
      bp.deckDecal.width,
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
  }, [bp]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const bodyMaterial = useMemo(
    () => createBodyMaterial(config.bodyColor, config.paintFinish),
    [config.bodyColor, config.paintFinish],
  );
  useEffect(() => () => bodyMaterial.dispose(), [bodyMaterial]);

  const windowMaterial = useMemo(
    () => createWindowMaterial(config.windowTint),
    [config.windowTint],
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
  const cabinMidY = bp.cabinStations[0].bottomY;
  const cabinSeatZ = (bp.cabinStations[1].z + bp.cabinStations[2].z) * 0.5;
  const cabinFrontZ = bp.cabinStations[bp.cabinStations.length - 2].z;
  const doorHandleZ = (bp.sideDecal.zRear + bp.sideDecal.zFront) * 0.35;
  const doorHandleY = bp.sideDecal.yTop + 0.02;

  return (
    <group name={`car-${bp.id}`}>
      {/* Sculpted Compound-Curved Body Loft */}
      <mesh geometry={geometries.body} material={bodyMaterial} castShadow receiveShadow />

      {/* Compound-Curved Cabin Greenhouse */}
      <mesh geometry={geometries.cabin} material={bodyMaterial} castShadow receiveShadow />

      {/* Wrap-Around Curved Windshield, Rear Glass, and Side Windows */}
      <mesh geometry={geometries.windshield} material={windowMaterial} />
      <mesh geometry={geometries.rearGlass} material={windowMaterial} />
      <mesh geometry={geometries.sideGlassR} material={windowMaterial} />
      <mesh geometry={geometries.sideGlassL} material={windowMaterial} />

      {/* Inner Dark Wheel Wells (no daylight bleed) */}
      {[-1, 1].map((s) => (
        <React.Fragment key={`well-${s}`}>
          <mesh
            position={[
              s * (bp.trackFrontX - bp.frontWheelWidth * 0.48),
              bp.frontWheelRadius,
              bp.frontAxleZ,
            ]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.wheelWell}
          >
            <cylinderGeometry
              args={[
                bp.frontWheelRadius + 0.055,
                bp.frontWheelRadius + 0.055,
                bp.frontWheelWidth + 0.14,
                24,
                1,
                false,
                0,
                Math.PI,
              ]}
            />
          </mesh>
          <mesh
            position={[
              s * (bp.trackRearX - bp.rearWheelWidth * 0.48),
              bp.rearWheelRadius,
              bp.rearAxleZ,
            ]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.wheelWell}
          >
            <cylinderGeometry
              args={[
                bp.rearWheelRadius + 0.055,
                bp.rearWheelRadius + 0.055,
                bp.rearWheelWidth + 0.14,
                24,
                1,
                false,
                0,
                Math.PI,
              ]}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Sculpted Hood Heat Extractor Vents (flush with hood slope) */}
      {bp.hasHoodVents &&
        [-0.32, 0.32].map((vx) => (
          <mesh
            key={`hv-${vx}`}
            position={[
              vx,
              bp.id === 'supercar' ? 0.675 : bp.id === 'muscle' ? 0.915 : 0.775,
              bp.frontAxleZ + 0.16,
            ]}
            rotation={[bp.id === 'supercar' ? 0.24 : bp.id === 'muscle' ? 0.04 : 0.18, 0, 0]}
            material={mats.glossBlack}
          >
            <boxGeometry args={[0.16, 0.018, 0.26]} />
          </mesh>
        ))}

      {/* SUV Rugged Matte Cladding Arch Accents */}
      {bp.id === 'suv' &&
        [-1, 1].map((s) => (
          <React.Fragment key={`cl-${s}`}>
            <mesh
              position={[s * 0.94, bp.frontWheelRadius, bp.frontAxleZ]}
              rotation={[0, Math.PI / 2, 0]}
              material={mats.trimBlack}
            >
              <torusGeometry args={[bp.frontWheelRadius + 0.055, 0.045, 10, 24, Math.PI * 1.05]} />
            </mesh>
            <mesh
              position={[s * 0.94, bp.rearWheelRadius, bp.rearAxleZ]}
              rotation={[0, Math.PI / 2, 0]}
              material={mats.trimBlack}
            >
              <torusGeometry args={[bp.rearWheelRadius + 0.055, 0.045, 10, 24, Math.PI * 1.05]} />
            </mesh>
          </React.Fragment>
        ))}

      {/* Detailed Leather Cockpit Interior (Seats, Headrests, Dash, Digital Cluster, Wheel) */}
      <group name="interior">
        <mesh
          position={[0, cabinMidY + 0.05, cabinSeatZ + 0.12]}
          material={mats.interiorLeather}
        >
          <boxGeometry args={[bp.cabinStations[1].bottomW * 1.25, 0.08, 0.85]} />
        </mesh>
        {[-0.25, 0.25].map((sx) => (
          <group key={sx} position={[sx, cabinMidY + 0.12, cabinSeatZ - 0.02]}>
            <mesh material={mats.interiorLeather}>
              <boxGeometry args={[0.3, 0.08, 0.34]} />
            </mesh>
            <mesh position={[0, 0.16, -0.14]} rotation={[-0.2, 0, 0]} material={mats.interiorAccent}>
              <boxGeometry args={[0.28, 0.28, 0.075]} />
            </mesh>
            {/* Headrest */}
            <mesh position={[0, 0.33, -0.17]} rotation={[-0.12, 0, 0]} material={mats.interiorLeather}>
              <boxGeometry args={[0.16, 0.1, 0.06]} />
            </mesh>
          </group>
        ))}
        {/* Curved Dash Cowl + Glowing Digital Cluster Screen */}
        <mesh position={[0, cabinMidY + 0.14, cabinFrontZ + 0.02]} material={mats.interiorLeather}>
          <boxGeometry args={[bp.cabinStations[2].bottomW * 1.22, 0.14, 0.26]} />
        </mesh>
        <mesh position={[-0.24, cabinMidY + 0.18, cabinFrontZ - 0.12]} rotation={[0, Math.PI, 0]} material={mats.dashScreen}>
          <planeGeometry args={[0.26, 0.082]} />
        </mesh>
        {/* Flat-Bottom Sport Steering Wheel with Red 12-o'clock Marker */}
        <group position={[-0.24, cabinMidY + 0.19, cabinFrontZ - 0.24]} rotation={[0.38, 0, 0]}>
          <mesh material={mats.trimBlack}>
            <torusGeometry args={[0.085, 0.014, 8, 22]} />
          </mesh>
          <mesh position={[0, 0.084, 0]} material={mats.caliperRed}>
            <boxGeometry args={[0.022, 0.018, 0.02]} />
          </mesh>
        </group>
      </group>

      {/* Recessed Honeycomb Front Grille */}
      <group position={[0, bp.grillePos.y, bp.grillePos.z]}>
        <mesh material={mats.glossBlack}>
          <boxGeometry args={[bp.grillePos.w + 0.06, bp.grillePos.h + 0.04, 0.055]} />
        </mesh>
        <mesh position={[0, 0, 0.03]} material={mats.grille}>
          <planeGeometry args={[bp.grillePos.w, bp.grillePos.h]} />
        </mesh>
        {(bp.grilleStyle === 'classic' || bp.grilleStyle === 'suv') &&
          [-0.36, -0.18, 0, 0.18, 0.36].map((frac, idx) => (
            <mesh
              key={idx}
              position={[frac * bp.grillePos.w, 0, 0.035]}
              material={bp.grilleStyle === 'classic' ? mats.chrome : mats.gunmetal}
            >
              <boxGeometry args={[0.026, bp.grillePos.h * 0.92, 0.022]} />
            </mesh>
          ))}
        {bp.grilleStyle === 'muscle' && (
          <mesh position={[0, 0, 0.036]} material={mats.chrome}>
            <boxGeometry args={[bp.grillePos.w * 0.96, 0.022, 0.022]} />
          </mesh>
        )}
      </group>

      {/* Multi-Element Headlights with Clear Polycarbonate Lens Covers */}
      {[-1, 1].map((s) => (
        <group
          key={`hl-${s}`}
          position={[s * bp.headlightPos.x, bp.headlightPos.y, bp.headlightPos.z]}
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
              {/* Dark recessed projector housing */}
              <mesh material={mats.glossBlack}>
                <boxGeometry args={[0.31, bp.headlightStyle === 'suv-block' ? 0.145 : 0.088, 0.085]} />
              </mesh>
              {/* Dual glowing LED projector rings */}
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
              {/* Signature DRL LED blade strip */}
              <mesh position={[0, bp.headlightStyle === 'suv-block' ? -0.046 : -0.028, 0.046]}>
                <boxGeometry args={[0.27, 0.016, 0.012]} />
                <meshStandardMaterial
                  color={headlightHex}
                  emissive={headlightHex}
                  emissiveIntensity={2.1}
                  toneMapped={false}
                />
              </mesh>
              {/* Clear outer polycarbonate lens cover */}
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
          <mesh position={[0, 0.36, bp.lengthMaxZ + 0.04]} castShadow material={mats.chrome}>
            <boxGeometry args={[1.28, 0.082, 0.09]} />
          </mesh>
          <mesh position={[0, 0.35, bp.lengthMinZ - 0.04]} castShadow material={mats.chrome}>
            <boxGeometry args={[1.22, 0.078, 0.09]} />
          </mesh>
        </>
      )}

      {/* Mid-Engine Bay Glass & Exposed V12 Intake Plenums */}
      {bp.hasMidEngineBay && (
        <group position={[0, bp.spoilerAnchor.y + 0.01, -1.32]}>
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

      {/* Endurance Prototype Central Dorsal Shark Fin */}
      {bp.hasSharkFin && (
        <mesh
          position={[0, bp.cabinStations[1].centerY - 0.12, -1.42]}
          rotation={[0.07, 0, 0]}
          castShadow
          material={bodyMaterial}
        >
          <boxGeometry args={[0.036, 0.3, 1.12]} />
        </mesh>
      )}

      {/* SUV Tailgate Spare Tire with Painted Hard Cover */}
      {bp.hasRearSpareTire && (
        <group position={[0, 0.94, bp.lengthMinZ - 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow material={mats.tireRubber}>
            <cylinderGeometry args={[0.36, 0.36, 0.21, 28]} />
          </mesh>
          <mesh position={[0, 0, -0.11]} rotation={[Math.PI / 2, 0, 0]} material={bodyMaterial}>
            <cylinderGeometry args={[0.25, 0.25, 0.036, 24]} />
          </mesh>
        </group>
      )}

      {/* Multi-Element Taillights */}
      {bp.taillightStyle === 'lightbar' ? (
        <group position={[0, bp.taillightPos.y, bp.taillightPos.z]}>
          <mesh material={mats.glossBlack}>
            <boxGeometry args={[1.48, 0.088, 0.055]} />
          </mesh>
          <mesh position={[0, 0, -0.03]}>
            <boxGeometry args={[1.42, 0.036, 0.014]} />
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
          <group key={`tl-${s}`} position={[s * bp.taillightPos.x, bp.taillightPos.y, bp.taillightPos.z]}>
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

      {/* Carbon Rear Diffuser with Strakes & Hollow Thin-Walled Exhaust Tips */}
      <group position={[0, bp.bodyStations[0].bottomY + 0.04, bp.lengthMinZ + 0.05]}>
        <mesh material={mats.carbon}>
          <boxGeometry args={[1.18, 0.13, 0.15]} />
        </mesh>
        {[-0.36, -0.18, 0, 0.18, 0.36].map((fx) => (
          <mesh key={fx} position={[fx, -0.01, -0.085]} material={mats.glossBlack}>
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
            position={[ex, bp.exhaustStyle === 'center-dual' ? 0.09 : 0.02, -0.09]}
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
            position={[s * 0.87, 0.25, -0.58]}
            rotation={[Math.PI / 2, 0, 0]}
            material={mats.chrome}
          >
            <cylinderGeometry args={[0.036, 0.036, 0.3, 14, 1, true]} />
          </mesh>
        ))}

      {/* Sculpted Teardrop Side Mirrors with Amber Turn Signal Strip */}
      {[-1, 1].map((s) => (
        <group key={`mir-${s}`} position={[s * bp.mirrorPos.x, bp.mirrorPos.y, bp.mirrorPos.z]}>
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
          position={[s * (bp.bodyStations[4].shoulderW + 0.015), doorHandleY, doorHandleZ]}
          material={mats.glossBlack}
        >
          <boxGeometry args={[0.018, 0.022, 0.14]} />
        </mesh>
      ))}
      <mesh
        position={[bp.bodyStations[2].shoulderW + 0.015, bp.bodyStations[2].shoulderY - 0.12, bp.rearAxleZ - 0.18]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.trimBlack}
      >
        <ringGeometry args={[0.052, 0.062, 20]} />
      </mesh>

      {/* Windshield Wipers (tucked cleanly into cowl base) */}
      {[-0.22, 0.14].map((wx) => (
        <mesh
          key={`wp-${wx}`}
          position={[wx, bp.cabinStations[bp.cabinStations.length - 1].shoulderY + 0.008, bp.cabinStations[bp.cabinStations.length - 1].z - 0.08]}
          rotation={[0, 0.12, 0]}
          material={mats.trimBlack}
        >
          <boxGeometry args={[0.36, 0.01, 0.016]} />
        </mesh>
      ))}

      {/* Shark-Fin Roof Antenna */}
      <mesh
        position={[0, bp.roofAnchor.y + 0.038, bp.roofDecal.zStart + 0.16]}
        rotation={[-0.28, 0, 0]}
        material={mats.glossBlack}
      >
        <boxGeometry args={[0.028, 0.072, 0.12]} />
      </mesh>

      {/* Rear Branded License Plate */}
      <mesh
        position={[0, bp.bodyStations[0].bottomY + 0.28, bp.lengthMinZ - 0.032]}
        rotation={[0, Math.PI, 0]}
        material={mats.licensePlate}
      >
        <planeGeometry args={[0.42, 0.135]} />
      </mesh>

      {/* Conformal Curved Decals */}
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
        <>
          <mesh geometry={geometries.roofDecal}>
            <meshStandardMaterial
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-3}
              roughness={0.22}
            />
          </mesh>
          <mesh geometry={geometries.deckDecal}>
            <meshStandardMaterial
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-3}
              roughness={0.22}
            />
          </mesh>
        </>
      )}

      {/* Aero Accessories (Carbon Fiber Airfoil Wings, Splitters, Skirts, Roof) */}
      <AccessoriesMesh
        bp={bp}
        bodyMaterial={bodyMaterial}
        spoiler={config.spoiler}
        frontBumper={config.frontBumper}
        sideSkirts={config.sideSkirts}
        roofAccessory={config.roofAccessory}
      />

      {/* 4 Multi-Part Concave Forged Wheels with Cross-Drilled Brakes */}
      <WheelAssembly
        style={config.wheelStyle}
        radius={bp.frontWheelRadius}
        width={bp.frontWheelWidth}
        side={1}
        position={[bp.trackFrontX, bp.frontWheelRadius, bp.frontAxleZ]}
      />
      <WheelAssembly
        style={config.wheelStyle}
        radius={bp.frontWheelRadius}
        width={bp.frontWheelWidth}
        side={-1}
        position={[-bp.trackFrontX, bp.frontWheelRadius, bp.frontAxleZ]}
      />
      <WheelAssembly
        style={config.wheelStyle}
        radius={bp.rearWheelRadius}
        width={bp.rearWheelWidth}
        side={1}
        position={[bp.trackRearX, bp.rearWheelRadius, bp.rearAxleZ]}
      />
      <WheelAssembly
        style={config.wheelStyle}
        radius={bp.rearWheelRadius}
        width={bp.rearWheelWidth}
        side={-1}
        position={[-bp.trackRearX, bp.rearWheelRadius, bp.rearAxleZ]}
      />
    </group>
  );
};
