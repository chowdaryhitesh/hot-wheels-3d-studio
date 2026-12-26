import React, { useMemo } from 'react';
import type { WheelStyle } from '../types/car';
import { SHARED_MATERIALS } from './materials';

interface WheelAssemblyProps {
  style: WheelStyle;
  radius: number;
  width: number;
  side: 1 | -1; // +1 = +X outer side, -1 = -X outer side
  position: [number, number, number];
}

export const WheelAssembly: React.FC<WheelAssemblyProps> = ({
  style,
  radius,
  width,
  side,
  position,
}) => {
  const rimRadius = style === 'classic' ? radius * 0.56 : style === 'racing' ? radius * 0.68 : radius * 0.65;
  const spokeCount = useMemo(() => {
    if (style === 'racing') return 10;
    if (style === 'sport') return 5;
    if (style === 'black-alloy') return 7;
    if (style === 'chrome') return 6;
    return 0;
  }, [style]);

  const spokeAngles = useMemo(
    () => Array.from({ length: spokeCount }, (_, i) => (i / spokeCount) * Math.PI * 2),
    [spokeCount],
  );

  const rivetAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    [],
  );

  const rimMat = useMemo(() => {
    const base = (() => {
      switch (style) {
        case 'chrome':
        case 'classic':
          return SHARED_MATERIALS.chrome;
        case 'black-alloy':
          return SHARED_MATERIALS.glossBlack;
        case 'racing':
          return SHARED_MATERIALS.gunmetal;
        case 'sport':
        default:
          return SHARED_MATERIALS.chrome;
      }
    })();
    base.side = 2; // THREE.DoubleSide so open-ended wheel barrel never back-face culls
    return base;
  }, [style]);

  const outerX = width * 0.42;

  return (
    <group position={position} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
      {/* Main rubber tire cylinder (OPEN-ENDED so its flat end-cap never obscures the rim spokes!) */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow material={SHARED_MATERIALS.tireRubber}>
        <cylinderGeometry args={[radius, radius, width * 0.9, 28, 1, true]} />
      </mesh>
      {/* Inner tire back-wall ring */}
      <mesh position={[-width * 0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.tireRubber}>
        <cylinderGeometry args={[radius * 0.98, radius * 0.98, 0.02, 24]} />
      </mesh>

      {/* Rounded tire shoulder sidewalls */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * (width * 0.34), 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
          material={SHARED_MATERIALS.tireRubber}
        >
          <torusGeometry args={[radius * 0.85, radius * 0.15, 12, 32]} />
        </mesh>
      ))}

      {/* Classic whitewall stripe */}
      {style === 'classic' && (
        <mesh position={[width * 0.46, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[rimRadius * 1.12, rimRadius * 1.32, 32]} />
          <meshStandardMaterial color="#e8e5dc" roughness={0.6} />
        </mesh>
      )}

      {/* Racing slick sidewall red stripe */}
      {style === 'racing' && (
        <mesh position={[width * 0.465, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[radius * 0.83, radius * 0.88, 32]} />
          <meshStandardMaterial color="#e6192e" roughness={0.4} />
        </mesh>
      )}

      {/* Outer barrel rim (OPEN-ENDED shell so spokes, brake rotors, and calipers shine through!) */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={rimMat}>
        <cylinderGeometry args={[rimRadius, rimRadius, width * 0.88, 32, 1, true]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.wheelWell}>
        <cylinderGeometry args={[rimRadius * 0.94, rimRadius * 0.94, width * 0.84, 28, 1, true]} />
      </mesh>

      {/* Deep dish inner backplate sitting safely behind brake rotor */}
      <mesh position={[outerX - width * 0.34, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.wheelWell}>
        <cylinderGeometry args={[rimRadius * 0.94, rimRadius * 0.94, 0.04, 28]} />
      </mesh>

      {/* Outer lip ring */}
      <mesh position={[outerX + 0.015, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={style === 'black-alloy' ? SHARED_MATERIALS.gunmetal : SHARED_MATERIALS.chrome}>
        <torusGeometry args={[rimRadius * 0.96, 0.02, 10, 32]} />
      </mesh>

      {/* Thin red rim pinstripe on black-alloy wheels */}
      {style === 'black-alloy' && (
        <mesh position={[outerX + 0.032, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[rimRadius * 0.96, 0.008, 8, 32]} />
          <meshStandardMaterial color="#e6192e" metalness={0.35} roughness={0.25} />
        </mesh>
      )}

      {/* Slotted brake rotor & red caliper visible behind spokes */}
      {style !== 'classic' && (
        <>
          <mesh position={[outerX - 0.095, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.brakeRotor}>
            <cylinderGeometry args={[rimRadius * 0.72, rimRadius * 0.72, 0.028, 28]} />
          </mesh>
          <mesh position={[outerX - 0.072, rimRadius * 0.42, -rimRadius * 0.32]} material={SHARED_MATERIALS.caliperRed}>
            <boxGeometry args={[0.055, rimRadius * 0.36, rimRadius * 0.2]} />
          </mesh>
        </>
      )}

      {/* Classic chrome dog-dish hubcap */}
      {style === 'classic' && (
        <group position={[outerX - 0.01, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.chrome}>
            <cylinderGeometry args={[rimRadius * 0.86, rimRadius * 0.94, 0.06, 28]} />
          </mesh>
          <mesh position={[0.032, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={SHARED_MATERIALS.chrome}>
            <sphereGeometry args={[rimRadius * 0.44, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          </mesh>
          <mesh position={[0.03, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={SHARED_MATERIALS.trimBlack}>
            <torusGeometry args={[rimRadius * 0.64, 0.012, 8, 24]} />
          </mesh>
        </group>
      )}

      {/* Racing 10-spoke center-lock wheel */}
      {style === 'racing' && (
        <group position={[outerX + 0.004, 0, 0]}>
          {spokeAngles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh position={[0, rimRadius * 0.46, 0]} castShadow material={SHARED_MATERIALS.gunmetal}>
                <boxGeometry args={[0.034, rimRadius * 0.88, 0.034]} />
              </mesh>
            </group>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.caliperRed}>
            <cylinderGeometry args={[rimRadius * 0.22, rimRadius * 0.22, 0.065, 6]} />
          </mesh>
        </group>
      )}

      {/* Sport split 5-twin-spoke machined alloys */}
      {style === 'sport' && (
        <group position={[outerX - 0.005, 0, 0]}>
          {spokeAngles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh position={[0, rimRadius * 0.48, 0.028]} rotation={[0.12, 0, 0]} castShadow material={SHARED_MATERIALS.chrome}>
                <boxGeometry args={[0.032, rimRadius * 0.86, 0.028]} />
              </mesh>
              <mesh position={[0, rimRadius * 0.48, -0.028]} rotation={[-0.12, 0, 0]} castShadow material={SHARED_MATERIALS.chrome}>
                <boxGeometry args={[0.032, rimRadius * 0.86, 0.028]} />
              </mesh>
            </group>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.gunmetal}>
            <cylinderGeometry args={[rimRadius * 0.24, rimRadius * 0.24, 0.05, 16]} />
          </mesh>
          <mesh position={[0.028, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.caliperRed}>
            <cylinderGeometry args={[rimRadius * 0.1, rimRadius * 0.1, 0.02, 12]} />
          </mesh>
        </group>
      )}

      {/* Deep-dish Chrome billet wheels with perimeter rivets */}
      {style === 'chrome' && (
        <group position={[outerX - 0.025, 0, 0]}>
          {spokeAngles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh position={[0, rimRadius * 0.45, 0]} castShadow material={SHARED_MATERIALS.chrome}>
                <boxGeometry args={[0.036, rimRadius * 0.85, 0.07]} />
              </mesh>
            </group>
          ))}
          {rivetAngles.map((angle, i) => (
            <mesh
              key={i}
              position={[0.045, Math.sin(angle) * rimRadius * 0.86, Math.cos(angle) * rimRadius * 0.86]}
              material={SHARED_MATERIALS.chrome}
            >
              <sphereGeometry args={[0.011, 8, 8]} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.chrome}>
            <cylinderGeometry args={[rimRadius * 0.26, rimRadius * 0.26, 0.06, 16]} />
          </mesh>
        </group>
      )}

      {/* Black Alloy Y-spoke turbine wheels */}
      {style === 'black-alloy' && (
        <group position={[outerX - 0.005, 0, 0]}>
          {spokeAngles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh position={[0, rimRadius * 0.34, 0]} castShadow material={SHARED_MATERIALS.glossBlack}>
                <boxGeometry args={[0.032, rimRadius * 0.56, 0.032]} />
              </mesh>
              <mesh position={[0, rimRadius * 0.68, 0.038]} rotation={[0.38, 0, 0]} castShadow material={SHARED_MATERIALS.glossBlack}>
                <boxGeometry args={[0.03, rimRadius * 0.44, 0.022]} />
              </mesh>
              <mesh position={[0, rimRadius * 0.68, -0.038]} rotation={[-0.38, 0, 0]} castShadow material={SHARED_MATERIALS.glossBlack}>
                <boxGeometry args={[0.03, rimRadius * 0.44, 0.022]} />
              </mesh>
            </group>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} material={SHARED_MATERIALS.glossBlack}>
            <cylinderGeometry args={[rimRadius * 0.24, rimRadius * 0.24, 0.055, 16]} />
          </mesh>
        </group>
      )}
    </group>
  );
};
