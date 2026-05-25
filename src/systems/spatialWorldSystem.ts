// ============================================================
// Spatial World System — world state machine + calm state
// Orchestrates transitions, calm entry/exit, and world lifecycle
// ============================================================

import type { ModeId } from "../stores/spatialStore";
import { useSpatialStore } from "../stores/spatialStore";
import { createTransition, type TransitionHandle, type TransitionSnapshot } from "./transitionDirector";

// --- Types --------------------------------------------------

export type WorldPhase =
  | "idle"
  | "dismissing"
  | "reorganizing"
  | "awakening"
  | "world-active";

export type CalmState = "normal" | "entering-calm" | "calm" | "waking";

export interface WorldStateSnapshot {
  phase: WorldPhase;
  currentWorldId: ModeId | null;
  targetWorldId: ModeId | null;
  phaseProgress: number;
  calmState: CalmState;
  calmBlend: number;
}

// --- Timing Constants ---------------------------------------

const CALM_ENTRY_DELAY = 16000;   // 16s no interaction → begin calm entry
const CALM_ENTRY_DURATION = 2500; // 2.5s settle into calm
const CALM_WAKE_DURATION = 1500;  // 1.5s wake from calm

// --- Internal State -----------------------------------------

let activeTransition: TransitionHandle | null = null;
let currentSnapshot: TransitionSnapshot | null = null;

let calmState: CalmState = "normal";
let calmBlend = 0;
let calmTimer = 0;           // accumulates toward CALM_ENTRY_DELAY
let calmTransitionTimer = 0; // accumulates during entry/wake phases

let currentPhase: WorldPhase = "idle";
let currentWorldId: ModeId | null = null;
let targetWorldId: ModeId | null = null;
let phaseProgress = 0;

// --- Public API ---------------------------------------------

export function initiateWorldTransition(
  from: ModeId | null,
  to: ModeId | null,
): void {
  // Cancel any in-progress transition
  if (activeTransition) {
    activeTransition.skip();
    activeTransition = null;
  }

  activeTransition = createTransition(from, to);
  currentSnapshot = null;
  targetWorldId = to;

  // Immediately exit calm if active
  if (calmState === "calm" || calmState === "entering-calm") {
    calmState = "waking";
    calmTransitionTimer = 0;
  }

  // Reset calm timer — user is interacting
  calmTimer = 0;

  // Sync to store
  const store = useSpatialStore.getState();
  store.setTargetWorld(to);
}

export function notifyInteraction(): void {
  calmTimer = 0;

  if (calmState === "calm") {
    calmState = "waking";
    calmTransitionTimer = 0;
  } else if (calmState === "entering-calm") {
    calmState = "waking";
    calmTransitionTimer = (1 - calmBlend) * CALM_WAKE_DURATION;
  }
}

// Map transition director phase → WorldPhase
function toWorldPhase(tp: TransitionSnapshot["phase"]): WorldPhase {
  switch (tp) {
    case "dismiss":
    case "dismiss-hold":
      return "dismissing";
    case "reorganize":
    case "reorganize-hold":
      return "reorganizing";
    case "awaken":
      return "awakening";
    case "settled":
    case "complete":
      return "world-active";
    default:
      return "idle";
  }
}

export function tickWorldSystem(delta: number): WorldStateSnapshot {
  const deltaMs = delta * 1000;

  // --- Calm state machine (parallel) ---
  if (calmState === "normal") {
    calmTimer += deltaMs;
    if (calmTimer >= CALM_ENTRY_DELAY && !activeTransition) {
      calmState = "entering-calm";
      calmTransitionTimer = 0;
    }
  } else if (calmState === "entering-calm") {
    calmTransitionTimer += deltaMs;
    calmBlend = Math.min(1, calmTransitionTimer / CALM_ENTRY_DURATION);
    if (calmBlend >= 1) {
      calmState = "calm";
      calmBlend = 1;
    }
  } else if (calmState === "waking") {
    calmTransitionTimer += deltaMs;
    calmBlend = Math.max(0, 1 - calmTransitionTimer / CALM_WAKE_DURATION);
    if (calmBlend <= 0) {
      calmState = "normal";
      calmBlend = 0;
      calmTimer = 0;
    }
  }

  // --- Transition state machine ---
  if (activeTransition) {
    currentSnapshot = activeTransition.tick(delta);
    currentPhase = toWorldPhase(currentSnapshot.phase);
    phaseProgress = currentSnapshot.phaseProgress;

    if (currentSnapshot.phase === "complete") {
      currentWorldId = targetWorldId;
      targetWorldId = null;
      activeTransition = null;
      currentSnapshot = null;
      currentPhase = currentWorldId ? "world-active" : "idle";
      phaseProgress = 1;
    }

    // Sync to store
    const store = useSpatialStore.getState();
    store.setWorldPhase(currentPhase);
    store.setWorldTransitionProgress(phaseProgress);
    store.setCalmState(calmState);
    store.setCalmBlend(calmBlend);

    if (currentSnapshot?.phase === "complete") {
      store.setCurrentWorld(currentWorldId);
      store.setTargetWorld(null);
      if (currentWorldId) {
        store.setActiveMode(currentWorldId);
        store.setSystemState("focused");
        store.setOwnershipBlend(1);
      } else {
        store.setActiveMode(null);
        store.setSystemState("idle");
        store.setOwnershipBlend(0);
      }
    }
  }

  // Always sync calm state
  useSpatialStore.getState().setCalmState(calmState);
  useSpatialStore.getState().setCalmBlend(calmBlend);

  return {
    phase: currentPhase,
    currentWorldId,
    targetWorldId,
    phaseProgress,
    calmState,
    calmBlend,
  };
}

export function getWorldState(): WorldStateSnapshot {
  return {
    phase: currentPhase,
    currentWorldId,
    targetWorldId,
    phaseProgress,
    calmState,
    calmBlend,
  };
}

export function isTransitioning(): boolean {
  return activeTransition !== null;
}
