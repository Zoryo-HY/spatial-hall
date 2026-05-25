import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { useCameraController } from "../../managers/useCameraController";
import { useSpatialStore } from "../../stores/spatialStore";
import { getPersonality } from "../../systems/worldPersonality";
import { CentralCore } from "./CentralCore";
import { MidgroundField } from "./MidgroundField";
import { ArchitecturalAnchors } from "./ArchitecturalAnchors";

function ResponsiveParticles() {
  const meshRef = useRef<THREE.Points>(null);
  const count = 320;

  const [positions, baseColors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 22;
      col[i * 3] = 0.78 + Math.random() * 0.22;
      col[i * 3 + 1] = 0.78 + Math.random() * 0.22;
      col[i * 3 + 2] = 0.78 + Math.random() * 0.22;
    }
    return [pos, col];
  }, []);

  const colorsRef = useRef(new Float32Array(count * 3));

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const { particleSpeed, particleHue, particleSaturation, particleOpacity } =
      useSpatialStore.getState();

    mesh.rotation.y += delta * 0.018 * particleSpeed;
    mesh.rotation.x += delta * 0.007 * particleSpeed;

    const colors = colorsRef.current;
    const hueRad = (particleHue * Math.PI) / 180;
    const sat = particleSaturation;

    for (let i = 0; i < count; i++) {
      const r = baseColors[i * 3];
      const g = baseColors[i * 3 + 1];
      const b = baseColors[i * 3 + 2];

      if (Math.abs(sat) < 0.01 && Math.abs(particleHue) < 1) {
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      } else {
        const gray = r * 0.299 + g * 0.587 + b * 0.114;
        const blendR = gray + sat * Math.cos(hueRad) * 1.2;
        const blendG = gray + sat * Math.cos(hueRad - 2.094) * 1.2;
        const blendB = gray + sat * Math.cos(hueRad + 2.094) * 1.2;
        const ownershipBlend = useSpatialStore.getState().ownershipBlend;
        const lerpFactor = 0.02 + ownershipBlend * 0.08;
        colors[i * 3] = r + (blendR - r) * lerpFactor;
        colors[i * 3 + 1] = g + (blendG - g) * lerpFactor;
        colors[i * 3 + 2] = b + (blendB - b) * lerpFactor;
      }
    }

    (mesh.geometry as THREE.BufferGeometry).setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3),
    );

    (mesh.material as THREE.PointsMaterial).opacity +=
      (particleOpacity - (mesh.material as THREE.PointsMaterial).opacity) * 0.04;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={baseColors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        vertexColors
        sizeAttenuation
        transparent
        opacity={0.35}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function DistantGrid() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const { particleSpeed } = useSpatialStore.getState();
    meshRef.current.rotation.y += delta * 0.01 * particleSpeed;
  });

  return (
    <mesh ref={meshRef} position={[0, -5, -10]} rotation={[1.3, 0, 0]}>
      <planeGeometry args={[36, 36, 24, 24]} />
      <meshBasicMaterial
        color="#1a1a2e"
        wireframe
        transparent
        opacity={0.06}
        depthWrite={false}
      />
    </mesh>
  );
}

function CentralGlow() {
  const { cameraTargetX, cameraTargetY, ownershipBlend } = useSpatialStore();

  return (
    <mesh position={[cameraTargetX * 12, -cameraTargetY * 6, -1]} scale={[6, 6, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uOpacity: { value: 0.03 + ownershipBlend * 0.05 } }}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          uniform float uOpacity;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float alpha = smoothstep(1.0, 0.0, d) * uOpacity;
            gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
          }
        `}
      />
    </mesh>
  );
}

function BootGlow() {
  const { bootProgress } = useSpatialStore();

  if (bootProgress >= 1) return null;

  return (
    <mesh position={[0, 0, -2]}>
      <planeGeometry args={[20, 20]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uProgress: { value: bootProgress } }}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          uniform float uProgress;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float alpha = smoothstep(1.0, 0.0, d) * (1.0 - uProgress) * 0.07;
            gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
          }
        `}
      />
    </mesh>
  );
}

function AirLight() {
  const ref = useRef<THREE.PointLight>(null);

  useFrame(() => {
    if (!ref.current) return;
    const { currentWorldId } = useSpatialStore.getState();
    const personality = currentWorldId ? getPersonality(currentWorldId) : getPersonality("idle");
    const lp = personality.lightPreset;
    ref.current.intensity += (lp.airLightIntensity - ref.current.intensity) * 0.02;
    ref.current.color.lerp(new THREE.Color(lp.airLightColor), 0.02);
  });

  return (
    <pointLight
      ref={ref}
      position={[0, 0.5, 6]}
      intensity={0.06}
      distance={15}
      color="#1a1a20"
    />
  );
}

function WorldFog() {
  // Fog is set at Canvas level from world personality via EnvironmentCore
  return null;
}

function SceneContent() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useCameraController();

  return (
    <>
      {/* L0: Architectural anchors — the BUILDING */}
      <ArchitecturalAnchors />

      {/* L1: Distant background */}
      <ResponsiveParticles />
      <DistantGrid />

      {/* L2: Midground architectural slabs */}
      {ready && <MidgroundField />}

      {/* L3: Central spatial anchor */}
      {ready && <CentralCore />}

      {/* L4: Atmosphere */}
      <CentralGlow />
      <AirLight />
      <BootGlow />
      <WorldFog />
    </>
  );
}

export function EnvironmentCore() {
  const currentWorldId = useSpatialStore((s) => s.currentWorldId);
  const personality = currentWorldId ? getPersonality(currentWorldId) : getPersonality("idle");
  const lp = personality.lightPreset;

  return (
    <div className="fixed inset-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 48 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ background: "transparent" }}
      >
        <fog attach="fog" args={[lp.fogColor, lp.fogNear, lp.fogFar]} />
        <SceneContent />
        <ambientLight intensity={lp.ambientIntensity} color={lp.ambientColor} />
      </Canvas>
    </div>
  );
}
