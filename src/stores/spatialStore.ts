import { create } from "zustand";

export type BootPhase = "dark" | "awakening" | "settling" | "active";
export type SystemState = "booting" | "idle" | "focusing" | "focused" | "transitioning";
export type ModeId = "work" | "game" | "study";
export type WorldPhase = "idle" | "dismissing" | "reorganizing" | "awakening" | "world-active";
export type CalmState = "normal" | "entering-calm" | "calm" | "waking";

export interface ModeEnvTarget {
  particleSpeed: number;
  particleHue: number;
  particleSaturation: number;
  particleOpacity: number;
  cameraZ: number;
  driftScale: number;
  gridSpeed: number;
}

export const MODE_ENV_TARGETS: Record<ModeId, ModeEnvTarget> = {
  work: {
    particleSpeed: 0.5,
    particleHue: 220,
    particleSaturation: -0.25,
    particleOpacity: 0.28,
    cameraZ: 5.0,
    driftScale: 0.35,
    gridSpeed: 0.5,
  },
  game: {
    particleSpeed: 1.5,
    particleHue: 45,
    particleSaturation: 0.3,
    particleOpacity: 0.48,
    cameraZ: 5.8,
    driftScale: 1.4,
    gridSpeed: 1.2,
  },
  study: {
    particleSpeed: 0.4,
    particleHue: 160,
    particleSaturation: -0.12,
    particleOpacity: 0.24,
    cameraZ: 5.3,
    driftScale: 0.45,
    gridSpeed: 0.6,
  },
};

interface SpatialState {
  cursorX: number;
  cursorY: number;

  workInfluence: number;
  gameInfluence: number;
  studyInfluence: number;

  particleSpeed: number;
  particleHue: number;
  particleSaturation: number;
  particleOpacity: number;
  driftScale: number;
  gridSpeed: number;

  cameraTargetX: number;
  cameraTargetY: number;
  cameraPushIn: number;

  systemState: SystemState;
  activeModeId: ModeId | null;
  targetModeId: ModeId | null;
  ownershipBlend: number;

  lastInteraction: number;
  isIdling: boolean;

  bootPhase: BootPhase;
  bootProgress: number;

  cardPositions: Record<ModeId, { cx: number; cy: number } | null>;

  worldPhase: WorldPhase;
  currentWorldId: ModeId | null;
  targetWorldId: ModeId | null;
  worldTransitionProgress: number;
  calmState: CalmState;
  calmBlend: number;

  setCursor: (x: number, y: number) => void;
  setInfluences: (work: number, game: number, study: number) => void;
  setEnvironmentParams: (params: {
    particleSpeed: number;
    particleHue: number;
    particleSaturation: number;
    particleOpacity: number;
    driftScale: number;
    gridSpeed: number;
  }) => void;
  setCameraTarget: (x: number, y: number, pushIn: number) => void;
  setSystemState: (state: SystemState) => void;
  setActiveMode: (mode: ModeId | null) => void;
  setTargetMode: (mode: ModeId | null) => void;
  setOwnershipBlend: (blend: number) => void;
  markInteraction: () => void;
  setBootPhase: (phase: BootPhase) => void;
  setBootProgress: (progress: number) => void;
  registerCardPosition: (mode: ModeId, cx: number, cy: number) => void;
  setWorldPhase: (phase: WorldPhase) => void;
  setCurrentWorld: (world: ModeId | null) => void;
  setTargetWorld: (world: ModeId | null) => void;
  setWorldTransitionProgress: (progress: number) => void;
  setCalmState: (state: CalmState) => void;
  setCalmBlend: (blend: number) => void;
}

export const useSpatialStore = create<SpatialState>((set) => ({
  cursorX: 0.5,
  cursorY: 0.5,

  workInfluence: 0,
  gameInfluence: 0,
  studyInfluence: 0,

  particleSpeed: 1.0,
  particleHue: 0,
  particleSaturation: 0,
  particleOpacity: 0.35,
  driftScale: 1.0,
  gridSpeed: 1.0,

  cameraTargetX: 0,
  cameraTargetY: 0,
  cameraPushIn: 0,

  systemState: "booting",
  activeModeId: null,
  targetModeId: null,
  ownershipBlend: 0,

  lastInteraction: Date.now(),
  isIdling: false,

  bootPhase: "dark",
  bootProgress: 0,

  cardPositions: { work: null, game: null, study: null },

  worldPhase: "idle",
  currentWorldId: null,
  targetWorldId: null,
  worldTransitionProgress: 0,
  calmState: "normal",
  calmBlend: 0,

  setCursor: (x, y) => set({ cursorX: x, cursorY: y }),

  setInfluences: (work, game, study) =>
    set({ workInfluence: work, gameInfluence: game, studyInfluence: study }),

  setEnvironmentParams: (params) => set(params),

  setCameraTarget: (x, y, pushIn) =>
    set({ cameraTargetX: x, cameraTargetY: y, cameraPushIn: pushIn }),

  setSystemState: (state) => set({ systemState: state }),

  setActiveMode: (mode) => set({ activeModeId: mode }),

  setTargetMode: (mode) => set({ targetModeId: mode }),

  setOwnershipBlend: (blend) => set({ ownershipBlend: blend }),

  markInteraction: () => set({ lastInteraction: Date.now(), isIdling: false }),

  setBootPhase: (phase) => set({ bootPhase: phase }),
  setBootProgress: (progress) => set({ bootProgress: progress }),

  registerCardPosition: (mode, cx, cy) =>
    set((s) => ({
      cardPositions: { ...s.cardPositions, [mode]: { cx, cy } },
    })),

  setWorldPhase: (phase) => set({ worldPhase: phase }),
  setCurrentWorld: (world) => set({ currentWorldId: world }),
  setTargetWorld: (world) => set({ targetWorldId: world }),
  setWorldTransitionProgress: (progress) => set({ worldTransitionProgress: progress }),
  setCalmState: (state) => set({ calmState: state }),
  setCalmBlend: (blend) => set({ calmBlend: blend }),
}));
