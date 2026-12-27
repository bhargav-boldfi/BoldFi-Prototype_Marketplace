import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Gavel,
  Landmark,
  Repeat2,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { MARKET_VOLUME_SERIES } from './data';
import { AssetClassDiscovery } from './asset-class-discovery';
import { ChromaGrid, type ChromaMarketItem } from './chroma-grid';
import { CountryMarqueeBanner } from './country-marquee-banner';
import {
  formatMoney,
  MARKET_META,
  type Institution,
  type InstitutionalUser,
  type MarketType,
  type Opportunity,
  type TokenInstrument,
} from './types';
import { MOTION_EASE, RevealSection } from './motion';
import {
  handleImgFallback,
  OpportunityCard,
  PageShell,
  resolveAssetImage,
  SectionHeader,
  StatusBadge,
} from './ui-kit';

const MARKET_CARDS: { key: MarketType; icon: typeof Landmark; metricSuffix: string }[] = [
  { key: 'primary', icon: Landmark, metricSuffix: 'open for EOI' },
  { key: 'secondary', icon: Repeat2, metricSuffix: 'tokenised float' },
  { key: 'liquidation', icon: Gavel, metricSuffix: 'reserve value' },
  { key: 'recovery', icon: ShieldCheck, metricSuffix: 'under mandate' },
];

