import type { ReactNode } from "react";
import { motion } from "motion/react";

interface MotionSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function MotionSection({
  children,
  className = "",
  delay = 0,
}: MotionSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        type: "spring",
        stiffness: 380,
        damping: 30,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

