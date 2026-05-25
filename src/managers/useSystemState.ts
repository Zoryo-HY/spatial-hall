import { useCallback, useRef, useEffect } from "react";
import { useSpatialStore, type ModeId } from "../stores/spatialStore";
import { useFocusStore } from "../stores/focusStore";
import {
  initiateWorldTransition,
  tickWorldSystem,
  notifyInteraction,
} from "../systems/spatialWorldSystem";

const IDLE_THRESHOLD = 8000;

export function useSystemState() {
  const idleCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const { systemState, activeModeId } = useSpatialStore();

  const activateMode = useCallback(
    (mode: ModeId) => {
      const store = useSpatialStore.getState();
      const currentActive = store.activeModeId;
      const currentWorld = store.currentWorldId;

      // Notify interaction (wakes from calm)
      notifyInteraction();
      store.markInteraction();

      if (currentActive === mode && currentWorld === mode) {
        // Toggle off — transition back to idle world
        initiateWorldTransition(mode, null);
        useFocusStore.getState().clearFocus();
        return;
      }

      // Transition to new world
      initiateWorldTransition(currentWorld, mode);
    },
    [],
  );

  // Tick world system via RAF (outside Canvas, so can't use useFrame)
  useEffect(() => {
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(0.1, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      tickWorldSystem(delta);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Idle detection
  useEffect(() => {
    idleCheckRef.current = setInterval(() => {
      const s = useSpatialStore.getState();
      if (s.systemState !== "idle" && s.systemState !== "focused") return;
      const elapsed = Date.now() - s.lastInteraction;
      if (elapsed > IDLE_THRESHOLD && !s.isIdling) {
        useSpatialStore.setState({ isIdling: true });
      }
    }, 1000);

    return () => {
      if (idleCheckRef.current) clearInterval(idleCheckRef.current);
    };
  }, []);

  return { systemState, activeModeId, activateMode };
}
