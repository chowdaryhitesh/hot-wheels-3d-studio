import React, { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type {
  FrontBumperStyle,
  RoofAccessory,
  SideSkirtStyle,
  SpoilerStyle,
} from '../types/car';
import { buildAirfoilWingGeometry } from './automotiveLoft';
import type { RealisticCarBlueprint } from './carBlueprints';
import { getSharedMaterials } from './materials';

interface AccessoriesMeshProps {
  bp: RealisticCarBlueprint;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  spoiler: SpoilerStyle;
  frontBumper: FrontBumperStyle;
  sideSkirts: SideSkirtStyle;
  roofAccessory: RoofAccessory;
  spoilerHeightScale?: number;
  spoilerPitchDeg?: number;
  exploded?: number;
}

export const AccessoriesMesh: React.FC<AccessoriesMeshProps> = ({
  bp,
  bodyMaterial,
  spoiler,
  frontBumper,
  sideSkirts,
  roofAccessory,
  spoilerHeightScale = 1,
  spoilerPitchDeg = 6,
  exploded = 0,
}) => {
  const mats = getSharedMaterials();
  const { spoilerAnchor, frontBumperAnchor, sideSkirtAnchor, roofAnchor } = bp;
  const skirtLength = sideSkirtAnchor.zFront - sideSkirtAnchor.zRear;
  const skirtCenterZ = (sideSkirtAnchor.zFront + sideSkirtAnchor.zRear) / 2;
  const pitchRad = (spoilerPitchDeg * Math.PI) / 180;
  const expRearZ = -exploded * 0.65;
  const expRearY = exploded * 0.52;
  const expFrontZ = exploded * 0.72;
  const expSkirtX = exploded * 0.55;
  const expRoofY = exploded * 1.15;

  const gtWingGeo = useMemo(
    () => buildAirfoilWingGeometry(spoilerAnchor.width * 1.12, 0.3, 0.046),
    [spoilerAnchor.width],
  );
  const swanWingGeo = useMemo(
    () => buildAirfoilWingGeometry(spoilerAnchor.width * 1.18, 0.33, 0.05),
    [spoilerAnchor.width],
  );

  useEffect(() => {
    return () => {
      gtWingGeo.dispose();
      swanWingGeo.dispose();
    };
  }, [gtWingGeo, swanWingGeo]);

  return (
    <group name="accessories-group">
      {/* Spoilers (with live height & active-aero pitch control + exploded view offset) */}
      {spoiler === 'lip' && (
        <mesh
          position={[0, spoilerAnchor.y + 0.04 + expRearY, spoilerAnchor.z - 0.08 + expRearZ]}
          rotation={[0.18 + pitchRad, 0, 0]}
          castShadow
          material={mats.carbon}
        >
          <boxGeometry args={[spoilerAnchor.width * 0.86, 0.042, 0.13]} />
        </mesh>
      )}

      {spoiler === 'ducktail' && (
        <group position={[0, spoilerAnchor.y + 0.08 + expRearY, spoilerAnchor.z - 0.08 + expRearZ]}>
          <mesh rotation={[-0.48 - pitchRad * 0.4, 0, 0]} castShadow material={bodyMaterial}>
            <boxGeometry args={[spoilerAnchor.width * 0.88, 0.17 * spoilerHeightScale, 0.14]} />
          </mesh>
          <mesh position={[0, 0.075 * spoilerHeightScale, -0.04]} rotation={[-0.48 - pitchRad * 0.4, 0, 0]} castShadow material={mats.carbon}>
            <boxGeometry args={[spoilerAnchor.width * 0.89, 0.025, 0.1]} />
          </mesh>
        </group>
      )}

      {spoiler === 'gt-wing' && (
        <group position={[0, spoilerAnchor.y + expRearY, spoilerAnchor.z - 0.08 + expRearZ]}>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * spoilerAnchor.width * 0.28, 0.19 * spoilerHeightScale, 0]}
              rotation={[-0.2, 0, 0]}
              castShadow
              material={mats.gunmetal}
            >
              <boxGeometry args={[0.036, 0.36 * spoilerHeightScale, 0.16]} />
            </mesh>
          ))}
          <mesh
            geometry={gtWingGeo}
            position={[0, 0.37 * spoilerHeightScale, -0.05]}
            rotation={[pitchRad, 0, 0]}
            castShadow
            material={mats.carbon}
          />
          {[-1, 1].map((s) => (
            <mesh
              key={`ep-${s}`}
              position={[s * spoilerAnchor.width * 0.56, 0.37 * spoilerHeightScale, -0.05]}
              castShadow
              material={bodyMaterial}
            >
              <boxGeometry args={[0.025, 0.22, 0.38]} />
            </mesh>
          ))}
        </group>
      )}

      {spoiler === 'swan-neck' && (
        <group position={[0, spoilerAnchor.y + expRearY, spoilerAnchor.z - 0.1 + expRearZ]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * spoilerAnchor.width * 0.25, 0, 0]}>
              <mesh position={[0, 0.22 * spoilerHeightScale, 0.08]} rotation={[-0.18, 0, 0]} castShadow material={mats.gunmetal}>
                <boxGeometry args={[0.034, 0.44 * spoilerHeightScale, 0.11]} />
              </mesh>
              <mesh position={[0, 0.44 * spoilerHeightScale, -0.02]} castShadow material={mats.gunmetal}>
                <boxGeometry args={[0.038, 0.04, 0.23]} />
              </mesh>
            </group>
          ))}
          <mesh
            geometry={swanWingGeo}
            position={[0, 0.39 * spoilerHeightScale, -0.08]}
            rotation={[pitchRad, 0, 0]}
            castShadow
            material={mats.carbon}
          />
          {[-1, 1].map((s) => (
            <mesh
              key={`sw-${s}`}
              position={[s * spoilerAnchor.width * 0.59, 0.39 * spoilerHeightScale, -0.08]}
              castShadow
              material={mats.glossBlack}
            >
              <boxGeometry args={[0.022, 0.24, 0.42]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Carbon Front Splitter & Aero Canards */}
      {(frontBumper === 'splitter' || frontBumper === 'aero-canards') && (
        <group position={[0, frontBumperAnchor.y, frontBumperAnchor.z + expFrontZ]}>
          <mesh position={[0, -0.01, 0.02]} castShadow receiveShadow material={mats.carbon}>
            <boxGeometry args={[frontBumperAnchor.width * 0.94, 0.032, 0.36]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * frontBumperAnchor.width * 0.24, 0.06, 0.09]}
              rotation={[-0.45, 0, 0]}
              material={mats.chrome}
            >
              <cylinderGeometry args={[0.008, 0.008, 0.14, 8]} />
            </mesh>
          ))}
          {frontBumper === 'aero-canards' &&
            [-1, 1].map((s) => (
              <group key={`cn-${s}`}>
                <mesh
                  position={[s * frontBumperAnchor.width * 0.46, 0.13, -0.08]}
                  rotation={[0.18, s * 0.32, s * -0.22]}
                  castShadow
                  material={mats.carbon}
                >
                  <boxGeometry args={[0.14, 0.02, 0.22]} />
                </mesh>
                <mesh
                  position={[s * frontBumperAnchor.width * 0.48, 0.02, -0.04]}
                  castShadow
                  material={mats.glossBlack}
                >
                  <boxGeometry args={[0.024, 0.13, 0.22]} />
                </mesh>
              </group>
            ))}
        </group>
      )}

      {frontBumper === 'aggressive' && (
        <group position={[0, frontBumperAnchor.y, frontBumperAnchor.z + expFrontZ]}>
          <mesh position={[0, 0.03, 0.04]} castShadow material={mats.carbon}>
            <boxGeometry args={[frontBumperAnchor.width * 0.98, 0.11, 0.22]} />
          </mesh>
          <mesh position={[frontBumperAnchor.width * 0.24, 0.07, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.caliperRed}>
            <torusGeometry args={[0.036, 0.011, 8, 16]} />
          </mesh>
          {bp.id === 'suv' && (
            <group position={[0, 0.3, 0.12]}>
              <mesh position={[0, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={mats.glossBlack}>
                <cylinderGeometry args={[0.032, 0.032, frontBumperAnchor.width * 0.66, 12]} />
              </mesh>
              <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={mats.glossBlack}>
                <cylinderGeometry args={[0.032, 0.032, frontBumperAnchor.width * 0.66, 12]} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * frontBumperAnchor.width * 0.21, 0.06, 0]} castShadow material={mats.glossBlack}>
                  <cylinderGeometry args={[0.028, 0.028, 0.32, 12]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* Side Skirts */}
      {sideSkirts === 'flared' &&
        [-1, 1].map((s) => (
          <mesh
            key={`sk-f-${s}`}
            position={[s * (sideSkirtAnchor.xOffset + expSkirtX), sideSkirtAnchor.y + 0.03, skirtCenterZ]}
            castShadow
            material={bodyMaterial}
          >
            <boxGeometry args={[0.11, 0.095, skirtLength]} />
          </mesh>
        ))}

      {sideSkirts === 'aero-blades' &&
        [-1, 1].map((s) => (
          <group key={`sk-a-${s}`} position={[s * (sideSkirtAnchor.xOffset + expSkirtX), sideSkirtAnchor.y, skirtCenterZ]}>
            <mesh position={[s * 0.02, 0.01, 0]} castShadow material={mats.carbon}>
              <boxGeometry args={[0.14, 0.032, skirtLength]} />
            </mesh>
            <mesh position={[s * 0.09, 0.075, -skirtLength * 0.42]} castShadow material={mats.carbon}>
              <boxGeometry args={[0.022, 0.14, 0.22]} />
            </mesh>
          </group>
        ))}

      {/* Roof Accessories */}
      {roofAccessory === 'scoop' && (
        <group position={[0, roofAnchor.y + 0.048 + expRoofY, roofAnchor.z]}>
          <mesh castShadow material={bodyMaterial}>
            <boxGeometry args={[roofAnchor.width * 0.32, 0.095, roofAnchor.length * 0.62]} />
          </mesh>
          <mesh position={[0, 0.0, roofAnchor.length * 0.31]} material={mats.wheelWell}>
            <boxGeometry args={[roofAnchor.width * 0.26, 0.068, 0.03]} />
          </mesh>
        </group>
      )}

      {roofAccessory === 'light-bar' && (
        <group position={[0, roofAnchor.y + 0.065 + expRoofY, roofAnchor.z + roofAnchor.length * 0.38]}>
          <mesh castShadow material={mats.trimBlack}>
            <boxGeometry args={[roofAnchor.width * 0.88, 0.078, 0.11]} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((offset, idx) => (
            <mesh key={idx} position={[offset * roofAnchor.width, 0, 0.056]}>
              <boxGeometry args={[roofAnchor.width * 0.13, 0.048, 0.015]} />
              <meshStandardMaterial color="#f5fbff" emissive="#d8f0ff" emissiveIntensity={1.8} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}

      {roofAccessory === 'roof-rack' && (
        <group position={[0, roofAnchor.y + 0.04 + expRoofY, roofAnchor.z]}>
          {[-1, 1].map((s) => (
            <mesh
              key={`rail-${s}`}
              position={[s * roofAnchor.width * 0.44, 0.025, 0]}
              castShadow
              material={mats.trimBlack}
            >
              <boxGeometry args={[0.048, 0.055, roofAnchor.length * 0.9]} />
            </mesh>
          ))}
          {[-0.34, 0, 0.34].map((frac, idx) => (
            <mesh
              key={`bar-${idx}`}
              position={[0, 0.05, frac * roofAnchor.length]}
              castShadow
              material={mats.gunmetal}
            >
              <boxGeometry args={[roofAnchor.width * 0.92, 0.032, 0.058]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
