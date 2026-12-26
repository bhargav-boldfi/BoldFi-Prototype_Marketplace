import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Calculator,
  CheckCircle2,
  Download,
  FileSignature,
  Landmark,
  Layers,
  Lock,
  MessageSquare,
  Plus,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
import { RecourseClaimWizardDialog } from '../wizards';
import {
  OTC_ACQUIRED_ASSETS,
  OTC_ANALYTICS_SERIES,
  OTC_EXPOSURE_LIMITS,
  OTC_INSTITUTIONS,
  OTC_INTEGRATIONS,
  OTC_PORTFOLIO_PROGRAMMES,
  OTC_PRODUCTS,
  OTC_RECOVERY_HANDOFFS,
  OTC_SETTLEMENT_LEDGER,
  OTC_TRANSACTION_DISTINCTIONS,
  toUsdEq,
  type OtcAcquisition,
  type OtcApprovalPack,
  type OtcCollectionRecord,
  type OtcContractRecord,
  type OtcCurrency,
  type OtcDiligenceItem,
  type OtcExceptionItem,
  type OtcFeeReserveRow,
  type OtcFundingInstruction,
  type OtcMandate,
  type OtcNegotiationRoom,
  type OtcQuote,
  type OtcRecourseClaim,
  type OtcRfqRecord,
  type OtcStructure,
  type OtcStructuringProposal,
  type OtcSurveillanceAlert,
} from './otc-data';

export function OtcSubPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="glass-panel flex flex-wrap items-start justify-between gap-4 rounded-[24px] border border-white/85 px-6 py-5 dark:border-white/[0.11]">
      <div className="max-w-2xl">
        <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em]">{title}</h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  toast.success(`Exported ${filename}`);
}

