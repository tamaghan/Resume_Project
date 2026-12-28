import type { Rgb } from "./tones";

// Large, soft currents that rise, sink and melt into each other like wax in a lamp. Everything is a
// function of the clock and the window, so the copy on the laptop's display and the one behind the
// page always show the same frame.
interface Current {
  x: number;
  size: number;
  period: number;
  phase: number;
}

const BLOBS: Current[] = [
  { x: 0.05, size: 0.255, period: 114, phase: 0.6 },
  { x: 0.24, size: 0.135, period: 81, phase: 3.6 },
  { x: 0.42, size: 0.18, period: 102, phase: 5.4 },
  { x: 0.7, size: 0.15, period: 93, phase: 1.4 },
  { x: 0.95, size: 0.27, period: 108, phase: 4.2 },
  { x: 0.15, size: 0.105, period: 69, phase: 2.7 },
  { x: 0.84, size: 0.12, period: 75, phase: 0.2 },
  { x: 0.57, size: 0.12, period: 87, phase: 2.2 },
  { x: 0.34, size: 0.09, period: 63, phase: 0.9 },
];

const VERTEX = `
  attribute vec2 p;
  void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAGMENT = `
  precision highp float;
  uniform vec2 uBox;
  uniform vec2 uBleed;
  uniform float uScale;
  uniform float uDark;
  uniform float uTime;
  uniform float uUnit;
  uniform vec2 uWindow;
  uniform vec3 uBlobs[${BLOBS.length}];
  uniform vec3 uTones[${BLOBS.length}];

  void main() {
    vec2 at = vec2(gl_FragCoord.x, uBox.y - gl_FragCoord.y) * uScale - uBleed;
    // Bends the space the currents sit in, so they flow in folds and never look like circles.
    vec2 q = at / uUnit;
    q += 0.05 * vec2(sin(q.y * 5.0 + uTime * 0.055), cos(q.x * 4.4 - uTime * 0.045));

    float field = 0.0;
    float weight = 0.0;
    vec3 color = vec3(0.0);
    for (int i = 0; i < ${BLOBS.length}; i++) {
      vec2 d = (q - uBlobs[i].xy / uUnit) / (uBlobs[i].z / uUnit);
      float reach = dot(d, d);
      field += exp(-reach);
      // Colour spreads further than the wax, so it has blended by the time two blobs touch.
      float w = exp(-reach * mix(0.4, 0.75, uDark));
      weight += w;
      color += uTones[i] * w;
    }
    color /= max(weight, 1e-6);

    // Wax resting at the bottom and the top, which the blobs pull away from and sink back into.
    float swell = 0.022 * sin(q.x * 4.0 + uTime * 0.06) + 0.014 * sin(q.x * 9.0 - uTime * 0.07);
    float floorWax = max(0.0, (uWindow.y - at.y) / uUnit) / (0.12 + swell);
    float roofWax = max(0.0, at.y / uUnit) / (0.085 - swell);
    field += exp(-floorWax * floorWax) + exp(-roofWax * roofWax);

    // The width of this step is the blur on the edges.
    float wax = smoothstep(0.25, 1.17, field);
    float body = mix(0.86, 1.0, smoothstep(0.7, 1.2, field));
    // Calmer in the middle of the window, where the text is, and all over on a narrow one.
    float side = abs(at.x / uWindow.x - 0.5) * 2.0;
    float calm = mix(mix(0.76, 0.86, uDark), 1.0, smoothstep(0.6, 1.0, side) * smoothstep(600.0, 1100.0, uWindow.x));
    float alpha = mix(0.68, 0.95, uDark) * body * wax * calm;
    // Breaks up the banding that wide, faint gradients show.
    float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(color * alpha + noise / 255.0, alpha);
  }
`;

export interface LavaFrame {
  width: number;
  height: number;
  bleedX: number;
  bleedY: number;
  windowWidth: number;
  windowHeight: number;
  seconds: number;
  dark: number;
  tones: Rgb[];
}

// The edges are soft enough that drawing at a fraction of the resolution looks the same. scale is how
// many CSS pixels share one drawn pixel.
export function createLava(canvas: HTMLCanvasElement, scale: number): ((frame: LavaFrame) => void) | null {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const box = at("uBox");
  const bleed = at("uBleed");
  const time = at("uTime");
  const unitSize = at("uUnit");
  const across = at("uWindow");
  const darkness = at("uDark");
  const blobs = at("uBlobs");
  const colors = at("uTones");
  gl.uniform1f(at("uScale"), scale);
  const placed = new Float32Array(BLOBS.length * 3);

  return ({ width, height, bleedX, bleedY, windowWidth, windowHeight, seconds, dark, tones }) => {
    const w = Math.ceil(width / scale);
    const h = Math.ceil(height / scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    const unit = (windowWidth + windowHeight) / 2;
    BLOBS.forEach(({ x, size, period, phase }, i) => {
      const turn = (seconds / period) * Math.PI * 2 + phase;
      placed[i * 3] = windowWidth * (x + 0.045 * Math.sin(turn * 0.73 + phase * 2));
      placed[i * 3 + 1] = windowHeight * (0.5 + 0.6 * Math.sin(turn));
      placed[i * 3 + 2] = unit * size * (1 + 0.12 * Math.sin(turn * 1.9 + phase));
    });
    gl.uniform2f(box, w, h);
    gl.uniform2f(bleed, bleedX, bleedY);
    gl.uniform1f(time, seconds);
    gl.uniform1f(unitSize, unit);
    gl.uniform2f(across, windowWidth, windowHeight);
    gl.uniform1f(darkness, dark);
    gl.uniform3fv(blobs, placed);
    gl.uniform3fv(colors, BLOBS.flatMap((_, i) => tones[i % tones.length]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
