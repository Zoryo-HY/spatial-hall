// ============================================================
// Spatial Architecture — immutable constants & deterministic layouts
// No React. No randomness. Every value is hand-authored.
// ============================================================

// --- Types --------------------------------------------------

export interface AnchorDef {
  position: [number, number, number];
  size: [number, number];
  rotation: [number, number, number];
  color: string;
  opacity: number;
}

export interface RingArchitecture {
  count: number;
  radii: number[];
  thicknesses: number[];
  yOffsets: number[];
  tiltAxes: [number, number, number][];
  baseSpeed: number;
  roughness: number;
  metalness: number;
  baseColor: [number, number, number];
}

export interface SlabDef {
  position: [number, number, number];
  size: [number, number];
  rotation: [number, number, number];
}

export interface SlabLayout {
  slabs: SlabDef[];
  clusters: Array<{
    slabIndices: number[];
    direction: [number, number, number];
    speed: number;
  }>;
  colorShift: [number, number, number];
  baseOpacity: number;
}

export interface LightPreset {
  ambientColor: string;
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  corePointLightIntensity: number;
  corePointLightColor: string;
  airLightIntensity: number;
  airLightColor: string;
}

// --- Architectural Anchors (the BUILDING — never move, never animate) ---

export const REAR_WALL: AnchorDef = {
  position: [0, 0, -11],
  size: [24, 16],
  rotation: [-0.08, 0, 0],
  color: "#06060e",
  opacity: 0.06,
};

export const OVERHEAD_STRUCTURE: AnchorDef = {
  position: [0, 7.5, -5],
  size: [20, 8],
  rotation: [-0.35, 0, 0],
  color: "#040408",
  opacity: 0.04,
};

export const FLOOR_PLANE: AnchorDef = {
  position: [0, -5.5, -2],
  size: [22, 8],
  rotation: [0.55, 0, 0],
  color: "#060610",
  opacity: 0.035,
};

// Anchor opacity during transition phases
export const ANCHOR_DISMISS_OPACITY = {
  rearWall: 0.10,
  overhead: 0.07,
  floor: 0.06,
};

// --- Ring Architectures (per world) ---

const RING_IDLE: RingArchitecture = {
  count: 6,
  radii:       [2.3, 2.1, 1.9, 1.7, 1.5, 1.3],
  thicknesses: [0.14, 0.15, 0.16, 0.15, 0.14, 0.12],
  yOffsets:    [0, 0.14, 0.28, 0.42, 0.56, 0.70],
  tiltAxes: [
    [0, 1, 0],
    [0.04, 1, 0.02],
    [-0.03, 1, -0.01],
    [0.02, 1, -0.03],
    [-0.05, 1, 0.04],
    [0, 1, 0],
  ],
  baseSpeed: 0.025,
  roughness: 0.55,
  metalness: 0.45,
  baseColor: [0.18, 0.18, 0.22],
};

const RING_WORK: RingArchitecture = {
  count: 7,
  radii:       [2.4, 2.2, 2.0, 1.85, 1.7, 1.55, 1.4],
  thicknesses: [0.14, 0.15, 0.16, 0.18, 0.16, 0.15, 0.14],
  yOffsets:    [-0.12, -0.02, 0.08, 0.18, 0.28, 0.38, 0.48],
  tiltAxes: [
    [0, 1, 0],
    [0.02, 1, 0.01],
    [-0.01, 1, -0.02],
    [0, 1, 0],
    [0.01, 1, -0.01],
    [-0.02, 1, 0.02],
    [0, 1, 0],
  ],
  baseSpeed: 0.018,
  roughness: 0.45,
  metalness: 0.55,
  baseColor: [0.16, 0.17, 0.22],
};

const RING_GAME: RingArchitecture = {
  count: 5,
  radii:       [2.5, 2.2, 1.9, 1.6, 1.3],
  thicknesses: [0.18, 0.20, 0.22, 0.20, 0.16],
  yOffsets:    [-0.20, -0.05, 0.15, 0.35, 0.55],
  tiltAxes: [
    [0.06, 1, 0.04],
    [-0.04, 1, -0.06],
    [0.08, 1, -0.03],
    [-0.07, 1, 0.05],
    [0.03, 1, -0.02],
  ],
  baseSpeed: 0.038,
  roughness: 0.4,
  metalness: 0.6,
  baseColor: [0.20, 0.18, 0.15],
};

