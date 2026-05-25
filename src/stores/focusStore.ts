import { create } from "zustand";
import type { ModeId } from "./spatialStore";

interface FocusState {
  activeMode: ModeId | null;
  setMode: (mode: ModeId | null) => void;
  clearFocus: () => void;
}

export const useFocusStore = create<FocusState>((set) => ({
  activeMode: null,
  setMode: (mode) => set({ activeMode: mode }),
  clearFocus: () => set({ activeMode: null }),
}));