export function MarketplaceHome({
  opportunities,
  institutions,
  tokenInstruments,
  currentUser,
  savedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onOpenOpportunity,
  onAction,
  onNavigate,
}: {
  opportunities: Opportunity[];
  institutions: Institution[];
  tokenInstruments: TokenInstrument[];
  currentUser: InstitutionalUser;
  savedIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenOpportunity: (item: Opportunity) => void;
  onAction: (item: Opportunity) => void;
  onNavigate: (path: string) => void;
}) {
  const [heroQuery, setHeroQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);

  const featured = opportunities.filter(o => o.featured).slice(0, 4);
  const recommended = opportunities.filter(o => o.recommendedReason).slice(0, 3);
  const recent = [...opportunities].slice(0, 4);

  const totalFaceUsdEq = opportunities.reduce((sum, o) => {
    const fx = o.currency === 'EUR' ? 1.09 : o.currency === 'GBP' ? 1.27 : 1;
    return sum + o.faceValue * fx;
  }, 0);

  // Duplicate instruments seamlessly for continuous infinite scroll loop
  const marqueeItems = [...tokenInstruments, ...tokenInstruments];

  const marketCount = (market: MarketType) => opportunities.filter(o => o.market === market).length;
  const marketTotalUsd = (market: MarketType) =>
    opportunities
      .filter(o => o.market === market)
      .reduce((sum, o) => {
        const fx = o.currency === 'EUR' ? 1.09 : o.currency === 'GBP' ? 1.27 : 1;
        return sum + o.headlineAmount * fx;
      }, 0);

  const chromaMarkets: ChromaMarketItem[] = [
    {
      id: 'primary',
      index: '01',
      title: 'Primary Financing',
      description: 'Finance verified receivables and eligible private-credit opportunities.',
      bullets: [
        'Invoice and trade receivables',
        'Purchase order financing',
        'Contractual receivables',
        'Factoring opportunities',
        'Working capital financing',
      ],
      cta: 'Explore financing opportunities',
      route: '/marketplace/primary',
      image: 'images/market-primary.jpg',
      borderColor: '#60a5fa',
      accentGlow: 'rgba(0, 82, 255, 0.34)',
      gradient: 'linear-gradient(180deg, rgba(4,28,75,0.20) 0%, rgba(0,82,255,0.34) 55%, rgba(7,23,56,0.96) 100%)',
      liveCount: marketCount('primary'),
      metricLabel: `${formatMoney(marketTotalUsd('primary'), 'USD')} open for EOI`,
    },
    {
      id: 'secondary',
      index: '02',
      title: 'Secondary Liquidity',
      description: 'Discover and acquire existing investment positions and eligible receivable-backed interests.',
      bullets: [
        'Tokenised DRR positions',
        'Private credit positions',
        'Investor participation transfers',
        'Portfolio transfers',
        'RFQ and OTC opportunities',
      ],
      cta: 'Explore secondary market',
      route: '/marketplace/secondary',
      image: 'images/market-secondary.jpg',
      borderColor: '#34d399',
      accentGlow: 'rgba(16, 185, 129, 0.32)',
      gradient: 'linear-gradient(180deg, rgba(4,28,75,0.18) 0%, rgba(16,185,129,0.28) 55%, rgba(7,23,56,0.96) 100%)',
      liveCount: marketCount('secondary'),
      metricLabel: `${formatMoney(marketTotalUsd('secondary'), 'USD')} tokenised float`,
    },
    {
      id: 'liquidation',
      index: '03',
      title: 'Liquidation',
      description: 'Discover distressed and defaulted financial exposures available for eligible acquisition or disposal.',
      bullets: [
        'Overdue receivables',
        'Defaulted credit positions',
        'Distressed portfolios',
        'Discounted asset sales',
        'Buyback and auction opportunities',
      ],
      cta: 'Explore liquidation opportunities',
      route: '/marketplace/liquidation',
      image: 'images/market-liquidation.jpg',
      borderColor: '#fbbf24',
      accentGlow: 'rgba(245, 158, 11, 0.30)',
      gradient: 'linear-gradient(180deg, rgba(4,28,75,0.20) 0%, rgba(217,119,6,0.30) 55%, rgba(7,23,56,0.96) 100%)',
      liveCount: marketCount('liquidation'),
      metricLabel: `${formatMoney(marketTotalUsd('liquidation'), 'USD')} reserve value`,
    },
    {
      id: 'recovery',
      index: '04',
      title: 'Recovery & Enforcement',
      description: 'Connect financial exposures with qualified recovery and enforcement partners.',
      bullets: [
        'Commercial debt collection',
        'Corporate debt recovery',
        'Cross-border enforcement',
        'Collateral recovery',
        'Legal and restructuring mandates',
      ],
      cta: 'Explore recovery opportunities',
      route: '/marketplace/recovery',
      image: 'images/market-recovery.jpg',
      borderColor: '#a78bfa',
      accentGlow: 'rgba(139, 92, 246, 0.32)',
      gradient: 'linear-gradient(180deg, rgba(4,28,75,0.22) 0%, rgba(99,102,241,0.30) 55%, rgba(7,23,56,0.96) 100%)',
      liveCount: marketCount('recovery'),
      metricLabel: `${formatMoney(marketTotalUsd('recovery'), 'USD')} under mandate`,
    },
  ];

  const q = heroQuery.trim().toLowerCase();
  const suggestions = q
    ? opportunities
        .filter(
          o =>
            o.title.toLowerCase().includes(q) ||
            o.drrId.toLowerCase().includes(q) ||
            (o.tokenSymbol?.toLowerCase().includes(q) ?? false) ||
            o.originator.toLowerCase().includes(q) ||
            o.obligor.toLowerCase().includes(q) ||
            o.jurisdiction.toLowerCase().includes(q),
        )
        .slice(0, 4)
    : [];

  return (
    <PageShell className="space-y-12">
      {/* 01 — HERO & DISCOVERY SEARCH (Clear visible photography, light scrim) */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-12 text-white shadow-[0_30px_76px_-28px_rgba(4,28,75,0.48)] sm:px-10 sm:py-16">
        <motion.img
          initial={{ scale: 1.045 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.9, ease: MOTION_EASE }}
          src={resolveAssetImage('images/hero-exchange.jpg')}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={handleImgFallback}
          className="pointer-events-none absolute inset-0 size-full object-cover object-center opacity-100 will-change-transform"
        />
        {/* Subtle low-opacity scrim so skyscrapers and twilight reflections shine through clearly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041c4b]/68 via-[#041c4b]/24 to-[#041c4b]/18"
        />

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          className="relative z-10 mx-auto max-w-4xl text-center"
        >
          <motion.span
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: MOTION_EASE } } }}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041c4b]/35 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-white shadow-xs backdrop-blur-md"
          >
            <span className="size-1.5 animate-pulse rounded-full bg-[#00e6b8]" />
            Verified Institutional Exchange · DRR Trading &amp; EOI Venue
          </motion.span>

          <motion.h1
            variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: MOTION_EASE } } }}
            className="mt-5 text-[34px] leading-[1.06] font-semibold tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(4,28,75,0.6)] sm:text-[50px]"
          >
            Discover Receivables.
            <br />
            Trade Tokenised DRRs<span className="text-[#00e6b8]">.</span>
          </motion.h1>
          <motion.p
            variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: MOTION_EASE } } }}
            className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_12px_rgba(4,28,75,0.75)] sm:text-base"
          >
            Submit expressions of interest, trade tokenised Digital Receivable Records between verified institutions, execute OTC blocks, and settle seamlessly via DvP wallets.
          </motion.p>

          {/* Hero Instant Search */}
          <div className="relative mx-auto mt-7 max-w-2xl">
            <form
              onSubmit={e => {
                e.preventDefault();
                setShowSuggest(false);
                onNavigate(heroQuery.trim() ? `/search?q=${encodeURIComponent(heroQuery.trim())}` : '/search');
              }}
              className="flex items-center gap-2 rounded-2xl border border-white/45 bg-white/95 p-1.5 text-foreground shadow-[0_20px_50px_-16px_rgba(4,28,75,0.5)] backdrop-blur-xl"
            >
              <Search className="ml-3 size-4 shrink-0 text-muted-foreground" />
              <Input
                value={heroQuery}
                onFocus={() => setShowSuggest(true)}
                onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                onChange={e => {
                  setHeroQuery(e.target.value);
                  setShowSuggest(true);
                }}
                placeholder="Search receivables, DRR IDs, tDRR symbols, obligors, jurisdictions…"
                className="h-10 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0"
              />
              <Button type="submit" size="sm" className="h-10 shrink-0 rounded-xl px-5 text-xs font-semibold">
                Search
              </Button>
            </form>

            {showSuggest && suggestions.length > 0 && (
              <div className="absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-white/98 p-2 text-left text-foreground shadow-2xl backdrop-blur-xl">
                {suggestions.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onOpenOpportunity(s)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs hover:bg-muted"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.title}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{s.drrId} · {s.jurisdiction} · {MARKET_META[s.market].name}</p>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-primary" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              size="lg"
              className="h-10 gap-2 rounded-full bg-white px-5 text-xs font-semibold text-[#041c4b] shadow-lg hover:bg-white/92"
              onClick={() => onNavigate('/trade')}
            >
              Trade Tokenised DRR <ArrowRight className="size-3.5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-10 gap-2 rounded-full border-white/50 bg-[#041c4b]/35 px-5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#041c4b]/55"
              onClick={() => onNavigate('/otc')}
            >
              <ArrowLeftRight className="size-3.5" /> Factoring &amp; OTC Desk
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-10 gap-2 rounded-full border-white/50 bg-[#041c4b]/35 px-5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#041c4b]/55"
              onClick={() => onNavigate('/wallet')}
            >
              <Wallet className="size-3.5" /> Wallet &amp; Payments
            </Button>
          </div>

          {/* Crisp translucent key telemetry strip (computed dynamically) */}
          <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border border-white/25 bg-[#041c4b]/38 px-6 py-2.5 text-[11.5px] font-medium text-white/95 backdrop-blur-md">
            <span><strong className="font-semibold text-[#7df9e2] tabular-nums">{formatMoney(totalFaceUsdEq, 'USD')}</strong> Verified Pool</span>
            <span className="hidden h-3 w-px bg-white/30 sm:inline-block" aria-hidden="true" />
            <span><strong className="font-semibold text-white tabular-nums">{opportunities.length}</strong> Active Opportunities</span>
            <span className="hidden h-3 w-px bg-white/30 sm:inline-block" aria-hidden="true" />
            <span><strong className="font-semibold text-white tabular-nums">{tokenInstruments.length}</strong> Live tDRRs</span>
            <span className="hidden h-3 w-px bg-white/30 sm:inline-block" aria-hidden="true" />
            <span><strong className="font-semibold text-white">T+0</strong> DvP Settlement</span>
          </div>
        </motion.div>
      </section>

      {/* 01B — INFINITE COUNTRY CORRIDORS BANNER */}
      <CountryMarqueeBanner
        onSelectCountry={country => onNavigate(`/search?q=${encodeURIComponent(country)}`)}
      />

      {/* 02 — FOUR MARKETPLACE CATEGORIES (React Bits–style ChromaGrid right below Hero) */}
      <section aria-label="Four marketplace categories">
        <SectionHeader
          eyebrow="Four Marketplace Categories"
          title="Explore by financial market"
          description="Hover any market to spotlight its scope. Every opportunity connects to a canonical Digital Receivable Record (DRR) across origination, secondary liquidity, liquidation, and recovery."
        />
        <ChromaGrid items={chromaMarkets} onNavigate={onNavigate} />
      </section>

      {/* 03 — DISCOVER BY ASSET CLASS (Extensible secondary discovery layer) */}
      <AssetClassDiscovery onNavigate={onNavigate} />

      {/* 04 — LIVE TOKENISED DRR MARKET (Infinite horizontal marquee, pauses on hover) */}
      <RevealSection>
      <section aria-label="Live tokenised DRR prices">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
              <Repeat2 className="size-3.5" /> Live Tokenised DRR Market
            </p>
            <span className="hidden rounded-full bg-primary/[0.07] px-2 py-0.5 text-[10px] font-medium text-primary sm:inline-block">
              Hover any card to pause &amp; trade
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/trade')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Open Trading Desk <ArrowUpRight className="size-3.5" />
          </button>
        </div>

        <div className="marquee-wrapper relative overflow-hidden py-1.5 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div className="animate-tdrr-marquee gap-4 pr-4">
            {marqueeItems.map((inst, idx) => {
              const positive = inst.change24h.startsWith('+');
              return (
                <button
                  key={`${inst.symbol}-${idx}`}
                  type="button"
                  onClick={() => onNavigate(`/trade?symbol=${inst.symbol}`)}
                  className="glass-card group flex w-[280px] shrink-0 flex-col gap-2 rounded-2xl border border-white/85 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-[0_18px_38px_-18px_rgba(0,82,255,0.32)] sm:w-[300px] dark:border-white/[0.11]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-primary">
                      {inst.symbol}
                      <span className="rounded bg-muted px-1.5 py-0.5 font-sans text-[9.5px] font-semibold text-foreground">
                        {inst.rating}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums',
                        positive
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300',
                      )}
                    >
                      {inst.change24h}
                    </span>
                  </div>
                  <p className="truncate text-[13px] font-semibold text-foreground group-hover:text-primary">
                    {inst.name}
                  </p>
                  <div className="flex items-baseline justify-between gap-2 border-t border-border/50 pt-2">
                    <span className="text-lg font-semibold tabular-nums text-foreground">
                      {inst.lastPricePct.toFixed(2)}%{' '}
                      <span className="text-[10px] font-normal text-muted-foreground">par</span>
                    </span>
                    <span className="text-[11.5px] font-semibold tabular-nums text-primary">
                      {inst.ytmPct.toFixed(1)}% YTM
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
                    <span>Vol {formatMoney(inst.volume24h, inst.currency)}</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-primary opacity-80 transition-opacity group-hover:opacity-100">
                      Trade <ArrowUpRight className="size-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      </RevealSection>

      {/* 05 — FEATURED OPPORTUNITIES */}
      <section>
        <SectionHeader
          eyebrow="Curated Selection"
          title="Featured opportunities"
          description="Highlighted across all four markets based on verification completeness and active participation windows. Featuring does not constitute investment advice."
          action={
            <Button variant="outline" size="sm" className="h-8 gap-1 rounded-xl text-xs" onClick={() => onNavigate('/search')}>
              View all opportunities <ArrowRight className="size-3.5" />
            </Button>
          }
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {featured.map(op => (
            <OpportunityCard
              key={op.id}
              item={op}
              saved={savedIds.includes(op.id)}
              compared={compareIds.includes(op.id)}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onOpen={onOpenOpportunity}
              onAction={onAction}
            />
          ))}
        </div>
      </section>

      {/* 05 — RECOMMENDED FOR YOUR MANDATE */}
      <section>
        <SectionHeader
          eyebrow={`Curated for ${currentUser.institution}`}
          title="Recommended for your mandate"
          description={`Aligned with ${currentUser.institution}’s approved jurisdictions, credit grades, and trade ticket sizing.`}
        />
        <div className="grid gap-5 md:grid-cols-3">
          {recommended.map(op => (
            <OpportunityCard
              key={op.id}
              item={op}
              saved={savedIds.includes(op.id)}
              compared={compareIds.includes(op.id)}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onOpen={onOpenOpportunity}
              onAction={onAction}
            />
          ))}
        </div>
      </section>

      {/* 06 — RECENTLY PUBLISHED & MARKET VOLUME */}
      <section className="grid gap-5 xl:grid-cols-3">
        <Card className="glass-card rounded-2xl border border-white/85 p-5 xl:col-span-2 dark:border-white/[0.11]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
                <TrendingUp className="size-3.5" /> Market Intelligence
              </p>
              <h3 className="mt-0.5 text-lg font-semibold">Monthly marketplace volume ($M)</h3>
            </div>
            <StatusBadge label="Aggregated Activity" tone="info" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MARKET_VOLUME_SERIES} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => `$${v ?? 0}M`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="primary" name="Primary" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                <Area type="monotone" dataKey="secondary" name="Secondary / tDRR" stroke="#10b981" fill="#10b981" fillOpacity={0.12} strokeWidth={2} />
                <Area type="monotone" dataKey="liquidation" name="Liquidation" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={1.8} />
                <Area type="monotone" dataKey="recovery" name="Recovery" stroke="#64748b" fill="#64748b" fillOpacity={0.1} strokeWidth={1.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
          <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="size-3.5" /> Recently Published
          </p>
          <h3 className="mt-0.5 text-lg font-semibold">Latest additions</h3>
          <div className="mt-4 space-y-2.5">
            {recent.map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => onOpenOpportunity(r)}
                className="flex w-full items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/70 p-3 text-left text-xs transition-all hover:border-primary/40 hover:bg-white dark:hover:bg-white/[0.06]"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{r.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{r.listedAt} · {r.jurisdiction}</p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-primary">{r.indicativeRate}</span>
              </button>
            ))}
          </div>
        </Card>
      </section>

      {/* 07 — INSTITUTIONAL NETWORK */}
      <section>
        <SectionHeader
          eyebrow="Verified Ecosystem"
          title="Institutional network"
          description="Connect with banks, capital providers, secondary funds, accredited recovery firms, and cross-border legal counsel."
          action={
            <Button variant="outline" size="sm" className="h-8 gap-1 rounded-xl text-xs" onClick={() => onNavigate('/institutions')}>
              Browse Directory <ArrowRight className="size-3.5" />
            </Button>
          }
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {institutions.slice(0, 6).map(inst => (
            <button
              key={inst.id}
              type="button"
              onClick={() => onNavigate(`/institutions/${inst.id}`)}
              className="glass-card flex h-full items-start gap-3.5 rounded-2xl border border-white/85 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/35 dark:border-white/[0.11]"
            >
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${inst.accent} text-xs font-bold text-white shadow-xs`}>
                {inst.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold">{inst.name}</p>
                  {inst.verified && <BadgeCheck className="size-4 shrink-0 text-primary" />}
                </div>
                <p className="text-[11px] font-medium text-primary">{inst.category}</p>
                <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{inst.description}</p>
                <p className="mt-1.5 text-[10.5px] font-medium text-foreground/80">{inst.performanceMetric}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 08 — HOW PARTICIPANTS TRANSACT + DUAL CTA */}
      <section className="grid gap-5 lg:grid-cols-3">
        <Card className="glass-card rounded-2xl border border-white/85 p-6 lg:col-span-2 dark:border-white/[0.11]">
          <h3 className="text-lg font-semibold">How institutional participation works</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { step: '01', title: 'Discover & Review', text: 'Inspect verified DRR records originated in participant portals, with independent KYB, legal, and AML badges.' },
              { step: '02', title: 'Express Interest or Trade', text: 'Submit expressions of interest, request bilateral OTC quotes, or place live limit orders on tokenised DRRs.' },
              { step: '03', title: 'Authorize & Settle DvP', text: 'Complete dual-signatory TSAS approval and settle directly through your segregated multi-currency or USDC wallet.' },
            ].map(s => (
              <div key={s.step} className="rounded-xl border border-border/60 bg-background/65 p-4">
                <span className="font-mono text-xs font-bold text-primary">{s.step}</span>
                <p className="mt-1 text-sm font-semibold">{s.title}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/20 bg-gradient-to-br from-[#041c4b] to-[#0052ff] p-6 text-white shadow-[0_22px_50px_-24px_rgba(0,82,255,0.45)]">
          <div>
            <Wallet className="size-7 text-[#00e6b8]" />
            <h3 className="mt-3 text-lg font-semibold">Fund &amp; settle effortlessly</h3>
            <p className="mt-1 text-xs leading-relaxed text-white/85">
              Manage USD, EUR, GBP, and USDC escrow rails with instant FX conversion and full payment audit history.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              className="gap-1.5 rounded-xl bg-white text-xs font-semibold text-[#041c4b] hover:bg-white/92"
              onClick={() => onNavigate('/wallet')}
            >
              Open Wallet <ArrowRight className="size-3.5" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl border-white/35 bg-white/10 text-xs font-semibold text-white hover:bg-white/20"
              onClick={() => onNavigate('/otc')}
            >
              OTC Desk
            </Button>
          </div>
        </Card>
      </section>
    </PageShell>
  );
}
