import React from 'react';
import type * as THREE from 'three';
import type {
  FrontBumperStyle,
  RoofAccessory,
  SideSkirtStyle,
  SpoilerStyle,
} from '../types/car';
import type { CarSpec } from './carSpecs';
import { SHARED_MATERIALS } from './materials';

interface AccessoriesMeshProps {
  spec: CarSpec;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  spoiler: SpoilerStyle;
  frontBumper: FrontBumperStyle;
  sideSkirts: SideSkirtStyle;
  roofAccessory: RoofAccessory;
}

export const AccessoriesMesh: React.FC<AccessoriesMeshProps> = ({
  spec,
  bodyMaterial,
  spoiler,
  frontBumper,
  sideSkirts,
  roofAccessory,
}) => {
  const { spoilerAnchor, frontBumperAnchor, sideSkirtAnchor, roofAnchor } = spec;
  const skirtLength = sideSkirtAnchor.zFront - sideSkirtAnchor.zRear;
  const skirtCenterZ = (sideSkirtAnchor.zFront + sideSkirtAnchor.zRear) / 2;

  return (
    <group name="accessories-group">
      {/* Spoilers */}
      {spoiler === 'lip' && (
        <mesh
          position={[0, spoilerAnchor.y + 0.04, spoilerAnchor.z - 0.08]}
          rotation={[0.25, 0, 0]}
          castShadow
          material={SHARED_MATERIALS.carbon}
        >
          <boxGeometry args={[spoilerAnchor.width * 0.88, 0.055, 0.14]} />
        </mesh>
      )}

      {spoiler === 'ducktail' && (
        <group position={[0, spoilerAnchor.y + 0.08, spoilerAnchor.z - 0.08]}>
          <mesh rotation={[-0.45, 0, 0]} castShadow material={bodyMaterial}>
            <boxGeometry args={[spoilerAnchor.width * 0.92, 0.19, 0.16]} />
          </mesh>
          <mesh position={[0, 0.085, -0.04]} rotation={[-0.45, 0, 0]} castShadow material={SHARED_MATERIALS.carbon}>
            <boxGeometry args={[spoilerAnchor.width * 0.93, 0.03, 0.12]} />
          </mesh>
        </group>
      )}

      {spoiler === 'gt-wing' && (
        <group position={[0, spoilerAnchor.y, spoilerAnchor.z - 0.08]}>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * spoilerAnchor.width * 0.3, 0.19, 0]}
              rotation={[-0.18, 0, 0]}
              castShadow
              material={SHARED_MATERIALS.trimBlack}
            >
              <boxGeometry args={[0.045, 0.38, 0.16]} />
            </mesh>
          ))}
          <mesh
            position={[0, 0.39, -0.03]}
            rotation={[0.14, 0, 0]}
            castShadow
            material={SHARED_MATERIALS.carbon}
          >
            <boxGeometry args={[spoilerAnchor.width * 1.12, 0.045, 0.32]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={`ep-${s}`}
              position={[s * spoilerAnchor.width * 0.56, 0.38, -0.03]}
              castShadow
              material={bodyMaterial}
            >
              <boxGeometry args={[0.03, 0.24, 0.4]} />
            </mesh>
          ))}
        </group>
      )}

      {spoiler === 'swan-neck' && (
        <group position={[0, spoilerAnchor.y, spoilerAnchor.z - 0.1]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * spoilerAnchor.width * 0.27, 0, 0]}>
              <mesh position={[0, 0.23, 0.07]} rotation={[-0.16, 0, 0]} castShadow material={SHARED_MATERIALS.gunmetal}>
                <boxGeometry args={[0.04, 0.46, 0.11]} />
              </mesh>
              <mesh position={[0, 0.46, -0.02]} castShadow material={SHARED_MATERIALS.gunmetal}>
                <boxGeometry args={[0.042, 0.045, 0.22]} />
              </mesh>
            </group>
          ))}
          <mesh
            position={[0, 0.42, -0.06]}
            rotation={[0.16, 0, 0]}
            castShadow
            material={SHARED_MATERIALS.carbon}
          >
            <boxGeometry args={[spoilerAnchor.width * 1.16, 0.04, 0.34]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={`sw-${s}`}
              position={[s * spoilerAnchor.width * 0.58, 0.41, -0.06]}
              castShadow
              material={SHARED_MATERIALS.glossBlack}
            >
              <boxGeometry args={[0.028, 0.22, 0.44]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Front Bumper Options */}
      {(frontBumper === 'splitter' || frontBumper === 'aero-canards') && (
        <group position={[0, frontBumperAnchor.y, frontBumperAnchor.z]}>
          <mesh position={[0, -0.02, 0.05]} castShadow receiveShadow material={SHARED_MATERIALS.carbon}>
            <boxGeometry args={[frontBumperAnchor.width * 1.04, 0.04, 0.28]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * frontBumperAnchor.width * 0.3, 0.07, 0.1]}
              rotation={[-0.25, 0, 0]}
              material={SHARED_MATERIALS.chrome}
            >
              <cylinderGeometry args={[0.011, 0.011, 0.18, 8]} />
            </mesh>
          ))}
          {frontBumper === 'aero-canards' &&
            [-1, 1].map((s) => (
              <group key={`cn-${s}`}>
                <mesh
                  position={[s * frontBumperAnchor.width * 0.49, 0.14, -0.04]}
                  rotation={[0.18, s * 0.25, s * -0.2]}
                  castShadow
                  material={SHARED_MATERIALS.carbon}
                >
                  <boxGeometry args={[0.16, 0.022, 0.24]} />
                </mesh>
                <mesh
                  position={[s * frontBumperAnchor.width * 0.51, 0.02, -0.02]}
                  castShadow
                  material={SHARED_MATERIALS.glossBlack}
                >
                  <boxGeometry args={[0.028, 0.15, 0.24]} />
                </mesh>
              </group>
            ))}
        </group>
      )}

      {frontBumper === 'aggressive' && (
        <group position={[0, frontBumperAnchor.y, frontBumperAnchor.z]}>
          <mesh position={[0, 0.04, 0.06]} castShadow material={SHARED_MATERIALS.trimBlack}>
            <boxGeometry args={[frontBumperAnchor.width * 1.06, 0.14, 0.24]} />
          </mesh>
          {/* Red tow-hook accent */}
          <mesh position={[frontBumperAnchor.width * 0.26, 0.07, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.caliperRed}>
            <torusGeometry args={[0.04, 0.012, 8, 16]} />
          </mesh>
          {/* Extra tubular bull-bar style guard for SUV */}
          {spec.id === 'suv' && (
            <group position={[0, 0.3, 0.14]}>
              <mesh position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={SHARED_MATERIALS.glossBlack}>
                <cylinderGeometry args={[0.032, 0.032, frontBumperAnchor.width * 0.68, 12]} />
              </mesh>
              <mesh position={[0, -0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={SHARED_MATERIALS.glossBlack}>
                <cylinderGeometry args={[0.032, 0.032, frontBumperAnchor.width * 0.68, 12]} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * frontBumperAnchor.width * 0.22, 0.05, 0]} castShadow material={SHARED_MATERIALS.glossBlack}>
                  <cylinderGeometry args={[0.028, 0.028, 0.34, 12]} />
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
            position={[s * sideSkirtAnchor.xOffset, sideSkirtAnchor.y + 0.04, skirtCenterZ]}
            castShadow
            material={bodyMaterial}
          >
            <boxGeometry args={[0.14, 0.12, skirtLength]} />
          </mesh>
        ))}

      {sideSkirts === 'aero-blades' &&
        [-1, 1].map((s) => (
          <group key={`sk-a-${s}`} position={[s * sideSkirtAnchor.xOffset, sideSkirtAnchor.y, skirtCenterZ]}>
            <mesh position={[s * 0.03, 0.01, 0]} castShadow material={SHARED_MATERIALS.carbon}>
              <boxGeometry args={[0.18, 0.04, skirtLength * 1.02]} />
            </mesh>
            <mesh position={[s * 0.11, 0.08, -skirtLength * 0.42]} castShadow material={SHARED_MATERIALS.carbon}>
              <boxGeometry args={[0.028, 0.16, 0.24]} />
            </mesh>
          </group>
        ))}

      {/* Roof Accessories */}
      {roofAccessory === 'scoop' && (
        <group position={[0, roofAnchor.y + 0.055, roofAnchor.z]}>
          <mesh castShadow material={bodyMaterial}>
            <boxGeometry args={[roofAnchor.width * 0.34, 0.11, roofAnchor.length * 0.65]} />
          </mesh>
          <mesh position={[0, 0.0, roofAnchor.length * 0.32]} material={SHARED_MATERIALS.wheelWell}>
            <boxGeometry args={[roofAnchor.width * 0.28, 0.075, 0.04]} />
          </mesh>
        </group>
      )}

      {roofAccessory === 'light-bar' && (
        <group position={[0, roofAnchor.y + 0.07, roofAnchor.z + roofAnchor.length * 0.38]}>
          <mesh castShadow material={SHARED_MATERIALS.trimBlack}>
            <boxGeometry args={[roofAnchor.width * 0.92, 0.085, 0.12]} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((offset, idx) => (
            <mesh key={idx} position={[offset * roofAnchor.width, 0, 0.062]}>
              <boxGeometry args={[roofAnchor.width * 0.13, 0.052, 0.015]} />
              <meshStandardMaterial color="#f5fbff" emissive="#d8f0ff" emissiveIntensity={1.6} />
            </mesh>
          ))}
        </group>
      )}

      {roofAccessory === 'roof-rack' && (
        <group position={[0, roofAnchor.y + 0.045, roofAnchor.z]}>
          {[-1, 1].map((s) => (
            <mesh
              key={`rail-${s}`}
              position={[s * roofAnchor.width * 0.45, 0.03, 0]}
              castShadow
              material={SHARED_MATERIALS.trimBlack}
            >
              <boxGeometry args={[0.055, 0.06, roofAnchor.length * 0.92]} />
            </mesh>
          ))}
          {[-0.34, 0, 0.34].map((frac, idx) => (
            <mesh
              key={`bar-${idx}`}
              position={[0, 0.055, frac * roofAnchor.length]}
              castShadow
              material={SHARED_MATERIALS.gunmetal}
            >
              <boxGeometry args={[roofAnchor.width * 0.94, 0.035, 0.065]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
