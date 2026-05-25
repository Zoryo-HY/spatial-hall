// ============================================================
// Environment Composer — compiles world personality + transition
// + calm state into complete environment parameters.
// Replaces useEnvironmentOwnership.ts.
// ============================================================

import type { WorldPersonality, SpatialComposition } from "./worldPersonality";
import { IDLE_PERSONALITY, getPersonality } from "./worldPersonality";
import { systemEasing } from "./transitionDirector";
import type { WorldPhase } from "./spatialWorldSystem";
import type { RingArchitecture, SlabLayout, LightPreset } from "./spatialArchitecture";
import {
  RING_ARCHITECTURES,
  SLAB_LAYOUTS,
  LIGHT_PRESETS,
} from "./spatialArchitecture";
import type { ModeId } from "../stores/spatialStore";

// --- Contracted state (dismiss target — all worlds collapse here) ---

const RING_CONTRACTED: RingArchitecture = {
  count: 3, radii: [1.4, 1.2, 1.0], thicknesses: [0.08, 0.09, 0.08],
  yOffsets: [0, 0.08, 0.16],
  tiltAxes: [[0,1,0],[0,1,0],[0,1,0]],
  baseSpeed: 0.005, roughness: 0.7, metalness: 0.3, baseColor: [0.10,0.10,0.13],
};

const LIGHT_CONTRACTED: LightPreset = {
  ambientColor: "#0a0a10", ambientIntensity: 0.08,
  fogColor: "#040408", fogNear: 4, fogFar: 16,
  corePointLightIntensity: 0.1, corePointLightColor: "#1a1a20",
  airLightIntensity: 0.02, airLightColor: "#0a0a10",
};

// --- Types --------------------------------------------------

export interface EnvironmentParams {
  particleSpeed: number;
  particleHue: number;
  particleSaturation: number;
  particleOpacity: number;
  gridSpeed: number;
  gridOpacity: number;
  coreRotationSpeed: number;
  coreFloatAmplitude: number;
  coreEmissiveIntensity: number;
  coreColorShift: [number, number, number];
  coreScale: number;
  midgroundDriftSpeed: number;
  midgroundOpacity: number;
  midgroundColorShift: [number, number, number];
  ambientColor: string;
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  cameraDistance: number;
  breathingAmplitude: number;
}

export interface CalmTargets {
  particleOpacity: number;
  particleSpeed: number;
  gridOpacity: number;
  coreRotationSpeed: number;
  coreFloatAmplitude: number;
  coreEmissiveIntensity: number;
  midgroundDriftSpeed: number;
  breathingAmplitude: number;
}

// --- Calm Target Values (ABSOLUTE) --------------------------

const CALM_ABSOLUTE: CalmTargets = {
  particleOpacity: 0.04,
  particleSpeed: 0.0003,
  gridOpacity: 0.01,
  coreRotationSpeed: 0.0005,
  coreFloatAmplitude: 0,
  coreEmissiveIntensity: 0.005,
  midgroundDriftSpeed: 0.0002,
  breathingAmplitude: 0.008,
};

// --- Helpers ------------------------------------------------

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function lerpRingArchitecture(from: RingArchitecture, to: RingArchitecture, t: number): RingArchitecture {
  const count = t < 0.5 ? from.count : to.count;
  const maxCount = Math.max(from.count, to.count);
  const radii: number[] = [];
  const thicknesses: number[] = [];
  const yOffsets: number[] = [];
  const tiltAxes: [number, number, number][] = [];

  for (let i = 0; i < maxCount; i++) {
    const fromR = from.radii[i] ?? from.radii[from.radii.length - 1];
    const toR = to.radii[i] ?? to.radii[to.radii.length - 1];
    radii.push(lerp(fromR, toR, t));
    const fromTh = from.thicknesses[i] ?? from.thicknesses[from.thicknesses.length - 1];
    const toTh = to.thicknesses[i] ?? to.thicknesses[to.thicknesses.length - 1];
    thicknesses.push(lerp(fromTh, toTh, t));
    const fromY = from.yOffsets[i] ?? from.yOffsets[from.yOffsets.length - 1];
    const toY = to.yOffsets[i] ?? to.yOffsets[to.yOffsets.length - 1];
    yOffsets.push(lerp(fromY, toY, t));
    const fromTilt = from.tiltAxes[i] ?? [0, 1, 0] as [number, number, number];
    const toTilt = to.tiltAxes[i] ?? [0, 1, 0] as [number, number, number];
    tiltAxes.push([lerp(fromTilt[0], toTilt[0], t), lerp(fromTilt[1], toTilt[1], t), lerp(fromTilt[2], toTilt[2], t)]);
  }

  return {
    count, radii, thicknesses, yOffsets, tiltAxes,
    baseSpeed: lerp(from.baseSpeed, to.baseSpeed, t),
    roughness: lerp(from.roughness, to.roughness, t),
    metalness: lerp(from.metalness, to.metalness, t),
    baseColor: lerpColor(from.baseColor, to.baseColor, t),
  };
}

