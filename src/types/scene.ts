export type SceneId = "main-hall";

export interface SceneProps {
  onNavigate?: (scene: SceneId) => void;
}
