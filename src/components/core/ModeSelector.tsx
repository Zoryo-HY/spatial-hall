import { useSpatialStore, type ModeId } from "../../stores/spatialStore";
import { SpatialPortal } from "./SpatialPortal";
import { MODES } from "../../types/mode";
import { PORTAL_OFFSETS } from "../../systems/spatialArchitecture";

interface ModeSelectorProps {
  visible: boolean;
  onActivateMode: (mode: ModeId) => void;
}

export function ModeSelector({ visible, onActivateMode }: ModeSelectorProps) {
  const activeModeId = useSpatialStore((s) => s.activeModeId);

  return (
    <div className="flex gap-10 items-center justify-center">
      {MODES.map((mode, i) => (
        <SpatialPortal
          key={mode.id}
          config={mode}
          index={i}
          isActive={activeModeId === mode.id}
          onSelect={() => onActivateMode(mode.id)}
          visible={visible}
          yOffset={PORTAL_OFFSETS[i].yOffset}
          zDepth={PORTAL_OFFSETS[i].zDepth}
        />
      ))}
    </div>
  );
}
