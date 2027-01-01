import { SCREENSAVER_GLSL, TINT_GLSL } from "./screensaver";

// Mapped from the panel's local bounds because the mesh UVs are not laid out for an image.
export const SCREEN_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = vec2((position.x + 0.173) / 0.346, (position.y - 0.021) / 0.221);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// uVeil is how much of the display the screensaver still covers. It blacks out where the page has
// emerged (the same shape as the CSS mask on .screen), so no edge of it peeks around the page.
export const SCREEN_FRAG = `
  ${SCREENSAVER_GLSL}
  uniform float uVeil;
  varying vec2 vUv;
  void main() {
    float d = length(vec2((vUv.x - 0.5) / 1.4, vUv.y / max(uVeil * 3.0, 0.001)));
    float veil = 1.0 - smoothstep(0.85, 1.0, d);
    gl_FragColor = vec4(screensaver(vUv) * veil, 1.0);
  }
`;

export const PLANE_VERT = `
  varying vec2 vPos;
  void main() {
    vPos = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Bloom around the gap, in the colours of the stretch of display nearest to it.
export const HALO_FRAG = `
  ${TINT_GLSL}
  uniform float uGlare;
  uniform float uStrength;
  varying vec2 vPos;
  void main() {
    vec3 tint = tintAt(vPos.x * 0.9 + 0.5);
    float across = 1.0 - smoothstep(0.30, 1.0, abs(vPos.x));
    float wide = exp(-vPos.y * vPos.y * 9.0) * across * across * 0.85;
    float core = exp(-vPos.y * vPos.y * 90.0) * (1.0 - smoothstep(0.32, 0.62, abs(vPos.x))) * 0.22;
    float edge = 1.0 - smoothstep(0.7, 1.0, abs(vPos.y));
    vec3 col = mix(tint, vec3(1.0), core * 0.8);
    gl_FragColor = vec4(col, (wide + core) * edge * uGlare * uStrength);
  }
`;

export const FLOOR_FRAG = `
  ${TINT_GLSL}
  uniform float uGlare;
  varying vec2 vPos;
  void main() {
    vec3 tint = tintAt(vPos.x * 0.9 + 0.5);
    // 0.42 is the laptop's front edge: light builds up beneath it, then falls away.
    float t = (1.0 - vPos.y) * 0.5;
    float away = max(t - 0.42, 0.0) / 0.58;
    float spread = 0.4 + away * 0.45;
    float across = exp(-pow(vPos.x / spread, 2.0) * 1.8) * (1.0 - smoothstep(0.7, 1.0, abs(vPos.x)));
    float fall = smoothstep(0.0, 0.42, t) * exp(-away * 3.6) * (1.0 - smoothstep(0.7, 1.0, away));
    gl_FragColor = vec4(tint, across * fall * 0.75 * uGlare);
  }
`;
