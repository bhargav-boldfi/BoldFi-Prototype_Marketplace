import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  GitCompareArrows,
  LayoutGrid,
  List,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { formatMoney, formatMoneyExact, type InstitutionalUser } from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import {
  handleImgFallback,
  PageShell,
  resolveAssetImage,
  SectionHeader,
  StatusBadge,
} from '../ui-kit';
import {
  COLLATERAL_REALISATIONS,
  CROSS_BORDER_CORRIDORS,
  INITIAL_APPOINTMENTS,
  INITIAL_COLLECTIONS_LOG,
  INITIAL_LEGAL_PROCEEDINGS,
  INITIAL_OPS_EXCEPTIONS,
  INITIAL_PARTNER_INVOICES,
  INITIAL_PROCEEDS_RECEIPTS,
  INITIAL_RECOVERY_CASES,
  INITIAL_RECOVERY_PROPOSALS,
  INITIAL_SETTLEMENTS,
  RECOVERY_COMMS,
  RECOVERY_MANDATES,
  RECOVERY_PARTNERS,
  RECOVERY_PORTFOLIOS,
  RECOVERY_TREND_SERIES,
  toUsdEq,
  type RecoveryMandateItem,
  type RecoveryProposal,
} from './recovery-data';
import {
  RecSubPageHeader,
  RecoveryCasesView,
  RecoveryExecutionSuiteView,
  RecoveryIntelOpsView,
  RecoveryMandateCreateWizard,
  RecoveryMyMandatesAppointmentsView,
  RecoveryProceedsBillingView,
  RecoveryProposalsView,
  RecoveryQualificationView,
} from './recovery-execution-views';
import { RecoveryPartnerDetail } from './recovery-partner-detail';

type RecSection =
  | 'overview'
  | 'partners'
  | 'qualification'
  | 'mandates'
  | 'mandate-create'
  | 'my-mandates'
  | 'proposals'
  | 'cases'
  | 'collections'
  | 'settlements'
  | 'enforcement'
  | 'collateral'
  | 'cross-border'
  | 'proceeds'
  | 'billing'
  | 'portfolio'
  | 'intelligence'
  | 'communications'
  | 'operations'
  | 'settings'
  | 'reports';

const SUB_NAV: { id: RecSection; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview', path: '/marketplace/recovery' },
  { id: 'partners', label: 'Partners', path: '/marketplace/recovery/partners' },
  { id: 'mandates', label: 'Mandates', path: '/marketplace/recovery/mandates' },
  { id: 'my-mandates', label: 'My Mandates', path: '/marketplace/recovery/my-mandates' },
  { id: 'proposals', label: 'Proposals', path: '/marketplace/recovery/proposals' },
  { id: 'cases', label: 'Cases', path: '/marketplace/recovery/cases' },
  { id: 'collections', label: 'Execution', path: '/marketplace/recovery/collections' },
  { id: 'proceeds', label: 'Proceeds', path: '/marketplace/recovery/proceeds' },
  { id: 'portfolio', label: 'Portfolio & Ops', path: '/marketplace/recovery/portfolio' },
];

function resolveRecRoute(subPath: string): { section: RecSection; partnerId?: string } {
  const clean = subPath.replace(/^\/marketplace\/recovery\/?/, '').replace(/\/+$/, '');
  if (!clean) return { section: 'overview' };
  if (clean === 'partners') return { section: 'partners' };
  if (clean.startsWith('partners/')) {
    return { section: 'partners', partnerId: decodeURIComponent(clean.replace('partners/', '')) };
  }
  if (clean === 'qualification') return { section: 'qualification' };
  if (clean === 'mandates') return { section: 'mandates' };
  if (clean === 'mandates/create') return { section: 'mandate-create' };
  if (clean === 'my-mandates' || clean === 'appointments') return { section: 'my-mandates' };
  if (clean === 'proposals') return { section: 'proposals' };
  if (clean === 'cases') return { section: 'cases' };
  if (clean === 'collections') return { section: 'collections' };
  if (clean === 'settlements') return { section: 'settlements' };
  if (clean === 'enforcement') return { section: 'enforcement' };
  if (clean === 'collateral') return { section: 'collateral' };
  if (clean === 'cross-border') return { section: 'cross-border' };
  if (clean === 'proceeds') return { section: 'proceeds' };
  if (clean === 'billing') return { section: 'billing' };
  if (clean === 'portfolio') return { section: 'portfolio' };
  if (clean === 'intelligence') return { section: 'intelligence' };
  if (clean === 'communications') return { section: 'communications' };
  if (clean === 'operations') return { section: 'operations' };
  if (clean === 'settings') return { section: 'settings' };
  if (clean === 'reports') return { section: 'reports' };
  return { section: 'overview' };
}

