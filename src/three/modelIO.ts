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