function lerpSlabLayout(from: SlabLayout, to: SlabLayout, t: number): SlabLayout {
  const maxSlabs = Math.max(from.slabs.length, to.slabs.length);
  const slabs: SlabLayout["slabs"] = [];
  const clusters: SlabLayout["clusters"] = [];

  for (let i = 0; i < maxSlabs; i++) {
    const fromS = from.slabs[i] ?? from.slabs[from.slabs.length - 1];
    const toS = to.slabs[i] ?? to.slabs[to.slabs.length - 1];
    slabs.push({
      position: [lerp(fromS.position[0], toS.position[0], t), lerp(fromS.position[1], toS.position[1], t), lerp(fromS.position[2], toS.position[2], t)],
      size: [lerp(fromS.size[0], toS.size[0], t), lerp(fromS.size[1], toS.size[1], t)],
      rotation: [lerp(fromS.rotation[0], toS.rotation[0], t), lerp(fromS.rotation[1], toS.rotation[1], t), lerp(fromS.rotation[2], toS.rotation[2], t)],
    });
  }

  for (let i = 0; i < to.clusters.length; i++) {
    const fromC = from.clusters[i] ?? from.clusters[0];
    const toC = to.clusters[i];
    clusters.push({
      slabIndices: toC.slabIndices,
      direction: [lerp(fromC.direction[0], toC.direction[0], t), lerp(fromC.direction[1], toC.direction[1], t), lerp(fromC.direction[2], toC.direction[2], t)],
      speed: lerp(fromC.speed, toC.speed, t),
    });
  }

  return { slabs, clusters, colorShift: lerpColor(from.colorShift, to.colorShift, t), baseOpacity: lerp(from.baseOpacity, to.baseOpacity, t) };
}

function lerpLightPreset(from: LightPreset, to: LightPreset, t: number): LightPreset {
  return {
    ambientColor: t < 0.5 ? from.ambientColor : to.ambientColor,
    ambientIntensity: lerp(from.ambientIntensity, to.ambientIntensity, t),
    fogColor: t < 0.5 ? from.fogColor : to.fogColor,
    fogNear: lerp(from.fogNear, to.fogNear, t),
    fogFar: lerp(from.fogFar, to.fogFar, t),
    corePointLightIntensity: lerp(from.corePointLightIntensity, to.corePointLightIntensity, t),
    corePointLightColor: t < 0.5 ? from.corePointLightColor : to.corePointLightColor,
    airLightIntensity: lerp(from.airLightIntensity, to.airLightIntensity, t),
    airLightColor: t < 0.5 ? from.airLightColor : to.airLightColor,
  };
}

// --- Main Composer ------------------------------------------