const RING_STUDY: RingArchitecture = {
  count: 6,
  radii:       [2.4, 2.15, 1.9, 1.65, 1.4, 1.2],
  thicknesses: [0.12, 0.13, 0.14, 0.13, 0.12, 0.10],
  yOffsets:    [-0.25, -0.10, 0.08, 0.26, 0.44, 0.62],
  tiltAxes: [
    [0.01, 1, 0.01],
    [-0.02, 1, -0.01],
    [0.03, 1, 0.02],
    [-0.01, 1, -0.03],
    [0.02, 1, 0.01],
    [0, 1, 0],
  ],
  baseSpeed: 0.015,
  roughness: 0.55,
  metalness: 0.4,
  baseColor: [0.17, 0.19, 0.20],
};

export const RING_ARCHITECTURES = {
  idle: RING_IDLE,
  work: RING_WORK,
  game: RING_GAME,
  study: RING_STUDY,
} as const;

// --- Slab Layouts (deterministic, hand-authored, zero random) ---

const SLABS_IDLE: SlabLayout = {
  slabs: [
    // Cluster 0 — left-upper grouping
    { position: [-3.5, 1.8, -4.5], size: [2.0, 0.8], rotation: [0.1, 0.3, 0.05] },
    { position: [-4.0, 0.6, -5.0], size: [1.5, 1.2], rotation: [-0.05, 0.4, -0.1] },
    { position: [-2.8, 2.5, -4.0], size: [2.5, 0.5], rotation: [0.15, -0.2, 0] },
    { position: [-4.5, -0.3, -5.5], size: [1.8, 1.0], rotation: [-0.1, 0.5, 0.08] },
    // Cluster 1 — right-lower grouping
    { position: [3.2, -0.8, -5.5], size: [2.2, 0.9], rotation: [-0.08, -0.35, -0.05] },
    { position: [4.0, 0.4, -5.0], size: [1.6, 1.3], rotation: [0.05, -0.4, 0.1] },
    { position: [2.8, -1.8, -6.0], size: [2.8, 0.6], rotation: [-0.12, -0.25, 0] },
    { position: [4.5, -0.6, -4.5], size: [1.4, 1.1], rotation: [0.08, -0.45, -0.06] },
    { position: [3.5, 1.5, -4.0], size: [1.7, 0.7], rotation: [0.02, -0.3, 0.04] },
    // Cluster 2 — central deep
    { position: [-0.5, 0.8, -7.0], size: [3.0, 0.8], rotation: [0, 0.05, 0] },
    { position: [0.3, -0.5, -7.5], size: [2.5, 1.0], rotation: [0.03, -0.08, 0.02] },
    { position: [-1.0, 1.5, -6.5], size: [1.8, 1.2], rotation: [-0.02, 0.1, -0.03] },
    { position: [0.8, -1.2, -8.0], size: [3.2, 0.7], rotation: [0.05, -0.03, 0.01] },
    { position: [0, 2.0, -6.0], size: [2.0, 0.6], rotation: [-0.04, 0, 0] },
  ],
  clusters: [
    { slabIndices: [0, 1, 2, 3], direction: [0.02, -0.01, 0.01], speed: 0.015 },
    { slabIndices: [4, 5, 6, 7, 8], direction: [-0.02, 0.01, -0.01], speed: 0.015 },
    { slabIndices: [9, 10, 11, 12, 13], direction: [0, 0.005, -0.02], speed: 0.008 },
  ],
  colorShift: [1, 1, 1],
  baseOpacity: 0.026,
};

