import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BellPlus,
  Compass,
  LayoutGrid,
  List,
  Repeat2,
  Search,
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
import {
  INITIAL_ACQUISITION_MANDATES,
  INITIAL_CONSENTS,
  INITIAL_OWNED_POSITIONS,
  INITIAL_OWNERSHIP_TRANSFERS,
  INITIAL_SECONDARY_AGREEMENTS,
  INITIAL_SECONDARY_LISTINGS,
  INITIAL_SECONDARY_OFFERS,
  INITIAL_SECONDARY_PORTFOLIO,
  INITIAL_SECONDARY_SETTLEMENTS,
  POSITION_META_MAP,
  SECONDARY_MARKET_SERIES,
  type AcquisitionMandate,
  type SecondaryOffer,
} from './secondary-data';
import {
  SecondaryDiligenceView,
  SecondaryMandatesView,
  SecondaryMyListingsView,
  SecondaryOffersView,
  SecondaryPortfolioView,
  SecondarySellWizard,
  SecondaryTransactionsView,
} from './secondary-execution-views';
import { SecondaryPositionDeepDive } from './secondary-position-deep-dive';

type SecondarySubRoute =
  | 'overview'
  | 'discover'
  | 'sell'
  | 'my-listings'
  | 'mandates'
  | 'offers'
  | 'diligence'
  | 'closing'
  | 'portfolio';

const SUB_NAV: { id: SecondarySubRoute; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview', path: '/marketplace/secondary' },
  { id: 'discover', label: 'Discover Positions', path: '/marketplace/secondary/positions' },
  { id: 'sell', label: 'Sell / Transfer', path: '/marketplace/secondary/sell' },
  { id: 'my-listings', label: 'My Listings', path: '/marketplace/secondary/my-listings' },
  { id: 'mandates', label: 'Mandates', path: '/marketplace/secondary/acquisition-mandates' },
  { id: 'offers', label: 'Offers', path: '/marketplace/secondary/offers' },
  { id: 'diligence', label: 'Diligence', path: '/marketplace/secondary/diligence' },
  { id: 'closing', label: 'Closing & Consents', path: '/marketplace/secondary/transactions' },
  { id: 'portfolio', label: 'Portfolio', path: '/marketplace/secondary/portfolio' },
];

function resolveSubRoute(subPath: string): { section: SecondarySubRoute; drrId?: string } {
  const clean = subPath.replace(/^\/marketplace\/secondary\/?/, '').replace(/\/+$/, '');
  if (!clean) return { section: 'overview' };
  if (clean === 'positions') return { section: 'discover' };
  if (clean.startsWith('positions/')) {
    return { section: 'discover', drrId: decodeURIComponent(clean.replace('positions/', '')) };
  }
  if (clean === 'sell') return { section: 'sell' };
  if (clean === 'my-listings') return { section: 'my-listings' };
  if (clean === 'acquisition-mandates') return { section: 'mandates' };
  if (clean === 'offers') return { section: 'offers' };
  if (clean === 'diligence') return { section: 'diligence' };
  if (clean === 'transactions') return { section: 'closing' };
  if (clean === 'portfolio') return { section: 'portfolio' };
  return { section: 'overview' };
}

