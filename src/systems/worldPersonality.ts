// ============================================================
// World Personality — each world defines complete spatial identity
// Mode ≠ Theme, Mode = World
// ============================================================

import type { ModeId } from "../stores/spatialStore";
import {
  RING_ARCHITECTURES,
  SLAB_LAYOUTS,
  LIGHT_PRESETS,
  type RingArchitecture,
  type SlabLayout,
  type LightPreset,
} from "./spatialArchitecture";

// --- Spatial Composition ------------------------------------

export interface SpatialComposition {
  /** 0-1: how mirrored left/right the arrangement is */
  symmetry: number;
  /** 0-1: how much elements pull toward x=0, y=0 */
  centerConvergence: number;
  /** 0-1: how much elements press forward (toward camera) */
  depthPressure: number;
  /** 0-1: overall element density */
  density: number;
  /** 0-1: vertical spread of elements */
  verticalSpread: number;
  /** 0-1: amount of intentional empty space */
  negativeSpace: number;
}

// --- World Personality --------------------------------------

export interface WorldPersonality {
  id: ModeId | "idle";
  composition: SpatialComposition;
  ringArchitecture: RingArchitecture;
  slabLayout: SlabLayout;
  lightPreset: LightPreset;
  cameraDistance: number;
  breathingAmplitude: number;
}

// --- Presets -------------------------------------------------

const IDLE_COMPOSITION: SpatialComposition = {
  symmetry: 0.5,
  centerConvergence: 0.4,
  depthPressure: 0.3,
  density: 0.45,
  verticalSpread: 0.5,
  negativeSpace: 0.5,
};

const WORK_COMPOSITION: SpatialComposition = {
  symmetry: 0.85,
  centerConvergence: 0.8,
  depthPressure: 0.3,
  density: 0.7,
  verticalSpread: 0.35,
  negativeSpace: 0.2,
};

const GAME_COMPOSITION: SpatialComposition = {
  symmetry: 0.3,
  centerConvergence: 0.2,
  depthPressure: 0.7,
  density: 0.5,
  verticalSpread: 0.6,
  negativeSpace: 0.4,
};

const STUDY_COMPOSITION: SpatialComposition = {
  symmetry: 0.5,
  centerConvergence: 0.4,
  depthPressure: 0.15,
  density: 0.25,
  verticalSpread: 0.7,
  negativeSpace: 0.8,
};

// --- Exported World Personalities ---------------------------

export const IDLE_PERSONALITY: WorldPersonality = {
  id: "idle",
  composition: IDLE_COMPOSITION,
  ringArchitecture: RING_ARCHITECTURES.idle,
  slabLayout: SLAB_LAYOUTS.idle,
  lightPreset: LIGHT_PRESETS.idle,
  cameraDistance: 5.5,
  breathingAmplitude: 0.06,
};

export const WORK_PERSONALITY: WorldPersonality = {
  id: "work",
  composition: WORK_COMPOSITION,
  ringArchitecture: RING_ARCHITECTURES.work,
  slabLayout: SLAB_LAYOUTS.work,
  lightPreset: LIGHT_PRESETS.work,
  cameraDistance: 4.5,
  breathingAmplitude: 0.04,
};

export const GAME_PERSONALITY: WorldPersonality = {
  id: "game",
  composition: GAME_COMPOSITION,
  ringArchitecture: RING_ARCHITECTURES.game,
  slabLayout: SLAB_LAYOUTS.game,
  lightPreset: LIGHT_PRESETS.game,
  cameraDistance: 5.5,
  breathingAmplitude: 0.08,
};

export const STUDY_PERSONALITY: WorldPersonality = {
  id: "study",
  composition: STUDY_COMPOSITION,
  ringArchitecture: RING_ARCHITECTURES.study,
  slabLayout: SLAB_LAYOUTS.study,
  lightPreset: LIGHT_PRESETS.study,
  cameraDistance: 5.2,
  breathingAmplitude: 0.05,
};

export function getPersonality(worldId: ModeId | "idle"): WorldPersonality {
  switch (worldId) {
    case "work": return WORK_PERSONALITY;
    case "game": return GAME_PERSONALITY;
    case "study": return STUDY_PERSONALITY;
    default: return IDLE_PERSONALITY;
  }
}
