export const easeHeavy = [0.25, 0.1, 0.25, 1.0] as const;
export const easeOutExpo = [0.19, 1.0, 0.22, 1.0] as const;

export const springGentle = {
  type: "spring" as const,
  stiffness: 120,
  damping: 20,
  mass: 1.2,
};
