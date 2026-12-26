import * as THREE from 'three';
import type { CarSpec, Pt2 } from './carSpecs';

/**
 * Builds the extruded lower car body shell with true semicircular wheel-arch cutouts,
 * curved automotive bevels, and subtle plan-view nose/tail taper so the silhouette
 * reads like a real sculpted miniature die-cast body rather than a boxy extrusion.
 */
export function buildLowerBodyGeometry(spec: CarSpec): THREE.BufferGeometry {
  const {
    bodyProfile,
    bodyWidth,
    bevelThickness,
    bevelSize,
    frontAxleZ,
    rearAxleZ,
    frontWheelRadius,
    rearWheelRadius,
    archGap,
    lowerGroundClearance,
    noseTaper,
    tailTaper,
  } = spec;

  const frontR = frontWheelRadius + archGap;
  const rearR = rearWheelRadius + archGap;
  const frontCenterY = frontWheelRadius;
  const rearCenterY = rearWheelRadius;

  const shape = new THREE.Shape();
  const [first, ...rest] = bodyProfile;
  shape.moveTo(first.z, first.y);
  // Smooth spline contour across upper/front/rear body points for sleek automotive curves
  const curvePoints = rest.slice(0, -1).map((pt) => new THREE.Vector2(pt.z, pt.y));
  const lastPt = rest[rest.length - 1];
  shape.splineThru(curvePoints);
  shape.lineTo(lastPt.z, lastPt.y);

  // Carve front wheel arch moving rearward along bottom edge (+Z -> -Z)
  const frontArchStartZ = frontAxleZ + frontR;
  const frontArchEndZ = frontAxleZ - frontR;
  const rearArchStartZ = rearAxleZ + rearR;
  const rearArchEndZ = rearAxleZ - rearR;

  const addArchPoints = (centerZ: number, centerY: number, radius: number, segments = 16) => {
    // Sweep from angle 0 (front edge) -> PI (rear edge) going UP over the tire
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * Math.PI;
      const az = centerZ + Math.cos(angle) * radius;
      const ay = Math.max(lowerGroundClearance, centerY + Math.sin(angle) * radius);
      shape.lineTo(az, ay);
    }
  };

  shape.lineTo(frontArchStartZ, lowerGroundClearance);
  addArchPoints(frontAxleZ, frontCenterY, frontR);
  shape.lineTo(frontArchEndZ, lowerGroundClearance);
  shape.lineTo(rearArchStartZ, lowerGroundClearance);
  addArchPoints(rearAxleZ, rearCenterY, rearR);
  shape.lineTo(rearArchEndZ, lowerGroundClearance);
  shape.closePath();

  const extrudeDepth = Math.max(0.4, bodyWidth - bevelThickness * 2);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 6,
  });

  // Center extrusion around Z=0 then rotateY(-PI/2):
  // Shape X -> world +Z (front), Shape Y -> world +Y (up), Extrude Z -> world -X (symmetric width)
  geom.translate(0, 0, -extrudeDepth / 2);
  geom.rotateY(-Math.PI / 2);

  // Apply gentle plan-view taper past the axle lines so nose and tail curve gracefully
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    if (z > frontAxleZ + 0.15) {
      const t = Math.min(1, (z - (frontAxleZ + 0.15)) / Math.max(0.2, spec.lengthMaxZ - frontAxleZ));
      const smooth = t * t * (3 - 2 * t);
      x *= 1 - smooth * (1 - noseTaper);
    } else if (z < rearAxleZ - 0.15) {
      const t = Math.min(1, (rearAxleZ - 0.15 - z) / Math.max(0.2, rearAxleZ - spec.lengthMinZ));
      const smooth = t * t * (3 - 2 * t);
      x *= 1 - smooth * (1 - tailTaper);
    }

    // Subtle automotive shoulder crown tuck near very top & bottom edges
    const bodyMidY = 0.62;
    const crown = Math.max(0, y - bodyMidY);
    if (crown > 0.24) {
      x *= 1 - Math.min(0.08, (crown - 0.24) * 0.12);
    }

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the upper cabin greenhouse with real inward tumblehome taper so the
 * roofline sits sleekly narrower than the beltline.
 */
export function buildCabinGeometry(spec: CarSpec): THREE.BufferGeometry {
  const { cabin } = spec;
  const bevel = 0.045;
  const shape = new THREE.Shape();
  shape.moveTo(cabin.rearBaseZ, cabin.baseY);
  shape.lineTo(cabin.rearTopZ, cabin.topY);
  shape.lineTo(cabin.frontTopZ, cabin.topY);
  shape.lineTo(cabin.frontBaseZ, cabin.baseY);
  shape.closePath();

  const extrudeDepth = Math.max(0.3, cabin.width - bevel * 2);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: 0.03,
    bevelSegments: 2,
  });

  geom.translate(0, 0, -extrudeDepth / 2);
  geom.rotateY(-Math.PI / 2);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  const h = Math.max(0.1, cabin.topY - cabin.baseY);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, (y - cabin.baseY) / h));
    x *= 1 - t * cabin.tumblehome;

    // Gentle front/rear windshield wrap curve
    const zMid = (cabin.rearTopZ + cabin.frontTopZ) * 0.5;
    const zDist = Math.abs(z - zMid) / Math.max(0.4, (cabin.frontBaseZ - cabin.rearBaseZ) * 0.5);
    x *= 1 - Math.min(0.1, zDist * zDist * 0.075);

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a thin curved wheel-arch flare lip wrapping above each wheel well.
 */
