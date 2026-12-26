import { useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Download,
  FileCheck2,
  FileSignature,
  GitCompareArrows,
  KeyRound,
  Layers,
  Lock,
  MessageSquare,
  Plus,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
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
  SECONDARY_MARKET_SERIES,
  type AcquisitionMandate,
  type ConsentItem,
  type OwnedPositionOption,
  type OwnershipTransferRecord,
  type SecondaryAgreement,
  type SecondaryListingItem,
  type SecondaryOffer,
  type SecondaryPortfolioItem,
  type SecondarySettlementItem,
  type TransferMechanism,
} from './secondary-data';

function toUsdEq(amount: number, currency: 'USD' | 'EUR' | 'GBP'): number {
  const fx = currency === 'EUR' ? 1.09 : currency === 'GBP' ? 1.27 : 1;
  return amount * fx;
}

/* Shared frosted glass page header banner for crisp consistency across all /secondary/* routes */
function SubPageHeader({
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
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 to-cyan-400/12 text-primary shadow-xs">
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

/* ── 1. SELL / TRANSFER POSITION WIZARD ───────────────────────────────────── */
export function SecondarySellWizard({
  ownedPositions,
  currentUser,
  onPublishListing,
}: {
  ownedPositions: OwnedPositionOption[];
  currentUser: InstitutionalUser;
  onPublishListing: (listing: SecondaryListingItem) => void;
}) {
  const [step, setStep] = useState(1);
  const [posId, setPosId] = useState(ownedPositions[0].positionId);
  const [transferMode, setTransferMode] = useState<'whole' | 'partial'>('partial');
  const [transferAmount, setTransferAmount] = useState(String(Math.round(ownedPositions[0].outstandingPrincipal * 0.5)));
  const [mechanism, setMechanism] = useState<TransferMechanism>(ownedPositions[0].recommendedMechanism);
  const [askingPct, setAskingPct] = useState('97.0');
  const [expiry, setExpiry] = useState('20 Jan 2027');
  const [declared, setDeclared] = useState(true);

  const selected = ownedPositions.find(p => p.positionId === posId) ?? ownedPositions[0];
  const amtNum =
    transferMode === 'whole'
      ? selected.outstandingPrincipal
      : Math.min(selected.outstandingPrincipal, Math.max(0, Number(transferAmount.replace(/[^0-9.]/g, '')) || 0));
  const askingPrice = Math.round((amtNum * (Number(askingPct) || 97)) / 100);

  const handleSelectPos = (id: string) => {
    setPosId(id);
    const found = ownedPositions.find(p => p.positionId === id);
    if (found) {
      setMechanism(found.recommendedMechanism);
      setTransferAmount(String(Math.round(found.outstandingPrincipal * 0.5)));
    }
  };

  const handleSubmit = () => {
    if (!declared) {
      toast.error('Confirm ownership and encumbrance declarations before submitting.');
      return;
    }
    if (amtNum <= 0) {
      toast.error('Enter a valid transferable principal amount.');
      return;
    }
    const created: SecondaryListingItem = {
      id: `LST-SM-${420 + Math.floor(Math.random() * 400)}`,
      positionId: selected.positionId,
      drrId: selected.drrId,
      title: selected.title,
      currency: selected.currency,
      outstandingPrincipal: selected.outstandingPrincipal,
      transferableAmount: amtNum,
      askingPrice,
      transferredAmount: 0,
      offersCount: 0,
      interestedBuyers: 0,
      expiry,
      transferability: selected.encumbrance.toLowerCase().includes('consent') ? 'Consent Required' : 'Transferable',
      mechanism,
      status: 'Under Review',
    };
    onPublishListing(created);
    toast.success(`Transfer listing submitted (${created.id})`, {
      description: 'Queued for ownership reconciliation and legal transferability review.',
    });
    setStep(1);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <SubPageHeader
        icon={BriefcaseBusiness}
        eyebrow={`${currentUser.institution} · Existing Funded Positions`}
        title="Sell / Transfer Position"
        description="Select an eligible funded position from your portfolio to initiate a verified secondary transfer listing."
      >
        <div className="mt-5 grid gap-2 sm:grid-cols-4">
          {['1. Position', '2. Amount & Rights', '3. Pricing & Expiry', '4. Review & Submit'].map((lbl, i) => (
            <div
              key={lbl}
              className={cn(
                'rounded-full px-3 py-1.5 text-center text-[11px] font-semibold transition-all',
                step === i + 1
                  ? 'bg-primary text-white shadow-xs'
                  : step > i + 1
                    ? 'bg-emerald-500/14 text-emerald-700 dark:text-emerald-300'
                    : 'border border-border/60 bg-white/60 text-muted-foreground dark:bg-white/[0.04]',
              )}
            >
              {lbl}
            </div>
          ))}
        </div>
      </SubPageHeader>

      <Card className="glass-card rounded-[24px] border border-white/85 p-6 dark:border-white/[0.11]">
        <div className="space-y-4 text-xs">
          {step === 1 && (
            <div className="space-y-3">
              {ownedPositions.map(pos => {
                const active = pos.positionId === selected.positionId;
                return (
                  <button
                    key={pos.positionId}
                    type="button"
                    onClick={() => handleSelectPos(pos.positionId)}
                    className={cn(
                      'w-full rounded-2xl border p-4 text-left transition-all',
                      active
                        ? 'border-primary bg-primary/[0.06] shadow-[0_12px_28px_-18px_rgba(0,82,255,0.3)] ring-1 ring-primary/25'
                        : 'border-border/70 bg-background/65 hover:border-primary/40',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-primary">{pos.positionId} · {pos.drrId}</span>
                      <span className="text-base font-semibold tabular-nums">{formatMoneyExact(pos.outstandingPrincipal, pos.currency)}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-foreground">{pos.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <StatusBadge label={pos.recommendedMechanism} tone="info" />
                      <span>{pos.encumbrance}</span>
                      <span>· Matures {pos.maturityDate}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {(['partial', 'whole'] as const).map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTransferMode(m)}
                    className={cn(
                      'rounded-2xl border py-3 text-xs font-semibold transition-colors',
                      transferMode === m
                        ? 'border-primary bg-primary text-white shadow-xs'
                        : 'border-border bg-background/65 text-muted-foreground hover:border-primary/35',
                    )}
                  >
                    {m === 'whole' ? `Whole Position (${formatMoneyExact(selected.outstandingPrincipal, selected.currency)})` : 'Partial Position Transfer'}
                  </button>
                ))}
              </div>
              {transferMode === 'partial' && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Transferable Principal ({selected.currency})</Label>
                  <Input value={transferAmount} onChange={e => setTransferAmount(e.target.value)} className="h-10 rounded-xl font-mono text-sm tabular-nums" />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs">Legal Transfer Mechanism (Subject to legal confirmation)</Label>
                <Select value={mechanism} onValueChange={v => setMechanism(v as TransferMechanism)}>
                  <SelectTrigger className="h-10 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {([
                      'Legal Assignment',
                      'Equitable Assignment',
                      'Novation',
                      'Participation',
                      'Beneficial Interest Transfer',
                      'Security Interest Transfer',
                      'Tokenised Interest Transfer',
                    ] as const).map(mech => (
                      <SelectItem key={mech} value={mech} className="text-xs">{mech}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Asking Clean Price (% of Principal)</Label>
                <Input value={askingPct} onChange={e => setAskingPct(e.target.value)} className="h-10 rounded-xl font-mono text-sm tabular-nums" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Offer Deadline</Label>
                <Input value={expiry} onChange={e => setExpiry(e.target.value)} className="h-10 rounded-xl text-xs" />
              </div>
              <div className="grid gap-3 rounded-2xl border border-border/60 bg-background/70 p-4 sm:col-span-2 sm:grid-cols-3">
                <div>
                  <p className="text-[10.5px] text-muted-foreground">Principal Offered</p>
                  <p className="mt-1 text-base font-semibold tabular-nums">{formatMoneyExact(amtNum, selected.currency)}</p>
                </div>
                <div>
                  <p className="text-[10.5px] text-muted-foreground">Asking Consideration</p>
                  <p className="mt-1 text-base font-semibold text-primary tabular-nums">{formatMoneyExact(askingPrice, selected.currency)}</p>
                </div>
                <div>
                  <p className="text-[10.5px] text-muted-foreground">Residual Retained</p>
                  <p className="mt-1 text-base font-semibold tabular-nums">{formatMoneyExact(selected.outstandingPrincipal - amtNum, selected.currency)}</p>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <div className="space-y-2 rounded-2xl border border-border/60 bg-muted/35 p-4">
                <div className="flex justify-between"><span className="text-muted-foreground">Position / DRR</span><span className="font-mono font-semibold">{selected.positionId} · {selected.drrId}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Mechanism</span><span className="font-semibold">{mechanism}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Transfer Amount</span><span className="font-semibold tabular-nums">{formatMoneyExact(amtNum, selected.currency)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Asking Price</span><span className="font-semibold text-primary tabular-nums">{formatMoneyExact(askingPrice, selected.currency)}</span></div>
              </div>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.04] p-3.5 text-[11px] leading-relaxed">
                <input type="checkbox" checked={declared} onChange={e => setDeclared(e.target.checked)} className="mt-0.5 size-4 accent-[#0052ff]" />
                <span>
                  I declare that <strong>{currentUser.institution}</strong> holds lawful authority to dispose of this interest, all known encumbrances are disclosed, and no conflicting transfer is active.
                </span>
              </label>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
          <Button size="sm" variant="outline" className="rounded-full px-5" disabled={step === 1} onClick={() => setStep(s => s - 1)}>
            Back
          </Button>
          {step < 4 ? (
            <Button size="sm" className="rounded-full px-6" onClick={() => setStep(s => s + 1)}>
              Continue
            </Button>
          ) : (
            <Button size="sm" className="rounded-full px-6" onClick={handleSubmit}>
              Submit for Transferability Review
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ── 2. MY LISTINGS ───────────────────────────────────────────────────────── */
export function SecondaryMyListingsView({
  listings,
  onWithdraw,
  onStartSell,
}: {
  listings: SecondaryListingItem[];
  onWithdraw: (id: string) => void;
  onStartSell: () => void;
}) {
  const [filter, setFilter] = useState<'All' | 'Accepting Offers' | 'Under Review' | 'Withdrawn'>('All');
  const visible = filter === 'All' ? listings : listings.filter(l => l.status === filter);

  return (
    <div className="space-y-5">
      <SubPageHeader
        icon={Layers}
        eyebrow="Seller Management"
        title="My Position Listings"
        description="Monitor transferability reviews, buyer interest, transferred progress, and active listing status."
        actions={
          <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={onStartSell}>
            <Plus className="size-3.5" /> Sell / Transfer Position
          </Button>
        }
      >
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(['All', 'Accepting Offers', 'Under Review', 'Withdrawn'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                filter === f ? 'bg-primary text-white shadow-xs' : 'border border-border/60 bg-white/65 text-muted-foreground hover:text-foreground dark:bg-white/[0.04]',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </SubPageHeader>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        {visible.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            No listings match the selected status filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing / Position</TableHead>
                  <TableHead>Mechanism</TableHead>
                  <TableHead className="text-right">Transferable</TableHead>
                  <TableHead className="text-right">Asking Price</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Transferability</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map(l => {
                  const pct = Math.min(100, Math.round((l.transferredAmount / Math.max(1, l.transferableAmount)) * 100));
                  return (
                    <TableRow key={l.id} className="hover:bg-muted/35">
                      <TableCell>
                        <p className="font-mono text-[11px] font-semibold">{l.id}</p>
                        <p className="text-xs font-semibold">{l.title}</p>
                        <p className="font-mono text-[10px] text-primary">{l.positionId} · {l.drrId}</p>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{l.mechanism}</TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(l.transferableAmount, l.currency)}</TableCell>
                      <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoneyExact(l.askingPrice, l.currency)}</TableCell>
                      <TableCell className="min-w-[140px]">
                        <div className="flex justify-between text-[10.5px] text-muted-foreground">
                          <span>{l.offersCount} offers</span>
                          <span className="tabular-nums">{pct}% sold</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, pct)}%` }} />
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge label={l.transferability} tone={l.transferability === 'Transferable' ? 'success' : 'warning'} /></TableCell>
                      <TableCell><StatusBadge label={l.status} tone={l.status === 'Withdrawn' ? 'neutral' : l.status === 'Accepting Offers' ? 'success' : 'info'} /></TableCell>
                      <TableCell className="text-right">
                        {l.status !== 'Withdrawn' ? (
                          <Button size="xs" variant="outline" className="rounded-full" onClick={() => onWithdraw(l.id)}>
                            Withdraw
                          </Button>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">Closed</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ── 3. BUY ORDERS & ACQUISITION MANDATES ─────────────────────────────────── */
export function SecondaryMandatesView({
  mandates,
  currentUser,
  onAddMandate,
}: {
  mandates: AcquisitionMandate[];
  currentUser: InstitutionalUser;
  onAddMandate: (m: AcquisitionMandate) => void;
}) {
  const [open, setOpen] = useState(false);
  const [assetClass, setAssetClass] = useState('Trade Receivables & Tokenised Notes');
  const [minYield, setMinYield] = useState('10.0');
  const [maxTicket, setMaxTicket] = useState('2500000');

  const totalDeployable = mandates.reduce((s, m) => s + toUsdEq(m.maxTicket, m.currency), 0);
  const exactCount = mandates.filter(m => m.matchStatus === 'Exact Match').length;

  const submit = () => {
    const m: AcquisitionMandate = {
      id: `MND-${620 + Math.floor(Math.random() * 300)}`,
      institution: currentUser.institution,
      assetClass,
      positionType: 'Whole / Partial Senior',
      geographies: ['United Kingdom', 'EU', 'Sub-Saharan Africa'],
      currency: 'USD',
      minTicket: 250_000,
      maxTicket: Math.max(250_000, Number(maxTicket.replace(/[^0-9.]/g, '')) || 2_500_000),
      minYieldPct: Number(minYield) || 10,
      maxTenorDays: 120,
      riskFloor: 'BBB',
      matchStatus: 'Strong Match',
      matchNote: 'Evaluated against live Secondary inventory — 2 eligible matches found.',
      expiry: '30 Jun 2027',
      status: 'Active',
    };
    onAddMandate(m);
    setOpen(false);
    toast.success(`Acquisition mandate published (${m.id}).`);
  };

  return (
    <div className="space-y-5">
      <SubPageHeader
        icon={Target}
        eyebrow="Buyer-Side Demand"
        title="Buy Orders & Acquisition Mandates"
        description="Express institutional secondary demand with transparent matching diagnostics across live positions."
        actions={
          <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> New Acquisition Mandate
          </Button>
        }
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Active Mandates', value: String(mandates.length) },
            { label: 'Max Deployable Demand (USD Eq.)', value: formatMoney(totalDeployable, 'USD') },
            { label: 'Exact Live Matches', value: String(exactCount) },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
            </div>
          ))}
        </div>
      </SubPageHeader>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {mandates.map(m => (
          <Card key={m.id} className="glass-card flex h-full flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 dark:border-white/[0.11]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-primary">
                <Target className="size-3.5" /> {m.id}
              </span>
              <StatusBadge label={m.matchStatus} tone={m.matchStatus === 'Exact Match' ? 'success' : m.matchStatus === 'Strong Match' ? 'info' : 'warning'} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{m.institution}</p>
              <p className="mt-0.5 text-[11px] font-medium text-primary">{m.assetClass}</p>
            </div>
            <dl className="space-y-1.5 border-y border-border/50 py-3 text-[11px]">
              <div className="flex justify-between"><dt className="text-muted-foreground">Ticket Size</dt><dd className="font-semibold tabular-nums">{formatMoney(m.minTicket, m.currency)} – {formatMoney(m.maxTicket, m.currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Min Yield / Max Tenor</dt><dd className="font-semibold">{m.minYieldPct.toFixed(1)}% · {m.maxTenorDays}d</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Geographies</dt><dd className="max-w-[165px] truncate font-medium">{m.geographies.join(', ')}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Valid Until</dt><dd className="font-medium">{m.expiry}</dd></div>
            </dl>
            <p className="mt-auto rounded-xl bg-primary/[0.05] px-3 py-2 text-[10.5px] leading-snug text-primary">
              {m.matchNote}
            </p>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Publish Acquisition Mandate</DialogTitle>
            <DialogDescription className="text-xs">Alert eligible sellers matching your investment criteria.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs">Target Asset Class</Label>
              <Input value={assetClass} onChange={e => setAssetClass(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Minimum Yield (%)</Label>
                <Input value={minYield} onChange={e => setMinYield(e.target.value)} className="h-9 font-mono text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Max Ticket (USD)</Label>
                <Input value={maxTicket} onChange={e => setMaxTicket(e.target.value)} className="h-9 font-mono text-xs" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={submit}>Publish Mandate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 4. OFFERS, 7-DIMENSION SCORECARD & NEGOTIATION ───────────────────────── */
export function SecondaryOffersView({
  offers,
  onUpdateOffer,
}: {
  offers: SecondaryOffer[];
  onUpdateOffer: (o: SecondaryOffer) => void;
}) {
  const [compareOpen, setCompareOpen] = useState(false);
  const [negTarget, setNegTarget] = useState<SecondaryOffer | null>(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [note, setNote] = useState('');

  const topProceeds = Math.max(0, ...offers.map(o => o.netSellerProceeds));
  const bestScore = Math.max(0, ...offers.map(o => o.scoreTotal));

  const exportCsv = () => {
    const header = ['Offer ID', 'Buyer', 'Amount', 'Price', 'Discount %', 'Net Seller Proceeds', 'Scorecard', 'Status'];
    const rows = offers.map(o => [o.id, `"${o.buyerInstitution}"`, String(o.acquisitionAmount), String(o.purchasePrice), String(o.discountPct), String(o.netSellerProceeds), String(o.scoreTotal), o.status]);
    const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'boldfi-secondary-offers.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Offer comparison exported to CSV.');
  };

  const sendCounter = () => {
    if (!negTarget) return;
    const priceNum = Math.max(1, Number(counterPrice.replace(/[^0-9.]/g, '')) || negTarget.purchasePrice);
    const nextV = negTarget.version + 1;
    onUpdateOffer({
      ...negTarget,
      version: nextV,
      purchasePrice: priceNum,
      netSellerProceeds: priceNum - negTarget.feesAndDeductions,
      status: 'Negotiation',
      versions: [
        ...negTarget.versions,
        { version: nextV, submittedBy: 'Horizon Credit Fund', submittedAt: 'Just now', amount: negTarget.acquisitionAmount, purchasePrice: priceNum, accruedTreatment: negTarget.accruedTreatment, note: note.trim() || 'Counteroffer recorded.' },
      ],
    });
    setNegTarget(null);
    setNote('');
    toast.success(`Counteroffer v${nextV} sent.`);
  };

  return (
    <div className="space-y-5">
      <SubPageHeader
        icon={GitCompareArrows}
        eyebrow="Commercial Execution"
        title="Secondary Offers & Negotiations"
        description="Compare bids by net proceeds, buyer qualification, consent certainty, and 7-dimension scorecard rating."
        actions={
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 px-4 text-xs font-semibold" onClick={() => setCompareOpen(true)}>
            <GitCompareArrows className="size-3.5 text-primary" /> Scorecard Compare
          </Button>
        }
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Active Purchase Offers', value: String(offers.length) },
            { label: 'Highest Net Proceeds', value: formatMoney(topProceeds, 'USD') },
            { label: 'Top Execution Scorecard', value: `${bestScore} / 100` },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
            </div>
          ))}
        </div>
      </SubPageHeader>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Offer / DRR</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Purchase Price</TableHead>
                <TableHead className="text-right">Net Seller</TableHead>
                <TableHead>Scorecard</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.map(o => (
                <TableRow key={o.id} className="hover:bg-muted/35">
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold">{o.id} <span className="text-muted-foreground">v{o.version}</span></p>
                    <p className="font-mono text-[10px] text-primary">{o.drrId}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-semibold">{o.buyerInstitution}</p>
                    <p className="text-[10.5px] text-muted-foreground">{o.buyerType} · {o.buyerQualification}</p>
                  </TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(o.acquisitionAmount, o.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(o.purchasePrice, o.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoneyExact(o.netSellerProceeds, o.currency)}</TableCell>
                  <TableCell className="min-w-[116px]">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="tabular-nums">{o.scoreTotal}/100</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={cn('h-full rounded-full', o.scoreTotal >= 90 ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${o.scoreTotal}%` }} />
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge label={o.status} tone={o.status === 'Accepted in Principle' ? 'success' : o.status === 'Rejected' ? 'danger' : 'info'} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      {o.status !== 'Rejected' && (
                        <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => { setNegTarget(o); setCounterPrice(String(o.purchasePrice)); }}>
                          <MessageSquare className="size-3" /> Counter
                        </Button>
                      )}
                      {o.status !== 'Accepted in Principle' && o.status !== 'Rejected' && (
                        <>
                          <Button size="xs" className="rounded-full" onClick={() => { onUpdateOffer({ ...o, status: 'Accepted in Principle' }); toast.success(`${o.id} accepted in principle.`); }}>
                            Accept
                          </Button>
                          <Button size="xs" variant="ghost" className="rounded-full text-rose-600 hover:text-rose-700" onClick={() => { onUpdateOffer({ ...o, status: 'Rejected' }); toast.info(`${o.id} rejected.`); }}>
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <div className="flex items-start justify-between gap-2 pr-6">
              <div>
                <DialogTitle className="text-base">Offer Evaluation Scorecard</DialogTitle>
                <DialogDescription className="text-xs">7-dimension evaluation covering net proceeds, certainty, consents, and settlement readiness.</DialogDescription>
              </div>
              <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={exportCsv}>
                <Download className="size-3" /> CSV
              </Button>
            </div>
          </DialogHeader>
          <div className="grid gap-3 md:grid-cols-2">
            {offers.map(o => (
              <Card key={o.id} className="space-y-2 rounded-xl border p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{o.buyerInstitution}</span>
                  <StatusBadge label={`Score ${o.scoreTotal}/100`} tone="success" />
                </div>
                <dl className="space-y-1 border-t border-border/60 pt-2 text-[11px]">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Acquisition Principal</dt><dd className="tabular-nums">{formatMoneyExact(o.acquisitionAmount, o.currency)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Net Seller Proceeds</dt><dd className="font-semibold text-primary tabular-nums">{formatMoneyExact(o.netSellerProceeds, o.currency)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Accrued Treatment</dt><dd>{o.accruedTreatment}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Buyer Qualification</dt><dd>{o.buyerQualification}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Settlement Target</dt><dd>{o.settlementDate}</dd></div>
                </dl>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!negTarget} onOpenChange={v => !v && setNegTarget(null)}>
        <DialogContent className="sm:max-w-md">
          {negTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">Negotiate Offer — {negTarget.id}</DialogTitle>
                <DialogDescription className="text-xs">Creates revision v{negTarget.version + 1}. Mandatory legal consents cannot be waived commercially.</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-2.5 text-[11px] text-muted-foreground">
                  <Lock className="size-3.5 text-primary" /> Legal consents &amp; governing law remain locked.
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Revised Purchase Price ({negTarget.currency})</Label>
                  <Input value={counterPrice} onChange={e => setCounterPrice(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
                <Textarea rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="Counteroffer rationale…" className="text-xs" />
              </div>
              <DialogFooter>
                <Button size="sm" variant="outline" onClick={() => setNegTarget(null)}>Cancel</Button>
                <Button size="sm" onClick={sendCounter}>Send Counteroffer</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 5. BUYER QUALIFICATION & BALANCE RECONCILIATION DILIGENCE ────────────── */
const DILIGENCE_CHECKS = [
  { id: 'SD-1', label: 'Position ID, seller ownership & custodian chain verified', done: true },
  { id: 'SD-2', label: 'Servicer & BoldFi balance reconciliation matched 100%', done: true },
  { id: 'SD-3', label: 'Original financing agreement & security deed inspected', done: true },
  { id: 'SD-4', label: 'Transferability, consent matrix & governing law reviewed', done: false },
  { id: 'SD-5', label: 'Buyer mandate, concentration & sanctions screening cleared', done: true },
];

export function SecondaryDiligenceView({ currentUser }: { currentUser: InstitutionalUser }) {
  const [checks, setChecks] = useState(DILIGENCE_CHECKS);
  const doneCount = checks.filter(c => c.done).length;

  return (
    <div className="space-y-6">
      <SubPageHeader
        icon={FileCheck2}
        eyebrow="Private Underwriting Workspace"
        title="Buyer Qualification & Secondary Diligence"
        description="Verify institutional acquisition eligibility, mandate limits, and independent position balance reconciliation."
        actions={<StatusBadge label={`${doneCount}/${checks.length} Checks Cleared`} tone={doneCount === checks.length ? 'success' : 'info'} />}
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Buyer Classification', value: 'Qualified Institutional' },
            { label: 'Permitted Jurisdictions', value: 'UK, EEA, SSA' },
            { label: 'Single-Deal Cap', value: '$10.0M' },
            { label: 'Settlement Rails', value: 'USD / EUR / USDC' },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-0.5 text-sm font-semibold">{k.value}</p>
            </div>
          ))}
        </div>
      </SubPageHeader>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 lg:col-span-7 dark:border-white/[0.11]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Balance Reconciliation — BFI-POS-74109-A</h3>
            <StatusBadge label="Zero Discrepancy" tone="success" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            {[
              { label: 'Seller-Declared', value: '$1,800,000' },
              { label: 'Servicer-Reported', value: '$1,800,000' },
              { label: 'BoldFi-Reconciled', value: '$1,800,000' },
            ].map(m => (
              <div key={m.label} className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3.5">
                <p className="text-[10.5px] text-muted-foreground">{m.label}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">{m.value}</p>
              </div>
            ))}
          </div>
          <p className="rounded-xl bg-muted/45 p-3 text-[11px] leading-relaxed text-muted-foreground">
            Outstanding Principal = Original Principal ($3,000,000) − Principal Repaid ($0) − Prior Transferred Slice ($1,200,000) = <strong className="text-foreground">$1,800,000</strong>. Accrued coupon ($28,400) tracked separately.
          </p>
        </Card>

        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
          <div className="flex items-center gap-2">
            <BadgeCheck className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">Diligence Checklist</h3>
          </div>
          <div className="space-y-2">
            {checks.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setChecks(prev => prev.map(x => (x.id === c.id ? { ...x, done: !x.done } : x)))}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3 py-2.5 text-left text-xs transition-colors hover:border-primary/40"
              >
                <span className={cn(c.done && 'text-muted-foreground line-through')}>{c.label}</span>
                <StatusBadge label={c.done ? 'Cleared' : 'Pending'} tone={c.done ? 'success' : 'warning'} />
              </button>
            ))}
          </div>
          <p className="text-[10.5px] text-muted-foreground">Acting institution: {currentUser.institution}</p>
        </Card>
      </div>
    </div>
  );
}

/* ── 6. CONSENTS, TRANSFER DOCS, NET SETTLEMENT & OWNERSHIP UPDATE ────────── */
const CLOSING_STAGES = [
  'Seller Approval',
  'Consents',
  'Transfer Deeds',
  'DvP Settlement',
  'LRMS Update',
];

export function SecondaryTransactionsView({
  consents,
  agreements,
  settlements,
  ownership,
  onReceiveConsent,
  onSignAgreement,
  onAdvanceSettlement,
  onReconcileOwnership,
}: {
  consents: ConsentItem[];
  agreements: SecondaryAgreement[];
  settlements: SecondarySettlementItem[];
  ownership: OwnershipTransferRecord[];
  onReceiveConsent: (id: string) => void;
  onSignAgreement: (id: string) => void;
  onAdvanceSettlement: (id: string) => void;
  onReconcileOwnership: (id: string) => void;
}) {
  const mandatoryPending = consents.filter(c => c.mandatory && c.status !== 'Received').length;

  return (
    <div className="space-y-6">
      <SubPageHeader
        icon={Scale}
        eyebrow="STX-2026-201 · DRR-2026-74109"
        title="Closing, Consents & Ownership Transfer"
        description="Coordinate mandatory third-party consents, TSAS-signed transfer deeds, net DvP settlement, and LRMS/token ownership updates."
      >
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          {CLOSING_STAGES.map((st, idx) => (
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
      </SubPageHeader>

      {mandatoryPending > 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/[0.08] px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0" />
          {mandatoryPending} mandatory consent pending — closing &amp; ownership transfer remain blocked until received.
        </div>
      )}

      {/* Consent Register */}
      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="flex items-center gap-2 border-b border-border/60 px-5 py-4">
          <ShieldCheck className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Transfer Approval &amp; Consent Register</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Consent Party</TableHead>
                <TableHead>Type &amp; Legal Basis</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead>Due Date</TableHead>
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

      {/* Agreements & Net Settlement */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
          <div className="flex items-center gap-2">
            <FileSignature className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">Transfer Documentation (TSAS)</h3>
          </div>
          {agreements.map(ag => (
            <div key={ag.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
              <div>
                <p className="font-semibold">{ag.title}</p>
                <p className="text-[10.5px] text-muted-foreground">{ag.governingLaw} · <span className="font-mono">{ag.docHash}</span> · {ag.signed}/{ag.required} signed</p>
              </div>
              {ag.status !== 'Effective' ? (
                <Button size="xs" className="gap-1 rounded-full" onClick={() => onSignAgreement(ag.id)}>
                  <KeyRound className="size-3" /> Sign
                </Button>
              ) : (
                <StatusBadge label="Effective" tone="success" />
              )}
            </div>
          ))}
        </Card>

        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
          <h3 className="text-sm font-semibold">Net Closing Settlement Calculator</h3>
          {settlements.map(s => {
            const net = s.agreedPrice + s.accruedAmount - s.deductions - s.withholding;
            return (
              <div key={s.id} className="space-y-2.5 rounded-xl border border-border/60 bg-background/65 p-4 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span>{s.id} · {s.drrId}</span>
                  <StatusBadge label={s.status} tone={s.status === 'Reconciled' ? 'success' : 'info'} />
                </div>
                <dl className="space-y-1 text-[11px]">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Agreed Purchase Price</dt><dd className="tabular-nums">{formatMoneyExact(s.agreedPrice, s.currency)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">+ Accrued Interest</dt><dd className="tabular-nums">{formatMoneyExact(s.accruedAmount, s.currency)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">− Deductions &amp; Fees</dt><dd className="tabular-nums">−{formatMoneyExact(s.deductions, s.currency)}</dd></div>
                  <div className="flex justify-between border-t border-border/60 pt-1.5 font-semibold text-primary"><dt>Net Settlement Payable</dt><dd className="tabular-nums">{formatMoneyExact(net, s.currency)}</dd></div>
                </dl>
                {s.status !== 'Reconciled' && (
                  <Button size="xs" className="h-8 w-full rounded-full" disabled={mandatoryPending > 0} onClick={() => onAdvanceSettlement(s.id)}>
                    {mandatoryPending > 0 ? 'Blocked by Mandatory Consents' : s.status === 'Awaiting Consents' ? 'Ready — Authorize Settlement' : 'Reconcile Bank DvP'}
                  </Button>
                )}
              </div>
            );
          })}
        </Card>
      </div>

      {/* Ownership & Rights Update (LRMS + Token Sync) */}
      <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Ownership, LRMS &amp; Token Reconciliation</h3>
        </div>
        {ownership.map(o => (
          <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/65 p-4 text-xs">
            <div className="space-y-1">
              <p className="font-mono font-semibold text-primary">{o.id} · {o.positionId} ({o.tokenSymbol ?? 'Off-chain'})</p>
              <p className="font-medium">{o.previousHolder} → {o.newHolder} ({o.mechanism})</p>
              <p className="text-[11px] text-muted-foreground">
                Previous: <strong>{formatMoneyExact(o.previousInterest, o.currency)}</strong> = Transferred: <strong>{formatMoneyExact(o.transferredInterest, o.currency)}</strong> + Residual: <strong>{formatMoneyExact(o.remainingSellerInterest, o.currency)}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={`LRMS: ${o.lrmsStatus}`} tone={o.lrmsStatus === 'Reconciled' ? 'success' : 'warning'} />
              <StatusBadge label={o.tokenSyncStatus} tone={o.tokenSyncStatus === 'Synced On-Chain' ? 'success' : 'info'} />
              {o.lrmsStatus !== 'Reconciled' && (
                <Button size="xs" className="rounded-full" onClick={() => onReconcileOwnership(o.id)}>
                  Record Legal Transfer
                </Button>
              )}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ── 7. SECONDARY PORTFOLIO & MARKET INTELLIGENCE ─────────────────────────── */
export function SecondaryPortfolioView({
  portfolio,
  onNavigate,
}: {
  portfolio: SecondaryPortfolioItem[];
  onNavigate: (path: string) => void;
}) {
  const totalAcqUsd = portfolio.reduce((s, p) => s + toUsdEq(p.acquiredPrincipal, p.currency), 0);
  const totalCostUsd = portfolio.reduce((s, p) => s + toUsdEq(p.purchasePrice, p.currency), 0);

  return (
    <div className="space-y-6">
      <SubPageHeader
        icon={TrendingUp}
        eyebrow="Acquisitions & Liquidity Analytics"
        title="Secondary Portfolio & Market Intelligence"
        description="Track acquired and transferred secondary positions, realized vs. expected yields, and price-to-par benchmarks."
        actions={
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 px-4 text-xs font-semibold" onClick={() => onNavigate('/trade')}>
            Live Order Book <ArrowRight className="size-3.5 text-primary" />
          </Button>
        }
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Acquired Principal (USD Eq.)', value: formatMoney(totalAcqUsd, 'USD') },
            { label: 'Acquisition Cost (USD Eq.)', value: formatMoney(totalCostUsd, 'USD') },
            { label: 'Avg Implied Discount', value: '3.9% vs. Par' },
            { label: 'Recorded Positions', value: String(portfolio.length) },
          ].map(m => (
            <div key={m.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="text-[10.5px] font-medium text-muted-foreground">{m.label}</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums">{m.value}</p>
            </div>
          ))}
        </div>
      </SubPageHeader>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 lg:col-span-7 dark:border-white/[0.11]">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold">Acquisitions &amp; Completed Transfers</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Position / DRR</TableHead>
                  <TableHead className="text-right">Principal</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead className="text-right">Realized / Exp.</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portfolio.map(p => (
                  <TableRow key={p.id} className="cursor-pointer hover:bg-muted/35" onClick={() => onNavigate(`/marketplace/secondary/positions/${p.drrId}`)}>
                    <TableCell>
                      <p className="font-mono text-[11px] font-semibold">{p.positionId}</p>
                      <p className="font-mono text-[10px] text-primary">{p.drrId}</p>
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(p.acquiredPrincipal, p.currency)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(p.purchasePrice, p.currency)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{p.realizedReturnPct}% / {p.expectedYieldPct}%</TableCell>
                    <TableCell><StatusBadge label={p.status} tone={p.status === 'Performing' ? 'success' : 'neutral'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Avg Secondary Price (% Par)</h3>
            <StatusBadge label="Live Series" tone="success" />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SECONDARY_MARKET_SERIES} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[95, 97.5]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => `${v ?? 0}% par`} />
                <Area type="monotone" dataKey="avgPricePct" name="Avg Price" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
