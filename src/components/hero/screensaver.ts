// The abstract video on the laptop's display: folds of colour that keep sliding over each other.
// It exists twice, in GLSL for the display and in TypeScript to work out what colour of light the
// display throws around it: keep the two in step.
type Rgb = [number, number, number];

const INK: Rgb = [0.1, 0.04, 0.42];
const BLUE: Rgb = [0.08, 0.32, 1.0];
const CYAN: Rgb = [0.0, 0.88, 0.95];
const MAGENTA: Rgb = [1.0, 0.1, 0.55];
const ORANGE: Rgb = [1.0, 0.48, 0.05];

const vec3 = (c: Rgb) => `vec3(${c.map((v) => v.toFixed(3)).join(", ")})`;

export const SCREENSAVER_GLSL = `
  uniform float uTime;
  vec3 screensaver(vec2 uv) {
    vec2 q = vec2(uv.x * 2.6, uv.y * 1.7);
    for (float i = 1.0; i < 5.0; i++) {
      q.x += 0.55 / i * cos(i * 1.9 * q.y + uTime * 0.6 + i);
      q.y += 0.55 / i * cos(i * 1.5 * q.x + uTime * 0.45);
    }
    float a = 0.5 + 0.5 * sin(q.x * 1.7 + uTime * 0.3);
    float b = 0.5 + 0.5 * sin(q.y * 2.1 - uTime * 0.25 + 1.0);
    float fold = 0.5 + 0.5 * sin((q.x + q.y) * 2.4);
    vec3 col = mix(mix(${vec3(BLUE)}, ${vec3(MAGENTA)}, a), mix(${vec3(CYAN)}, ${vec3(ORANGE)}, a), b);
    col = mix(${vec3(INK)}, col, 0.3 + 0.7 * smoothstep(0.0, 0.55, fold));
    return col + 0.28 * pow(fold, 8.0);
  }
`;

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const mix = (x: Rgb, y: Rgb, t: number): Rgb => [
  x[0] + (y[0] - x[0]) * t,
  x[1] + (y[1] - x[1]) * t,
  x[2] + (y[2] - x[2]) * t,
];

function screensaver(x: number, y: number, time: number): Rgb {
  let qx = x * 2.6;
  let qy = y * 1.7;
  for (let i = 1; i < 5; i++) {
    qx += (0.55 / i) * Math.cos(i * 1.9 * qy + time * 0.6 + i);
    qy += (0.55 / i) * Math.cos(i * 1.5 * qx + time * 0.45);
  }
  const a = 0.5 + 0.5 * Math.sin(qx * 1.7 + time * 0.3);
  const b = 0.5 + 0.5 * Math.sin(qy * 2.1 - time * 0.25 + 1);
  const fold = 0.5 + 0.5 * Math.sin((qx + qy) * 2.4);
  const t = clamp01(fold / 0.55);
  return mix(INK, mix(mix(BLUE, MAGENTA, a), mix(CYAN, ORANGE, a), b), 0.3 + 0.7 * t * t * (3 - 2 * t));
}

export const TINT_COUNT = 5;
const SAMPLES_X = 4;
const SAMPLES_Y = 5;

// Averages the picture into a few vertical bands, as light blurs with distance. Averaging also
// greys colours out, so each band gets its saturation back. Written flat, as r, g, b per band.
export function writeTints(tints: Float32Array, time: number) {
  for (let band = 0; band < TINT_COUNT; band++) {
    let r = 0;
    let g = 0;
    let b = 0;
    for (let ix = 0; ix < SAMPLES_X; ix++) {
      for (let iy = 0; iy < SAMPLES_Y; iy++) {
        const x = (band + (ix + 0.5) / SAMPLES_X) / TINT_COUNT;
        const c = screensaver(x, (iy + 0.5) / SAMPLES_Y, time);
        r += c[0];
        g += c[1];
        b += c[2];
      }
    }
    const max = Math.max(r, g, b);
    const floor = Math.min(r, g, b) * 0.75;
    tints[band * 3] = (r - floor) / (max - floor);
    tints[band * 3 + 1] = (g - floor) / (max - floor);
    tints[band * 3 + 2] = (b - floor) / (max - floor);
  }
}

// Reads the bands back as one smooth sweep. x runs from 0 to 1 across the display.
export const TINT_GLSL = `
  uniform vec3 uTints[${TINT_COUNT}];
  vec3 tintAt(float x) {
    vec3 sum = vec3(0.0);
    float total = 0.0;
    for (int i = 0; i < ${TINT_COUNT}; i++) {
      float d = (x - (float(i) + 0.5) / ${TINT_COUNT}.0) * 5.5;
      float w = exp(-d * d) + 0.0001;
      sum += uTints[i] * w;
      total += w;
    }
    return sum / total;
  }
`;
