export type Mode = "work" | "game" | "study";

export interface ModeConfig {
  id: Mode;
  label: string;
  description: string;
  accentColor: string;
  // Environment response when this mode has focus
  envHue: number;
  envSpeed: number;
  envSaturation: number;
  icon: string;
}

export const MODES: ModeConfig[] = [
  {
    id: "work",
    label: "Work",
    description: "Deep Focus",
    accentColor: "#8b9dc3",
    envHue: 220,
    envSpeed: 0.7,
    envSaturation: -0.2,
    icon: "◇",
  },
  {
    id: "game",
    label: "Game",
    description: "Enter Arena",
    accentColor: "#c8a96e",
    envHue: 45,
    envSpeed: 1.4,
    envSaturation: 0.3,
    icon: "◆",
  },
  {
    id: "study",
    label: "Study",
    description: "Knowledge Space",
    accentColor: "#7eb8a0",
    envHue: 160,
    envSpeed: 0.5,
    envSaturation: -0.1,
    icon: "◈",
  },
];
