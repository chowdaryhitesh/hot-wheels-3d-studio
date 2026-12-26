import React from 'react';
import { Html, Line } from '@react-three/drei';

interface StudioDimensionsOverlayProps {
  visible: boolean;
  lengthM: number;
  widthM: number;
  heightM: number;
}

export const StudioDimensionsOverlay: React.FC<StudioDimensionsOverlayProps> = ({
  visible,
  lengthM,
  widthM,
  heightM,
}) => {
  if (!visible) return null;

  const halfL = lengthM / 2;
  const halfW = widthM / 2;
  const xTick = halfW + 0.42;
  const zTick = halfL + 0.42;
  const yFloor = 0.015;

  const mm = (val: number) => `${Math.round(val * 1000)} mm`;

  return (
    <group name="cad-dimensions-overlay">
      {/* Precision blueprint metric grid */}
      <gridHelper args={[7.2, 18, '#e6192e', '#263042']} position={[0, 0.008, 0]} />

      {/* Length callout line along right flank */}
      <Line
        points={[
          [xTick, yFloor, -halfL],
          [xTick, yFloor, halfL],
        ]}
        color="#38bdf8"
        lineWidth={1.5}
      />
      <Line
        points={[
          [halfW + 0.08, yFloor, -halfL],
          [xTick + 0.12, yFloor, -halfL],
        ]}
        color="#38bdf8"
        lineWidth={1}
      />
      <Line
        points={[
          [halfW + 0.08, yFloor, halfL],
          [xTick + 0.12, yFloor, halfL],
        ]}
        color="#38bdf8"
        lineWidth={1}
      />
      <Html position={[xTick + 0.25, 0.06, 0]} center>
        <div className="pointer-events-none whitespace-nowrap rounded border border-sky-400/50 bg-[#071019]/92 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-300 shadow">
          L {mm(lengthM)}
        </div>
      </Html>

      {/* Width callout line across front nose */}
      <Line
        points={[
          [-halfW, yFloor, zTick],
          [halfW, yFloor, zTick],
        ]}
        color="#fb7185"
        lineWidth={1.5}
      />
      <Line
        points={[
          [-halfW, yFloor, halfL + 0.08],
          [-halfW, yFloor, zTick + 0.12],
        ]}
        color="#fb7185"
        lineWidth={1}
      />
      <Line
        points={[
          [halfW, yFloor, halfL + 0.08],
          [halfW, yFloor, zTick + 0.12],
        ]}
        color="#fb7185"
        lineWidth={1}
      />
      <Html position={[0, 0.06, zTick + 0.22]} center>
        <div className="pointer-events-none whitespace-nowrap rounded border border-rose-400/50 bg-[#19070c]/92 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-300 shadow">
          W {mm(widthM)}
        </div>
      </Html>

      {/* Height vertical callout on rear-right (clear of car silhouette in Hero view!) */}
      <Line
        points={[
          [xTick, 0, -halfL],
          [xTick, heightM, -halfL],
        ]}
        color="#34d399"
        lineWidth={1.5}
      />
      <Line
        points={[
          [xTick + 0.1, heightM, -halfL],
          [halfW * 0.45, heightM, -halfL],
        ]}
        color="#34d399"
        lineWidth={1}
      />
      <Html position={[xTick + 0.28, heightM, -halfL]} center>
        <div className="pointer-events-none whitespace-nowrap rounded border border-emerald-400/50 bg-[#061812]/92 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 shadow">
          H {mm(heightM)}
        </div>
      </Html>
    </group>
  );
};
