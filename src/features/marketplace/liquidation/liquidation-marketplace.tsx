import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BellPlus,
  Compass,
  Gavel,
  LayoutGrid,
  List,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  formatMoney,
  type InstitutionalUser,
  type Opportunity,
} from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import {
  handleImgFallback,
  OpportunityCard,
  PageShell,
  resolveAssetImage,
  SectionHeader,
  StatusBadge,
  VerificationPillRow,
} from '../ui-kit';
import { LiquidationAssetDeepDive } from './liquidation-asset-deep-dive';
import {
  BUYBACK_OPPORTUNITIES,
  EXTRA_LIQUIDATION_OPPORTUNITIES,
  HELD_DISTRESSED_POSITIONS,
  INITIAL_AUCTIONS,
  INITIAL_DISPOSAL_APPROVALS,
  INITIAL_LIQ_CONSENTS,
  INITIAL_LIQ_SETTLEMENTS,
  INITIAL_LIQUIDATION_LISTINGS,
  INITIAL_LIQUIDATION_OFFERS,
  LIQUIDATION_BUYERS,
  LIQUIDATION_CATEGORIES,
  LIQUIDATION_MARKET_SERIES,
  LIQUIDATION_META_MAP,
  LIQUIDATION_PORTFOLIO_HISTORY,
  PORTFOLIO_SALE_PACKAGES,
  RECOVERY_LINKED_DEALS,
  toUsdEq,
  type HeldDistressedPosition,
  type LiquidationOffer,
} from './liquidation-data';
import {
  LiqSubPageHeader,
  LiquidationAuctionsView,
  LiquidationBuyersDiligenceView,
  LiquidationClosingView,
  LiquidationCreateListingWizard,
  LiquidationMyListingsView,
  LiquidationOffersEvalView,
  LiquidationPortfolioIntelView,
  LiquidationPositionsView,
  LiquidationSpecialProgramsView,
} from './liquidation-execution-views';

type LiqSection =
  | 'overview'
  | 'discover'
  | 'categories'
  | 'positions'
  | 'create-listing'
  | 'my-listings'
  | 'auctions'
  | 'special'
  | 'offers'
  | 'buyers'
  | 'closing'
  | 'portfolio';

const SUB_NAV: { id: LiqSection; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview', path: '/marketplace/liquidation' },
  { id: 'discover', label: 'Discover', path: '/marketplace/liquidation/discover' },
  { id: 'positions', label: 'Positions', path: '/marketplace/liquidation/positions' },
  { id: 'my-listings', label: 'My Listings', path: '/marketplace/liquidation/my-listings' },
  { id: 'auctions', label: 'Auctions', path: '/marketplace/liquidation/auction-settings' },
  { id: 'special', label: 'Buybacks & Pools', path: '/marketplace/liquidation/buybacks' },
  { id: 'offers', label: 'Offers & Eval', path: '/marketplace/liquidation/offers' },
  { id: 'buyers', label: 'Buyers & Approval', path: '/marketplace/liquidation/buyers' },
  { id: 'closing', label: 'Closing & Legal', path: '/marketplace/liquidation/settlement' },
  { id: 'portfolio', label: 'Portfolio', path: '/marketplace/liquidation/portfolio' },
];

function resolveLiqRoute(subPath: string): { section: LiqSection; assetId?: string } {
  const clean = subPath.replace(/^\/marketplace\/liquidation\/?/, '').replace(/\/+$/, '');
  if (!clean) return { section: 'overview' };
  if (clean.startsWith('assets/')) {
    return { section: 'discover', assetId: decodeURIComponent(clean.replace('assets/', '')) };
  }
  if (clean === 'discover') return { section: 'discover' };
  if (clean === 'categories') return { section: 'categories' };
  if (
    clean === 'positions' ||
    clean === 'eligibility' ||
    clean === 'distress-assessment' ||
    clean === 'recovery-assessment' ||
    clean === 'valuation'
  ) {
    return { section: 'positions' };
  }
  if (clean === 'create-listing') return { section: 'create-listing' };
  if (clean === 'my-listings') return { section: 'my-listings' };
  if (clean === 'auction-settings' || clean === 'auctions') return { section: 'auctions' };
  if (clean === 'buybacks' || clean === 'portfolio-sales' || clean === 'recovery-linked') {
    return { section: 'special' };
  }
  if (clean === 'offers' || clean === 'bid-evaluation' || clean === 'negotiations') {
    return { section: 'offers' };
  }
  if (clean === 'buyers' || clean === 'diligence' || clean === 'seller-approval') {
    return { section: 'buyers' };
  }
  if (
    clean === 'legal-transfer' ||
    clean === 'documents' ||
    clean === 'settlement' ||
    clean === 'ownership' ||
    clean.startsWith('transactions/')
  ) {
    return { section: 'closing' };
  }
  if (clean === 'portfolio' || clean === 'intelligence' || clean === 'reports') {
    return { section: 'portfolio' };
  }
  return { section: 'overview' };
}

