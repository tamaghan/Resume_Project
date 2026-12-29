"use client";

import { Suspense, Component, useEffect, useState, type ComponentProps } from "react";
import type { ReactNode, ErrorInfo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { isHandheld } from "@/components/ui/device";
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

// Long enough for the laptop to load in and open its lid, and for the camera to settle after a scroll.
const INTRO_MS = 5000;
const SETTLE_MS = 900;

// Draws at full speed while something moves, and slower while only the screensaver does.
function Pacer({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active) return;
    const restingMs = 1000 / (isHandheld() ? 20 : 30);
    let busyUntil = performance.now() + INTRO_MS;
    let last = 0;
    let frame = requestAnimationFrame(function pace(now) {
      if (now < busyUntil || now - last > restingMs - 4) {
        last = now;
        invalidate();
      }
      frame = requestAnimationFrame(pace);
    });
    const wake = () => { busyUntil = Math.max(busyUntil, performance.now() + SETTLE_MS); };
    const events = ["scroll", "pointermove", "resize"] as const;
    events.forEach((name) => window.addEventListener(name, wake, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((name) => window.removeEventListener(name, wake));
    };
  }, [active, invalidate]);

  return null;
}

interface Props extends Omit<ComponentProps<typeof MacBookModel>, "onLidMoving"> {
  active: boolean;
  onError: () => void;
}

export default function MacBookCanvas({ active, onError, ...model }: Props) {
  const [lidMoving, setLidMoving] = useState(true);

  return (
    <CanvasErrorBoundary onError={onError}>
      <Canvas
        camera={{ position: [0, 0.15, 3.5], fov: 26, near: 0.05, far: 30 }}
        dpr={[1, isHandheld() ? 1.5 : 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={active ? "demand" : "never"}
        style={{ width: "100%", height: "100%" }}
      >
        <Pacer active={active} />
        <directionalLight position={[-3, 4, 2]} intensity={0.8} />

        {/* A photo studio: aluminium only looks like metal when it has bright softboxes
            and dark gaps between them to reflect. */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#4a4d51"]} />
          <Lightformer form="rect" intensity={4} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
          <Lightformer form="rect" intensity={2.2} position={[0, 1.4, 6]} scale={[9, 1.1, 1]} />
          <Lightformer form="rect" intensity={3} position={[-5, 1.5, 1]} rotation-y={Math.PI / 2} scale={[4, 2.5, 1]} />
          <Lightformer form="rect" intensity={1.8} position={[5, 1.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 2.5, 1]} />
        </Environment>

        <Suspense fallback={null}>
          <MacBookModel {...model} onLidMoving={setLidMoving} />
          {/* Redraws the whole laptop each time, so it only follows the lid while that moves. */}
          <ContactShadows position={[0, FLOOR_Y, 0]} opacity={0.7} scale={4} blur={1.6} far={0.6} resolution={isHandheld() ? 256 : 512} frames={lidMoving ? Infinity : 1} />
        </Suspense>
      </Canvas>
    </CanvasErrorBoundary>
  );
}
