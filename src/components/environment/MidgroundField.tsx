import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSpatialStore } from "../../stores/spatialStore";
import { composeEnvironment } from "../../systems/environmentComposer";
import type { SlabLayout, SlabDef } from "../../systems/spatialArchitecture";

const BASE_COLORS = ["#1a1a24", "#1c1a24", "#1a1c24"];

function slabColor(def: SlabDef, colorShift: [number, number, number]): string {
  const hash = Math.abs(
    def.position[0] * 7 + def.position[1] * 13 + def.position[2] * 3
  );
  const idx = Math.floor(hash) % 3;
  const base = BASE_COLORS[idx];
  const r = parseInt(base.slice(1, 3), 16) / 255 * colorShift[0];
  const g = parseInt(base.slice(3, 5), 16) / 255 * colorShift[1];
  const b = parseInt(base.slice(5, 7), 16) / 255 * colorShift[2];
  return `#${Math.round(r * 255).toString(16).padStart(2, "0")}${Math.round(g * 255).toString(16).padStart(2, "0")}${Math.round(b * 255).toString(16).padStart(2, "0")}`;
}

export function MidgroundField() {
  const groupRef = useRef<THREE.Group>(null);
  const clusterGroupsRef = useRef<THREE.Group[]>([]);
  const slabMeshesRef = useRef<THREE.Mesh[]>([]);
  const slabMaterialsRef = useRef<THREE.MeshBasicMaterial[]>([]);
  const currentLayoutKeyRef = useRef<string>("idle");
  const initializedRef = useRef(false);

  // Build slabs deterministically from layout
  function buildFromLayout(layout: SlabLayout, colorShift: [number, number, number]) {
    const root = groupRef.current;
    if (!root) return;

    // Clear existing
    clusterGroupsRef.current.forEach((g) => {
      while (g.children.length > 0) {
        const child = g.children[0] as THREE.Mesh;
        child.geometry.dispose();
        (child.material as THREE.MeshBasicMaterial).dispose();
        g.remove(child);
      }
      root.remove(g);
    });
    clusterGroupsRef.current = [];
    slabMeshesRef.current = [];
    slabMaterialsRef.current = [];

    // Create cluster groups
    for (let ci = 0; ci < layout.clusters.length; ci++) {
      const clusterGroup = new THREE.Group();
      const cluster = layout.clusters[ci];
      clusterGroup.userData = {
        direction: new THREE.Vector3(...cluster.direction),
        speed: cluster.speed,
      };
      root.add(clusterGroup);
      clusterGroupsRef.current.push(clusterGroup);

      // Create slabs in cluster
      for (const slabIdx of cluster.slabIndices) {
        if (slabIdx >= layout.slabs.length) continue;
        const def = layout.slabs[slabIdx];
        const geom = new THREE.PlaneGeometry(def.size[0], def.size[1]);
        const mat = new THREE.MeshBasicMaterial({
          color: slabColor(def, colorShift),
          transparent: true,
          opacity: layout.baseOpacity,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.set(...def.position);
        mesh.rotation.set(...def.rotation);
        mesh.userData = {
          targetPosition: new THREE.Vector3(...def.position),
          targetRotation: new THREE.Euler(...def.rotation),
          targetSize: [def.size[0], def.size[1]] as [number, number],
        };
        clusterGroup.add(mesh);
        slabMeshesRef.current.push(mesh);
        slabMaterialsRef.current.push(mat);
      }
    }
  }

  useFrame(() => {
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

    const layout = env.slabLayout;
    const layoutKey = store.currentWorldId ?? "idle";

    // Rebuild when layout changes
    if (!initializedRef.current || currentLayoutKeyRef.current !== layoutKey) {
      buildFromLayout(layout, env.midgroundColorShift);
      currentLayoutKeyRef.current = layoutKey;
      initializedRef.current = true;
      return;
    }

    const driftSpeed = env.midgroundDriftSpeed;
    const targetOpacity = env.midgroundOpacity;

    // Animate cluster groups
    for (let ci = 0; ci < clusterGroupsRef.current.length; ci++) {
      const cg = clusterGroupsRef.current[ci];
      if (!cg) continue;

      const cluster = layout.clusters[ci];
      if (!cluster) continue;

      // Update drift direction and speed
      const dir = cg.userData.direction as THREE.Vector3;
      dir.set(...cluster.direction);
      cg.userData.speed = cluster.speed;

      // Drift
      const speed = driftSpeed;
      cg.position.x += dir.x * speed;
      cg.position.y += dir.y * speed;
      cg.position.z += dir.z * speed;

      // Wrap around when drifting too far
      if (Math.abs(cg.position.x) > 8) cg.position.x *= -0.8;
      if (Math.abs(cg.position.y) > 5) cg.position.y *= -0.8;
    }

    // Lerp individual slab positions toward target
    for (let i = 0; i < slabMeshesRef.current.length; i++) {
      const mesh = slabMeshesRef.current[i];
      const mat = slabMaterialsRef.current[i];
      if (!mesh) continue;

      const targetPos = mesh.userData.targetPosition as THREE.Vector3;
      const targetRot = mesh.userData.targetRotation as THREE.Euler;
      const targetSize = mesh.userData.targetSize as [number, number];

      // Lerp toward target (architectural reconfiguration)
      mesh.position.lerp(targetPos, 0.02);
      mesh.rotation.x += (targetRot.x - mesh.rotation.x) * 0.02;
      mesh.rotation.y += (targetRot.y - mesh.rotation.y) * 0.02;
      mesh.rotation.z += (targetRot.z - mesh.rotation.z) * 0.02;

      // Update geometry if size changed significantly
      const currentScale = mesh.scale;
      if (targetSize) {
        const sx = targetSize[0] / (mesh.geometry as THREE.PlaneGeometry).parameters.width;
        const sy = targetSize[1] / (mesh.geometry as THREE.PlaneGeometry).parameters.height;
        currentScale.x += (sx - currentScale.x) * 0.02;
        currentScale.y += (sy - currentScale.y) * 0.02;
      }

      if (mat) {
        mat.opacity += (targetOpacity - mat.opacity) * 0.02;
      }
    }
  });

  return <group ref={groupRef} />;
}
