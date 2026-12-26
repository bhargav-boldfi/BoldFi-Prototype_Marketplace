import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BellPlus,
  Bookmark,
  Globe2,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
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
  FINANCING_STRUCTURES_INFO,
  INITIAL_AGREEMENTS,
  INITIAL_ALLOCATIONS,
  INITIAL_APPROVAL_CASES,
  INITIAL_CONDITIONS,
  INITIAL_DILIGENCE_ITEMS,
  INITIAL_FUNDING_INSTRUCTIONS,
  INITIAL_PORTFOLIO_POSITIONS,
  INITIAL_PRIMARY_PROPOSALS,
  PRIMARY_CORRIDORS,
  PRIMARY_PRICING_TREND,
  PRIMARY_SECTORS,
  type CreditApprovalCase,
  type PrimaryProposal,
} from './primary-data';
import {
  PrimaryAllocationsView,
  PrimaryDiligenceApprovalsView,
  PrimaryPortfolioView,
  PrimaryProposalsView,
  PrimaryTransactionsFundingView,
} from './primary-execution-views';
import { PrimaryOpportunityDeepDive } from './primary-opportunity-deep-dive';

type PrimarySubRoute =
  | 'overview'
  | 'discover'
  | 'proposals'
  | 'diligence'
  | 'allocations'
  | 'transactions'
  | 'portfolio'
  | 'saved';

const SUB_NAV: { id: PrimarySubRoute; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview', path: '/marketplace/primary' },
  { id: 'discover', label: 'Discover', path: '/marketplace/primary/opportunities' },
  { id: 'proposals', label: 'Proposals', path: '/marketplace/primary/proposals' },
  { id: 'diligence', label: 'Diligence & Approvals', path: '/marketplace/primary/diligence' },
  { id: 'allocations', label: 'Allocations', path: '/marketplace/primary/allocations' },
  { id: 'transactions', label: 'Agreements & Funding', path: '/marketplace/primary/transactions' },
  { id: 'portfolio', label: 'Portfolio', path: '/marketplace/primary/portfolio' },
  { id: 'saved', label: 'Saved', path: '/marketplace/primary/saved' },
];

function resolveSubRoute(subPath: string): { section: PrimarySubRoute; drrId?: string } {
  const clean = subPath.replace(/^\/marketplace\/primary\/?/, '').replace(/\/+$/, '');
  if (!clean) return { section: 'overview' };
  if (clean === 'opportunities') return { section: 'discover' };
  if (clean.startsWith('opportunities/')) {
    return { section: 'discover', drrId: decodeURIComponent(clean.replace('opportunities/', '')) };
  }
  if (clean === 'proposals') return { section: 'proposals' };
  if (clean === 'diligence') return { section: 'diligence' };
  if (clean === 'allocations') return { section: 'allocations' };
  if (clean === 'transactions') return { section: 'transactions' };
  if (clean === 'portfolio') return { section: 'portfolio' };
  if (clean === 'saved') return { section: 'saved' };
  return { section: 'overview' };
}

