import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calculator,
  CheckCircle2,
  Eye,
  FileCheck2,
  Globe2,
  Lock,
  MessageSquare,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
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
import { handleImgFallback, resolveAssetImage, StatusBadge } from '../ui-kit';
import type {
  OtcDealRoomMessage,
  OtcOpportunity,
  OtcRfqRecord,
  RecourseType,
} from './otc-data';

type DetailTab = 'overview' | 'evidence' | 'legal' | 'pricing' | 'recourse' | 'room';

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Overview & DRR' },
  { id: 'evidence', label: 'Evidence & EaaS' },
  { id: 'legal', label: 'Legal Rights & LRMS' },
  { id: 'pricing', label: 'Pricing Model' },
  { id: 'recourse', label: 'Assignment & Recourse' },
  { id: 'room', label: 'Deal Room / Q&A' },
];

export function OtcDealDetail({
  opportunity,
  currentUser,
  saved,
  onToggleSave,
  onSubmitRfq,
  onNavigate,
  onBack,
}: {
  opportunity: OtcOpportunity;
  currentUser: InstitutionalUser;
  saved: boolean;
  onToggleSave: (id: string) => void;
  onSubmitRfq: (rfq: OtcRfqRecord) => void;
  onNavigate: (path: string) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<DetailTab>('overview');
  const [rfqOpen, setRfqOpen] = useState(false);
  const [ndaRequested, setNdaRequested] = useState(false);

  // Deal-level interactive calculator
  const [calcFace, setCalcFace] = useState(opportunity.faceValue);
  const [calcAdvance, setCalcAdvance] = useState(opportunity.advanceRatePct);
  const [calcDiscountPct, setCalcDiscountPct] = useState(opportunity.discountRatePct);
  const [calcTenor, setCalcTenor] = useState(opportunity.tenorDays);
  const [calcFees, setCalcFees] = useState(opportunity.otherFeesAmount);

  const calc = useMemo(() => {
    const grossAdvance = (calcFace * calcAdvance) / 100;
    const discountAmt = Math.round((calcFace * (calcDiscountPct / 100) * calcTenor) / 360);
    const reserveAmt = calcFace - grossAdvance;
    const netDisbursed = Math.max(0, grossAdvance - discountAmt - calcFees);
    const effYield = netDisbursed > 0 ? ((discountAmt + calcFees) / netDisbursed) * (360 / Math.max(1, calcTenor)) * 100 : 0;
    return { grossAdvance, discountAmt, reserveAmt, netDisbursed, effYield };
  }, [calcFace, calcAdvance, calcDiscountPct, calcTenor, calcFees]);

  // RFQ Modal state
  const [rfqNotional, setRfqNotional] = useState(String(Math.min(opportunity.availableBlock, Math.max(opportunity.minBlock, 1_000_000))));
  const [rfqAdvance, setRfqAdvance] = useState(String(opportunity.advanceRatePct));
  const [rfqDiscount, setRfqDiscount] = useState(`${opportunity.discountRatePct.toFixed(2)}% p.a.`);
  const [rfqRecourse, setRfqRecourse] = useState<RecourseType>(opportunity.recourseType);
  const [rfqNotes, setRfqNotes] = useState('');

  // Deal room messages
  const [msgScope, setMsgScope] = useState<'external' | 'internal'>('external');
  const [msgDraft, setMsgDraft] = useState('');
  const [messages, setMessages] = useState<OtcDealRoomMessage[]>([
    {
      id: 'DM-1',
      scope: 'external',
      sender: opportunity.deskCounterparty,
      role: 'Coverage Desk',
      timestamp: '26 Dec · 10:15',
      body: `Live indicative block available up to ${formatMoney(opportunity.availableBlock, opportunity.currency)}. Please submit a firm RFQ if you require credit insurance endorsement lock.`,
    },
    {
      id: 'DM-2',
      scope: 'internal',
      sender: currentUser.name,
      role: currentUser.title,
      timestamp: '26 Dec · 11:02',
      body: `Internal check: review ${opportunity.recourseType.toLowerCase()} risk carve-outs and ${opportunity.assignmentType.toLowerCase()} wording prior to IC sign-off.`,
    },
  ]);

  const sendMessage = () => {
    if (!msgDraft.trim()) return;
    setMessages(prev => [
      ...prev,
      {
        id: `DM-${Date.now()}`,
        scope: msgScope,
        sender: currentUser.name,
        role: currentUser.title,
        timestamp: 'Just now',
        body: msgDraft.trim(),
      },
    ]);
    setMsgDraft('');
    toast.success(msgScope === 'internal' ? 'Internal desk note recorded.' : 'Message sent to counterparty deal room.');
  };

  const handleSubmitRfq = () => {
    const amount = Math.max(0, Number(rfqNotional.replace(/[^0-9.]/g, '')) || 0);
    if (amount < 100_000) {
      toast.error('Minimum OTC block notional is 100,000.');
      return;
    }
    const created: OtcRfqRecord = {
      id: `RFQ-${5200 + Math.floor(Math.random() * 600)}`,
      drrId: opportunity.drrId,
      title: opportunity.title,
      structure: opportunity.structure,
      distinction: opportunity.distinction,
      currency: opportunity.currency,
      notional: amount,
      targetAdvancePct: Number(rfqAdvance) || opportunity.advanceRatePct,
      targetDiscount: rfqDiscount.trim() || `${opportunity.discountRatePct}% p.a.`,
      counterpartyPool: opportunity.deskCounterparty,
      quoteCount: 0,
      bestQuoteType: 'None',
      expiry: '29 Dec · 17:00 UTC',
      status: 'Awaiting Quotes',
      notes: rfqNotes.trim() || `Submitted against ${opportunity.drrId} (${rfqRecourse}).`,
    };
    onSubmitRfq(created);
    setRfqOpen(false);
    setRfqNotes('');
    toast.success(`RFQ ${created.id} submitted to ${opportunity.deskCounterparty}`, {
      description: 'Track indicative and firm quotes in RFQ & Negotiations.',
    });
  };

  const visibleMessages = messages.filter(m => m.scope === msgScope);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to OTC Discovery
        </button>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 rounded-full text-xs"
            onClick={() => onToggleSave(opportunity.id)}
          >
            <Bookmark className={cn('size-3.5', saved && 'fill-primary text-primary')} />
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button size="sm" variant="outline" className="h-8 rounded-full text-xs" onClick={() => onNavigate('/otc/rfq')}>
            RFQ Desk
          </Button>
        </div>
      </div>

      {/* Editorial Hero Header */}
      <section className="relative overflow-hidden rounded-[26px] border border-white/45 bg-[#041c4b] p-6 text-white shadow-[0_24px_60px_-24px_rgba(4,28,75,0.42)] sm:p-8">
        <img
          src={resolveAssetImage(opportunity.image)}
          alt=""
          aria-hidden="true"
          onError={handleImgFallback}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/88 via-[#041c4b]/62 to-[#041c4b]/35"
        />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full border border-white/30 bg-white/15 px-2.5 py-0.5 font-mono backdrop-blur-md">
                {opportunity.drrId}
              </span>
              <span className="rounded-full border border-white/30 bg-primary/80 px-2.5 py-0.5">
                {opportunity.structure}
              </span>
              <span className="rounded-full border border-emerald-300/40 bg-emerald-500/25 px-2.5 py-0.5 text-emerald-100">
                {opportunity.recourseType}
              </span>
              <span className="rounded-full border border-white/25 bg-[#041c4b]/40 px-2.5 py-0.5 backdrop-blur-md">
                {opportunity.disclosureMode}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              {opportunity.title}
            </h1>
            <p className="text-sm text-white/88">{opportunity.subtitle}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-white/85">
              <span>Seller: <strong className="text-white">{opportunity.seller}</strong></span>
              <span>Obligor: <strong className="text-white">{opportunity.obligor}</strong></span>
              <span className="inline-flex items-center gap-1"><Globe2 className="size-3.5" /> {opportunity.obligorJurisdiction}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-72">
            {[
              { label: 'Face Value', value: formatMoney(opportunity.faceValue, opportunity.currency) },
              { label: 'Indicative Rate', value: opportunity.indicativePriceLabel.split(' ')[0] },
              { label: 'Advance / Holdback', value: `${opportunity.advanceRatePct}% / ${opportunity.reserveHoldbackPct}%` },
              { label: 'Tenor / Grade', value: `${opportunity.tenorDays}d · ${opportunity.riskGrade}` },
            ].map(k => (
              <div key={k.label} className="rounded-xl border border-white/20 bg-[#041c4b]/45 px-3 py-2.5 backdrop-blur-md">
                <p className="text-[10px] text-white/75">{k.label}</p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums">{k.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split Content + Sticky Execution Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Sub-Tabs */}
          <GlassTabBar
            layoutId="boldfi-otc-detail-tabs"
            size="sm"
            items={DETAIL_TABS.map(t => ({
              id: t.id,
              label: t.label,
              active: tab === t.id,
              onClick: () => setTab(t.id),
            }))}
          />

          {tab === 'overview' && (
            <div className="space-y-4">
              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <h2 className="text-base font-semibold">Transaction Structure &amp; DRR Profile</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Canonical legal classification distinguishing financing, true sale assignment, and economic participation.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    { label: 'Structure Type', value: opportunity.distinction },
                    { label: 'Assignment Form', value: opportunity.assignmentType },
                    { label: 'Credit Insurance', value: opportunity.insuranceStatus },
                    { label: 'Invoice Pool', value: `${opportunity.invoiceCount} verified invoices` },
                    { label: 'Maturity Date', value: opportunity.maturityDate },
                    { label: 'Coverage Desk', value: opportunity.deskCounterparty },
                  ].map(row => (
                    <div key={row.label} className="rounded-xl border border-border/60 bg-background/65 p-3 text-xs">
                      <p className="text-[10.5px] text-muted-foreground">{row.label}</p>
                      <p className="mt-0.5 font-semibold text-foreground">{row.value}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground">EaaS Evidence Verification</p>
                    <StatusBadge label={opportunity.eaasStatus} tone={opportunity.eaasStatus === 'Verified' ? 'success' : 'warning'} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Underlying invoices, ERP hash matches, shipping records, and duplicate financing checks are maintained separately from legal perfection.
                  </p>
                </Card>

                <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground">LRMS Legal Rights Status</p>
                    <StatusBadge label={opportunity.lrmsStatus} tone={opportunity.lrmsStatus === 'Verified' ? 'success' : opportunity.lrmsStatus === 'Conditional' ? 'warning' : 'info'} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Assignment enforceability, anti-assignment restrictions, and governing-law notice steps are tracked independently of cash funding.
                  </p>
                </Card>
              </div>
            </div>
          )}

          {tab === 'evidence' && (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold">Commercial &amp; EaaS Evidence Room</h2>
                  <p className="text-xs text-muted-foreground">Watermarked documents linked directly to {opportunity.drrId}.</p>
                </div>
                {!opportunity.sellerDisclosed && (
                  <Button
                    size="xs"
                    variant="outline"
                    className="gap-1.5 rounded-full"
                    disabled={ndaRequested}
                    onClick={() => {
                      setNdaRequested(true);
                      toast.success('Full counterparty disclosure & NDA access requested.');
                    }}
                  >
                    <Lock className="size-3" /> {ndaRequested ? 'NDA Requested' : 'Request Unredacted Access'}
                  </Button>
                )}
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Document</TableHead>
                      <TableHead>Layer</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead>Integrity Hash</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {opportunity.evidence.map(doc => (
                      <TableRow key={doc.id}>
                        <TableCell>
                          <p className="text-xs font-semibold">{doc.name}</p>
                          <p className="text-[10.5px] text-muted-foreground">{doc.category} · {doc.fileSize}</p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge label={doc.layer} tone={doc.layer === 'EaaS Evidence' ? 'info' : 'neutral'} />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{doc.updatedAt}</TableCell>
                        <TableCell className="font-mono text-[11px] text-muted-foreground">{doc.hash}</TableCell>
                        <TableCell>
                          <StatusBadge label={doc.status} tone={doc.status === 'Verified' ? 'success' : 'warning'} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => toast.info(`Opened watermarked preview for ${doc.name}.`)}>
                            <Eye className="size-3" /> Preview
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}

          {tab === 'legal' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex items-center gap-2">
                <Scale className="size-4 text-primary" />
                <h2 className="text-base font-semibold">Legal Rights &amp; Transferability Assessment</h2>
              </div>
              <div className="space-y-2">
                {[
                  { item: 'Underlying commercial obligation verified & enforceable', ok: true },
                  { item: 'No competing lien or duplicate DRR financing detected', ok: true },
                  { item: `Assignment method validated: ${opportunity.assignmentType}`, ok: true },
                  { item: 'Notice of assignment & debtor acknowledgement executed', ok: opportunity.lrmsStatus === 'Verified' },
                  { item: 'Credit insurance loss-payee endorsement attached', ok: opportunity.insuranceStatus !== 'Uninsured — Reserve Enhanced' },
                ].map(row => (
                  <div key={row.item} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5 text-xs">
                    <span className="flex items-center gap-2">
                      {row.ok ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="size-4 shrink-0 text-amber-500" />
                      )}
                      {row.item}
                    </span>
                    <StatusBadge label={row.ok ? 'Cleared' : 'Pending'} tone={row.ok ? 'success' : 'warning'} />
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                <strong>Authority Separation:</strong> Cash settlement (`FundingConfirmed`) does not automatically update legal ownership (`LegalOwnershipUpdated`). Legal title updates only after assignment execution, notice perfection, and LRMS verification.
              </div>
            </Card>
          )}

          {tab === 'pricing' && (
            <Card className="glass-card space-y-5 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calculator className="size-4 text-primary" />
                  <h2 className="text-base font-semibold">Interactive Pricing &amp; Reserve Model</h2>
                </div>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate('/otc/pricing')}>
                  Full Desk Calculator
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-1">
                  <Label className="text-[11px]">Face Value ({opportunity.currency})</Label>
                  <Input type="number" value={calcFace} onChange={e => setCalcFace(Math.max(0, Number(e.target.value) || 0))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Advance (%)</Label>
                  <Input type="number" value={calcAdvance} onChange={e => setCalcAdvance(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Discount Rate (% p.a.)</Label>
                  <Input type="number" step="0.05" value={calcDiscountPct} onChange={e => setCalcDiscountPct(Math.max(0, Number(e.target.value) || 0))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Tenor (Days)</Label>
                  <Input type="number" value={calcTenor} onChange={e => setCalcTenor(Math.max(1, Number(e.target.value) || 1))} className="h-9 text-xs tabular-nums" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Other Fees ({opportunity.currency})</Label>
                  <Input type="number" value={calcFees} onChange={e => setCalcFees(Math.max(0, Number(e.target.value) || 0))} className="h-9 text-xs tabular-nums" />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: 'Gross Advance', value: formatMoneyExact(calc.grossAdvance, opportunity.currency), tone: 'default' },
                  { label: 'Discount Charge', value: `−${formatMoneyExact(calc.discountAmt, opportunity.currency)}`, tone: 'muted' },
                  { label: 'Other Fees', value: `−${formatMoneyExact(calcFees, opportunity.currency)}`, tone: 'muted' },
                  { label: 'Initial Net Disbursed', value: formatMoneyExact(calc.netDisbursed, opportunity.currency), tone: 'primary' },
                  { label: 'Reserve Holdback', value: formatMoneyExact(calc.reserveAmt, opportunity.currency), tone: 'default' },
                ].map(item => (
                  <div key={item.label} className={cn('rounded-xl border p-3 text-xs', item.tone === 'primary' ? 'border-primary/40 bg-primary/8' : 'border-border/60 bg-background/65')}>
                    <p className="text-[10px] text-muted-foreground">{item.label}</p>
                    <p className={cn('mt-1 font-semibold tabular-nums', item.tone === 'primary' && 'text-primary')}>{item.value}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Implied annualized effective yield on net cash deployed: <strong className="text-primary tabular-nums">{calc.effYield.toFixed(2)}% p.a.</strong> (illustrative cash-flow estimate; final settlement follows executed deed).
              </p>
            </Card>
          )}

          {tab === 'recourse' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="size-4" />
                  <h3 className="text-sm font-semibold">Transferred Risks ({opportunity.recourseType})</h3>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                  {opportunity.transferredRisks.map(r => (
                    <li key={r} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <ShieldAlert className="size-4" />
                  <h3 className="text-sm font-semibold">Excluded Seller Risks (Retained)</h3>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                  {opportunity.excludedSellerRisks.map(r => (
                    <li key={r} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 border-t border-border/50 pt-2.5 text-[11px] text-muted-foreground">
                  Overdue receivables do not automatically trigger seller repurchase on non-recourse facilities. Recourse claims require contractual breach, dilution, dispute, or fraud.
                </p>
              </Card>
            </div>
          )}

          {tab === 'room' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-primary" />
                  <h2 className="text-base font-semibold">Bilateral Deal Room</h2>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-border/60 bg-white/70 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setMsgScope('external')}
                    className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'external' ? 'bg-primary text-white' : 'text-muted-foreground')}
                  >
                    Counterparty Visible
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

              <div className="space-y-2.5">
                {visibleMessages.map(m => (
                  <div
                    key={m.id}
                    className={cn(
                      'rounded-xl border p-3.5 text-xs',
                      m.scope === 'internal'
                        ? 'border-amber-500/30 bg-amber-500/8'
                        : 'border-border/60 bg-background/65',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{m.sender} · <span className="font-normal text-muted-foreground">{m.role}</span></span>
                      <span className="text-[10.5px] text-muted-foreground">{m.timestamp}</span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-foreground/90">{m.body}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={msgDraft}
                  onChange={e => setMsgDraft(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder={msgScope === 'internal' ? 'Add confidential internal desk note…' : 'Send question to counterparty structuring desk…'}
                  className="h-9 text-xs"
                />
                <Button size="sm" className="h-9 gap-1.5 rounded-xl px-4 text-xs" onClick={sendMessage}>
                  <Send className="size-3.5" /> Send
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Sticky Execution Panel */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="glass-card sticky top-24 space-y-4 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Execution Summary</p>
              <StatusBadge label={opportunity.status} tone="info" />
            </div>

            <div className="space-y-2 rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross Face Value</span>
                <span className="font-semibold tabular-nums">{formatMoneyExact(opportunity.faceValue, opportunity.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Advance ({opportunity.advanceRatePct}%)</span>
                <span className="tabular-nums">{formatMoneyExact((opportunity.faceValue * opportunity.advanceRatePct) / 100, opportunity.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount ({opportunity.discountRatePct}% p.a.)</span>
                <span className="tabular-nums text-muted-foreground">−{formatMoneyExact(opportunity.discountAmount, opportunity.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Other Fees</span>
                <span className="tabular-nums text-muted-foreground">−{formatMoneyExact(opportunity.otherFeesAmount, opportunity.currency)}</span>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2 text-sm font-semibold">
                <span>Initial Net Disbursed</span>
                <span className="text-primary tabular-nums">{formatMoneyExact(opportunity.netDisbursement, opportunity.currency)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Reserve Holdback ({opportunity.reserveHoldbackPct}%)</span>
                <span className="tabular-nums">{formatMoneyExact(opportunity.reserveHoldbackAmount, opportunity.currency)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Button className="h-10 w-full gap-1.5 rounded-xl text-xs font-semibold shadow-sm" onClick={() => setRfqOpen(true)}>
                <FileCheck2 className="size-4" /> Request Firm Quote / RFQ
              </Button>
              <Button variant="outline" className="h-9 w-full rounded-xl text-xs font-semibold" onClick={() => onNavigate('/otc/due-diligence')}>
                Open Diligence Checklist
              </Button>
            </div>

            <p className="text-[10.5px] leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Distinction Notice:</strong> {opportunity.distinction}. Legal ownership updates only upon deed execution and LRMS perfection.
            </p>
          </Card>
        </div>
      </div>

      {/* Submit RFQ Modal */}
      <Dialog open={rfqOpen} onOpenChange={v => !v && setRfqOpen(false)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">Request Firm Factoring / OTC Quote</DialogTitle>
            <DialogDescription className="text-xs">
              Confidential bilateral RFQ for <strong>{opportunity.drrId}</strong> routed to {opportunity.deskCounterparty}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Target Notional ({opportunity.currency})</Label>
                <Input value={rfqNotional} onChange={e => setRfqNotional(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Target Advance (%)</Label>
                <Input value={rfqAdvance} onChange={e => setRfqAdvance(e.target.value)} className="h-9 text-xs tabular-nums" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Target Discount / Price</Label>
                <Input value={rfqDiscount} onChange={e => setRfqDiscount(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Recourse Basis</Label>
                <Select value={rfqRecourse} onValueChange={v => setRfqRecourse(v as RecourseType)}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['Non-Recourse', 'Recourse', 'Limited Recourse', 'Participation'] as const).map(r => (
                      <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Conditions &amp; Endorsement Requirements</Label>
              <Textarea rows={3} value={rfqNotes} onChange={e => setRfqNotes(e.target.value)} placeholder="Specify credit insurer loss-payee, notice timing, or settlement rail…" className="text-xs" />
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setRfqOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSubmitRfq}>Submit Bilateral RFQ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
