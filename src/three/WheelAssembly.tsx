import React, { useMemo } from 'react';
import type { WheelStyle } from '../types/car';
import { getSharedMaterials } from './materials';

interface WheelAssemblyProps {
  style: WheelStyle;
  radius: number;
  width: number;
  side: 1 | -1;
  position: [number, number, number];
}

export const WheelAssembly: React.FC<WheelAssemblyProps> = ({
  style,
  radius,
  width,
  side,
  position,
}) => {
  const mats = getSharedMaterials();
  const rimRadius =
    style === 'classic'
      ? radius * 0.57
      : style === 'racing'
        ? radius * 0.72
        : radius * 0.69;

  const spokeCount = useMemo(() => {
    if (style === 'racing') return 10;
    if (style === 'sport') return 5;
    if (style === 'black-alloy') return 7;
    if (style === 'chrome') return 6;
    return 0;
  }, [style]);

  const angles = useMemo(
    () => Array.from({ length: spokeCount }, (_, i) => (i / spokeCount) * Math.PI * 2),
    [spokeCount],
  );
  const lugAngles = useMemo(
    () => Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2),
    [],
  );
  const rivetAngles = useMemo(
    () => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2),
    [],
  );

  const rimMat = useMemo(() => {
    switch (style) {
      case 'chrome':
      case 'classic':
        return mats.chrome;
      case 'black-alloy':
        return mats.glossBlack;
      case 'racing':
        return mats.gunmetal;
      case 'sport':
      default:
        return mats.chrome;
    }
  }, [style, mats]);

  const outerX = width * 0.43;

  return (
    <group position={position} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
      {/* Treaded tire carcass (open-ended cylinder with realistic groove bump map) */}
      <mesh
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
        material={mats.tireRubber}
      >
        <cylinderGeometry args={[radius, radius, width * 0.84, 36, 1, true]} />
      </mesh>

      {/* Inner rubber wall closing inside face */}
      <mesh
        position={[-width * 0.41, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.tireSidewall}
      >
        <ringGeometry args={[rimRadius * 0.92, radius * 0.94, 32]} />
      </mesh>

      {/* Rounded low-profile tire shoulders on outer & inner edges */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * (width * 0.34), 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
          material={mats.tireSidewall}
        >
          <torusGeometry args={[radius * 0.85, radius * 0.145, 12, 36]} />
        </mesh>
      ))}

      {/* Classic whitewall band */}
      {style === 'classic' && (
        <mesh position={[width * 0.465, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[rimRadius * 1.12, rimRadius * 1.32, 36]} />
          <meshStandardMaterial color="#ece8df" roughness={0.55} />
        </mesh>
      )}

      {/* Racing slick sidewall stripe */}
      {style === 'racing' && (
        <mesh position={[width * 0.465, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[radius * 0.84, radius * 0.89, 36]} />
          <meshStandardMaterial color="#e6192e" roughness={0.35} />
        </mesh>
      )}

      {/* Forged outer lip ring */}
      <mesh
        position={[outerX + 0.015, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={style === 'black-alloy' ? mats.gunmetal : mats.chrome}
      >
        <torusGeometry args={[rimRadius * 0.97, 0.022, 12, 36]} />
      </mesh>

      {/* Stepped rim barrel (open-ended so concave spokes & brakes show clearly) */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={rimMat}>
        <cylinderGeometry args={[rimRadius, rimRadius * 0.92, width * 0.86, 36, 1, true]} />
      </mesh>

      {/* Dark recessed inner wheel barrel backing */}
      <mesh
        position={[outerX - width * 0.42, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.wheelWell}
      >
        <cylinderGeometry args={[rimRadius * 0.9, rimRadius * 0.9, 0.03, 28]} />
      </mesh>

      {/* Pinstripe accent on Black Alloy */}
      {style === 'black-alloy' && (
        <mesh position={[outerX + 0.035, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[rimRadius * 0.97, 0.008, 8, 36]} />
          <meshStandardMaterial color="#e6192e" metalness={0.35} roughness={0.2} />
        </mesh>
      )}

      {/* Cross-drilled slotted brake rotor & curved 6-piston Brembo caliper */}
      {style !== 'classic' && (
        <>
          <mesh
            position={[outerX - 0.11, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.brakeRotor}
          >
            <cylinderGeometry args={[rimRadius * 0.77, rimRadius * 0.77, 0.028, 32]} />
          </mesh>
          <mesh
            position={[outerX - 0.088, rimRadius * 0.4, -rimRadius * 0.36]}
            rotation={[0.72, 0, 0]}
            material={style === 'racing' ? mats.caliperGold : mats.caliperRed}
          >
            <boxGeometry args={[0.068, rimRadius * 0.42, rimRadius * 0.24]} />
          </mesh>
        </>
      )}

      {/* Classic Chrome Dish Hubcap with Knock-Off Spinner */}
      {style === 'classic' && (
        <group position={[outerX - 0.015, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[rimRadius * 0.88, rimRadius * 0.94, 0.045, 32]} />
          </mesh>
          <mesh
            position={[0.035, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={mats.chrome}
          >
            <sphereGeometry args={[rimRadius * 0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          </mesh>
          <mesh
            position={[0.045, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={mats.trimBlack}
          >
            <torusGeometry args={[rimRadius * 0.65, 0.012, 8, 28]} />
          </mesh>
          <mesh position={[0.085, 0, 0]} material={mats.chrome}>
            <boxGeometry args={[0.025, 0.028, rimRadius * 0.36]} />
          </mesh>
        </group>
      )}

      {/* Racing 10-Spoke Concave Center-Lock Forged Wheel */}
      {style === 'racing' && (
        <group position={[outerX - 0.015, 0, 0]}>
          {angles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh
                position={[0, rimRadius * 0.48, 0]}
                rotation={[0, 0, -0.14]}
                castShadow
                material={mats.gunmetal}
              >
                <boxGeometry args={[0.032, rimRadius * 0.9, 0.028]} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.022, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.trimBlack}>
            <cylinderGeometry args={[rimRadius * 0.25, rimRadius * 0.28, 0.05, 20]} />
          </mesh>
          <mesh position={[0.015, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.caliperRed}>
            <cylinderGeometry args={[rimRadius * 0.16, rimRadius * 0.19, 0.055, 6]} />
          </mesh>
        </group>
      )}

      {/* Sport Concave Split 5-Twin-Spoke Alloy with 5 Chrome Lug Nuts */}
      {style === 'sport' && (
        <group position={[outerX - 0.012, 0, 0]}>
          {angles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh
                position={[0, rimRadius * 0.49, 0.028]}
                rotation={[0.13, 0, -0.15]}
                castShadow
                material={mats.chrome}
              >
                <boxGeometry args={[0.032, rimRadius * 0.88, 0.025]} />
              </mesh>
              <mesh
                position={[0, rimRadius * 0.49, -0.028]}
                rotation={[-0.13, 0, -0.15]}
                castShadow
                material={mats.chrome}
              >
                <boxGeometry args={[0.032, rimRadius * 0.88, 0.025]} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.028, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.gunmetal}>
            <cylinderGeometry args={[rimRadius * 0.26, rimRadius * 0.3, 0.05, 20]} />
          </mesh>
          {lugAngles.map((a, i) => (
            <mesh
              key={i}
              position={[0.002, Math.sin(a) * rimRadius * 0.18, Math.cos(a) * rimRadius * 0.18]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.chrome}
            >
              <cylinderGeometry args={[0.012, 0.012, 0.025, 6]} />
            </mesh>
          ))}
          <mesh position={[0.005, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.caliperRed}>
            <cylinderGeometry args={[rimRadius * 0.085, rimRadius * 0.085, 0.024, 16]} />
          </mesh>
        </group>
      )}

      {/* Chrome Deep-Dish Billet Wheel with Perimeter Bolts */}
      {style === 'chrome' && (
        <group position={[outerX - 0.032, 0, 0]}>
          {angles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh
                position={[0, rimRadius * 0.46, 0]}
                rotation={[0, 0, -0.1]}
                castShadow
                material={mats.chrome}
              >
                <boxGeometry args={[0.036, rimRadius * 0.86, 0.068]} />
              </mesh>
            </group>
          ))}
          {rivetAngles.map((angle, i) => (
            <mesh
              key={i}
              position={[0.045, Math.sin(angle) * rimRadius * 0.88, Math.cos(angle) * rimRadius * 0.88]}
              material={mats.chrome}
            >
              <sphereGeometry args={[0.009, 8, 8]} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[rimRadius * 0.25, rimRadius * 0.28, 0.06, 20]} />
          </mesh>
        </group>
      )}

      {/* Black Alloy Concave Y-Spoke Wheel with Chrome Lug Nuts */}
      {style === 'black-alloy' && (
        <group position={[outerX - 0.012, 0, 0]}>
          {angles.map((angle, i) => (
            <group key={i} rotation={[angle, 0, 0]}>
              <mesh
                position={[-0.015, rimRadius * 0.34, 0]}
                rotation={[0, 0, -0.12]}
                castShadow
                material={mats.glossBlack}
              >
                <boxGeometry args={[0.032, rimRadius * 0.56, 0.03]} />
              </mesh>
              <mesh
                position={[0.008, rimRadius * 0.69, 0.038]}
                rotation={[0.38, 0, -0.12]}
                castShadow
                material={mats.glossBlack}
              >
                <boxGeometry args={[0.03, rimRadius * 0.45, 0.022]} />
              </mesh>
              <mesh
                position={[0.008, rimRadius * 0.69, -0.038]}
                rotation={[-0.38, 0, -0.12]}
                castShadow
                material={mats.glossBlack}
              >
                <boxGeometry args={[0.03, rimRadius * 0.45, 0.022]} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.025, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.glossBlack}>
            <cylinderGeometry args={[rimRadius * 0.24, rimRadius * 0.28, 0.055, 20]} />
          </mesh>
          {lugAngles.map((a, i) => (
            <mesh
              key={i}
              position={[0.008, Math.sin(a) * rimRadius * 0.17, Math.cos(a) * rimRadius * 0.17]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.chrome}
            >
              <cylinderGeometry args={[0.011, 0.011, 0.022, 6]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Valve stem */}
      <mesh position={[outerX + 0.008, rimRadius * 0.87, 0]} rotation={[0, 0, -0.2]} material={mats.chrome}>
        <cylinderGeometry args={[0.008, 0.008, 0.04, 8]} />
      </mesh>
    </group>
  );
};
