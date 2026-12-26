import { useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSignature,
  Gavel,
  GitCompareArrows,
  KeyRound,
  Layers,
  Lock,
  MessageSquare,
  Package,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  TrendingUp,
  Unlock,
  Users,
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
import { StatusBadge } from '../ui-kit';
import {
  LIQUIDATION_MARKET_SERIES,
  toUsdEq,
  type AuctionConfigRecord,
  type BuybackOpportunity,
  type DisposalApprovalItem,
  type HeldDistressedPosition,
  type LiquidationBuyerProfile,
  type LiquidationCategory,
  type LiquidationConsentItem,
  type LiquidationListingRecord,
  type LiquidationMechanism,
  type LiquidationOffer,
  type LiquidationPortfolioItem,
  type LiquidationSettlementItem,
  type PortfolioSalePackage,
  type RecoveryLinkedDeal,
} from './liquidation-data';

/* Shared frosted glass page header banner */
export function LiqSubPageHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="glass-panel rounded-[24px] border border-white/85 p-5 shadow-[0_18px_46px_-26px_rgba(15,23,42,0.24),inset_0_1px_0_rgba(255,255,255,0.95)] sm:p-6 dark:border-white/[0.11]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 to-rose-400/12 text-primary shadow-xs">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
              {description}
            </p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

/* ── 1. HELD DISTRESSED POSITIONS & ELIGIBILITY GATE ───────────────────────── */
const ELIGIBILITY_GATES = [
  { id: 'EL-1', category: 'Asset Identity & DRR', label: 'Unique DRR verified with zero duplicate listing conflicts', ok: true },
  { id: 'EL-2', category: 'Seller Authority', label: 'Legal/beneficial holding and board disposal mandate confirmed', ok: true },
  { id: 'EL-3', category: 'Exposure Reconciliation', label: 'Principal, interest, fees & disputed sums separated', ok: true },
  { id: 'EL-4', category: 'Legal & Insolvency', label: 'No active statutory stay blocking transfer', ok: true },
  { id: 'EL-5', category: 'AML / Sanctions', label: 'Obligor & seller institution screening cleared', ok: true },
  { id: 'EL-6', category: 'Consent Requirements', label: 'Trustee/insurer consent notices mapped before closing', ok: false },
];

export function LiquidationPositionsView({
  positions,
  onStartCreate,
}: {
  positions: HeldDistressedPosition[];
  onStartCreate: (pos?: HeldDistressedPosition) => void;
}) {
  const [gates, setGates] = useState(ELIGIBILITY_GATES);
  const totalExposureUsd = positions.reduce((s, p) => s + toUsdEq(p.totalExposure, p.currency), 0);
  const cleared = gates.filter(g => g.ok).length;

  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={BriefcaseBusiness}
        eyebrow="Holder Operations · Horizon Credit Fund"
        title="Distressed Positions & Eligibility"
        description="Review held non-performing or impaired exposures, run admission checks, and prepare eligible positions for controlled liquidation."
        actions={
          <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={() => onStartCreate()}>
            <Plus className="size-3.5" /> Create Listing
          </Button>
        }
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Held Distressed Positions', value: String(positions.length) },
            { label: 'Aggregate Exposure (USD Eq.)', value: formatMoney(totalExposureUsd, 'USD') },
            { label: 'Ready / Eligible', value: String(positions.filter(p => p.liquidationStatus === 'Eligible' || p.liquidationStatus === 'Listed').length) },
            { label: 'Eligibility Checks Cleared', value: `${cleared} / ${gates.length}` },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
            </div>
          ))}
        </div>
      </LiqSubPageHeader>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-semibold">Held Distressed Exposure Register</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Position / DRR</TableHead>
                <TableHead>Debtor &amp; Distress</TableHead>
                <TableHead className="text-right">Total Exposure</TableHead>
                <TableHead>Recovery &amp; Legal</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {positions.map(p => (
                <TableRow key={p.positionId} className="hover:bg-muted/35">
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold text-primary">{p.positionId} · {p.drrId}</p>
                    <p className="text-xs font-semibold">{p.title}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-medium">{p.debtor}</p>
                    <p className="text-[10.5px] text-rose-600 font-semibold">{p.daysPastDue} DPD · {p.distressClass}</p>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">
                    {formatMoneyExact(p.totalExposure, p.currency)}
                  </TableCell>
                  <TableCell className="text-xs">
                    <p>{p.recoveryStatus}</p>
                    <p className="text-[10.5px] text-muted-foreground">{p.legalStatus}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      label={p.liquidationStatus}
                      tone={p.liquidationStatus === 'Listed' ? 'info' : p.liquidationStatus === 'Eligible' ? 'success' : 'warning'}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="xs"
                      variant={p.liquidationStatus === 'Listed' ? 'outline' : 'default'}
                      className="rounded-full"
                      onClick={() => onStartCreate(p)}
                    >
                      {p.liquidationStatus === 'Listed' ? 'Duplicate Blocked' : 'List Exposure'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ClipboardCheck className="size-4 text-primary" /> Controlled Admission &amp; Eligibility Checklist
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Click any item to toggle verification status. Advertising eligibility is separate from final transfer approval.
            </p>
          </div>
          <StatusBadge label={cleared === gates.length ? 'Eligible' : 'Eligible with Conditions'} tone={cleared === gates.length ? 'success' : 'warning'} />
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {gates.map(g => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGates(prev => prev.map(x => (x.id === g.id ? { ...x, ok: !x.ok } : x)))}
              className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/65 p-3 text-left text-xs transition-colors hover:border-primary/40"
            >
              <div>
                <p className="font-semibold">{g.category}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{g.label}</p>
              </div>
              <StatusBadge label={g.ok ? 'Cleared' : 'Pending'} tone={g.ok ? 'success' : 'warning'} />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── 2. CREATE LISTING WIZARD (OPTION B) ───────────────────────────────────── */
const WIZARD_STEPS = [
  'Position & Type',
  'Distress & Exposure',
  'Collateral & Evidence',
  'Sale Mechanism',
  'Access & Submit',
];

export function LiquidationCreateListingWizard({
  positions,
  preselected,
  currentUser,
  onPublish,
}: {
  positions: HeldDistressedPosition[];
  preselected?: HeldDistressedPosition;
  currentUser: InstitutionalUser;
  onPublish: (item: LiquidationListingRecord) => void;
}) {
  const initialPos =
    preselected && preselected.liquidationStatus !== 'Listed'
      ? preselected
      : positions.find(p => p.liquidationStatus !== 'Listed') ?? positions[0];

  const [step, setStep] = useState(0);
  const [selectedId, setSelectedId] = useState(initialPos.positionId);
  const [category, setCategory] = useState<LiquidationCategory>('Distressed Investment Positions');
  const [mechanism, setMechanism] = useState<LiquidationMechanism>(initialPos.recommendedMechanism);
  const [asking, setAsking] = useState(String(Math.round(initialPos.outstandingPrincipal * 0.55)));
  const [reserve, setReserve] = useState(String(Math.round(initialPos.outstandingPrincipal * 0.5)));
  const [closingDate, setClosingDate] = useState('29 Jan 2027');
  const [disclosure, setDisclosure] = useState<'Public Summary' | 'Qualified Buyers' | 'NDA Required'>('Qualified Buyers');
  const [notes, setNotes] = useState('');

  const pos = positions.find(p => p.positionId === selectedId) ?? initialPos;
  const askingNum = Math.max(0, Number(asking.replace(/[^0-9.]/g, '')) || 0);
  const discountPct = (
    ((pos.outstandingPrincipal - askingNum) / Math.max(1, pos.outstandingPrincipal)) *
    100
  ).toFixed(1);

  const handlePublish = () => {
    const rec: LiquidationListingRecord = {
      id: `LST-LIQ-${430 + Math.floor(Math.random() * 90)}`,
      assetId: `LIQ-AST-${pos.drrId.slice(-5)}`,
      drrId: pos.drrId,
      title: pos.title,
      category,
      currency: pos.currency,
      outstandingExposure: pos.totalExposure,
      askingPrice: askingNum,
      reservePrice: mechanism === 'Open Auction' || mechanism === 'Sealed Bid' ? Number(reserve) || askingNum : undefined,
      mechanism,
      offersCount: 0,
      listedDate: 'Just now',
      closingDate,
      status: 'Eligibility Review',
      disclosureLevel: disclosure,
    };
    onPublish(rec);
    toast.success(`Listing ${rec.id} submitted for eligibility & legal review.`);
  };

  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={Plus}
        eyebrow={`Draft Auto-Saved · ${currentUser.institution}`}
        title="List a Distressed Asset or Position"
        description="Structured submission strictly for existing distressed exposures held by your institution. Material edits trigger revalidation."
      >
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          {WIZARD_STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                step === i
                  ? 'bg-primary text-white shadow-xs'
                  : i < step
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'bg-muted/70 text-muted-foreground',
              )}
            >
              <span className="font-mono text-[10px]">{i + 1}</span>
              {label}
            </button>
          ))}
        </div>
      </LiqSubPageHeader>

      <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-semibold">1. Select Held Exposure &amp; Category</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {positions.map(p => (
                <button
                  key={p.positionId}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.positionId);
                    setMechanism(p.recommendedMechanism);
                    setAsking(String(Math.round(p.outstandingPrincipal * 0.55)));
                    setReserve(String(Math.round(p.outstandingPrincipal * 0.5)));
                  }}
                  className={cn(
                    'rounded-2xl border p-4 text-left text-xs transition-all',
                    selectedId === p.positionId
                      ? 'border-primary bg-primary/[0.05] ring-2 ring-primary/15'
                      : 'border-border/60 bg-background/60 hover:border-primary/40',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-primary">{p.positionId}</span>
                    <StatusBadge label={`Rec: ${p.recommendedMechanism}`} tone="info" />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold">{p.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {p.debtor} · {p.daysPastDue} DPD · {formatMoneyExact(p.totalExposure, p.currency)}
                  </p>
                </button>
              ))}
            </div>
            <div className="max-w-sm space-y-1.5 pt-2">
              <Label className="text-xs">Liquidation Category</Label>
              <Select value={category} onValueChange={v => setCategory(v as LiquidationCategory)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Distressed Investment Positions">Distressed Investment Positions</SelectItem>
                  <SelectItem value="Distressed Receivables">Distressed Receivables</SelectItem>
                  <SelectItem value="Secured & Collateral-Backed">Secured &amp; Collateral-Backed</SelectItem>
                  <SelectItem value="Special Situations & Portfolios">Special Situations &amp; Portfolios</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-base font-semibold">2. Distress Profile &amp; Asking Price</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                <p className="text-[10.5px] text-muted-foreground">Outstanding Principal</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatMoneyExact(pos.outstandingPrincipal, pos.currency)}</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                <p className="text-[10.5px] text-muted-foreground">Verified Total Exposure</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatMoneyExact(pos.totalExposure, pos.currency)}</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                <p className="text-[10.5px] text-muted-foreground">Implied Discount to Principal</p>
                <p className="mt-1 text-lg font-semibold text-primary tabular-nums">{discountPct}%</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Asking / Indicative Price ({pos.currency})</Label>
                <Input value={asking} onChange={e => setAsking(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Target Closing Date</Label>
                <Input value={closingDate} onChange={e => setClosingDate(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-base font-semibold">3. Collateral, Encumbrances &amp; Evidence</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/60 bg-background/65 p-4">
                <p className="font-semibold">Collateral Summary</p>
                <p className="mt-1 text-muted-foreground">{pos.collateralSummary}</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-4">
                <p className="font-semibold">Encumbrance &amp; Consent Note</p>
                <p className="mt-1 text-muted-foreground">{pos.encumbrance}</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Additional Recovery / Evidence Notes</Label>
              <Textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Reference default notices, appraisals, recovery mandates, or known disputes…" className="text-xs" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-base font-semibold">4. Configure Disposal Mechanism</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(['Negotiated Sale', 'Open Auction', 'Sealed Bid', 'Buyback Offer', 'Portfolio Sale', 'Recovery-Linked'] as LiquidationMechanism[]).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMechanism(m)}
                  className={cn(
                    'rounded-xl border p-3.5 text-left font-semibold transition-all',
                    mechanism === m ? 'border-primary bg-primary/10 text-primary' : 'border-border/60 bg-background/60 hover:border-primary/40',
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
            {(mechanism === 'Open Auction' || mechanism === 'Sealed Bid') && (
              <div className="max-w-xs space-y-1.5 pt-2">
                <Label className="text-xs">Reserve Price ({pos.currency})</Label>
                <Input value={reserve} onChange={e => setReserve(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-base font-semibold">5. Buyer Access Controls &amp; Institutional Review</h3>
            <div className="max-w-sm space-y-1.5">
              <Label className="text-xs">Data-Room Disclosure Tier</Label>
              <Select value={disclosure} onValueChange={v => setDisclosure(v as 'Public Summary' | 'Qualified Buyers' | 'NDA Required')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Public Summary">Public Summary</SelectItem>
                  <SelectItem value="Qualified Buyers">Qualified Buyers Only</SelectItem>
                  <SelectItem value="NDA Required">NDA + Seller Approval Required</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 rounded-xl border border-border/60 bg-muted/35 p-4 sm:grid-cols-3">
              <div><p className="text-muted-foreground">Asset / DRR</p><p className="mt-0.5 font-mono font-semibold text-primary">{pos.drrId}</p></div>
              <div><p className="text-muted-foreground">Asking Price</p><p className="mt-0.5 font-semibold tabular-nums">{formatMoneyExact(askingNum, pos.currency)} ({discountPct}% disc.)</p></div>
              <div><p className="text-muted-foreground">Mechanism</p><p className="mt-0.5 font-semibold">{mechanism}</p></div>
            </div>
            <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-3.5 text-[11.5px] text-muted-foreground">
              Submitting routes this listing to BoldFi eligibility, ownership, distress, and legal verification prior to publication.
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
          <Button size="sm" variant="outline" className="rounded-full" disabled={step === 0} onClick={() => setStep(s => s - 1)}>
            Back
          </Button>
          {step < WIZARD_STEPS.length - 1 ? (
            <Button size="sm" className="gap-1.5 rounded-full" onClick={() => setStep(s => s + 1)}>
              Continue <ArrowRight className="size-3.5" />
            </Button>
          ) : (
            <Button size="sm" className="gap-1.5 rounded-full" onClick={handlePublish}>
              <CheckCircle2 className="size-3.5" /> Submit for Review
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ── 3. MY LISTINGS ────────────────────────────────────────────────────────── */
export function LiquidationMyListingsView({
  listings,
  onTogglePause,
  onWithdraw,
  onCreate,
}: {
  listings: LiquidationListingRecord[];
  onTogglePause: (id: string) => void;
  onWithdraw: (id: string) => void;
  onCreate: () => void;
}) {
  const [filter, setFilter] = useState<'All' | 'Active Auction' | 'Published' | 'Eligibility Review' | 'Suspended' | 'Withdrawn'>('All');
  const shown = filter === 'All' ? listings : listings.filter(l => l.status === filter);
  const exposureUsd = listings.reduce((s, l) => s + toUsdEq(l.outstandingExposure, l.currency), 0);

  return (
    <div className="space-y-5">
      <LiqSubPageHeader
        icon={Layers}
        eyebrow="Seller Disposal Workspace"
        title="My Liquidation Listings"
        description="Monitor draft, review, active auction, and negotiated disposal listings with full edit and pause controls."
        actions={
          <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={onCreate}>
            <Plus className="size-3.5" /> New Listing
          </Button>
        }
      >
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Active Auction', 'Published', 'Eligibility Review', 'Suspended', 'Withdrawn'] as const).map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-semibold transition-colors',
                  filter === st ? 'bg-primary text-white' : 'bg-white/75 text-muted-foreground hover:text-foreground dark:bg-white/[0.06]',
                )}
              >
                {st}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Aggregate Exposure: <strong className="text-foreground tabular-nums">{formatMoney(exposureUsd, 'USD')}</strong>
          </p>
        </div>
      </LiqSubPageHeader>

      {shown.length === 0 ? (
        <Card className="glass-card rounded-2xl border p-12 text-center">
          <p className="text-sm font-semibold">No listings match "{filter}"</p>
          <Button size="sm" variant="outline" className="mt-3 rounded-full" onClick={() => setFilter('All')}>Show All Listings</Button>
        </Card>
      ) : (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing / DRR</TableHead>
                  <TableHead>Mechanism</TableHead>
                  <TableHead className="text-right">Exposure</TableHead>
                  <TableHead className="text-right">Asking</TableHead>
                  <TableHead>Offers</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map(l => (
                  <TableRow key={l.id} className="hover:bg-muted/35">
                    <TableCell>
                      <p className="font-mono text-[11px] font-semibold text-primary">{l.id} · {l.drrId}</p>
                      <p className="text-xs font-semibold">{l.title}</p>
                    </TableCell>
                    <TableCell className="text-xs">{l.mechanism}</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(l.outstandingExposure, l.currency)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(l.askingPrice, l.currency)}</TableCell>
                    <TableCell className="text-xs">
                      <span className="font-semibold tabular-nums">{l.offersCount}</span>
                      {l.highestOffer && <span className="ml-1 text-[10.5px] text-emerald-600">({formatMoney(l.highestOffer, l.currency)})</span>}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={l.status}
                        tone={l.status === 'Active Auction' || l.status === 'Published' ? 'success' : l.status === 'Withdrawn' ? 'danger' : 'warning'}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {l.status !== 'Withdrawn' && (
                        <div className="flex justify-end gap-1.5">
                          <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => onTogglePause(l.id)}>
                            {l.status === 'Suspended' ? <Play className="size-3" /> : <Pause className="size-3" />}
                            {l.status === 'Suspended' ? 'Resume' : 'Pause'}
                          </Button>
                          <Button size="xs" variant="ghost" className="rounded-full text-rose-600 hover:text-rose-700" onClick={() => onWithdraw(l.id)}>
                            Withdraw
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

/* ── 4. AUCTIONS & SEALED-BID CONTROL ROOM ─────────────────────────────────── */
export function LiquidationAuctionsView({
  auctions,
  onUnseal,
}: {
  auctions: AuctionConfigRecord[];
  onUnseal: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={Gavel}
        eyebrow="Competitive Price Discovery"
        title="Auctions & Sealed-Bid Control"
        description="Configure opening prices, reserves, bid increments, anti-sniping extensions, and monitor related-party / integrity flags."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {auctions.map(a => (
          <Card key={a.id} className="glass-card flex flex-col gap-4 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] font-semibold text-primary">{a.id} · {a.drrId}</p>
                <h3 className="mt-0.5 text-base font-semibold">{a.title}</h3>
              </div>
              <StatusBadge label={a.status} tone={a.status === 'Open' ? 'success' : 'warning'} />
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Reserve Price</p>
                <p className="mt-0.5 font-semibold tabular-nums">{formatMoneyExact(a.reservePrice, a.currency)}</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Min Increment</p>
                <p className="mt-0.5 font-semibold tabular-nums">{formatMoneyExact(a.minIncrement, a.currency)}</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Bid Security</p>
                <p className="mt-0.5 font-semibold">{a.bidSecurityPct}% deposit</p>
              </div>
            </div>

            <dl className="grid gap-2 border-t border-border/60 pt-3 text-[11.5px] sm:grid-cols-2">
              <div className="flex justify-between"><dt className="text-muted-foreground">Visibility</dt><dd className="font-medium">{a.bidVisibility}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Qualified Bidders</dt><dd className="font-semibold">{a.qualifiedBidders}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Bids Logged</dt><dd className="font-semibold">{a.totalBids}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Closes</dt><dd className="font-medium">{a.closesAt.split('·')[0]}</dd></div>
            </dl>

            {a.integrityFlag && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-3 text-[11px] text-amber-800 dark:text-amber-200">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span><strong>Anti-Collusion Monitor:</strong> {a.integrityFlag}</span>
              </div>
            )}

            <div className="mt-auto flex items-center justify-between pt-2">
              <span className="text-[11px] text-muted-foreground">
                Anti-sniping: {a.antiSnipingMinutes > 0 ? `+${a.antiSnipingMinutes}m auto-extend` : 'Fixed close'}
              </span>
              {a.auctionType === 'Sealed Bid' && !a.sealedOpened ? (
                <Button size="xs" className="gap-1.5 rounded-full" onClick={() => onUnseal(a.id)}>
                  <Unlock className="size-3" /> Authorize Controlled Opening
                </Button>
              ) : (
                <StatusBadge label={a.sealedOpened ? 'Bids Unsealed' : 'Immutable Bid Log Active'} tone="info" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── 5. OFFERS, WEIGHTED EVALUATION & NEGOTIATIONS ─────────────────────────── */
export function LiquidationOffersEvalView({
  offers,
  onUpdateOffer,
}: {
  offers: LiquidationOffer[];
  onUpdateOffer: (o: LiquidationOffer) => void;
}) {
  const [weights, setWeights] = useState({ price: 35, funding: 20, legal: 15, closing: 15, qualification: 10, commercial: 5 });
  const [negTarget, setNegTarget] = useState<LiquidationOffer | null>(null);
  const [counterAmt, setCounterAmt] = useState('');
  const [note, setNote] = useState('');

  const weightSum = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const calcScore = (o: LiquidationOffer) =>
    Math.round(
      (o.scores.price * weights.price +
        o.scores.funding * weights.funding +
        o.scores.legal * weights.legal +
        o.scores.closing * weights.closing +
        o.scores.qualification * weights.qualification +
        o.scores.commercial * weights.commercial) /
        weightSum,
    );

  const exportCsv = () => {
    const header = ['Offer ID', 'Buyer', 'Type', 'Amount', 'Discount to Principal %', 'Weighted Score', 'Status'];
    const rows = offers.map(o => {
      const disc = (((o.outstandingPrincipal - o.offerAmount) / Math.max(1, o.outstandingPrincipal)) * 100).toFixed(1);
      return [o.id, `"${o.buyerInstitution}"`, o.offerType, String(o.offerAmount), disc, String(calcScore(o)), o.status];
    });
    const blob = new Blob([[header.join(','), ...rows.map(r => r.join(','))].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'boldfi-liquidation-evaluation.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Bid evaluation matrix exported to CSV.');
  };

  const sendCounter = () => {
    if (!negTarget) return;
    const amt = Math.max(1, Number(counterAmt.replace(/[^0-9.]/g, '')) || negTarget.offerAmount);
    const v = negTarget.version + 1;
    onUpdateOffer({
      ...negTarget,
      version: v,
      offerAmount: amt,
      status: 'Negotiation',
      versions: [
        ...negTarget.versions,
        { version: v, actor: 'Horizon Credit Fund', at: 'Just now', amount: amt, structure: negTarget.transferStructure, note: note.trim() || 'Counteroffer submitted.' },
      ],
    });
    setNegTarget(null);
    setNote('');
    toast.success(`Counteroffer v${v} recorded immutably.`);
  };

  return (
    <div className="space-y-5">
      <LiqSubPageHeader
        icon={GitCompareArrows}
        eyebrow="Weighted Bid Governance"
        title="Offers, Evaluation & Negotiations"
        description="Balance headline price against funding certainty, legal transferability, and closing risk using a transparent weighted matrix."
        actions={
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold" onClick={exportCsv}>
            <Download className="size-3.5 text-primary" /> Export Matrix CSV
          </Button>
        }
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              { key: 'price', label: 'Price' },
              { key: 'funding', label: 'Funding' },
              { key: 'legal', label: 'Legal' },
              { key: 'closing', label: 'Closing' },
              { key: 'qualification', label: 'Buyer Qual.' },
              { key: 'commercial', label: 'Commercial' },
            ] as const
          ).map(w => (
            <div key={w.key} className="rounded-xl border border-white/80 bg-white/65 px-3 py-2.5 text-[11px] dark:border-white/[0.10] dark:bg-white/[0.04]">
              <div className="flex justify-between font-semibold">
                <span>{w.label}</span>
                <span className="font-mono text-primary">{weights[w.key]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                value={weights[w.key]}
                onChange={e => setWeights(prev => ({ ...prev, [w.key]: Number(e.target.value) }))}
                className="mt-1 w-full accent-primary"
              />
            </div>
          ))}
        </div>
      </LiqSubPageHeader>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Offer / DRR</TableHead>
                <TableHead>Buyer &amp; Readiness</TableHead>
                <TableHead className="text-right">Offer</TableHead>
                <TableHead className="text-right">Disc. to Prin.</TableHead>
                <TableHead>Weighted Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.map(o => {
                const disc = (((o.outstandingPrincipal - o.offerAmount) / Math.max(1, o.outstandingPrincipal)) * 100).toFixed(1);
                const score = calcScore(o);
                return (
                  <TableRow key={o.id} className="hover:bg-muted/35">
                    <TableCell>
                      <p className="font-mono text-[11px] font-semibold">{o.id} <span className="text-muted-foreground">v{o.version}</span></p>
                      <p className="font-mono text-[10px] text-primary">{o.drrId}</p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold">{o.buyerInstitution}</p>
                      <p className="text-[10.5px] text-muted-foreground">{o.fundingReadiness} · {o.closingDays}d close · Legal {o.legalConditions}</p>
                    </TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(o.offerAmount, o.currency)}</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{disc}%</TableCell>
                    <TableCell className="min-w-[116px]">
                      <span className="text-[11px] font-semibold tabular-nums">{score} / 100</span>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className={cn('h-full rounded-full', score >= 90 ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${score}%` }} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={o.status} tone={o.status === 'Accepted in Principle' || o.status === 'Preferred' ? 'success' : o.status === 'Rejected' ? 'danger' : 'info'} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {o.status !== 'Rejected' && (
                          <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => { setNegTarget(o); setCounterAmt(String(o.offerAmount)); }}>
                            <MessageSquare className="size-3" /> Counter
                          </Button>
                        )}
                        {o.status !== 'Accepted in Principle' && o.status !== 'Rejected' && (
                          <>
                            <Button size="xs" className="rounded-full" onClick={() => { onUpdateOffer({ ...o, status: 'Accepted in Principle' }); toast.success(`${o.id} accepted in principle.`); }}>
                              Select
                            </Button>
                            <Button size="xs" variant="ghost" className="rounded-full text-rose-600" onClick={() => { onUpdateOffer({ ...o, status: 'Rejected' }); toast.info(`${o.id} rejected.`); }}>
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={!!negTarget} onOpenChange={v => !v && setNegTarget(null)}>
        <DialogContent className="sm:max-w-md">
          {negTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">Counteroffer — {negTarget.id}</DialogTitle>
                <DialogDescription className="text-xs">Appends immutable revision v{negTarget.version + 1}. Mandatory legal consents stay locked.</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-2.5 text-[11px] text-muted-foreground">
                  <Lock className="size-3.5 text-primary" /> Prior versions preserved in audit timeline.
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Revised Amount ({negTarget.currency})</Label>
                  <Input value={counterAmt} onChange={e => setCounterAmt(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
                <Textarea rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="Rationale or settlement conditions…" className="text-xs" />
              </div>
              <DialogFooter>
                <Button size="sm" variant="outline" onClick={() => setNegTarget(null)}>Cancel</Button>
                <Button size="sm" onClick={sendCounter}>Send Revision</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 6. BUYERS, DILIGENCE & DISPOSAL APPROVAL ──────────────────────────────── */
const LIQ_DILIGENCE_CHECKLIST = [
  { id: 'LD-1', area: 'Asset Identity & DRR', note: 'DRR & source contract matched', done: true },
  { id: 'LD-2', area: 'Ownership & Authority', note: 'Legal/beneficial title & mandate checked', done: true },
  { id: 'LD-3', area: 'Distress & Default Evidence', note: 'Notices & cure expiry verified', done: true },
  { id: 'LD-4', area: 'Exposure Reconciliation', note: 'Principal vs. claims & disputes reconciled', done: true },
  { id: 'LD-5', area: 'Collateral & Valuation', note: 'Forced-sale appraisal & registry priority', done: false },
  { id: 'LD-6', area: 'Transferability & Consents', note: 'Trustee & insurer waiver terms confirmed', done: false },
];

export function LiquidationBuyersDiligenceView({
  buyers,
  approvals,
  onApproveStage,
}: {
  buyers: LiquidationBuyerProfile[];
  approvals: DisposalApprovalItem[];
  onApproveStage: (approvalId: string, stageIdx: number) => void;
}) {
  const [checks, setChecks] = useState(LIQ_DILIGENCE_CHECKLIST);
  const doneCount = checks.filter(c => c.done).length;

  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={Users}
        eyebrow="Qualification · Diligence · Governance"
        title="Buyers, Diligence & Disposal Approval"
        description="Discover qualified distressed acquirers, track data-room findings, and complete maker-checker disposal authorization."
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
            <p className="text-[10.5px] text-muted-foreground">Qualified Buyers</p>
            <p className="mt-0.5 text-xl font-semibold">{buyers.length}</p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
            <p className="text-[10.5px] text-muted-foreground">Disclosed Capacity</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums">${buyers.reduce((s, b) => s + b.capacityUsdM, 0)}M</p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
            <p className="text-[10.5px] text-muted-foreground">Diligence Cleared</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums">{doneCount} / {checks.length}</p>
          </div>
        </div>
      </LiqSubPageHeader>

      <div className="grid gap-4 md:grid-cols-2">
        {buyers.map(b => (
          <Card key={b.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-xs', b.accent)}>
                  {b.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold">{b.name}</p>
                  <p className="text-[11px] text-muted-foreground">{b.category} · {b.jurisdiction}</p>
                </div>
              </div>
              <StatusBadge label={b.qualification} tone={b.qualification === 'Qualified' ? 'success' : 'warning'} />
            </div>
            <p className="text-[11.5px] text-muted-foreground">{b.enforcementCapability}</p>
            <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
              <div><dt className="text-muted-foreground">Ticket</dt><dd className="font-semibold">{b.ticketRange}</dd></div>
              <div><dt className="text-muted-foreground">Discount Range</dt><dd className="font-semibold">{b.discountPreference}</dd></div>
              <div><dt className="text-muted-foreground">Max DPD</dt><dd className="font-semibold">{b.maxDpd} days</dd></div>
              <div><dt className="text-muted-foreground">Capacity</dt><dd className="font-semibold">${b.capacityUsdM}M</dd></div>
            </dl>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-primary" /> Buyer Distressed Diligence Checklist
          </h3>
          {checks.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setChecks(prev => prev.map(x => (x.id === c.id ? { ...x, done: !x.done } : x)))}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5 text-left text-xs transition-colors hover:border-primary/40"
            >
              <div>
                <p className="font-semibold">{c.area}</p>
                <p className="text-[11px] text-muted-foreground">{c.note}</p>
              </div>
              <StatusBadge label={c.done ? 'Cleared' : 'Pending'} tone={c.done ? 'success' : 'warning'} />
            </button>
          ))}
        </Card>

        <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 lg:col-span-6 dark:border-white/[0.11]">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <BadgeCheck className="size-4 text-primary" /> Seller Disposal Authorization
          </h3>
          {approvals.map(a => (
            <div key={a.id} className="space-y-3 text-xs">
              <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-primary">{a.id} · {a.drrId}</span>
                  <StatusBadge label={a.overallStatus} tone={a.overallStatus === 'Approved' ? 'success' : 'warning'} />
                </div>
                <p className="mt-1 font-semibold">{a.title} → {a.buyer}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Proposed Price: <strong>{formatMoneyExact(a.proposedPrice, a.currency)}</strong> · {a.accountingImpact}
                </p>
              </div>
              <div className="space-y-2">
                {a.approvals.map((st, idx) => (
                  <div key={st.stage} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 px-3.5 py-2.5">
                    <div>
                      <p className="font-semibold">{st.stage}</p>
                      <p className="text-[10.5px] text-muted-foreground">{st.owner}</p>
                    </div>
                    {st.status === 'Approved' ? (
                      <StatusBadge label="Approved" tone="success" />
                    ) : (
                      <Button size="xs" className="rounded-full" onClick={() => onApproveStage(a.id, idx)}>
                        Authorize
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* ── 7. CLOSING, CONSENTS, SETTLEMENT & LRMS TRANSFER ──────────────────────── */
const CLOSING_RIBBON = ['Disposal Approval', 'Mandatory Consents', 'Transfer Deeds', 'Escrow DvP', 'LRMS Update'];

export function LiquidationClosingView({
  consents,
  settlements,
  onReceiveConsent,
  onAdvanceSettlement,
}: {
  consents: LiquidationConsentItem[];
  settlements: LiquidationSettlementItem[];
  onReceiveConsent: (id: string) => void;
  onAdvanceSettlement: (id: string) => void;
}) {
  const mandatoryPending = consents.filter(c => c.mandatory && c.status !== 'Received').length;

  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={Scale}
        eyebrow="LTX-2026-304 · DRR-2026-59210"
        title="Closing, Legal Consents & Settlement"
        description="Coordinate mandatory trustee/registry consents, TSAS-executed transfer deeds, net DvP closing, and LRMS title sync."
      >
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          {CLOSING_RIBBON.map((st, idx) => (
            <div key={st} className="flex min-w-[116px] flex-1 items-center gap-1.5">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                  idx === 0
                    ? 'bg-emerald-600 text-white'
                    : idx === 1
                      ? 'bg-primary text-white ring-3 ring-primary/20'
                      : 'bg-muted text-muted-foreground',
                )}
              >
                {idx === 0 ? <CheckCircle2 className="size-3.5" /> : idx + 1}
              </span>
              <span className={cn('text-[11px] whitespace-nowrap', idx === 1 ? 'font-semibold text-primary' : 'text-muted-foreground')}>
                {st}
              </span>
            </div>
          ))}
        </div>
      </LiqSubPageHeader>

      {mandatoryPending > 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/[0.08] px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0" />
          {mandatoryPending} mandatory consent pending — DvP settlement &amp; ownership transfer remain gated until received.
        </div>
      )}

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="flex items-center gap-2 border-b border-border/60 px-5 py-4">
          <FileSignature className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Legal Transferability &amp; Consent Register</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Consent Party</TableHead>
                <TableHead>Type &amp; Legal Basis</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {consents.map(c => (
                <TableRow key={c.id} className="hover:bg-muted/35">
                  <TableCell className="text-xs font-semibold">{c.party}</TableCell>
                  <TableCell className="text-xs">
                    <p>{c.consentType}</p>
                    <p className="text-[10.5px] text-muted-foreground">{c.legalBasis}</p>
                  </TableCell>
                  <TableCell><StatusBadge label={c.mandatory ? 'Mandatory' : 'Notice'} tone={c.mandatory ? 'warning' : 'neutral'} /></TableCell>
                  <TableCell className="text-xs">{c.dueDate}</TableCell>
                  <TableCell><StatusBadge label={c.status} tone={c.status === 'Received' ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    {c.status !== 'Received' ? (
                      <Button size="xs" className="rounded-full" onClick={() => onReceiveConsent(c.id)}>Mark Received</Button>
                    ) : (
                      <CheckCircle2 className="ml-auto size-4 text-emerald-600" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {settlements.map(s => {
          const net = s.grossPrice - s.escrowFee - s.legalFees - s.withholding;
          return (
            <Card key={s.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <KeyRound className="size-4 text-primary" /> Net Escrow Closing ({s.id})
                </h3>
                <StatusBadge label={s.status} tone={s.status === 'Reconciled' ? 'success' : 'info'} />
              </div>
              <dl className="space-y-1.5 border-t border-border/60 pt-3 text-[11.5px]">
                <div className="flex justify-between"><dt className="text-muted-foreground">Gross Agreed Consideration</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(s.grossPrice, s.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">− Escrow &amp; Exchange Fee</dt><dd className="tabular-nums">−{formatMoneyExact(s.escrowFee, s.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">− Closing Legal Fees</dt><dd className="tabular-nums">−{formatMoneyExact(s.legalFees, s.currency)}</dd></div>
                <div className="flex justify-between border-t border-border/60 pt-1.5 font-semibold text-primary"><dt>Net Seller Settlement</dt><dd className="tabular-nums">{formatMoneyExact(net, s.currency)}</dd></div>
              </dl>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>{s.rail}</span>
                <StatusBadge label={`LRMS: ${s.lrmsStatus}`} tone={s.lrmsStatus === 'Reconciled' ? 'success' : 'warning'} />
              </div>
              {s.status !== 'Reconciled' && (
                <Button size="sm" className="h-9 w-full rounded-full text-xs" disabled={mandatoryPending > 0} onClick={() => onAdvanceSettlement(s.id)}>
                  {mandatoryPending > 0 ? 'Blocked by Mandatory Consents' : s.status === 'Awaiting Consents' ? 'Authorize DvP Settlement' : 'Reconcile Bank DvP & Update LRMS'}
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ── 8. SPECIAL PROGRAMS (BUYBACKS, PORTFOLIO SALES, RECOVERY-LINKED) ─────── */
export function LiquidationSpecialProgramsView({
  buybacks,
  portfolios,
  recoveryLinked,
  onOpenAsset,
}: {
  buybacks: BuybackOpportunity[];
  portfolios: PortfolioSalePackage[];
  recoveryLinked: RecoveryLinkedDeal[];
  onOpenAsset: (drrId: string) => void;
}) {
  const [sub, setSub] = useState<'buybacks' | 'portfolios' | 'recovery-linked'>('buybacks');

  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={Package}
        eyebrow="Specialist Disposal Structures"
        title="Buybacks, Portfolios & Recovery-Linked"
        description="Evaluate contractual repurchase offers, bulk multi-debtor NPL packages, and milestone-based recovery-linked exits."
      >
        <div className="mt-5 flex flex-wrap gap-1.5">
          {[
            { id: 'buybacks', label: `Buyback Opportunities (${buybacks.length})` },
            { id: 'portfolios', label: `Portfolio Sales (${portfolios.length})` },
            { id: 'recovery-linked', label: `Recovery-Linked (${recoveryLinked.length})` },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id as 'buybacks' | 'portfolios' | 'recovery-linked')}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                sub === t.id ? 'bg-primary text-white shadow-xs' : 'bg-white/75 text-muted-foreground hover:text-foreground dark:bg-white/[0.06]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </LiqSubPageHeader>

      {sub === 'buybacks' && (
        <div className="grid gap-4 md:grid-cols-2">
          {buybacks.map(b => (
            <Card key={b.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{b.id} · {b.drrId}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{b.title}</h3>
                </div>
                <StatusBadge label={b.status} tone="info" />
              </div>
              <p className="text-[11.5px] text-muted-foreground">{b.conditions}</p>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Provider</dt><dd className="font-semibold">{b.buybackProvider}</dd></div>
                <div><dt className="text-muted-foreground">Basis</dt><dd className="font-semibold">{b.basis}</dd></div>
                <div><dt className="text-muted-foreground">Proposed Repurchase</dt><dd className="font-semibold text-primary tabular-nums">{formatMoneyExact(b.proposedRepurchase, b.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Recovery Ratio</dt><dd className="font-semibold">{b.recoveryRatioPct}% of face</dd></div>
              </dl>
              <Button size="xs" variant="outline" className="mt-auto w-full rounded-full" onClick={() => onOpenAsset(b.drrId)}>
                Inspect Underlying Asset
              </Button>
            </Card>
          ))}
        </div>
      )}

      {sub === 'portfolios' && (
        <div className="grid gap-4 md:grid-cols-2">
          {portfolios.map(p => (
            <Card key={p.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{p.id} · {p.assetCount} Assets</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{p.name}</h3>
                </div>
                <StatusBadge label={p.status} tone="success" />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Aggregate Exposure</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(p.aggregateExposure, p.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Asking / Min Bid</dt><dd className="font-semibold text-primary tabular-nums">{formatMoney(p.askingPrice, p.currency)} / {formatMoney(p.minBid, p.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Avg DPD</dt><dd className="font-semibold">{p.avgDpd} days</dd></div>
                <div><dt className="text-muted-foreground">Sub-Portfolio Bids</dt><dd className="font-semibold">{p.subPortfolioAllowed ? 'Permitted' : 'Whole Pool Only'}</dd></div>
              </dl>
              <Button size="xs" className="mt-auto w-full rounded-full" onClick={() => toast.success(`Portfolio data tape requested for ${p.id}.`)}>
                Request Asset Tape
              </Button>
            </Card>
          ))}
        </div>
      )}

      {sub === 'recovery-linked' && (
        <div className="grid gap-4 md:grid-cols-2">
          {recoveryLinked.map(r => (
            <Card key={r.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{r.id} · {r.drrId}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{r.title}</h3>
                </div>
                <StatusBadge label={r.status} tone="warning" />
              </div>
              <p className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <RefreshCw className="size-3.5 text-primary" /> {r.milestoneTrigger}
              </p>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Upfront Floor</dt><dd className="font-semibold text-primary tabular-nums">{formatMoneyExact(r.upfrontConsideration, r.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Upside Share</dt><dd className="font-semibold">{r.upsideSplitPct}% net recovery</dd></div>
                <div><dt className="text-muted-foreground">Partner</dt><dd className="font-semibold">{r.partner}</dd></div>
                <div><dt className="text-muted-foreground">Est. Horizon</dt><dd className="font-semibold">{r.expectedHorizonMonths} mo</dd></div>
              </dl>
              <Button size="xs" variant="outline" className="mt-auto w-full rounded-full" onClick={() => onOpenAsset(r.drrId)}>
                View Recovery Structure
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── 9. PORTFOLIO & MARKET INTELLIGENCE ────────────────────────────────────── */
export function LiquidationPortfolioIntelView({
  history,
  onNavigate,
}: {
  history: LiquidationPortfolioItem[];
  onNavigate: (path: string) => void;
}) {
  const totalExpUsd = history.reduce((s, h) => s + toUsdEq(h.exposure, h.currency), 0);
  const totalSettledUsd = history.reduce((s, h) => s + toUsdEq(h.settledPrice, h.currency), 0);
  const avgDisc = (
    history.reduce((s, h) => s + h.discountToExposurePct, 0) / Math.max(1, history.length)
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <LiqSubPageHeader
        icon={TrendingUp}
        eyebrow="Exposure & Benchmark Intelligence"
        title="Liquidation Portfolio & Market Intelligence"
        description="Track settled distressed acquisitions and disposals alongside clearing price-to-par and realized recovery benchmarks."
        actions={
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold" onClick={() => onNavigate('/marketplace/liquidation/discover')}>
            Discover Opportunities <ArrowRight className="size-3.5 text-primary" />
          </Button>
        }
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Exposure (USD Eq.)', value: formatMoney(totalExpUsd, 'USD') },
            { label: 'Settled Value (USD Eq.)', value: formatMoney(totalSettledUsd, 'USD') },
            { label: 'Avg Discount to Exposure', value: `${avgDisc}%` },
            { label: 'Completed Deals', value: String(history.length) },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
            </div>
          ))}
        </div>
      </LiqSubPageHeader>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 lg:col-span-7 dark:border-white/[0.11]">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold">Completed Acquisitions &amp; Disposals</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset / DRR</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Settled</TableHead>
                  <TableHead className="text-right">Recovery %</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map(h => (
                  <TableRow key={h.id} className="hover:bg-muted/35">
                    <TableCell>
                      <p className="font-mono text-[11px] font-semibold text-primary">{h.drrId}</p>
                      <p className="text-xs font-semibold">{h.title}</p>
                    </TableCell>
                    <TableCell><StatusBadge label={h.role} tone={h.role === 'Acquired' ? 'info' : 'neutral'} /></TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(h.settledPrice, h.currency)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{h.projectedOrRealizedRecoveryPct}%</TableCell>
                    <TableCell><StatusBadge label={h.status} tone={h.status === 'Realized' ? 'success' : 'warning'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <Sliders className="size-4 text-primary" /> Clearing Price vs. Recovery (% Face)
            </h3>
            <StatusBadge label="Live Series" tone="success" />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={LIQUIDATION_MARKET_SERIES} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[40, 70]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => `${v ?? 0}% of face`} />
                <Area type="monotone" dataKey="avgRecoveryPct" name="Realized Recovery" stroke="#10b981" fill="#10b981" fillOpacity={0.12} strokeWidth={2} />
                <Area type="monotone" dataKey="avgPricePct" name="Clearing Price" stroke="#0052ff" fill="#0052ff" fillOpacity={0.12} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
