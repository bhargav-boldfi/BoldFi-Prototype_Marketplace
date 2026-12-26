import { Component, type ErrorInfo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.82,
};

/** Subtle fade-and-rise container for page views. */
export function MotionPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.24, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Viewport-triggered reveal that stays permanently visible once entered. */
export function RevealSection({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Staggered grid wrapper for opportunity / KPI / feature cards. */
export function StaggerGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: 0.05 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.34, ease: MOTION_EASE },
        },
      }}
      className={cn('h-full', className)}
    >
      {children}
    </motion.div>
  );
}

/** Subtle spring hover elevation wrapper for interactive cards. */
export function HoverLiftCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: MOTION_EASE }}
      className={cn('h-full will-change-transform', className)}
    >
      {children}
    </motion.div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/** Production-grade error boundary isolating runtime failures per route. */
export class MarketplaceErrorBoundary extends Component<
  {
    children: ReactNode;
    resetKey?: string;
    onGoHome?: () => void;
  },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured cleanly by UI fallback without leaking raw stack traces.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
          <div className="glass-panel w-full rounded-[26px] border border-white/85 p-8 shadow-xl dark:border-white/[0.12]">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-300">
              <AlertTriangle className="size-6" />
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
              This view encountered a temporary issue
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Your session, saved deals, and live settlement balances remain intact. Retry the view or return to the marketplace home.
            </p>
            {this.state.message && (
              <p className="mt-3 rounded-xl border border-border/60 bg-background/70 px-3 py-2 font-mono text-[10.5px] text-muted-foreground">
                {this.state.message}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Button
                size="sm"
                className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                <RotateCcw className="size-3.5" /> Retry View
              </Button>
              {this.props.onGoHome && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold"
                  onClick={() => {
                    this.setState({ hasError: false, message: '' });
                    this.props.onGoHome?.();
                  }}
                >
                  <Home className="size-3.5" /> Marketplace Home
                </Button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
