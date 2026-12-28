import * as THREE from "three";

// The display panel in the lid's own coordinates.
export const PANEL = { width: 0.346, height: 0.221, centerY: 0.1315, z: -0.0076 };
const PANEL_ASPECT = PANEL.width / PANEL.height;

export interface ScreenLayout {
  // Model units per CSS pixel.
  unit: number;
  // How far the panel extends past the viewport on each side, in CSS pixels.
  bleedX: number;
  bleedY: number;
}

// Sizes the panel so the viewport just fits inside it, whatever the window's shape.
export function layoutScreen(width: number, height: number): ScreenLayout {
  const panelWidth = Math.max(width, height * PANEL_ASPECT);
  return {
    unit: PANEL.width / panelWidth,
    bleedX: (panelWidth - width) / 2,
    bleedY: (panelWidth / PANEL_ASPECT - height) / 2,
  };
}

const pixelToLid = new THREE.Matrix4();
const clipToPixel = new THREE.Matrix4();
const m = new THREE.Matrix4();

// The CSS matrix that draws a viewport-sized element exactly where the 3D panel appears.
export function projectScreen(
  lid: THREE.Object3D,
  camera: THREE.Camera,
  width: number,
  height: number,
  unit: number,
): string {
  pixelToLid.set(
    unit, 0, 0, (-width / 2) * unit,
    0, -unit, 0, PANEL.centerY + (height / 2) * unit,
    0, 0, 0, PANEL.z,
    0, 0, 0, 1,
  );
  clipToPixel.set(
    width / 2, 0, 0, width / 2,
    0, -height / 2, 0, height / 2,
    0, 0, 1, 0,
    0, 0, 0, 1,
  );
  m.copy(clipToPixel)
    .multiply(camera.projectionMatrix)
    .multiply(camera.matrixWorldInverse)
    .multiply(lid.matrixWorld)
    .multiply(pixelToLid);

  const e = m.elements;
  const w = e[15];
  const n = (i: number) => (e[i] / w).toFixed(8);
  return `matrix3d(${n(0)},${n(1)},0,${n(3)},${n(4)},${n(5)},0,${n(7)},0,0,1,0,${n(12)},${n(13)},0,1)`;
}