export function SecondaryMarketplaceShell({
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
  const { section, drrId } = resolveSubRoute(currentPath);

  const secondaryItems = useMemo(
    () => opportunities.filter(o => o.market === 'secondary'),
    [opportunities],
  );

  const [listings, setListings] = useState(INITIAL_SECONDARY_LISTINGS);
  const [mandates, setMandates] = useState<AcquisitionMandate[]>(INITIAL_ACQUISITION_MANDATES);
  const [offers, setOffers] = useState<SecondaryOffer[]>(INITIAL_SECONDARY_OFFERS);
  const [consents, setConsents] = useState(INITIAL_CONSENTS);
  const [agreements, setAgreements] = useState(INITIAL_SECONDARY_AGREEMENTS);
  const [settlements, setSettlements] = useState(INITIAL_SECONDARY_SETTLEMENTS);
  const [ownership, setOwnership] = useState(INITIAL_OWNERSHIP_TRANSFERS);

  // Discovery filter states
  const [query, setQuery] = useState('');
  const [transferFilter, setTransferFilter] = useState('All');
  const [listingType, setListingType] = useState('All');
  const [jurisdiction, setJurisdiction] = useState('All');
  const [risk, setRisk] = useState('All');
  const [sort, setSort] = useState('recommended');
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const jurisdictions = useMemo(() => Array.from(new Set(secondaryItems.map(i => i.jurisdiction))), [secondaryItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = secondaryItems.filter(o => {
      const meta = POSITION_META_MAP[o.drrId];
      if (
        q &&
        !o.title.toLowerCase().includes(q) &&
        !o.drrId.toLowerCase().includes(q) &&
        !(o.tokenSymbol?.toLowerCase().includes(q) ?? false) &&
        !o.obligor.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (transferFilter !== 'All' && meta?.transferability !== transferFilter) return false;
      if (listingType !== 'All' && meta?.listingType !== listingType) return false;
      if (jurisdiction !== 'All' && o.jurisdiction !== jurisdiction) return false;
      if (risk !== 'All' && o.riskGrade !== risk) return false;
      return true;
    });
    if (sort === 'highest-val') return [...list].sort((a, b) => b.headlineAmount - a.headlineAmount);
    if (sort === 'shortest-tenor') return [...list].sort((a, b) => a.tenorDays - b.tenorDays);
    return list;
  }, [secondaryItems, query, transferFilter, listingType, jurisdiction, risk, sort]);

  const totalListedPrincipal = secondaryItems.reduce((s, o) => s + o.faceValue, 0);
  const avgYtm = (
    secondaryItems.reduce((s, o) => s + (POSITION_META_MAP[o.drrId]?.expectedYtmPct ?? 11), 0) /
    Math.max(1, secondaryItems.length)
  ).toFixed(1);
  const avgDiscount = (
    secondaryItems.reduce((s, o) => s + (POSITION_META_MAP[o.drrId]?.discountPct ?? 3.5), 0) /
    Math.max(1, secondaryItems.length)
  ).toFixed(1);
  const openDetail = (item: Opportunity) => onNavigate(`/marketplace/secondary/positions/${item.drrId}`);

  const selectedOpportunity = drrId
    ? secondaryItems.find(o => o.drrId === drrId) ?? opportunities.find(o => o.drrId === drrId)
    : undefined;

  const activeFilters = [
    transferFilter !== 'All' && { key: 'tr', label: transferFilter, clear: () => setTransferFilter('All') },
    listingType !== 'All' && { key: 'lt', label: listingType, clear: () => setListingType('All') },
    jurisdiction !== 'All' && { key: 'jur', label: jurisdiction, clear: () => setJurisdiction('All') },
    risk !== 'All' && { key: 'risk', label: `Risk ${risk}`, clear: () => setRisk('All') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearAllFilters = () => {
    setQuery('');
    setTransferFilter('All');
    setListingType('All');
    setJurisdiction('All');
    setRisk('All');
    setSort('recommended');
  };

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO sidebar) */}
      <GlassTabBar
        layoutId="boldfi-secondary-subnav"
        items={SUB_NAV.map(nav => ({
          id: nav.id,
          label: nav.label,
          active: !drrId && section === nav.id,
          badge:
            nav.id === 'my-listings'
              ? listings.length
              : nav.id === 'offers'
                ? offers.length
                : nav.id === 'mandates'
                  ? mandates.length
                  : undefined,
          onClick: () => onNavigate(nav.path),
        }))}
      />

      {/* Dedicated Position Deep Dive */}
      {selectedOpportunity ? (
        <SecondaryPositionDeepDive
          opportunity={selectedOpportunity}
          currentUser={currentUser}
          saved={savedIds.includes(selectedOpportunity.id)}
          compared={compareIds.includes(selectedOpportunity.id)}
          onToggleSave={onToggleSave}
          onToggleCompare={onToggleCompare}
          onSubmitOffer={o => setOffers(prev => [o, ...prev])}
          onNavigate={onNavigate}
          onBack={() => onNavigate('/marketplace/secondary/positions')}
        />
      ) : section === 'overview' ? (
        <div className="space-y-10">
          {/* Hero Banner with crisp visible imagery */}
          <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_68px_-26px_rgba(4,28,75,0.45)] sm:px-10 sm:py-12">
            <img
              src={resolveAssetImage('images/market-secondary.jpg')}
              alt=""
              aria-hidden="true"
              onError={handleImgFallback}
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/76 via-[#041c4b]/42 to-[#041c4b]/22" />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041c4b]/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-[#00e6b8]" />
                Secondary Liquidity Marketplace · Existing Funded Positions
              </span>
              <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] drop-shadow-[0_4px_20px_rgba(4,28,75,0.6)] sm:text-[42px]">
                Discover liquidity. Trade existing positions.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(4,28,75,0.7)]">
                Transfer or acquire eligible receivable-backed positions, tokenised beneficial interests, and private credit exposures with full legal rights reconciliation.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button size="sm" className="h-10 gap-1.5 rounded-full bg-white px-5 text-xs font-semibold text-[#041c4b] hover:bg-white/92" onClick={() => onNavigate('/marketplace/secondary/sell')}>
                  Sell / Transfer Position <ArrowRight className="size-3.5" />
                </Button>
                <Button size="sm" variant="outline" className="h-10 gap-1.5 rounded-full border-white/50 bg-[#041c4b]/35 px-5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#041c4b]/55" onClick={() => onNavigate('/trade')}>
                  <Repeat2 className="size-3.5" /> Live Token Order Book
                </Button>
              </div>
            </div>

            <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Active Listings', value: String(secondaryItems.length) },
                { label: 'Listed Position Principal', value: formatMoney(totalListedPrincipal, 'USD') },
                { label: 'Positions Accepting Offers', value: String(secondaryItems.length) },
                { label: 'Active Acquisition Mandates', value: String(mandates.length) },
              ].map(s => (
                <div key={s.label} className="rounded-2xl border border-white/25 bg-[#041c4b]/44 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10.5px] font-medium text-white/80">{s.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Featured Secondary Positions */}
          <section>
            <SectionHeader
              eyebrow="Institutional Transfers"
              title="Featured positions accepting offers"
              description="Existing funded positions available for negotiated acquisition, auction bidding, or instant tokenised DvP settlement."
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1 rounded-full text-xs" onClick={() => onNavigate('/marketplace/secondary/positions')}>
                  Discover all <ArrowRight className="size-3.5" />
                </Button>
              }
            />
            <div className="grid gap-5 md:grid-cols-3">
              {secondaryItems.map(op => (
                <OpportunityCard
                  key={op.id}
                  item={op}
                  saved={savedIds.includes(op.id)}
                  compared={compareIds.includes(op.id)}
                  onToggleSave={onToggleSave}
                  onToggleCompare={onToggleCompare}
                  onOpen={openDetail}
                  onAction={onAction}
                />
              ))}
            </div>
          </section>

          {/* Market Intelligence + How Transfers Work */}
          <section className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Secondary Liquidity</p>
                  <h3 className="text-base font-semibold">Indicative Price-to-Par Trend</h3>
                </div>
                <Button size="xs" variant="ghost" className="gap-1 text-primary" onClick={() => onNavigate('/trade')}>
                  Order Book <ArrowUpRight className="size-3" />
                </Button>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SECONDARY_MARKET_SERIES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[95, 97.5]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `${v ?? 0}% par`} />
                    <Area type="monotone" dataKey="avgPricePct" name="Avg Price" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
              <h3 className="text-base font-semibold">How Secondary Transfers Work</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { step: '01', title: 'Discover & Qualify', text: 'Verify buyer mandate eligibility, balance reconciliation, and legal transferability.' },
                  { step: '02', title: 'Offer & Negotiate', text: 'Submit whole or partial purchase offers and compare using the 7-dimension scorecard.' },
                  { step: '03', title: 'Consents & TSAS Deeds', text: 'Collect mandatory trustee/servicer approvals and execute transfer certificates.' },
                  { step: '04', title: 'DvP & Ownership Sync', text: 'Settle net consideration and update LRMS legal title & tokenised records.' },
                ].map(s => (
                  <div key={s.step} className="rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                    <span className="font-mono font-bold text-primary">{s.step}</span>
                    <p className="mt-0.5 font-semibold">{s.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{s.text}</p>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        </div>
      ) : section === 'discover' ? (
        <div className="space-y-5">
          {/* Polished Frosted Discovery Header Card */}
          <div className="glass-panel rounded-[24px] border border-white/85 p-5 shadow-[0_18px_46px_-26px_rgba(15,23,42,0.24),inset_0_1px_0_rgba(255,255,255,0.95)] sm:p-6 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 to-cyan-400/12 text-primary shadow-xs">
                  <Compass className="size-5" />
                </span>
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
                    Secondary Liquidity · Live Inventory
                  </p>
                  <h1 className="mt-0.5 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                    Discover Secondary Positions
                  </h1>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-[13px]">
                    Showing <strong className="text-foreground">{filtered.length}</strong> of {secondaryItems.length} verified, transferable positions accepting institutional offers.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold"
                  onClick={() => toast.success('Saved search alert activated for Secondary positions.')}
                >
                  <BellPlus className="size-3.5 text-primary" /> Save Alert
                </Button>
                <div className="flex items-center gap-1 rounded-full border border-border/70 bg-white/80 p-1 shadow-xs">
                  <button type="button" aria-label="Grid view" onClick={() => setView('grid')} className={cn('grid size-7 place-items-center rounded-full transition-colors', view === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground')}><LayoutGrid className="size-3.5" /></button>
                  <button type="button" aria-label="Table view" onClick={() => setView('table')} className={cn('grid size-7 place-items-center rounded-full transition-colors', view === 'table' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground')}><List className="size-3.5" /></button>
                </div>
              </div>
            </div>

            {/* Live KPI Strip */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Transferable Principal', value: formatMoney(totalListedPrincipal, 'USD') },
                { label: 'Avg Indicative YTM', value: `${avgYtm}%` },
                { label: 'Avg Discount to Par', value: `−${avgDiscount}%` },
                { label: 'Open Listings', value: String(secondaryItems.length) },
              ].map(k => (
                <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
                  <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
                  <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
                </div>
              ))}
            </div>
          </div>

          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search DRR, tDRR symbol, obligor…" className="h-9 rounded-full pl-8 text-xs" />
              </div>
              <Select value={transferFilter} onValueChange={setTransferFilter}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SlidersHorizontal className="mr-1.5 size-3 text-muted-foreground" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Transferability</SelectItem>
                  <SelectItem value="Transferable">Transferable</SelectItem>
                  <SelectItem value="Consent Required">Consent Required</SelectItem>
                  <SelectItem value="Conditional">Conditional</SelectItem>
                </SelectContent>
              </Select>
              <Select value={listingType} onValueChange={setListingType}>
                <SelectTrigger className="h-9 w-36 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Sale Types</SelectItem>
                  <SelectItem value="Fixed Price">Fixed Price</SelectItem>
                  <SelectItem value="Negotiated">Negotiated</SelectItem>
                  <SelectItem value="Open Auction">Open Auction</SelectItem>
                </SelectContent>
              </Select>
              <Select value={jurisdiction} onValueChange={setJurisdiction}>
                <SelectTrigger className="h-9 w-36 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Countries</SelectItem>
                  {jurisdictions.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={risk} onValueChange={setRisk}>
                <SelectTrigger className="h-9 w-28 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Risk</SelectItem>
                  {['A-', 'BBB'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="highest-val">Highest Asking</SelectItem>
                  <SelectItem value="shortest-tenor">Shortest Tenor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2.5 text-xs">
                {activeFilters.map(f => (
                  <button key={f.key} type="button" onClick={f.clear} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary/15">
                    {f.label} <X className="size-3" />
                  </button>
                ))}
                <button type="button" onClick={clearAllFilters} className="ml-1 text-[11px] font-semibold text-muted-foreground hover:text-primary">
                  Clear all
                </button>
              </div>
            )}
          </Card>

          {filtered.length === 0 ? (
            <Card className="glass-card rounded-2xl border p-12 text-center">
              <h3 className="text-base font-semibold">No matching secondary positions</h3>
              <p className="mt-1 text-xs text-muted-foreground">Try adjusting your transferability, sale type, country, or risk filters.</p>
              <Button size="sm" variant="outline" className="mt-4 rounded-full" onClick={clearAllFilters}>Clear Filters</Button>
            </Card>
          ) : view === 'grid' ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map(op => (
                <OpportunityCard key={op.id} item={op} saved={savedIds.includes(op.id)} compared={compareIds.includes(op.id)} onToggleSave={onToggleSave} onToggleCompare={onToggleCompare} onOpen={openDetail} onAction={onAction} />
              ))}
            </div>
          ) : (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Position / DRR</TableHead>
                      <TableHead>Sale Type</TableHead>
                      <TableHead>Transferability</TableHead>
                      <TableHead className="text-right">Asking</TableHead>
                      <TableHead className="text-right">Clean / Disc.</TableHead>
                      <TableHead>Tenor</TableHead>
                      <TableHead>Yield</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map(op => {
                      const meta = POSITION_META_MAP[op.drrId];
                      return (
                        <TableRow key={op.id} className="cursor-pointer hover:bg-muted/35" onClick={() => openDetail(op)}>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <p className="font-mono text-[10.5px] text-primary">{op.drrId}</p>
                              {op.tokenSymbol && (
                                <span className="rounded bg-primary/10 px-1 py-0.5 font-mono text-[9.5px] font-semibold text-primary">{op.tokenSymbol}</span>
                              )}
                            </div>
                            <p className="text-xs font-semibold">{op.title}</p>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{meta?.listingType ?? 'Negotiated'}</TableCell>
                          <TableCell><StatusBadge label={meta?.transferability ?? 'Transferable'} tone={meta?.transferability === 'Transferable' ? 'success' : 'warning'} /></TableCell>
                          <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(op.headlineAmount, op.currency)}</TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {meta ? `${meta.cleanPricePct.toFixed(1)}% (−${meta.discountPct.toFixed(1)}%)` : '—'}
                          </TableCell>
                          <TableCell className="text-xs tabular-nums">{meta?.remainingTenorDays ?? op.tenorDays}d</TableCell>
                          <TableCell className="text-xs font-semibold text-primary">{op.indicativeRate}</TableCell>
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
      ) : section === 'sell' ? (
        <SecondarySellWizard
          ownedPositions={INITIAL_OWNED_POSITIONS}
          currentUser={currentUser}
          onPublishListing={item => {
            setListings(prev => [item, ...prev]);
            onNavigate('/marketplace/secondary/my-listings');
          }}
        />
      ) : section === 'my-listings' ? (
        <SecondaryMyListingsView
          listings={listings}
          onWithdraw={id => {
            setListings(prev => prev.map(l => (l.id === id ? { ...l, status: 'Withdrawn' } : l)));
            toast.info(`Listing ${id} withdrawn.`);
          }}
          onStartSell={() => onNavigate('/marketplace/secondary/sell')}
        />
      ) : section === 'mandates' ? (
        <SecondaryMandatesView
          mandates={mandates}
          currentUser={currentUser}
          onAddMandate={m => setMandates(prev => [m, ...prev])}
        />
      ) : section === 'offers' ? (
        <SecondaryOffersView
          offers={offers}
          onUpdateOffer={updated => setOffers(prev => prev.map(o => (o.id === updated.id ? updated : o)))}
        />
      ) : section === 'diligence' ? (
        <SecondaryDiligenceView currentUser={currentUser} />
      ) : section === 'closing' ? (
        <SecondaryTransactionsView
          consents={consents}
          agreements={agreements}
          settlements={settlements}
          ownership={ownership}
          onReceiveConsent={id => {
            setConsents(prev => prev.map(c => (c.id === id ? { ...c, status: 'Received' } : c)));
            toast.success(`Consent ${id} marked received.`);
          }}
          onSignAgreement={id => {
            setAgreements(prev =>
              prev.map(ag => {
                if (ag.id !== id) return ag;
                const s = Math.min(ag.required, ag.signed + 1);
                return { ...ag, signed: s, status: s >= ag.required ? 'Effective' : 'Partially Signed' };
              }),
            );
            toast.success(`TSAS signature recorded on ${id}.`);
          }}
          onAdvanceSettlement={id => {
            setSettlements(prev =>
              prev.map(s => {
                if (s.id !== id) return s;
                const next = s.status === 'Awaiting Consents' ? 'Submitted' : 'Reconciled';
                toast.success(`Settlement ${id} updated to ${next}.`);
                return { ...s, status: next };
              }),
            );
          }}
          onReconcileOwnership={id => {
            setOwnership(prev =>
              prev.map(o => (o.id === id ? { ...o, lrmsStatus: 'Reconciled', tokenSyncStatus: 'Synced On-Chain' } : o)),
            );
            toast.success(`LRMS & tokenised ownership reconciled for ${id}.`);
          }}
        />
      ) : (
        <SecondaryPortfolioView portfolio={INITIAL_SECONDARY_PORTFOLIO} onNavigate={onNavigate} />
      )}
    </PageShell>
  );
}
