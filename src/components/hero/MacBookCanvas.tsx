"use client";

import { Suspense, Component, type ComponentProps } from "react";
import type { ReactNode, ErrorInfo } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { FLOOR_Y, MacBookModel } from "./MacBookModel";

interface EBState { hasError: boolean }

// The name and role sit outside the canvas, so rendering nothing still leaves a usable hero.
class CanvasErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, EBState> {
  state: EBState = { hasError: false };

  static getDerivedStateFromError(): EBState {
    return { hasError: true };
  }

  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error("[MacBookCanvas] 3D error:", err, info);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

interface Props extends ComponentProps<typeof MacBookModel> {
  active: boolean;
  onError: () => void;
}

export default function MacBookCanvas({ active, onError, ...model }: Props) {
  return (
    <CanvasErrorBoundary onError={onError}>
      <Canvas
        camera={{ position: [0, 0.15, 3.5], fov: 26, near: 0.05, far: 30 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={active ? "always" : "never"}
        style={{ width: "100%", height: "100%" }}
      >
        <directionalLight position={[-3, 4, 2]} intensity={0.8} />

        {/* A photo studio: aluminium only looks like metal when it has bright softboxes
            and dark gaps between them to reflect. */}
        <Environment resolution={512} frames={1}>
          <color attach="background" args={["#4a4d51"]} />
          <Lightformer form="rect" intensity={4} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
          <Lightformer form="rect" intensity={2.2} position={[0, 1.4, 6]} scale={[9, 1.1, 1]} />
          <Lightformer form="rect" intensity={3} position={[-5, 1.5, 1]} rotation-y={Math.PI / 2} scale={[4, 2.5, 1]} />
          <Lightformer form="rect" intensity={1.8} position={[5, 1.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 2.5, 1]} />
        </Environment>

        <Suspense fallback={null}>
          <MacBookModel {...model} />
          <ContactShadows position={[0, FLOOR_Y, 0]} opacity={0.7} scale={4} blur={1.6} far={0.6} resolution={512} />
        </Suspense>
      </Canvas>
    </CanvasErrorBoundary>
  );
}