/* ── 1. PRODUCTS & ACQUISITION MANDATES ───────────────────────────────────── */
export function OtcProductsMandatesView({
  mode,
  mandates,
  onCreateMandate,
  onSwitchMode,
}: {
  mode: 'products' | 'mandates';
  mandates: OtcMandate[];
  onCreateMandate: (m: OtcMandate) => void;
  onSwitchMode: (path: string) => void;
}) {
  const [newOpen, setNewOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mLimit, setMLimit] = useState('15000000');
  const [mYield, setMYield] = useState('8.0% – 9.2%');
  const [mCorridor, setMCorridor] = useState('Western Europe');

  const handleAddMandate = () => {
    if (!mName.trim()) {
      toast.error('Please enter a mandate name.');
      return;
    }
    const limit = Math.max(1_000_000, Number(mLimit.replace(/[^0-9.]/g, '')) || 10_000_000);
    onCreateMandate({
      id: `MND-OTC-${10 + mandates.length}`,
      name: mName.trim(),
      structures: ['Non-Recourse Factoring', 'Export Factoring'],
      corridors: [mCorridor.trim() || 'Global'],
      currencies: ['USD', 'EUR'],
      minTicketUsd: 500_000,
      maxTicketUsd: Math.min(limit * 0.25, 5_000_000),
      maxSingleObligorPct: 15,
      minRiskGrade: 'BBB+',
      minAdvanceFloor: '≤ 90%',
      targetYield: mYield.trim() || '8.0%+',
      insuranceRequired: true,
      remainingCapacityUsd: limit,
      totalLimitUsd: limit,
      status: 'Active',
    });
    setNewOpen(false);
    setMName('');
    toast.success('Acquisition mandate created and active for deal matching.');
  };

  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Factoring & Acquisition Strategy"
        title={mode === 'products' ? 'Factoring Products & Legal Distinctions' : 'Acquisition Mandates & Investment Criteria'}
        description="Configure eligible factoring structures, recourse policy, disclosure rules, and institutional capacity envelopes."
        actions={
          <>
            <div className="flex rounded-full border border-border/60 bg-white/75 p-1 text-xs">
              <button
                type="button"
                onClick={() => onSwitchMode('/otc/products')}
                className={cn('rounded-full px-3 py-1 font-semibold', mode === 'products' ? 'bg-primary text-white' : 'text-muted-foreground')}
              >
                Products
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('/otc/mandates')}
                className={cn('rounded-full px-3 py-1 font-semibold', mode === 'mandates' ? 'bg-primary text-white' : 'text-muted-foreground')}
              >
                Mandates ({mandates.length})
              </button>
            </div>
            <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setNewOpen(true)}>
              <Plus className="size-3.5" /> New Mandate
            </Button>
          </>
        }
      />

      {mode === 'products' ? (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {OTC_PRODUCTS.map(p => (
              <Card key={p.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge label={p.recourse} tone={p.recourse === 'Non-Recourse' ? 'success' : p.recourse === 'Participation' ? 'info' : 'warning'} />
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold">{p.disclosure}</span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{p.name}</h3>
                  <p className="mt-0.5 text-[11px] font-medium text-primary">{p.distinction}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{p.eligibilitySummary}</p>
                </div>
                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border/50 pt-3 text-[11px]">
                  <div>
                    <span className="text-muted-foreground">Typical Advance</span>
                    <p className="font-semibold tabular-nums">{p.typicalAdvance}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Active Desk Vol.</span>
                    <p className="font-semibold tabular-nums">{formatMoney(p.activeVolumeUsd, 'USD')}</p>
                  </div>
                  <div className="col-span-2 text-muted-foreground">
                    Legal Basis: <strong className="text-foreground">{p.legalBasis}</strong>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h2 className="text-base font-semibold">Five Core Transaction Structure Distinctions</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">These structures carry distinct legal title, obligor notice, and enforcement consequences.</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {OTC_TRANSACTION_DISTINCTIONS.map(d => (
                <div key={d.type} className="rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-1">
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', d.transfersTitle ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/12 text-amber-700 dark:text-amber-300')}>
                      {d.transfersTitle ? 'Transfers Title' : 'No Title Transfer'}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-foreground">{d.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{d.summary}</p>
                  <p className="mt-2 text-[10.5px] font-medium text-primary">{d.legalNote}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {mandates.map(m => {
            const pct = Math.min(100, Math.round(((m.totalLimitUsd - m.remainingCapacityUsd) / Math.max(1, m.totalLimitUsd)) * 100));
            return (
              <Card key={m.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] text-primary">{m.id}</span>
                  <StatusBadge label={m.status} tone={m.status === 'Active' ? 'success' : 'warning'} />
                </div>
                <h3 className="text-base font-semibold">{m.name}</h3>
                <div className="flex flex-wrap gap-1">
                  {m.structures.map(s => (
                    <span key={s} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{s}</span>
                  ))}
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">Corridors</span><span className="font-medium text-right">{m.corridors.join(', ')}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Ticket Size</span><span className="font-medium tabular-nums">{formatMoney(m.minTicketUsd, 'USD')} – {formatMoney(m.maxTicketUsd, 'USD')}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Target Yield</span><span className="font-semibold text-primary">{m.targetYield}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Min Grade / Ins.</span><span className="font-medium">{m.minRiskGrade} · {m.insuranceRequired ? 'Required' : 'Optional'}</span></div>
                </div>
                <div className="mt-auto space-y-1 border-t border-border/50 pt-3">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Capacity Utilised ({pct}%)</span>
                    <span className="font-semibold tabular-nums">{formatMoney(m.remainingCapacityUsd, 'USD')} left</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className={cn('h-full rounded-full', pct > 80 ? 'bg-amber-500' : 'bg-primary')} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={newOpen} onOpenChange={v => !v && setNewOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Create Acquisition Mandate</DialogTitle>
            <DialogDescription className="text-xs">Define eligibility rules for automatic factoring &amp; OTC opportunity matching.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Mandate Name</Label><Input value={mName} onChange={e => setMName(e.target.value)} placeholder="e.g. DACH Mid-Market Export Line" className="h-9 text-xs" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Total Limit (USD)</Label><Input value={mLimit} onChange={e => setMLimit(e.target.value)} className="h-9 font-mono text-xs" /></div>
              <div className="space-y-1"><Label>Target Yield</Label><Input value={mYield} onChange={e => setMYield(e.target.value)} className="h-9 text-xs" /></div>
            </div>
            <div className="space-y-1"><Label>Target Corridor</Label><Input value={mCorridor} onChange={e => setMCorridor(e.target.value)} className="h-9 text-xs" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddMandate}>Save Mandate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 2. DILIGENCE & INTERACTIVE PRICING CALCULATOR ────────────────────────── */
export function OtcDiligencePricingView({
  mode,
  diligenceItems,
  onToggleDiligence,
  onSwitchMode,
  onOpenDrr,
}: {
  mode: 'due-diligence' | 'pricing';
  diligenceItems: OtcDiligenceItem[];
  onToggleDiligence: (id: string) => void;
  onSwitchMode: (path: string) => void;
  onOpenDrr: (drrId: string) => void;
}) {
  // Default pre-loaded with spec's €100K / 90% advance / €2K discount / €500 fee / €87.5K net / €10K reserve model
  const [currency, setCurrency] = useState<OtcCurrency>('EUR');
  const [faceValue, setFaceValue] = useState(100_000);
  const [advancePct, setAdvancePct] = useState(90);
  const [discountAmount, setDiscountAmount] = useState(2_000);
  const [otherFees, setOtherFees] = useState(500);
  const [tenorDays, setTenorDays] = useState(90);

  const model = useMemo(() => {
    const grossAdvance = (faceValue * advancePct) / 100;
    const reserveHoldback = faceValue - grossAdvance;
    const netDisbursement = Math.max(0, grossAdvance - discountAmount - otherFees);
    const totalCost = discountAmount + otherFees;
    const impliedDiscountPa = faceValue > 0 ? (discountAmount / faceValue) * (360 / Math.max(1, tenorDays)) * 100 : 0;
    const effectiveApr = netDisbursement > 0 ? (totalCost / netDisbursement) * (360 / Math.max(1, tenorDays)) * 100 : 0;
    return { grossAdvance, reserveHoldback, netDisbursement, totalCost, impliedDiscountPa, effectiveApr };
  }, [faceValue, advancePct, discountAmount, otherFees, tenorDays]);

  const scenarios = useMemo(() => [
    { name: 'Base (Non-Recourse Insured)', adv: advancePct, disc: discountAmount, fees: otherFees },
    { name: 'Tight Spread (IG Obligor)', adv: Math.min(95, advancePct + 2), disc: Math.round(discountAmount * 0.8), fees: Math.round(otherFees * 0.8) },
    { name: 'Stress / Higher Reserve', adv: Math.max(70, advancePct - 8), disc: Math.round(discountAmount * 1.35), fees: otherFees + 250 },
    { name: 'Recourse Seller Line', adv: Math.max(75, advancePct - 5), disc: Math.round(discountAmount * 0.9), fees: Math.round(otherFees * 0.9) },
  ], [advancePct, discountAmount, otherFees]);

  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Underwriting & Valuation"
        title={mode === 'due-diligence' ? 'Due Diligence — EaaS vs. LRMS' : 'Factoring & OTC Pricing Calculator'}
        description="Separate commercial evidence verification from legal rights perfection, and model exact net disbursement vs. reserve holdbacks."
        actions={
          <div className="flex rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            <button type="button" onClick={() => onSwitchMode('/otc/due-diligence')} className={cn('rounded-full px-3 py-1 font-semibold', mode === 'due-diligence' ? 'bg-primary text-white' : 'text-muted-foreground')}>
              Diligence ({diligenceItems.length})
            </button>
            <button type="button" onClick={() => onSwitchMode('/otc/pricing')} className={cn('rounded-full px-3 py-1 font-semibold', mode === 'pricing' ? 'bg-primary text-white' : 'text-muted-foreground')}>
              Pricing Calculator
            </button>
          </div>
        }
      />

      {mode === 'due-diligence' ? (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Deal / DRR</TableHead>
                  <TableHead>Verification Layer</TableHead>
                  <TableHead>Requirement</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {diligenceItems.map(item => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <button type="button" onClick={() => onOpenDrr(item.drrId)} className="font-mono text-[11px] font-semibold text-primary hover:underline">
                        {item.drrId}
                      </button>
                      <p className="text-xs font-medium">{item.dealTitle}</p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={item.layer} tone={item.layer === 'EaaS Evidence' ? 'info' : item.layer === 'LRMS Legal' ? 'neutral' : 'warning'} />
                    </TableCell>
                    <TableCell className="max-w-xs text-xs">{item.requirement}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{item.owner}</TableCell>
                    <TableCell><StatusBadge label={item.severity} tone={item.severity === 'Critical' ? 'danger' : 'info'} /></TableCell>
                    <TableCell><StatusBadge label={item.status} tone={item.status === 'Verified' ? 'success' : item.status === 'Open' ? 'danger' : 'warning'} /></TableCell>
                    <TableCell className="text-right">
                      <Button size="xs" variant="outline" className="rounded-full" onClick={() => onToggleDiligence(item.id)}>
                        {item.status === 'Verified' ? 'Reopen' : 'Mark Verified'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 lg:col-span-7 dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator className="size-4 text-primary" />
                  <h2 className="text-base font-semibold">Live Factoring Cash-Flow Model</h2>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setCurrency('EUR');
                    setFaceValue(100_000);
                    setAdvancePct(90);
                    setDiscountAmount(2_000);
                    setOtherFees(500);
                    setTenorDays(90);
                    toast.info('Reset to €100K standard factoring benchmark.');
                  }}
                >
                  Reset Benchmark (€100K)
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs">Currency</Label>
                  <Select value={currency} onValueChange={v => setCurrency(v as OtcCurrency)}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Invoice Face Value</Label>
                  <Input type="number" value={faceValue} onChange={e => setFaceValue(Math.max(0, Number(e.target.value) || 0))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Tenor (Days)</Label>
                  <Input type="number" value={tenorDays} onChange={e => setTenorDays(Math.max(1, Number(e.target.value) || 1))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Advance Rate ({advancePct}%)</Label>
                  <Input type="number" value={advancePct} onChange={e => setAdvancePct(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Discount Charge</Label>
                  <Input type="number" value={discountAmount} onChange={e => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Other Fees (Admin / Legal)</Label>
                  <Input type="number" value={otherFees} onChange={e => setOtherFees(Math.max(0, Number(e.target.value) || 0))} className="h-9 text-xs tabular-nums" />
                </div>
              </div>
            </Card>

            <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Settlement Waterfall</p>
              <div className="space-y-2 rounded-xl border border-border/60 bg-background/65 p-4 text-xs">
                <div className="flex justify-between"><span>Gross Face Value</span><span className="font-semibold tabular-nums">{formatMoneyExact(faceValue, currency)}</span></div>
                <div className="flex justify-between"><span>Advance ({advancePct}%)</span><span className="font-semibold tabular-nums">{formatMoneyExact(model.grossAdvance, currency)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>Discount Deduction</span><span className="tabular-nums">−{formatMoneyExact(discountAmount, currency)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>Other Fees Deduction</span><span className="tabular-nums">−{formatMoneyExact(otherFees, currency)}</span></div>
                <div className="flex justify-between border-t border-border/60 pt-2 text-sm font-semibold">
                  <span>Initial Net Disbursement</span>
                  <span className="text-primary tabular-nums">{formatMoneyExact(model.netDisbursement, currency)}</span>
                </div>
                <div className="flex justify-between pt-1 text-[11px] text-muted-foreground">
                  <span>Reserve Holdback ({100 - advancePct}%)</span>
                  <span className="font-semibold text-foreground tabular-nums">{formatMoneyExact(model.reserveHoldback, currency)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                  <p className="text-[10px] text-muted-foreground">Implied Discount Rate</p>
                  <p className="mt-0.5 font-semibold text-primary tabular-nums">{model.impliedDiscountPa.toFixed(2)}% p.a.</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                  <p className="text-[10px] text-muted-foreground">Effective Yield (Net Cash)</p>
                  <p className="mt-0.5 font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">{model.effectiveApr.toFixed(2)}% p.a.</p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Scenario Sensitivity Matrix</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scenario</TableHead>
                  <TableHead className="text-right">Advance %</TableHead>
                  <TableHead className="text-right">Discount</TableHead>
                  <TableHead className="text-right">Other Fees</TableHead>
                  <TableHead className="text-right">Net Disbursed</TableHead>
                  <TableHead className="text-right">Reserve Holdback</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.map(sc => {
                  const gross = (faceValue * sc.adv) / 100;
                  const net = Math.max(0, gross - sc.disc - sc.fees);
                  return (
                    <TableRow key={sc.name}>
                      <TableCell className="text-xs font-semibold">{sc.name}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{sc.adv}%</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(sc.disc, currency)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(sc.fees, currency)}</TableCell>
                      <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoneyExact(net, currency)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(faceValue - gross, currency)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ── 3. RFQ, QUOTES, NEGOTIATIONS & STRUCTURING ───────────────────────────── */
export function OtcRfqNegotiationView({
  mode,
  currentUser,
  rfqs,
  quotes,
  negotiations,
  structuring,
  onCreateRfq,
  onSelectQuote,
  onSendDealMessage,
  onAddCounteroffer,
  onSwitchMode,
  onOpenDrr,
}: {
  mode: 'rfq' | 'negotiations' | 'structuring' | 'offers';
  currentUser: InstitutionalUser;
  rfqs: OtcRfqRecord[];
  quotes: OtcQuote[];
  negotiations: OtcNegotiationRoom[];
  structuring: OtcStructuringProposal[];
  onCreateRfq: (r: OtcRfqRecord) => void;
  onSelectQuote: (id: string) => void;
  onSendDealMessage: (roomId: string, scope: 'external' | 'internal', body: string) => void;
  onAddCounteroffer: (roomId: string, adv: number, disc: number, note: string) => void;
  onSwitchMode: (path: string) => void;
  onOpenDrr: (drrId: string) => void;
}) {
  const [rfqOpen, setRfqOpen] = useState(false);
  const [rTitle, setRTitle] = useState('');
  const [rStructure, setRStructure] = useState<OtcStructure>('Non-Recourse Factoring');
  const [rCurrency, setRCurrency] = useState<OtcCurrency>('EUR');
  const [rNotional, setRNotional] = useState('2000000');
  const [rTarget, setRTarget] = useState('7.90% p.a.');

  const [selectedRoomId, setSelectedRoomId] = useState(negotiations[0]?.id ?? '');
  const [msgScope, setMsgScope] = useState<'external' | 'internal'>('external');
  const [msgDraft, setMsgDraft] = useState('');
  const [counterOpen, setCounterOpen] = useState(false);
  const [cAdv, setCAdv] = useState('90');
  const [cDisc, setCDisc] = useState('7.75');
  const [cNote, setCNote] = useState('');

  const activeRoom = negotiations.find(n => n.id === selectedRoomId) ?? negotiations[0];

  const handleSubmitNewRfq = () => {
    const amount = Math.max(0, Number(rNotional.replace(/[^0-9.]/g, '')) || 0);
    if (amount < 100_000) {
      toast.error('Minimum OTC RFQ size is 100,000.');
      return;
    }
    onCreateRfq({
      id: `RFQ-${5200 + Math.floor(Math.random() * 600)}`,
      drrId: 'DRR-88412',
      title: rTitle.trim() || 'Custom Institutional Receivable Block',
      structure: rStructure,
      distinction: 'Outright Purchase & Assignment',
      currency: rCurrency,
      notional: amount,
      targetAdvancePct: 90,
      targetDiscount: rTarget.trim() || 'Indicative',
      counterpartyPool: 'BoldFi Liquidity Desk Pool',
      quoteCount: 0,
      bestQuoteType: 'None',
      expiry: '30 Dec · 17:00 UTC',
      status: 'Awaiting Quotes',
      notes: 'Submitted from Factoring & OTC RFQ Desk.',
    });
    setRfqOpen(false);
    setRTitle('');
    toast.success('New bilateral OTC RFQ submitted.');
  };

  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Bilateral Execution"
        title="RFQ, Quotes & Deal Negotiations"
        description="Compare indicative vs. firm dealer quotes, maintain versioned counteroffers, and separate external messages from internal desk notes."
        actions={
          <>
            <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
              {[
                { id: 'rfq', label: `RFQs (${rfqs.length})`, path: '/otc/rfq' },
                { id: 'offers', label: `Quotes (${quotes.length})`, path: '/otc/offers' },
                { id: 'negotiations', label: 'Deal Room', path: '/otc/negotiations' },
                { id: 'structuring', label: 'Structuring', path: '/otc/structuring' },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSwitchMode(t.path)}
                  className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setRfqOpen(true)}>
              <Plus className="size-3.5" /> New RFQ
            </Button>
          </>
        }
      />

      {mode === 'rfq' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>RFQ / DRR</TableHead>
                <TableHead>Structure</TableHead>
                <TableHead className="text-right">Notional</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Best Quote</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rfqs.map(r => (
                <TableRow key={r.id}>
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold">{r.id}</p>
                    <button type="button" onClick={() => onOpenDrr(r.drrId)} className="text-xs font-semibold text-primary hover:underline">{r.title}</button>
                  </TableCell>
                  <TableCell className="text-xs">{r.structure}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(r.notional, r.currency)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{r.targetDiscount} · {r.targetAdvancePct}%</TableCell>
                  <TableCell className="text-xs">
                    {r.bestQuoteType !== 'None' ? (
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-primary">{r.bestPriceLabel}</span>
                        <StatusBadge label={r.bestQuoteType} tone={r.bestQuoteType === 'Firm' ? 'success' : 'warning'} />
                      </div>
                    ) : <span className="text-muted-foreground">Pending</span>}
                  </TableCell>
                  <TableCell><StatusBadge label={r.status} tone={r.status === 'Approved' ? 'success' : r.status === 'Quotes Ready' ? 'info' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="xs" variant="outline" className="rounded-full" onClick={() => onSwitchMode('/otc/offers')}>Compare Quotes</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'offers' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            <strong>Indicative vs. Firm Gating:</strong> Only <strong>Firm</strong> quotes can advance directly to credit committee approval and execution. Indicative quotes require dealer confirmation upon CP resolution.
          </div>
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quote / RFQ</TableHead>
                  <TableHead>Dealer</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Advance / Reserve</TableHead>
                  <TableHead className="text-right">Discount / Fees</TableHead>
                  <TableHead className="text-right">Net Proceeds</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotes.map(q => (
                  <TableRow key={q.id}>
                    <TableCell className="font-mono text-[11px] font-semibold">{q.id} <span className="block font-sans text-[10px] font-normal text-muted-foreground">{q.rfqId}</span></TableCell>
                    <TableCell className="text-xs font-semibold">{q.dealer}</TableCell>
                    <TableCell><StatusBadge label={q.quoteType} tone={q.quoteType === 'Firm' ? 'success' : 'warning'} /></TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{q.advanceRatePct}% / {q.reservePct}%</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{q.discountRatePct.toFixed(2)}% · {formatMoney(q.feesAmount, q.currency)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoneyExact(q.netProceeds, q.currency)}</TableCell>
                    <TableCell><StatusBadge label={q.status} tone={q.status === 'Selected' ? 'success' : 'info'} /></TableCell>
                    <TableCell className="text-right">
                      {q.status === 'Selected' ? (
                        <Button size="xs" variant="outline" className="rounded-full" onClick={() => onSwitchMode('/otc/approvals')}>To IC Pack</Button>
                      ) : q.quoteType === 'Firm' ? (
                        <Button size="xs" className="rounded-full" onClick={() => onSelectQuote(q.id)}>Select Firm</Button>
                      ) : (
                        <Button size="xs" variant="outline" className="rounded-full" onClick={() => toast.info(`Requested firm conversion on ${q.id}.`)}>Request Firm</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {mode === 'negotiations' && activeRoom && (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="glass-card space-y-2 rounded-2xl border border-white/85 p-4 lg:col-span-4 dark:border-white/[0.11]">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Active Rooms</p>
            {negotiations.map(n => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedRoomId(n.id)}
                className={cn(
                  'w-full rounded-xl border p-3 text-left text-xs transition-colors',
                  activeRoom.id === n.id ? 'border-primary bg-primary/8' : 'border-border/60 bg-background/60 hover:border-primary/40',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-primary">{n.drrId}</span>
                  <StatusBadge label={`v${n.currentVersion}`} tone="info" />
                </div>
                <p className="mt-1 font-semibold">{n.title}</p>
                <p className="text-[10.5px] text-muted-foreground">{n.counterparty}</p>
              </button>
            ))}
          </Card>

          <div className="space-y-4 lg:col-span-8">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">{activeRoom.title}</h3>
                  <p className="text-xs text-muted-foreground">{activeRoom.counterparty} · {activeRoom.structure}</p>
                </div>
                <Button size="xs" className="rounded-full" onClick={() => setCounterOpen(true)}>Submit Counteroffer</Button>
              </div>
              <div className="mt-4 space-y-2">
                {activeRoom.versions.map(v => (
                  <div key={v.version} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-mono font-semibold text-primary">v{v.version}</span> · <strong>{v.author}</strong> <span className="text-muted-foreground">({v.timestamp})</span>
                      <p className="text-[11px] text-muted-foreground">{v.note}</p>
                    </div>
                    <div className="text-right font-semibold tabular-nums">
                      {v.advanceRatePct}% adv · {v.discountRatePct}% p.a.
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold"><MessageSquare className="size-4 text-primary" /> Messages</span>
                <div className="flex rounded-full border border-border/60 bg-white/70 p-0.5 text-xs">
                  <button type="button" onClick={() => setMsgScope('external')} className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'external' ? 'bg-primary text-white' : 'text-muted-foreground')}>External</button>
                  <button type="button" onClick={() => setMsgScope('internal')} className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'internal' ? 'bg-amber-600 text-white' : 'text-muted-foreground')}>Internal Only</button>
                </div>
              </div>
              <div className="space-y-2">
                {activeRoom.messages.filter(m => m.scope === msgScope).map(m => (
                  <div key={m.id} className={cn('rounded-xl border p-3 text-xs', m.scope === 'internal' ? 'border-amber-500/30 bg-amber-500/8' : 'border-border/60 bg-background/65')}>
                    <div className="flex justify-between"><span className="font-semibold">{m.sender}</span><span className="text-[10.5px] text-muted-foreground">{m.timestamp}</span></div>
                    <p className="mt-1">{m.body}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input value={msgDraft} onChange={e => setMsgDraft(e.target.value)} placeholder={msgScope === 'internal' ? 'Private note for Horizon desk…' : `Reply to ${activeRoom.counterparty}…`} className="h-9 text-xs" />
                <Button size="sm" className="h-9 gap-1 rounded-xl text-xs" onClick={() => { if (!msgDraft.trim()) return; onSendDealMessage(activeRoom.id, msgScope, msgDraft.trim()); setMsgDraft(''); }}>
                  <Send className="size-3.5" /> Send
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {mode === 'structuring' && (
        <div className="grid gap-4 md:grid-cols-2">
          {structuring.map(s => (
            <Card key={s.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-primary">{s.id} · {s.drrId}</span>
                <StatusBadge label={s.status} tone={s.status === 'Approved' ? 'success' : 'warning'} />
              </div>
              <h3 className="text-base font-semibold">{s.title}</h3>
              <p className="text-xs font-medium text-primary">{s.proposedStructure}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-border/60 bg-background/65 p-2.5"><span className="text-muted-foreground">Senior / Holdback</span><p className="font-semibold tabular-nums">{s.seniorAdvancePct}% / {s.sellerHoldbackPct}%</p></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-2.5"><span className="text-muted-foreground">Expected Yield</span><p className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">{s.expectedYield}</p></div>
              </div>
              <p className="text-[11px] text-muted-foreground"><strong>Insurance:</strong> {s.insuranceWrap}</p>
              <p className="text-[11px] text-muted-foreground"><strong>Carve-Outs:</strong> {s.recourseCarveOuts}</p>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={rfqOpen} onOpenChange={v => !v && setRfqOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Submit Bilateral OTC RFQ</DialogTitle>
            <DialogDescription className="text-xs">Submitted on behalf of {currentUser.institution}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Instrument / Pool</Label><Input value={rTitle} onChange={e => setRTitle(e.target.value)} placeholder="e.g. DACH Industrial Strip" className="h-9 text-xs" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Structure</Label>
                <Select value={rStructure} onValueChange={v => setRStructure(v as OtcStructure)}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['Non-Recourse Factoring', 'Recourse Factoring', 'Export Factoring', 'Bilateral Token Block'] as const).map(st => <SelectItem key={st} value={st} className="text-xs">{st}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Currency</Label>
                <Select value={rCurrency} onValueChange={v => setRCurrency(v as OtcCurrency)}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Notional</Label><Input value={rNotional} onChange={e => setRNotional(e.target.value)} className="h-9 font-mono text-xs" /></div>
              <div className="space-y-1"><Label>Target Rate</Label><Input value={rTarget} onChange={e => setRTarget(e.target.value)} className="h-9 text-xs" /></div>
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setRfqOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSubmitNewRfq}>Submit RFQ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={counterOpen} onOpenChange={v => !v && setCounterOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Submit Versioned Counteroffer</DialogTitle>
            <DialogDescription className="text-xs">Appends a new immutable negotiation version to {activeRoom?.id}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Advance Rate (%)</Label><Input value={cAdv} onChange={e => setCAdv(e.target.value)} className="h-9 text-xs tabular-nums" /></div>
              <div className="space-y-1"><Label>Discount Rate (% p.a.)</Label><Input value={cDisc} onChange={e => setCDisc(e.target.value)} className="h-9 text-xs tabular-nums" /></div>
            </div>
            <div className="space-y-1"><Label>Rationale / Conditions</Label><Textarea rows={3} value={cNote} onChange={e => setCNote(e.target.value)} className="text-xs" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setCounterOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => { if (activeRoom) onAddCounteroffer(activeRoom.id, Number(cAdv) || 90, Number(cDisc) || 7.75, cNote.trim() || 'Counteroffer issued'); setCounterOpen(false); setCNote(''); }}>
              Post Counteroffer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 4. APPROVALS, ACQUISITIONS, PORTFOLIOS & CONTRACTS ───────────────────── */
export function OtcApprovalsAcquisitionView({
  mode,
  approvals,
  acquisitions,
  contracts,
  onDecideApproval,
  onSignContract,
  onSwitchMode,
  onOpenDrr,
}: {
  mode: 'approvals' | 'acquisitions' | 'portfolio-acquisitions' | 'contracts';
  approvals: OtcApprovalPack[];
  acquisitions: OtcAcquisition[];
  contracts: OtcContractRecord[];
  onDecideApproval: (id: string, decision: OtcApprovalPack['icDecision']) => void;
  onSignContract: (id: string) => void;
  onSwitchMode: (path: string) => void;
  onOpenDrr: (drrId: string) => void;
}) {
  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Committees & Legal Execution"
        title="Approvals, Acquisitions & Contracts"
        description="Enforce maker-checker committee sign-offs and track assignment perfection independently from cash funding confirmation."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'approvals', label: 'IC Approvals', path: '/otc/approvals' },
              { id: 'acquisitions', label: 'Assignments', path: '/otc/acquisitions' },
              { id: 'portfolio-acquisitions', label: 'Forward-Flow', path: '/otc/portfolio-acquisitions' },
              { id: 'contracts', label: 'Contracts', path: '/otc/contracts' },
            ].map(t => (
              <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {mode === 'approvals' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pack / DRR</TableHead>
                <TableHead className="text-right">Exposure</TableHead>
                <TableHead>Credit / Risk / Legal / AML</TableHead>
                <TableHead>IC Status</TableHead>
                <TableHead className="text-right">Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {approvals.map(a => (
                <TableRow key={a.id}>
                  <TableCell>
                    <button type="button" onClick={() => onOpenDrr(a.drrId)} className="font-mono text-[11px] font-semibold text-primary hover:underline">{a.id} · {a.drrId}</button>
                    <p className="text-xs font-semibold">{a.title}</p>
                    <p className="text-[10.5px] text-muted-foreground">Maker: {a.maker} · {a.conditions}</p>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(a.exposureAmount, a.currency)}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge label={`C: ${a.creditCheck}`} tone={a.creditCheck === 'Approved' ? 'success' : 'warning'} />
                      <StatusBadge label={`R: ${a.riskCheck}`} tone={a.riskCheck === 'Approved' ? 'success' : 'warning'} />
                      <StatusBadge label={`L: ${a.legalCheck}`} tone={a.legalCheck === 'Approved' ? 'success' : 'warning'} />
                      <StatusBadge label={`A: ${a.complianceCheck}`} tone={a.complianceCheck === 'Approved' ? 'success' : 'warning'} />
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge label={a.icDecision} tone={a.icDecision === 'Approved' ? 'success' : a.icDecision === 'Rejected' ? 'danger' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    {a.icDecision === 'Pending Decision' ? (
                      <div className="flex justify-end gap-1.5">
                        <Button size="xs" className="rounded-full" onClick={() => onDecideApproval(a.id, 'Approved')}>Approve</Button>
                        <Button size="xs" variant="outline" className="rounded-full" onClick={() => onDecideApproval(a.id, 'Returned')}>Return</Button>
                      </div>
                    ) : <span className="text-[11px] text-muted-foreground">Recorded</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'acquisitions' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
            <strong>Separate State Machines:</strong> <em>Funding Confirmed</em> and <em>Legal Title Updated</em> are tracked independently so cash settlement never falsely implies legal assignment perfection.
          </div>
          <div className="grid gap-4">
            {acquisitions.map(acq => (
              <Card key={acq.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <button type="button" onClick={() => onOpenDrr(acq.drrId)} className="font-mono text-[11px] font-semibold text-primary hover:underline">{acq.id} · {acq.drrId}</button>
                    <h3 className="text-base font-semibold">{acq.title}</h3>
                    <p className="text-xs text-muted-foreground">{acq.seller} → {acq.obligor} · {acq.distinction}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">{formatMoneyExact(acq.purchasePrice, acq.currency)}</p>
                    <p className="text-[10.5px] text-muted-foreground">Face {formatMoney(acq.faceValue, acq.currency)} · Close {acq.closingDate}</p>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-5">
                  {[
                    { label: 'Acquisition', value: acq.acquisitionStatus, ok: acq.acquisitionStatus === 'Completed' },
                    { label: 'Assignment', value: acq.assignmentStatus, ok: acq.assignmentStatus === 'Perfected' },
                    { label: 'Perfection', value: acq.perfectionStatus, ok: acq.perfectionStatus === 'Registered & Perfected' },
                    { label: 'Funding', value: acq.fundingStatus, ok: acq.fundingStatus === 'Funding Confirmed' },
                    { label: 'Legal Title', value: acq.legalOwnershipStatus, ok: acq.legalOwnershipStatus === 'Legal Title Updated' },
                  ].map(st => (
                    <div key={st.label} className={cn('rounded-xl border p-2.5 text-xs', st.ok ? 'border-emerald-500/30 bg-emerald-500/8' : 'border-border/60 bg-background/65')}>
                      <p className="text-[10px] text-muted-foreground">{st.label}</p>
                      <p className={cn('mt-0.5 font-semibold', st.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-foreground')}>{st.value}</p>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {mode === 'portfolio-acquisitions' && (
        <div className="grid gap-4 lg:grid-cols-3">
          {OTC_PORTFOLIO_PROGRAMMES.map(prg => {
            const util = Math.round((prg.drawnAmount / Math.max(1, prg.committedLimit)) * 100);
            return (
              <Card key={prg.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center justify-between">
                  <StatusBadge label={prg.programmeType} tone="info" />
                  <StatusBadge label={prg.status} tone={prg.status === 'Active' ? 'success' : 'warning'} />
                </div>
                <div>
                  <h3 className="text-base font-semibold">{prg.name}</h3>
                  <p className="text-xs text-muted-foreground">{prg.originator} · {prg.batchCount} batches</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/65 p-2.5"><span className="text-muted-foreground">Eligible</span><p className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">{prg.eligibleInvoices}</p></div>
                  <div className="rounded-xl border border-border/60 bg-background/65 p-2.5"><span className="text-muted-foreground">Rejected</span><p className="font-semibold text-amber-600 tabular-nums">{prg.rejectedInvoices}</p></div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">Drawn / Limit</span><span className="font-semibold tabular-nums">{formatMoney(prg.drawnAmount, prg.currency)} / {formatMoney(prg.committedLimit, prg.currency)}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${util}%` }} /></div>
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Max Obligor: {prg.currentMaxObligorPct}% / {prg.concentrationLimitPct}% cap</span>
                    <span>Next: {prg.nextReplenishment}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {mode === 'contracts' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document / DRR</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Counterparty</TableHead>
                <TableHead>Governing Law</TableHead>
                <TableHead>Signatures</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contracts.map(c => (
                <TableRow key={c.id}>
                  <TableCell>
                    <p className="font-mono text-[10.5px] text-primary">{c.id} · {c.drrId}</p>
                    <p className="text-xs font-semibold">{c.document}</p>
                  </TableCell>
                  <TableCell className="text-xs">{c.type}</TableCell>
                  <TableCell className="text-xs">{c.counterparty}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c.governingLaw}</TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">{c.signatoriesDone} / {c.signatoriesRequired}</TableCell>
                  <TableCell><StatusBadge label={c.status} tone={c.status === 'Effective' ? 'success' : c.status === 'Draft' ? 'neutral' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    {c.status !== 'Effective' ? (
                      <Button size="xs" className="gap-1 rounded-full" onClick={() => onSignContract(c.id)}>
                        <FileSignature className="size-3" /> Sign TSAS
                      </Button>
                    ) : <span className="text-[11px] text-muted-foreground">{c.effectiveDate}</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 5. FUNDING, COLLECTIONS, SETTLEMENT, FEES & RECOURSE ─────────────────── */
export function OtcFinanceOpsView({
  mode,
  funding,
  collections,
  feesReserves,
  recourseClaims,
  onAdvanceFunding,
  onReleaseReserve,
  onSwitchMode,
  onNavigate,
}: {
  mode: 'funding' | 'collections' | 'settlement' | 'fees' | 'recourse';
  funding: OtcFundingInstruction[];
  collections: OtcCollectionRecord[];
  feesReserves: OtcFeeReserveRow[];
  recourseClaims: OtcRecourseClaim[];
  onAdvanceFunding: (id: string) => void;
  onReleaseReserve: (id: string) => void;
  onSwitchMode: (path: string) => void;
  onNavigate: (path: string) => void;
}) {
  const [claimOpen, setClaimOpen] = useState(false);
  const [extraClaims, setExtraClaims] = useState<OtcRecourseClaim[]>([]);
  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Treasury & Post-Trade"
        title="Funding, Collections, Reserves & Recourse"
        description="Execute maker-checker wires, allocate collections across principal/discount/reserves, and assess recourse eligibility strictly against contractual clauses."
        actions={
          <>
            <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
              {[
                { id: 'funding', label: 'Funding', path: '/otc/funding' },
                { id: 'collections', label: 'Collections', path: '/otc/collections' },
                { id: 'settlement', label: 'Settlement', path: '/otc/settlement' },
                { id: 'fees', label: 'Fees & Reserves', path: '/otc/fees' },
                { id: 'recourse', label: 'Recourse Claims', path: '/otc/recourse' },
              ].map(t => (
                <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  {t.label}
                </button>
              ))}
            </div>
            <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full text-xs" onClick={() => onNavigate('/wallet')}>
              <Wallet className="size-3.5 text-primary" /> Escrow Wallets
            </Button>
            {mode === 'recourse' && (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setClaimOpen(true)}>
                <Plus className="size-3.5" /> File Claim
              </Button>
            )}
          </>
        }
      />

      {mode === 'funding' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Instruction / DRR</TableHead>
                <TableHead>Beneficiary / Rail</TableHead>
                <TableHead className="text-right">Gross Advance</TableHead>
                <TableHead className="text-right">Deductions</TableHead>
                <TableHead className="text-right">Net Wire</TableHead>
                <TableHead>CP Gate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {funding.map(f => (
                <TableRow key={f.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{f.id}<span className="block text-[10px] font-normal text-primary">{f.drrId}</span></TableCell>
                  <TableCell><p className="text-xs font-semibold">{f.beneficiary}</p><p className="text-[10.5px] text-muted-foreground">{f.rail} · {f.valueDate}</p></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(f.grossAdvance, f.currency)}</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground tabular-nums">−{formatMoneyExact(f.deductedDiscount + f.deductedFees, f.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoneyExact(f.netWireAmount, f.currency)}</TableCell>
                  <TableCell><StatusBadge label={f.cpCleared ? 'CP Cleared' : 'CP Pending'} tone={f.cpCleared ? 'success' : 'warning'} /></TableCell>
                  <TableCell><StatusBadge label={f.status} tone={f.status === 'Funding Confirmed' ? 'success' : f.status === 'Awaiting CP' ? 'danger' : 'info'} /></TableCell>
                  <TableCell className="text-right">
                    {f.status !== 'Funding Confirmed' ? (
                      <Button size="xs" className="rounded-full" disabled={!f.cpCleared && f.status === 'Awaiting CP'} onClick={() => onAdvanceFunding(f.id)}>
                        {f.status === 'Awaiting Authorization' ? 'Authorize' : f.status === 'Authorized' ? 'Submit Bank' : 'Confirm'}
                      </Button>
                    ) : <span className="text-[11px] text-emerald-700 font-semibold">Settled</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'collections' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Collection / DRR</TableHead>
                <TableHead>Obligor</TableHead>
                <TableHead className="text-right">Expected</TableHead>
                <TableHead className="text-right">Received</TableHead>
                <TableHead className="text-right">Principal / Discount / Res.</TableHead>
                <TableHead>Variance</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {collections.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{c.id}<span className="block text-[10px] font-normal text-primary">{c.drrId}</span></TableCell>
                  <TableCell className="text-xs font-semibold">{c.obligor}<span className="block text-[10px] font-normal text-muted-foreground">{c.paymentRef} · {c.valueDate}</span></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(c.expectedAmount, c.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(c.receivedAmount, c.currency)}</TableCell>
                  <TableCell className="text-right text-[11px] tabular-nums">{formatMoney(c.principalAllocated, c.currency)} / {formatMoney(c.discountEarned, c.currency)} / {formatMoney(c.reserveCredited, c.currency)}</TableCell>
                  <TableCell><StatusBadge label={c.varianceType} tone={c.varianceType === 'None' ? 'success' : 'warning'} /></TableCell>
                  <TableCell><StatusBadge label={c.status} tone={c.status === 'Reconciled' ? 'success' : c.status === 'Disputed' ? 'danger' : 'info'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'settlement' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ref / DRR</TableHead>
                <TableHead>Counterparty</TableHead>
                <TableHead>Leg</TableHead>
                <TableHead className="text-right">Expected</TableHead>
                <TableHead className="text-right">Settled</TableHead>
                <TableHead className="text-right">Variance</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {OTC_SETTLEMENT_LEDGER.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{s.id}<span className="block text-[10px] font-normal text-primary">{s.drrId}</span></TableCell>
                  <TableCell className="text-xs font-semibold">{s.counterparty}</TableCell>
                  <TableCell className="text-xs">{s.leg} · <span className="text-muted-foreground">{s.rail}</span></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(s.expected, s.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(s.settled, s.currency)}</TableCell>
                  <TableCell className={cn('text-right text-xs font-semibold tabular-nums', s.variance < 0 && 'text-amber-600')}>{formatMoneyExact(s.variance, s.currency)}</TableCell>
                  <TableCell><StatusBadge label={s.status} tone={s.status === 'Matched' ? 'success' : s.status === 'Exception' ? 'danger' : 'info'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'fees' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Position / DRR</TableHead>
                <TableHead className="text-right">Discount Accrued</TableHead>
                <TableHead className="text-right">Fees</TableHead>
                <TableHead className="text-right">Reserve Held</TableHead>
                <TableHead className="text-right">Releasable</TableHead>
                <TableHead>Release Condition</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feesReserves.map(r => (
                <TableRow key={r.id}>
                  <TableCell><p className="font-mono text-[10.5px] text-primary">{r.drrId}</p><p className="text-xs font-semibold">{r.title}</p></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(r.discountAccrued, r.currency)}</TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(r.servicingFee + r.setupFee, r.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(r.reserveHeld, r.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">{formatMoneyExact(r.reserveReleasable, r.currency)}</TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">{r.releaseCondition}</TableCell>
                  <TableCell className="text-right">
                    {r.status === 'Eligible for Release' ? (
                      <Button size="xs" className="rounded-full" onClick={() => onReleaseReserve(r.id)}>Release Reserve</Button>
                    ) : <StatusBadge label={r.status} tone={r.status === 'Released' ? 'success' : 'neutral'} />}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'recourse' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            <strong>Strict Recourse Rule:</strong> Not every overdue receivable creates a seller repurchase claim. On non-recourse true-sale assets, pure obligor credit default is absorbed by the buyer/insurer. Only excluded risks (commercial dilution, disputes, fraud, invalidity) trigger recourse claims.
          </div>
          <div className="grid gap-4">
            {[...extraClaims, ...recourseClaims].map(rc => (
              <Card key={rc.id} className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-primary">{rc.id} · {rc.drrId}</span>
                      <StatusBadge label={rc.originalRecourse} tone={rc.originalRecourse === 'Non-Recourse' ? 'success' : 'warning'} />
                      <StatusBadge label={rc.eligibleForRecourse ? 'Eligible Trigger' : 'Not Eligible'} tone={rc.eligibleForRecourse ? 'warning' : 'neutral'} />
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold">{rc.triggerCategory} — {rc.seller}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{rc.rationale}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-semibold tabular-nums">{formatMoneyExact(rc.claimedAmount, rc.currency)}</p>
                    <StatusBadge label={rc.status} tone={rc.status === 'Approved Claim' ? 'success' : rc.status.startsWith('Denied') ? 'neutral' : 'warning'} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <RecourseClaimWizardDialog
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        onFileClaim={c => setExtraClaims(prev => [c, ...prev])}
      />
    </div>
  );
}

/* ── 6. ASSETS, PORTFOLIO, MATURITY & LIQUIDITY EXIT ──────────────────────── */
export function OtcPortfolioLiquidityView({
  mode,
  onSwitchMode,
  onNavigate,
  onOpenDrr,
}: {
  mode: 'assets' | 'portfolio' | 'maturity' | 'liquidity';
  onSwitchMode: (path: string) => void;
  onNavigate: (path: string) => void;
  onOpenDrr: (drrId: string) => void;
}) {
  const totalFaceUsd = OTC_ACQUIRED_ASSETS.reduce((s, a) => s + toUsdEq(a.faceValue, a.currency), 0);
  const totalCostUsd = OTC_ACQUIRED_ASSETS.reduce((s, a) => s + toUsdEq(a.costBasis, a.currency), 0);

  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Holdings & Exit Channels"
        title="Acquired Assets, Exposure Limits & Liquidity"
        description="Monitor perfected holdings, obligor/corridor concentration caps, upcoming maturities, and secondary/liquidation handoffs."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'assets', label: 'Assets', path: '/otc/assets' },
              { id: 'portfolio', label: 'Exposure & Limits', path: '/otc/portfolio' },
              { id: 'maturity', label: 'Maturity', path: '/otc/maturity' },
              { id: 'liquidity', label: 'Liquidity Exit', path: '/otc/liquidity' },
            ].map(t => (
              <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Gross Face Held (USD Eq.)', value: formatMoney(totalFaceUsd, 'USD') },
          { label: 'Cost Basis (USD Eq.)', value: formatMoney(totalCostUsd, 'USD') },
          { label: 'Active Positions', value: String(OTC_ACQUIRED_ASSETS.length) },
          { label: 'Past Due / Watchlist', value: '2' },
        ].map(k => (
          <Card key={k.label} className="glass-card rounded-2xl border border-white/85 px-4 py-3 dark:border-white/[0.11]">
            <p className="text-[10.5px] text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{k.value}</p>
          </Card>
        ))}
      </div>

      {mode === 'portfolio' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {OTC_EXPOSURE_LIMITS.map(l => {
            const pct = Math.min(100, Math.round((l.usedUsd / l.limitUsd) * 100));
            return (
              <Card key={l.dimension} className="glass-card space-y-2 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{l.category}</p>
                    <h3 className="text-sm font-semibold">{l.dimension}</h3>
                  </div>
                  <StatusBadge label={l.status} tone={l.status === 'Within Limit' ? 'success' : 'warning'} />
                </div>
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="font-semibold">{formatMoney(l.usedUsd, 'USD')} used</span>
                  <span className="text-muted-foreground">Limit {formatMoney(l.limitUsd, 'USD')} ({pct}%)</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className={cn('h-full rounded-full', pct > 80 ? 'bg-amber-500' : 'bg-primary')} style={{ width: `${pct}%` }} />
                </div>
              </Card>
            );
          })}
        </div>
      ) : mode === 'liquidity' ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'Secondary Liquidity Market', desc: 'List performing factoring positions or SPV participations for early exit to qualified institutional buyers.', path: '/marketplace/secondary', cta: 'Open Secondary' },
            { title: 'Liquidation Marketplace', desc: 'Dispose of overdue or impaired exposures through controlled auctions, sealed bids, or buyback buffers.', path: '/marketplace/liquidation', cta: 'Open Liquidation' },
            { title: 'Tokenised DRR Trading Desk', desc: 'Execute block trades of eligible tokenised DRR representations against whitelisted wallets.', path: '/trade', cta: 'Open Trading Desk' },
          ].map(card => (
            <Card key={card.title} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <Layers className="size-5 text-primary" />
              <h3 className="text-base font-semibold">{card.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{card.desc}</p>
              <Button size="sm" className="mt-auto gap-1.5 rounded-full text-xs" onClick={() => onNavigate(card.path)}>
                {card.cta} <ArrowUpRight className="size-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset / DRR</TableHead>
                <TableHead>Obligor / Corridor</TableHead>
                <TableHead className="text-right">Face Value</TableHead>
                <TableHead className="text-right">Cost Basis</TableHead>
                <TableHead>Maturity</TableHead>
                <TableHead>Perfection</TableHead>
                <TableHead>Health</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {OTC_ACQUIRED_ASSETS.map(a => (
                <TableRow key={a.id}>
                  <TableCell>
                    <button type="button" onClick={() => onOpenDrr(a.drrId)} className="font-mono text-[10.5px] font-semibold text-primary hover:underline">{a.drrId}</button>
                    <p className="text-xs font-semibold">{a.title}</p>
                  </TableCell>
                  <TableCell className="text-xs">{a.obligor}<span className="block text-[10.5px] text-muted-foreground">{a.corridor}</span></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(a.faceValue, a.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(a.costBasis, a.currency)}</TableCell>
                  <TableCell className="text-xs tabular-nums">{a.maturityDate}<span className={cn('block text-[10.5px]', a.daysToMaturity < 0 ? 'text-rose-600 font-semibold' : 'text-muted-foreground')}>{a.daysToMaturity < 0 ? `${Math.abs(a.daysToMaturity)}d past due` : `${a.daysToMaturity}d left`}</span></TableCell>
                  <TableCell><StatusBadge label={a.perfection} tone={a.perfection === 'Perfected' ? 'success' : 'info'} /></TableCell>
                  <TableCell><StatusBadge label={a.health} tone={a.health === 'Performing' ? 'success' : a.health === 'Watchlist' ? 'warning' : 'danger'} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate(a.health === 'Past Due' ? '/marketplace/recovery' : '/marketplace/secondary')}>
                      {a.health === 'Past Due' ? 'Recovery' : 'Exit Quote'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 7. GOVERNANCE, RISK, ANALYTICS, OPS & ADMIN ──────────────────────────── */
export function OtcGovernanceAdminView({
  mode,
  alerts,
  exceptions,
  onResolveAlert,
  onClearException,
  onSwitchMode,
  onNavigate,
}: {
  mode: 'institutions' | 'onboarding' | 'access' | 'risk' | 'legal' | 'compliance' | 'recovery' | 'notifications' | 'analytics' | 'operations' | 'reports' | 'settings' | 'integrations';
  alerts: OtcSurveillanceAlert[];
  exceptions: OtcExceptionItem[];
  onResolveAlert: (id: string) => void;
  onClearException: (id: string) => void;
  onSwitchMode: (path: string) => void;
  onNavigate: (path: string) => void;
}) {
  const [webhookUrl, setWebhookUrl] = useState('https://hooks.horizoncredit.io/boldfi-otc');

  return (
    <div className="space-y-5">
      <OtcSubPageHeader
        eyebrow="Governance, Risk & Administration"
        title="Counterparties, Surveillance, Analytics & Ops"
        description="Manage approved institutions, KYB eligibility, Risk/Legal/Compliance monitoring, recovery handoffs, exceptions, reports, and API health."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'analytics', label: 'Analytics', path: '/otc/analytics' },
              { id: 'institutions', label: 'Counterparties', path: '/otc/institutions' },
              { id: 'risk', label: 'Risk & Legal', path: '/otc/risk' },
              { id: 'recovery', label: 'Recovery Handoff', path: '/otc/recovery' },
              { id: 'operations', label: 'Exceptions', path: '/otc/operations' },
              { id: 'reports', label: 'Reports', path: '/otc/reports' },
              { id: 'integrations', label: 'APIs', path: '/otc/integrations' },
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSwitchMode(t.path)}
                className={cn(
                  'rounded-full px-3 py-1 font-semibold',
                  mode === t.id ||
                    (t.id === 'risk' && ['legal', 'compliance'].includes(mode)) ||
                    (t.id === 'institutions' && ['onboarding', 'access'].includes(mode)) ||
                    (t.id === 'integrations' && ['settings', 'notifications'].includes(mode))
                    ? 'bg-primary text-white'
                    : 'text-muted-foreground',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {mode === 'analytics' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="text-base font-semibold">Monthly OTC Volume by Structure ($M)</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={OTC_ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="nonRecourseM" stackId="a" name="Non-Recourse" fill="#0052ff" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="recourseM" stackId="a" name="Recourse" fill="#0ea5e9" />
                  <Bar dataKey="tokenOtcM" stackId="a" name="Token Block OTC" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="text-base font-semibold">Avg Weighted Discount Rate (% p.a.)</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={OTC_ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis domain={[7.4, 8.8]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => `${v ?? 0}%`} />
                  <Area type="monotone" dataKey="discountPct" name="Avg Discount" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {['institutions', 'onboarding', 'access'].includes(mode) && (
        <div className="space-y-4">
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Institution</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Jurisdiction</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="text-right">Credit Line Used</TableHead>
                  <TableHead>KYB Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {OTC_INSTITUTIONS.map(ins => (
                  <TableRow key={ins.id}>
                    <TableCell className="text-xs font-semibold"><span className="inline-flex items-center gap-1.5"><Building2 className="size-3.5 text-primary" /> {ins.name}</span></TableCell>
                    <TableCell className="text-xs">{ins.type}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{ins.jurisdiction}</TableCell>
                    <TableCell><StatusBadge label={ins.rating} tone="info" /></TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{formatMoney(ins.utilizedUsd, 'USD')} / {formatMoney(ins.creditLimitUsd, 'USD')}</TableCell>
                    <TableCell><StatusBadge label={ins.kybStatus} tone={ins.kybStatus === 'Verified' ? 'success' : 'warning'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="grid gap-3 md:grid-cols-3">
            {[
              { role: 'Maker (Structurer / Analyst)', access: 'Draft RFQs, pricing models, upload diligence items' },
              { role: 'Checker (Credit / Treasury)', access: 'Approve firm quotes, IC sign-off, release bank wires' },
              { role: 'Legal & Compliance Officer', access: 'LRMS assignment verification, recourse dispute gating' },
            ].map(r => (
              <Card key={r.role} className="glass-card rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
                <p className="inline-flex items-center gap-1.5 font-semibold text-foreground"><Lock className="size-3.5 text-primary" /> {r.role}</p>
                <p className="mt-1 text-muted-foreground">{r.access}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {['risk', 'legal', 'compliance'].includes(mode) && (
        <div className="space-y-3">
          {alerts.map(a => (
            <Card key={a.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={a.domain} tone={a.domain === 'Risk' ? 'warning' : a.domain === 'Legal' ? 'info' : 'neutral'} />
                  <StatusBadge label={a.severity} tone={a.severity === 'High' ? 'danger' : 'warning'} />
                  {a.drrId && <span className="font-mono text-[10.5px] font-semibold text-primary">{a.drrId}</span>}
                </div>
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.detail}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={a.status} tone={a.status === 'Resolved' ? 'success' : 'warning'} />
                {a.status !== 'Resolved' && (
                  <Button size="xs" variant="outline" className="rounded-full" onClick={() => onResolveAlert(a.id)}>Resolve</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === 'recovery' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Handoff / DRR</TableHead>
                <TableHead>Obligor</TableHead>
                <TableHead className="text-right">DPD</TableHead>
                <TableHead className="text-right">Exposure</TableHead>
                <TableHead>Insurance Claim</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {OTC_RECOVERY_HANDOFFS.map(h => (
                <TableRow key={h.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{h.id}<span className="block text-[10px] font-normal text-primary">{h.drrId}</span></TableCell>
                  <TableCell className="text-xs font-semibold">{h.obligor}</TableCell>
                  <TableCell className="text-right text-xs font-semibold text-rose-600 tabular-nums">{h.daysPastDue}d</TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(h.exposureAmount, h.currency)}</TableCell>
                  <TableCell className="text-xs">{h.insuranceClaimStatus}</TableCell>
                  <TableCell><StatusBadge label={h.status} tone={h.status === 'Active Mandate' ? 'info' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="xs" className="gap-1 rounded-full" onClick={() => onNavigate('/marketplace/recovery')}>
                      Recovery Desk <ArrowUpRight className="size-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'operations' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exception / DRR</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead>Owner / Age</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exceptions.map(ex => (
                <TableRow key={ex.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{ex.id}<span className="block text-[10px] font-normal text-primary">{ex.drrId}</span></TableCell>
                  <TableCell><StatusBadge label={ex.category} tone={ex.severity === 'Critical' ? 'danger' : 'warning'} /></TableCell>
                  <TableCell className="max-w-xs text-xs">{ex.summary}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{ex.assignedTo} · {ex.ageHours}h</TableCell>
                  <TableCell><StatusBadge label={ex.status} tone={ex.status === 'Cleared' ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    {ex.status !== 'Cleared' && (
                      <Button size="xs" variant="outline" className="rounded-full" onClick={() => onClearException(ex.id)}>Mark Cleared</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'reports' && (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { name: 'Factoring Exposure & Limits CSV', desc: 'Obligor, corridor, product, and utilization caps.', action: () => downloadCsv('otc-exposure-limits.csv', ['Dimension', 'Category', 'UsedUSD', 'LimitUSD', 'Status'], OTC_EXPOSURE_LIMITS.map(l => [l.dimension, l.category, l.usedUsd, l.limitUsd, l.status])) },
            { name: 'Settlement & Variance Ledger CSV', desc: 'Matched wires, collection sweeps, and reserve releases.', action: () => downloadCsv('otc-settlement-ledger.csv', ['ID', 'DRR', 'Counterparty', 'Leg', 'Currency', 'Expected', 'Settled', 'Variance', 'Status'], OTC_SETTLEMENT_LEDGER.map(s => [s.id, s.drrId, s.counterparty, s.leg, s.currency, s.expected, s.settled, s.variance, s.status])) },
            { name: 'Acquired Holdings Register CSV', desc: 'Cost basis, perfection status, yields, and maturities.', action: () => downloadCsv('otc-acquired-assets.csv', ['ID', 'DRR', 'Title', 'Obligor', 'Currency', 'FaceValue', 'CostBasis', 'Maturity', 'Perfection', 'Health'], OTC_ACQUIRED_ASSETS.map(a => [a.id, a.drrId, a.title, a.obligor, a.currency, a.faceValue, a.costBasis, a.maturityDate, a.perfection, a.health])) },
          ].map(rep => (
            <Card key={rep.name} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <Landmark className="size-5 text-primary" />
              <h3 className="text-sm font-semibold">{rep.name}</h3>
              <p className="text-xs text-muted-foreground">{rep.desc}</p>
              <Button size="sm" variant="outline" className="mt-auto gap-1.5 rounded-full text-xs" onClick={rep.action}>
                <Download className="size-3.5" /> Export CSV
              </Button>
            </Card>
          ))}
        </div>
      )}

      {['integrations', 'settings', 'notifications'].includes(mode) && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {OTC_INTEGRATIONS.map(intg => (
              <Card key={intg.id} className="glass-card flex items-start justify-between gap-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
                <div className="space-y-1">
                  <p className="text-xs font-semibold">{intg.name}</p>
                  <p className="font-mono text-[10.5px] text-muted-foreground">{intg.endpoint}</p>
                  <p className="text-[11px] text-muted-foreground">{intg.latencyMs}ms · {intg.uptimePct}% uptime · Synced {intg.lastSync}</p>
                </div>
                <StatusBadge label={intg.status} tone={intg.status === 'Healthy' ? 'success' : 'warning'} />
              </Card>
            ))}
          </div>
          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="text-sm font-semibold">Webhook Notification Endpoint</h3>
            <div className="flex flex-wrap gap-2">
              <Input value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} className="h-9 max-w-md font-mono text-xs" />
              <Button size="sm" className="h-9 rounded-full text-xs" onClick={() => toast.success('Webhook endpoint saved and test ping queued.')}>Save &amp; Test</Button>
            </div>
          </Card>
        </div>
      )}

      {/* Compact icons check */}
      <div className="hidden" aria-hidden="true">
        <AlertTriangle /><CheckCircle2 /><Scale /><ShieldAlert /><ShieldCheck />
      </div>
    </div>
  );
}
