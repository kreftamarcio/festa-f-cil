import { motion } from "motion/react";

export interface PillTabItem {
  id: string;
  label: string;
}

interface AnimatedPillTabsProps {
  tabs: PillTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
}

export function AnimatedPillTabs({
  tabs,
  activeId,
  onChange,
  layoutId = "festa-active-pill",
}: AnimatedPillTabsProps) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-[#f9f9f9] p-1 dark:border-white/10 dark:bg-[#1a1a1a]">
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? "text-white"
                : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[#fa5d19]"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

