import * as THREE from 'three';

/**
 * Defines one longitudinal cross-section station along a car's Z axis.
 * All widths are HALF-widths (+X side); the loft engine mirrors symmetrically to -X.
 * Curves are smoothly interpolated via Catmull-Rom in BOTH Z and transverse profile.
 */
export interface BodyStation {
  /** Longitudinal position in world meters (+Z = front, -Z = rear) */
  z: number;
  /** Bottom underbody / rocker floor height */
  bottomY: number;
  /** Half-width where floor meets lower side rocker */
  bottomW: number;
  /** Lower-mid side bulge height (widest muscular lower haunch) */
  midY: number;
  /** Half-width at midY */
  midW: number;
  /** Shoulder / beltline corner height */
  shoulderY: number;
  /** Half-width at shoulderY */
  shoulderW: number;
  /** Centerline deck / hood / nose / trunk height */
  centerY: number;
  /** Optional subtle center crown ridge lift (power bulge / hood spine) */
  crownLift?: number;
}

export interface WheelCutoutSpec {
  centerZ: number;
  centerY: number;
  radius: number;
  carveDepth?: number;
}

function buildHalfProfilePoints(st: BodyStation): THREE.Vector2[] {
  const cw = st.shoulderW * 0.48;
  const deckY = st.centerY + (st.crownLift ?? 0);
  const midCrownY = THREE.MathUtils.lerp(st.shoulderY, st.centerY, 0.72);
  const rockerTuckY = THREE.MathUtils.lerp(st.bottomY, st.midY, 0.32);
  const rockerTuckW = THREE.MathUtils.lerp(st.bottomW, st.midW, 0.78);
  const upperHipY = THREE.MathUtils.lerp(st.midY, st.shoulderY, 0.65);
  const upperHipW = Math.max(st.midW, st.shoulderW) * 1.008;

  // Ordered from bottom centerline (0) -> rocker -> flank -> shoulder -> hood/deck -> top centerline (0)
  return [
    new THREE.Vector2(0, st.bottomY),
    new THREE.Vector2(st.bottomW * 0.75, st.bottomY),
    new THREE.Vector2(st.bottomW, st.bottomY + 0.02),
    new THREE.Vector2(rockerTuckW, rockerTuckY),
    new THREE.Vector2(st.midW, st.midY),
    new THREE.Vector2(upperHipW, upperHipY),
    new THREE.Vector2(st.shoulderW, st.shoulderY),
    new THREE.Vector2(st.shoulderW * 0.76, THREE.MathUtils.lerp(st.shoulderY, st.centerY, 0.42)),
    new THREE.Vector2(cw, midCrownY),
    new THREE.Vector2(0, deckY),
  ];
}

function sampleStationSpline(
  stations: BodyStation[],
  zSlices: number,
  ringPts: number,
): THREE.Vector3[][] {
  // Build raw grid of 10 key profile control points per input station
  const rawStations = stations.map((st) => ({
    z: st.z,
    pts: buildHalfProfilePoints(st),
  }));

  const ctrlCount = rawStations[0].pts.length;
  const ctrlCurves: THREE.CatmullRomCurve3[] = [];
  for (let c = 0; c < ctrlCount; c++) {
    const pts = rawStations.map(
      (s) => new THREE.Vector3(s.pts[c].x, s.pts[c].y, s.z),
    );
    ctrlCurves.push(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.42));
  }

  // Sample longitudinally along Z and build smooth full closed cross-section rings
  const rings: THREE.Vector3[][] = [];
  for (let i = 0; i <= zSlices; i++) {
    const u = i / zSlices;
    const halfPts = ctrlCurves.map((curve) => {
      const p = curve.getPoint(u);
      return new THREE.Vector3(Math.max(0, p.x), p.y, p.z);
    });

    // Smooth transverse curve on +X half from bottom centerline to top centerline
    const rightCurve = new THREE.CatmullRomCurve3(halfPts, false, 'catmullrom', 0.45);
    const halfSamples = rightCurve.getPoints(ringPts);

    // Build full ring: bottom -> +X flank -> top -> -X flank (closing loop)
    const fullRing: THREE.Vector3[] = [];
    for (let j = 0; j < halfSamples.length; j++) {
      const p = halfSamples[j];
      fullRing.push(new THREE.Vector3(j === 0 || j === halfSamples.length - 1 ? 0 : p.x, p.y, p.z));
    }
    for (let j = halfSamples.length - 2; j >= 1; j--) {
      const p = halfSamples[j];
      fullRing.push(new THREE.Vector3(-p.x, p.y, p.z));
    }
    rings.push(fullRing);
  }

  return rings;
}

