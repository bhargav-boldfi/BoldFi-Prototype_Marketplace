import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  GitCompareArrows,
  Globe2,
  Lock,
  MessageSquare,
  Repeat2,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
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
import { GlassTabBar } from '../glass-tab-bar';
import {
  handleImgFallback,
  resolveAssetImage,
  StatusBadge,
} from '../ui-kit';
import type { FinancingStructure, PrimaryProposal } from './primary-data';

type DetailTab = 'overview' | 'drr' | 'evidence' | 'risk' | 'legal' | 'messages';

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'drr', label: 'DRR Record' },
  { id: 'evidence', label: 'Evidence Room' },
  { id: 'risk', label: 'Risk & Credit' },
  { id: 'legal', label: 'Legal' },
  { id: 'messages', label: 'Q&A & Notes' },
];

const PAYMENT_HISTORY = [
  { period: 'Q1', onTime: 100 },
  { period: 'Q2', onTime: 100 },
  { period: 'Q3', onTime: 96 },
  { period: 'Q4', onTime: 100 },
];

const RECONCILIATION_CHECKS = [
  { check: 'Invoice Total vs. Purchase Order', result: 'Matched (100%)', ok: true },
  { check: 'Delivery Quantity vs. Invoice Line Items', result: 'Matched (18 / 18)', ok: true },
  { check: 'Issuer Entity vs. Master Supply Contract', result: 'Verified Match', ok: true },
  { check: 'Duplicate Financing Registry Lookup', result: 'Zero Prior Claims', ok: true },
  { check: 'Debtor Direct Written Confirmation', result: 'Pending Notice', ok: false },
];

const LEGAL_CHECKLIST = [
  { item: 'Underlying commercial obligation validly created', ok: true },
  { item: 'Contracting parties accurately identified & KYB cleared', ok: true },
  { item: 'Performance / delivery obligations satisfied', ok: true },
  { item: 'Amount determinable with no unresolved set-off', ok: true },
  { item: 'Contractual assignment permitted under governing law', ok: true },
  { item: 'No competing liens or prior duplicate financing found', ok: true },
  { item: 'Debtor notification / acknowledgement package prepared', ok: false },
];

const RIGHTS_MODEL = [
  { right: 'Legal Ownership', meaning: 'Title recognized under applicable governing law & assignment deed.' },
  { right: 'Beneficial Interest', meaning: 'Economic claim to receivable collections and net recovery proceeds.' },
  { right: 'Security Interest', meaning: 'Registered charge or pledge securing repayment obligations.' },
  { right: 'Collection & Enforcement', meaning: 'Delegated authority to collect or enforce remedies upon default.' },
  { right: 'Token Representation', meaning: 'Digital ledger record mapping an authorized interest — never title itself.' },
];

