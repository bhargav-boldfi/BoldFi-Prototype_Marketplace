import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { MOTION_EASE } from './motion';

export interface GlassTabItem {
  id: string;
  label: string;
  badge?: number;
  active: boolean;
  onClick: () => void;
}

/**
 * Shared liquid-glass horizontal tab bar with Framer Motion sliding active pill.
 * Used for module sub-navigation across Primary, Secondary, Liquidation, Recovery,
 * Trading Desk, Factoring & OTC, Wallet & Payments, and deal detail workspaces.
 */
export function GlassTabBar({
  items,
  layoutId,
  trailing,
  size = 'md',
  className,
}: {
  items: GlassTabItem[];
  layoutId: string;
  trailing?: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'glass-tabbar relative flex items-center justify-between gap-2 overflow-hidden rounded-full',
        size === 'sm' ? 'p-1' : 'p-1.5',
        className,
      )}
    >
      {/* Top specular glass highlight & ambient corner glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent dark:via-white/30" />
        <div className="absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/22 to-transparent dark:via-primary/30" />
        <div className="absolute -top-8 left-[18%] h-16 w-48 rounded-full bg-primary/[0.08] blur-2xl dark:bg-primary/[0.16]" />
        <div className="absolute -top-8 right-[14%] h-16 w-40 rounded-full bg-cyan-400/[0.08] blur-2xl dark:bg-cyan-400/[0.12]" />
      </div>

      {/* Scrollable pill row */}
      <div className="relative z-10 flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map(item => (
          <motion.button
            key={item.id}
            role="tab"
            aria-selected={item.active}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={item.onClick}
            className={cn(
              'relative isolate inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
              size === 'sm' ? 'px-3 py-1 text-[11.5px]' : 'px-3.5 py-1.5 text-xs',
              item.active
                ? 'text-white'
                : 'text-foreground/72 hover:bg-white/60 hover:text-foreground dark:text-slate-300/85 dark:hover:bg-white/[0.08] dark:hover:text-white',
            )}
          >
            {item.active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.72 }}
                className="absolute inset-0 -z-10 overflow-hidden rounded-full bg-[linear-gradient(135deg,#0052ff_0%,#1b6dff_55%,#0094ff_100%)] shadow-[0_8px_20px_-8px_rgba(0,82,255,0.62),inset_0_1px_0_rgba(255,255,255,0.42)] will-change-transform dark:bg-[linear-gradient(135deg,#2563eb_0%,#3b82f6_55%,#06b6d4_100%)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
                />
              </motion.span>
            )}
            <span className="relative">{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  'relative inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums transition-colors',
                  item.active
                    ? 'bg-white/24 text-white ring-1 ring-white/25'
                    : 'bg-primary/10 text-primary ring-1 ring-primary/15 dark:bg-primary/20 dark:text-blue-200 dark:ring-primary/25',
                )}
              >
                {item.badge}
              </span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Optional right-side frosted metadata chip */}
      {trailing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: MOTION_EASE }}
          className="relative z-10 hidden shrink-0 items-center gap-1.5 rounded-full border border-white/70 bg-white/48 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md xl:inline-flex dark:border-white/[0.10] dark:bg-white/[0.05] dark:text-slate-300"
        >
          {trailing}
        </motion.div>
      )}
    </div>
  );
}
