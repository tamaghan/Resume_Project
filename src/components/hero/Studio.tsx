"use client";

import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

type Triple = [number, number, number];

interface Softbox {
  intensity: number;
  position: Triple;
  rotation?: Triple;
  size: [width: number, height: number];
}

const RESOLUTION = 256;
const WALLS = "#4a4d51";
const QUARTER = Math.PI / 2;

const SOFTBOXES: Softbox[] = [
  { intensity: 4, position: [0, 5, -1], rotation: [QUARTER, 0, 0], size: [7, 3] },
  { intensity: 2.2, position: [0, 1.4, 6], size: [9, 1.1] },
  { intensity: 3, position: [-5, 1.5, 1], rotation: [0, QUARTER, 0], size: [4, 2.5] },
  { intensity: 1.8, position: [5, 1.5, 1], rotation: [0, -QUARTER, 0], size: [4, 2.5] },
];

function photograph(renderer: THREE.WebGLRenderer): THREE.WebGLCubeRenderTarget {
  const room = new THREE.Scene();
  room.background = new THREE.Color(WALLS);
  const panel = new THREE.PlaneGeometry();
  const materials = SOFTBOXES.map(({ intensity, position, rotation, size }) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    material.color.multiplyScalar(intensity);
    const box = new THREE.Mesh(panel, material);
    box.position.set(...position);
    box.scale.set(...size, 1);
    if (rotation) box.rotation.set(...rotation);
    else box.lookAt(0, 0, 0);
    room.add(box);
    return material;
  });

  const picture = new THREE.WebGLCubeRenderTarget(RESOLUTION, { type: THREE.HalfFloatType });
  const { autoClear } = renderer;
  renderer.autoClear = true;
  new THREE.CubeCamera(0.1, 1000, picture).update(renderer, room);
  renderer.autoClear = autoClear;

  panel.dispose();
  materials.forEach((material) => material.dispose());
  return picture;
}

// A photo studio: aluminium only looks like metal when it has bright softboxes and dark gaps between
// them to reflect. It never changes, so one picture of it taken at the start is enough.
export function Studio() {
  const renderer = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useLayoutEffect(() => {
    const picture = photograph(renderer);
    scene.environment = picture.texture;
    return () => {
      scene.environment = null;
      picture.dispose();
    };
  }, [renderer, scene]);

  return null;
}
