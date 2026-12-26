import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CarModel } from '../../three/CarModel';
import { CAR_SPECS } from '../../three/carSpecs';
import type { CameraPreset, CarConfig, ViewerCaptureHandle } from '../../types/car';
import { composeContactSheet } from '../../utils/imageExport';
import { StudioErrorBoundary } from './StudioErrorBoundary';

function getPresetPose(
  preset: CameraPreset,
  dist: number,
  targetY: number,
): { position: THREE.Vector3; target: THREE.Vector3 } {
  const target = new THREE.Vector3(0, targetY, 0);
  switch (preset) {
    case 'front':
      return { position: new THREE.Vector3(0, targetY + 0.55, dist * 1.02), target };
    case 'rear':
      return { position: new THREE.Vector3(0, targetY + 0.65, -dist * 1.02), target };
    case 'side':
      return { position: new THREE.Vector3(dist * 1.05, targetY + 0.45, 0.01), target };
    case 'top':
      return { position: new THREE.Vector3(0.01, dist * 1.25, 0.12), target };
    case 'hero':
    case 'reset':
    default:
      return {
        position: new THREE.Vector3(dist * 0.78, targetY + 1.38, dist * 0.74),
        target,
      };
  }
}

export const StudioStageFloor: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return null;
  return (
    <group name="studio-stage-floor">
      {/* Main turntable disc */}
      <mesh position={[0, -0.025, 0]} receiveShadow>
        <cylinderGeometry args={[3.35, 3.48, 0.05, 64]} />
        <meshStandardMaterial color="#12141b" metalness={0.55} roughness={0.34} />
      </mesh>
      {/* Brushed outer rim ring */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.22, 3.34, 64]} />
        <meshStandardMaterial color="#2a2f3d" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Racing red accent halo */}
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.14, 3.19, 64]} />
        <meshStandardMaterial
          color="#e6192e"
          emissive="#c41224"
          emissiveIntensity={0.65}
          roughness={0.3}
        />
      </mesh>
      {/* Infinite dark studio cyclorama floor */}
      <mesh position={[0, -0.052, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[36, 64]} />
        <meshStandardMaterial color="#0b0c11" metalness={0.18} roughness={0.82} />
      </mesh>
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.68}
        scale={10}
        blur={2.1}
        far={3.5}
        resolution={512}
        color="#000000"
      />
    </group>
  );
};

