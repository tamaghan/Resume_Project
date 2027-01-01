import * as THREE from "three";
import { PACKED, RANGES } from "./areaLightTable";

const SIZE = 64;
const CHANNELS = 4;

function unpack(table: number): THREE.DataTexture {
  const bytes = Uint8Array.from(atob(PACKED), (char) => char.charCodeAt(0));
  const texels = SIZE * SIZE;
  const data = new Uint16Array(texels * CHANNELS);
  for (let channel = 0; channel < CHANNELS; channel++) {
    const at = table * CHANNELS + channel;
    const [low, high] = RANGES[at];
    for (let i = 0; i < texels; i++) {
      data[i * CHANNELS + channel] = THREE.DataUtils.toHalfFloat(low + (bytes[at * texels + i] / 255) * (high - low));
    }
  }
  const texture = new THREE.DataTexture(
    data, SIZE, SIZE, THREE.RGBAFormat, THREE.HalfFloatType, THREE.UVMapping,
    THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping, THREE.LinearFilter, THREE.NearestFilter, 1,
  );
  texture.needsUpdate = true;
  return texture;
}

// Stands in for three's RectAreaLightUniformsLib, whose table spelled out in text weighs more than the
// laptop's own code. In bytes it is a sixth of that, and the light looks the same.
export function prepareAreaLights() {
  const [first, second] = [unpack(0), unpack(1)];
  Object.assign(THREE.UniformsLib, { LTC_FLOAT_1: first, LTC_FLOAT_2: second, LTC_HALF_1: first, LTC_HALF_2: second });
}
