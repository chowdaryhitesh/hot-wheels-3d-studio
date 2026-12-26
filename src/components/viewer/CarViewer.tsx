import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CarModel } from '../../three/CarModel';
import { CAR_BLUEPRINTS } from '../../three/carBlueprints';
import { ImportedCarModel } from '../../three/ImportedCarModel';
import { exportObjectToGLB, exportObjectToOBJ } from '../../three/modelIO';
import type {
  CameraPreset,
  CarConfig,
  ImportedModelState,
  StudioInspectionState,
  ViewerCaptureHandle,
} from '../../types/car';
import { DEFAULT_SCULPT } from '../../types/car';
import { composeContactSheet } from '../../utils/imageExport';
import { StudioDimensionsOverlay } from './StudioDimensionsOverlay';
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

export const StudioStageFloor: React.FC<{ visible: boolean; shadowKey?: string }> = ({
  visible,
  shadowKey = 'default',
}) => {
  if (!visible) return null;
  return (
    <group name="studio-stage-floor">
      {/* Glossy dark showroom turntable with real subtle reflections */}
      <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.22, 72]} />
        <MeshReflectorMaterial
          mirror={0.42}
          blur={[260, 80]}
          resolution={512}
          mixBlur={0.92}
          mixStrength={0.75}
          roughness={0.58}
          depthScale={0.18}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.2}
          color="#13161e"
          metalness={0.68}
        />
      </mesh>
      {/* Turntable brushed plinth bevel */}
      <mesh position={[0, -0.032, 0]} receiveShadow>
        <cylinderGeometry args={[3.35, 3.52, 0.055, 72]} />
        <meshStandardMaterial color="#0e1016" metalness={0.72} roughness={0.28} />
      </mesh>
      {/* Brushed outer rim ring */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.22, 3.35, 72]} />
        <meshStandardMaterial color="#343b4b" metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Racing red accent LED halo */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.16, 3.205, 72]} />
        <meshStandardMaterial
          color="#ff2436"
          emissive="#e6192e"
          emissiveIntensity={1.15}
          toneMapped={false}
          roughness={0.2}
        />
      </mesh>
      {/* Seamless dark cyclorama studio floor */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[38, 64]} />
        <meshStandardMaterial color="#08090d" metalness={0.2} roughness={0.85} />
      </mesh>
      <ContactShadows
        key={shadowKey}
        frames={1}
        position={[0, 0.006, 0]}
        opacity={0.74}
        scale={9.2}
        blur={1.9}
        far={3.4}
        resolution={512}
        color="#000000"
      />
    </group>
  );
};

