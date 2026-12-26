import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BellPlus,
  Calculator,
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
import { formatMoney, type InstitutionalUser } from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import {
  handleImgFallback,
  PageShell,
  resolveAssetImage,
  SectionHeader,
  StatusBadge,
} from '../ui-kit';
import {
  INITIAL_OTC_ACQUISITIONS,
  INITIAL_OTC_ALERTS,
  INITIAL_OTC_APPROVALS,
  INITIAL_OTC_COLLECTIONS,
  INITIAL_OTC_CONTRACTS,
  INITIAL_OTC_DILIGENCE,
  INITIAL_OTC_EXCEPTIONS,
  INITIAL_OTC_FEES_RESERVES,
  INITIAL_OTC_FUNDING,
  INITIAL_OTC_NEGOTIATIONS,
  INITIAL_OTC_QUOTES,
  INITIAL_OTC_RECOURSE_CLAIMS,
  INITIAL_OTC_RFQS,
  INITIAL_OTC_STRUCTURING,
  OTC_ANALYTICS_SERIES,
  OTC_CORRIDORS,
  OTC_MANDATES,
  OTC_OPPORTUNITIES,
  OTC_TRANSACTION_DISTINCTIONS,
  toUsdEq,
  type OtcApprovalPack,
  type OtcMandate,
  type OtcOpportunity,
  type OtcRfqRecord,
} from './otc-data';
import { OtcDealDetail } from './otc-deal-detail';
import {
  OtcApprovalsAcquisitionView,
  OtcDiligencePricingView,
  OtcFinanceOpsView,
  OtcGovernanceAdminView,
  OtcPortfolioLiquidityView,
  OtcProductsMandatesView,
  OtcRfqNegotiationView,
} from './otc-execution-views';

type OtcRouteSection =
  | 'overview'
  | 'discovery'
  | 'products'
  | 'mandates'
  | 'due-diligence'
  | 'pricing'
  | 'rfq'
  | 'offers'
  | 'negotiations'
  | 'structuring'
  | 'approvals'
  | 'acquisitions'
  | 'portfolio-acquisitions'
  | 'contracts'
  | 'funding'
  | 'collections'
  | 'settlement'
  | 'fees'
  | 'recourse'
  | 'assets'
  | 'portfolio'
  | 'maturity'
  | 'liquidity'
  | 'institutions'
  | 'onboarding'
  | 'access'
  | 'risk'
  | 'legal'
  | 'compliance'
  | 'recovery'
  | 'notifications'
  | 'analytics'
  | 'operations'
  | 'reports'
  | 'settings'
  | 'integrations';

const SUB_NAV: { id: string; label: string; path: string; matches: OtcRouteSection[] }[] = [
  { id: 'overview', label: 'Overview', path: '/otc', matches: ['overview'] },
  { id: 'discovery', label: 'Discover', path: '/otc/discovery', matches: ['discovery'] },
  { id: 'products', label: 'Products & Mandates', path: '/otc/products', matches: ['products', 'mandates'] },
  { id: 'pricing', label: 'Diligence & Pricing', path: '/otc/pricing', matches: ['due-diligence', 'pricing'] },
  { id: 'rfq', label: 'RFQ & Negotiations', path: '/otc/rfq', matches: ['rfq', 'offers', 'negotiations', 'structuring'] },
  { id: 'approvals', label: 'Approvals & Closing', path: '/otc/approvals', matches: ['approvals', 'acquisitions', 'portfolio-acquisitions', 'contracts'] },
  { id: 'funding', label: 'Funding & Recourse', path: '/otc/funding', matches: ['funding', 'collections', 'settlement', 'fees', 'recourse'] },
  { id: 'portfolio', label: 'Assets & Portfolio', path: '/otc/assets', matches: ['assets', 'portfolio', 'maturity', 'liquidity'] },
  {
    id: 'governance',
    label: 'Risk, Ops & Admin',
    path: '/otc/analytics',
    matches: ['institutions', 'onboarding', 'access', 'risk', 'legal', 'compliance', 'recovery', 'notifications', 'analytics', 'operations', 'reports', 'settings', 'integrations'],
  },
];

