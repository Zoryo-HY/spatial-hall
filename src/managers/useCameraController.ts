import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useSpatialStore } from "../stores/spatialStore";
import { getPersonality } from "../systems/worldPersonality";

/**
 * Camera as human presence — NOT a cinematic drone.
 * Only two movements:
 *   1. Asymmetric breathing (z-axis)
 *   2. Subtle cursor response (0.12× multiplier)
 *
 * No lateral drift. No head motion. No gaze wandering. No blink.
 * A person standing still, breathing quietly.
 */
export function useCameraController() {
  const camera = useThree((s) => s.camera);
  const settledRef = useRef({ x: 0, y: 0, z: 5.5 });
  const breathTimeRef = useRef(0);

  // Asymmetric breathing model
  // Inhale 1.8s (z-forward), exhale 2.4s (z-back), total cycle 4.2s
  const CYCLE = 4.2;
  const INHALE_RATIO = 1.8 / CYCLE; // 0.4286

  useFrame((_, delta) => {
    const s = useSpatialStore.getState();
    const {
      cameraTargetX,
      cameraTargetY,
      cameraPushIn,
      systemState,
      bootProgress,
      currentWorldId,
      calmBlend,
    } = s;

    // --- Boot sequence ---
    if (systemState === "booting") {
      const bootZ = 8 + (1 - bootProgress) * 5;
      settledRef.current.z += (bootZ - settledRef.current.z) * 0.03;
      camera.position.set(0, 0, settledRef.current.z);
      camera.lookAt(0, 0.3, 0);
      return;
    }

    // --- Determine breathing amplitude and base Z ---
    const personality = currentWorldId ? getPersonality(currentWorldId) : getPersonality("idle");
    const baseZ = personality.cameraDistance;
    const rawBreathingAmp = personality.breathingAmplitude;

    // Calm reduces breathing
    const breathingAmp = rawBreathingAmp * (1 - calmBlend) + 0.008 * calmBlend;

    // --- Asymmetric breathing ---
    breathTimeRef.current += delta;
    const phase = (breathTimeRef.current % CYCLE) / CYCLE;

    let breathZ: number;
    if (phase < INHALE_RATIO) {
      // Inhale: z moves forward (toward viewer)
      breathZ = Math.sin((phase / INHALE_RATIO) * Math.PI) * breathingAmp;
    } else {
      // Exhale: z moves back
      const exhalePhase = (phase - INHALE_RATIO) / (1 - INHALE_RATIO);
      breathZ = Math.sin((1 - exhalePhase) * Math.PI) * -breathingAmp;
    }

    // --- Cursor response (very subtle, 0.12×) ---
    const cursorX = cameraTargetX * 0.12;
    const cursorY = cameraTargetY * 0.12;
    const cursorZ = cameraPushIn * 0.12;

    // --- Target position ---
    const targetX = cursorX;
    const targetY = cursorY;
    const targetZ = baseZ + breathZ + cursorZ;

    // --- Inertial settling (not spring) ---
    const lerp = 1 - Math.exp(-1.8 * delta);
    const r = settledRef.current;
    r.x += (targetX - r.x) * lerp;
    r.y += (targetY - r.y) * lerp;
    r.z += (targetZ - r.z) * lerp;

    camera.position.set(r.x, r.y, r.z);
    camera.lookAt(0, 0.3, 0);
  });
}
