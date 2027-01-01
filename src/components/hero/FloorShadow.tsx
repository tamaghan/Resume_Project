"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";

const SIZE = 4;
// How high above the floor things still cast a shadow.
const REACH = 0.6;
// A second, finer pass smooths out the steps the first leaves.
const BLURS = [1.6, 0.64];
const OPACITY = 0.7;

// Black, and stronger the closer something is to the floor.
function shadowMaterial() {
  const material = new THREE.MeshDepthMaterial({ depthTest: false, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "vec4( vec3( 1.0 - fragCoordZ ), opacity );",
      "vec4( vec3( 0.0 ), 1.0 - fragCoordZ );",
    );
  };
  return material;
}

function createDarkroom(resolution: number) {
  const target = () => new THREE.WebGLRenderTarget(resolution, resolution, { generateMipmaps: false });
  const blurMaterial = (shader: typeof HorizontalBlurShader | typeof VerticalBlurShader) => {
    const material = new THREE.ShaderMaterial(shader);
    material.depthTest = false;
    return material;
  };
  const plane = new THREE.PlaneGeometry(SIZE, SIZE).rotateX(Math.PI / 2);
  return {
    shadow: target(),
    spare: target(),
    plane,
    sheet: new THREE.Mesh(plane),
    caster: shadowMaterial(),
    across: blurMaterial(HorizontalBlurShader),
    down: blurMaterial(VerticalBlurShader),
  };
}

interface FloorShadowProps {
  y: number;
  resolution: number;
  // It draws the whole scene again from below each time, so it only follows while something moves.
  following: boolean;
}

export function FloorShadow({ y, resolution, following }: FloorShadowProps) {
  const renderer = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const group = useRef<THREE.Group>(null);
  const camera = useRef<THREE.OrthographicCamera>(null);
  const drawn = useRef(false);
  const darkroom = useMemo(() => createDarkroom(resolution), [resolution]);

  useEffect(() => () => {
    const { shadow, spare, plane, caster, across, down } = darkroom;
    [shadow, spare, plane, caster, across, down].forEach((resource) => resource.dispose());
  }, [darkroom]);

  useFrame(() => {
    const eye = camera.current;
    if (!eye || !group.current || (drawn.current && !following)) return;
    drawn.current = true;
    const { shadow, spare, sheet, caster, across, down } = darkroom;
    const { background, overrideMaterial } = scene;

    group.current.visible = false;
    scene.background = null;
    scene.overrideMaterial = caster;
    renderer.setRenderTarget(shadow);
    renderer.render(scene, eye);

    for (const blur of BLURS) {
      sheet.material = across;
      across.uniforms.tDiffuse.value = shadow.texture;
      across.uniforms.h.value = blur / 256;
      renderer.setRenderTarget(spare);
      renderer.render(sheet, eye);

      sheet.material = down;
      down.uniforms.tDiffuse.value = spare.texture;
      down.uniforms.v.value = blur / 256;
      renderer.setRenderTarget(shadow);
      renderer.render(sheet, eye);
    }

    renderer.setRenderTarget(null);
    group.current.visible = true;
    scene.overrideMaterial = overrideMaterial;
    scene.background = background;
  });

  return (
    <group ref={group} position={[0, y, 0]} rotation-x={Math.PI / 2}>
      <mesh geometry={darkroom.plane} scale={[1, -1, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial transparent map={darkroom.shadow.texture} opacity={OPACITY} depthWrite={false} />
      </mesh>
      <orthographicCamera ref={camera} args={[-SIZE / 2, SIZE / 2, SIZE / 2, -SIZE / 2, 0, REACH]} />
    </group>
  );
}
