import { MathUtils, Object3D } from "three";
import { MutableRefObject } from "react";

interface Vector2 {
  x: number;
  y: number;
}

export function updateNeckRotation(bone: any, targetRotation: MutableRefObject<Vector2>) {
  const targetRotationX = Math.atan2(targetRotation.current.x + 0.05, 0.9);
  bone.rotation.x = MathUtils.lerp(bone.rotation.x, targetRotationX, 0.005);

  const targetRotationZ = -Math.atan2(targetRotation.current.y, 0.8);
  bone.rotation.z = MathUtils.lerp(bone.rotation.z, targetRotationZ, 0.005);
}

export function updateSpineRotation(bone: any, targetRotation: MutableRefObject<Vector2>) {
  const spineSettings: Record<string, number> = {
    Girl_Spine1: 175,
    Girl_Spine2: 175,
    Girl_Spine3: 5000,
  };

  bone.rotation.x = MathUtils.lerp(
    bone.rotation.x,
    MathUtils.clamp(
      Math.atan2(targetRotation.current.x + 0.05, 1),
      -Math.PI / 75,
      Math.PI / 75
    ),
    0.003
  );

  bone.rotation.z = MathUtils.lerp(
    bone.rotation.z,
    MathUtils.clamp(
      -Math.atan2(targetRotation.current.y, 1),
      -Math.PI / 175,
      Math.PI / spineSettings[bone.name]
    ),
    0.003
  );
}

export function updateArmAnimation(bone: any, elapsed: number) {
  const armSettings: Record<string, number> = {
    Girl_LUpperarm: -0.11006016198186674,
    Girl_RUpperarm: 0.04708519757469489,
  };

  const baseRotationZ = armSettings[bone.name];
  const idleSpeed = 1;
  const idleAmplitude = 0.1;
  const idleBob = Math.sin(elapsed * idleSpeed) * idleAmplitude;

  bone.rotation.z = baseRotationZ + idleBob * 0.1;
}

export function updateModelVisibility(
  model: Object3D,
  visibleStyles: Record<string, boolean>
) {
  model.traverse((child) => {
    if ((child as any).isMesh) {
      child.visible = visibleStyles[child.name] ?? true;
    }
  });
}