export function composeEnvironment(
  currentWorldId: ModeId | null,
  targetWorldId: ModeId | null,
  phase: WorldPhase,
  phaseProgress: number,
  calmBlend: number,
): EnvironmentParams & {
  ringArchitecture: RingArchitecture;
  slabLayout: SlabLayout;
  lightPreset: LightPreset;
} {
  const currentWorld = currentWorldId ? getPersonality(currentWorldId) : IDLE_PERSONALITY;
  const targetWorld = targetWorldId ? getPersonality(targetWorldId) : IDLE_PERSONALITY;

  let activeRing: RingArchitecture;
  let activeSlab: SlabLayout;
  let activeLight: LightPreset;
  let activePersonality: WorldPersonality;

  if (phase === "idle" || phase === "world-active") {
    activePersonality = currentWorld;
    activeRing = currentWorldId ? RING_ARCHITECTURES[currentWorldId] : RING_ARCHITECTURES.idle;
    activeSlab = currentWorldId ? SLAB_LAYOUTS[currentWorldId] : SLAB_LAYOUTS.idle;
    activeLight = currentWorldId ? LIGHT_PRESETS[currentWorldId] : LIGHT_PRESETS.idle;
  } else if (phase === "dismissing") {
    // ALWAYS contract toward collapsed state — visible from any source world
    const eased = systemEasing(phaseProgress);
    activeRing = lerpRingArchitecture(currentWorld.ringArchitecture, RING_CONTRACTED, eased);
    activeSlab = lerpSlabLayout(currentWorld.slabLayout, targetWorld.slabLayout, 0); // freeze slabs
    activeLight = lerpLightPreset(currentWorld.lightPreset, LIGHT_CONTRACTED, eased);
    activePersonality = currentWorld;
  } else if (phase === "reorganizing") {
    // From contracted toward target world
    const eased = systemEasing(phaseProgress);
    activeRing = lerpRingArchitecture(RING_CONTRACTED, targetWorld.ringArchitecture, eased);
    activeSlab = lerpSlabLayout(
      { ...currentWorld.slabLayout, slabs: currentWorld.slabLayout.slabs, clusters: currentWorld.slabLayout.clusters, colorShift: [1,1,1], baseOpacity: 0.01 },
      targetWorld.slabLayout,
      eased,
    );
    activeLight = lerpLightPreset(LIGHT_CONTRACTED, targetWorld.lightPreset, eased);
    activePersonality = targetWorld;
  } else if (phase === "awakening") {
    // Final push: target world emerges fully
    const eased = systemEasing(phaseProgress);
    const t = 0.7 + eased * 0.3; // 70%→100% toward target
    activeRing = lerpRingArchitecture(RING_CONTRACTED, targetWorld.ringArchitecture, t);
    activeSlab = targetWorld.slabLayout;
    activeLight = lerpLightPreset(LIGHT_CONTRACTED, targetWorld.lightPreset, t);
    activePersonality = targetWorld;
  } else {
    activePersonality = currentWorld;
    activeRing = currentWorld.ringArchitecture;
    activeSlab = currentWorld.slabLayout;
    activeLight = currentWorld.lightPreset;
  }

  // Apply calm blend
  const calm = CALM_ABSOLUTE;
  const breathingAmp = activePersonality.breathingAmplitude;

  return {
    particleSpeed: lerp(1.0, calm.particleSpeed, calmBlend),
    particleHue: 0,
    particleSaturation: 0,
    particleOpacity: lerp(0.35, calm.particleOpacity, calmBlend),
    gridSpeed: lerp(1.0, calm.particleSpeed, calmBlend),
    gridOpacity: lerp(0.06, calm.gridOpacity, calmBlend),
    coreRotationSpeed: lerp(activeRing.baseSpeed, calm.coreRotationSpeed, calmBlend),
    coreFloatAmplitude: lerp(0.08, calm.coreFloatAmplitude, calmBlend),
    coreEmissiveIntensity: lerp(0.03, calm.coreEmissiveIntensity, calmBlend),
    coreColorShift: activeRing.baseColor,
    coreScale: lerp(1.3, 1.28, calmBlend),
    midgroundDriftSpeed: lerp(
      activeSlab.clusters[0]?.speed ?? 0.015,
      calm.midgroundDriftSpeed,
      calmBlend,
    ),
    midgroundOpacity: lerp(activeSlab.baseOpacity, activeSlab.baseOpacity * 0.3, calmBlend),
    midgroundColorShift: activeSlab.colorShift,
    ambientColor: activeLight.ambientColor,
    ambientIntensity: lerp(activeLight.ambientIntensity, activeLight.ambientIntensity * 0.8, calmBlend),
    fogColor: activeLight.fogColor,
    fogNear: lerp(activeLight.fogNear, activeLight.fogNear + 0.5, calmBlend),
    fogFar: lerp(activeLight.fogFar, activeLight.fogFar - 2, calmBlend),
    cameraDistance: activePersonality.cameraDistance,
    breathingAmplitude: lerp(breathingAmp, calm.breathingAmplitude, calmBlend),
    ringArchitecture: activeRing,
    slabLayout: activeSlab,
    lightPreset: activeLight,
  };
}

export function blendSpatialComposition(
  from: SpatialComposition,
  to: SpatialComposition,
  progress: number,
): SpatialComposition {
  return {
    symmetry: lerp(from.symmetry, to.symmetry, progress),
    centerConvergence: lerp(from.centerConvergence, to.centerConvergence, progress),
    depthPressure: lerp(from.depthPressure, to.depthPressure, progress),
    density: lerp(from.density, to.density, progress),
    verticalSpread: lerp(from.verticalSpread, to.verticalSpread, progress),
    negativeSpace: lerp(from.negativeSpace, to.negativeSpace, progress),
  };
}
