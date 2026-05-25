import { useEffect, useRef, useState, useCallback } from "react";
import { useSpatialStore, type BootPhase } from "../stores/spatialStore";

const PHASES: Array<{ phase: BootPhase; duration: number }> = [
  { phase: "dark", duration: 400 },
  { phase: "awakening", duration: 1400 },
  { phase: "settling", duration: 1000 },
  { phase: "active", duration: 0 },
];

export function useSystemBoot() {
  const startedRef = useRef(false);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const [uiVisible, setUiVisible] = useState(false);
  const { bootPhase, bootProgress, setBootPhase, setBootProgress } =
    useSpatialStore();

  const start = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    let elapsed = 0;
    let phaseIndex = 0;

    const tick = (timestamp: number) => {
      if (phaseIndex >= PHASES.length) return;

      const phase = PHASES[phaseIndex];
      const phaseProgress = Math.min(1, (timestamp - elapsed) / phase.duration);

      if (phaseProgress >= 1) {
        elapsed += phase.duration;
        phaseIndex++;
        if (phaseIndex < PHASES.length) {
          setBootPhase(PHASES[phaseIndex].phase);
          requestAnimationFrame(tick);
        } else {
          setBootPhase("active");
          setBootProgress(1);
          setOverlayOpacity(0);
          setUiVisible(true);
          useSpatialStore.getState().setSystemState("idle");
        }
        return;
      }

      setBootPhase(phase.phase);
      setBootProgress(phaseProgress);

      // Overlay fades: dark=1, awakening=1→0.4, settling=0.4→0
      if (phase.phase === "dark") {
        setOverlayOpacity(1);
      } else if (phase.phase === "awakening") {
        setOverlayOpacity(1 - phaseProgress * 0.6);
      } else if (phase.phase === "settling") {
        setOverlayOpacity(0.4 * (1 - phaseProgress));
      }

      if (phase.phase === "settling" && phaseProgress > 0.3) {
        setUiVisible(true);
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame((ts) => {
      elapsed = ts;
      tick(ts);
    });
  }, [setBootPhase, setBootProgress]);

  useEffect(() => {
    const id = setTimeout(start, 100);
    return () => clearTimeout(id);
  }, [start]);

  return { bootPhase, bootProgress, overlayOpacity, uiVisible };
}
