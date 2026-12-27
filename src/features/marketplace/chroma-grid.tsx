import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MOTION_EASE } from './motion';
import { handleImgFallback, resolveAssetImage } from './ui-kit';

export interface ChromaMarketItem {
  id: string;
  index: string;
  title: string;
  description: string;
  bullets: string[];
  cta: string;
  route: string;
  image: string;
  borderColor: string;
  accentGlow: string;
  gradient: string;
  liveCount: number;
  metricLabel: string;
}

/**
 * React Bits–inspired ChromaGrid adapted for BoldFi's institutional markets.
 * Uses CSS custom properties (--x, --y) updated on pointermove so the radial
 * spotlight reveals full color & chroma sheen without React re-renders.
 */
export function ChromaGrid({
  items,
  onNavigate,
  className,
}: {
  items: ChromaMarketItem[];
  onNavigate: (route: string) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  const handleCardMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={rootRef}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovered(false)}
      style={
        {
          '--x': '50%',
          '--y': '50%',
        } as React.CSSProperties
      }
      className={cn(
        'group/chroma relative grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {items.map((item, idx) => (
        <motion.button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.route)}
          onPointerMove={handleCardMove}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.38, delay: idx * 0.06, ease: MOTION_EASE }}
          whileHover={{ y: -4 }}
          style={
            {
              '--card-border': item.borderColor,
              '--card-glow': item.accentGlow,
              '--mouse-x': '50%',
              '--mouse-y': '25%',
            } as React.CSSProperties
          }
          className="group/card relative flex h-full flex-col overflow-hidden rounded-[24px] border border-white/25 bg-[#041433] p-0 text-left text-white shadow-[0_22px_54px_-24px_rgba(4,28,75,0.5)] transition-[border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {/* Per-card radial chroma border glow tracking pointer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[24px] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
            style={{
              background:
                'radial-gradient(340px circle at var(--mouse-x) var(--mouse-y), var(--card-glow), transparent 62%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[24px] ring-1 ring-inset ring-white/15 transition-all duration-300 group-hover/card:ring-[color:var(--card-border)]"
          />

          {/* Stock photo cover */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06183b]">
            <img
              src={resolveAssetImage(item.image)}
              alt={item.title}
              loading="lazy"
              decoding="async"
              onError={handleImgFallback}
              className="size-full object-cover transition-transform duration-500 group-hover/card:scale-[1.06]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{ background: item.gradient }}
            />
            <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center rounded-full border border-white/30 bg-[#041c4b]/55 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-wider text-white backdrop-blur-md"
              >
                {item.index}
              </span>
              <span className="rounded-full border border-white/25 bg-[#041c4b]/60 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md tabular-nums">
                {item.liveCount} live
              </span>
            </div>
            <div className="absolute right-4 bottom-3 left-4">
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-white drop-shadow-[0_2px_10px_rgba(4,20,51,0.85)]">
                {item.title}
              </h3>
            </div>
          </div>

          {/* Card body with exact bullets & CTA */}
          <div className="relative z-10 flex flex-1 flex-col gap-3.5 bg-[linear-gradient(180deg,rgba(7,23,56,0.96)_0%,rgba(4,16,42,0.99)_100%)] p-5">
            <p className="text-xs leading-relaxed text-slate-200/90">
              {item.description}
            </p>

            <ul className="space-y-1.5 text-[11.5px] text-slate-200/85">
              {item.bullets.map(bullet => (
                <li key={bullet} className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-3.5 shrink-0"
                    style={{ color: item.borderColor }}
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto space-y-2.5 border-t border-white/12 pt-3.5">
              <p className="text-[11px] font-medium text-slate-300/85 tabular-nums">
                {item.metricLabel}
              </p>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold transition-transform duration-200 group-hover/card:translate-x-0.5"
                style={{ color: item.borderColor }}
              >
                {item.cta}
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/card:translate-x-1" />
              </span>
            </div>
          </div>
        </motion.button>
      ))}

      {/* Subtle React Bits cursor-driven grayscale spotlight mask across non-hovered cards */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 z-30 hidden rounded-[24px] transition-opacity duration-300 md:block',
          hovered ? 'opacity-100' : 'opacity-0',
        )}
        style={{
          backdropFilter: 'grayscale(0.72) brightness(0.78)',
          WebkitBackdropFilter: 'grayscale(0.72) brightness(0.78)',
          maskImage:
            'radial-gradient(circle 280px at var(--x) var(--y), transparent 0%, transparent 45%, black 100%)',
          WebkitMaskImage:
            'radial-gradient(circle 280px at var(--x) var(--y), transparent 0%, transparent 45%, black 100%)',
        }}
      />
    </div>
  );
}
