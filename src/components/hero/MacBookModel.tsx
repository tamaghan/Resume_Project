"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { DOCK_AT, COVER_SECONDS, OPENING_SECONDS } from "./constants";
import { layoutScreen, PANEL, projectScreen } from "./screenProjection";
import { SCREENSAVER_GLSL, TINT_COUNT, TINT_GLSL, writeTints } from "./screensaver";

RectAreaLightUniformsLib.init();

const MODEL_URL = "/models/macbook/macbook.glb";

const MODEL_SCALE = 3.93;
const MODEL_OFFSET_Y = -0.48;
export const FLOOR_Y = MODEL_OFFSET_Y + 0.008;

// Lid pivot in model space, and its angle: PI/2 is shut, 0 is upright.
const HINGE_Y = 0.00877;
const HINGE_Z = -0.122;
const LID_SHUT = Math.PI / 2;
const LID_AJAR = Math.PI / 2 - 0.17;
const LID_OPEN = -0.2;

// Scroll phases: the lid opens, then the camera flies into the display until it fills the window.
const OPEN_END = 0.46;
const ZOOM_START = 0.3;
const ZOOM_END = 0.92;

const SCREENSAVER_SPEED = 0.8;

// The still pictures in hero.module.scss (.still) are drawn with this framing and the lid shut: if either
// changes, so must they.
// Framing is given as the height (and, on narrow screens, width) of scene the camera must show.
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(13));
const START = { height: 1.62, width: 1.68, eyeY: 0.13, targetY: -0.13 };

// Phones have room to spare below the laptop, so it sits lower there, by this share of the height.
// The title moves down by the same amount in hero.module.scss.
const PHONE_WIDTH = 599;
const PHONE_DROP = 0.12;

const lerp = THREE.MathUtils.lerp;
const phase = (p: number, s: number, e: number) => THREE.MathUtils.clamp((p - s) / (e - s), 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);
// Moves from its very first frame, so nothing seems to wait.
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Materials are matched by name: GLTFLoader rewrites node names but leaves these alone.
const DISPLAY_MATERIAL = "disp.001";
const GLASS_MATERIAL = "glass.001";

interface Finish { color: string; metalness: number; roughness: number }

const ALUMINIUM: Finish = { color: "#c4c6c9", metalness: 1, roughness: 0.36 };
const FINISHES: Record<string, Finish> = {
  "bod.001": ALUMINIUM,
  "metal.001": { color: "#8d9094", metalness: 1, roughness: 0.42 },
  "chrome.001": { color: "#e8e9ea", metalness: 1, roughness: 0.08 },
  "keys.001": { color: "#08090a", metalness: 0, roughness: 0.8 },
  "black.001": { color: "#08090a", metalness: 0, roughness: 0.6 },
  "mlack.001": { color: "#050506", metalness: 0, roughness: 0.85 },
  "rubba.001": { color: "#0a0a0b", metalness: 0, roughness: 0.8 },
  "bezel.001": { color: "#030304", metalness: 0, roughness: 0.12 },
};

// Mapped from the panel's local bounds because the mesh UVs are not laid out for an image.
const SCREEN_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = vec2((position.x + 0.173) / 0.346, (position.y - 0.021) / 0.221);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// uVeil is how much of the display the screensaver still covers. It blacks out where the page has
// emerged (the same shape as the CSS mask on .screen), so no edge of it peeks around the page.
const SCREEN_FRAG = `
  ${SCREENSAVER_GLSL}
  uniform float uVeil;
  varying vec2 vUv;
  void main() {
    float d = length(vec2((vUv.x - 0.5) / 1.4, vUv.y / max(uVeil * 3.0, 0.001)));
    float veil = 1.0 - smoothstep(0.85, 1.0, d);
    gl_FragColor = vec4(screensaver(vUv) * veil, 1.0);
  }
`;

const PLANE_VERT = `
  varying vec2 vPos;
  void main() {
    vPos = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Bloom around the gap, in the colours of the stretch of display nearest to it.
const HALO_FRAG = `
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