export function buildFenderFlareGeometry(radius: number, thickness = 0.065, width = 0.14): THREE.BufferGeometry {
  const geom = new THREE.TorusGeometry(radius + thickness * 0.2, thickness, 10, 24, Math.PI * 1.06);
  // Scale depth along Z (which becomes X after rotation)
  geom.scale(1, 1, width / (thickness * 2));
  geom.rotateZ(-0.03 * Math.PI);
  geom.rotateY(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the inner recessed cabin glass band matching the exact tumblehome of the greenhouse.
 */
export function buildGlassPanelGeometry(
  spec: CarSpec,
  kind: 'windshield' | 'rear' | 'side',
): THREE.BufferGeometry {
  const { cabin } = spec;
  const h = Math.max(0.1, cabin.topY - cabin.baseY);

  const halfWidthAtY = (y: number, z: number) => {
    const t = Math.max(0, Math.min(1, (y - cabin.baseY) / h));
    let w = (cabin.width * 0.5) * (1 - t * cabin.tumblehome);
    const zMid = (cabin.rearTopZ + cabin.frontTopZ) * 0.5;
    const zDist = Math.abs(z - zMid) / Math.max(0.4, (cabin.frontBaseZ - cabin.rearBaseZ) * 0.5);
    w *= 1 - Math.min(0.1, zDist * zDist * 0.075);
    return w;
  };

  if (kind === 'windshield') {
    const y0 = cabin.baseY + h * 0.1;
    const y1 = cabin.topY - h * 0.05;
    const t0 = (y0 - cabin.baseY) / h;
    const t1 = (y1 - cabin.baseY) / h;
    // Offset outward past cabin bevelSize (0.03) + rounded bevel thickness so glass never clips behind body
    const outZ = 0.072;
    const z0 = cabin.frontBaseZ + (cabin.frontTopZ - cabin.frontBaseZ) * t0 + outZ;
    const z1 = cabin.frontBaseZ + (cabin.frontTopZ - cabin.frontBaseZ) * t1 + outZ * 0.92;
    const w0 = halfWidthAtY(y0, z0) * 0.84;
    const w1 = halfWidthAtY(y1, z1) * 0.82;
    return createQuadGeometry(
      [-w0, y0, z0],
      [w0, y0, z0],
      [w1, y1, z1],
      [-w1, y1, z1],
    );
  }

  if (kind === 'rear') {
    const y0 = cabin.baseY + h * 0.12;
    const y1 = cabin.topY - h * 0.05;
    const t0 = (y0 - cabin.baseY) / h;
    const t1 = (y1 - cabin.baseY) / h;
    const outZ = 0.072;
    const z0 = cabin.rearBaseZ + (cabin.rearTopZ - cabin.rearBaseZ) * t0 - outZ;
    const z1 = cabin.rearBaseZ + (cabin.rearTopZ - cabin.rearBaseZ) * t1 - outZ * 0.92;
    const w0 = halfWidthAtY(y0, z0) * 0.84;
    const w1 = halfWidthAtY(y1, z1) * 0.82;
    return createQuadGeometry(
      [w0, y0, z0],
      [-w0, y0, z0],
      [-w1, y1, z1],
      [w1, y1, z1],
    );
  }

  // Side glass strip (positive X face; mirror with scale.x = -1 or rotate for opposite side)
  const y0 = cabin.baseY + h * 0.14;
  const y1 = cabin.topY - h * 0.1;
  const t0 = (y0 - cabin.baseY) / h;
  const t1 = (y1 - cabin.baseY) / h;
  const zRear0 = cabin.rearBaseZ + (cabin.rearTopZ - cabin.rearBaseZ) * t0 + 0.08;
  const zFront0 = cabin.frontBaseZ + (cabin.frontTopZ - cabin.frontBaseZ) * t0 - 0.08;
  const zRear1 = cabin.rearBaseZ + (cabin.rearTopZ - cabin.rearBaseZ) * t1 + 0.09;
  const zFront1 = cabin.frontBaseZ + (cabin.frontTopZ - cabin.frontBaseZ) * t1 - 0.09;

  const xRear0 = halfWidthAtY(y0, zRear0) + 0.036;
  const xFront0 = halfWidthAtY(y0, zFront0) + 0.036;
  const xRear1 = halfWidthAtY(y1, zRear1) + 0.036;
  const xFront1 = halfWidthAtY(y1, zFront1) + 0.036;

  return createQuadGeometry(
    [xFront0, y0, zFront0],
    [xRear0, y0, zRear0],
    [xRear1, y1, zRear1],
    [xFront1, y1, zFront1],
  );
}

function createQuadGeometry(
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    ...p0, ...p1, ...p2,
    ...p0, ...p2, ...p3,
  ]);
  const uvs = new Float32Array([
    0, 0, 1, 0, 1, 1,
    0, 0, 1, 1, 0, 1,
  ]);
  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Helper to validate profile points contain finite numbers.
 */
export function isProfileValid(profile: Pt2[]): boolean {
  return (
    profile.length >= 4 &&
    profile.every((pt) => Number.isFinite(pt.z) && Number.isFinite(pt.y))
  );
}
