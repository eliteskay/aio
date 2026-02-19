"use client"

import { useTheme } from "next-themes"

interface LightConfig {
  ambient: { intensity: number; color: string }
  directional1: { color: string; position: [number, number, number]; intensity: number }
  directional2: { color: string; position: [number, number, number]; intensity: number }
  point1: { position: [number, number, number]; color: string; intensity: number }
  point2: { position: [number, number, number]; color: string; intensity: number }
}

const lightingConfig: Record<"dark" | "light", LightConfig> = {
  dark: {
    ambient: { intensity: 0.2, color: "#8c8aff" },
    directional1: {
      color: "#8c8aff",
      position: [10, -10, 5],
      intensity: 2,
    },
    directional2: {
      color: "#0400ff",
      position: [15, 10, 5],
      intensity: 1,
    },
    point1: {
      position: [0.5, 18.5, 4],
      color: "#c697e8",
      intensity: 5,
    },
    point2: {
      position: [-4, 20, 2],
      color: "#6cacff",
      intensity: 15,
    },
  },
  light: {
    ambient: { intensity: 0.7, color: "#f8f8ff" },
    directional1: {
      color: "#fff8f0",
      position: [10, -10, 5],
      intensity: 1.5,
    },
    directional2: {
      color: "#e6f2ff",
      position: [15, 10, 5],
      intensity: 1.2,
    },
    point1: {
      position: [0.5, 18.5, 4],
      color: "#ffe4e1",
      intensity: 4,
    },
    point2: {
      position: [-4, 20, 2],
      color: "#e0f0ff",
      intensity: 10,
    },
  },
}

export function LightingSetup() {
  const { theme } = useTheme()
  const lights = theme === "light" ? lightingConfig.light : lightingConfig.dark

  return (
    <>
      <ambientLight
        intensity={lights.ambient.intensity}
        color={lights.ambient.color}
      />
      <directionalLight
        color={lights.directional1.color}
        position={lights.directional1.position}
        intensity={lights.directional1.intensity}
      />
      <directionalLight
        color={lights.directional2.color}
        position={lights.directional2.position}
        intensity={lights.directional2.intensity}
      />
      <pointLight
        position={lights.point1.position}
        color={lights.point1.color}
        intensity={lights.point1.intensity}
      />
      <pointLight
        position={lights.point2.position}
        color={lights.point2.color}
        intensity={lights.point2.intensity}
      />
    </>
  )
}