function resolveOtcRoute(rawPath: string): { section: OtcRouteSection; drrId?: string } {
  const clean = rawPath.replace(/^\/otc\/?/, '').replace(/\/+$/, '');
  if (!clean) return { section: 'overview' };
  if (clean.startsWith('discovery/')) {
    return { section: 'discovery', drrId: decodeURIComponent(clean.replace('discovery/', '')) };
  }
  if (clean.startsWith('assets/')) {
    return { section: 'assets', drrId: decodeURIComponent(clean.replace('assets/', '')) };
  }
  const known: OtcRouteSection[] = [
    'discovery', 'products', 'mandates', 'due-diligence', 'pricing', 'rfq', 'offers', 'negotiations',
    'structuring', 'approvals', 'acquisitions', 'portfolio-acquisitions', 'contracts', 'funding',
    'collections', 'settlement', 'fees', 'recourse', 'assets', 'portfolio', 'maturity', 'liquidity',
    'institutions', 'onboarding', 'access', 'risk', 'legal', 'compliance', 'recovery', 'notifications',
    'analytics', 'operations', 'reports', 'settings', 'integrations',
  ];
  if (known.includes(clean as OtcRouteSection)) return { section: clean as OtcRouteSection };
  return { section: 'overview' };
}

function OtcOpportunityCard({
  item,
  onOpen,
  onQuote,
}: {
  item: OtcOpportunity;
  onOpen: (drrId: string) => void;
  onQuote: (drrId: string) => void;
}) {
  return (
    <Card className="glass-card group flex flex-col overflow-hidden rounded-[22px] border border-white/85 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg dark:border-white/[0.11]">
      <div className="relative h-36 w-full overflow-hidden bg-[#041c4b]">
        <img
          src={resolveAssetImage(item.image)}
          alt=""
          onError={handleImgFallback}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#041c4b]/80 via-[#041c4b]/25 to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#041c4b]/70 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            {item.structure}
          </span>
          <span className="rounded-full bg-emerald-500/85 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            {item.recourseType}
          </span>
        </div>
        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between text-[11px] font-semibold text-white">
          <span className="font-mono opacity-90">{item.drrId}</span>
          <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] backdrop-blur-md">{item.disclosureMode}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{item.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
            {item.obligor} · {item.obligorJurisdiction}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-background/65 p-2.5 text-xs">
          <div>
            <p className="text-[10px] text-muted-foreground">Face Value</p>
            <p className="font-semibold tabular-nums">{formatMoney(item.faceValue, item.currency)}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Indicative Rate</p>
            <p className="font-semibold text-primary tabular-nums">{item.indicativePriceLabel.split(' ')[0]}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Advance / Tenor</p>
            <p className="font-medium tabular-nums">{item.advanceRatePct}% · {item.tenorDays}d</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Grade / Checks</p>
            <p className="font-medium">{item.riskGrade} · {item.eaasStatus === 'Verified' ? 'EaaS ✓' : 'EaaS …'}</p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/50 pt-3">
          <span className="truncate text-[10.5px] text-muted-foreground">{item.distinction}</span>
          <div className="flex shrink-0 gap-1.5">
            <Button size="xs" variant="outline" className="rounded-full" onClick={() => onOpen(item.drrId)}>
              Inspect
            </Button>
            <Button size="xs" className="rounded-full" onClick={() => onQuote(item.drrId)}>
              Quote
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function OtcDeskShell({
  currentPath,
  currentUser,
  onNavigate,
}: {
  currentPath: string;
  currentUser: InstitutionalUser;
  onNavigate: (path: string) => void;
}) {
  const { section, drrId } = resolveOtcRoute(currentPath);

  const [savedIds, setSavedIds] = useState<string[]>(['OTC-OPP-01']);
  const [mandates, setMandates] = useState<OtcMandate[]>(OTC_MANDATES);
  const [diligence, setDiligence] = useState(INITIAL_OTC_DILIGENCE);
  const [rfqs, setRfqs] = useState<OtcRfqRecord[]>(INITIAL_OTC_RFQS);
  const [quotes, setQuotes] = useState(INITIAL_OTC_QUOTES);
  const [negotiations, setNegotiations] = useState(INITIAL_OTC_NEGOTIATIONS);
  const [approvals, setApprovals] = useState<OtcApprovalPack[]>(INITIAL_OTC_APPROVALS);
  const [contracts, setContracts] = useState(INITIAL_OTC_CONTRACTS);
  const [funding, setFunding] = useState(INITIAL_OTC_FUNDING);
  const [feesReserves, setFeesReserves] = useState(INITIAL_OTC_FEES_RESERVES);
  const [alerts, setAlerts] = useState(INITIAL_OTC_ALERTS);
  const [exceptions, setExceptions] = useState(INITIAL_OTC_EXCEPTIONS);

  // Discovery filters
  const [query, setQuery] = useState('');
  const [structureFilter, setStructureFilter] = useState('All');
  const [recourseFilter, setRecourseFilter] = useState('All');
  const [disclosureFilter, setDisclosureFilter] = useState('All');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sort, setSort] = useState('recommended');
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const structures = useMemo(() => Array.from(new Set(OTC_OPPORTUNITIES.map(i => i.structure))), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = OTC_OPPORTUNITIES.filter(o => {
      if (
        q &&
        !o.title.toLowerCase().includes(q) &&
        !o.drrId.toLowerCase().includes(q) &&
        !o.obligor.toLowerCase().includes(q) &&
        !o.seller.toLowerCase().includes(q) &&
        !o.industry.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (structureFilter !== 'All' && o.structure !== structureFilter) return false;
      if (recourseFilter !== 'All' && o.recourseType !== recourseFilter) return false;
      if (disclosureFilter !== 'All' && o.disclosureMode !== disclosureFilter) return false;
      if (currencyFilter !== 'All' && o.currency !== currencyFilter) return false;
      if (riskFilter !== 'All' && o.riskGrade !== riskFilter) return false;
      return true;
    });
    if (sort === 'highest-face') return [...list].sort((a, b) => toUsdEq(b.faceValue, b.currency) - toUsdEq(a.faceValue, a.currency));
    if (sort === 'highest-rate') return [...list].sort((a, b) => b.discountRatePct - a.discountRatePct);
    if (sort === 'shortest-tenor') return [...list].sort((a, b) => a.tenorDays - b.tenorDays);
    return list;
  }, [query, structureFilter, recourseFilter, disclosureFilter, currencyFilter, riskFilter, sort]);

  const totalFaceUsd = OTC_OPPORTUNITIES.reduce((s, o) => s + toUsdEq(o.faceValue, o.currency), 0);
  const totalAvailUsd = OTC_OPPORTUNITIES.reduce((s, o) => s + toUsdEq(o.availableBlock, o.currency), 0);
  const pendingIcCount = approvals.filter(a => a.icDecision === 'Pending Decision').length;
  const openAlertsCount = alerts.filter(a => a.status !== 'Resolved').length;

  const activeFilters = [
    structureFilter !== 'All' && { key: 'str', label: structureFilter, clear: () => setStructureFilter('All') },
    recourseFilter !== 'All' && { key: 'rec', label: recourseFilter, clear: () => setRecourseFilter('All') },
    disclosureFilter !== 'All' && { key: 'disc', label: disclosureFilter, clear: () => setDisclosureFilter('All') },
    currencyFilter !== 'All' && { key: 'cur', label: currencyFilter, clear: () => setCurrencyFilter('All') },
    riskFilter !== 'All' && { key: 'rsk', label: `Grade ${riskFilter}`, clear: () => setRiskFilter('All') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearAll = () => {
    setQuery('');
    setStructureFilter('All');
    setRecourseFilter('All');
    setDisclosureFilter('All');
    setCurrencyFilter('All');
    setRiskFilter('All');
    setSort('recommended');
  };

  const toggleSave = (id: string) => {
    setSavedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const openDrr = (id: string) => onNavigate(`/otc/discovery/${id}`);
  const selectedOpportunity = drrId ? OTC_OPPORTUNITIES.find(o => o.drrId === drrId) : undefined;

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO sidebar) */}
      <GlassTabBar
        layoutId="boldfi-otc-subnav"
        items={SUB_NAV.map(nav => ({
          id: nav.id,
          label: nav.label,
          active: !drrId && nav.matches.includes(section),
          badge:
            nav.id === 'rfq'
              ? rfqs.length
              : nav.id === 'approvals' && pendingIcCount > 0
                ? pendingIcCount
                : nav.id === 'governance' && openAlertsCount > 0
                  ? openAlertsCount
                  : undefined,
          onClick: () => onNavigate(nav.path),
        }))}
        trailing={
          <>
            <ShieldCheck className="size-3.5 text-primary" /> Bilateral OTC · DRR-Anchored
          </>
        }
      />

      {/* Deal Detail Deep Dive */}
      {selectedOpportunity ? (
        <OtcDealDetail
          opportunity={selectedOpportunity}
          currentUser={currentUser}
          saved={savedIds.includes(selectedOpportunity.id)}
          onToggleSave={toggleSave}
          onSubmitRfq={created => setRfqs(prev => [created, ...prev])}
          onNavigate={onNavigate}
          onBack={() => onNavigate('/otc/discovery')}
        />
      ) : section === 'overview' ? (
        <div className="space-y-10">
          {/* Editorial Photo Hero — matching marketplace/primary */}
          <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_68px_-26px_rgba(4,28,75,0.45)] sm:px-10 sm:py-12">
            <img
              src={resolveAssetImage('images/hero-exchange.jpg')}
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
                Factoring &amp; OTC Desk · Bilateral Institutional Execution
              </span>
              <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] drop-shadow-[0_4px_20px_rgba(4,28,75,0.6)] sm:text-[42px]">
                Structure, price, and acquire receivables through bilateral OTC workflows.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(4,28,75,0.7)]">
                Execute recourse and non-recourse factoring, export forfaiting, forward-flow batches, and block DRR trades with separated EaaS verification, LRMS legal perfection, and maker-checker settlement.
              </p>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  onNavigate('/otc/discovery');
                }}
                className="flex max-w-xl items-center gap-2 rounded-2xl border border-white/45 bg-white/95 p-1.5 text-foreground shadow-xl backdrop-blur-xl"
              >
                <Search className="ml-2.5 size-4 shrink-0 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search DRR ID, obligor, structure, or corridor…"
                  className="h-9 border-0 bg-transparent px-1 text-xs shadow-none focus-visible:ring-0 sm:text-sm"
                />
                <Button type="submit" size="sm" className="h-9 rounded-xl px-4 text-xs font-semibold">
                  Discover
                </Button>
              </form>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {['All Structures', ...structures.slice(0, 5)].map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStructureFilter(st === 'All Structures' ? 'All' : st);
                      onNavigate('/otc/discovery');
                    }}
                    className="rounded-full border border-white/30 bg-[#041c4b]/35 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md transition-colors hover:bg-white hover:text-[#041c4b]"
                  >
                    {st}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onNavigate('/otc/pricing')}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-300/40 bg-emerald-500/25 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-emerald-500"
                >
                  <Calculator className="size-3" /> Pricing Calculator
                </button>
              </div>
            </div>

            <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Live Desk Supply (USD Eq.)', value: formatMoney(totalFaceUsd, 'USD') },
                { label: 'Available Blocks (USD Eq.)', value: formatMoney(totalAvailUsd, 'USD') },
                { label: 'Active Bilateral RFQs', value: String(rfqs.length) },
                { label: 'Pending IC Decisions', value: String(pendingIcCount) },
              ].map(s => (
                <div key={s.label} className="rounded-2xl border border-white/25 bg-[#041c4b]/44 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10.5px] font-medium text-white/80">{s.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Featured Factoring & OTC Opportunities */}
          <section>
            <SectionHeader
              eyebrow="Institutional Supply"
              title="Featured factoring & OTC blocks"
              description="Verified bilateral opportunities across disclosed, confidential, and selective-NDA trade corridors."
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1 rounded-full text-xs" onClick={() => onNavigate('/otc/discovery')}>
                  Discover all <ArrowRight className="size-3.5" />
                </Button>
              }
            />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {OTC_OPPORTUNITIES.slice(0, 6).map(item => (
                <OtcOpportunityCard
                  key={item.id}
                  item={item}
                  onOpen={openDrr}
                  onQuote={id => onNavigate(`/otc/discovery/${id}`)}
                />
              ))}
            </div>
          </section>

          {/* Active RFQs + Recommended Mandates */}
          <section className="grid gap-5 lg:grid-cols-3">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-2 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="size-3.5" /> Active RFQs for {currentUser.institution}
                </p>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate('/otc/rfq')}>
                  Open RFQ Desk
                </Button>
              </div>
              <div className="space-y-2.5">
                {rfqs.slice(0, 3).map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onNavigate('/otc/offers')}
                    className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-4 py-3 text-left text-xs transition-colors hover:border-primary/40"
                  >
                    <div>
                      <span className="font-mono text-[10.5px] font-semibold text-primary">{r.id} · {r.drrId}</span>
                      <p className="mt-0.5 font-semibold text-foreground">{r.title}</p>
                      <p className="text-[10.5px] text-muted-foreground">{r.structure} · {formatMoney(r.notional, r.currency)}</p>
                    </div>
                    <div className="text-right">
                      <StatusBadge label={r.status} tone={r.status === 'Approved' ? 'success' : r.status === 'Quotes Ready' ? 'info' : 'warning'} />
                      {r.bestPriceLabel && <p className="mt-1 font-semibold text-primary tabular-nums">{r.bestPriceLabel}</p>}
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Active Corridors</p>
                <Globe2 className="size-4 text-primary" />
              </div>
              <div className="space-y-2">
                {OTC_CORRIDORS.map(c => (
                  <div key={c.corridor} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/65 px-3 py-2 text-xs">
                    <div>
                      <p className="font-semibold">{c.corridor}</p>
                      <p className="text-[10.5px] text-muted-foreground">{c.currency} · {c.grade}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">{c.volume}</p>
                      <p className="text-[10px] text-primary">{c.share}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* 5 Transaction Distinctions + Yield Trend */}
          <section className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-7 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold">Five Supported Legal Structures</h3>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate('/otc/products')}>
                  Catalogue
                </Button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {OTC_TRANSACTION_DISTINCTIONS.slice(0, 4).map(d => (
                  <div key={d.type} className="rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{d.title}</p>
                      <span className={cn('rounded-full px-2 py-0.5 text-[9.5px] font-semibold', d.transfersTitle ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/12 text-amber-700 dark:text-amber-300')}>
                        {d.transfersTitle ? 'True Sale / Title' : 'No Title Transfer'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{d.summary}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                    <TrendingUp className="size-3" /> Desk Pricing
                  </p>
                  <h3 className="text-base font-semibold">Weighted Discount (% p.a.)</h3>
                </div>
                <StatusBadge label="Indicative" tone="info" />
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={OTC_ANALYTICS_SERIES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[7.4, 8.8]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `${v ?? 0}%`} />
                    <Area type="monotone" dataKey="discountPct" name="Avg Discount" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </section>

          {/* 4-step End-to-End Lifecycle */}
          <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
            <h3 className="text-base font-semibold">From Discovery to Perfected Ownership &amp; Collection</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { step: '01', title: 'Discover & Screen', text: 'Filter disclosed, confidential, or selective-NDA blocks by recourse, grade, and corridor.' },
                { step: '02', title: 'Verify & Price', text: 'Separate EaaS evidence from LRMS legal rights and model exact advance, discount, and reserve holdbacks.' },
                { step: '03', title: 'Quote & Approve', text: 'Compare indicative vs. firm quotes, version counteroffers, and clear maker-checker IC sign-off.' },
                { step: '04', title: 'Assign & Collect', text: 'Track funding confirmation separately from legal perfection, then reconcile sweeps and reserve releases.' },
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
      ) : section === 'discovery' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Discover Factoring &amp; OTC Opportunities</h1>
              <p className="text-xs text-muted-foreground">
                Showing {filtered.length} of {OTC_OPPORTUNITIES.length} institutional blocks across factoring, forward-flow, and bilateral token desks.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => toast.success('Saved search alert activated for current OTC filters.')}>
                <BellPlus className="size-3.5 text-primary" /> Save Alert
              </Button>
              <div className="flex items-center gap-1 rounded-full border border-border/70 bg-white/75 p-1">
                <button type="button" aria-label="Grid view" onClick={() => setView('grid')} className={cn('grid size-7 place-items-center rounded-full', view === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  <LayoutGrid className="size-3.5" />
                </button>
                <button type="button" aria-label="Table view" onClick={() => setView('table')} className={cn('grid size-7 place-items-center rounded-full', view === 'table' ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  <List className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search DRR, obligor, seller…" className="h-9 rounded-full pl-8 text-xs" />
              </div>
              <Select value={structureFilter} onValueChange={setStructureFilter}>
                <SelectTrigger className="h-9 w-48 rounded-full text-xs"><SlidersHorizontal className="mr-1.5 size-3 text-muted-foreground" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Structures</SelectItem>
                  {structures.map(st => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={recourseFilter} onValueChange={setRecourseFilter}>
                <SelectTrigger className="h-9 w-36 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Recourse</SelectItem>
                  {['Non-Recourse', 'Recourse', 'Limited Recourse', 'Participation'].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={disclosureFilter} onValueChange={setDisclosureFilter}>
                <SelectTrigger className="h-9 w-36 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Disclosure</SelectItem>
                  {['Disclosed', 'Confidential', 'Selective NDA'].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
                <SelectTrigger className="h-9 w-28 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Currency</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="h-9 w-28 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Grade</SelectItem>
                  {['A', 'A-', 'BBB+', 'BBB'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-40 rounded-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="highest-face">Highest Face (USD)</SelectItem>
                  <SelectItem value="highest-rate">Highest Discount Rate</SelectItem>
                  <SelectItem value="shortest-tenor">Shortest Tenor</SelectItem>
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
              <h3 className="text-base font-semibold">No matching OTC opportunities</h3>
              <p className="mt-1 text-xs text-muted-foreground">Clear filters to browse all factoring and OTC blocks.</p>
              <Button size="sm" variant="outline" className="mt-4 rounded-full" onClick={clearAll}>Clear Filters</Button>
            </Card>
          ) : view === 'grid' ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map(item => (
                <OtcOpportunityCard key={item.id} item={item} onOpen={openDrr} onQuote={id => onNavigate(`/otc/discovery/${id}`)} />
              ))}
            </div>
          ) : (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>DRR / Opportunity</TableHead>
                    <TableHead>Structure / Recourse</TableHead>
                    <TableHead>Disclosure</TableHead>
                    <TableHead className="text-right">Face Value</TableHead>
                    <TableHead className="text-right">Advance / Tenor</TableHead>
                    <TableHead>Indicative Rate</TableHead>
                    <TableHead>EaaS / LRMS</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(o => (
                    <TableRow key={o.id} className="cursor-pointer hover:bg-muted/40" onClick={() => openDrr(o.drrId)}>
                      <TableCell><p className="font-mono text-[10.5px] text-primary">{o.drrId}</p><p className="text-xs font-semibold">{o.title}</p></TableCell>
                      <TableCell><p className="text-xs font-medium">{o.structure}</p><StatusBadge label={o.recourseType} tone={o.recourseType === 'Non-Recourse' ? 'success' : 'warning'} /></TableCell>
                      <TableCell className="text-xs">{o.disclosureMode}</TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(o.faceValue, o.currency)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{o.advanceRatePct}% · {o.tenorDays}d</TableCell>
                      <TableCell className="text-xs font-semibold text-primary tabular-nums">{o.indicativePriceLabel}</TableCell>
                      <TableCell className="text-[11px]">{o.eaasStatus} / {o.lrmsStatus}</TableCell>
                      <TableCell className="text-right"><Button size="xs" className="rounded-full" onClick={e => { e.stopPropagation(); openDrr(o.drrId); }}>Open</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      ) : section === 'products' || section === 'mandates' ? (
        <OtcProductsMandatesView
          mode={section}
          mandates={mandates}
          onCreateMandate={m => setMandates(prev => [m, ...prev])}
          onSwitchMode={onNavigate}
        />
      ) : section === 'due-diligence' || section === 'pricing' ? (
        <OtcDiligencePricingView
          mode={section}
          diligenceItems={diligence}
          onToggleDiligence={id => {
            setDiligence(prev => prev.map(d => (d.id === id ? { ...d, status: d.status === 'Verified' ? 'Open' : 'Verified' } : d)));
            toast.success('Diligence verification status updated.');
          }}
          onSwitchMode={onNavigate}
          onOpenDrr={openDrr}
        />
      ) : section === 'rfq' || section === 'offers' || section === 'negotiations' || section === 'structuring' ? (
        <OtcRfqNegotiationView
          mode={section}
          currentUser={currentUser}
          rfqs={rfqs}
          quotes={quotes}
          negotiations={negotiations}
          structuring={INITIAL_OTC_STRUCTURING}
          onCreateRfq={r => setRfqs(prev => [r, ...prev])}
          onSelectQuote={id => {
            setQuotes(prev => prev.map(q => (q.id === id ? { ...q, status: 'Selected' } : q)));
            toast.success(`Firm quote ${id} selected and routed to IC Approval Pack.`);
          }}
          onSendDealMessage={(roomId, scope, body) => {
            setNegotiations(prev =>
              prev.map(r =>
                r.id === roomId
                  ? { ...r, messages: [...r.messages, { id: `M-${Date.now()}`, scope, sender: currentUser.name, role: currentUser.title, timestamp: 'Just now', body }] }
                  : r,
              ),
            );
            toast.success(scope === 'internal' ? 'Internal note saved.' : 'Reply posted to deal room.');
          }}
          onAddCounteroffer={(roomId, adv, disc, note) => {
            setNegotiations(prev =>
              prev.map(r =>
                r.id === roomId
                  ? {
                      ...r,
                      currentVersion: r.currentVersion + 1,
                      versions: [...r.versions, { version: r.currentVersion + 1, author: currentUser.institution, timestamp: 'Just now', advanceRatePct: adv, discountRatePct: disc, feesAmount: 5_000, reservePct: 100 - adv, recourse: 'Non-Recourse', note }],
                    }
                  : r,
              ),
            );
            toast.success('New versioned counteroffer submitted.');
          }}
          onSwitchMode={onNavigate}
          onOpenDrr={openDrr}
        />
      ) : section === 'approvals' || section === 'acquisitions' || section === 'portfolio-acquisitions' || section === 'contracts' ? (
        <OtcApprovalsAcquisitionView
          mode={section}
          approvals={approvals}
          acquisitions={INITIAL_OTC_ACQUISITIONS}
          contracts={contracts}
          onDecideApproval={(id, decision) => {
            setApprovals(prev => prev.map(a => (a.id === id ? { ...a, icDecision: decision } : a)));
            toast.success(`IC decision recorded: ${decision}.`);
          }}
          onSignContract={id => {
            setContracts(prev =>
              prev.map(c => {
                if (c.id !== id) return c;
                const done = Math.min(c.signatoriesRequired, c.signatoriesDone + 1);
                return { ...c, signatoriesDone: done, status: done >= c.signatoriesRequired ? 'Effective' : 'Partially Signed', effectiveDate: done >= c.signatoriesRequired ? '26 Dec 2026' : c.effectiveDate };
              }),
            );
            toast.success(`TSAS signature recorded on ${id}.`);
          }}
          onSwitchMode={onNavigate}
          onOpenDrr={openDrr}
        />
      ) : section === 'funding' || section === 'collections' || section === 'settlement' || section === 'fees' || section === 'recourse' ? (
        <OtcFinanceOpsView
          mode={section}
          funding={funding}
          collections={INITIAL_OTC_COLLECTIONS}
          feesReserves={feesReserves}
          recourseClaims={INITIAL_OTC_RECOURSE_CLAIMS}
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
                toast.success(`Bank confirmed settlement on ${id}. Note: Legal ownership remains tracked independently.`);
                return { ...f, status: 'Funding Confirmed' };
              }),
            );
          }}
          onReleaseReserve={id => {
            setFeesReserves(prev => prev.map(r => (r.id === id ? { ...r, reserveReleasable: 0, status: 'Released' } : r)));
            toast.success(`Reserve holdback released for ${id}.`);
          }}
          onSwitchMode={onNavigate}
          onNavigate={onNavigate}
        />
      ) : section === 'assets' || section === 'portfolio' || section === 'maturity' || section === 'liquidity' ? (
        <OtcPortfolioLiquidityView
          mode={section}
          onSwitchMode={onNavigate}
          onNavigate={onNavigate}
          onOpenDrr={openDrr}
        />
      ) : (
        <OtcGovernanceAdminView
          mode={section}
          alerts={alerts}
          exceptions={exceptions}
          onResolveAlert={id => {
            setAlerts(prev => prev.map(a => (a.id === id ? { ...a, status: 'Resolved' } : a)));
            toast.success(`Alert ${id} marked resolved.`);
          }}
          onClearException={id => {
            setExceptions(prev => prev.map(ex => (ex.id === id ? { ...ex, status: 'Cleared' } : ex)));
            toast.success(`Exception ${id} cleared.`);
          }}
          onSwitchMode={onNavigate}
          onNavigate={onNavigate}
        />
      )}
    </PageShell>
  );
}
