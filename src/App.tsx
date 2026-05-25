import { motion, AnimatePresence } from "framer-motion";
import { SpaceBackground } from "./components/environment/SpaceBackground";
import { AmbientOverlay } from "./components/environment/AmbientOverlay";
import { SpatialField } from "./components/core/SpatialField";
import { SceneManager } from "./scenes/SceneManager";
import { useSystemBoot } from "./managers/useSystemBoot";

export default function App() {
  const { overlayOpacity, uiVisible, bootPhase } = useSystemBoot();

  return (
    <div className="relative w-screen h-screen bg-void overflow-hidden">
      {/* Layer 0: Living 3D Environment */}
      <SpaceBackground />

      {/* Layer 1: Scene content */}
      <div className="relative z-10 w-full h-full">
        <SceneManager uiVisible={uiVisible} />
      </div>

      {/* Layer 2: Ambient overlay (grain + vignette) */}
      <AmbientOverlay />

      {/* Layer 3: Spatial sensing field (invisible, tracks cursor) */}
      <SpatialField />

      {/* Layer 4: Boot sequence overlay */}
      <AnimatePresence>
        {bootPhase !== "active" && (
          <motion.div
            className="fixed inset-0 z-50 bg-[#050508] pointer-events-none"
            initial={{ opacity: 1 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
