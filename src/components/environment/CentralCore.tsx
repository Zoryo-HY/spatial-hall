import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSpatialStore } from "../../stores/spatialStore";
import { composeEnvironment } from "../../systems/environmentComposer";
import type { RingArchitecture } from "../../systems/spatialArchitecture";

interface RingMesh {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  tiltAxis: THREE.Vector3;
  baseY: number;
}

export function CentralCore() {
  const groupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<RingMesh[]>([]);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const elapsedRef = useRef(0);
  const currentRingCountRef = useRef(0);

  // Build/reconcile rings when architecture changes
  useFrame((_, delta) => {
    elapsedRef.current += delta;

    const group = groupRef.current;
    if (!group) return;

    const store = useSpatialStore.getState();
    const env = composeEnvironment(
      store.currentWorldId,
      store.targetWorldId,
      store.worldPhase,
      store.worldTransitionProgress,
      store.calmBlend,
    );

    const arch: RingArchitecture = env.ringArchitecture;

    // Reconcile ring count
    if (ringsRef.current.length !== arch.count) {
      // Remove excess
      while (ringsRef.current.length > arch.count) {
        const removed = ringsRef.current.pop()!;
        removed.mesh.geometry.dispose();
        removed.material.dispose();
        group.remove(removed.mesh);
      }
      // Add new
      while (ringsRef.current.length < arch.count) {
        const idx = ringsRef.current.length;
        const geom = new THREE.TorusGeometry(
          arch.radii[idx] ?? 1.5,
          arch.thicknesses[idx] ?? 0.15,
          48,
          100,
        );
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(
            arch.baseColor[0],
            arch.baseColor[1],
            arch.baseColor[2],
          ),
          roughness: arch.roughness,
          metalness: arch.metalness,
          emissive: new THREE.Color(
            arch.baseColor[0],
            arch.baseColor[1],
            arch.baseColor[2],
          ),
          emissiveIntensity: 0.03,
        });
        const mesh = new THREE.Mesh(geom, mat);
        group.add(mesh);
        ringsRef.current.push({
          mesh,
          material: mat,
          tiltAxis: new THREE.Vector3(0, 1, 0),
          baseY: arch.yOffsets[idx] ?? 0,
        });
      }
      currentRingCountRef.current = arch.count;
    }

    // Update each ring
    const easedRotSpeed = env.coreRotationSpeed;
    const easedFloatAmp = env.coreFloatAmplitude;
    const easedEmissive = env.coreEmissiveIntensity;
    const [cr, cg, cb] = env.coreColorShift;
    const scaleTarget = env.coreScale;

    for (let i = 0; i < arch.count; i++) {
      const ring = ringsRef.current[i];
      if (!ring) continue;

      // Tilt axis from architecture
      const tilt = arch.tiltAxes[i] ?? [0, 1, 0];
      ring.tiltAxis.set(tilt[0], tilt[1], tilt[2]).normalize();

      // Rotation around tilt axis
      ring.mesh.rotateOnWorldAxis(ring.tiltAxis, delta * easedRotSpeed);

      // Float oscillation (using elapsed time, not Date.now())
      const inertiaY = easedFloatAmp > 0.001
        ? Math.sin(elapsedRef.current * 0.5 + i * 1.2) * easedFloatAmp
        : 0;
      const targetY = (arch.yOffsets[i] ?? 0) + inertiaY;
      ring.mesh.position.y += (targetY - ring.mesh.position.y) * 0.05;

      // Material
      ring.material.color.setRGB(cr, cg, cb);
      ring.material.roughness += (arch.roughness - ring.material.roughness) * 0.03;
      ring.material.metalness += (arch.metalness - ring.material.metalness) * 0.03;
      ring.material.emissiveIntensity +=
        (easedEmissive - ring.material.emissiveIntensity) * 0.04;
    }

    // Group scale
    const currentScale = group.scale.x;
    const newScale = currentScale + (scaleTarget - currentScale) * 0.015;
    group.scale.setScalar(newScale);

    // Group float (very slow)
    const floatY = easedFloatAmp > 0.001
      ? Math.sin(elapsedRef.current * 0.22) * 0.08
      : 0;
    group.position.y += (1.8 + floatY - group.position.y) * 0.02;

    // Slow yaw
    group.rotation.y += delta * 0.01;

    // Point light
    if (pointLightRef.current) {
      pointLightRef.current.intensity +=
        (env.lightPreset.corePointLightIntensity - pointLightRef.current.intensity) * 0.03;
      const lightColor = new THREE.Color(env.lightPreset.corePointLightColor);
      pointLightRef.current.color.lerp(lightColor, 0.03);
    }
  });

  return (
    <group ref={groupRef} position={[0, 1.8, -4.5]} scale={1.3}>
      <pointLight
        ref={pointLightRef}
        intensity={0.4}
        distance={3.5}
        color="#3a3a46"
        position={[0, 0.15, 0]}
      />
    </group>
  );
}
