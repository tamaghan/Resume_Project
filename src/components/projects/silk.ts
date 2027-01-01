// The laptop screensaver's folds of colour, slower and wider, in any three colours.
// Browsers allow only a few WebGL contexts, so one hidden canvas draws for every project.
export type Palette = readonly [string, string, string];

const VERTEX = `
  attribute vec2 p;
  void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAGMENT = `
  precision highp float;
  uniform vec2 uSize;
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uDeep;
  uniform vec3 uMain;
  uniform vec3 uGlow;

  void main() {
    vec2 uv = gl_FragCoord.xy / uSize.x;
    vec2 q = uv * vec2(1.25, 0.95) + vec2(uSeed * 1.7, uSeed * 0.9);
    for (float i = 1.0; i < 5.0; i++) {
      q.x += 0.5 / i * cos(i * 1.7 * q.y + uTime * 0.32 + i + uSeed);
      q.y += 0.5 / i * cos(i * 1.4 * q.x + uTime * 0.24);
    }
    float a = 0.5 + 0.5 * sin(q.x * 2.1 + uTime * 0.15);
    float b = 0.5 + 0.5 * sin(q.y * 2.4 - uTime * 0.12 + 1.0);
    float fold = 0.5 + 0.5 * sin((q.x + q.y) * 3.2);
    vec3 col = mix(mix(uDeep, uMain, smoothstep(0.05, 0.7, a)), uGlow, smoothstep(0.35, 1.0, b));
    col = mix(uDeep * 0.28, col, 0.12 + 0.88 * smoothstep(0.0, 0.62, fold));
    // Scaled by what is left up to white, so bright colours keep their shape.
    col += (1.0 - col) * (0.3 * uGlow + 0.06) * pow(fold, 10.0);
    // Breaks up the banding that wide, slow gradients show.
    float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(col + (noise - 0.5) * 0.035, 1.0);
  }
`;

interface Painter {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  uniform: (name: string) => WebGLUniformLocation | null;
}

let painter: Painter | null | undefined;

function createPainter(): Painter | null {
  const canvas = document.createElement("canvas");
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

  canvas.addEventListener("webglcontextlost", () => { painter = undefined; }, { once: true });
  const locations = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name) ?? null;
  };
  return { canvas, gl, uniform };
}

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

interface Size {
  width: number;
  height: number;
}

export function paintSilk(target: HTMLCanvasElement, size: Size, palette: Palette, seed: number, seconds: number, scale: number) {
  const width = Math.round(size.width * scale);
  const height = Math.round(size.height * scale);
  if (!width || !height) return;
  if (painter === undefined) painter = createPainter();
  const context = target.getContext("2d");
  if (!painter || !context) return;

  const { canvas, gl, uniform } = painter;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
  gl.uniform2f(uniform("uSize"), width, height);
  gl.uniform1f(uniform("uTime"), seconds);
  gl.uniform1f(uniform("uSeed"), seed);
  ["uDeep", "uMain", "uGlow"].forEach((name, i) => gl.uniform3fv(uniform(name), toRgb(palette[i])));
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  if (target.width !== width || target.height !== height) {
    target.width = width;
    target.height = height;
  }
  context.drawImage(canvas, 0, 0);
}
