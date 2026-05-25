import type { Variants } from "framer-motion";
import { easeOutExpo } from "./micro";

export const sceneTransition: Variants = {
  enter: {
    opacity: 1,
    transition: { duration: 0.6, ease: easeOutExpo },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.4, ease: "easeIn" },
  },
};