/**
 * Generates a high-resolution compound-curved automotive lower body shell
 * with smooth organic wheel-arch indentations/carving, plan-view bumper curvature,
 * and closed front/rear end caps.
 */
export function buildLoftedBodyGeometry(
  stations: BodyStation[],
  arches: WheelCutoutSpec[],
  options?: { zSlices?: number; halfRingPts?: number },
): THREE.BufferGeometry {
  const zSlices = options?.zSlices ?? 44;
  const halfRingPts = options?.halfRingPts ?? 18;
  const rings = sampleStationSpline(stations, zSlices, halfRingPts);

  // Carve smooth feathered recessed wheel-well pockets around both axles
  for (const ring of rings) {
    for (const v of ring) {
      const absX = Math.abs(v.x);
      if (absX < 0.35) continue;

      for (const arch of arches) {
        const dz = v.z - arch.centerZ;
        const dy = v.y - arch.centerY;
        const dist = Math.hypot(dz, dy);
        if (dist < arch.radius * 1.05 && v.y <= arch.centerY + arch.radius * 0.99) {
          const depthFactor = THREE.MathUtils.smoothstep(
            arch.radius * 1.05 - dist,
            0,
            arch.radius * 0.25,
          );
          const targetX = arch.carveDepth ?? Math.max(0.42, absX - 0.34);
          v.x = Math.sign(v.x) * THREE.MathUtils.lerp(absX, Math.min(absX, targetX), depthFactor);
        } else if (dist < arch.radius * 1.26 && dy > -0.14) {
          const band = 1 - Math.abs(dist - arch.radius * 1.12) / (arch.radius * 0.14);
          if (band > 0) {
            v.x += Math.sign(v.x) * band * 0.032;
          }
        }
      }
    }
  }

  return stitchClosedLoft(rings);
}

/**
 * Generates a sleek compound-curved cabin greenhouse loft (rounded roof crown,
 * sculpted tumblehome flanks, curved wrap-around windshield and rear glass slopes).
 */
export function buildLoftedCabinGeometry(
  stations: BodyStation[],
  zSlices = 24,
  halfRingPts = 14,
): THREE.BufferGeometry {
  const rings = sampleStationSpline(stations, zSlices, halfRingPts);
  return stitchClosedLoft(rings);
}

/**
 * Stitches closed rings into an outward-facing indexed BufferGeometry with front/rear caps
 * and smooth cylindrical UV mapping.
 */
