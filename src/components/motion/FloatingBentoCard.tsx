import type { ReactNode } from "react";
import { motion } from "motion/react";

interface FloatingBentoCardProps {
  children: ReactNode;
  className?: string;
}

export function FloatingBentoCard({
  children,
  className = "",
}: FloatingBentoCardProps) {
  return (
    <motion.div
      whileHover={{
        y: -3,
        transition: { type: "spring", stiffness: 420, damping: 26 },
      }}
      whileTap={{ scale: 0.99 }}
      className={`rounded-xl border border-black/10 bg-white/90 p-5 shadow-sm transition-colors hover:border-[#fa5d19]/40 dark:border-white/10 dark:bg-[#262626]/90 ${className}`}
    >
      {children}
    </motion.div>
  );
}