export const StudioLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.42} color="#eef1f7" />
    <hemisphereLight args={['#dce6ff', '#1c181a', 0.45]} />
    <directionalLight
      position={[6.5, 9.5, 5.5]}
      intensity={2.2}
      color="#fffaf2"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-4.5}
      shadow-camera-right={4.5}
      shadow-camera-top={4.5}
      shadow-camera-bottom={-4.5}
      shadow-camera-near={1}
      shadow-camera-far={24}
      shadow-bias={-0.0004}
    />
    <directionalLight position={[-6, 4.5, -5.5]} intensity={1.15} color="#c7dcff" />
    <pointLight position={[0, 2.2, -5.2]} intensity={14} distance={12} color="#ff2a3c" />
    <pointLight position={[4.5, 1.8, 3.8]} intensity={6} distance={10} color="#ffffff" />

    <Environment resolution={256} frames={1} environmentIntensity={1.05}>
      {/* Main overhead softbox */}
      <Lightformer
        form="rect"
        intensity={2.8}
        color="#ffffff"
        position={[0, 7, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 4.5, 1]}
      />
      {/* Front-right warm key panel */}
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#fff2e0"
        position={[7, 3, 6]}
        rotation={[0, -Math.PI / 4, 0]}
        scale={[6, 2.4, 1]}
      />
      {/* Left cool rim strip */}
      <Lightformer
        form="rect"
        intensity={1.9}
        color="#bad6ff"
        position={[-7.5, 2.5, -1]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[8, 1.6, 1]}
      />
      {/* Rear racing red accent strip */}
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#ff4d5c"
        position={[0, 1.8, -8]}
        rotation={[0, 0, 0]}
        scale={[7, 0.8, 1]}
      />
      {/* Ground bounce */}
      <Lightformer
        form="ring"
        intensity={0.7}
        color="#474d5c"
        position={[0, -2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={14}
      />
    </Environment>
  </>
);

interface SceneControllerProps {
  config: CarConfig;
  cameraPreset: CameraPreset;
  cameraRequestId: number;
  autoRotate: boolean;
  transparentBg: boolean;
  captureRef: React.RefObject<ViewerCaptureHandle | null>;
  onUserInteract?: () => void;
  setFloorHidden: (hidden: boolean) => void;
  floorHidden: boolean;
}

const SceneController: React.FC<SceneControllerProps> = ({
  config,
  cameraPreset,
  cameraRequestId,
  autoRotate,
  transparentBg,
  captureRef,
  onUserInteract,
  setFloorHidden,
  floorHidden,
}) => {
  const { gl, scene, camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const spec = CAR_SPECS[config.model];
  const aspectBoost = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    return aspect < 1.05 ? Math.min(2.15, 1.05 / Math.max(0.45, aspect)) : 1;
  }, [size.width, size.height]);

  const effectiveDist = spec.cameraDistance * aspectBoost;

  const transitionTargetRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);

  const stageObjRef = useRef<THREE.Group | null>(null);

  // Sync background color & fog vs transparency
  useEffect(() => {
    if (transparentBg || floorHidden) {
      scene.background = null;
      scene.fog = null;
      gl.setClearColor(0x000000, 0);
    } else {
      scene.background = new THREE.Color('#0a0b10');
      scene.fog = new THREE.Fog('#0a0b10', 10, 26);
      gl.setClearColor(0x0a0b10, 1);
    }
  }, [transparentBg, floorHidden, scene, gl]);

  // Apply preset transition when requested
  useEffect(() => {
    if (cameraRequestId === 0) return;
    const pose = getPresetPose(cameraPreset, effectiveDist, spec.cameraTargetY);
    transitionTargetRef.current = { pos: pose.position, target: pose.target };
  }, [cameraPreset, cameraRequestId, effectiveDist, spec.cameraTargetY]);

  // Adjust framing gently on narrow portrait mobile screens
  useEffect(() => {
    if (aspectBoost <= 1.05) return;
    const pose = getPresetPose('hero', effectiveDist, spec.cameraTargetY);
    camera.position.copy(pose.position);
    if (controlsRef.current) {
      controlsRef.current.target.copy(pose.target);
      controlsRef.current.update();
    }
  }, [aspectBoost, effectiveDist, spec.cameraTargetY, camera]);

  useFrame((_, delta) => {
    const goal = transitionTargetRef.current;
    const controls = controlsRef.current;
    if (goal && controls) {
      const alpha = Math.min(1, delta * 7);
      camera.position.lerp(goal.pos, alpha);
      controls.target.lerp(goal.target, alpha);
      controls.update();
      if (
        camera.position.distanceTo(goal.pos) < 0.025 &&
        controls.target.distanceTo(goal.target) < 0.02
      ) {
        camera.position.copy(goal.pos);
        controls.target.copy(goal.target);
        controls.update();
        transitionTargetRef.current = null;
      }
    }
  });

  const renderWithOptions = useCallback(
    async (
      pose: { position: THREE.Vector3; target: THREE.Vector3 } | null,
      options?: { transparent?: boolean; scale?: number },
    ): Promise<string> => {
      const controls = controlsRef.current;
      const savedPos = camera.position.clone();
      const savedTarget = controls ? controls.target.clone() : new THREE.Vector3(0, spec.cameraTargetY, 0);
      const savedBg = scene.background;
      const savedFog = scene.fog;
      const savedPixelRatio = gl.getPixelRatio();
      const savedClearAlpha = gl.getClearAlpha();
      const savedClearColor = gl.getClearColor(new THREE.Color());
      const wantTransparent = options?.transparent ?? transparentBg;
      const scale = options?.scale ?? 1;

      const floorObj = scene.getObjectByName('studio-stage-floor');
      const prevFloorVis = floorObj ? floorObj.visible : true;

      try {
        if (pose) {
          camera.position.copy(pose.position);
          if (controls) {
            controls.target.copy(pose.target);
            controls.update();
          } else {
            camera.lookAt(pose.target);
          }
        }

        if (scale > 1) {
          gl.setPixelRatio(Math.min(3, scale));
        }

        if (wantTransparent) {
          if (floorObj) floorObj.visible = false;
          scene.background = null;
          scene.fog = null;
          gl.setClearColor(0x000000, 0);
        } else {
          if (floorObj) floorObj.visible = true;
          scene.background = new THREE.Color('#0a0b10');
          scene.fog = new THREE.Fog('#0a0b10', 10, 26);
          gl.setClearColor(0x0a0b10, 1);
        }

        gl.clear();
        gl.render(scene, camera);
        return gl.domElement.toDataURL('image/png');
      } finally {
        if (floorObj) floorObj.visible = prevFloorVis;
        scene.background = savedBg;
        scene.fog = savedFog;
        gl.setClearColor(savedClearColor, savedClearAlpha);
        if (scale > 1) {
          gl.setPixelRatio(savedPixelRatio);
        }
        camera.position.copy(savedPos);
        if (controls) {
          controls.target.copy(savedTarget);
          controls.update();
        }
        gl.render(scene, camera);
        setFloorHidden(false);
      }
    },
    [camera, gl, scene, spec.cameraTargetY, transparentBg, setFloorHidden],
  );

  useImperativeHandle(
    captureRef,
    () => ({
      captureCurrent: (options) => renderWithOptions(null, options),
      capturePreset: (preset, options) =>
        renderWithOptions(getPresetPose(preset, spec.cameraDistance, spec.cameraTargetY), options),
      captureAngle: (azimuthDeg, polarDeg = 72, options) => {
        const az = THREE.MathUtils.degToRad(azimuthDeg);
        const pol = THREE.MathUtils.degToRad(polarDeg);
        const r = spec.cameraDistance;
        const target = new THREE.Vector3(0, spec.cameraTargetY, 0);
        const position = new THREE.Vector3(
          target.x + r * Math.sin(pol) * Math.sin(az),
          target.y + r * Math.cos(pol),
          target.z + r * Math.sin(pol) * Math.cos(az),
        );
        return renderWithOptions({ position, target }, options);
      },
      capture360Sheet: async (angles, meta, options) => {
        const frames: { label: string; dataUrl: string }[] = [];
        for (const deg of angles) {
          const az = THREE.MathUtils.degToRad(deg);
          const pol = THREE.MathUtils.degToRad(72);
          const r = spec.cameraDistance;
          const target = new THREE.Vector3(0, spec.cameraTargetY, 0);
          const position = new THREE.Vector3(
            target.x + r * Math.sin(pol) * Math.sin(az),
            target.y + r * Math.cos(pol),
            target.z + r * Math.sin(pol) * Math.cos(az),
          );
          const dataUrl = await renderWithOptions({ position, target }, options);
          frames.push({ label: `${deg}°`, dataUrl });
        }
        return composeContactSheet(frames, meta, options?.transparent ?? false);
      },
      captureThumbnail: async () => {
        const full = await renderWithOptions(
          getPresetPose('hero', spec.cameraDistance, spec.cameraTargetY),
          { transparent: false, scale: 1 },
        );
        // Downscale to crisp lightweight 480x270 JPEG for storage efficiency
        return new Promise<string>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            c.width = 480;
            c.height = 270;
            const ctx = c.getContext('2d');
            if (!ctx) {
              resolve(full);
              return;
            }
            ctx.fillStyle = '#0a0b10';
            ctx.fillRect(0, 0, c.width, c.height);
            const scale = Math.max(c.width / img.width, c.height / img.height);
            const dw = img.width * scale;
            const dh = img.height * scale;
            ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
            resolve(c.toDataURL('image/jpeg', 0.82));
          };
          img.onerror = () => resolve(full);
          img.src = full;
        });
      },
      zoomIn: () => {
        const controls = controlsRef.current;
        if (!controls) return;
        transitionTargetRef.current = null;
        const offset = camera.position.clone().sub(controls.target);
        offset.multiplyScalar(0.82);
        if (offset.length() < 3.1) offset.setLength(3.1);
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
      zoomOut: () => {
        const controls = controlsRef.current;
        if (!controls) return;
        transitionTargetRef.current = null;
        const offset = camera.position.clone().sub(controls.target);
        offset.multiplyScalar(1.22);
        if (offset.length() > 11.5) offset.setLength(11.5);
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
    }),
    [camera, renderWithOptions, spec.cameraDistance, spec.cameraTargetY],
  );

  return (
    <group ref={stageObjRef}>
      <StudioLighting />
      <CarModel config={config} />
      <StudioStageFloor visible={!transparentBg && !floorHidden} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, spec.cameraTargetY, 0]}
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        minDistance={3.0}
        maxDistance={18}
        minPolarAngle={0.08}
        maxPolarAngle={Math.PI / 2 - 0.04}
        autoRotate={autoRotate}
        autoRotateSpeed={2.2}
        onStart={() => {
          transitionTargetRef.current = null;
          onUserInteract?.();
        }}
      />
    </group>
  );
};

