import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getHeadlightHex, getTaillightHex } from '../data/catalog';
import type { CarConfig } from '../types/car';
import { AccessoriesMesh } from './AccessoriesMesh';
import {
  buildCabinGeometry,
  buildFenderFlareGeometry,
  buildGlassPanelGeometry,
  buildLowerBodyGeometry,
} from './bodyBuilder';
import { CAR_SPECS } from './carSpecs';
import { buildDecalTextures, disposeDecalTextures } from './decalTextures';
import { createBodyMaterial, createWindowMaterial, SHARED_MATERIALS } from './materials';
import { WheelAssembly } from './WheelAssembly';

interface CarModelProps {
  config: CarConfig;
}

export const CarModel: React.FC<CarModelProps> = ({ config }) => {
  const spec = CAR_SPECS[config.model];

  const geometries = useMemo(() => {
    const lowerBody = buildLowerBodyGeometry(spec);
    const cabin = buildCabinGeometry(spec);
    const frontFlare = buildFenderFlareGeometry(spec.frontWheelRadius + spec.archGap, 0.062, 0.14);
    const rearFlare = buildFenderFlareGeometry(spec.rearWheelRadius + spec.archGap, 0.068, 0.16);
    const windshield = buildGlassPanelGeometry(spec, 'windshield');
    const rearGlass = buildGlassPanelGeometry(spec, 'rear');
    const sideGlass = buildGlassPanelGeometry(spec, 'side');
    return { lowerBody, cabin, frontFlare, rearFlare, windshield, rearGlass, sideGlass };
  }, [spec]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const bodyMaterial = useMemo(
    () => createBodyMaterial(config.bodyColor, config.paintFinish),
    [config.bodyColor, config.paintFinish],
  );

  useEffect(() => {
    return () => {
      bodyMaterial.dispose();
    };
  }, [bodyMaterial]);

  const windowMaterial = useMemo(() => {
    const mat = createWindowMaterial(config.windowTint);
    mat.side = THREE.DoubleSide;
    return mat;
  }, [config.windowTint]);

  useEffect(() => {
    return () => {
      windowMaterial.dispose();
    };
  }, [windowMaterial]);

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

  useEffect(() => {
    return () => {
      disposeDecalTextures(decals);
    };
  }, [decals]);

  const headlightHex = getHeadlightHex(config.headlightColor);
  const taillightHex = getTaillightHex(config.taillightColor);

  const hoodLen = spec.hoodStripeSpan.zEnd - spec.hoodStripeSpan.zStart;
  const hoodMidZ = (spec.hoodStripeSpan.zEnd + spec.hoodStripeSpan.zStart) / 2;
  const hoodMidY = (spec.hoodStripeSpan.yEnd + spec.hoodStripeSpan.yStart) / 2;
  const hoodSlope = Math.atan2(
    spec.hoodStripeSpan.yStart - spec.hoodStripeSpan.yEnd,
    Math.max(0.01, hoodLen),
  );

  const deckLen = spec.deckStripeSpan.zEnd - spec.deckStripeSpan.zStart;
  const deckMidZ = (spec.deckStripeSpan.zEnd + spec.deckStripeSpan.zStart) / 2;
  const deckMidY = (spec.deckStripeSpan.yEnd + spec.deckStripeSpan.yStart) / 2;
  const deckSlope = Math.atan2(
    spec.deckStripeSpan.yStart - spec.deckStripeSpan.yEnd,
    Math.max(0.01, deckLen),
  );

  const sideLen = spec.sideDecalBounds.zFront - spec.sideDecalBounds.zRear;
  const sideH = spec.sideDecalBounds.yTop - spec.sideDecalBounds.yBottom;
  const sideMidZ = (spec.sideDecalBounds.zFront + spec.sideDecalBounds.zRear) / 2;
  const sideMidY = (spec.sideDecalBounds.yTop + spec.sideDecalBounds.yBottom) / 2;
  const sidePlaneX = spec.bodyWidth / 2 + 0.008;

  return (
    <group name={`car-${spec.id}`}>
      {/* Sculpted Lower Body Shell */}
      <mesh geometry={geometries.lowerBody} material={bodyMaterial} castShadow receiveShadow />

      {/* Upper Cabin Greenhouse */}
      <mesh geometry={geometries.cabin} material={bodyMaterial} castShadow receiveShadow />

      {/* Hood Power Bulge (tapered, sculpted cleanly into hood slope) */}
      {spec.hoodBulge && (
        <mesh
          position={[
            0,
            spec.hoodBulge.yBase + spec.hoodBulge.height * 0.15,
            (spec.hoodBulge.zStart + spec.hoodBulge.zEnd) / 2,
          ]}
          rotation={[hoodSlope * 0.85, 0, 0]}
          castShadow
          material={bodyMaterial}
        >
          <boxGeometry
            args={[
              spec.hoodBulge.width,
              spec.hoodBulge.height * 0.72,
              (spec.hoodBulge.zEnd - spec.hoodBulge.zStart) * 0.92,
            ]}
          />
        </mesh>
      )}

      {/* Sculpted Wheel Arch Fender Flares */}
      {[-1, 1].map((s) => (
        <React.Fragment key={`flare-${s}`}>
          <mesh
            geometry={geometries.frontFlare}
            material={spec.id === 'suv' ? SHARED_MATERIALS.trimBlack : bodyMaterial}
            position={[
              s * (spec.bodyWidth / 2 - 0.02),
              spec.frontWheelRadius,
              spec.frontAxleZ,
            ]}
            castShadow
          />
          <mesh
            geometry={geometries.rearFlare}
            material={spec.id === 'suv' ? SHARED_MATERIALS.trimBlack : bodyMaterial}
            position={[
              s * (spec.bodyWidth / 2 - 0.015),
              spec.rearWheelRadius,
              spec.rearAxleZ,
            ]}
            castShadow
          />
        </React.Fragment>
      ))}

      {/* Inner Dark Wheel Wells (no daylight bleed) */}
      {[-1, 1].map((s) => (
        <React.Fragment key={`well-${s}`}>
          <mesh
            position={[
              s * (spec.trackHalfWidthFront - spec.frontWheelWidth * 0.35),
              spec.frontWheelRadius,
              spec.frontAxleZ,
            ]}
            rotation={[0, 0, Math.PI / 2]}
            material={SHARED_MATERIALS.wheelWell}
          >
            <cylinderGeometry
              args={[
                spec.frontWheelRadius + spec.archGap * 0.85,
                spec.frontWheelRadius + spec.archGap * 0.85,
                spec.frontWheelWidth + 0.16,
                20,
                1,
                false,
                0,
                Math.PI,
              ]}
            />
          </mesh>
          <mesh
            position={[
              s * (spec.trackHalfWidthRear - spec.rearWheelWidth * 0.35),
              spec.rearWheelRadius,
              spec.rearAxleZ,
            ]}
            rotation={[0, 0, Math.PI / 2]}
            material={SHARED_MATERIALS.wheelWell}
          >
            <cylinderGeometry
              args={[
                spec.rearWheelRadius + spec.archGap * 0.85,
                spec.rearWheelRadius + spec.archGap * 0.85,
                spec.rearWheelWidth + 0.16,
                20,
                1,
                false,
                0,
                Math.PI,
              ]}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Undercarriage Chassis Floor Pan */}
      <mesh
        position={[0, spec.lowerGroundClearance - 0.015, (spec.lengthMaxZ + spec.lengthMinZ) / 2]}
        receiveShadow
        material={SHARED_MATERIALS.wheelWell}
      >
        <boxGeometry
          args={[
            spec.bodyWidth * 0.84,
            0.06,
            (spec.lengthMaxZ - spec.lengthMinZ) * 0.86,
          ]}
        />
      </mesh>

      {/* Interior Cockpit (Seats, Dashboard, Steering Wheel, Center Console) */}
      <group name="interior">
        <mesh
          position={[0, spec.cabin.baseY + 0.06, (spec.cabin.frontBaseZ + spec.cabin.rearBaseZ) * 0.45]}
          material={SHARED_MATERIALS.interiorDark}
        >
          <boxGeometry args={[spec.cabin.width * 0.72, 0.12, 0.96]} />
        </mesh>
        {/* Two sporty bucket seats */}
        {[-0.27, 0.27].map((sx) => (
          <group key={sx} position={[sx, spec.cabin.baseY + 0.14, spec.cabin.rearTopZ + 0.28]}>
            <mesh material={SHARED_MATERIALS.interiorDark}>
              <boxGeometry args={[0.32, 0.08, 0.36]} />
            </mesh>
            <mesh position={[0, 0.17, -0.14]} rotation={[-0.2, 0, 0]} material={SHARED_MATERIALS.interiorAccent}>
              <boxGeometry args={[0.3, 0.3, 0.08]} />
            </mesh>
          </group>
        ))}
        {/* Dashboard cowl (tucked strictly inside greenhouse behind windshield) */}
        <mesh
          position={[0, spec.cabin.baseY + 0.1, spec.cabin.frontTopZ - 0.18]}
          material={SHARED_MATERIALS.interiorDark}
        >
          <boxGeometry args={[spec.cabin.width * 0.64, 0.13, 0.24]} />
        </mesh>
        {/* Steering wheel (tucked safely behind dashboard lip) */}
        <mesh
          position={[-0.24, spec.cabin.baseY + 0.18, spec.cabin.frontTopZ - 0.34]}
          rotation={[0.35, 0, 0]}
          material={SHARED_MATERIALS.trimBlack}
        >
          <torusGeometry args={[0.085, 0.016, 8, 20]} />
        </mesh>
      </group>

      {/* Windows (Windshield, Rear Glass, Side Windows) */}
      <mesh geometry={geometries.windshield} material={windowMaterial} />
      <mesh geometry={geometries.rearGlass} material={windowMaterial} />
      <mesh geometry={geometries.sideGlass} material={windowMaterial} />
      <mesh geometry={geometries.sideGlass} material={windowMaterial} scale={[-1, 1, 1]} />

      {/* Classic Chrome Split Bumpers */}
      {spec.hasChromeBumpers && (
        <>
          <mesh position={[0, 0.36, spec.lengthMaxZ + 0.025]} castShadow material={SHARED_MATERIALS.chrome}>
            <boxGeometry args={[spec.bodyWidth * 0.88, 0.095, 0.11]} />
          </mesh>
          <mesh position={[0, 0.34, spec.lengthMinZ - 0.025]} castShadow material={SHARED_MATERIALS.chrome}>
            <boxGeometry args={[spec.bodyWidth * 0.84, 0.09, 0.1]} />
          </mesh>
        </>
      )}

      {/* Mid-Engine Bay Glass & Plenums (Supercar / Racing) */}
      {spec.hasMidEngineBay && (
        <group position={[0, spec.spoilerAnchor.y + 0.02, -1.35]}>
          <mesh material={SHARED_MATERIALS.wheelWell}>
            <boxGeometry args={[0.68, 0.04, 0.78]} />
          </mesh>
          {[-0.16, 0.16].map((ex) => (
            <mesh key={ex} position={[ex, 0.026, 0]} material={SHARED_MATERIALS.gunmetal}>
              <boxGeometry args={[0.14, 0.03, 0.56]} />
            </mesh>
          ))}
          {[-0.22, -0.07, 0.07, 0.22].map((rz) => (
            <mesh key={rz} position={[0, 0.042, rz]} material={SHARED_MATERIALS.caliperRed}>
              <boxGeometry args={[0.42, 0.014, 0.022]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Endurance Prototype Central Shark Fin */}
      {spec.hasSharkFin && (
        <mesh
          position={[0, spec.cabin.topY - 0.12, -1.45]}
          rotation={[0.08, 0, 0]}
          castShadow
          material={bodyMaterial}
        >
          <boxGeometry args={[0.04, 0.3, 1.15]} />
        </mesh>
      )}

      {/* SUV Rear Tailgate Spare Tire */}
      {spec.hasRearSpareTire && (
        <group position={[0, 0.94, spec.lengthMinZ - 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow material={SHARED_MATERIALS.tireRubber}>
            <cylinderGeometry args={[0.37, 0.37, 0.22, 24]} />
          </mesh>
          <mesh position={[0, 0, -0.115]} rotation={[Math.PI / 2, 0, 0]} material={bodyMaterial}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 20]} />
          </mesh>
        </group>
      )}

      {/* Front Grille (aligned flush with nose ExtrudeGeometry bevel face) */}
      <group position={[0, spec.headlightY - 0.14, spec.lengthMaxZ + spec.bevelSize + 0.008]}>
        <mesh material={SHARED_MATERIALS.wheelWell}>
          <boxGeometry
            args={[
              spec.grilleStyle === 'classic'
                ? spec.bodyWidth * 0.44
                : spec.bodyWidth * 0.56,
              spec.grilleStyle === 'suv' ? 0.32 : 0.16,
              0.045,
            ]}
          />
        </mesh>
        {(spec.grilleStyle === 'classic' || spec.grilleStyle === 'suv') &&
          [-0.36, -0.18, 0, 0.18, 0.36].map((frac, idx) => (
            <mesh
              key={idx}
              position={[frac * spec.bodyWidth * 0.5, 0, 0.025]}
              material={spec.grilleStyle === 'classic' ? SHARED_MATERIALS.chrome : SHARED_MATERIALS.gunmetal}
            >
              <boxGeometry args={[0.032, spec.grilleStyle === 'suv' ? 0.29 : 0.14, 0.02]} />
            </mesh>
          ))}
        {spec.grilleStyle === 'muscle' && (
          <mesh position={[0, 0, 0.025]} material={SHARED_MATERIALS.chrome}>
            <boxGeometry args={[spec.bodyWidth * 0.56, 0.024, 0.02]} />
          </mesh>
        )}
      </group>

      {/* Headlights (flush on front nose bevel face so glowing optics always show crisply!) */}
      {[-1, 1].map((s) => (
        <group
          key={`hl-${s}`}
          position={[
            s * (spec.headlightX * spec.noseTaper + 0.04),
            spec.headlightY,
            spec.lengthMaxZ + spec.bevelSize - 0.008,
          ]}
          rotation={[spec.headlightStyle === 'round-pod' || spec.headlightStyle === 'suv-block' ? 0 : 0.1, s * 0.14, 0]}
        >
          {spec.headlightStyle === 'round-pod' ? (
            <>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.chrome}>
                <cylinderGeometry args={[0.13, 0.14, 0.12, 20]} />
              </mesh>
              <mesh position={[0, 0, 0.062]}>
                <circleGeometry args={[0.105, 20]} />
                <meshStandardMaterial
                  color={headlightHex}
                  emissive={headlightHex}
                  emissiveIntensity={1.9}
                  toneMapped={false}
                />
              </mesh>
            </>
          ) : (
            <>
              <mesh material={SHARED_MATERIALS.glossBlack}>
                <boxGeometry args={[0.28, spec.headlightStyle === 'suv-block' ? 0.14 : 0.085, 0.075]} />
              </mesh>
              <mesh position={[0, 0, 0.04]}>
                <boxGeometry args={[0.24, spec.headlightStyle === 'suv-block' ? 0.095 : 0.046, 0.016]} />
                <meshStandardMaterial
                  color={headlightHex}
                  emissive={headlightHex}
                  emissiveIntensity={2.1}
                  toneMapped={false}
                />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Taillights */}
      {spec.taillightStyle === 'lightbar' ? (
        <group position={[0, spec.taillightY, spec.taillightZ]}>
          <mesh material={SHARED_MATERIALS.glossBlack}>
            <boxGeometry args={[spec.bodyWidth * 0.84, 0.09, 0.06]} />
          </mesh>
          <mesh position={[0, 0, -0.032]}>
            <boxGeometry args={[spec.bodyWidth * 0.8, 0.042, 0.016]} />
            <meshStandardMaterial
              color={taillightHex}
              emissive={taillightHex}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        </group>
      ) : (
        [-1, 1].map((s) => (
          <group key={`tl-${s}`} position={[s * spec.taillightX, spec.taillightY, spec.taillightZ]}>
            {spec.taillightStyle === 'round-twin' ? (
              [-0.08, 0.08].map((ox) => (
                <group key={ox} position={[ox, 0, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.chrome}>
                    <cylinderGeometry args={[0.072, 0.072, 0.06, 16]} />
                  </mesh>
                  <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
                    <circleGeometry args={[0.056, 16]} />
                    <meshStandardMaterial
                      color={taillightHex}
                      emissive={taillightHex}
                      emissiveIntensity={2.0}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              ))
            ) : spec.taillightStyle === 'vertical' ? (
              <mesh>
                <boxGeometry args={[0.11, 0.34, 0.06]} />
                <meshStandardMaterial
                  color={taillightHex}
                  emissive={taillightHex}
                  emissiveIntensity={1.9}
                  toneMapped={false}
                />
              </mesh>
            ) : spec.taillightStyle === 'triple-bar' ? (
              [-0.1, 0, 0.1].map((ox) => (
                <mesh key={ox} position={[ox, 0, -0.01]}>
                  <boxGeometry args={[0.065, 0.16, 0.05]} />
                  <meshStandardMaterial
                    color={taillightHex}
                    emissive={taillightHex}
                    emissiveIntensity={2.0}
                    toneMapped={false}
                  />
                </mesh>
              ))
            ) : (
              <mesh>
                <boxGeometry args={[0.32, 0.085, 0.055]} />
                <meshStandardMaterial
                  color={taillightHex}
                  emissive={taillightHex}
                  emissiveIntensity={2.0}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        ))
      )}

      {/* Rear Diffuser & Exhaust Tips */}
      <group position={[0, spec.lowerGroundClearance + 0.06, spec.lengthMinZ + 0.04]}>
        <mesh material={SHARED_MATERIALS.carbon}>
          <boxGeometry args={[spec.bodyWidth * 0.72, 0.14, 0.16]} />
        </mesh>
        {[-0.36, -0.18, 0, 0.18, 0.36].map((fx) => (
          <mesh key={fx} position={[fx, -0.01, -0.085]} material={SHARED_MATERIALS.glossBlack}>
            <boxGeometry args={[0.025, 0.12, 0.07]} />
          </mesh>
        ))}
        {spec.exhaustStyle === 'quad' &&
          [-0.46, -0.34, 0.34, 0.46].map((ex) => (
            <mesh key={ex} position={[ex, 0.02, -0.085]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.chrome}>
              <cylinderGeometry args={[0.045, 0.045, 0.14, 14]} />
            </mesh>
          ))}
        {spec.exhaustStyle === 'dual' &&
          [-0.42, 0.42].map((ex) => (
            <mesh key={ex} position={[ex, 0.02, -0.085]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.chrome}>
              <cylinderGeometry args={[0.052, 0.052, 0.14, 14]} />
            </mesh>
          ))}
        {spec.exhaustStyle === 'center-dual' &&
          [-0.1, 0.1].map((ex) => (
            <mesh key={ex} position={[ex, 0.08, -0.085]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.chrome}>
              <cylinderGeometry args={[0.055, 0.055, 0.16, 14]} />
            </mesh>
          ))}
      </group>

      {/* Muscle Side Exit Exhaust Pipes */}
      {spec.exhaustStyle === 'side-dual' &&
        [-1, 1].map((s) => (
          <mesh
            key={`se-${s}`}
            position={[s * (spec.bodyWidth / 2 + 0.045), spec.lowerGroundClearance + 0.03, -0.62]}
            rotation={[Math.PI / 2, 0, 0]}
            material={SHARED_MATERIALS.chrome}
          >
            <cylinderGeometry args={[0.038, 0.038, 0.32, 12]} />
          </mesh>
        ))}

      {/* Side Mirrors */}
      {[-1, 1].map((s) => (
        <group
          key={`mir-${s}`}
          position={[s * spec.mirrorPos.x, spec.mirrorPos.y, spec.mirrorPos.z]}
        >
          <mesh position={[-s * 0.06, -0.04, 0]} rotation={[0, 0, s * 0.5]} material={SHARED_MATERIALS.trimBlack}>
            <boxGeometry args={[0.12, 0.028, 0.05]} />
          </mesh>
          <mesh castShadow material={bodyMaterial}>
            <boxGeometry args={[0.14, 0.085, 0.1]} />
          </mesh>
          <mesh position={[0, 0, -0.052]} rotation={[0, Math.PI, 0]} material={SHARED_MATERIALS.chrome}>
            <planeGeometry args={[0.11, 0.06]} />
          </mesh>
        </group>
      ))}

      {/* Rear License Plate */}
      <mesh position={[0, spec.lowerGroundClearance + 0.28, spec.lengthMinZ - 0.015]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[0.42, 0.13, 0.018]} />
        <meshStandardMaterial color="#1f232d" metalness={0.3} roughness={0.45} />
      </mesh>

      {/* Decals — Side Panels (Left & Right correctly oriented so flames sweep front -> rear!) */}
      {decals.sideRightTexture && (
        <mesh
          position={[sidePlaneX, sideMidY, sideMidZ]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <planeGeometry args={[sideLen, sideH]} />
          <meshStandardMaterial
            key={`sr-${config.decalType}-${config.decalColor}-${config.customText}-${config.decalNumber}`}
            map={decals.sideRightTexture}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
            roughness={config.paintFinish === 'matte' ? 0.72 : 0.28}
            metalness={config.paintFinish === 'chrome' ? 0.5 : 0.12}
          />
        </mesh>
      )}
      {decals.sideLeftTexture && (
        <mesh
          position={[-sidePlaneX, sideMidY, sideMidZ]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <planeGeometry args={[sideLen, sideH]} />
          <meshStandardMaterial
            key={`sl-${config.decalType}-${config.decalColor}-${config.customText}-${config.decalNumber}`}
            map={decals.sideLeftTexture}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
            roughness={config.paintFinish === 'matte' ? 0.72 : 0.28}
            metalness={config.paintFinish === 'chrome' ? 0.5 : 0.12}
          />
        </mesh>
      )}

      {/* Decals — Hood Top Surface (elevated above bevel & bulge so stripes never sink/clip!) */}
      {decals.topTexture && (
        <mesh
          position={[
            0,
            hoodMidY + (spec.hoodBulge ? spec.hoodBulge.height * 0.78 + 0.048 : 0.058),
            hoodMidZ,
          ]}
          rotation={[-Math.PI / 2 + hoodSlope, 0, 0]}
        >
          <planeGeometry args={[spec.hoodStripeSpan.width, hoodLen * 0.92]} />
          <meshStandardMaterial
            map={decals.topTexture}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-4}
            roughness={config.paintFinish === 'matte' ? 0.72 : 0.26}
          />
        </mesh>
      )}

      {/* Decals — Roof & Rear Deck Stripes */}
      {decals.topTexture && config.decalType === 'stripes' && (
        <>
          <mesh
            position={[0, spec.cabin.topY + 0.052, (spec.cabin.frontTopZ + spec.cabin.rearTopZ) / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry
              args={[
                spec.hoodStripeSpan.width,
                Math.max(0.25, spec.cabin.frontTopZ - spec.cabin.rearTopZ - 0.08),
              ]}
            />
            <meshStandardMaterial
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-4}
              roughness={0.28}
            />
          </mesh>
          <mesh
            position={[0, deckMidY + 0.052, deckMidZ]}
            rotation={[-Math.PI / 2 - deckSlope, 0, 0]}
          >
            <planeGeometry args={[spec.deckStripeSpan.width, Math.abs(deckLen) * 0.92]} />
            <meshStandardMaterial
              map={decals.topTexture}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-4}
              roughness={0.28}
            />
          </mesh>
        </>
      )}

      {/* Accessories (Spoiler, Front Bumper, Side Skirts, Roof) */}
      <AccessoriesMesh
        spec={spec}
        bodyMaterial={bodyMaterial}
        spoiler={config.spoiler}
        frontBumper={config.frontBumper}
        sideSkirts={config.sideSkirts}
        roofAccessory={config.roofAccessory}
      />

      {/* 4 Multi-Part Wheels */}
      <WheelAssembly
        style={config.wheelStyle}
        radius={spec.frontWheelRadius}
        width={spec.frontWheelWidth}
        side={1}
        position={[spec.trackHalfWidthFront, spec.frontWheelRadius, spec.frontAxleZ]}
      />
      <WheelAssembly
        style={config.wheelStyle}
        radius={spec.frontWheelRadius}
        width={spec.frontWheelWidth}
        side={-1}
        position={[-spec.trackHalfWidthFront, spec.frontWheelRadius, spec.frontAxleZ]}
      />
      <WheelAssembly
        style={config.wheelStyle}
        radius={spec.rearWheelRadius}
        width={spec.rearWheelWidth}
        side={1}
        position={[spec.trackHalfWidthRear, spec.rearWheelRadius, spec.rearAxleZ]}
      />
      <WheelAssembly
        style={config.wheelStyle}
        radius={spec.rearWheelRadius}
        width={spec.rearWheelWidth}
        side={-1}
        position={[-spec.trackHalfWidthRear, spec.rearWheelRadius, spec.rearAxleZ]}
      />
    </group>
  );
};