const FLOOR_FRAG = `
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

interface Props {
  scrollRef: RefObject<number>;
  screenRef: RefObject<HTMLDivElement | null>;
  // Class that masks the page to wherever the screensaver has cleared.
  veiledClass: string;
  // Off for reduced motion: the lid still opens, but the camera stays put.
  zoom: boolean;
  // The lid stays shut until then, unless the page is scrolled.
  mayOpen: boolean;
  onLidMoving: (moving: boolean) => void;
  onReady: () => void;
  onDocked: (docked: boolean) => void;
}

const startTarget = new THREE.Vector3(0, START.targetY, 0);
const startOffset = new THREE.Vector3();
const endTarget = new THREE.Vector3();
const target = new THREE.Vector3();
const direction = new THREE.Vector3();
const normal = new THREE.Vector3();

export function MacBookModel({ scrollRef, screenRef, veiledClass, zoom, mayOpen, onLidMoving, onReady, onDocked }: Props) {
  const { scene } = useGLTF(MODEL_URL);
  const reduceMotion = useReducedMotion();

  const smoothed = useRef(scrollRef.current);
  const ready = useRef(false);
  const docked = useRef(false);
  const introTime = useRef(0);
  const lid = useRef({ angle: 0, moving: true });
  const lidParts = useRef<THREE.Object3D[]>([]);
  const lidRig = useRef<THREE.Group>(null);
  const screenLights = useRef<(THREE.RectAreaLight | null)[]>([]);

  const { screenMat, haloMat, veilMat, floorMat, glare, veil, tints, time } = useMemo(() => {
    const glare = { value: 0 };
    const veil = { value: 1 };
    const tints = new Float32Array(TINT_COUNT * 3).fill(1);
    const time = { value: 0 };
    const uniforms = { uTints: { value: tints }, uGlare: glare };
    const overlay = (fragmentShader: string, strength = 1) =>
      new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uStrength: { value: strength } },
        vertexShader: PLANE_VERT,
        fragmentShader,
        transparent: true,
        depthWrite: false,
      });
    const screenMat = new THREE.ShaderMaterial({
      name: DISPLAY_MATERIAL,
      uniforms: { uTime: time, uVeil: veil },
      vertexShader: SCREEN_VERT,
      fragmentShader: SCREEN_FRAG,
      side: THREE.DoubleSide,
    });
    const veilMat = overlay(HALO_FRAG, 0.22);
    veilMat.depthTest = false;
    return { screenMat, haloMat: overlay(HALO_FRAG), veilMat, floorMat: overlay(FLOOR_FRAG), glare, veil, tints, time };
  }, []);

  useEffect(() => {
    const parts: THREE.Object3D[] = [];
    scene.traverse((obj) => {
      if (obj.name.startsWith("lid_high")) parts.push(obj);
      if (!(obj instanceof THREE.Mesh)) return;
      const mat = obj.material as THREE.MeshStandardMaterial;
      if (mat.name === DISPLAY_MATERIAL) {
        obj.material = screenMat;
      } else if (mat.name === GLASS_MATERIAL) {
        mat.opacity = 0.05;
        mat.depthWrite = false;
      } else if (FINISHES[mat.name]) {
        const { color, metalness, roughness } = FINISHES[mat.name];
        mat.color.set(color);
        mat.metalness = metalness;
        mat.roughness = roughness;
      }
    });
    lidParts.current = parts;
  }, [scene, screenMat]);

  useFrame(({ camera, clock, pointer, size }, elapsed) => {
    const delta = Math.min(elapsed, 0.1);
    smoothed.current = THREE.MathUtils.damp(smoothed.current, scrollRef.current, 9, delta);
    introTime.current += delta;
    if (!mayOpen) introTime.current = Math.min(introTime.current, COVER_SECONDS);
    const p = smoothed.current;
    const opened = ease(phase(p, 0, OPEN_END));

    // Scrolling before the intro is done hurries it along, so the two never fight over the lid.
    const intro = reduceMotion
      ? 1
      : Math.max(
          easeOut(phase(introTime.current, COVER_SECONDS, COVER_SECONDS + OPENING_SECONDS)),
          smooth(phase(p, 0, 0.12)),
        );
    const angle = lerp(LID_SHUT, lerp(LID_AJAR, LID_OPEN, opened), intro);
    const moving = Math.abs(angle - lid.current.angle) > 1e-4;
    // The first frames of the intro hold still, so nothing counts as settled before it is over.
    if (moving !== lid.current.moving && (moving || introTime.current > COVER_SECONDS + OPENING_SECONDS)) {
      lid.current.moving = moving;
      onLidMoving(moving);
    }
    lid.current.angle = angle;
    for (const part of [...lidParts.current, lidRig.current]) {
      part?.position.set(0, HINGE_Y, HINGE_Z);
      if (part) part.rotation.x = angle;
    }

    const breathe = reduceMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 1.3) * 0.05;
    // Every light the display casts fades with the screensaver, so none is left once it has gone.
    veil.value = zoom ? 1 - smooth(phase(opened, 0.2, 0.85)) : 1;
    glare.value = intro * breathe * veil.value;
    if (!reduceMotion) time.value += delta * SCREENSAVER_SPEED;
    writeTints(tints, time.value);
    screenLights.current.forEach((light, i) => {
      if (!light) return;
      const at = i * 3;
      light.color.setRGB(tints[at], tints[at + 1], tints[at + 2], THREE.SRGBColorSpace);
      light.intensity = 2.1 * intro * veil.value;
    });

    const rig = lidRig.current;
    const cam = camera as THREE.PerspectiveCamera;
    if (!rig) return;
    rig.updateWorldMatrix(true, false);

    const layout = layoutScreen(size.width, size.height);
    const flight = zoom ? smooth(phase(p, ZOOM_START, ZOOM_END)) : 0;

    const sway = reduceMotion ? 0 : 1 - flight;
    const startDistance = Math.max(START.height, START.width / cam.aspect) / (2 * TAN_HALF_FOV);
    startOffset.set(
      pointer.x * 0.12 * sway,
      START.eyeY - START.targetY + pointer.y * 0.04 * sway,
      startDistance,
    );
    const endDistance = (size.height * layout.unit * MODEL_SCALE) / (2 * TAN_HALF_FOV);

    // Ends square-on to the display. Distance shrinks geometrically so the zoom speed feels even.
    endTarget.set(0, PANEL.centerY, PANEL.z).applyMatrix4(rig.matrixWorld);
    normal.set(0, 0, 1).transformDirection(rig.matrixWorld);
    target.lerpVectors(startTarget, endTarget, flight);
    direction.copy(startOffset).normalize().lerp(normal, flight).normalize();
    const distance = startOffset.length() * Math.pow(endDistance / startOffset.length(), flight);
    cam.position.copy(target).addScaledVector(direction, distance);
    cam.lookAt(target);
    // Slides the picture rather than the laptop, so its perspective and the zoom's end stay the same.
    const drop = size.width <= PHONE_WIDTH ? PHONE_DROP * size.height * (1 - flight) : 0;
    cam.setViewOffset(size.width, size.height, 0, -drop, size.width, size.height);
    cam.updateMatrixWorld();

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    if (!zoom) return;

    const screen = screenRef.current;
    // Until the veil starts to clear, its mask hides all of the page.
    const shown = veil.value < 1;
    // Nothing to place while the page on the display can't be seen.
    if (screen && (shown || screen.style.opacity !== "0")) {
      const { bleedX, bleedY, unit } = layout;
      const radius = 0.016 * (size.width + 2 * bleedX) * (1 - flight);
      screen.style.transform = projectScreen(rig, cam, size.width, size.height, unit);
      screen.style.clipPath = `inset(${-bleedY}px ${-bleedX}px calc(100% - ${size.height + bleedY}px) round ${radius}px)`;
      screen.style.opacity = shown ? "1" : "0";
      screen.style.setProperty("--veil", String(veil.value));
      screen.classList.toggle(veiledClass, veil.value > 0);
      screen.style.setProperty("--notch", String(1 - phase(flight, 0.45, 0.8)));
      screen.style.setProperty("--bleed-x", `${bleedX}px`);
      screen.style.setProperty("--bleed-y", `${bleedY}px`);
    }

    const isDocked = p > DOCK_AT && scrollRef.current > DOCK_AT;
    if (isDocked !== docked.current) {
      docked.current = isDocked;
      onDocked(isDocked);
    }
  });

  return (
    <>
      <group scale={MODEL_SCALE} position={[0, MODEL_OFFSET_Y, 0]}>
        <primitive object={scene} />
        <group ref={lidRig}>
          {/* One light per colour band, wide enough to overlap so they blend across the deck. */}
          {Array.from({ length: TINT_COUNT }, (_, i) => (
            <rectAreaLight
              key={i}
              ref={(light) => {
                screenLights.current[i] = light;
              }}
              args={["#ffffff", 0, PANEL.width * 0.55 * MODEL_SCALE, PANEL.height * MODEL_SCALE]}
              position={[((i + 0.5) / TINT_COUNT - 0.5) * PANEL.width, PANEL.centerY, PANEL.z]}
              rotation={[0, Math.PI, 0]}
            />
          ))}
        </group>
      </group>

      {/* Most of the bloom sits behind the laptop so its edges and keys stay crisp;
          a faint veil in front softens the brightest part. */}
      <mesh position={[0, -0.51, -0.6]} material={haloMat} renderOrder={1}>
        <planeGeometry args={[3.7, 1.3]} />
      </mesh>
      <mesh position={[0, -0.34, 0.5]} material={veilMat} renderOrder={10}>
        <planeGeometry args={[2.7, 0.95]} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.002, 0.65]} rotation={[-Math.PI / 2, 0, 0]} material={floorMat} renderOrder={5}>
        <planeGeometry args={[3.4, 2]} />
      </mesh>
    </>
  );
}

useGLTF.preload(MODEL_URL);