export function PrimaryOpportunityDeepDive({
  opportunity,
  currentUser,
  saved,
  compared,
  onToggleSave,
  onToggleCompare,
  onSubmitProposal,
  onNavigate,
  onBack,
}: {
  opportunity: Opportunity;
  currentUser: InstitutionalUser;
  saved: boolean;
  compared: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onSubmitProposal: (proposal: PrimaryProposal) => void;
  onNavigate: (path: string) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<DetailTab>('overview');
  const [previewDoc, setPreviewDoc] = useState<EvidenceDoc | null>(null);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [accessRequested, setAccessRequested] = useState(false);
  const [msgScope, setMsgScope] = useState<'external' | 'internal'>('external');
  const [msgDraft, setMsgDraft] = useState('');
  const [messages, setMessages] = useState([
    {
      scope: 'external' as const,
      sender: opportunity.originator,
      at: '25 Dec · 14:20',
      text: 'All verified invoice schedules and acceptance proofs are uploaded in the Evidence Room. Happy to clarify assignment mechanics.',
    },
    {
      scope: 'internal' as const,
      sender: 'Credit Risk Desk',
      at: '25 Dec · 16:05',
      text: 'Private note: Obligor exposure remains within approved single-name threshold (4.8% vs 7.5% cap).',
    },
  ]);

  const fundedPct = opportunity.existingFinancing
    ? Math.round((opportunity.existingFinancing / opportunity.headlineAmount) * 100)
    : 0;
  const remaining = Math.max(0, opportunity.headlineAmount - (opportunity.existingFinancing ?? 0));

  const riskDimensions = [
    { label: 'Debtor Credit', score: opportunity.riskGrade === 'A-' ? 92 : 84, note: 'Strong payment history' },
    { label: 'Originator Ops', score: 88, note: 'Verified ERP controls' },
    { label: 'Fraud Signal', score: 96, note: opportunity.fraudProb ?? 'Low (1.4%)' },
    { label: 'Recovery Prob.', score: opportunity.recoveryProb ?? 92, note: 'Insurance / collateral' },
    { label: 'Country / Transfer', score: opportunity.jurisdiction === 'United Kingdom' ? 91 : 78, note: opportunity.jurisdiction },
    { label: 'Enforceability', score: opportunity.verification.legalReviewed ? 90 : 72, note: opportunity.governingLaw },
  ];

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
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to Primary Opportunities
      </button>

      {/* Two-Column Institutional Layout */}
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
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#041c4b]/82 via-[#041c4b]/22 to-transparent"
              />
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-2 text-white">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#041c4b]">
                    {opportunity.assetCategory}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#7df9e2]">
                    {opportunity.drrId}
                  </span>
                  {opportunity.tokenSymbol && (
                    <span className="rounded-full bg-black/45 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
                      {opportunity.tokenSymbol}
                    </span>
                  )}
                </div>
                <StatusBadge
                  label={opportunity.listingStatus}
                  tone="info"
                  className="bg-primary text-white ring-0"
                />
              </div>
            </div>

            <div className="p-6">
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[26px]">
                {opportunity.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {opportunity.summary}
              </p>

              {/* Contextual Deep-Dive Tabs */}
              <div className="mt-5 border-t border-border/60 pt-4">
                <GlassTabBar
                  layoutId="boldfi-primary-detail-tabs"
                  size="sm"
                  items={DETAIL_TABS.map(t => ({
                    id: t.id,
                    label: t.label,
                    active: tab === t.id,
                    onClick: () => setTab(t.id),
                  }))}
                />
              </div>
            </div>
          </Card>

          {/* OVERVIEW & STRUCTURE */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <h2 className="text-base font-semibold">Financing Structure &amp; Asset Economics</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Gross Face Value', value: formatMoney(opportunity.faceValue, opportunity.currency) },
                    { label: 'Financing Requested', value: formatMoney(opportunity.headlineAmount, opportunity.currency) },
                    { label: 'Advance Rate', value: opportunity.advanceRate ?? '80%' },
                    { label: `${opportunity.rateLabel} (${opportunity.pricingBasis})`, value: opportunity.indicativeRate },
                  ].map(m => (
                    <div key={m.label} className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                      <p className="text-[10px] font-medium text-muted-foreground">{m.label}</p>
                      <p className="mt-1 text-base font-semibold tabular-nums text-foreground">{m.value}</p>
                    </div>
                  ))}
                </div>

                <dl className="mt-5 grid gap-3 border-t border-border/60 pt-4 text-xs sm:grid-cols-2">
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Maturity Date</dt><dd className="font-semibold">{opportunity.maturityDate} ({opportunity.tenorDays}d)</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Repayment Source</dt><dd className="font-medium">Direct Obligor Collection Escrow</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Governing Law</dt><dd className="font-medium">{opportunity.governingLaw}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Dispute Status</dt><dd className="font-medium">{opportunity.disputeStatus}</dd></div>
                </dl>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="glass-card rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Originator / Seller</p>
                  <p className="mt-1.5 text-sm font-semibold">{opportunity.originator}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-muted-foreground">
                    <Globe2 className="size-3.5" /> {opportunity.jurisdiction}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <StatusBadge label="KYB Verified" tone="success" />
                    <StatusBadge label="AML Cleared" tone="success" />
                  </div>
                  <p className="mt-2.5 text-[10.5px] text-muted-foreground">
                    Verification confirms identity &amp; screening status — not a creditworthiness guarantee.
                  </p>
                </Card>

                <Card className="glass-card rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Obligor / Debtor</p>
                  <p className="mt-1.5 text-sm font-semibold">{opportunity.obligor}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-muted-foreground">
                    <Globe2 className="size-3.5" /> {opportunity.obligorCountry}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <StatusBadge label={`Risk ${opportunity.riskGrade}`} tone={opportunity.riskGrade.startsWith('A') ? 'success' : 'info'} />
                    <StatusBadge label="Active Payer" tone="info" />
                  </div>
                  <p className="mt-2.5 text-[10.5px] text-muted-foreground">
                    Security / Collateral: {opportunity.collateral}
                  </p>
                </Card>
              </div>

              <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <h2 className="mb-4 text-base font-semibold">Asset &amp; Listing Timeline</h2>
                <ol className="space-y-3">
                  {opportunity.timeline.map((ev, i) => (
                    <li key={i} className="flex gap-3 text-xs">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                      <div className="flex-1 rounded-xl border border-border/60 bg-background/65 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">{ev.title}</span>
                          <span className="text-[10.5px] tabular-nums text-muted-foreground">{ev.date}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {ev.note} — <span className="font-medium text-foreground">{ev.actor}</span>
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
            </div>
          )}

          {/* DRR CANONICAL RECORD */}
          {tab === 'drr' && (
            <div className="space-y-5">
              <Card className="glass-card space-y-5 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-primary">{opportunity.drrId} · Canonical Asset Record v2.1</p>
                    <h2 className="mt-0.5 text-base font-semibold">Digital Receivable Record</h2>
                  </div>
                  <StatusBadge label="DRR Status: Eligible" tone="success" />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: 'Duplicate Asset Check', value: 'Cleared — Unique' },
                    { label: 'Duplicate Financing', value: 'Zero Active Claims' },
                    { label: 'Current Legal Owner', value: opportunity.originator },
                    { label: 'Asset Currency', value: opportunity.currency },
                    { label: 'Digital Representation', value: opportunity.tokenSymbol ?? 'Off-chain Registry' },
                    { label: 'Prior Encumbrances', value: 'None Registered' },
                  ].map(row => (
                    <div key={row.label} className="rounded-xl border border-border/60 bg-background/65 p-3">
                      <p className="text-[10px] text-muted-foreground">{row.label}</p>
                      <p className="mt-0.5 font-semibold text-foreground">{row.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3.5 text-[11.5px] text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <p>
                    A digital token ({opportunity.tokenSymbol ?? 'DRR record'}) is a digital representation of defined rights — it is not the underlying legal asset itself. Legal rights arise strictly through executed contracts, assignments, and governing law.
                  </p>
                </div>
              </Card>

              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <h3 className="mb-3 text-sm font-semibold">Ownership Chain &amp; Event Audit History</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead>Event</TableHead>
                        <TableHead>Actor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {opportunity.timeline.map((ev, i) => (
                        <TableRow key={i}>
                          <TableCell className="text-[11px] tabular-nums text-muted-foreground">{ev.date}</TableCell>
                          <TableCell><StatusBadge label={ev.stage} tone="info" /></TableCell>
                          <TableCell className="text-xs font-medium">{ev.title}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{ev.actor}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
          )}

          {/* EVIDENCE ROOM */}
          {tab === 'evidence' && (
            <div className="space-y-5">
              <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="size-4 text-primary" />
                    <h2 className="text-base font-semibold">Evidence &amp; Verification Room</h2>
                  </div>
                  <StatusBadge label="Watermarked · Integrity Verified" tone="success" />
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Date / Size</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {opportunity.documents.map(doc => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {doc.confidential ? (
                                <Lock className="size-3.5 shrink-0 text-amber-600" />
                              ) : (
                                <FileCheck2 className="size-3.5 shrink-0 text-primary" />
                              )}
                              <span className="text-xs font-semibold">{doc.title}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{doc.type}</TableCell>
                          <TableCell className="text-[11px] text-muted-foreground">{doc.date} · {doc.size}</TableCell>
                          <TableCell>
                            <StatusBadge
                              label={doc.status}
                              tone={doc.status === 'Verified' ? 'success' : doc.status === 'Restricted' ? 'warning' : 'info'}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => setPreviewDoc(doc)}>
                              <Eye className="size-3" /> {doc.confidential && !accessRequested ? 'Request / View' : 'Preview'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                  <span className="text-muted-foreground">Integrity hashes checked against issuer submissions.</span>
                  <Button
                    size="xs"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => toast.success('Additional evidence request dispatched to originator.')}
                  >
                    Request Additional Evidence
                  </Button>
                </div>
              </Card>

              {/* Discrepancy & Cross-Check Reconciliation */}
              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <h3 className="mb-3 text-sm font-semibold">Cross-Document Discrepancy Checks</h3>
                <div className="space-y-2 text-xs">
                  {RECONCILIATION_CHECKS.map(r => (
                    <div key={r.check} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5">
                      <span>{r.check}</span>
                      <span className={cn('inline-flex items-center gap-1 font-semibold', r.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300')}>
                        {r.ok ? <CheckCircle2 className="size-3.5" /> : <Clock className="size-3.5" />}
                        {r.result}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* RISK & CREDIT INTELLIGENCE */}
          {tab === 'risk' && (
            <div className="space-y-5">
              <Card className="glass-card rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="size-4 text-primary" />
                    <h2 className="text-base font-semibold">Risk &amp; Credit Intelligence</h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                    <Sparkles className="size-3" /> Model Indicator · Not Credit Approval
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {riskDimensions.map(dim => (
                    <div key={dim.label} className="rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-muted-foreground">{dim.label}</span>
                        <span className="font-mono font-bold text-primary tabular-nums">{dim.score}/100</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${dim.score}%` }} />
                      </div>
                      <p className="mt-1.5 text-[10.5px] text-muted-foreground">{dim.note}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="grid gap-5 sm:grid-cols-2">
                <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                  <h3 className="mb-3 text-sm font-semibold">Debtor On-Time Settlement (%)</h3>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={PAYMENT_HISTORY} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                        <YAxis domain={[80, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={v => `${v ?? 0}%`} />
                        <Bar dataKey="onTime" name="On-Time %" fill="#0052ff" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="glass-card space-y-2.5 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                  <h3 className="text-sm font-semibold">Sensitivity &amp; Recovery Scenarios</h3>
                  {[
                    { name: 'Base Case (On-Time)', yield: opportunity.indicativeRate, loss: '0.0%', tone: 'success' as const },
                    { name: '+30 Day Payment Delay', yield: '6.8% eff.', loss: '0.0%', tone: 'warning' as const },
                    { name: 'Default (Insured / Coll.)', yield: 'Principal Recov.', loss: '1.2% est.', tone: 'info' as const },
                  ].map(s => (
                    <div key={s.name} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/65 p-3">
                      <div>
                        <p className="font-semibold text-foreground">{s.name}</p>
                        <p className="text-[10.5px] text-muted-foreground">Est. net loss: {s.loss}</p>
                      </div>
                      <StatusBadge label={s.yield} tone={s.tone} />
                    </div>
                  ))}
                </Card>
              </div>
            </div>
          )}

          {/* LEGAL & ENFORCEABILITY */}
          {tab === 'legal' && (
            <div className="space-y-5">
              <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Scale className="size-4 text-primary" />
                    <h2 className="text-base font-semibold">Legal &amp; Enforceability Review</h2>
                  </div>
                  <StatusBadge
                    label={opportunity.verification.legalReviewed ? 'Approved' : 'Conditional Review'}
                    tone={opportunity.verification.legalReviewed ? 'success' : 'warning'}
                  />
                </div>
                <div className="space-y-2 text-xs">
                  {LEGAL_CHECKLIST.map(row => (
                    <div key={row.item} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5">
                      <span>{row.item}</span>
                      {row.ok ? (
                        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="size-3.5" /> Cleared
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                          <Clock className="size-3.5" /> Pending
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="glass-card space-y-2.5 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
                <h3 className="text-sm font-semibold">Legal Rights Model Distinction</h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {RIGHTS_MODEL.map(r => (
                    <div key={r.right} className="rounded-xl border border-border/60 bg-background/65 p-3 text-xs">
                      <p className="font-semibold text-primary">{r.right}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{r.meaning}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* CONTEXTUAL Q&A & INTERNAL NOTES */}
          {tab === 'messages' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <MessageSquare className="size-4 text-primary" /> Contextual Communications
                </h2>
                <div className="inline-flex rounded-full border border-border/70 bg-background p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setMsgScope('external')}
                    className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'external' ? 'bg-primary text-white' : 'text-muted-foreground')}
                  >
                    Originator Q&amp;A
                  </button>
                  <button
                    type="button"
                    onClick={() => setMsgScope('internal')}
                    className={cn('rounded-full px-3 py-1 font-semibold', msgScope === 'internal' ? 'bg-amber-600 text-white' : 'text-muted-foreground')}
                  >
                    Internal Notes Only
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
                        msgScope === 'internal'
                          ? 'border-amber-500/30 bg-amber-500/[0.06]'
                          : 'border-border/60 bg-background/65',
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
                  placeholder={msgScope === 'internal' ? 'Add confidential internal credit note…' : 'Send clarification question to originator…'}
                  className="text-xs"
                />
                <Button size="sm" className="h-auto gap-1.5 rounded-xl px-4" onClick={sendMsg}>
                  <Send className="size-3.5" /> Send
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Sticky Contextual Action Panel */}
        <div className="lg:col-span-4">
          <div className="sticky top-[96px] space-y-4">
            <Card className="glass-panel rounded-2xl border border-white/85 p-5 shadow-[0_22px_50px_-24px_rgba(0,82,255,0.22)] dark:border-white/[0.12]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
                {opportunity.pricingBasis} Financing Terms
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatMoneyExact(opportunity.headlineAmount, opportunity.currency)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {opportunity.indicativeRate} · {opportunity.advanceRate ?? '80%'} advance
              </p>

              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Remaining Available</span>
                  <span className="font-semibold tabular-nums">{formatMoneyExact(remaining, opportunity.currency)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, fundedPct)}%` }} />
                </div>
              </div>

              <dl className="mt-4 space-y-2 border-y border-border/60 py-3.5 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Proposal Deadline</dt><dd className="font-semibold">{opportunity.deadline}</dd></div>
                {opportunity.minimumTicket && (
                  <div className="flex justify-between"><dt className="text-muted-foreground">Minimum Ticket</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(opportunity.minimumTicket, opportunity.currency)}</dd></div>
                )}
                <div className="flex justify-between"><dt className="text-muted-foreground">Maturity</dt><dd className="font-medium">{opportunity.maturityDate}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Acting As</dt><dd className="font-medium">{currentUser.institution}</dd></div>
              </dl>

              <div className="mt-4 space-y-2">
                <Button size="lg" className="h-10 w-full rounded-full text-xs font-semibold" onClick={() => setProposalOpen(true)}>
                  Submit Financing Proposal
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 w-full rounded-full text-xs font-semibold"
                  onClick={() => onNavigate('/marketplace/primary/diligence')}
                >
                  Open Due Diligence Workspace
                </Button>
                {opportunity.tokenSymbol && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-9 w-full gap-1.5 rounded-full text-xs font-semibold text-primary"
                    onClick={() => onNavigate(`/trade?symbol=${opportunity.tokenSymbol}`)}
                  >
                    <Repeat2 className="size-3.5" /> Trade {opportunity.tokenSymbol}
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
              <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="size-4 text-primary" /> Verification Scope
              </p>
              <div className="space-y-2">
                {[
                  { label: 'Institution KYB', ok: opportunity.verification.institutionVerified },
                  { label: 'Asset Existence', ok: opportunity.verification.assetVerified },
                  { label: 'Evidence Complete', ok: opportunity.verification.evidenceComplete },
                  { label: 'Legal Enforceability', ok: opportunity.verification.legalReviewed },
                  { label: 'AML & Sanctions', ok: opportunity.verification.amlCleared },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{row.label}</span>
                    {row.ok ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                        <Clock className="size-3.5" /> Pending
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Multi-Step Proposal Submission Modal */}
      <SubmitProposalWizardModal
        open={proposalOpen}
        opportunity={opportunity}
        currentUser={currentUser}
        onClose={() => setProposalOpen(false)}
        onSubmit={onSubmitProposal}
      />

      {/* Watermarked Document Preview / Request Access */}
      <Dialog open={!!previewDoc} onOpenChange={v => !v && setPreviewDoc(null)}>
        <DialogContent className="sm:max-w-lg">
          {previewDoc && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">{previewDoc.title}</DialogTitle>
                <DialogDescription className="text-xs">
                  {previewDoc.type} · {previewDoc.size} · Watermarked preview logged for {currentUser.name} ({currentUser.institution})
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-xl border border-border bg-muted/40 p-8 text-center text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/50">
                  CONFIDENTIAL · {currentUser.institution} · {opportunity.drrId}
                </p>
                <p className="mt-4 text-sm font-semibold">
                  {previewDoc.confidential && !accessRequested
                    ? 'Restricted Diligence Document'
                    : 'Verified Evidence Snapshot'}
                </p>
                <p className="mx-auto mt-1 max-w-sm text-[11px] text-muted-foreground">
                  {previewDoc.confidential && !accessRequested
                    ? 'Download disabled. Request confidential clearance to inspect full endorsed copy.'
                    : 'Document checksum and issuer authenticity verified in BoldFi Evidence Repository.'}
                </p>
                {previewDoc.confidential && !accessRequested && (
                  <Button
                    size="sm"
                    className="mt-4 rounded-full"
                    onClick={() => {
                      setAccessRequested(true);
                      toast.success('Access granted & confidentiality logged.');
                    }}
                  >
                    Acknowledge NDA &amp; Unlock Preview
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubmitProposalWizardModal({
  open,
  opportunity,
  currentUser,
  onClose,
  onSubmit,
}: {
  open: boolean;
  opportunity: Opportunity;
  currentUser: InstitutionalUser;
  onClose: () => void;
  onSubmit: (proposal: PrimaryProposal) => void;
}) {
  const [step, setStep] = useState(1);
  const [structure, setStructure] = useState<FinancingStructure>('Receivable Purchase');
  const [amount, setAmount] = useState(String(opportunity.minimumTicket ?? opportunity.headlineAmount));
  const [advanceRate, setAdvanceRate] = useState('85');
  const [pricingBasis, setPricingBasis] = useState<'Discount Rate' | 'Interest Rate (p.a.)' | 'Purchase Price'>('Discount Rate');
  const [rate, setRate] = useState('8.10% p.a.');
  const [arrFee, setArrFee] = useState('0.35');
  const [repayment, setRepayment] = useState<'Bullet' | 'Instalment' | 'Collection Waterfall'>('Collection Waterfall');
  const [approvalRef, setApprovalRef] = useState('IC-2026-441');
  const [conditions, setConditions] = useState('Debtor notification & direct credit insurance endorsement');
  const [authorityConfirmed, setAuthorityConfirmed] = useState(true);

  const amtNum = Math.max(0, Number(amount.replace(/[^0-9.]/g, '')) || 0);
  const feeNum = Number(arrFee) || 0;
  const netProceeds = Math.round(amtNum * (1 - feeNum / 100));

  const finish = () => {
    if (!authorityConfirmed) {
      toast.error('Confirm institutional authority before submitting.');
      return;
    }
    if (amtNum <= 0) {
      toast.error('Enter a valid proposed amount.');
      return;
    }
    const created: PrimaryProposal = {
      id: `PRP-2026-${320 + Math.floor(Math.random() * 500)}`,
      drrId: opportunity.drrId,
      opportunityTitle: opportunity.title,
      counterparty: opportunity.originator,
      institution: currentUser.institution,
      structure,
      currency: opportunity.currency,
      amount: amtNum,
      advanceRatePct: Number(advanceRate) || 80,
      pricingLabel: rate.trim() || opportunity.indicativeRate,
      pricingBasis,
      annualizedCostPct: 8.45,
      arrangementFeePct: feeNum,
      servicingFeePct: 0.1,
      tenorDays: opportunity.tenorDays || 90,
      repaymentStructure: repayment,
      security: opportunity.collateral,
      conditionsSummary: conditions.trim(),
      expectedFundingDate: '08 Jan 2027',
      validUntil: '15 Jan 2027',
      approvalStatus: 'Pending Credit',
      status: 'Submitted',
      version: 1,
      versions: [
        {
          version: 1,
          createdBy: currentUser.institution,
          createdAt: 'Just now',
          amount: amtNum,
          advanceRatePct: Number(advanceRate) || 80,
          pricingLabel: rate.trim() || opportunity.indicativeRate,
          pricingBasis,
          feesPct: feeNum + 0.1,
          tenorDays: opportunity.tenorDays || 90,
          changeReason: `Submitted with internal ref ${approvalRef || 'N/A'}.`,
        },
      ],
    };
    onSubmit(created);
    toast.success(`Proposal submitted (${created.id})`, {
      description: 'Routed to Credit Approval & Comparison under My Proposals.',
    });
    setStep(1);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-base">Submit Financing Proposal — {opportunity.drrId}</DialogTitle>
          <DialogDescription className="text-xs">
            Acting on behalf of <strong className="text-foreground">{currentUser.institution}</strong>. Step {step} of 3.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-1.5 pb-1">
          {['1. Structure & Pricing', '2. Repayment & Conditions', '3. Authority & Submit'].map((lbl, i) => (
            <div
              key={lbl}
              className={cn(
                'flex-1 rounded-full py-1 text-center text-[10.5px] font-semibold',
                step === i + 1
                  ? 'bg-primary text-white'
                  : step > i + 1
                    ? 'bg-emerald-500/15 text-emerald-700'
                    : 'bg-muted text-muted-foreground',
              )}
            >
              {lbl}
            </div>
          ))}
        </div>

        <div className="space-y-3 py-1 text-xs">
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Financing Structure</Label>
                  <Select value={structure} onValueChange={v => setStructure(v as FinancingStructure)}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(['Receivable Purchase', 'Factoring', 'Secured Lending', 'Assignment-Based Financing', 'Participation'] as const).map(s => (
                        <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Pricing Basis</Label>
                  <Select value={pricingBasis} onValueChange={v => setPricingBasis(v as 'Discount Rate' | 'Interest Rate (p.a.)' | 'Purchase Price')}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Discount Rate" className="text-xs">Discount Rate</SelectItem>
                      <SelectItem value="Interest Rate (p.a.)" className="text-xs">Interest Rate (p.a.)</SelectItem>
                      <SelectItem value="Purchase Price" className="text-xs">Purchase Price</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Amount ({opportunity.currency})</Label>
                  <Input value={amount} onChange={e => setAmount(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Advance Rate (%)</Label>
                  <Input value={advanceRate} onChange={e => setAdvanceRate(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Rate / Price</Label>
                  <Input value={rate} onChange={e => setRate(e.target.value)} className="h-9 text-xs" />
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Repayment Structure</Label>
                  <Select value={repayment} onValueChange={v => setRepayment(v as 'Bullet' | 'Instalment' | 'Collection Waterfall')}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Collection Waterfall" className="text-xs">Collection Waterfall</SelectItem>
                      <SelectItem value="Bullet" className="text-xs">Bullet at Maturity</SelectItem>
                      <SelectItem value="Instalment" className="text-xs">Instalment Schedule</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Arrangement Fee (%)</Label>
                  <Input value={arrFee} onChange={e => setArrFee(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Internal Credit Approval Reference</Label>
                <Input value={approvalRef} onChange={e => setApprovalRef(e.target.value)} className="h-9 font-mono text-xs" placeholder="IC-2026-441" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Conditions Precedent &amp; Covenants</Label>
                <Textarea rows={3} value={conditions} onChange={e => setConditions(e.target.value)} className="text-xs" />
              </div>
            </>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="space-y-2 rounded-xl border border-border/70 bg-muted/35 p-4">
                <div className="flex justify-between"><span className="text-muted-foreground">Structure</span><span className="font-semibold">{structure}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Proposed Commitment</span><span className="font-semibold tabular-nums">{formatMoneyExact(amtNum, opportunity.currency)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Estimated Net Proceeds</span><span className="font-semibold text-primary tabular-nums">{formatMoneyExact(netProceeds, opportunity.currency)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Pricing ({pricingBasis})</span><span className="font-semibold">{rate}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Internal Approval Ref</span><span className="font-mono font-medium">{approvalRef || 'Pending'}</span></div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/[0.04] p-3 text-[11px]">
                <input
                  type="checkbox"
                  checked={authorityConfirmed}
                  onChange={e => setAuthorityConfirmed(e.target.checked)}
                  className="mt-0.5 size-4 accent-[#0052ff]"
                />
                <span>
                  I confirm I am acting on behalf of <strong>{currentUser.institution}</strong> within approved mandate &amp; delegated authority limits. Acceptance in principle remains subject to legal agreements and reconciled DvP settlement.
                </span>
              </label>
            </div>
          )}
        </div>

        <DialogFooter>
          {step > 1 ? (
            <Button size="sm" variant="outline" onClick={() => setStep(s => s - 1)}>Back</Button>
          ) : (
            <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          )}
          {step < 3 ? (
            <Button size="sm" onClick={() => setStep(s => s + 1)}>Continue</Button>
          ) : (
            <Button size="sm" disabled={!authorityConfirmed} onClick={finish}>Authorize &amp; Submit</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