interface CarViewerProps {
  config: CarConfig;
  cameraPreset: CameraPreset;
  cameraRequestId: number;
  autoRotate: boolean;
  transparentBg?: boolean;
  captureRef?: React.RefObject<ViewerCaptureHandle | null>;
  onUserInteract?: () => void;
  className?: string;
}

export const CarViewer: React.FC<CarViewerProps> = ({
  config,
  cameraPreset,
  cameraRequestId,
  autoRotate,
  transparentBg = false,
  captureRef,
  onUserInteract,
  className = '',
}) => {
  const localRef = useRef<ViewerCaptureHandle | null>(null);
  const activeRef = captureRef ?? localRef;
  const [contextLost, setContextLost] = useState(false);
  const [floorHidden, setFloorHidden] = useState(false);
  const [viewerKey, setViewerKey] = useState(0);

  const initialSpec = useMemo(() => CAR_SPECS[config.model], [config.model]);
  const initialCam = useMemo<[number, number, number]>(
    () => [
      initialSpec.cameraDistance * 0.78,
      initialSpec.cameraTargetY + 1.38,
      initialSpec.cameraDistance * 0.74,
    ],
    // Intentionally keep initial mount camera stable while switching models
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <StudioErrorBoundary onReset={() => setViewerKey((k) => k + 1)}>
      <div
        className={`relative h-full w-full overflow-hidden ${transparentBg ? 'checker-bg' : 'bg-[#0a0b10]'} ${className}`}
        data-testid="car-viewer-container"
      >
        {contextLost ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="font-display text-lg font-bold text-white">WebGL Context Lost</p>
            <p className="text-sm text-zinc-400">Your graphics driver reset the canvas session.</p>
            <button
              type="button"
              onClick={() => {
                setContextLost(false);
                setViewerKey((k) => k + 1);
              }}
              className="rounded-lg bg-[#e6192e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff2a3c]"
            >
              Restore 3D Scene
            </button>
          </div>
        ) : (
          <Canvas
            key={viewerKey}
            shadows
            dpr={[1, 2]}
            camera={{ position: initialCam, fov: 36, near: 0.1, far: 80 }}
            gl={{
              antialias: true,
              preserveDrawingBuffer: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              canvas.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <SceneController
              config={config}
              cameraPreset={cameraPreset}
              cameraRequestId={cameraRequestId}
              autoRotate={autoRotate}
              transparentBg={transparentBg}
              captureRef={activeRef}
              onUserInteract={onUserInteract}
              floorHidden={floorHidden}
              setFloorHidden={setFloorHidden}
            />
          </Canvas>
        )}
      </div>
    </StudioErrorBoundary>
  );
};