const SLABS_WORK: SlabLayout = {
  slabs: [
    // Cluster 0 — symmetrical left
    { position: [-3.0, 1.5, -4.0], size: [1.8, 1.0], rotation: [0.05, 0.2, 0.02] },
    { position: [-3.5, 0.5, -4.5], size: [2.0, 0.8], rotation: [-0.03, 0.25, -0.04] },
    { position: [-2.5, 2.2, -3.5], size: [1.5, 0.6], rotation: [0.08, 0.15, 0] },
    { position: [-4.0, -0.3, -5.0], size: [2.2, 0.7], rotation: [-0.06, 0.3, 0.05] },
    { position: [-2.8, -0.8, -4.8], size: [1.6, 1.1], rotation: [0.02, 0.2, -0.03] },
    // Cluster 1 — symmetrical right (mirror of cluster 0)
    { position: [3.0, 1.5, -4.0], size: [1.8, 1.0], rotation: [0.05, -0.2, -0.02] },
    { position: [3.5, 0.5, -4.5], size: [2.0, 0.8], rotation: [-0.03, -0.25, 0.04] },
    { position: [2.5, 2.2, -3.5], size: [1.5, 0.6], rotation: [0.08, -0.15, 0] },
    { position: [4.0, -0.3, -5.0], size: [2.2, 0.7], rotation: [-0.06, -0.3, -0.05] },
    { position: [2.8, -0.8, -4.8], size: [1.6, 1.1], rotation: [0.02, -0.2, 0.03] },
    // Cluster 2 — center tight
    { position: [-0.3, 0.3, -6.0], size: [2.5, 0.6], rotation: [0, 0, 0] },
    { position: [0.3, -0.3, -6.5], size: [2.5, 0.6], rotation: [0, 0, 0] },
    { position: [0, 1.0, -5.5], size: [1.8, 0.5], rotation: [0.01, 0.05, 0] },
    { position: [0, -1.0, -7.0], size: [2.8, 0.5], rotation: [-0.01, -0.03, 0] },
    { position: [0, 0, -6.0], size: [3.0, 0.4], rotation: [0, 0, 0] },
  ],
  clusters: [
    { slabIndices: [0, 1, 2, 3, 4], direction: [0.01, 0.005, 0], speed: 0.008 },
    { slabIndices: [5, 6, 7, 8, 9], direction: [-0.01, 0.005, 0], speed: 0.008 },
    { slabIndices: [10, 11, 12, 13, 14], direction: [0, -0.003, -0.01], speed: 0.005 },
  ],
  colorShift: [0.7, 0.75, 0.85],
  baseOpacity: 0.024,
};

const SLABS_GAME: SlabLayout = {
  slabs: [
    // Cluster 0 — left side corridor
    { position: [-4.5, 1.0, -3.5], size: [2.5, 1.0], rotation: [0.1, 0.5, 0.08] },
    { position: [-5.0, -0.2, -4.0], size: [2.0, 1.4], rotation: [-0.08, 0.55, -0.1] },
    { position: [-3.8, 2.0, -3.0], size: [1.8, 0.8], rotation: [0.12, 0.4, 0.05] },
    { position: [-5.5, -1.0, -4.5], size: [2.8, 0.9], rotation: [-0.15, 0.6, 0.1] },
    // Cluster 1 — right side corridor
    { position: [4.5, 1.0, -3.5], size: [2.5, 1.0], rotation: [0.1, -0.5, -0.08] },
    { position: [5.0, -0.2, -4.0], size: [2.0, 1.4], rotation: [-0.08, -0.55, 0.1] },
    { position: [3.8, 2.0, -3.0], size: [1.8, 0.8], rotation: [0.12, -0.4, -0.05] },
    { position: [5.5, -1.0, -4.5], size: [2.8, 0.9], rotation: [-0.15, -0.6, -0.1] },
    // Cluster 2 — forward-pressing center
    { position: [-0.8, 0.5, -3.0], size: [3.5, 1.0], rotation: [0.02, 0.1, 0] },
    { position: [0.6, -0.8, -3.5], size: [3.0, 1.2], rotation: [-0.03, -0.08, 0.02] },
    { position: [0, 1.8, -2.5], size: [2.5, 0.7], rotation: [0.05, 0, 0] },
    { position: [-0.3, -1.5, -4.0], size: [4.0, 0.8], rotation: [-0.05, 0.05, -0.01] },
    { position: [0.3, 0, -2.8], size: [2.0, 1.5], rotation: [0, 0.03, 0] },
  ],
  clusters: [
    { slabIndices: [0, 1, 2, 3], direction: [0.03, -0.02, 0.04], speed: 0.025 },
    { slabIndices: [4, 5, 6, 7], direction: [-0.03, -0.02, 0.04], speed: 0.025 },
    { slabIndices: [8, 9, 10, 11, 12], direction: [0, 0.01, 0.05], speed: 0.020 },
  ],
  colorShift: [0.9, 0.78, 0.7],
  baseOpacity: 0.030,
};

