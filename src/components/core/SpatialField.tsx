import { useEffect, useRef } from "react";
import { useSpatialFocus } from "../../managers/useSpatialFocus";
import { useSpatialStore } from "../../stores/spatialStore";

/**
 * SpatialField — the invisible sensing layer.
 *
 * Renders nothing visually. Tracks cursor position across the entire viewport
 * and feeds it into the spatial focus system, which in turn drives the
 * 3D environment, camera behavior, and UI responsiveness.
 */
export function SpatialField() {
  const { onPointerMove } = useSpatialFocus();
  const rafRef = useRef<number | null>(null);
  const latestRef = useRef({ x: 0, y: 0 });

  // Register card positions on mount by measuring DOM
  useEffect(() => {
    const measure = () => {
      const register = useSpatialStore.getState().registerCardPosition;
      const modes = ["work", "game", "study"] as const;
      for (const mode of modes) {
        const el = document.querySelector(`[data-mode="${mode}"]`);
        if (el) {
          const rect = el.getBoundingClientRect();
          register(mode, rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      }
    };

    measure();
    const timer = setInterval(measure, 500);
    window.addEventListener("resize", measure);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    // Throttled RAF loop — fires onPointerMove at ~60fps with latest coords
    const handleMouse = (e: MouseEvent) => {
      latestRef.current = { x: e.clientX, y: e.clientY };
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          onPointerMove(latestRef.current.x, latestRef.current.y);
          rafRef.current = null;
        });
      }
    };

    window.addEventListener("mousemove", handleMouse, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouse);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [onPointerMove]);

  return null;
}
