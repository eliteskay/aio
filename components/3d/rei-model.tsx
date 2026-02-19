"use client";

import { useEffect, useRef } from "react";
import { useLoader, useFrame } from "@react-three/fiber";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { visibleStyles } from "@/lib/3d/modelStyles";
import {
  updateNeckRotation,
  updateSpineRotation,
  updateArmAnimation,
  updateModelVisibility,
} from "@/lib/3d/modelAnimations";
import { useMouseTracking } from "@/hooks/use-mouse-tracking";

interface ReiModelProps {
  onLoad?: () => void;
}

export default function ReiModel({ onLoad }: ReiModelProps) {
  const { targetRotation } = useMouseTracking();
  const fbx = useLoader(FBXLoader, "/model/Rei-rigged.fbx");
  const startTime = useRef(Date.now());
  const hasCalledOnLoad = useRef(false);

  useEffect(() => {
    updateModelVisibility(fbx, visibleStyles);
    if (!hasCalledOnLoad.current && onLoad) {
      hasCalledOnLoad.current = true;
      onLoad();
    }
  }, [fbx, onLoad]);

  useFrame(() => {
    const elapsed = (Date.now() - startTime.current) / 1000;

    fbx.traverse((child: any) => {
      if (child.isMesh) {
        child.visible = visibleStyles[child.name] ?? true;
      }

      if (child.type === "Bone") {
        const bone = child;

        if (bone.name === "Girl_Neck2") {
          updateNeckRotation(bone, targetRotation);
        }

        if (["Girl_Spine1", "Girl_Spine2", "Girl_Spine3"].includes(bone.name)) {
          updateSpineRotation(bone, targetRotation);
        }

        if (bone.name === "Girl_LUpperarm" || bone.name === "Girl_RUpperarm") {
          updateArmAnimation(bone, elapsed);
        }
      }
    });
  });

  return <primitive object={fbx} scale={0.115} position={[0, -2, 0]} />;
}