export const StudioLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.28} color="#e8edf5" />
    <hemisphereLight args={['#dce8ff', '#161316', 0.36]} />
    <directionalLight
      position={[7, 10, 6]}
      intensity={2.45}
      color="#fffaf3"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-4.6}
      shadow-camera-right={4.6}
      shadow-camera-top={4.6}
      shadow-camera-bottom={-4.6}
      shadow-camera-near={1}
      shadow-camera-far={24}
      shadow-bias={-0.0003}
      shadow-normalBias={0.025}
    />
    <directionalLight position={[-6.5, 4.8, -5.5]} intensity={1.35} color="#bcd4ff" />
    <pointLight position={[0, 2.0, -5.4]} intensity={16} distance={13} color="#ff2436" />
    <pointLight position={[4.8, 1.5, 4.2]} intensity={8} distance={11} color="#ffffff" />

    {/* Automotive Photography Light-Tunnel Softbox Rig */}
    <Environment resolution={256} frames={1} environmentIntensity={1.2}>
      {/* Twin long overhead LED light-tunnel strips */}
      <Lightformer
        form="rect"
        intensity={4.2}
        color="#ffffff"
        position={[0, 6.8, 1.2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[12, 1.35, 1]}
      />
      <Lightformer
        form="rect"
        intensity={3.6}
        color="#f5f8ff"
        position={[0, 6.8, -2.0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[12, 0.9, 1]}
      />
      {/* Long side-horizon light ribbons carving door/fender highlight lines */}
      <Lightformer
        form="rect"
        intensity={3.0}
        color="#fff4e6"
        position={[8, 2.2, 0.5]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[14, 0.9, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2.8}
        color="#cde0ff"
        position={[-8, 2.1, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[14, 0.95, 1]}
      />
      {/* Angled front specular kicker */}
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#ffffff"
        position={[3.5, 2.6, 8]}
        rotation={[0, -Math.PI * 0.85, 0]}
        scale={[6, 1.0, 1]}
      />
      {/* Dramatic rear crimson horizon strip */}
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#ff3b4d"
        position={[0, 1.4, -8.5]}
        rotation={[0, 0, 0]}
        scale={[9, 0.65, 1]}
      />
      {/* Subtle ring overhead studio fill */}
      <Lightformer
        form="ring"
        intensity={0.9}
        color="#6a758c"
        position={[0, 4.5, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={10}
      />
    </Environment>
  </>
);

interface SceneControllerProps {
  config: CarConfig;
  inspection: StudioInspectionState;
  importedModel: ImportedModelState | null;
  onImportError?: (msg: string) => void;
  cameraPreset: CameraPreset;
  cameraRequestId: number;
  autoRotate: boolean;
  transparentBg: boolean;
  captureRef: React.RefObject<ViewerCaptureHandle | null>;
  onUserInteract?: () => void;
}

const SceneController: React.FC<SceneControllerProps> = ({
  config,
  inspection,
  importedModel,
  onImportError,
  cameraPreset,
  cameraRequestId,
  autoRotate,
  transparentBg,
  captureRef,
  onUserInteract,
}) => {
  const { gl, scene, camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const exportGroupRef = useRef<THREE.Group | null>(null);
  const spec = CAR_BLUEPRINTS[config.model];
  const sculpt = useMemo(() => ({ ...DEFAULT_SCULPT, ...(config.sculpt ?? {}) }), [config.sculpt]);

  const carLengthM = (spec.lengthMaxZ * sculpt.hoodLengthScale - spec.lengthMinZ) * sculpt.wheelbaseScale;
  const carWidthM =
    Math.max(...spec.bodyStations.map((s) => s.midW)) * 2 * sculpt.bodyWidthScale * sculpt.haunchFlareScale;
  const cabinBaseY = spec.cabinStations[0].bottomY;
  const roofPeakY = Math.max(...spec.cabinStations.map((s) => s.centerY));
  const carHeightM = Math.max(
    0.8,
    cabinBaseY + (roofPeakY - cabinBaseY) * sculpt.roofHeightScale + sculpt.rideHeightOffset,
  );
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
    if (transparentBg) {
      scene.background = null;
      scene.fog = null;
      gl.setClearColor(0x000000, 0);
    } else {
      scene.background = new THREE.Color('#0a0b10');
      scene.fog = new THREE.Fog('#0a0b10', 10, 26);
      gl.setClearColor(0x0a0b10, 1);
    }
  }, [transparentBg, scene, gl]);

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
      }
    },
    [camera, gl, scene, spec.cameraTargetY, transparentBg],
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
      exportGLB: async (fileName: string) => {
        if (!exportGroupRef.current) {
          throw new Error('3D model is not ready for export.');
        }
        await exportObjectToGLB(exportGroupRef.current, fileName);
      },
      exportOBJ: async (fileName: string) => {
        if (!exportGroupRef.current) {
          throw new Error('3D model is not ready for export.');
        }
        exportObjectToOBJ(exportGroupRef.current, fileName);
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

  const shadowKey = useMemo(
    () =>
      [
        config.model,
        config.spoiler,
        config.frontBumper,
        config.sideSkirts,
        sculpt.bodyWidthScale,
        sculpt.wheelbaseScale,
        sculpt.hoodLengthScale,
        sculpt.haunchFlareScale,
        sculpt.rideHeightOffset,
        sculpt.trackOffset,
        sculpt.wheelScale,
        sculpt.wheelCamberDeg,
        inspection.exploded,
        importedModel?.url ?? '',
      ].join('|'),
    [
      config.model,
      config.spoiler,
      config.frontBumper,
      config.sideSkirts,
      sculpt.bodyWidthScale,
      sculpt.wheelbaseScale,
      sculpt.hoodLengthScale,
      sculpt.haunchFlareScale,
      sculpt.rideHeightOffset,
      sculpt.trackOffset,
      sculpt.wheelScale,
      sculpt.wheelCamberDeg,
      inspection.exploded,
      importedModel?.url,
    ],
  );

  return (
    <group ref={stageObjRef}>
      <StudioLighting />
      <group ref={exportGroupRef} name="exportable-car-root">
        {importedModel ? (
          <ImportedCarModel
            url={importedModel.url}
            config={config}
            inspection={inspection}
            onError={onImportError}
          />
        ) : (
          <CarModel config={config} inspection={inspection} />
        )}
      </group>
      <StudioDimensionsOverlay
        visible={inspection.showGridDimensions && !transparentBg}
        lengthM={carLengthM}
        widthM={carWidthM}
        heightM={carHeightM}
      />
      <StudioStageFloor visible={!transparentBg} shadowKey={shadowKey} />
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
  inspection?: StudioInspectionState;
  importedModel?: ImportedModelState | null;
  onImportError?: (msg: string) => void;
  cameraPreset: CameraPreset;
  cameraRequestId: number;
  autoRotate: boolean;
  transparentBg?: boolean;
  captureRef?: React.RefObject<ViewerCaptureHandle | null>;
  onUserInteract?: () => void;
  className?: string;
}

const DEFAULT_INSPECTION: StudioInspectionState = {
  wireframe: false,
  xray: false,
  exploded: 0,
  showGridDimensions: false,
};

export const CarViewer: React.FC<CarViewerProps> = ({
  config,
  inspection = DEFAULT_INSPECTION,
  importedModel = null,
  onImportError,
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
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [viewerKey, setViewerKey] = useState(0);

  useEffect(() => {
    if (!canvasEl) return;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, [canvasEl]);

  const initialSpec = useMemo(() => CAR_BLUEPRINTS[config.model], [config.model]);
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
            setCanvasEl(gl.domElement);
          }}
        >
          <SceneController
            config={config}
            inspection={inspection}
            importedModel={importedModel}
            onImportError={onImportError}
            cameraPreset={cameraPreset}
            cameraRequestId={cameraRequestId}
            autoRotate={autoRotate}
            transparentBg={transparentBg}
            captureRef={activeRef}
            onUserInteract={onUserInteract}
          />
        </Canvas>
        {contextLost && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#0a0b10]/95 p-6 text-center backdrop-blur-sm">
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
        )}
      </div>
    </StudioErrorBoundary>
  );
};
