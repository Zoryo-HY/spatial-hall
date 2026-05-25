import { motion } from "framer-motion";
import { ModeSelector } from "../components/core/ModeSelector";
import { useSystemState } from "../managers/useSystemState";

interface MainHallProps {
  uiVisible: boolean;
}

export function MainHall({ uiVisible }: MainHallProps) {
  const { activateMode } = useSystemState();

  return (
    <motion.main
      className="relative w-full h-full bg-transparent overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div
        className="relative w-full h-full"
        style={{
          perspective: "1400px",
          perspectiveOrigin: "50% 42%",
        }}
      >
        {/* Core is now in R3F, portals are the only UI elements */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="mt-[340px]">
            <ModeSelector visible={uiVisible} onActivateMode={activateMode} />
          </div>
        </div>
      </div>
    </motion.main>
  );
}
