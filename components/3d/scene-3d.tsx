"use client";

import { Suspense, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
  DepthOfField,
} from "@react-three/postprocessing";
import { useIsMobile } from "@/hooks/use-mobile";
import { EdgeBlurEffect } from "./edge-blur-effects";
import { LightingSetup } from "./components/lightning-setup";
import ReiModel from "./rei-model";

function EdgeBlur({ strength = 0.7 }) {
  const effect = useMemo(() => new EdgeBlurEffect({ strength }), [strength]);
  return <primitive object={effect} dispose={null} />;
}

const cameraConfig = {
  rotation: [
    -0.04675336983757865, 0.38479556632819367, 0.01756078960770323,
  ] as [number, number, number],
  position: [-0.18334962375428532, 19.406624508232213, 5.879052275981636] as [
    number,
    number,
    number,
  ],
  fov: 75,
  near: 0.1,
  far: 1000,
};

export default function Scene3D() {
  const isMobile = useIsMobile();
  const [isLoaded, setIsLoaded] = useState(false);

  if (isMobile) return null;

  return (
    <div
      className="pointer-events-none fixed right-0 bottom-0 h-screen w-1/2"
      style={{
        opacity: isLoaded ? 1 : 0,
        transition: "opacity 2s ease-in-out",
        maskImage: `linear-gradient(to right, transparent 0%,black 30%)`,
      }}
    >
      <Canvas gl={{ antialias: true, stencil: false }} camera={cameraConfig}>
        <LightingSetup />

        <Suspense fallback={null}>
          <ReiModel onLoad={() => setIsLoaded(true)} />
        </Suspense>

        <EffectComposer>
          <EdgeBlur strength={1} />
          <DepthOfField focalLength={0} bokehScale={0.5} />

          <Bloom
            mipmapBlur
            luminanceThreshold={0.03}
            luminanceSmoothing={0.025}
            intensity={1}
          />

          <Vignette eskil={false} offset={0.01} darkness={1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
