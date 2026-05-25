import { create } from "zustand";
import type { SceneId } from "../types/scene";

interface AppState {
  currentScene: SceneId;
  isTransitioning: boolean;
  setScene: (scene: SceneId) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentScene: "main-hall",
  isTransitioning: false,
  setScene: (scene) => {
    set({ isTransitioning: true, currentScene: scene });
    setTimeout(() => set({ isTransitioning: false }), 800);
  },
}));
