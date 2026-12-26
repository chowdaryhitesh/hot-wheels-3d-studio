import type * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const MAX_IMPORT_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
export const GLB_MAGIC = 0x46546c67; // "glTF" little-endian

export function isValidGLBHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false;
  const view = new DataView(buffer);
  return view.getUint32(0, true) === GLB_MAGIC;
}

export function isAllowedModelResourceUri(uri: string): boolean {
  return uri.startsWith('blob:') || uri.startsWith('data:');
}

export function validateImportedModelBuffer(
  buffer: ArrayBuffer,
  fileNameHint?: string,
): string | null {
  if (buffer.byteLength === 0) {
    return 'The selected 3D model file is empty.';
  }
  if (buffer.byteLength > MAX_IMPORT_FILE_BYTES) {
    return '3D model exceeds the 25 MB file size limit.';
  }

  const isGlbExt = fileNameHint ? /\.glb$/i.test(fileNameHint) : false;
  const isGltfExt = fileNameHint ? /\.gltf$/i.test(fileNameHint) : false;

  if (isGlbExt) {
    return isValidGLBHeader(buffer)
      ? null
      : 'Invalid .glb file header. Expected binary glTF magic bytes.';
  }

  if (!isGltfExt && isValidGLBHeader(buffer)) {
    return null;
  }

  // Validate JSON structure for .gltf (or extension-less text glTF)
  try {
    const text = new TextDecoder().decode(buffer).replace(/^\uFEFF/, '');
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return 'Invalid .gltf file structure. Expected a JSON object.';
    }
    if (!('asset' in parsed)) {
      return 'Invalid .gltf file: missing required "asset" metadata.';
    }
    return null;
  } catch {
    return isGltfExt
      ? 'Could not parse .gltf file as valid JSON.'
      : 'Unsupported 3D model format. Please use a valid .glb or .gltf file.';
  }
}

export async function validateImportedModelFile(file: File): Promise<string | null> {
  if (!/\.(glb|gltf)$/i.test(file.name)) {
    return 'Please select a .glb or .gltf 3D model file.';
  }
  if (file.size === 0) {
    return 'The selected 3D model file is empty.';
  }
  if (file.size > MAX_IMPORT_FILE_BYTES) {
    return '3D model exceeds the 25 MB file size limit.';
  }
  if (/\.glb$/i.test(file.name)) {
    const header = await file.slice(0, 12).arrayBuffer();
    if (!isValidGLBHeader(header)) {
      return 'Invalid .glb file header. Expected binary glTF magic bytes.';
    }
    return null;
  }
  const buffer = await file.arrayBuffer();
  return validateImportedModelBuffer(buffer, file.name);
}

/**
 * Exports a Three.js Object3D hierarchy (the active customized car model)
 * to a binary .glb file compatible with Blender, Fusion 360, Cinema 4D, and 3D viewers.
 */
export async function exportObjectToGLB(
  object: THREE.Object3D,
  fileName: string,
): Promise<void> {
  const exporter = new GLTFExporter();
  const result = await new Promise<ArrayBuffer | Record<string, unknown>>((resolve, reject) => {
    exporter.parse(
      object,
      (res) => resolve(res),
      (err) => reject(err instanceof Error ? err : new Error(String(err))),
      { binary: true, onlyVisible: true },
    );
  });

  if (result instanceof ArrayBuffer) {
    triggerBlobDownload(
      new Blob([result], { type: 'model/gltf-binary' }),
      fileName.endsWith('.glb') ? fileName : `${fileName}.glb`,
    );
  } else {
    triggerBlobDownload(
      new Blob([JSON.stringify(result)], { type: 'model/gltf+json' }),
      fileName.endsWith('.gltf') ? fileName : `${fileName}.gltf`,
    );
  }
}

/**
 * Exports a Three.js Object3D hierarchy to Wavefront .obj format for CAD/slicer workflows.
 */
export function exportObjectToOBJ(object: THREE.Object3D, fileName: string): void {
  const exporter = new OBJExporter();
  const text = exporter.parse(object);
  triggerBlobDownload(
    new Blob([text], { type: 'text/plain;charset=utf-8' }),
    fileName.endsWith('.obj') ? fileName : `${fileName}.obj`,
  );
}