function stitchClosedLoft(rings: THREE.Vector3[][]): THREE.BufferGeometry {
  const numRings = rings.length;
  const ringLen = rings[0].length;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < numRings; i++) {
    const vCoord = i / (numRings - 1);
    const ring = rings[i];
    for (let j = 0; j < ringLen; j++) {
      const p = ring[j];
      positions.push(p.x, p.y, p.z);
      uvs.push(j / ringLen, vCoord);
    }
  }

  // Side surface quads
  for (let i = 0; i < numRings - 1; i++) {
    for (let j = 0; j < ringLen; j++) {
      const nextJ = (j + 1) % ringLen;
      const a = i * ringLen + j;
      const b = i * ringLen + nextJ;
      const c = (i + 1) * ringLen + nextJ;
      const d = (i + 1) * ringLen + j;

      // Ensure outward normals (rings move from -Z -> +Z, j moves bottom -> +X -> top -> -X)
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  // Rear end-cap fan (i = 0, facing -Z)
  const rearRing = rings[0];
  const rearCenter = new THREE.Vector3();
  for (const p of rearRing) rearCenter.add(p);
  rearCenter.divideScalar(ringLen);
  rearCenter.z -= 0.025; // subtle convex bumper crown
  const rearIdx = positions.length / 3;
  positions.push(rearCenter.x, rearCenter.y, rearCenter.z);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < ringLen; j++) {
    const nextJ = (j + 1) % ringLen;
    indices.push(rearIdx, nextJ, j);
  }

  // Front end-cap fan (i = numRings - 1, facing +Z)
  const frontRing = rings[numRings - 1];
  const frontCenter = new THREE.Vector3();
  for (const p of frontRing) frontCenter.add(p);
  frontCenter.divideScalar(ringLen);
  frontCenter.z += 0.032; // subtle convex bumper nose rounding
  const frontIdx = positions.length / 3;
  positions.push(frontCenter.x, frontCenter.y, frontCenter.z);
  uvs.push(0.5, 0.5);
  const frontBase = (numRings - 1) * ringLen;
  for (let j = 0; j < ringLen; j++) {
    const nextJ = (j + 1) % ringLen;
    indices.push(frontIdx, frontBase + j, frontBase + nextJ);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Samples the exact interpolated top centerline Y(z) and shoulder width of a BodyStation list,
 * allowing decals, hood vents, wipers, and roof accessories to hug compound curvature seamlessly.
 */
export function sampleCenterlineY(stations: BodyStation[], z: number): number {
  if (z <= stations[0].z) return stations[0].centerY + (stations[0].crownLift ?? 0);
  const last = stations[stations.length - 1];
  if (z >= last.z) return last.centerY + (last.crownLift ?? 0);

  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    const b = stations[i + 1];
    if (z >= a.z && z <= b.z) {
      const t = (z - a.z) / Math.max(0.0001, b.z - a.z);
      const ya = a.centerY + (a.crownLift ?? 0);
      const yb = b.centerY + (b.crownLift ?? 0);
      return THREE.MathUtils.lerp(ya, yb, t);
    }
  }
  return stations[0].centerY;
}

export function sampleMidHalfWidth(stations: BodyStation[], z: number): number {
  if (z <= stations[0].z) return stations[0].midW;
  const last = stations[stations.length - 1];
  if (z >= last.z) return last.midW;
  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    const b = stations[i + 1];
    if (z >= a.z && z <= b.z) {
      const t = (z - a.z) / Math.max(0.0001, b.z - a.z);
      return THREE.MathUtils.lerp(a.midW, b.midW, t);
    }
  }
  return stations[0].midW;
}

/**
 * Builds a smooth curved top decal ribbon hugging a longitudinal hood/roof/deck span
 * strictly following the lofted centerline curve + lateral crown arch.
 */
