import { useCallback, useRef } from "react";
import { useSpatialStore, type ModeId } from "../stores/spatialStore";
import { notifyInteraction } from "../systems/spatialWorldSystem";

interface SpringState {
  value: number;
  velocity: number;
}

const STIFFNESS = 60;
const DAMPING = 12;
const FALLOFF_RADIUS = 380;

function springStep(s: SpringState, target: number, dt: number): SpringState {
  const force = (target - s.value) * STIFFNESS;
  const newVelocity = (s.velocity + force * dt) * Math.exp(-DAMPING * dt);
  return {
    value: s.value + newVelocity * dt,
    velocity: newVelocity,
  };
}

function influence(t: number): number {
  if (t >= 1) return 0;
  return Math.cos((t * Math.PI) / 2);
}

export function useSpatialFocus() {
  const springsRef = useRef<Record<ModeId, SpringState>>({
    work: { value: 0, velocity: 0 },
    game: { value: 0, velocity: 0 },
    study: { value: 0, velocity: 0 },
  });

  const onPointerMove = useCallback(
    (clientX: number, clientY: number) => {
      const store = useSpatialStore.getState();
      const { cardPositions } = store;

      store.markInteraction();
      notifyInteraction();

      const cx = clientX / window.innerWidth;
      const cy = clientY / window.innerHeight;
      store.setCursor(cx, cy);

      // Compute raw cursor influence per mode
      const rawInfluence: Record<ModeId, number> = { work: 0, game: 0, study: 0 };

      for (const mode of ["work", "game", "study"] as ModeId[]) {
        const card = cardPositions[mode];
        if (!card) continue;
        const dx = clientX - card.cx;
        const dy = clientY - card.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        rawInfluence[mode] = influence(dist / FALLOFF_RADIUS);
      }

      const dt = 1 / 60;
      const springs = springsRef.current;
      const smoothed: Record<ModeId, number> = { work: 0, game: 0, study: 0 };

      for (const mode of ["work", "game", "study"] as ModeId[]) {
        springs[mode] = springStep(springs[mode], rawInfluence[mode], dt);
        smoothed[mode] = springs[mode].value;
      }

      const w = smoothed.work;
      const g = smoothed.game;
      const s = smoothed.study;
      store.setInfluences(w, g, s);

      // Camera target — very subtle (0.12× multiplier)
      const maxInf = Math.max(w, g, s);
      if (maxInf > 0.08) {
        const total = w + g + s || 1;
        const tx =
          (w * (cardPositions.work?.cx ?? 0) +
            g * (cardPositions.game?.cx ?? 0) +
            s * (cardPositions.study?.cx ?? 0)) /
          total;
        const ty =
          (w * (cardPositions.work?.cy ?? 0) +
            g * (cardPositions.game?.cy ?? 0) +
            s * (cardPositions.study?.cy ?? 0)) /
          total;
        const nx = (tx / window.innerWidth - 0.5) * 1.2;
        const ny = (-(ty / window.innerHeight) + 0.5) * 0.6;
        const push = maxInf * 1.2;
        store.setCameraTarget(nx, ny, push);
      } else {
        store.setCameraTarget(0, 0, 0);
      }
    },
    [],
  );

  return { onPointerMove };
}
