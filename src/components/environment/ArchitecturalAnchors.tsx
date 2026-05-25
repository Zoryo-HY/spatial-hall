import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSpatialStore } from "../../stores/spatialStore";
import {
  REAR_WALL,
  OVERHEAD_STRUCTURE,
  FLOOR_PLANE,
  ANCHOR_DISMISS_OPACITY,
} from "../../systems/spatialArchitecture";

function AnchorPlane({
  position,
  size,
  rotation,
  color,
  baseOpacity,
}: {
  position: [number, number, number];
  size: [number, number];
  rotation: [number, number, number];
  color: string;
  baseOpacity: number;
}) {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    if (!materialRef.current) return;
    const { worldPhase, worldTransitionProgress: phaseProgress } = useSpatialStore.getState();

    let targetOpacity = baseOpacity;

    if (worldPhase === "dismissing") {
      // Space closing in — anchors become more visible
      const d = ANCHOR_DISMISS_OPACITY;
      if (color === REAR_WALL.color) targetOpacity = d.rearWall;
      else if (color === OVERHEAD_STRUCTURE.color) targetOpacity = d.overhead;
      else if (color === FLOOR_PLANE.color) targetOpacity = d.floor;
    } else if (worldPhase === "awakening") {
      // Anchors recede back
      const d = ANCHOR_DISMISS_OPACITY;
      const elevated = color === REAR_WALL.color ? d.rearWall
        : color === OVERHEAD_STRUCTURE.color ? d.overhead
        : d.floor;
      targetOpacity = baseOpacity + (elevated - baseOpacity) * (1 - phaseProgress);
    }

    materialRef.current.opacity += (targetOpacity - materialRef.current.opacity) * 0.02;
  });

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        ref={materialRef}
        color={color}
        transparent
        opacity={baseOpacity}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function ArchitecturalAnchors() {
  return (
    <>
      <AnchorPlane
        position={REAR_WALL.position}
        size={REAR_WALL.size}
        rotation={REAR_WALL.rotation}
        color={REAR_WALL.color}
        baseOpacity={REAR_WALL.opacity}
      />
      <AnchorPlane
        position={OVERHEAD_STRUCTURE.position}
        size={OVERHEAD_STRUCTURE.size}
        rotation={OVERHEAD_STRUCTURE.rotation}
        color={OVERHEAD_STRUCTURE.color}
        baseOpacity={OVERHEAD_STRUCTURE.opacity}
      />
      <AnchorPlane
        position={FLOOR_PLANE.position}
        size={FLOOR_PLANE.size}
        rotation={FLOOR_PLANE.rotation}
        color={FLOOR_PLANE.color}
        baseOpacity={FLOOR_PLANE.opacity}
      />
    </>
  );
}
