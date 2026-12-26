import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  GitCompareArrows,
  Lock,
  MessageSquare,
  Repeat2,
  Scale,
  Send,
  ShieldCheck,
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
import {
  formatMoney,
  formatMoneyExact,
  type EvidenceDoc,
  type InstitutionalUser,
  type Opportunity,
} from '../types';
import { handleImgFallback, resolveAssetImage, StatusBadge } from '../ui-kit';
import { POSITION_META_MAP, type SecondaryOffer } from './secondary-data';

type DetailTab = 'overview' | 'lineage' | 'intelligence' | 'legal' | 'documents' | 'messages';

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Position Overview' },
  { id: 'lineage', label: 'DRR & Lineage' },
  { id: 'intelligence', label: 'Intelligence & Scenarios' },
  { id: 'legal', label: 'Legal Rights Matrix' },
  { id: 'documents', label: 'Documents' },
  { id: 'messages', label: 'Q&A & Notes' },
];

const LINEAGE_STEPS = [
  'Underlying Commercial Transaction',
  'Payment Obligation',
  'Digital Receivable Record (DRR)',
  'Primary Financing Transaction',
  'Investment Position',
  'Secondary Listing',
  'Secondary Transfer',
];

export function SecondaryPositionDeepDive({
  opportunity,
  currentUser,
  saved,
  compared,
  onToggleSave,
  onToggleCompare,
  onSubmitOffer,
  onNavigate,
  onBack,
}: {
  opportunity: Opportunity;
  currentUser: InstitutionalUser;
  saved: boolean;
  compared: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onSubmitOffer: (offer: SecondaryOffer) => void;
  onNavigate: (path: string) => void;
  onBack: () => void;
}) {
  const meta = POSITION_META_MAP[opportunity.drrId] ?? POSITION_META_MAP['DRR-2026-74109'];
  const [tab, setTab] = useState<DetailTab>('overview');
  const [offerOpen, setOfferOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<EvidenceDoc | null>(null);
  const [msgScope, setMsgScope] = useState<'external' | 'internal'>('external');
  const [msgDraft, setMsgDraft] = useState('');
  const [messages, setMessages] = useState([
    { scope: 'external' as const, sender: meta.seller, at: '25 Dec · 13:10', text: 'Current servicer balance statement and trust deed extract are available under Documents.' },
    { scope: 'internal' as const, sender: 'Secondary Desk', at: '25 Dec · 16:40', text: 'Private note: Clean price at 96.5% yields attractive short-duration carry vs. primary equivalent.' },
  ]);

  const sendMsg = () => {
    if (!msgDraft.trim()) return;
    setMessages(prev => [...prev, { scope: msgScope, sender: currentUser.name, at: 'Just now', text: msgDraft.trim() }]);
    setMsgDraft('');
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to Discover Positions
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Editorial Header Card */}
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 p-0 dark:border-white/[0.11]">
            <div className="relative h-56 w-full overflow-hidden bg-[#0a1a3a]">
              <img
                src={resolveAssetImage(opportunity.image)}
                alt={opportunity.title}
                onError={handleImgFallback}
                className="size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041c4b]/84 via-[#041c4b]/22 to-transparent" />
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-2 text-white">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#041c4b]">
                    {meta.positionType}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#7df9e2]">{meta.positionId}</span>
                  {opportunity.tokenSymbol && (
                    <span className="rounded-full bg-black/45 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
                      {opportunity.tokenSymbol}
                    </span>
                  )}
                </div>
                <StatusBadge label={meta.transferability} tone={meta.transferability === 'Transferable' ? 'success' : 'warning'} className="bg-white/95 text-[#041c4b]" />
              </div>
            </div>

            <div className="p-6">
              <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-[26px]">{opportunity.title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{opportunity.summary}</p>

              <div className="mt-5 flex gap-1.5 overflow-x-auto border-t border-border/60 pt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {TABS.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={cn(
                      'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      tab === t.id ? 'bg-primary text-white shadow-xs' : 'bg-muted/70 text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <h2 className="text-base font-semibold">Position Economics &amp; Clean/Dirty Pricing</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Outstanding Principal', value: formatMoney(meta.outstandingPrincipal, opportunity.currency) },
                    { label: 'Transferable Amount', value: formatMoney(meta.transferableAmount, opportunity.currency) },
                    { label: 'Clean Price (% Par)', value: `${meta.cleanPricePct.toFixed(2)}%` },
                    { label: 'Dirty Price (% Par)', value: `${meta.dirtyPricePct.toFixed(2)}%` },
                  ].map(m => (
                    <div key={m.label} className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                      <p className="text-[10px] font-medium text-muted-foreground">{m.label}</p>
                      <p className="mt-1 text-base font-semibold tabular-nums">{m.value}</p>
                    </div>
                  ))}
                </div>

                <dl className="mt-5 grid gap-3 border-t border-border/60 pt-4 text-xs sm:grid-cols-2">
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Seller / Holder</dt><dd className="font-semibold">{meta.seller}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Original Funded</dt><dd className="tabular-nums">{formatMoneyExact(meta.originalFunded, opportunity.currency)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Accrued Interest</dt><dd className="tabular-nums">{formatMoneyExact(meta.accruedInterest, opportunity.currency)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Repayments Received</dt><dd className="tabular-nums">{formatMoneyExact(meta.repaymentsReceived, opportunity.currency)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Transfer Mechanism</dt><dd className="font-medium text-primary">{meta.transferMechanism}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Servicer / Trustee</dt><dd className="font-medium">{meta.servicer}</dd></div>
                </dl>
              </Card>
            </div>
          )}

          {/* DRR & 7-STEP LINEAGE */}
          {tab === 'lineage' && (
            <Card className="glass-card space-y-5 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <div>
                <p className="font-mono text-xs font-bold text-primary">{meta.drrId} · Original Txn {meta.originalTxnId}</p>
                <h2 className="mt-0.5 text-base font-semibold">Canonical Position-to-DRR Relationship</h2>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                {LINEAGE_STEPS.map((step, idx) => (
                  <div key={step} className="flex w-full max-w-md flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        'w-full rounded-xl border px-4 py-2.5 text-center font-semibold',
                        idx === 4 || idx === 5
                          ? 'border-primary/40 bg-primary/10 text-primary'
                          : 'border-border/70 bg-background/65 text-foreground',
                      )}
                    >
                      {step}
                    </div>
                    {idx < LINEAGE_STEPS.length - 1 && <ArrowDown className="size-3.5 text-muted-foreground" />}
                  </div>
                ))}
              </div>

              <div className="grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-3">
                {[
                  { label: 'Duplicate Sale Check', value: 'Cleared — No Conflicts' },
                  { label: 'Partial Transfer Cap', value: `${meta.transferPct}% (${formatMoney(meta.transferableAmount, opportunity.currency)})` },
                  { label: 'Trustee Holder', value: meta.trustee },
                ].map(r => (
                  <div key={r.label} className="rounded-xl border border-border/60 bg-background/65 p-3">
                    <p className="text-[10px] text-muted-foreground">{r.label}</p>
                    <p className="mt-0.5 font-semibold">{r.value}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* INTELLIGENCE & 6-CASE SCENARIO ANALYSIS */}
          {tab === 'intelligence' && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  { label: 'Current Yield', value: `${meta.currentYieldPct.toFixed(1)}%`, basis: 'Indicative' },
                  { label: 'Expected YTM', value: `${meta.expectedYtmPct.toFixed(1)}%`, basis: 'Modelled' },
                  { label: 'Est. IRR', value: `${meta.irrPct.toFixed(1)}%`, basis: 'Modelled' },
                  { label: 'Money Multiple', value: meta.moneyMultiple, basis: 'Modelled' },
                ].map(k => (
                  <Card key={k.label} className="glass-card rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
                    <p className="text-[10px] text-muted-foreground">{k.label} ({k.basis})</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-primary">{k.value}</p>
                  </Card>
                ))}
              </div>

              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <h3 className="mb-3 text-sm font-semibold">Projected Remaining Cash Flows ({opportunity.currency})</h3>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={meta.cashFlows} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="principal" name="Principal" fill="#0052ff" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="interest" name="Interest" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
                <div className="border-b border-border/60 px-5 py-3.5">
                  <h3 className="text-sm font-semibold">6-Case Scenario Analysis</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Scenario</TableHead>
                        <TableHead>Assumption</TableHead>
                        <TableHead className="text-right">Est. Yield</TableHead>
                        <TableHead className="text-right">Net Recovery</TableHead>
                        <TableHead>Basis</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {meta.scenarios.map(s => (
                        <TableRow key={s.scenario}>
                          <TableCell className="text-xs font-semibold">{s.scenario}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{s.assumption}</TableCell>
                          <TableCell className={cn('text-right text-xs font-semibold tabular-nums', s.expectedYieldPct < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300')}>
                            {s.expectedYieldPct.toFixed(1)}%
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">{s.netRecoveryPct}%</TableCell>
                          <TableCell><StatusBadge label={s.basis} tone={s.basis === 'Contractual' ? 'success' : 'info'} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
          )}

          {/* LEGAL RIGHTS TRANSFER MATRIX */}
          {tab === 'legal' && (
            <div className="space-y-5">
              <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Scale className="size-4 text-primary" />
                    <h2 className="text-base font-semibold">Legal Rights Transfer Matrix</h2>
                  </div>
                  <StatusBadge label={meta.transferMechanism} tone="info" />
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Right / Interest</TableHead>
                        <TableHead>Seller Holds</TableHead>
                        <TableHead>Buyer Receives</TableHead>
                        <TableHead>Transfer Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {meta.rightsMatrix.map(row => (
                        <TableRow key={row.right}>
                          <TableCell className="text-xs font-semibold">{row.right}</TableCell>
                          <TableCell>
                            <StatusBadge label={row.sellerHolds ? 'Yes' : 'No'} tone={row.sellerHolds ? 'success' : 'neutral'} />
                          </TableCell>
                          <TableCell>
                            <StatusBadge label={row.buyerReceives ? 'Yes' : 'No'} tone={row.buyerReceives ? 'info' : 'neutral'} />
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{row.transferAction}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>

              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3.5 text-xs text-amber-800 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>
                  Transfer of a tokenised representation alone does not constitute legal assignment of the underlying receivable unless executed alongside the approved transfer certificate and governing-law requirements.
                </p>
              </div>
            </div>
          )}

          {/* DOCUMENTS */}
          {tab === 'documents' && (
            <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Secondary Evidence &amp; Transfer Documents</h2>
                <StatusBadge label="Watermarked" tone="info" />
              </div>
              {opportunity.documents.map(doc => (
                <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    {doc.confidential ? <Lock className="size-4 text-amber-600" /> : <FileCheck2 className="size-4 text-primary" />}
                    <div>
                      <p className="font-semibold">{doc.title}</p>
                      <p className="text-[11px] text-muted-foreground">{doc.type} · {doc.size} · {doc.date}</p>
                    </div>
                  </div>
                  <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => setPreviewDoc(doc)}>
                    <Eye className="size-3" /> Preview
                  </Button>
                </div>
              ))}
            </Card>
          )}

          {/* Q&A & NOTES */}
          {tab === 'messages' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <MessageSquare className="size-4 text-primary" /> Contextual Communications
                </h2>
                <div className="inline-flex rounded-full border border-border/70 bg-background p-0.5 text-[11px]">
                  <button type="button" onClick={() => setMsgScope('external')} className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'external' ? 'bg-primary text-white' : 'text-muted-foreground')}>Seller Q&amp;A</button>
                  <button type="button" onClick={() => setMsgScope('internal')} className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'internal' ? 'bg-amber-600 text-white' : 'text-muted-foreground')}>Internal Only</button>
                </div>
              </div>
              <div className="space-y-2">
                {messages.filter(m => m.scope === msgScope).map((m, i) => (
                  <div key={i} className={cn('rounded-xl border p-3.5 text-xs', msgScope === 'internal' ? 'border-amber-500/30 bg-amber-500/[0.06]' : 'border-border/60 bg-background/65')}>
                    <div className="flex justify-between text-[10.5px] text-muted-foreground"><span className="font-semibold text-foreground">{m.sender}</span><span>{m.at}</span></div>
                    <p className="mt-1">{m.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Textarea rows={2} value={msgDraft} onChange={e => setMsgDraft(e.target.value)} placeholder="Ask seller or log internal credit note…" className="text-xs" />
                <Button size="sm" className="h-auto gap-1.5 rounded-xl px-4" onClick={sendMsg}><Send className="size-3.5" /> Send</Button>
              </div>
            </Card>
          )}
        </div>

        {/* Sticky Purchase Action Panel */}
        <div className="lg:col-span-4">
          <div className="sticky top-[96px] space-y-4">
            <Card className="glass-panel rounded-2xl border border-white/85 p-5 shadow-[0_22px_50px_-24px_rgba(0,82,255,0.22)] dark:border-white/[0.12]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
                {meta.listingType} Asking Price
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {formatMoneyExact(meta.askingPrice, opportunity.currency)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {meta.cleanPricePct.toFixed(2)}% clean · <strong className="text-primary">{meta.expectedYtmPct.toFixed(1)}% YTM</strong>
              </p>

              <dl className="mt-4 space-y-2 border-y border-border/60 py-3.5 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Discount to Principal</dt><dd className="font-semibold text-emerald-700 dark:text-emerald-300">−{meta.discountPct.toFixed(1)}%</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Remaining Tenor</dt><dd className="font-semibold">{meta.remainingTenorDays} days</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Transferability</dt><dd className="font-semibold">{meta.transferability}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Buyer Status</dt><dd className="font-semibold text-emerald-700 dark:text-emerald-300">Qualified</dd></div>
              </dl>

              <div className="mt-4 space-y-2">
                <Button size="lg" className="h-10 w-full rounded-full text-xs font-semibold" onClick={() => setOfferOpen(true)}>
                  Submit Purchase Offer
                </Button>
                {opportunity.tokenSymbol && (
                  <Button size="sm" variant="outline" className="h-9 w-full gap-1.5 rounded-full text-xs font-semibold" onClick={() => onNavigate(`/trade?symbol=${opportunity.tokenSymbol}`)}>
                    <Repeat2 className="size-3.5 text-primary" /> Open Order Book ({opportunity.tokenSymbol})
                  </Button>
                )}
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
              <p className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="size-4 text-primary" /> Custody &amp; Servicing
              </p>
              <dl className="space-y-2 text-[11.5px]">
                <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Trustee</dt><dd className="font-medium text-right">{meta.trustee}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Custodian</dt><dd className="font-medium text-right">{meta.custodian}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Servicer</dt><dd className="font-medium text-right">{meta.servicer}</dd></div>
              </dl>
              <p className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-3.5" /> Balance reconciled against servicer ledger
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Purchase Offer Wizard Modal */}
      <SubmitSecondaryOfferModal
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
                <DialogDescription className="text-xs">{previewDoc.type} · {previewDoc.size} · Logged for {currentUser.institution}</DialogDescription>
              </DialogHeader>
              <div className="rounded-xl border border-border bg-muted/40 p-8 text-center text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/50">CONFIDENTIAL · {currentUser.institution} · {meta.positionId}</p>
                <p className="mt-3 text-sm font-semibold">Verified Secondary Transfer Document</p>
                <p className="mt-1 text-[11px] text-muted-foreground">Integrity hash verified inside BoldFi Evidence Repository.</p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubmitSecondaryOfferModal({
  open,
  opportunity,
  meta,
  currentUser,
  onClose,
  onSubmit,
}: {
  open: boolean;
  opportunity: Opportunity;
  meta: typeof POSITION_META_MAP[string];
  currentUser: InstitutionalUser;
  onClose: () => void;
  onSubmit: (offer: SecondaryOffer) => void;
}) {
  const [acqAmount, setAcqAmount] = useState(String(Math.round(meta.transferableAmount * 0.5)));
  const [pricePct, setPricePct] = useState(String(meta.cleanPricePct));
  const [accruedTreatment, setAccruedTreatment] = useState<'Included' | 'Excluded' | 'Settled Separately'>('Settled Separately');
  const [settlementDate, setSettlementDate] = useState('04 Jan 2027');
  const [notes, setNotes] = useState('');

  const amtNum = Math.max(0, Number(acqAmount.replace(/[^0-9.]/g, '')) || 0);
  const pctNum = Math.max(1, Math.min(120, Number(pricePct) || meta.cleanPricePct));
  const purchasePrice = Math.round((amtNum * pctNum) / 100);
  const sharePct = Math.round((amtNum / meta.transferableAmount) * 1000) / 10;
  const accruedShare = accruedTreatment === 'Settled Separately' ? Math.round((meta.accruedInterest * amtNum) / meta.transferableAmount) : 0;
  const fees = Math.round(purchasePrice * 0.0025);
  const netSeller = purchasePrice + accruedShare - fees;

  const submit = () => {
    if (amtNum <= 0 || amtNum > meta.transferableAmount) {
      toast.error(`Acquisition amount must be between 1 and ${formatMoneyExact(meta.transferableAmount, opportunity.currency)}.`);
      return;
    }
    const created: SecondaryOffer = {
      id: `SOF-${820 + Math.floor(Math.random() * 150)}`,
      listingId: meta.listingId,
      positionId: meta.positionId,
      drrId: meta.drrId,
      buyerInstitution: currentUser.institution,
      buyerType: 'Investment Fund',
      currency: opportunity.currency,
      acquisitionAmount: amtNum,
      positionPct: sharePct,
      purchasePrice,
      discountPct: Number((100 - pctNum).toFixed(1)),
      accruedTreatment,
      feesAndDeductions: fees,
      netSellerProceeds: netSeller,
      settlementDate,
      buyerQualification: 'Qualified',
      approvalStatus: 'Approved',
      legalConditions: `${meta.transferMechanism} · DvP escrow wallet`,
      scoreTotal: 92,
      status: 'Submitted',
      version: 1,
      versions: [
        { version: 1, submittedBy: currentUser.institution, submittedAt: 'Just now', amount: amtNum, purchasePrice, accruedTreatment, note: notes.trim() || 'Secondary purchase offer submitted.' },
      ],
    };
    onSubmit(created);
    toast.success(`Purchase offer submitted (${created.id})`);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Submit Purchase Offer — {meta.positionId}</DialogTitle>
          <DialogDescription className="text-xs">
            Available transferable principal: {formatMoneyExact(meta.transferableAmount, opportunity.currency)} · {meta.transferMechanism}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Acquisition Principal ({opportunity.currency})</Label>
              <Input value={acqAmount} onChange={e => setAcqAmount(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Clean Price (% Par)</Label>
              <Input value={pricePct} onChange={e => setPricePct(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Accrued Interest Treatment</Label>
              <Select value={accruedTreatment} onValueChange={v => setAccruedTreatment(v as 'Included' | 'Excluded' | 'Settled Separately')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Settled Separately" className="text-xs">Settled Separately</SelectItem>
                  <SelectItem value="Included" className="text-xs">Included (Dirty)</SelectItem>
                  <SelectItem value="Excluded" className="text-xs">Excluded</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Target Settlement Date</Label>
              <Input value={settlementDate} onChange={e => setSettlementDate(e.target.value)} className="h-9 text-xs" />
            </div>
          </div>
          <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/35 p-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Share of Listing</span><span className="font-semibold">{sharePct}%</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Purchase Consideration</span><span className="font-semibold tabular-nums">{formatMoneyExact(purchasePrice, opportunity.currency)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Net Seller Proceeds (est.)</span><span className="font-semibold text-primary tabular-nums">{formatMoneyExact(netSeller, opportunity.currency)}</span></div>
          </div>
          <Textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Settlement rail notes or diligence conditions…" className="text-xs" />
          <p className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
            <Clock className="size-3.5 text-primary" /> Offer remains subject to seller authorization, required consents, and TSAS closing.
          </p>
        </div>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={submit}>Submit Purchase Offer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