export function LiquidationMarketplaceShell({
  currentPath,
  currentUser,
  opportunities,
  savedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onAction,
  onNavigate,
}: {
  currentPath: string;
  currentUser: InstitutionalUser;
  opportunities: Opportunity[];
  savedIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onAction: (item: Opportunity) => void;
  onNavigate: (path: string) => void;
}) {
  const { section, assetId } = resolveLiqRoute(currentPath);

  const liqItems = useMemo(() => {
    const base = opportunities.filter(o => o.market === 'liquidation');
    const seen = new Set(base.map(o => o.drrId));
    return [...base, ...EXTRA_LIQUIDATION_OPPORTUNITIES.filter(e => !seen.has(e.drrId))];
  }, [opportunities]);

  const [listings, setListings] = useState(INITIAL_LIQUIDATION_LISTINGS);
  const [auctions, setAuctions] = useState(INITIAL_AUCTIONS);
  const [offers, setOffers] = useState<LiquidationOffer[]>(INITIAL_LIQUIDATION_OFFERS);
  const [approvals, setApprovals] = useState(INITIAL_DISPOSAL_APPROVALS);
  const [consents, setConsents] = useState(INITIAL_LIQ_CONSENTS);
  const [settlements, setSettlements] = useState(INITIAL_LIQ_SETTLEMENTS);
  const [wizardPos, setWizardPos] = useState<HeldDistressedPosition | undefined>(undefined);

  // Discovery filters
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [mechanismFilter, setMechanismFilter] = useState('All');
  const [jurisdiction, setJurisdiction] = useState('All');
  const [transferFilter, setTransferFilter] = useState('All');
  const [sort, setSort] = useState('recommended');
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const jurisdictions = useMemo(() => Array.from(new Set(liqItems.map(i => i.jurisdiction))), [liqItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = liqItems.filter(o => {
      const meta = LIQUIDATION_META_MAP[o.drrId];
      if (
        q &&
        !o.title.toLowerCase().includes(q) &&
        !o.drrId.toLowerCase().includes(q) &&
        !o.obligor.toLowerCase().includes(q) &&
        !o.jurisdiction.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter !== 'All' && meta?.category !== categoryFilter) return false;
      if (mechanismFilter !== 'All' && meta?.mechanism !== mechanismFilter) return false;
      if (jurisdiction !== 'All' && o.jurisdiction !== jurisdiction) return false;
      if (transferFilter !== 'All' && meta?.transferability !== transferFilter) return false;
      return true;
    });
    if (sort === 'highest-exposure') return [...list].sort((a, b) => toUsdEq(b.faceValue, b.currency) - toUsdEq(a.faceValue, a.currency));
    if (sort === 'highest-discount') {
      return [...list].sort(
        (a, b) =>
          (b.faceValue - b.headlineAmount) / b.faceValue -
          (a.faceValue - a.headlineAmount) / a.faceValue,
      );
    }
    if (sort === 'lowest-dpd') return [...list].sort((a, b) => (a.daysOverdue ?? 0) - (b.daysOverdue ?? 0));
    return list;
  }, [liqItems, query, categoryFilter, mechanismFilter, jurisdiction, transferFilter, sort]);

  const aggregateExposureUsd = liqItems.reduce((s, o) => s + toUsdEq(o.faceValue, o.currency), 0);
  const aggregateAskUsd = liqItems.reduce((s, o) => s + toUsdEq(o.headlineAmount, o.currency), 0);
  const avgDiscountPct = (
    ((aggregateExposureUsd - aggregateAskUsd) / Math.max(1, aggregateExposureUsd)) *
    100
  ).toFixed(1);

  const openAsset = (item: Opportunity) => onNavigate(`/marketplace/liquidation/assets/${item.drrId}`);
  const openByDrr = (drrId: string) => onNavigate(`/marketplace/liquidation/assets/${drrId}`);

  const selectedOpportunity = assetId
    ? liqItems.find(o => o.drrId === assetId || o.id === assetId)
    : undefined;

  const activeFilters = [
    categoryFilter !== 'All' && { key: 'cat', label: categoryFilter, clear: () => setCategoryFilter('All') },
    mechanismFilter !== 'All' && { key: 'mec', label: mechanismFilter, clear: () => setMechanismFilter('All') },
    jurisdiction !== 'All' && { key: 'jur', label: jurisdiction, clear: () => setJurisdiction('All') },
    transferFilter !== 'All' && { key: 'tr', label: transferFilter, clear: () => setTransferFilter('All') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearAll = () => {
    setQuery('');
    setCategoryFilter('All');
    setMechanismFilter('All');
    setJurisdiction('All');
    setTransferFilter('All');
    setSort('recommended');
  };

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO left sidebar) */}
      <GlassTabBar
        layoutId="boldfi-liquidation-subnav"
        items={SUB_NAV.map(nav => ({
          id: nav.id,
          label: nav.label,
          active:
            !assetId &&
            (section === nav.id ||
              (nav.id === 'discover' && section === 'categories') ||
              (nav.id === 'positions' && section === 'create-listing')),
          badge:
            nav.id === 'my-listings'
              ? listings.length
              : nav.id === 'offers'
                ? offers.length
                : nav.id === 'auctions'
                  ? auctions.length
                  : undefined,
          onClick: () => onNavigate(nav.path),
        }))}
      />

      {/* Dedicated Asset Deep Dive */}
      {selectedOpportunity ? (
        <LiquidationAssetDeepDive
          opportunity={selectedOpportunity}
          currentUser={currentUser}
          saved={savedIds.includes(selectedOpportunity.id)}
          compared={compareIds.includes(selectedOpportunity.id)}
          onToggleSave={onToggleSave}
          onToggleCompare={onToggleCompare}
          onSubmitOffer={o => setOffers(prev => [o, ...prev])}
          onBack={() => onNavigate('/marketplace/liquidation/discover')}
        />
      ) : section === 'overview' ? (
        <div className="space-y-10">
          {/* Editorial Hero Banner */}
          <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_68px_-26px_rgba(4,28,75,0.45)] sm:px-10 sm:py-12">
            <img
              src={resolveAssetImage('images/market-liquidation.jpg')}
              alt=""
              aria-hidden="true"
              onError={handleImgFallback}
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/80 via-[#041c4b]/46 to-[#041c4b]/24" />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041c4b]/40 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-amber-300" />
                Liquidation Marketplace · Distressed Credit &amp; Orderly Disposals
              </span>
              <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] drop-shadow-[0_4px_20px_rgba(4,28,75,0.65)] sm:text-[42px]">
                Find liquidity in distressed credit.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(4,28,75,0.7)]">
                Discover distressed receivables, impaired investment positions, and special-situation portfolios from verified institutional holders — distinct from collection-only recovery mandates.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  size="sm"
                  className="h-10 gap-1.5 rounded-full bg-white px-5 text-xs font-semibold text-[#041c4b] hover:bg-white/92"
                  onClick={() => onNavigate('/marketplace/liquidation/discover')}
                >
                  Explore Opportunities <ArrowRight className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-10 gap-1.5 rounded-full border-white/50 bg-[#041c4b]/40 px-5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#041c4b]/60"
                  onClick={() => {
                    setWizardPos(undefined);
                    onNavigate('/marketplace/liquidation/create-listing');
                  }}
                >
                  <Plus className="size-3.5" /> List a Distressed Asset
                </Button>
              </div>
            </div>

            <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Active Opportunities', value: String(liqItems.length) },
                { label: 'Aggregate Exposure (USD Eq.)', value: formatMoney(aggregateExposureUsd, 'USD') },
                { label: 'Indicative Acquisition Value', value: formatMoney(aggregateAskUsd, 'USD') },
                { label: 'Qualified Buyers', value: String(LIQUIDATION_BUYERS.length) },
              ].map(s => (
                <div key={s.label} className="rounded-2xl border border-white/25 bg-[#041c4b]/48 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10.5px] font-medium text-white/80">{s.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4 Liquidation Categories */}
          <section>
            <SectionHeader
              eyebrow="Asset Taxonomy"
              title="Discover by liquidation category"
              description="Evidence standards and legal transfer structures adapt automatically to each distressed category."
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1 rounded-full text-xs" onClick={() => onNavigate('/marketplace/liquidation/categories')}>
                  Category Matrix <ArrowRight className="size-3.5" />
                </Button>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {LIQUIDATION_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat.name);
                    onNavigate('/marketplace/liquidation/discover');
                  }}
                  className="group relative overflow-hidden rounded-2xl border border-white/80 text-left shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <img src={resolveAssetImage(cat.image)} alt="" onError={handleImgFallback} className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className={cn('absolute inset-0 bg-gradient-to-t p-4 flex flex-col justify-end text-white', cat.accent)}>
                    <p className="text-sm font-semibold leading-snug">{cat.name}</p>
                    <p className="mt-1 line-clamp-2 text-[11px] text-white/85">{cat.shortDesc}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Featured Distressed Opportunities */}
          <section>
            <SectionHeader
              eyebrow="Distressed Inventory"
              title="Featured liquidation opportunities"
              description="Verified overdue receivables, impaired positions, and collateral-backed exposures open for institutional bids."
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1 rounded-full text-xs" onClick={() => onNavigate('/marketplace/liquidation/discover')}>
                  Discover all ({liqItems.length}) <ArrowRight className="size-3.5" />
                </Button>
              }
            />
            <div className="grid gap-5 md:grid-cols-3">
              {liqItems.slice(0, 3).map(op => (
                <OpportunityCard
                  key={op.id}
                  item={op}
                  saved={savedIds.includes(op.id)}
                  compared={compareIds.includes(op.id)}
                  onToggleSave={onToggleSave}
                  onToggleCompare={onToggleCompare}
                  onOpen={openAsset}
                  onAction={onAction}
                />
              ))}
            </div>
          </section>

          {/* Sale Mechanisms + Clearing Trend */}
          <section className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
              <h3 className="flex items-center gap-2 text-base font-semibold">
                <Gavel className="size-4 text-primary" /> Disposal Mechanisms
              </h3>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { name: 'Open Auction', desc: 'Visible competitive bids & anti-sniping rules.' },
                  { name: 'Sealed Bid', desc: 'Confidential bids locked until authorized opening.' },
                  { name: 'Negotiated Sale', desc: 'Direct bilateral institutional terms.' },
                  { name: 'Buyback Offer', desc: 'Contractual or sponsor repurchase track.' },
                  { name: 'Portfolio Sale', desc: 'Multi-debtor NPL pool or sub-portfolio slice.' },
                  { name: 'Recovery-Linked', desc: 'Upfront floor plus net recovery upside split.' },
                ].map(m => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => {
                      setMechanismFilter(m.name);
                      onNavigate('/marketplace/liquidation/discover');
                    }}
                    className="rounded-xl border border-border/60 bg-background/65 p-3 text-left text-xs transition-colors hover:border-primary/45"
                  >
                    <p className="font-semibold text-primary">{m.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{m.desc}</p>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Market Benchmarks</p>
                  <h3 className="text-base font-semibold">Clearing Price vs. Realized Recovery</h3>
                </div>
                <Button size="xs" variant="ghost" className="gap-1 text-primary" onClick={() => onNavigate('/marketplace/liquidation/portfolio')}>
                  Full Analytics <ArrowUpRight className="size-3" />
                </Button>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={LIQUIDATION_MARKET_SERIES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[40, 70]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `${v ?? 0}% of face`} />
                    <Area type="monotone" dataKey="avgRecoveryPct" name="Realized Recovery" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
                    <Area type="monotone" dataKey="avgPricePct" name="Clearing Price" stroke="#0052ff" fill="#0052ff" fillOpacity={0.12} strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </section>

          {/* Sell or Acquire Dual CTA */}
          <section className="grid gap-4 md:grid-cols-2">
            <Card className="glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">For Position Holders</p>
                <h3 className="mt-1 text-lg font-semibold">I want to dispose of distressed exposure</h3>
                <p className="mt-1 text-xs text-muted-foreground">Run eligibility verification, choose an auction or negotiated track, and obtain structured disposal approval.</p>
              </div>
              <Button size="sm" className="w-fit gap-1.5 rounded-full" onClick={() => onNavigate('/marketplace/liquidation/create-listing')}>
                Start Listing Wizard <ArrowRight className="size-3.5" />
              </Button>
            </Card>
            <Card className="glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">For Distressed Acquirers</p>
                <h3 className="mt-1 text-lg font-semibold">I want to acquire discounted opportunities</h3>
                <p className="mt-1 text-xs text-muted-foreground">Model net recovery scenarios, inspect restricted data rooms under NDA, and bid with DvP settlement certainty.</p>
              </div>
              <Button size="sm" variant="outline" className="w-fit gap-1.5 rounded-full bg-white/80" onClick={() => onNavigate('/marketplace/liquidation/discover')}>
                Browse Live Listings <ArrowRight className="size-3.5" />
              </Button>
            </Card>
          </section>
        </div>
      ) : section === 'categories' ? (
        <div className="space-y-6">
          <LiqSubPageHeader
            icon={ShieldCheck}
            eyebrow="Evidence & Taxonomy Framework"
            title="Distressed Asset & Position Categories"
            description="Every liquidation listing adapts required evidence to the asset type. An invoice alone never satisfies receivable verification."
          />
          <div className="grid gap-4 md:grid-cols-2">
            {LIQUIDATION_CATEGORIES.map(c => (
              <Card key={c.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                <h3 className="text-base font-semibold">{c.name}</h3>
                <p className="text-muted-foreground">{c.shortDesc}</p>
                <p className="text-[11px]"><strong className="text-foreground">Examples:</strong> {c.examples}</p>
                <div className="border-t border-border/60 pt-3">
                  <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-primary">Minimum Evidence Pack</p>
                  <div className="flex flex-wrap gap-1.5">
                    {c.requiredEvidence.map(ev => (
                      <span key={ev} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">{ev}</span>
                    ))}
                  </div>
                </div>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => { setCategoryFilter(c.name); onNavigate('/marketplace/liquidation/discover'); }}>
                  Filter Opportunities
                </Button>
              </Card>
            ))}
          </div>
        </div>
      ) : section === 'discover' ? (
        <div className="space-y-5">
          <LiqSubPageHeader
            icon={Compass}
            eyebrow="Liquidation Inventory · Verified Listings"
            title="Discover Distressed Opportunities"
            description={`Showing ${filtered.length} of ${liqItems.length} distressed receivables, impaired positions, and special-situation pools.`}
            actions={
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold"
                  onClick={() => toast.success('Saved search alert enabled for Liquidation opportunities.')}
                >
                  <BellPlus className="size-3.5 text-primary" /> Save Alert
                </Button>
                <div className="flex items-center gap-1 rounded-full border border-border/70 bg-white/80 p-1 shadow-xs">
                  <button type="button" aria-label="Grid view" onClick={() => setView('grid')} className={cn('grid size-7 place-items-center rounded-full', view === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground')}><LayoutGrid className="size-3.5" /></button>
                  <button type="button" aria-label="Table view" onClick={() => setView('table')} className={cn('grid size-7 place-items-center rounded-full', view === 'table' ? 'bg-primary text-white' : 'text-muted-foreground')}><List className="size-3.5" /></button>
                </div>
              </>
            }
          >
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Aggregate Exposure (USD Eq.)', value: formatMoney(aggregateExposureUsd, 'USD') },
                { label: 'Indicative Ask (USD Eq.)', value: formatMoney(aggregateAskUsd, 'USD') },
                { label: 'Avg Discount to Face', value: `${avgDiscountPct}%` },
                { label: 'Open Listings', value: String(liqItems.length) },
              ].map(k => (
                <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
                  <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
                  <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
                </div>
              ))}
            </div>
          </LiqSubPageHeader>

          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search DRR, debtor, country…" className="h-9 rounded-full pl-8 text-xs" />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-9 w-48 rounded-full text-xs"><SlidersHorizontal className="mr-1.5 size-3 text-muted-foreground" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Categories</SelectItem>
                  {LIQUIDATION_CATEGORIES.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={mechanismFilter} onValueChange={setMechanismFilter}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Mechanisms</SelectItem>
                  <SelectItem value="Open Auction">Open Auction</SelectItem>
                  <SelectItem value="Sealed Bid">Sealed Bid</SelectItem>
                  <SelectItem value="Negotiated Sale">Negotiated Sale</SelectItem>
                  <SelectItem value="Buyback Offer">Buyback Offer</SelectItem>
                  <SelectItem value="Portfolio Sale">Portfolio Sale</SelectItem>
                  <SelectItem value="Recovery-Linked">Recovery-Linked</SelectItem>
                </SelectContent>
              </Select>
              <Select value={jurisdiction} onValueChange={setJurisdiction}>
                <SelectTrigger className="h-9 w-36 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Countries</SelectItem>
                  {jurisdictions.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={transferFilter} onValueChange={setTransferFilter}>
                <SelectTrigger className="h-9 w-44 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Transferability</SelectItem>
                  <SelectItem value="Transferable">Transferable</SelectItem>
                  <SelectItem value="Transferable with Conditions">With Conditions</SelectItem>
                  <SelectItem value="Consent Required">Consent Required</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="highest-exposure">Highest Exposure</SelectItem>
                  <SelectItem value="highest-discount">Highest Discount</SelectItem>
                  <SelectItem value="lowest-dpd">Lowest DPD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2.5 text-xs">
                {activeFilters.map(f => (
                  <button key={f.key} type="button" onClick={f.clear} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {f.label} <X className="size-3" />
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="ml-1 text-[11px] font-semibold text-muted-foreground hover:text-primary">Clear all</button>
              </div>
            )}
          </Card>

          {filtered.length === 0 ? (
            <Card className="glass-card rounded-2xl border p-12 text-center">
              <h3 className="text-base font-semibold">No matching distressed opportunities</h3>
              <p className="mt-1 text-xs text-muted-foreground">Adjust category, mechanism, country, or transferability filters.</p>
              <Button size="sm" variant="outline" className="mt-4 rounded-full" onClick={clearAll}>Clear Filters</Button>
            </Card>
          ) : view === 'grid' ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map(op => (
                <OpportunityCard key={op.id} item={op} saved={savedIds.includes(op.id)} compared={compareIds.includes(op.id)} onToggleSave={onToggleSave} onToggleCompare={onToggleCompare} onOpen={openAsset} onAction={onAction} />
              ))}
            </div>
          ) : (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Opportunity / DRR</TableHead>
                      <TableHead>Mechanism</TableHead>
                      <TableHead>DPD</TableHead>
                      <TableHead className="text-right">Exposure</TableHead>
                      <TableHead className="text-right">Asking / Reserve</TableHead>
                      <TableHead>Transferability</TableHead>
                      <TableHead>Checks</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map(op => {
                      const meta = LIQUIDATION_META_MAP[op.drrId];
                      return (
                        <TableRow key={op.id} className="cursor-pointer hover:bg-muted/35" onClick={() => openAsset(op)}>
                          <TableCell>
                            <p className="font-mono text-[10.5px] text-primary">{op.id} · {op.drrId}</p>
                            <p className="text-xs font-semibold">{op.title}</p>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{meta?.mechanism ?? op.saleMechanism}</TableCell>
                          <TableCell className="text-xs font-semibold text-rose-600 tabular-nums">{op.daysOverdue ?? 0}d</TableCell>
                          <TableCell className="text-right text-xs tabular-nums">{formatMoney(op.faceValue, op.currency)}</TableCell>
                          <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoney(op.headlineAmount, op.currency)}</TableCell>
                          <TableCell><StatusBadge label={meta?.transferability ?? 'Transferable'} tone={meta?.transferability === 'Transferable' ? 'success' : 'warning'} /></TableCell>
                          <TableCell><VerificationPillRow checks={op.verification} /></TableCell>
                          <TableCell className="text-right"><Button size="xs" className="rounded-full">Inspect</Button></TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </div>
      ) : section === 'positions' ? (
        <LiquidationPositionsView
          positions={HELD_DISTRESSED_POSITIONS}
          onStartCreate={pos => {
            if (pos?.liquidationStatus === 'Listed') {
              toast.error(`${pos.drrId} is already listed for liquidation — duplicate disposal blocked.`);
              return;
            }
            setWizardPos(pos);
            onNavigate('/marketplace/liquidation/create-listing');
          }}
        />
      ) : section === 'create-listing' ? (
        <LiquidationCreateListingWizard
          positions={HELD_DISTRESSED_POSITIONS}
          preselected={wizardPos}
          currentUser={currentUser}
          onPublish={item => {
            setListings(prev => [item, ...prev]);
            onNavigate('/marketplace/liquidation/my-listings');
          }}
        />
      ) : section === 'my-listings' ? (
        <LiquidationMyListingsView
          listings={listings}
          onTogglePause={id => {
            setListings(prev =>
              prev.map(l =>
                l.id === id
                  ? { ...l, status: l.status === 'Suspended' ? 'Published' : 'Suspended' }
                  : l,
              ),
            );
            toast.info(`Listing ${id} status updated.`);
          }}
          onWithdraw={id => {
            setListings(prev => prev.map(l => (l.id === id ? { ...l, status: 'Withdrawn' } : l)));
            toast.info(`Listing ${id} withdrawn.`);
          }}
          onCreate={() => {
            setWizardPos(undefined);
            onNavigate('/marketplace/liquidation/create-listing');
          }}
        />
      ) : section === 'auctions' ? (
        <LiquidationAuctionsView
          auctions={auctions}
          onUnseal={id => {
            setAuctions(prev =>
              prev.map(a =>
                a.id === id ? { ...a, sealedOpened: true, status: 'Under Evaluation' } : a,
              ),
            );
            toast.success(`Sealed bids authorized & unsealed for ${id}.`);
          }}
        />
      ) : section === 'special' ? (
        <LiquidationSpecialProgramsView
          buybacks={BUYBACK_OPPORTUNITIES}
          portfolios={PORTFOLIO_SALE_PACKAGES}
          recoveryLinked={RECOVERY_LINKED_DEALS}
          onOpenAsset={openByDrr}
        />
      ) : section === 'offers' ? (
        <LiquidationOffersEvalView
          offers={offers}
          onUpdateOffer={updated => setOffers(prev => prev.map(o => (o.id === updated.id ? updated : o)))}
        />
      ) : section === 'buyers' ? (
        <LiquidationBuyersDiligenceView
          buyers={LIQUIDATION_BUYERS}
          approvals={approvals}
          onApproveStage={(approvalId, stageIdx) => {
            setApprovals(prev =>
              prev.map(a => {
                if (a.id !== approvalId) return a;
                const next = a.approvals.map((st, i) => (i === stageIdx ? { ...st, status: 'Approved' as const } : st));
                const allDone = next.every(st => st.status === 'Approved');
                return { ...a, approvals: next, overallStatus: allDone ? 'Approved' : 'Conditional Approval' };
              }),
            );
            toast.success('Disposal authorization step recorded.');
          }}
        />
      ) : section === 'closing' ? (
        <LiquidationClosingView
          consents={consents}
          settlements={settlements}
          onReceiveConsent={id => {
            setConsents(prev => prev.map(c => (c.id === id ? { ...c, status: 'Received' } : c)));
            toast.success(`Consent ${id} marked received.`);
          }}
          onAdvanceSettlement={id => {
            setSettlements(prev =>
              prev.map(s => {
                if (s.id !== id) return s;
                const next = s.status === 'Awaiting Consents' ? 'Settling' : 'Reconciled';
                toast.success(`Settlement ${id} updated to ${next}.`);
                return { ...s, status: next, lrmsStatus: next === 'Reconciled' ? 'Reconciled' : s.lrmsStatus };
              }),
            );
          }}
        />
      ) : (
        <LiquidationPortfolioIntelView history={LIQUIDATION_PORTFOLIO_HISTORY} onNavigate={onNavigate} />
      )}
    </PageShell>
  );
}