export function buildCurvedTopDecalGeometry(
  stations: BodyStation[],
  zStart: number,
  zEnd: number,
  width: number,
  yOffset = 0.014,
  zSegs = 16,
  xSegs = 8,
): THREE.BufferGeometry {
  const zMin = Math.min(zStart, zEnd);
  const zMax = Math.max(zStart, zEnd);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= zSegs; iz++) {
    const v = iz / zSegs;
    const z = THREE.MathUtils.lerp(zMin, zMax, v);
    const cy = sampleCenterlineY(stations, z);
    for (let ix = 0; ix <= xSegs; ix++) {
      const u = ix / xSegs;
      const x = (u - 0.5) * width;
      // Subtle parabolic transverse drop mimicking hood crown curvature
      const drop = (x / Math.max(0.1, width * 0.5)) ** 2 * 0.022;
      positions.push(x, cy + yOffset - drop, z);
      // Invert V so top of canvas aligns with rear/windshield, bottom with nose
      uvs.push(u, v);
    }
  }

  for (let iz = 0; iz < zSegs; iz++) {
    for (let ix = 0; ix < xSegs; ix++) {
      const a = iz * (xSegs + 1) + ix;
      const b = a + 1;
      const c = a + (xSegs + 1) + 1;
      const d = a + (xSegs + 1);
      indices.push(a, c, b);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a curved side door decal mesh hugging the compound waist bulge between axles.
 */
export function buildCurvedSideDecalGeometry(
  stations: BodyStation[],
  zRear: number,
  zFront: number,
  yBottom: number,
  yTop: number,
  side: 1 | -1,
  xOffset = 0.014,
  zSegs = 12,
  ySegs = 6,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= ySegs; iy++) {
    const v = iy / ySegs;
    const y = THREE.MathUtils.lerp(yBottom, yTop, v);
    // Subtle vertical convex curve mimicking real door skin curvature
    const bulge = Math.sin(v * Math.PI) * 0.028;

    for (let iz = 0; iz <= zSegs; iz++) {
      const u = iz / zSegs;
      // On +X side, u=0 maps to FRONT (+Z) and u=1 maps to REAR (-Z)
      const z =
        side === 1
          ? THREE.MathUtils.lerp(zFront, zRear, u)
          : THREE.MathUtils.lerp(zRear, zFront, u);
      const halfW = sampleMidHalfWidth(stations, z);
      const x = side * (halfW + xOffset + bulge);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < ySegs; iy++) {
    for (let iz = 0; iz < zSegs; iz++) {
      const a = iy * (zSegs + 1) + iz;
      const b = a + 1;
      const c = a + (zSegs + 1) + 1;
      const d = a + (zSegs + 1);
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates an airfoil-profiled carbon wing blade (curved upper/lower camber instead of a flat slab!).
 */
export function buildAirfoilWingGeometry(span: number, chord = 0.3, thickness = 0.048): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Leading edge (+X) to trailing edge (-X)
  shape.moveTo(chord * 0.5, 0.01);
  shape.bezierCurveTo(chord * 0.35, -thickness * 0.55, -chord * 0.15, -thickness * 0.25, -chord * 0.5, thickness * 0.45);
  shape.lineTo(-chord * 0.5, thickness * 0.58);
  shape.bezierCurveTo(-chord * 0.1, thickness * 0.48, chord * 0.3, thickness * 0.35, chord * 0.5, 0.01);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.01,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geom.translate(0, 0, -span / 2);
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

export function computeCamberWheelCenterY(
  radius: number,
  width: number,
  camberDeg: number,
): number {
  const absTheta = Math.abs((camberDeg * Math.PI) / 180);
  return radius * Math.cos(absTheta) + (width / 2) * Math.sin(absTheta);
}

/**
 * Builds wrap-around curved glass panels matching the lofted cabin greenhouse stations
 * with subtle outward curvature so glass sits flush inside painted pillars.
 */
export function buildCurvedWindshieldGeometry(
  cabinStations: BodyStation[],
  kind: 'front' | 'rear',
  outOffset = 0.018,
): THREE.BufferGeometry {
  const a = kind === 'front' ? cabinStations[cabinStations.length - 1] : cabinStations[0];
  const b = kind === 'front' ? cabinStations[cabinStations.length - 2] : cabinStations[1];
  const xSegs = 12;
  const ySegs = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const dirZ = kind === 'front' ? 1 : -1;

  for (let iy = 0; iy <= ySegs; iy++) {
    const v = THREE.MathUtils.lerp(0.16, 0.84, iy / ySegs);
    const zBase = THREE.MathUtils.lerp(a.z, b.z, v);
    const yBase = THREE.MathUtils.lerp(a.shoulderY + 0.015, b.centerY + (b.crownLift ?? 0) - 0.03, v);
    // Keep top corners strictly inside painted A/C pillars
    const halfW = THREE.MathUtils.lerp(a.shoulderW * 0.82, b.shoulderW * 0.78, v);

    for (let ix = 0; ix <= xSegs; ix++) {
      const u = ix / xSegs;
      const nx = (u - 0.5) * 2;
      const x = nx * halfW;
      const bowZ = (1 - nx * nx) * 0.052 * dirZ;
      const bowY = (1 - nx * nx) * 0.012;
      positions.push(x, yBase + bowY + outOffset * 0.35, zBase + bowZ + outOffset * dirZ);
      uvs.push(u, iy / ySegs);
    }
  }

  for (let iy = 0; iy < ySegs; iy++) {
    for (let ix = 0; ix < xSegs; ix++) {
      const i0 = iy * (xSegs + 1) + ix;
      const i1 = i0 + 1;
      const i2 = i0 + (xSegs + 1) + 1;
      const i3 = i0 + (xSegs + 1);
      if (kind === 'front') {
        indices.push(i0, i1, i2);
        indices.push(i0, i2, i3);
      } else {
        indices.push(i0, i2, i1);
        indices.push(i0, i3, i2);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function sampleShoulderHalfWidth(stations: BodyStation[], z: number): number {
  if (z <= stations[0].z) return stations[0].shoulderW;
  const last = stations[stations.length - 1];
  if (z >= last.z) return last.shoulderW;
  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    const b = stations[i + 1];
    if (z >= a.z && z <= b.z) {
      const t = (z - a.z) / Math.max(0.0001, b.z - a.z);
      return THREE.MathUtils.lerp(a.shoulderW, b.shoulderW, t);
    }
  }
  return stations[0].shoulderW;
}

/**
 * Builds curved wrap-around side greenhouse glass hugging cleanly OUTSIDE the cabin
 * tumblehome flank so side windows are always visible, glossy, and framed by crisp pillars.
 */
export function buildCurvedSideGlassGeometry(
  cabinStations: BodyStation[],
  side: 1 | -1,
  outOffset = 0.042,
): THREE.BufferGeometry {
  const zRearBase = cabinStations[0].z;
  const zFrontBase = cabinStations[cabinStations.length - 1].z;
  const zRearTop = cabinStations[1].z;
  const zFrontTop = cabinStations[cabinStations.length - 2].z;
  const baseY = cabinStations[0].bottomY + 0.08;
  const topY = Math.max(...cabinStations.map((s) => s.shoulderY)) - 0.04;

  const zSegs = 14;
  const ySegs = 5;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= ySegs; iy++) {
    const v = iy / ySegs;
    const zStart = THREE.MathUtils.lerp(zRearBase + 0.22, zRearTop + 0.1, v);
    const zEnd = THREE.MathUtils.lerp(zFrontBase - 0.2, zFrontTop - 0.08, v);
    const y = THREE.MathUtils.lerp(baseY, topY, v);

    for (let iz = 0; iz <= zSegs; iz++) {
      const u = iz / zSegs;
      const z = THREE.MathUtils.lerp(zStart, zEnd, u);
      const lowW = sampleMidHalfWidth(cabinStations, z);
      const shW = sampleShoulderHalfWidth(cabinStations, z);
      // Match loft's exact outward tumblehome curve plus proud glass clearance
      const wAtV = THREE.MathUtils.lerp(lowW, shW, v);
      const bowX = Math.sin(v * Math.PI) * 0.036;
      positions.push(side * (wAtV + outOffset + bowX), y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < ySegs; iy++) {
    for (let iz = 0; iz < zSegs; iz++) {
      const a = iy * (zSegs + 1) + iz;
      const b = a + 1;
      const c = a + (zSegs + 1) + 1;
      const d = a + (zSegs + 1);
      if (side === 1) {
        indices.push(a, c, b);
        indices.push(a, d, c);
      } else {
        indices.push(a, b, c);
        indices.push(a, c, d);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
