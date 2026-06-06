import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Slide transition for route changes. On mobile this reads as native push/pop.
 * Honors `prefers-reduced-motion`: when reduced, we cross-fade in place with no
 * translation.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
      transition={{ duration: 0.26, ease: [0.2, 0.7, 0.2, 1] }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}
