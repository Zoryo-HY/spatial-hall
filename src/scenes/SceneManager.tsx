import { AnimatePresence } from "framer-motion";
import { useAppStore } from "../stores/appStore";
import { MainHall } from "./MainHall";

interface SceneManagerProps {
  uiVisible: boolean;
}

export function SceneManager({ uiVisible }: SceneManagerProps) {
  const currentScene = useAppStore((s) => s.currentScene);

  return (
    <AnimatePresence mode="wait">
      {currentScene === "main-hall" && (
        <MainHall key="main-hall" uiVisible={uiVisible} />
      )}
    </AnimatePresence>
  );
}