const SLABS_STUDY: SlabLayout = {
  slabs: [
    // Cluster 0 — left, widely spaced
    { position: [-5.0, 1.5, -5.0], size: [1.8, 1.0], rotation: [0.03, 0.15, 0.02] },
    { position: [-4.0, -0.5, -6.0], size: [2.0, 0.7], rotation: [-0.02, 0.2, -0.01] },
    { position: [-5.5, 0, -6.5], size: [1.5, 1.2], rotation: [0.05, 0.25, 0.03] },
    // Cluster 1 — right, widely spaced
    { position: [5.0, 1.5, -5.0], size: [1.8, 1.0], rotation: [0.03, -0.15, -0.02] },
    { position: [4.0, -0.5, -6.0], size: [2.0, 0.7], rotation: [-0.02, -0.2, 0.01] },
    { position: [5.5, 0, -6.5], size: [1.5, 1.2], rotation: [0.05, -0.25, -0.03] },
    // Cluster 2 — deep background, very sparse
    { position: [-1.5, 2.0, -8.0], size: [2.5, 0.6], rotation: [0, 0.05, 0] },
    { position: [1.5, 2.0, -8.0], size: [2.5, 0.6], rotation: [0, -0.05, 0] },
    { position: [0, -1.0, -8.5], size: [3.0, 0.5], rotation: [0.02, 0, 0.01] },
    { position: [-2.0, -1.5, -7.5], size: [1.6, 0.8], rotation: [-0.01, 0.08, -0.02] },
    { position: [2.0, -1.5, -7.5], size: [1.6, 0.8], rotation: [-0.01, -0.08, 0.02] },
    { position: [0, 0.5, -9.0], size: [3.5, 0.4], rotation: [0, 0, 0] },
  ],
  clusters: [
    { slabIndices: [0, 1, 2], direction: [0.005, 0.002, -0.005], speed: 0.006 },
    { slabIndices: [3, 4, 5], direction: [-0.005, 0.002, -0.005], speed: 0.006 },
    { slabIndices: [6, 7, 8, 9, 10, 11], direction: [0, 0.003, -0.008], speed: 0.004 },
  ],
  colorShift: [0.7, 0.85, 0.8],
  baseOpacity: 0.022,
};

export const SLAB_LAYOUTS = {
  idle: SLABS_IDLE,
  work: SLABS_WORK,
  game: SLABS_GAME,
  study: SLABS_STUDY,
} as const;

// --- Light Presets (per world) ---

const LIGHT_IDLE: LightPreset = {
  ambientColor: "#1a1a24",
  ambientIntensity: 0.15,
  fogColor: "#08080c",
  fogNear: 6,
  fogFar: 24,
  corePointLightIntensity: 0.4,
  corePointLightColor: "#3a3a46",
  airLightIntensity: 0.06,
  airLightColor: "#1a1a20",
};

const LIGHT_WORK: LightPreset = {
  ambientColor: "#181a24",
  ambientIntensity: 0.13,
  fogColor: "#080a10",
  fogNear: 5.5,
  fogFar: 22,
  corePointLightIntensity: 0.35,
  corePointLightColor: "#353545",
  airLightIntensity: 0.05,
  airLightColor: "#161820",
};

const LIGHT_GAME: LightPreset = {
  ambientColor: "#1c1a18",
  ambientIntensity: 0.16,
  fogColor: "#0a0908",
  fogNear: 5,
  fogFar: 26,
  corePointLightIntensity: 0.5,
  corePointLightColor: "#403830",
  airLightIntensity: 0.07,
  airLightColor: "#1c1814",
};

const LIGHT_STUDY: LightPreset = {
  ambientColor: "#181c1c",
  ambientIntensity: 0.14,
  fogColor: "#080c0c",
  fogNear: 7,
  fogFar: 28,
  corePointLightIntensity: 0.3,
  corePointLightColor: "#354040",
  airLightIntensity: 0.04,
  airLightColor: "#141818",
};

// --- Portal Offsets (architecturally fixed, asymmetric) ---

export const PORTAL_OFFSETS = [
  { yOffset: 0, zDepth: -10 },
  { yOffset: 8, zDepth: 0 },
  { yOffset: -2, zDepth: -20 },
] as const;

// --- Light Presets (per world) ---

export const LIGHT_PRESETS = {
  idle: LIGHT_IDLE,
  work: LIGHT_WORK,
  game: LIGHT_GAME,
  study: LIGHT_STUDY,
} as const;
