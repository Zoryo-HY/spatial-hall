import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import type { ModeConfig } from "../../types/mode";
import { useSpatialStore } from "../../stores/spatialStore";

interface SpatialPortalProps {
  config: ModeConfig;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  visible: boolean;
  yOffset: number;
  zDepth: number;
}

export function SpatialPortal({
  config,
  index,
  isActive,
  onSelect,
  visible,
  yOffset,
  zDepth,
}: SpatialPortalProps) {
  const portalRef = useRef<HTMLButtonElement>(null);
  const depthPhaseRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const proximityRef = useRef(0);
  const [, setTick] = useState(0);

  // Register card position for cursor influence
  useEffect(() => {
    const el = portalRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      useSpatialStore
        .getState()
        .registerCardPosition(config.id, rect.left + rect.width / 2, rect.top + rect.height / 2);
    };
    update();
    const timer = setInterval(update, 500);
    window.addEventListener("resize", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", update);
    };
  }, [config.id]);

  // Track cursor proximity to this portal
  const updateProximity = useCallback(
    (clientX: number, clientY: number) => {
      const el = portalRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      // Clamp 0-400px range to 0-1 proximity (closer = higher)
      proximityRef.current = Math.max(0, 1 - dist / 400);
    },
    [],
  );

  // RAF-based depth animation + global mousemove for proximity
  useEffect(() => {
    let last = performance.now();

    const onMouseMove = (e: MouseEvent) => {
      updateProximity(e.clientX, e.clientY);
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      const store = useSpatialStore.getState();
      const calmBlend = store.calmBlend;
      const isFocused = isActive && (store.systemState === "focused" || store.systemState === "focusing");

      // Flow speed: proximity increases flow, calm near-freezes it
      const proximity = proximityRef.current;
      const baseSpeed = isFocused ? 2.0 : 0.5 + proximity * 0.8;
      const calmMul = 1 - calmBlend * 0.99;
      const flowSpeed = baseSpeed * calmMul;

      depthPhaseRef.current += dt * flowSpeed * 0.5;
      if (depthPhaseRef.current > Math.PI * 2) {
        depthPhaseRef.current -= Math.PI * 2;
      }
      setTick((t) => t + 1);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [isActive, updateProximity]);

  const ownershipBlend = useSpatialStore((s) => s.ownershipBlend);
  const systemState = useSpatialStore((s) => s.systemState);
  const calmBlend = useSpatialStore((s) => s.calmBlend);
  const isFocused = isActive && (systemState === "focused" || systemState === "focusing");

  // Cursor proximity shifts the depth shadow
  const proximity = proximityRef.current;
  const flowPhase = depthPhaseRef.current;
  const shadowY = 35 + Math.sin(flowPhase) * 22 - proximity * 15;

  // Border: barely visible, slightly more when cursor nearby or active
  const borderAlpha = 0.025 + proximity * 0.025 + (isFocused ? 0.03 : 0);
  const borderColor = isFocused
    ? `rgba(${config.id === "work" ? "140,150,180" : config.id === "game" ? "180,160,130" : "140,170,155"},${borderAlpha})`
    : `rgba(255,255,255,${borderAlpha})`;

  // Inner depth gradient — proximity deepens the center
  const centerDark = 0.93 + proximity * 0.04 + (isFocused ? 0.03 : 0);
  const edgeAlpha = 0.12 + proximity * 0.06 + (isFocused ? 0.04 : 0);

  const depthGradient = `
    radial-gradient(ellipse at 50% ${shadowY}%,
      rgba(20,22,30,${edgeAlpha}) 0%,
      rgba(8,8,12,0.7) 45%,
      rgba(2,2,6,${centerDark}) 80%
    )
  `;

  // Active: void deepens further — becomes a passage
  const activeDepth = isFocused
    ? `
      radial-gradient(ellipse at 50% ${shadowY}%,
        rgba(20,22,30,${edgeAlpha * 0.8}) 0%,
        rgba(6,6,10,0.75) 50%,
        rgba(1,1,4,0.99) 85%
      )
    `
    : depthGradient;

  // Label opacity — proximity + ownership boost
  const labelOpacity = 0.12 + ownershipBlend * 0.1 + proximity * 0.06;
  const calmLabelOpacity = labelOpacity * (1 - calmBlend * 0.6);

  return (
    <motion.button
      ref={portalRef}
      type="button"
      onClick={onSelect}
      data-mode={config.id}
      initial={{ opacity: 0, y: 50 + yOffset }}
      animate={visible ? { opacity: 1, y: yOffset } : { opacity: 0, y: 50 + yOffset }}
      transition={{
        delay: 0.8 + index * 0.25,
        duration: 1.0,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className="relative select-none cursor-pointer"
      style={{
        width: "280px",
        height: "180px",
        background: "transparent",
        border: `1px solid ${borderColor}`,
        borderRadius: "18px",
        transform: `translateZ(${zDepth}px)`,
        transition: "border-color 1.2s ease, transform 1.2s ease",
      }}
      whileHover={{
        scale: 1.006,
        transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] },
      }}
    >
      {/* Inner void */}
      <div className="absolute inset-[1px] rounded-[17px] overflow-hidden">
        <div
          className="absolute inset-0 transition-all duration-[1500ms]"
          style={{ background: activeDepth }}
        />

        {/* Top-down light leak */}
        <div
          className="absolute top-0 left-0 right-0 h-[1px]"
          style={{
            background: `linear-gradient(90deg, transparent 20%, rgba(255,255,255,${isFocused ? 0.05 : 0.015 + proximity * 0.015}) 50%, transparent 80%)`,
            opacity: 1 - calmBlend * 0.9,
          }}
        />
      </div>

      {/* Label */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full">
        <span
          className="font-system tracking-widest"
          style={{
            fontSize: "20px",
            color: `rgba(255,255,255,${calmLabelOpacity})`,
            fontWeight: 300,
            letterSpacing: "0.2em",
            transition: "color 1.2s ease",
          }}
        >
          {config.label}
        </span>
      </div>
    </motion.button>
  );
}