export function PrimaryMarketplaceShell({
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

  const primaryItems = useMemo(
    () => opportunities.filter(o => o.market === 'primary'),
    [opportunities],
  );

  const [proposals, setProposals] = useState<PrimaryProposal[]>(INITIAL_PRIMARY_PROPOSALS);
  const [diligenceItems, setDiligenceItems] = useState(INITIAL_DILIGENCE_ITEMS);
  const [approvals, setApprovals] = useState<CreditApprovalCase[]>(INITIAL_APPROVAL_CASES);
  const [allocations, setAllocations] = useState(INITIAL_ALLOCATIONS);
  const [agreements, setAgreements] = useState(INITIAL_AGREEMENTS);
  const [conditions, setConditions] = useState(INITIAL_CONDITIONS);
  const [funding, setFunding] = useState(INITIAL_FUNDING_INSTRUCTIONS);

  // Discovery filters
  const [query, setQuery] = useState('');
  const [assetCategory, setAssetCategory] = useState('All');
  const [industry, setIndustry] = useState('All');
  const [jurisdiction, setJurisdiction] = useState('All');
  const [currency, setCurrency] = useState('All');
  const [risk, setRisk] = useState('All');
  const [tenorBucket, setTenorBucket] = useState('All');
  const [sort, setSort] = useState('recommended');
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const categories = useMemo(() => Array.from(new Set(primaryItems.map(i => i.assetCategory))), [primaryItems]);
  const industries = useMemo(() => Array.from(new Set(primaryItems.map(i => i.industry))), [primaryItems]);
  const jurisdictions = useMemo(() => Array.from(new Set(primaryItems.map(i => i.jurisdiction))), [primaryItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = primaryItems.filter(o => {
      if (
        q &&
        !o.title.toLowerCase().includes(q) &&
        !o.drrId.toLowerCase().includes(q) &&
        !o.originator.toLowerCase().includes(q) &&
        !o.obligor.toLowerCase().includes(q) &&
        !o.industry.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (assetCategory !== 'All' && o.assetCategory !== assetCategory) return false;
      if (industry !== 'All' && o.industry !== industry) return false;
      if (jurisdiction !== 'All' && o.jurisdiction !== jurisdiction) return false;
      if (currency !== 'All' && o.currency !== currency) return false;
      if (risk !== 'All' && o.riskGrade !== risk) return false;
      if (tenorBucket === 'short' && o.tenorDays > 60) return false;
      if (tenorBucket === 'mid' && (o.tenorDays <= 60 || o.tenorDays > 120)) return false;
      if (tenorBucket === 'long' && o.tenorDays <= 120) return false;
      return true;
    });
    if (sort === 'highest-face') return [...list].sort((a, b) => b.faceValue - a.faceValue);
    if (sort === 'highest-req') return [...list].sort((a, b) => b.headlineAmount - a.headlineAmount);
    if (sort === 'maturity') return [...list].sort((a, b) => a.tenorDays - b.tenorDays);
    return list;
  }, [primaryItems, query, assetCategory, industry, jurisdiction, currency, risk, tenorBucket, sort]);

  const totalFaceUsd = primaryItems.reduce((s, o) => s + o.faceValue * (o.currency === 'EUR' ? 1.09 : 1), 0);
  const totalReqUsd = primaryItems.reduce((s, o) => s + o.headlineAmount * (o.currency === 'EUR' ? 1.09 : 1), 0);
  const totalAvailUsd = primaryItems.reduce((s, o) => s + Math.max(0, o.headlineAmount - (o.existingFinancing ?? 0)) * (o.currency === 'EUR' ? 1.09 : 1), 0);
  const savedPrimary = primaryItems.filter(o => savedIds.includes(o.id));
  const pendingApprovalCount = approvals.filter(a => a.status === 'Pending Decision').length;
  const recommendedItems = primaryItems.filter(o => o.recommendedReason);

  const activeFilters = [
    assetCategory !== 'All' && { key: 'cat', label: assetCategory, clear: () => setAssetCategory('All') },
    industry !== 'All' && { key: 'industry', label: industry, clear: () => setIndustry('All') },
    jurisdiction !== 'All' && { key: 'jurisdiction', label: jurisdiction, clear: () => setJurisdiction('All') },
    currency !== 'All' && { key: 'currency', label: currency, clear: () => setCurrency('All') },
    risk !== 'All' && { key: 'risk', label: `Risk ${risk}`, clear: () => setRisk('All') },
    tenorBucket !== 'All' && {
      key: 'tenor',
      label: tenorBucket === 'short' ? '≤ 60 days' : tenorBucket === 'mid' ? '61–120 days' : '> 120 days',
      clear: () => setTenorBucket('All'),
    },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearAll = () => {
    setQuery('');
    setAssetCategory('All');
    setIndustry('All');
    setJurisdiction('All');
    setCurrency('All');
    setRisk('All');
    setTenorBucket('All');
    setSort('recommended');
  };

  const openDetail = (item: Opportunity) => onNavigate(`/marketplace/primary/opportunities/${item.drrId}`);
  const openDrrById = (id: string) => onNavigate(`/marketplace/primary/opportunities/${id}`);

  const selectedOpportunity = drrId
    ? primaryItems.find(o => o.drrId === drrId) ?? opportunities.find(o => o.drrId === drrId)
    : undefined;

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO sidebar) */}
      <GlassTabBar
        layoutId="boldfi-primary-subnav"
        items={SUB_NAV.map(nav => ({
          id: nav.id,
          label: nav.label,
          active: !drrId && section === nav.id,
          badge:
            nav.id === 'proposals'
              ? proposals.length
              : nav.id === 'diligence' && pendingApprovalCount > 0
                ? pendingApprovalCount
                : nav.id === 'saved' && savedPrimary.length > 0
                  ? savedPrimary.length
                  : undefined,
          onClick: () => onNavigate(nav.path),
        }))}
        trailing={
          <>
            <ShieldCheck className="size-3.5 text-primary" /> Originated in participant portals
          </>
        }
      />

      {/* Dedicated Opportunity Deep Dive */}
      {selectedOpportunity ? (
        <PrimaryOpportunityDeepDive
          opportunity={selectedOpportunity}
          currentUser={currentUser}
          saved={savedIds.includes(selectedOpportunity.id)}
          compared={compareIds.includes(selectedOpportunity.id)}
          onToggleSave={onToggleSave}
          onToggleCompare={onToggleCompare}
          onSubmitProposal={p => setProposals(prev => [p, ...prev])}
          onNavigate={onNavigate}
          onBack={() => onNavigate('/marketplace/primary/opportunities')}
        />
      ) : section === 'overview' ? (
        /* Primary Marketplace Home */
        <div className="space-y-10">
          <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_68px_-26px_rgba(4,28,75,0.45)] sm:px-10 sm:py-12">
            <img
              src={resolveAssetImage('images/market-primary.jpg')}
              alt=""
              aria-hidden="true"
              onError={handleImgFallback}
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-100"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/76 via-[#041c4b]/42 to-[#041c4b]/22"
            />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041c4b]/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-[#00e6b8]" />
                Primary Financing Marketplace · Live Opportunities
              </span>
              <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] drop-shadow-[0_4px_20px_rgba(4,28,75,0.6)] sm:text-[42px]">
                Discover verified receivables seeking institutional capital.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(4,28,75,0.7)]">
                Evaluate canonical Digital Receivable Records, inspect watermarked evidence rooms, submit structured financing proposals, and settle under enforceable legal rights.
              </p>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  onNavigate('/marketplace/primary/opportunities');
                }}
                className="flex max-w-xl items-center gap-2 rounded-2xl border border-white/45 bg-white/95 p-1.5 text-foreground shadow-xl backdrop-blur-xl"
              >
                <Search className="ml-2.5 size-4 shrink-0 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search DRR ID, originator, obligor, or sector…"
                  className="h-9 border-0 bg-transparent px-1 text-xs shadow-none focus-visible:ring-0 sm:text-sm"
                />
                <Button type="submit" size="sm" className="h-9 rounded-xl px-4 text-xs font-semibold">
                  Discover
                </Button>
              </form>

              {/* Quick Filter Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['All Assets', ...categories].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setAssetCategory(cat === 'All Assets' ? 'All' : cat);
                      onNavigate('/marketplace/primary/opportunities');
                    }}
                    className="rounded-full border border-white/30 bg-[#041c4b]/35 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md transition-colors hover:bg-white hover:text-[#041c4b]"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Permission-Scoped KPI Strip */}
            <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Published Opportunities', value: String(primaryItems.length) },
                { label: 'Gross Face Value (USD Eq.)', value: formatMoney(totalFaceUsd, 'USD') },
                { label: 'Financing Requested (USD Eq.)', value: formatMoney(totalReqUsd, 'USD') },
                { label: 'Available to Finance (USD Eq.)', value: formatMoney(totalAvailUsd, 'USD') },
              ].map(s => (
                <div key={s.label} className="rounded-2xl border border-white/25 bg-[#041c4b]/44 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10.5px] font-medium text-white/80">{s.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Featured Primary Opportunities */}
          <section>
            <SectionHeader
              eyebrow="Institutional Supply"
              title="Featured primary opportunities"
              description="Verified receivables and contractual payment obligations currently open for expressions of interest and financing proposals."
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1 rounded-full text-xs" onClick={() => onNavigate('/marketplace/primary/opportunities')}>
                  Discover all <ArrowRight className="size-3.5" />
                </Button>
              }
            />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {primaryItems.map(op => (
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

          {/* Recommended & Recently Published */}
          {recommendedItems.length > 0 && (
            <section className="grid gap-5 lg:grid-cols-3">
              <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-2 dark:border-white/[0.11]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                    <Sparkles className="size-3.5" /> Recommended for {currentUser.institution}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {recommendedItems.map(r => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => openDetail(r)}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-border/60 bg-background/65 p-3.5 text-left text-xs transition-colors hover:border-primary/40"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-semibold text-primary">{r.drrId}</span>
                        <p className="mt-1 line-clamp-2 font-semibold text-foreground">{r.title}</p>
                      </div>
                      <div className="border-t border-border/50 pt-2">
                        <p className="font-semibold text-primary tabular-nums">{r.indicativeRate}</p>
                        <p className="text-[10.5px] text-muted-foreground">{r.jurisdiction} · {r.riskGrade}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <p className="mb-3 text-[10.5px] font-bold uppercase tracking-wider text-primary">Recently Published</p>
                <div className="space-y-2">
                  {primaryItems.slice(0, 3).map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openDetail(item)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3 py-2.5 text-left text-xs hover:border-primary/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{item.title}</p>
                        <p className="text-[10.5px] text-muted-foreground">{item.listedAt} · {item.currency}</p>
                      </div>
                      <span className="shrink-0 font-semibold text-primary tabular-nums">{formatMoney(item.headlineAmount, item.currency)}</span>
                    </button>
                  ))}
                </div>
              </Card>
            </section>
          )}

          {/* Sector & Corridor Discovery */}
          <section className="grid gap-5 lg:grid-cols-2">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <h3 className="text-base font-semibold">Discovery by Sector</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Live primary asset supply segmented by commercial industry.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {PRIMARY_SECTORS.map(sec => (
                  <button
                    key={sec.name}
                    type="button"
                    onClick={() => {
                      setIndustry(sec.name);
                      onNavigate('/marketplace/primary/opportunities');
                    }}
                    className="flex flex-col gap-1 rounded-xl border border-border/60 bg-background/65 p-3.5 text-left transition-colors hover:border-primary/40"
                  >
                    <p className="text-xs font-semibold text-foreground">{sec.name}</p>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-semibold tabular-nums">{sec.volume}</span>
                      <span className="text-[11px] font-medium text-primary">{sec.yield}</span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <h3 className="text-base font-semibold">Active Trade Corridors</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Cross-border and domestic receivables grouped by legal jurisdiction.</p>
              <div className="mt-4 space-y-2.5">
                {PRIMARY_CORRIDORS.map(c => (
                  <div key={c.corridor} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Globe2 className="size-4 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">{c.corridor}</p>
                        <p className="text-[10.5px] text-muted-foreground">{c.assetClass} · {c.currency}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">{c.volume}</p>
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">{c.grade}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* Financing Structures & Pricing Intelligence */}
          <section className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-7 dark:border-white/[0.11]">
              <h3 className="text-base font-semibold">Supported Financing Structures</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {FINANCING_STRUCTURES_INFO.map(st => (
                  <div key={st.name} className="rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-foreground">{st.name}</p>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{st.settlement}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{st.summary}</p>
                    <p className="mt-2 text-[10.5px] font-medium text-foreground">Typical Advance: <span className="text-primary">{st.typicalAdvance}</span></p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                    <TrendingUp className="size-3" /> Market Pricing
                  </p>
                  <h3 className="text-base font-semibold">Avg Yield (% p.a.)</h3>
                </div>
                <StatusBadge label="Indicative" tone="info" />
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={PRIMARY_PRICING_TREND} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[7, 9.5]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `${v ?? 0}%`} />
                    <Area type="monotone" dataKey="avgYield" name="Avg Yield" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </section>

          {/* How Primary Financing Works */}
          <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
            <h3 className="text-base font-semibold">From Discovery to Funded Position</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { step: '01', title: 'Discover & Verify', text: 'Filter verified receivables, review canonical DRR records, and inspect watermarked evidence.' },
                { step: '02', title: 'Diligence & Propose', text: 'Run sensitivity stress tests, clear underwriting items, and submit structured proposals.' },
                { step: '03', title: 'Approve & Allocate', text: 'Route through credit committee approvals, lock syndicated allocations, and sign deeds via TSAS.' },
                { step: '04', title: 'Settle & Monitor', text: 'Release maker-checker funding instructions, reconcile bank receipts, and track maturities.' },
              ].map(s => (
                <div key={s.step} className="rounded-xl border border-border/60 bg-background/65 p-4 text-xs">
                  <span className="font-mono font-bold text-primary">{s.step}</span>
                  <p className="mt-1 text-sm font-semibold">{s.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : section === 'discover' ? (
        /* Full Discover Opportunities Interface */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Discover Primary Opportunities</h1>
              <p className="text-xs text-muted-foreground">
                Showing {filtered.length} of {primaryItems.length} verified receivables open for institutional financing proposals.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-9 gap-1.5 rounded-full text-xs font-semibold"
                onClick={() => toast.success('Saved search alert activated for current Primary criteria.')}
              >
                <BellPlus className="size-3.5 text-primary" /> Save Alert
              </Button>
              <div className="flex items-center gap-1 rounded-full border border-border/70 bg-white/75 p-1">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setView('grid')}
                  className={cn('grid size-7 place-items-center rounded-full', view === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground')}
                >
                  <LayoutGrid className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Table view"
                  onClick={() => setView('table')}
                  className={cn('grid size-7 place-items-center rounded-full', view === 'table' ? 'bg-primary text-white' : 'text-muted-foreground')}
                >
                  <List className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search DRR, title, obligor…"
                  className="h-9 rounded-full pl-8 text-xs"
                />
              </div>

              <Select value={assetCategory} onValueChange={setAssetCategory}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Asset Types</SelectItem>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger className="h-9 w-44 rounded-full text-xs"><SlidersHorizontal className="mr-1.5 size-3 text-muted-foreground" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Industries</SelectItem>
                  {industries.map(ind => <SelectItem key={ind} value={ind}>{ind}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={jurisdiction} onValueChange={setJurisdiction}>
                <SelectTrigger className="h-9 w-36 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Countries</SelectItem>
                  {jurisdictions.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-9 w-28 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Currency</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>

              <Select value={tenorBucket} onValueChange={setTenorBucket}>
                <SelectTrigger className="h-9 w-32 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Tenors</SelectItem>
                  <SelectItem value="short">≤ 60 days</SelectItem>
                  <SelectItem value="mid">61–120 days</SelectItem>
                  <SelectItem value="long">&gt; 120 days</SelectItem>
                </SelectContent>
              </Select>

              <Select value={risk} onValueChange={setRisk}>
                <SelectTrigger className="h-9 w-28 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Risk</SelectItem>
                  {['A-', 'BBB+', 'BBB'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="highest-face">Highest Face Value</SelectItem>
                  <SelectItem value="highest-req">Highest Requested</SelectItem>
                  <SelectItem value="maturity">Earliest Maturity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2.5 text-xs">
                {activeFilters.map(f => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={f.clear}
                    className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary/15"
                  >
                    {f.label} <X className="size-3" />
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="ml-1 text-[11px] font-semibold text-muted-foreground hover:text-primary">
                  Clear all
                </button>
              </div>
            )}
          </Card>

          {filtered.length === 0 ? (
            <Card className="glass-card rounded-2xl border p-12 text-center">
              <h3 className="text-base font-semibold">No matching primary opportunities</h3>
              <p className="mt-1 text-xs text-muted-foreground">Adjust industry, jurisdiction, tenor, or risk filters to broaden discovery.</p>
              <Button size="sm" variant="outline" className="mt-4 rounded-full" onClick={clearAll}>Clear Filters</Button>
            </Card>
          ) : view === 'grid' ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map(op => (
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
          ) : (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>DRR / Opportunity</TableHead>
                      <TableHead>Jurisdiction</TableHead>
                      <TableHead className="text-right">Face Value</TableHead>
                      <TableHead className="text-right">Requested</TableHead>
                      <TableHead>Tenor</TableHead>
                      <TableHead>Indicative Pricing</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map(op => (
                      <TableRow key={op.id} className="cursor-pointer hover:bg-muted/40" onClick={() => openDetail(op)}>
                        <TableCell>
                          <p className="font-mono text-[10.5px] text-primary">{op.drrId}</p>
                          <p className="text-xs font-semibold">{op.title}</p>
                        </TableCell>
                        <TableCell className="text-xs">{op.jurisdiction}</TableCell>
                        <TableCell className="text-right text-xs tabular-nums">{formatMoney(op.faceValue, op.currency)}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(op.headlineAmount, op.currency)}</TableCell>
                        <TableCell className="text-xs tabular-nums">{op.tenorDays}d</TableCell>
                        <TableCell className="text-xs font-medium text-primary">{op.indicativeRate}</TableCell>
                        <TableCell><StatusBadge label={op.riskGrade} tone={op.riskGrade.startsWith('A') ? 'success' : 'info'} /></TableCell>
                        <TableCell><VerificationPillRow checks={op.verification} /></TableCell>
                        <TableCell className="text-right">
                          <Button size="xs" className="rounded-full" onClick={e => { e.stopPropagation(); openDetail(op); }}>Open</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </div>
      ) : section === 'proposals' ? (
        <PrimaryProposalsView
          proposals={proposals}
          onUpdateProposal={updated => setProposals(prev => prev.map(p => (p.id === updated.id ? updated : p)))}
          onOpenDrr={openDrrById}
        />
      ) : section === 'diligence' ? (
        <PrimaryDiligenceApprovalsView
          diligenceItems={diligenceItems}
          approvals={approvals}
          onToggleDiligence={id => {
            setDiligenceItems(prev =>
              prev.map(d =>
                d.id === id ? { ...d, status: d.status === 'Completed' ? 'In Progress' : 'Completed' } : d,
              ),
            );
            toast.success('Diligence checklist item updated.');
          }}
          onDecideApproval={(id, status) => {
            setApprovals(prev => prev.map(a => (a.id === id ? { ...a, status } : a)));
          }}
        />
      ) : section === 'allocations' ? (
        <PrimaryAllocationsView
          allocations={allocations}
          onConfirmAllocation={id => {
            setAllocations(prev => prev.map(a => (a.id === id ? { ...a, status: 'Confirmed' } : a)));
            toast.success(`Allocation ${id} confirmed.`);
          }}
          onAdjustAllocation={(id, amount) => {
            setAllocations(prev => prev.map(a => (a.id === id ? { ...a, allocatedAmount: amount } : a)));
          }}
        />
      ) : section === 'transactions' ? (
        <PrimaryTransactionsFundingView
          agreements={agreements}
          conditions={conditions}
          fundingInstructions={funding}
          onSignAgreement={id => {
            setAgreements(prev =>
              prev.map(ag => {
                if (ag.id !== id) return ag;
                const signed = Math.min(ag.signatoriesRequired, ag.signatoriesSigned + 1);
                return {
                  ...ag,
                  signatoriesSigned: signed,
                  status: signed >= ag.signatoriesRequired ? 'Effective' : 'Partially Signed',
                };
              }),
            );
            toast.success(`TSAS signature recorded on ${id}.`);
          }}
          onToggleCondition={id => {
            setConditions(prev =>
              prev.map(cp =>
                cp.id === id ? { ...cp, status: cp.status === 'Satisfied' ? 'Pending' : 'Satisfied' } : cp,
              ),
            );
          }}
          onAdvanceFunding={id => {
            setFunding(prev =>
              prev.map(f => {
                if (f.id !== id) return f;
                if (f.status === 'Awaiting Authorization') {
                  toast.success(`Funding instruction ${id} authorized.`);
                  return { ...f, checker: currentUser.name, status: 'Authorized' };
                }
                if (f.status === 'Authorized') {
                  toast.success(`Funding instruction ${id} submitted to bank.`);
                  return { ...f, status: 'Submitted to Bank' };
                }
                toast.success(`Bank settlement reconciled on ${id}.`);
                return { ...f, status: 'Reconciled' };
              }),
            );
          }}
        />
      ) : section === 'portfolio' ? (
        <PrimaryPortfolioView
          positions={INITIAL_PORTFOLIO_POSITIONS}
          onNavigate={onNavigate}
          onOpenDrr={openDrrById}
        />
      ) : (
        savedPrimary.length === 0 ? (
          <Card className="glass-card rounded-2xl border p-12 text-center">
            <Bookmark className="mx-auto size-8 text-muted-foreground/60" />
            <h3 className="mt-3 text-base font-semibold">No saved primary opportunities</h3>
            <p className="mt-1 text-xs text-muted-foreground">Bookmark primary deals to review and compare them here.</p>
            <Button size="sm" className="mt-4 rounded-full" onClick={() => onNavigate('/marketplace/primary/opportunities')}>
              Discover Opportunities
            </Button>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {savedPrimary.map(op => (
              <OpportunityCard
                key={op.id}
                item={op}
                saved
                compared={compareIds.includes(op.id)}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
                onOpen={openDetail}
                onAction={onAction}
              />
            ))}
          </div>
        )
      )}
    </PageShell>
  );
}