export function RecoveryMarketplaceShell({
  currentPath,
  currentUser,
  onNavigate,
}: {
  currentPath: string;
  currentUser: InstitutionalUser;
  onNavigate: (path: string) => void;
}) {
  const { section, partnerId } = resolveRecRoute(currentPath);

  const [mandates, setMandates] = useState(RECOVERY_MANDATES);
  const [proposals, setProposals] = useState(INITIAL_RECOVERY_PROPOSALS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS_LOG);
  const [settlements, setSettlements] = useState(INITIAL_SETTLEMENTS);
  const [receipts, setReceipts] = useState(INITIAL_PROCEEDS_RECEIPTS);
  const [invoices, setInvoices] = useState(INITIAL_PARTNER_INVOICES);
  const [exceptions, setExceptions] = useState(INITIAL_OPS_EXCEPTIONS);

  // Partner discovery filters
  const [partnerQuery, setPartnerQuery] = useState('');
  const [partnerJur, setPartnerJur] = useState('All');
  const [partnerView, setPartnerView] = useState<'grid' | 'table'>('grid');
  const [comparePartnerIds, setComparePartnerIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Mandate discovery filters & submit proposal modal
  const [mandateQuery, setMandateQuery] = useState('');
  const [mandateStatus, setMandateStatus] = useState('All');
  const [proposalTarget, setProposalTarget] = useState<RecoveryMandateItem | null>(null);
  const [propFee, setPropFee] = useState('12');
  const [propNote, setPropNote] = useState('');

  const allJurs = useMemo(
    () => Array.from(new Set(RECOVERY_PARTNERS.flatMap(p => p.jurisdictions))),
    [],
  );

  const filteredPartners = useMemo(() => {
    const q = partnerQuery.trim().toLowerCase();
    return RECOVERY_PARTNERS.filter(p => {
      if (q && !p.name.toLowerCase().includes(q) && !p.services.some(s => s.toLowerCase().includes(q))) {
        return false;
      }
      if (partnerJur !== 'All' && !p.jurisdictions.includes(partnerJur)) return false;
      return true;
    });
  }, [partnerQuery, partnerJur]);

  const filteredMandates = useMemo(() => {
    const q = mandateQuery.trim().toLowerCase();
    return mandates.filter(m => {
      if (q && !m.title.toLowerCase().includes(q) && !m.drrId.toLowerCase().includes(q) && !m.jurisdiction.toLowerCase().includes(q)) {
        return false;
      }
      if (mandateStatus !== 'All' && m.status !== mandateStatus) return false;
      return true;
    });
  }, [mandates, mandateQuery, mandateStatus]);

  const totalExposureUsd = mandates.reduce((s, m) => s + toUsdEq(m.exposureAmount, m.currency), 0);
  const totalConfirmedUsd = receipts
    .filter(r => r.status === 'Confirmed' || r.status === 'Allocated' || r.status === 'Remitted')
    .reduce((s, r) => s + toUsdEq(r.grossAmount, r.currency), 0);

  const selectedPartner = partnerId ? RECOVERY_PARTNERS.find(p => p.id === partnerId) : undefined;
  const comparePartners = RECOVERY_PARTNERS.filter(p => comparePartnerIds.includes(p.id));

  const toggleComparePartner = (id: string) => {
    setComparePartnerIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 4) {
        toast.info('Compare up to 4 recovery partners.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const submitProposal = () => {
    if (!proposalTarget) return;
    const fee = Math.max(1, Math.min(40, Number(propFee) || 12));
    const created: RecoveryProposal = {
      id: `PRP-${820 + Math.floor(Math.random() * 90)}`,
      mandateId: proposalTarget.id,
      drrId: proposalTarget.drrId,
      partnerId: RECOVERY_PARTNERS[0].id,
      partnerName: RECOVERY_PARTNERS[0].name,
      strategySummary: propNote.trim() || 'Structured amicable collection followed by counsel review.',
      estimatedMonths: 8,
      estRecoveryLowPct: 55,
      estRecoveryHighPct: 70,
      commercialTerms: `${fee}% success fee on confirmed proceeds`,
      feePct: fee,
      fixedComponent: 0,
      currency: proposalTarget.currency,
      slaFirstActionDays: 2,
      conflictsStatus: 'Cleared',
      qualificationStatus: 'Approved',
      scoreTotal: 90,
      status: 'Submitted',
    };
    setProposals(prev => [created, ...prev]);
    setMandates(prev => prev.map(m => (m.id === proposalTarget.id ? { ...m, proposalsCount: m.proposalsCount + 1 } : m)));
    setProposalTarget(null);
    setPropNote('');
    toast.success(`Proposal ${created.id} submitted for ${proposalTarget.id}.`);
  };

  const isExecTab =
    section === 'collections' ||
    section === 'settlements' ||
    section === 'enforcement' ||
    section === 'collateral' ||
    section === 'cross-border';

  const isFinanceTab = section === 'proceeds' || section === 'billing';

  const isIntelOpsTab =
    section === 'portfolio' ||
    section === 'intelligence' ||
    section === 'communications' ||
    section === 'operations' ||
    section === 'settings' ||
    section === 'reports';

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO left sidebar) */}
      <GlassTabBar
        layoutId="boldfi-recovery-subnav"
        items={SUB_NAV.map(nav => ({
          id: nav.id,
          label: nav.label,
          active:
            !partnerId &&
            (section === nav.id ||
              (nav.id === 'partners' && section === 'qualification') ||
              (nav.id === 'my-mandates' && section === 'mandate-create') ||
              (nav.id === 'collections' && isExecTab) ||
              (nav.id === 'proceeds' && isFinanceTab) ||
              (nav.id === 'portfolio' && isIntelOpsTab)),
          badge:
            nav.id === 'mandates'
              ? mandates.length
              : nav.id === 'proposals'
                ? proposals.length
                : nav.id === 'cases'
                  ? INITIAL_RECOVERY_CASES.length
                  : undefined,
          onClick: () => onNavigate(nav.path),
        }))}
      />

      {selectedPartner ? (
        <RecoveryPartnerDetail
          partner={selectedPartner}
          mandates={mandates}
          onBack={() => onNavigate('/marketplace/recovery/partners')}
        />
      ) : section === 'overview' ? (
        <div className="space-y-10">
          {/* Editorial Hero Banner */}
          <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_68px_-26px_rgba(4,28,75,0.45)] sm:px-10 sm:py-12">
            <img
              src={resolveAssetImage('images/market-recovery.jpg')}
              alt=""
              aria-hidden="true"
              onError={handleImgFallback}
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/82 via-[#041c4b]/48 to-[#041c4b]/24" />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041c4b]/40 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" />
                Recovery &amp; Enforcement · Qualified Partners &amp; Mandates
              </span>
              <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] drop-shadow-[0_4px_20px_rgba(4,28,75,0.65)] sm:text-[42px]">
                Appoint recovery experts. Track every confirmed dollar.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(4,28,75,0.7)]">
                Connect distressed exposures with licensed collection agencies, cross-border law firms, and collateral specialists — governed by executed mandates, powers of attorney, and bank-confirmed proceeds reconciliation.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button size="sm" className="h-10 gap-1.5 rounded-full bg-white px-5 text-xs font-semibold text-[#041c4b] hover:bg-white/92" onClick={() => onNavigate('/marketplace/recovery/partners')}>
                  Discover Partners <ArrowRight className="size-3.5" />
                </Button>
                <Button size="sm" variant="outline" className="h-10 gap-1.5 rounded-full border-white/50 bg-[#041c4b]/40 px-5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#041c4b]/60" onClick={() => onNavigate('/marketplace/recovery/mandates/create')}>
                  <Plus className="size-3.5" /> Publish Recovery Mandate
                </Button>
              </div>
            </div>

            <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Exposure Under Mandate (USD Eq.)', value: formatMoney(totalExposureUsd, 'USD') },
                { label: 'Confirmed Recovered (USD Eq.)', value: formatMoney(totalConfirmedUsd, 'USD') },
                { label: 'Active Recovery Cases', value: String(INITIAL_RECOVERY_CASES.length) },
                { label: 'Qualified Partners', value: String(RECOVERY_PARTNERS.length) },
              ].map(k => (
                <div key={k.label} className="rounded-2xl border border-white/25 bg-[#041c4b]/48 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10.5px] font-medium text-white/80">{k.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">{k.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6-Stage Operating Model */}
          <section>
            <SectionHeader
              eyebrow="Operating Model"
              title="End-to-end recovery mandate lifecycle"
              description="Recovery mandates, legal enforcement, collateral realisation, and liquidation disposals remain distinct, coordinated workflows."
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { num: '01', title: 'Partner Discovery', desc: 'Compare verified agencies & counsel by jurisdiction, licence, and cohort record.' },
                { num: '02', title: 'Mandate Publication', desc: 'Scope recovery activities with 3-tier confidentiality and DRR validation.' },
                { num: '03', title: 'Proposal & Appointment', desc: 'Evaluate commercial fees and execute formal agreements & PoAs.' },
                { num: '04', title: 'Case Execution', desc: 'Monitor collections, PTPs, settlements, litigation, and collateral sales.' },
                { num: '05', title: 'Proceeds Reconciliation', desc: 'Bank-confirm funds before allocating fees, expenses, and principal.' },
                { num: '06', title: 'Closure & Benchmarking', desc: 'Update DRR exposure balances and track cohort performance.' },
              ].map(s => (
                <div key={s.num} className="glass-card rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
                  <span className="font-mono font-bold text-primary">{s.num}</span>
                  <p className="mt-1 text-sm font-semibold">{s.title}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Qualified Partners Preview + Collections Chart */}
          <section className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-semibold">
                  <Users className="size-4 text-primary" /> Featured Recovery Partners
                </h3>
                <Button size="xs" variant="ghost" className="gap-1 text-primary" onClick={() => onNavigate('/marketplace/recovery/partners')}>
                  View All <ArrowUpRight className="size-3" />
                </Button>
              </div>
              <div className="space-y-2.5">
                {RECOVERY_PARTNERS.slice(0, 3).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onNavigate(`/marketplace/recovery/partners/${p.id}`)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/65 p-3 text-left text-xs transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-[11px] font-bold text-white', p.accent)}>{p.initials}</span>
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground">{p.jurisdictions.slice(0, 3).join(', ')}</p>
                      </div>
                    </div>
                    <StatusBadge label={`${p.reportedRecoveryRatePct}% cohort`} tone="success" />
                  </button>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Collections Performance</p>
                  <h3 className="text-base font-semibold">Confirmed Collections vs. Target ($K)</h3>
                </div>
                <Button size="xs" variant="ghost" className="gap-1 text-primary" onClick={() => onNavigate('/marketplace/recovery/intelligence')}>
                  Analytics <ArrowUpRight className="size-3" />
                </Button>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={RECOVERY_TREND_SERIES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `$${v ?? 0}K`} />
                    <Area type="monotone" dataKey="collectedK" name="Confirmed Collected" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
                    <Area type="monotone" dataKey="targetK" name="Target" stroke="#0052ff" fill="#0052ff" fillOpacity={0.08} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </section>
        </div>
      ) : section === 'partners' ? (
        <div className="space-y-5">
          <RecSubPageHeader
            icon={Users}
            eyebrow="Verified Service Network"
            title="Recovery Partner Discovery"
            description="Compare licensed collection agencies, law firms, and asset realisation specialists by jurisdiction, capability, capacity, and cohort metrics."
            actions={
              <>
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold" onClick={() => onNavigate('/marketplace/recovery/qualification')}>
                  <ShieldCheck className="size-3.5 text-primary" /> Qualification Queue
                </Button>
                {comparePartnerIds.length > 0 && (
                  <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs" onClick={() => setCompareOpen(true)}>
                    <GitCompareArrows className="size-3.5" /> Compare ({comparePartnerIds.length})
                  </Button>
                )}
                <div className="flex items-center gap-1 rounded-full border border-border/70 bg-white/80 p-1 shadow-xs">
                  <button type="button" aria-label="Grid view" onClick={() => setPartnerView('grid')} className={cn('grid size-7 place-items-center rounded-full', partnerView === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground')}><LayoutGrid className="size-3.5" /></button>
                  <button type="button" aria-label="Table view" onClick={() => setPartnerView('table')} className={cn('grid size-7 place-items-center rounded-full', partnerView === 'table' ? 'bg-primary text-white' : 'text-muted-foreground')}><List className="size-3.5" /></button>
                </div>
              </>
            }
          />

          <Card className="glass-card flex flex-wrap items-center gap-2 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <div className="relative min-w-[200px] max-w-xs flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
              <Input value={partnerQuery} onChange={e => setPartnerQuery(e.target.value)} placeholder="Search partner name or capability…" className="h-9 rounded-full pl-8 text-xs" />
            </div>
            <Select value={partnerJur} onValueChange={setPartnerJur}>
              <SelectTrigger className="h-9 w-44 rounded-full text-xs"><SlidersHorizontal className="mr-1.5 size-3 text-muted-foreground" /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Jurisdictions</SelectItem>
                {allJurs.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
              </SelectContent>
            </Select>
            {(partnerQuery || partnerJur !== 'All') && (
              <button type="button" onClick={() => { setPartnerQuery(''); setPartnerJur('All'); }} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                Reset <X className="size-3" />
              </button>
            )}
          </Card>

          {partnerView === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredPartners.map(p => (
                <Card key={p.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-xs', p.accent)}>{p.initials}</span>
                      <div>
                        <p className="text-sm font-semibold">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground">{p.entityType} · {p.hqCountry}</p>
                      </div>
                    </div>
                    <StatusBadge label={p.qualification} tone={p.qualification === 'Approved' ? 'success' : 'warning'} />
                  </div>
                  <p className="text-[11.5px] text-muted-foreground">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.jurisdictions.map(j => <span key={j} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10.5px] font-medium text-primary">{j}</span>)}
                  </div>
                  <dl className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-[11px]">
                    <div><dt className="text-muted-foreground">Cohort Rate</dt><dd className="font-semibold text-emerald-700 dark:text-emerald-300">{p.reportedRecoveryRatePct}%*</dd></div>
                    <div><dt className="text-muted-foreground">Avg Resolution</dt><dd className="font-semibold">{p.avgResolutionDays}d</dd></div>
                    <div><dt className="text-muted-foreground">Capacity</dt><dd className="font-semibold">{p.maxCaseCapacity - p.activeCases} open</dd></div>
                  </dl>
                  <div className="mt-auto flex gap-2 pt-1">
                    <Button size="xs" className="flex-1 rounded-full" onClick={() => onNavigate(`/marketplace/recovery/partners/${p.id}`)}>View Profile</Button>
                    <Button size="xs" variant="outline" className="rounded-full" onClick={() => toggleComparePartner(p.id)}>
                      {comparePartnerIds.includes(p.id) ? 'Comparing' : 'Compare'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Partner</TableHead>
                    <TableHead>Jurisdictions</TableHead>
                    <TableHead>Cohort Rate*</TableHead>
                    <TableHead>Commercial</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPartners.map(p => (
                    <TableRow key={p.id} className="cursor-pointer hover:bg-muted/35" onClick={() => onNavigate(`/marketplace/recovery/partners/${p.id}`)}>
                      <TableCell className="text-xs font-semibold">{p.name}</TableCell>
                      <TableCell className="text-xs">{p.jurisdictions.join(', ')}</TableCell>
                      <TableCell className="text-xs font-semibold text-emerald-700">{p.reportedRecoveryRatePct}%</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{p.typicalFeeRange}</TableCell>
                      <TableCell><StatusBadge label={p.qualification} tone={p.qualification === 'Approved' ? 'success' : 'warning'} /></TableCell>
                      <TableCell className="text-right"><Button size="xs" className="rounded-full">Inspect</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
          <p className="text-[11px] text-muted-foreground">*Reported cohort rates reflect prior closed assignments over disclosed measurement windows and do not guarantee future recovery outcomes.</p>
        </div>
      ) : section === 'qualification' ? (
        <RecoveryQualificationView partners={RECOVERY_PARTNERS} onOpenPartner={id => onNavigate(`/marketplace/recovery/partners/${id}`)} />
      ) : section === 'mandates' ? (
        <div className="space-y-5">
          <RecSubPageHeader
            icon={Compass}
            eyebrow="Open & Invited Recovery Mandates"
            title="Discover Recovery Mandates"
            description="Review anonymised mandate summaries before confidentiality clearance and submit structured commercial proposals."
            actions={
              <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={() => onNavigate('/marketplace/recovery/mandates/create')}>
                <Plus className="size-3.5" /> Publish Mandate
              </Button>
            }
          />
          <Card className="glass-card flex flex-wrap items-center gap-2 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <div className="relative min-w-[200px] max-w-xs flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
              <Input value={mandateQuery} onChange={e => setMandateQuery(e.target.value)} placeholder="Search mandate, DRR, country…" className="h-9 rounded-full pl-8 text-xs" />
            </div>
            <Select value={mandateStatus} onValueChange={setMandateStatus}>
              <SelectTrigger className="h-9 w-44 rounded-full text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Applications Open">Applications Open</SelectItem>
                <SelectItem value="Published">Published</SelectItem>
                <SelectItem value="Evaluation">Evaluation</SelectItem>
                <SelectItem value="Appointed">Appointed</SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredMandates.map(m => (
              <Card key={m.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-primary">{m.id} · {m.drrId}</p>
                    <h3 className="mt-0.5 text-sm font-semibold">{m.title}</h3>
                  </div>
                  <StatusBadge label={m.status} tone={m.status === 'Appointed' ? 'success' : 'info'} />
                </div>
                <p className="text-[11.5px] text-muted-foreground">{m.debtorSummary}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-semibold">{m.visibility}</span>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10.5px] font-medium text-primary">{m.jurisdiction}</span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10.5px]">{m.dpdRange}</span>
                </div>
                <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                  <div><dt className="text-muted-foreground">Exposure</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(m.exposureAmount, m.currency)}</dd></div>
                  <div><dt className="text-muted-foreground">Commercial Model</dt><dd className="font-semibold">{m.commercialModel}</dd></div>
                  <div><dt className="text-muted-foreground">Deadline</dt><dd>{m.deadline}</dd></div>
                  <div><dt className="text-muted-foreground">Proposals</dt><dd className="font-semibold">{m.proposalsCount}</dd></div>
                </dl>
                <div className="mt-auto flex gap-2 pt-1">
                  <Button size="xs" className="flex-1 rounded-full" onClick={() => setProposalTarget(m)}>Submit Proposal</Button>
                  {m.linkedLiquidationId && (
                    <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate(`/marketplace/liquidation/assets/${m.drrId}`)}>
                      Linked Liquidation
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : section === 'mandate-create' ? (
        <RecoveryMandateCreateWizard
          currentUser={currentUser}
          onPublish={item => {
            setMandates(prev => [item, ...prev]);
            onNavigate('/marketplace/recovery/my-mandates');
          }}
        />
      ) : section === 'my-mandates' ? (
        <RecoveryMyMandatesAppointmentsView
          mandates={mandates}
          appointments={appointments}
          onCreateMandate={() => onNavigate('/marketplace/recovery/mandates/create')}
          onSignAppointment={id => {
            setAppointments(prev =>
              prev.map(a =>
                a.id === id ? { ...a, agreementSigned: true, accessActive: true, poaStatus: 'Executed', status: 'Active' } : a,
              ),
            );
            toast.success(`Appointment ${id} executed & case access provisioned.`);
          }}
        />
      ) : section === 'proposals' ? (
        <RecoveryProposalsView
          proposals={proposals}
          onUpdateProposal={updated => setProposals(prev => prev.map(p => (p.id === updated.id ? updated : p)))}
        />
      ) : section === 'cases' ? (
        <RecoveryCasesView cases={INITIAL_RECOVERY_CASES} onNavigate={onNavigate} />
      ) : isExecTab ? (
        <RecoveryExecutionSuiteView
          initialTab={section as 'collections' | 'settlements' | 'enforcement' | 'collateral' | 'cross-border'}
          collections={collections}
          settlements={settlements}
          proceedings={INITIAL_LEGAL_PROCEEDINGS}
          collateral={COLLATERAL_REALISATIONS}
          corridors={CROSS_BORDER_CORRIDORS}
          onLogCollection={item => setCollections(prev => [item, ...prev])}
          onApproveSettlement={id => {
            setSettlements(prev => prev.map(s => (s.id === id ? { ...s, status: 'Approved' } : s)));
            toast.success(`Settlement ${id} approved for agreement execution.`);
          }}
          onOpenLiquidation={drrId => onNavigate(`/marketplace/liquidation/assets/${drrId}`)}
        />
      ) : isFinanceTab ? (
        <RecoveryProceedsBillingView
          initialTab={section as 'proceeds' | 'billing'}
          receipts={receipts}
          invoices={invoices}
          onConfirmReceipt={id => {
            setReceipts(prev => prev.map(r => (r.id === id ? { ...r, status: 'Allocated' } : r)));
            toast.success(`Receipt ${id} bank-confirmed & allocated via waterfall.`);
          }}
          onApproveInvoice={id => {
            setInvoices(prev => prev.map(i => (i.id === id ? { ...i, approvalStatus: 'Approved', paymentStatus: 'Scheduled' } : i)));
            toast.success(`Invoice ${id} approved — queued for separate payment execution.`);
          }}
        />
      ) : (
        <RecoveryIntelOpsView
          initialTab={section as 'portfolio' | 'intelligence' | 'communications' | 'operations' | 'settings' | 'reports'}
          portfolios={RECOVERY_PORTFOLIOS}
          exceptions={exceptions}
          comms={RECOVERY_COMMS}
          onResolveException={id => {
            setExceptions(prev => prev.map(e => (e.id === id ? { ...e, status: 'Resolved' } : e)));
            toast.success(`Exception ${id} marked resolved & logged.`);
          }}
        />
      )}

      {/* Partner Comparison Dialog */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-base">Compare Recovery Partners ({comparePartners.length})</DialogTitle>
            <DialogDescription className="text-xs">Cohort recovery rates are historical indicators, not guaranteed outcomes.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 md:grid-cols-2">
            {comparePartners.map(p => (
              <Card key={p.id} className="space-y-2 rounded-xl border p-4 text-xs">
                <p className="font-semibold">{p.name}</p>
                <dl className="space-y-1 text-[11px]">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Jurisdictions</dt><dd>{p.jurisdictions.join(', ')}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Cohort Rate</dt><dd className="font-semibold text-emerald-700">{p.reportedRecoveryRatePct}%</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Avg Resolution</dt><dd>{p.avgResolutionDays} days</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Fees</dt><dd>{p.typicalFeeRange}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd>{p.qualification}</dd></div>
                </dl>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Submit Proposal Modal */}
      <Dialog open={!!proposalTarget} onOpenChange={v => !v && setProposalTarget(null)}>
        <DialogContent className="sm:max-w-md">
          {proposalTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">Submit Proposal — {proposalTarget.id}</DialogTitle>
                <DialogDescription className="text-xs">{proposalTarget.title} · {formatMoneyExact(proposalTarget.exposureAmount, proposalTarget.currency)}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="space-y-1.5">
                  <Label className="text-xs">Proposed Success Fee (% of confirmed proceeds)</Label>
                  <Input value={propFee} onChange={e => setPropFee(e.target.value)} className="h-9 font-mono text-xs" />
                </div>
                <Textarea rows={3} value={propNote} onChange={e => setPropNote(e.target.value)} placeholder="Proposed strategy, team capacity, timeline & conflict check…" className="text-xs" />
              </div>
              <DialogFooter>
                <Button size="sm" variant="outline" onClick={() => setProposalTarget(null)}>Cancel</Button>
                <Button size="sm" onClick={submitProposal}>Submit Proposal</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
