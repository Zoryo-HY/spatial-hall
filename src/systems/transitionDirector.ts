// ============================================================
// Transition Director — 4-phase world transition with mandatory holds
// No continuous lerp. No springs. System-weight timing.
// ============================================================

import type { ModeId } from "../stores/spatialStore";

// --- Phase Timing (hardcoded, not configurable) -------------

const DISMISS_DURATION = 700;
const DISMISS_HOLD = 400;
const REORGANIZE_DURATION = 1000;
const REORGANIZE_HOLD = 400;
const AWAKEN_DURATION = 900;
const SETTLED_DURATION = 500;

// Total: ~3.5-3.9s

// --- Types --------------------------------------------------

export type TransitionPhase =
  | "dismiss"
  | "dismiss-hold"
  | "reorganize"
  | "reorganize-hold"
  | "awaken"
  | "settled"
  | "complete";

export interface TransitionSnapshot {
  phase: TransitionPhase;
  phaseProgress: number;     // 0-1 within current active phase (frozen at 1 during holds)
  overallProgress: number;   // 0-1 across entire transition
  fromWorldId: ModeId | null;
  toWorldId: ModeId | null;
}

// --- Easing -------------------------------------------------

/** Quartic ease-out — heavy, system-weight. No spring, no bounce. */
export function systemEasing(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

// --- Transition Handle --------------------------------------

export interface TransitionHandle {
  tick(delta: number): TransitionSnapshot;
  skip(): void;
}

// --- Internal -----------------------------------------------

interface PhaseDef {
  phase: TransitionPhase;
  duration: number;
  isHold: boolean;
}

const PHASE_SEQUENCE: PhaseDef[] = [
  { phase: "dismiss", duration: DISMISS_DURATION, isHold: false },
  { phase: "dismiss-hold", duration: DISMISS_HOLD, isHold: true },
  { phase: "reorganize", duration: REORGANIZE_DURATION, isHold: false },
  { phase: "reorganize-hold", duration: REORGANIZE_HOLD, isHold: true },
  { phase: "awaken", duration: AWAKEN_DURATION, isHold: false },
  { phase: "settled", duration: SETTLED_DURATION, isHold: false },
];

const TOTAL_DURATION = PHASE_SEQUENCE.reduce((sum, p) => sum + p.duration, 0);

// --- Factory ------------------------------------------------

export function createTransition(
  fromWorldId: ModeId | null,
  toWorldId: ModeId | null,
): TransitionHandle {
  let elapsed = 0;
  let completed = false;

  function tick(delta: number): TransitionSnapshot {
    if (completed) {
      return snapshot("complete", 1, 1);
    }

    const deltaMs = delta * 1000;
    elapsed += deltaMs;

    // Advance through phases
    let remaining = elapsed;
    let pi = 0;
    for (; pi < PHASE_SEQUENCE.length; pi++) {
      if (remaining <= PHASE_SEQUENCE[pi].duration) {
        break;
      }
      remaining -= PHASE_SEQUENCE[pi].duration;
    }

    if (pi >= PHASE_SEQUENCE.length) {
      completed = true;
      return snapshot("complete", 1, 1);
    }

    const phaseDef = PHASE_SEQUENCE[pi];
    const rawProgress = remaining / phaseDef.duration;

    // During holds, progress is frozen at 1.0
    const phaseProgress = phaseDef.isHold ? 1.0 : Math.min(1, rawProgress);

    // Overall progress
    let timeBefore = 0;
    for (let j = 0; j < pi; j++) {
      timeBefore += PHASE_SEQUENCE[j].duration;
    }
    const overallProgress = (timeBefore + remaining) / TOTAL_DURATION;

    return snapshot(phaseDef.phase, phaseProgress, Math.min(1, overallProgress));
  }

  function skip(): void {
    completed = true;
  }

  function snapshot(
    phase: TransitionPhase,
    phaseProgress: number,
    overallProgress: number,
  ): TransitionSnapshot {
    return { phase, phaseProgress, overallProgress, fromWorldId, toWorldId };
  }

  return { tick, skip };
}

// --- Helpers ------------------------------------------------

/** Returns the eased progress for a given raw phase progress. Only meaningful for active phases. */
export function easedProgress(raw: number): number {
  return systemEasing(raw);
}

/** Returns true if the phase is a spatial-action phase (not a hold, not complete). */
export function isActivePhase(phase: TransitionPhase): boolean {
  return phase === "dismiss" || phase === "reorganize" || phase === "awaken" || phase === "settled";
}
