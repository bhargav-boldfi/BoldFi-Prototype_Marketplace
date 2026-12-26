import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calculator,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Gavel,
  GitCompareArrows,
  Lock,
  MessageSquare,
  Scale,
  Send,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  formatMoney,
  formatMoneyExact,
  type EvidenceDoc,
  type InstitutionalUser,
  type Opportunity,
} from '../types';
import { handleImgFallback, resolveAssetImage, StatusBadge } from '../ui-kit';
import {
  LIQUIDATION_META_MAP,
  type LiquidationAssetMeta,
  type LiquidationOffer,
} from './liquidation-data';

type DetailTab =
  | 'overview'
  | 'distress'
  | 'recovery'
  | 'valuation'
  | 'legal'
  | 'documents'
  | 'qa';

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Exposure & Overview' },
  { id: 'distress', label: 'Distress History' },
  { id: 'recovery', label: 'Recovery Scenarios' },
  { id: 'valuation', label: 'Collateral & Valuation' },
  { id: 'legal', label: 'Legal & Terms' },
  { id: 'documents', label: 'Evidence & Data Room' },
  { id: 'qa', label: 'Q&A & Activity' },
];

export function LiquidationAssetDeepDive({
  opportunity,
  currentUser,
  saved,
  compared,
  onToggleSave,
  onToggleCompare,
  onSubmitOffer,
  onBack,
}: {
  opportunity: Opportunity;
  currentUser: InstitutionalUser;
  saved: boolean;
  compared: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onSubmitOffer: (offer: LiquidationOffer) => void;
  onBack: () => void;
}) {
  const meta: LiquidationAssetMeta =
    LIQUIDATION_META_MAP[opportunity.drrId] ?? LIQUIDATION_META_MAP['DRR-2026-59210'];

  const [tab, setTab] = useState<DetailTab>('overview');
  const [offerOpen, setOfferOpen] = useState(false);
  const [diligenceGranted, setDiligenceGranted] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<EvidenceDoc | null>(null);
  const [discountRate, setDiscountRate] = useState(meta.discountRatePct);
  const [horizonAdj, setHorizonAdj] = useState(0);
  const [msgScope, setMsgScope] = useState<'external' | 'internal'>('external');
  const [msgDraft, setMsgDraft] = useState('');
  const [messages, setMessages] = useState([
    {
      scope: 'external' as const,
      sender: meta.seller,
      at: '25 Dec · 11:40',
      text: 'Updated servicer ledger reconciliation and collateral inspection photography are uploaded under Evidence & Data Room.',
    },
    {
      scope: 'internal' as const,
      sender: 'Distressed Credit Desk',
      at: '26 Dec · 09:15',
      text: 'Internal note: Compare net base-case recovery against enforced downside before raising our bid ceiling.',
    },
  ]);

  const discountToPrincipalPct = (
    ((meta.exposure.outstandingPrincipal - meta.exposure.askingPrice) /
      Math.max(1, meta.exposure.outstandingPrincipal)) *
    100
  ).toFixed(1);

  const scenarioChartData = useMemo(
    () =>
      meta.scenarios.map(s => ({
        name: s.scenario.replace(' Settlement', '').replace(' Enforcement', '').replace('Downside', 'Down.'),
        gross: s.grossRecovery,
        net: Math.max(0, s.grossRecovery - s.enforcementCosts - s.otherCosts),
      })),
    [meta.scenarios],
  );

  // Interactive DCF value = Sum (prob_i * net_i / (1 + r)^(t_i/12))
  const modeledPv = useMemo(() => {
    const r = Math.max(0, discountRate) / 100;
    return Math.round(
      meta.scenarios.reduce((acc, s) => {
        const net = Math.max(0, s.grossRecovery - s.enforcementCosts - s.otherCosts);
        const yrs = Math.max(0.1, (s.realizationMonths + horizonAdj) / 12);
        return acc + (s.probabilityPct / 100) * (net / Math.pow(1 + r, yrs));
      }, 0),
    );
  }, [meta.scenarios, discountRate, horizonAdj]);

  const sendMsg = () => {
    if (!msgDraft.trim()) return;
    setMessages(prev => [
      ...prev,
      { scope: msgScope, sender: currentUser.name, at: 'Just now', text: msgDraft.trim() },
    ]);
    setMsgDraft('');
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-xs backdrop-blur-md transition-colors hover:text-primary dark:border-white/[0.10] dark:bg-white/[0.06]"
      >
        <ArrowLeft className="size-3.5" /> Back to Discover Opportunities
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Editorial Hero Card */}
          <Card className="glass-card overflow-hidden rounded-[24px] border border-white/85 p-0 dark:border-white/[0.11]">
            <div className="relative h-60 w-full overflow-hidden bg-[#0a1a3a]">
              <img
                src={resolveAssetImage(opportunity.image)}
                alt={opportunity.title}
                onError={handleImgFallback}
                className="size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041c4b]/88 via-[#041c4b]/34 to-transparent" />
              <div className="absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#041c4b]">
                    {meta.category}
                  </span>
                  <span className="rounded-full bg-rose-600/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                    {meta.daysPastDue} DPD · {meta.distressClass}
                  </span>
                </div>
                <StatusBadge
                  label={meta.transferability}
                  tone={meta.transferability === 'Transferable' ? 'success' : 'warning'}
                  className="bg-white/95 text-[#041c4b]"
                />
              </div>
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-3 text-white">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#7df9e2]">
                    {meta.opportunityId} · {meta.assetId} · {meta.drrId}
                    {meta.positionId ? ` · ${meta.positionId}` : ''}
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] sm:text-[26px]">
                    {opportunity.title}
                  </h1>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-sm leading-relaxed text-muted-foreground">{opportunity.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-muted-foreground">
                <span>Seller: <strong className="text-foreground">{meta.seller}</strong></span>
                <span>·</span>
                <span>Jurisdiction: <strong className="text-foreground">{opportunity.jurisdiction}</strong></span>
                <span>·</span>
                <span>Mechanism: <strong className="text-primary">{meta.mechanism}</strong> ({meta.bindingRule})</span>
                <span>·</span>
                <span>Access: <strong className="text-foreground">{meta.dataRoomAccess}</strong></span>
              </div>

              <div className="mt-5 flex gap-1.5 overflow-x-auto border-t border-border/60 pt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {TABS.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={cn(
                      'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      tab === t.id
                        ? 'bg-primary text-white shadow-xs'
                        : 'bg-muted/70 text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* OVERVIEW & FINANCIAL EXPOSURE */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">Financial Exposure Breakdown</h2>
                    <p className="text-xs text-muted-foreground">
                      Separates unpaid principal from interest, fees, expenses, disputed sums, and market pricing.
                    </p>
                  </div>
                  <StatusBadge label={`Evidence ${meta.evidenceScorePct}%`} tone={meta.evidenceScorePct >= 90 ? 'success' : 'warning'} />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Outstanding Principal', value: formatMoney(meta.exposure.outstandingPrincipal, opportunity.currency) },
                    { label: 'Verified Exposure', value: formatMoney(meta.exposure.verifiedExposure, opportunity.currency) },
                    { label: 'Indicative Valuation', value: formatMoney(meta.exposure.indicativeValuation, opportunity.currency) },
                    { label: 'Asking / Reserve', value: formatMoney(meta.exposure.askingPrice, opportunity.currency) },
                  ].map(k => (
                    <div key={k.label} className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                      <p className="text-[10px] font-medium text-muted-foreground">{k.label}</p>
                      <p className="mt-1 text-base font-semibold tabular-nums">{k.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 overflow-hidden rounded-xl border border-border/60">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Component</TableHead>
                        <TableHead>Basis</TableHead>
                        <TableHead className="text-right">Amount ({opportunity.currency})</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { label: 'Original Financed Principal', basis: 'Contractual', val: meta.exposure.originalPrincipal },
                        { label: 'Payments Received & Reconciled', basis: 'Verified', val: -meta.exposure.paymentsReceived },
                        { label: 'Unpaid Outstanding Principal', basis: 'Verified', val: meta.exposure.outstandingPrincipal, bold: true },
                        { label: 'Accrued Contractual Interest', basis: 'Contractual', val: meta.exposure.accruedInterest },
                        { label: 'Default Interest', basis: 'Contractual', val: meta.exposure.defaultInterest },
                        { label: 'Fees & Recovery Expenses', basis: 'Documented', val: meta.exposure.fees + meta.exposure.recoveryExpenses },
                        { label: 'Disputed / Holdback Amounts', basis: 'Segregated', val: -meta.exposure.disputedAmount },
                        { label: 'Total Claimed Exposure', basis: 'Seller Stated', val: meta.exposure.totalClaimedExposure, bold: true },
                        { label: 'Verified Reconciled Exposure', basis: 'BoldFi Reconciled', val: meta.exposure.verifiedExposure, bold: true },
                      ].map(row => (
                        <TableRow key={row.label} className={row.bold ? 'bg-primary/[0.04]' : undefined}>
                          <TableCell className={cn('text-xs', row.bold && 'font-semibold')}>{row.label}</TableCell>
                          <TableCell className="text-[11px] text-muted-foreground">{row.basis}</TableCell>
                          <TableCell className={cn('text-right font-mono text-xs tabular-nums', row.bold && 'font-semibold text-primary')}>
                            {row.val < 0 ? `−${formatMoneyExact(Math.abs(row.val), opportunity.currency)}` : formatMoneyExact(row.val, opportunity.currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] p-3 text-[11.5px] text-blue-900 dark:text-blue-200">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  <p>
                    <strong>Pricing basis notice:</strong> The {discountToPrincipalPct}% headline discount is measured against <em>outstanding principal</em>, not against expected recovery value or fair value.
                  </p>
                </div>
              </Card>
            </div>
          )}

          {/* DISTRESS HISTORY */}
          {tab === 'distress' && (
            <Card className="glass-card space-y-5 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold">Distress Classification &amp; Event Timeline</h2>
                <StatusBadge label={meta.distressClass} tone="danger" />
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="text-[10.5px] text-muted-foreground">Days Past Due</p>
                  <p className="mt-0.5 text-lg font-semibold text-rose-600 tabular-nums">{meta.daysPastDue} days</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="text-[10.5px] text-muted-foreground">First Missed Payment</p>
                  <p className="mt-0.5 text-sm font-semibold">{meta.firstMissedPayment}</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="text-[10.5px] text-muted-foreground">Insolvency Status</p>
                  <p className="mt-0.5 text-sm font-semibold">{meta.insolvencyStatus}</p>
                </div>
              </div>

              <div className="rounded-xl border border-border/60 bg-background/65 p-4 text-xs">
                <p className="font-semibold">Default Reason &amp; Dispute Disclosure</p>
                <p className="mt-1 text-muted-foreground">{meta.defaultReason}</p>
                <p className="mt-2 text-muted-foreground"><strong>Dispute status:</strong> {meta.disputeNote}</p>
                <p className="mt-1 text-muted-foreground"><strong>Enforcement status:</strong> {meta.enforcementStatus}</p>
              </div>

              <ol className="relative space-y-4 border-l-2 border-primary/20 pl-5">
                {meta.distressTimeline.map(ev => (
                  <li key={`${ev.date}-${ev.title}`} className="relative">
                    <span
                      className={cn(
                        'absolute top-1 -left-[25px] size-2.5 rounded-full ring-4 ring-background',
                        ev.tone === 'danger' ? 'bg-rose-500' : ev.tone === 'warning' ? 'bg-amber-500' : ev.tone === 'info' ? 'bg-primary' : 'bg-slate-400',
                      )}
                    />
                    <p className="font-mono text-[10.5px] text-muted-foreground">{ev.date}</p>
                    <p className="text-xs font-semibold">{ev.title}</p>
                    <p className="text-[11.5px] text-muted-foreground">{ev.detail}</p>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          {/* RECOVERY SCENARIOS */}
          {tab === 'recovery' && (
            <div className="space-y-5">
              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">Gross vs. Net Recovery Scenarios</h2>
                    <p className="text-xs text-muted-foreground">
                      Illustrative estimates only: <code>Net Recovery = Gross Recovery − Enforcement Costs − Other Costs</code>
                    </p>
                  </div>
                  <StatusBadge label={`Mandate: ${meta.recoveryMandateBehavior}`} tone={meta.recoveryPartner ? 'info' : 'neutral'} />
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scenarioChartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="name" tick={{ fontSize: 10.5 }} />
                      <YAxis tick={{ fontSize: 10.5 }} tickFormatter={v => `${Math.round(v / 1000)}K`} />
                      <Tooltip formatter={v => formatMoneyExact(Number(v ?? 0), opportunity.currency)} />
                      <Bar dataKey="gross" name="Gross Recovery" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="net" name="Net Recovery" fill="#0052ff" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Scenario</TableHead>
                        <TableHead className="text-right">Gross</TableHead>
                        <TableHead className="text-right">Costs</TableHead>
                        <TableHead className="text-right">Net Recovery</TableHead>
                        <TableHead className="text-right">Prob.</TableHead>
                        <TableHead>Horizon</TableHead>
                        <TableHead>Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {meta.scenarios.map(s => {
                        const costs = s.enforcementCosts + s.otherCosts;
                        const net = Math.max(0, s.grossRecovery - costs);
                        return (
                          <TableRow key={s.scenario}>
                            <TableCell>
                              <p className="text-xs font-semibold">{s.scenario}</p>
                              <p className="text-[10.5px] text-muted-foreground">{s.assumption}</p>
                            </TableCell>
                            <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(s.grossRecovery, opportunity.currency)}</TableCell>
                            <TableCell className="text-right text-xs text-rose-600 tabular-nums">−{formatMoneyExact(costs, opportunity.currency)}</TableCell>
                            <TableCell className="text-right text-xs font-semibold text-primary tabular-nums">{formatMoneyExact(net, opportunity.currency)}</TableCell>
                            <TableCell className="text-right text-xs tabular-nums">{s.probabilityPct}%</TableCell>
                            <TableCell className="text-xs tabular-nums">{s.realizationMonths} mo</TableCell>
                            <TableCell><StatusBadge label={s.confidence} tone={s.confidence === 'High' ? 'success' : s.confidence === 'Medium' ? 'warning' : 'neutral'} /></TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </Card>

              {meta.recoveryPartner && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/60 bg-background/70 px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold">Appointed Recovery Partner: {meta.recoveryPartner}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Ref <span className="font-mono">{meta.recoveryMandateRef}</span> · On sale: <strong>{meta.recoveryMandateBehavior}</strong>
                    </p>
                  </div>
                  <StatusBadge label="Coordinated Strategy" tone="info" />
                </div>
              )}
            </div>
          )}

          {/* COLLATERAL & INTERACTIVE VALUATION */}
          {tab === 'valuation' && (
            <div className="space-y-5">
              <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <h2 className="text-base font-semibold">Collateral &amp; Security Profile</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                    <p className="text-[10px] text-muted-foreground">Estimated Market Value</p>
                    <p className="mt-1 text-base font-semibold tabular-nums">{formatMoneyExact(meta.collateralMarketValue, opportunity.currency)}</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                    <p className="text-[10px] text-muted-foreground">Forced-Sale Value</p>
                    <p className="mt-1 text-base font-semibold text-primary tabular-nums">{formatMoneyExact(meta.collateralForcedSaleValue, opportunity.currency)}</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                    <p className="text-[10px] text-muted-foreground">Priority Ranking</p>
                    <p className="mt-1 text-sm font-semibold">{meta.priorityRanking}</p>
                  </div>
                </div>
                <dl className="mt-4 grid gap-2.5 border-t border-border/60 pt-4 text-xs sm:grid-cols-2">
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Collateral Asset</dt><dd className="text-right font-medium">{meta.collateralType}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Registration</dt><dd className="text-right font-medium">{meta.securityRegistration}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Valuer &amp; Date</dt><dd className="text-right font-medium">{meta.collateralValuer} · {meta.collateralValuationDate}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Guarantor</dt><dd className="text-right font-medium">{meta.guarantor ?? 'None disclosed'}</dd></div>
                </dl>
              </Card>

              <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <Calculator className="size-4 text-primary" /> Interactive Recovery DCF Sensitivity
                  </h3>
                  <StatusBadge label={meta.valuationMethod} tone="info" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <Label className="text-xs">Discount Rate (r)</Label>
                      <span className="font-mono font-semibold text-primary">{discountRate}%</span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={32}
                      value={discountRate}
                      onChange={e => setDiscountRate(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <Label className="text-xs">Horizon Shift (months)</Label>
                      <span className="font-mono font-semibold text-primary">{horizonAdj >= 0 ? `+${horizonAdj}` : horizonAdj} mo</span>
                    </div>
                    <input
                      type="range"
                      min={-3}
                      max={12}
                      value={horizonAdj}
                      onChange={e => setHorizonAdj(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
                <div className="grid gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[10.5px] text-muted-foreground">Modelled Present Value</p>
                    <p className="mt-0.5 text-xl font-semibold text-primary tabular-nums">{formatMoneyExact(modeledPv, opportunity.currency)}</p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-muted-foreground">vs. Asking / Reserve</p>
                    <p className={cn('mt-0.5 text-xl font-semibold tabular-nums', modeledPv >= meta.exposure.askingPrice ? 'text-emerald-600' : 'text-rose-600')}>
                      {modeledPv >= meta.exposure.askingPrice ? '+' : '−'}{formatMoneyExact(Math.abs(modeledPv - meta.exposure.askingPrice), opportunity.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-muted-foreground">Implied % of Principal</p>
                    <p className="mt-0.5 text-xl font-semibold tabular-nums">
                      {((modeledPv / Math.max(1, meta.exposure.outstandingPrincipal)) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* LEGAL & ACQUISITION TERMS */}
          {tab === 'legal' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <Scale className="size-4 text-primary" /> Legal Transferability &amp; Sale Terms
                </h2>
                <StatusBadge label={meta.transferability} tone={meta.transferability === 'Transferable' ? 'success' : 'warning'} />
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Governing Law</dt><dd className="mt-0.5 font-semibold">{opportunity.governingLaw}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Transfer Structure</dt><dd className="mt-0.5 font-semibold">{meta.transferStructure}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Consent Requirements</dt><dd className="mt-0.5 font-semibold">{meta.consentRequirements}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Sale Mechanism &amp; Rules</dt><dd className="mt-0.5 font-semibold">{meta.mechanism} · {meta.bindingRule}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Closing Deadline</dt><dd className="mt-0.5 font-semibold">{meta.auctionEnds}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Original Financing Ref</dt><dd className="mt-0.5 font-mono font-semibold text-primary">{meta.originalTxnId}</dd></div>
              </dl>
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 text-amber-800 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>Eligibility to advertise this opportunity is separate from final legal approval to transfer rights. Mandatory consents and disposal authorization must clear prior to closing.</p>
              </div>
            </Card>
          )}

          {/* DOCUMENTS & RESTRICTED DATA ROOM */}
          {tab === 'documents' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">Evidence &amp; Secure Data Room</h2>
                  <p className="text-xs text-muted-foreground">Watermarked access · public summary vs. restricted diligence tier.</p>
                </div>
                {diligenceGranted ? (
                  <StatusBadge label="Data Room Unlocked" tone="success" />
                ) : (
                  <Button
                    size="xs"
                    className="gap-1.5 rounded-full"
                    onClick={() => {
                      setDiligenceGranted(true);
                      toast.success('Restricted diligence access granted under active NDA.');
                    }}
                  >
                    <Unlock className="size-3" /> Request Diligence Access
                  </Button>
                )}
              </div>

              <div className="space-y-2.5">
                {opportunity.documents.map(doc => {
                  const locked = doc.confidential && !diligenceGranted;
                  return (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        {locked ? <Lock className="size-4 text-amber-600" /> : <FileCheck2 className="size-4 text-primary" />}
                        <div>
                          <p className="font-semibold">{doc.title}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {doc.type} · {doc.size} · {doc.date} {doc.confidential ? '· Restricted' : '· Public Summary'}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="xs"
                        variant="outline"
                        disabled={locked}
                        className="gap-1 rounded-full"
                        onClick={() => setPreviewDoc(doc)}
                      >
                        <Eye className="size-3" /> {locked ? 'NDA Locked' : 'Preview'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Q&A & ACTIVITY */}
          {tab === 'qa' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <MessageSquare className="size-4 text-primary" /> Contextual Q&amp;A &amp; Internal Notes
                </h2>
                <div className="inline-flex rounded-full border border-border/70 bg-background p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setMsgScope('external')}
                    className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'external' ? 'bg-primary text-white' : 'text-muted-foreground')}
                  >
                    Seller Q&amp;A
                  </button>
                  <button
                    type="button"
                    onClick={() => setMsgScope('internal')}
                    className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'internal' ? 'bg-amber-600 text-white' : 'text-muted-foreground')}
                  >
                    Internal Only
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {messages
                  .filter(m => m.scope === msgScope)
                  .map((m, i) => (
                    <div
                      key={i}
                      className={cn(
                        'rounded-xl border p-3.5 text-xs',
                        msgScope === 'internal' ? 'border-amber-500/30 bg-amber-500/[0.06]' : 'border-border/60 bg-background/65',
                      )}
                    >
                      <div className="flex justify-between text-[10.5px] text-muted-foreground">
                        <span className="font-semibold text-foreground">{m.sender}</span>
                        <span>{m.at}</span>
                      </div>
                      <p className="mt-1">{m.text}</p>
                    </div>
                  ))}
              </div>
              <div className="flex gap-2">
                <Textarea
                  rows={2}
                  value={msgDraft}
                  onChange={e => setMsgDraft(e.target.value)}
                  placeholder="Ask seller for clarification or log an internal investment note…"
                  className="text-xs"
                />
                <Button size="sm" className="h-auto gap-1.5 rounded-xl px-4" onClick={sendMsg}>
                  <Send className="size-3.5" /> Send
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Sticky Acquisition / Bid Panel */}
        <div className="lg:col-span-4">
          <div className="sticky top-[96px] space-y-4">
            <Card className="glass-panel rounded-[22px] border border-white/85 p-5 shadow-[0_22px_50px_-24px_rgba(0,82,255,0.22)] dark:border-white/[0.12]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
                {meta.mechanism} · {meta.mechanism === 'Open Auction' ? 'Reserve Price' : 'Indicative Ask'}
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {formatMoneyExact(meta.exposure.askingPrice, opportunity.currency)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                <strong className="text-emerald-700 dark:text-emerald-300">{discountToPrincipalPct}% discount</strong> to outstanding principal
              </p>

              <dl className="mt-4 space-y-2 border-y border-border/60 py-3.5 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Verified Exposure</dt><dd className="font-semibold tabular-nums">{formatMoney(meta.exposure.verifiedExposure, opportunity.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Est. Recovery Range</dt><dd className="font-semibold text-primary tabular-nums">{formatMoney(meta.expectedRecoveryLow, opportunity.currency)}–{formatMoney(meta.expectedRecoveryHigh, opportunity.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Expected Horizon</dt><dd className="font-semibold">{meta.expectedHorizonMonths} months</dd></div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Active Bids</dt>
                  <dd className="font-semibold">
                    {meta.bidsCount}
                    {meta.mechanism === 'Sealed Bid' ? ' (Sealed)' : meta.highestBid ? ` · High ${formatMoney(meta.highestBid, opportunity.currency)}` : ''}
                  </dd>
                </div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Closes</dt><dd className="font-semibold">{meta.auctionEnds.split('·')[0]}</dd></div>
              </dl>

              <div className="mt-4 space-y-2">
                <Button size="lg" className="h-10 w-full gap-1.5 rounded-full text-xs font-semibold" onClick={() => setOfferOpen(true)}>
                  <Gavel className="size-3.5" />
                  {meta.mechanism === 'Open Auction'
                    ? 'Place Open Auction Bid'
                    : meta.mechanism === 'Sealed Bid'
                      ? 'Submit Sealed Bid'
                      : meta.mechanism === 'Buyback Offer'
                        ? 'Submit Buyback Proposal'
                        : 'Submit Acquisition Offer'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 w-full gap-1.5 rounded-full text-xs font-semibold"
                  onClick={() => {
                    setDiligenceGranted(true);
                    setTab('documents');
                    toast.success('Restricted data room opened under NDA.');
                  }}
                >
                  <ShieldCheck className="size-3.5 text-primary" /> Open Restricted Data Room
                </Button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full text-xs" onClick={() => onToggleSave(opportunity.id)}>
                  <Bookmark className={cn('size-3.5', saved && 'fill-current text-primary')} /> {saved ? 'Saved' : 'Save'}
                </Button>
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full text-xs" onClick={() => onToggleCompare(opportunity.id)}>
                  <GitCompareArrows className="size-3.5" /> {compared ? 'Comparing' : 'Compare'}
                </Button>
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <CheckCircle2 className="size-4 text-emerald-600" /> Duplicate-Disposal Check
              </p>
              <p className="text-[11.5px] leading-relaxed text-muted-foreground">
                This DRR is locked exclusively to <strong>{meta.opportunityId}</strong>. Conflicting secondary transfers or unauthorized recovery mandates are blocked automatically.
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Adaptive Acquisition / Bid Modal */}
      <SubmitLiquidationOfferModal
        open={offerOpen}
        opportunity={opportunity}
        meta={meta}
        currentUser={currentUser}
        onClose={() => setOfferOpen(false)}
        onSubmit={onSubmitOffer}
      />

      {/* Watermarked Doc Preview */}
      <Dialog open={!!previewDoc} onOpenChange={v => !v && setPreviewDoc(null)}>
        <DialogContent className="sm:max-w-lg">
          {previewDoc && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">{previewDoc.title}</DialogTitle>
                <DialogDescription className="text-xs">
                  {previewDoc.type} · {previewDoc.size} · Watermarked for {currentUser.institution}
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-xl border border-border bg-muted/40 p-8 text-center text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
                  CONFIDENTIAL · {currentUser.institution} · {meta.opportunityId}
                </p>
                <p className="mt-3 text-sm font-semibold">Verified Liquidation Diligence Record</p>
                <p className="mt-1 text-[11px] text-muted-foreground">Access timestamped and logged to the BoldFi audit trail.</p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubmitLiquidationOfferModal({
  open,
  opportunity,
  meta,
  currentUser,
  onClose,
  onSubmit,
}: {
  open: boolean;
  opportunity: Opportunity;
  meta: LiquidationAssetMeta;
  currentUser: InstitutionalUser;
  onClose: () => void;
  onSubmit: (offer: LiquidationOffer) => void;
}) {
  const minSuggest = meta.highestBid && meta.minimumIncrement ? meta.highestBid + meta.minimumIncrement : meta.exposure.askingPrice;
  const [amount, setAmount] = useState(String(minSuggest));
  const [sharePct, setSharePct] = useState('100');
  const [notes, setNotes] = useState('');

  const amtNum = Math.max(0, Number(amount.replace(/[^0-9.]/g, '')) || 0);
  const discPrincipal = (
    ((meta.exposure.outstandingPrincipal - amtNum) / Math.max(1, meta.exposure.outstandingPrincipal)) *
    100
  ).toFixed(1);
  const diffVsAsk = (
    ((meta.exposure.askingPrice - amtNum) / Math.max(1, meta.exposure.askingPrice)) *
    100
  ).toFixed(1);

  const submit = () => {
    if (amtNum <= 0) {
      toast.error('Enter a valid offer amount.');
      return;
    }
    if (meta.mechanism === 'Open Auction' && meta.highestBid && meta.minimumIncrement && amtNum < meta.highestBid + meta.minimumIncrement) {
      toast.error(`Open auction bids must exceed ${formatMoneyExact(meta.highestBid + meta.minimumIncrement, opportunity.currency)}.`);
      return;
    }
    const created: LiquidationOffer = {
      id: `LOF-${520 + Math.floor(Math.random() * 400)}`,
      listingId: meta.opportunityId,
      drrId: meta.drrId,
      title: opportunity.title,
      buyerInstitution: currentUser.institution,
      buyerType: 'Distressed-Debt Fund',
      offerType:
        meta.mechanism === 'Open Auction'
          ? 'Open Auction Bid'
          : meta.mechanism === 'Sealed Bid'
            ? 'Sealed Bid'
            : meta.mechanism === 'Buyback Offer'
              ? 'Buyback Proposal'
              : meta.mechanism === 'Portfolio Sale'
                ? 'Portfolio Offer'
                : meta.mechanism === 'Recovery-Linked'
                  ? 'Recovery-Linked'
                  : 'Negotiated Offer',
      currency: opportunity.currency,
      outstandingPrincipal: meta.exposure.outstandingPrincipal,
      askingPrice: meta.exposure.askingPrice,
      offerAmount: amtNum,
      acquisitionSharePct: Math.min(100, Math.max(10, Number(sharePct) || 100)),
      transferStructure: meta.transferStructure,
      fundingReadiness: 'Verified',
      diligenceStatus: 'In Progress',
      legalConditions: 'Low',
      consentComplexity: 'Limited',
      closingDays: 10,
      buyerQualification: 'Qualified',
      expiry: meta.auctionEnds.split('·')[0].trim(),
      binding: meta.mechanism === 'Open Auction' || meta.mechanism === 'Sealed Bid',
      status: 'Submitted',
      scores: { price: 94, funding: 96, legal: 90, closing: 92, qualification: 96, commercial: 90 },
      version: 1,
      versions: [
        {
          version: 1,
          actor: currentUser.institution,
          at: 'Just now',
          amount: amtNum,
          structure: meta.transferStructure,
          note: notes.trim() || `${meta.mechanism} proposal submitted via Liquidation Marketplace.`,
        },
      ],
    };
    onSubmit(created);
    toast.success(`${created.offerType} submitted (${created.id})`);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{meta.mechanism} — {meta.opportunityId}</DialogTitle>
          <DialogDescription className="text-xs">
            Verified exposure: {formatMoneyExact(meta.exposure.verifiedExposure, opportunity.currency)} · {meta.transferStructure}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Offer Amount ({opportunity.currency})</Label>
              <Input value={amount} onChange={e => setAmount(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Acquisition Share (%)</Label>
              <Input value={sharePct} onChange={e => setSharePct(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
            </div>
          </div>
          <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/35 p-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Discount to Principal</span><span className="font-semibold tabular-nums">{Number(discPrincipal) >= 0 ? `${discPrincipal}%` : `Premium ${Math.abs(Number(discPrincipal))}%`}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">vs. Asking / Reserve</span><span className={cn('font-semibold tabular-nums', Number(diffVsAsk) <= 0 ? 'text-emerald-600' : 'text-amber-600')}>{Number(diffVsAsk) <= 0 ? `+${Math.abs(Number(diffVsAsk))}% above` : `−${diffVsAsk}% below`}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Binding Rule</span><span className="font-semibold text-primary">{meta.bindingRule}</span></div>
          </div>
          <Textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Funding source, closing timeline, or diligence conditions…" className="text-xs" />
          <p className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
            <Clock className="size-3.5 text-primary" /> Timestamped and recorded immutably; subject to seller disposal approval and consents.
          </p>
        </div>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={submit}>Confirm &amp; Submit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
