import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Download,
  FileSignature,
  GitCompareArrows,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  MessageSquare,
  Repeat2,
  ShieldCheck,
  SlidersHorizontal,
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
import { formatMoney, formatMoneyExact } from '../types';
import { StatusBadge } from '../ui-kit';
import type {
  AgreementRecord,
  AllocationEntry,
  ConditionPrecedent,
  CreditApprovalCase,
  DiligenceItem,
  FundingInstruction,
  PortfolioPosition,
  PrimaryProposal,
} from './primary-data';

function toUsdEq(amount: number, currency: 'USD' | 'EUR' | 'GBP'): number {
  const fx = currency === 'EUR' ? 1.09 : currency === 'GBP' ? 1.27 : 1;
  return amount * fx;
}

/* ── 1. PROPOSALS, COMPARISON & NEGOTIATION ───────────────────────────────── */
export function PrimaryProposalsView({
  proposals,
  onUpdateProposal,
  onOpenDrr,
}: {
  proposals: PrimaryProposal[];
  onUpdateProposal: (p: PrimaryProposal) => void;
  onOpenDrr: (drrId: string) => void;
}) {
  const [compareOpen, setCompareOpen] = useState(false);
  const [negotiateTarget, setNegotiateTarget] = useState<PrimaryProposal | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PrimaryProposal | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [counterRate, setCounterRate] = useState('');
  const [counterAdvance, setCounterAdvance] = useState('');
  const [counterReason, setCounterReason] = useState('');

  const openNegotiate = (p: PrimaryProposal) => {
    setNegotiateTarget(p);
    setCounterRate(p.pricingLabel);
    setCounterAdvance(String(p.advanceRatePct));
    setCounterReason('');
  };

  const submitCounter = () => {
    if (!negotiateTarget) return;
    const nextVersion = negotiateTarget.version + 1;
    const updated: PrimaryProposal = {
      ...negotiateTarget,
      version: nextVersion,
      pricingLabel: counterRate.trim() || negotiateTarget.pricingLabel,
      advanceRatePct: Number(counterAdvance) || negotiateTarget.advanceRatePct,
      status: 'Negotiation',
      versions: [
        ...negotiateTarget.versions,
        {
          version: nextVersion,
          createdBy: 'Horizon Credit Fund',
          createdAt: 'Just now',
          amount: negotiateTarget.amount,
          advanceRatePct: Number(counterAdvance) || negotiateTarget.advanceRatePct,
          pricingLabel: counterRate.trim() || negotiateTarget.pricingLabel,
          pricingBasis: negotiateTarget.pricingBasis,
          feesPct: negotiateTarget.arrangementFeePct + negotiateTarget.servicingFeePct,
          tenorDays: negotiateTarget.tenorDays,
          changeReason: counterReason.trim() || 'Commercial counterproposal submitted.',
        },
      ],
    };
    onUpdateProposal(updated);
    setNegotiateTarget(null);
    toast.success(`Counterproposal v${nextVersion} recorded`, {
      description: 'Previous proposal terms remain preserved in version history.',
    });
  };

  const confirmReject = () => {
    if (!rejectTarget) return;
    onUpdateProposal({ ...rejectTarget, status: 'Rejected' });
    toast.info(`Proposal ${rejectTarget.id} rejected`, {
      description: rejectReason.trim() || 'Rejection reason logged in audit history.',
    });
    setRejectTarget(null);
    setRejectReason('');
  };

  const exportComparisonCsv = () => {
    const header = ['Proposal ID', 'DRR', 'Institution', 'Structure', 'Currency', 'Amount', 'Advance %', 'Contractual Rate', 'Pricing Basis', 'Annualized Cost %', 'Tenor (d)', 'Status'];
    const rows = proposals.slice(0, 3).map(p => [
      p.id, p.drrId, `"${p.institution}"`, p.structure, p.currency, String(p.amount),
      String(p.advanceRatePct), p.pricingLabel, p.pricingBasis, String(p.annualizedCostPct),
      String(p.tenorDays), p.status,
    ]);
    const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'boldfi-primary-proposal-comparison.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Comparison report exported to CSV.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">My Proposals &amp; Negotiations</h2>
          <p className="text-xs text-muted-foreground">
            Compare contractual pricing bases side-by-side and negotiate versioned commercial terms before legal execution.
          </p>
        </div>
        <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setCompareOpen(true)}>
          <GitCompareArrows className="size-3.5 text-primary" /> Compare Proposals ({Math.min(3, proposals.length)})
        </Button>
      </div>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proposal / DRR</TableHead>
                <TableHead>Institution &amp; Structure</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Pricing Basis</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Approval</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {proposals.map(p => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold">{p.id}</p>
                    <button type="button" onClick={() => onOpenDrr(p.drrId)} className="font-mono text-[10.5px] text-primary hover:underline">
                      {p.drrId}
                    </button>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold">{p.institution}</p>
                    <p className="text-[11px] text-muted-foreground">{p.structure} · {p.advanceRatePct}% adv.</p>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">
                    {formatMoneyExact(p.amount, p.currency)}
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-semibold text-primary">{p.pricingLabel}</p>
                    <p className="text-[10.5px] text-muted-foreground">{p.pricingBasis}</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">v{p.version}</TableCell>
                  <TableCell>
                    <StatusBadge label={p.approvalStatus} tone={p.approvalStatus === 'Approved' ? 'success' : 'warning'} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      label={p.status}
                      tone={
                        p.status === 'Accepted in Principle'
                          ? 'success'
                          : p.status === 'Rejected'
                            ? 'danger'
                            : p.status === 'Negotiation'
                              ? 'warning'
                              : 'info'
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      {p.status !== 'Rejected' && (
                        <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => openNegotiate(p)}>
                          <MessageSquare className="size-3" /> Negotiate
                        </Button>
                      )}
                      {p.status !== 'Accepted in Principle' && p.status !== 'Rejected' && (
                        <>
                          <Button
                            size="xs"
                            className="rounded-full"
                            onClick={() => {
                              onUpdateProposal({ ...p, status: 'Accepted in Principle' });
                              toast.success(`${p.id} accepted in principle`, {
                                description: 'Subject to credit approval, executed agreements, and reconciled DvP funding.',
                              });
                            }}
                          >
                            Accept
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            className="rounded-full text-rose-600 hover:text-rose-700"
                            onClick={() => setRejectTarget(p)}
                          >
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

      {/* Side-by-Side Normalized Comparison Dialog */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <div className="flex flex-wrap items-start justify-between gap-2 pr-6">
              <div>
                <DialogTitle className="text-base">Normalized Proposal Comparison</DialogTitle>
                <DialogDescription className="text-xs">
                  Original contractual pricing bases are preserved alongside indicative annualized cost estimates.
                </DialogDescription>
              </div>
              <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={exportComparisonCsv}>
                <Download className="size-3" /> Export CSV
              </Button>
            </div>
          </DialogHeader>
          <div className="grid gap-3 md:grid-cols-3">
            {proposals.slice(0, 3).map(p => {
              const feeTotal = Math.round((p.amount * (p.arrangementFeePct + p.servicingFeePct)) / 100);
              return (
                <Card key={p.id} className="space-y-2.5 rounded-xl border p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-bold text-primary">{p.id}</span>
                    {p.preferred && <StatusBadge label="Preferred" tone="success" />}
                  </div>
                  <p className="text-sm font-semibold">{p.institution}</p>
                  <dl className="space-y-1.5 border-t border-border/60 pt-2 text-[11px]">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Structure</dt><dd className="font-medium">{p.structure}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Gross Amount</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(p.amount, p.currency)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Advance Rate</dt><dd className="font-semibold">{p.advanceRatePct}%</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Contractual Rate</dt><dd className="font-semibold text-primary">{p.pricingLabel}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Pricing Basis</dt><dd>{p.pricingBasis}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Est. Fees</dt><dd className="tabular-nums">{formatMoneyExact(feeTotal, p.currency)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Annualized Cost</dt><dd className="font-semibold tabular-nums">{p.annualizedCostPct.toFixed(2)}%</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Tenor</dt><dd>{p.tenorDays} days</dd></div>
                  </dl>
                  <p className="rounded-lg bg-muted/50 p-2 text-[10.5px] text-muted-foreground">{p.conditionsSummary}</p>
                </Card>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Versioned Negotiation Dialog */}
      <Dialog open={!!negotiateTarget} onOpenChange={v => !v && setNegotiateTarget(null)}>
        <DialogContent className="sm:max-w-lg">
          {negotiateTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">Negotiation Workspace — {negotiateTarget.id}</DialogTitle>
                <DialogDescription className="text-xs">
                  Creates version {negotiateTarget.version + 1} while preserving every prior revision.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/35 px-3 py-2 text-[11px] text-muted-foreground">
                  <Lock className="size-3.5 shrink-0 text-primary" />
                  <span>
                    Locked fields: DRR (<strong className="font-mono">{negotiateTarget.drrId}</strong>), currency ({negotiateTarget.currency}), and legal governing law.
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Counter Rate / Price</Label>
                    <Input value={counterRate} onChange={e => setCounterRate(e.target.value)} className="h-9 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Advance Rate (%)</Label>
                    <Input value={counterAdvance} onChange={e => setCounterAdvance(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Change Rationale</Label>
                  <Textarea rows={2} value={counterReason} onChange={e => setCounterReason(e.target.value)} placeholder="Explain requested adjustment…" className="text-xs" />
                </div>

                <div className="space-y-1.5 border-t border-border/60 pt-3">
                  <p className="text-[11px] font-semibold">Version Audit History</p>
                  <div className="max-h-36 space-y-1.5 overflow-y-auto">
                    {negotiateTarget.versions.map(v => (
                      <div key={v.version} className="rounded-lg bg-muted/45 px-3 py-2 text-[11px]">
                        <div className="flex justify-between font-semibold">
                          <span>v{v.version} · {v.createdBy}</span>
                          <span className="text-muted-foreground">{v.createdAt}</span>
                        </div>
                        <p className="text-muted-foreground">{v.pricingLabel} · {v.advanceRatePct}% adv. — {v.changeReason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button size="sm" variant="outline" onClick={() => setNegotiateTarget(null)}>Cancel</Button>
                <Button size="sm" onClick={submitCounter}>Send Counterproposal</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Proposal Reason Dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={v => !v && setRejectTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Reject Proposal — {rejectTarget?.id}</DialogTitle>
            <DialogDescription className="text-xs">Provide a reason for audit &amp; counterparty feedback.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="e.g. Pricing exceeds approved cost of capital threshold…" className="text-xs" />
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={confirmReject}>Confirm Rejection</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 2. DUE DILIGENCE, SENSITIVITY & CREDIT APPROVALS ─────────────────────── */
export function PrimaryDiligenceApprovalsView({
  diligenceItems,
  approvals,
  onToggleDiligence,
  onDecideApproval,
}: {
  diligenceItems: DiligenceItem[];
  approvals: CreditApprovalCase[];
  onToggleDiligence: (id: string) => void;
  onDecideApproval: (id: string, status: CreditApprovalCase['status']) => void;
}) {
  const [selectedDrr, setSelectedDrr] = useState('DRR-2026-88412');
  const [simAdvance, setSimAdvance] = useState(85);
  const [simDelay, setSimDelay] = useState(0);
  const [approvalModal, setApprovalModal] = useState<{ item: CreditApprovalCase; nextStatus: CreditApprovalCase['status'] } | null>(null);
  const [decisionNote, setDecisionNote] = useState('');

  const completedCount = diligenceItems.filter(d => d.status === 'Completed').length;
  const faceBase = selectedDrr === 'DRR-2026-88412' ? 4_850_000 : 1_950_000;
  const currency = selectedDrr === 'DRR-2026-88412' ? 'EUR' : 'USD';
  const baseTenor = selectedDrr === 'DRR-2026-88412' ? 88 : 48;
  const baseYield = selectedDrr === 'DRR-2026-88412' ? 7.9 : 10.2;

  const financedAmount = Math.round((faceBase * simAdvance) / 100);
  const effectiveTenor = baseTenor + simDelay;
  const effectiveAnnualYield = (baseYield * (baseTenor / effectiveTenor)).toFixed(2);
  const estReturnAmt = Math.round((financedAmount * (baseYield / 100) * (baseTenor / 365)));

  const submitDecision = () => {
    if (!approvalModal) return;
    onDecideApproval(approvalModal.item.id, approvalModal.nextStatus);
    toast.success(`Approval ${approvalModal.item.id}: ${approvalModal.nextStatus}`, {
      description: decisionNote.trim() || 'Decision logged with delegated authority timestamp.',
    });
    setApprovalModal(null);
    setDecisionNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Due Diligence &amp; Credit Approvals</h2>
          <p className="text-xs text-muted-foreground">
            Private institutional underwriting checklist, cash-flow sensitivity calculator, and credit committee queue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedDrr} onValueChange={setSelectedDrr}>
            <SelectTrigger className="h-9 w-44 rounded-full text-xs font-mono"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="DRR-2026-88412" className="font-mono text-xs">DRR-2026-88412</SelectItem>
              <SelectItem value="DRR-2026-88490" className="font-mono text-xs">DRR-2026-88490</SelectItem>
            </SelectContent>
          </Select>
          <StatusBadge label={`${completedCount}/${diligenceItems.length} Completed`} tone={completedCount === diligenceItems.length ? 'success' : 'info'} />
        </div>
      </div>

      {/* Interactive Financial Analysis & Sensitivity Calculator */}
      <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">Financial Analysis &amp; Delay Sensitivity — {selectedDrr}</h3>
          </div>
          <span className="text-[11px] text-muted-foreground">Modelled projection · not guaranteed return</span>
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 text-xs lg:col-span-5">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Proposed Advance Rate</span>
                <strong className="font-mono text-primary">{simAdvance}%</strong>
              </div>
              <input
                type="range"
                min={60}
                max={90}
                value={simAdvance}
                onChange={e => setSimAdvance(Number(e.target.value))}
                className="w-full accent-[#0052ff]"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Delay Stress</span>
                <strong className="font-mono text-amber-700 dark:text-amber-300">+{simDelay} days</strong>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={simDelay}
                onChange={e => setSimDelay(Number(e.target.value))}
                className="w-full accent-[#d97706]"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            {[
              { label: 'Financed Capital', value: formatMoneyExact(financedAmount, currency) },
              { label: 'Est. Contractual Yield', value: formatMoneyExact(estReturnAmt, currency) },
              { label: `Eff. Annual Yield (${effectiveTenor}d)`, value: `${effectiveAnnualYield}% p.a.` },
            ].map(m => (
              <div key={m.label} className="rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                <p className="text-[10.5px] text-muted-foreground">{m.label}</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-primary">{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Institutional Diligence Checklist */}
      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-semibold">Underwriting Checklist — {selectedDrr}</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Review Area</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead>Reviewer</TableHead>
                <TableHead>Finding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diligenceItems.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="text-xs font-semibold">{item.area}</TableCell>
                  <TableCell className="max-w-xs text-xs text-muted-foreground">{item.requirement}</TableCell>
                  <TableCell className="text-xs">{item.reviewer}</TableCell>
                  <TableCell className="max-w-xs text-[11px] text-muted-foreground">{item.finding}</TableCell>
                  <TableCell>
                    <StatusBadge
                      label={item.status}
                      tone={item.status === 'Completed' ? 'success' : item.status === 'Clarification Required' ? 'warning' : 'info'}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="xs"
                      variant={item.status === 'Completed' ? 'outline' : 'default'}
                      className="rounded-full"
                      onClick={() => onToggleDiligence(item.id)}
                    >
                      {item.status === 'Completed' ? 'Reopen' : 'Mark Complete'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Credit & Investment Approval Queue */}
      <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4.5 text-primary" />
            <h3 className="text-base font-semibold">Internal Credit Approval Queue</h3>
          </div>
          <span className="text-[11px] text-muted-foreground">Maker-checker segregation enforced · Self-approval blocked</span>
        </div>

        <div className="space-y-3">
          {approvals.map(a => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/65 p-4 text-xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-primary">{a.id}</span>
                  <span className="font-mono text-[10.5px] text-muted-foreground">{a.drrId}</span>
                  <StatusBadge label={a.stage} tone="info" />
                </div>
                <p className="text-sm font-semibold">{a.opportunityTitle}</p>
                <p className="text-[11px] text-muted-foreground">
                  {formatMoneyExact(a.amount, a.currency)} · {a.structure} · Risk: <strong>{a.riskRecommendation}</strong> · Legal: <strong>{a.legalRecommendation}</strong> · Authority: {a.authorityLevel}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={a.status}
                  tone={a.status === 'Approved' ? 'success' : a.status === 'Approved w/ Conditions' ? 'info' : a.status === 'Rejected' ? 'danger' : 'warning'}
                />
                {a.status === 'Pending Decision' && (
                  <>
                    <Button size="xs" className="rounded-full" onClick={() => setApprovalModal({ item: a, nextStatus: 'Approved' })}>
                      Approve
                    </Button>
                    <Button size="xs" variant="outline" className="rounded-full" onClick={() => setApprovalModal({ item: a, nextStatus: 'Approved w/ Conditions' })}>
                      Conditional
                    </Button>
                    <Button size="xs" variant="ghost" className="rounded-full text-rose-600 hover:text-rose-700" onClick={() => setApprovalModal({ item: a, nextStatus: 'Rejected' })}>
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Dialog open={!!approvalModal} onOpenChange={v => !v && setApprovalModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{approvalModal?.nextStatus} — {approvalModal?.item.id}</DialogTitle>
            <DialogDescription className="text-xs">Record delegated authority basis and decision notes.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={decisionNote} onChange={e => setDecisionNote(e.target.value)} placeholder="Condition precedent, risk mitigant, or rationale…" className="text-xs" />
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setApprovalModal(null)}>Cancel</Button>
            <Button size="sm" onClick={submitDecision}>Record Decision</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 3. CAPITAL ALLOCATION MATRIX (FX-Normalized + Syndication Bar) ───────── */
export function PrimaryAllocationsView({
  allocations,
  onConfirmAllocation,
  onAdjustAllocation,
}: {
  allocations: AllocationEntry[];
  onConfirmAllocation: (id: string) => void;
  onAdjustAllocation: (id: string, amount: number) => void;
}) {
  const [adjustTarget, setAdjustTarget] = useState<AllocationEntry | null>(null);
  const [adjustInput, setAdjustInput] = useState('');

  const totalAllocatedUsd = allocations.reduce((s, a) => s + toUsdEq(a.allocatedAmount, a.currency), 0);
  const totalFundedUsd = allocations.reduce((s, a) => s + toUsdEq(a.fundedAmount, a.currency), 0);

  const drrGroups = useMemo(() => {
    const map = new Map<string, AllocationEntry[]>();
    allocations.forEach(a => {
      map.set(a.drrId, [...(map.get(a.drrId) ?? []), a]);
    });
    return Array.from(map.entries());
  }, [allocations]);

  const applyAdjust = () => {
    if (!adjustTarget) return;
    const next = Math.max(0, Number(adjustInput.replace(/[^0-9.]/g, '')) || 0);
    if (next <= 0 || next > adjustTarget.approvedAmount * 1.1) {
      toast.error('Amount must be positive and within approved commitment limits.');
      return;
    }
    onAdjustAllocation(adjustTarget.id, next);
    setAdjustTarget(null);
    toast.success(`Allocation ${adjustTarget.id} updated.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Capital Allocation Matrix</h2>
        <p className="text-xs text-muted-foreground">
          FX-normalized summary tracking approved commitments, confirmed allocations, and reconciled funded capital separately.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Approved & Allocated (USD Eq.)', value: formatMoney(totalAllocatedUsd, 'USD') },
          { label: 'Confirmed Funded (USD Eq.)', value: formatMoney(totalFundedUsd, 'USD') },
          { label: 'Unfunded Balance (USD Eq.)', value: formatMoney(Math.max(0, totalAllocatedUsd - totalFundedUsd), 'USD') },
        ].map(m => (
          <Card key={m.label} className="glass-card rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <p className="text-[10.5px] font-semibold text-muted-foreground">{m.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{m.value}</p>
          </Card>
        ))}
      </div>

      {/* Visual Syndication Bars per DRR */}
      <div className="grid gap-4 md:grid-cols-2">
        {drrGroups.map(([drrId, rows]) => {
          const totalShare = Math.min(100, rows.reduce((s, r) => s + r.sharePct, 0));
          return (
            <Card key={drrId} className="glass-card space-y-2.5 rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-primary">{drrId}</span>
                <span className="font-semibold">{totalShare.toFixed(1)}% allocated</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
                {rows.map((r, i) => (
                  <div
                    key={r.id}
                    style={{ width: `${Math.min(100, r.sharePct)}%` }}
                    className={cn(i === 0 ? 'bg-primary' : 'bg-emerald-500')}
                    title={`${r.institution}: ${r.sharePct}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                {rows.map((r, i) => (
                  <span key={r.id} className="inline-flex items-center gap-1.5">
                    <span className={cn('size-2 rounded-full', i === 0 ? 'bg-primary' : 'bg-emerald-500')} />
                    {r.institution} ({r.sharePct}%)
                  </span>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Allocation / DRR</TableHead>
                <TableHead>Institution</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Allocated</TableHead>
                <TableHead className="text-right">Funded</TableHead>
                <TableHead>Share</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocations.map(a => (
                <TableRow key={a.id}>
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold">{a.id}</p>
                    <p className="font-mono text-[10.5px] text-primary">{a.drrId}</p>
                  </TableCell>
                  <TableCell className="text-xs font-semibold">{a.institution}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{a.method}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(a.allocatedAmount, a.currency)}</TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(a.fundedAmount, a.currency)}</TableCell>
                  <TableCell className="text-xs tabular-nums">{a.sharePct.toFixed(1)}%</TableCell>
                  <TableCell>
                    <StatusBadge
                      label={a.status}
                      tone={a.status === 'Funded' ? 'success' : a.status === 'Confirmed' ? 'info' : 'warning'}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      {a.status !== 'Funded' && (
                        <Button
                          size="xs"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => {
                            setAdjustTarget(a);
                            setAdjustInput(String(a.allocatedAmount));
                          }}
                        >
                          Adjust
                        </Button>
                      )}
                      {a.status === 'Proposed' && (
                        <Button size="xs" className="rounded-full" onClick={() => onConfirmAllocation(a.id)}>
                          Confirm
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={!!adjustTarget} onOpenChange={v => !v && setAdjustTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">Adjust Allocation — {adjustTarget?.id}</DialogTitle>
            <DialogDescription className="text-xs">Max approved limit: {adjustTarget ? formatMoneyExact(adjustTarget.approvedAmount, adjustTarget.currency) : ''}</DialogDescription>
          </DialogHeader>
          <Input value={adjustInput} onChange={e => setAdjustInput(e.target.value)} className="h-9 font-mono text-sm tabular-nums" />
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setAdjustTarget(null)}>Cancel</Button>
            <Button size="sm" onClick={applyAdjust}>Save Adjustment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 4. AGREEMENTS, CPs & FUNDING DISBURSEMENT ────────────────────────────── */
const TX_STEPS = [
  'Opportunity Selected',
  'Agreed in Principle',
  'Diligence & Approvals',
  'Allocation Confirmed',
  'Agreements Executed',
  'Funding & Settlement',
  'Active Financing',
];

export function PrimaryTransactionsFundingView({
  agreements,
  conditions,
  fundingInstructions,
  onSignAgreement,
  onToggleCondition,
  onAdvanceFunding,
}: {
  agreements: AgreementRecord[];
  conditions: ConditionPrecedent[];
  fundingInstructions: FundingInstruction[];
  onSignAgreement: (id: string) => void;
  onToggleCondition: (id: string) => void;
  onAdvanceFunding: (id: string) => void;
}) {
  const pendingCps = conditions.filter(c => c.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Agreements, Conditions &amp; Funding</h2>
        <p className="text-xs text-muted-foreground">
          Execute TSAS-authorized legal documentation, clear conditions precedent, and reconcile bank settlement confirmations.
        </p>
      </div>

      {/* Blocking Condition Banner */}
      {pendingCps > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/[0.08] px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <AlertTriangle className="size-4 shrink-0" />
            {pendingCps} Condition{pendingCps > 1 ? 's' : ''} Precedent pending on DRR-2026-88412 — bank disbursement release remains blocked until satisfied or formally waived.
          </span>
        </div>
      )}

      {/* 7-Stage Progress Tracker */}
      <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-primary">TXN-2026-904 · DRR-2026-88412</span>
          <StatusBadge label="Stage 5 of 7 — Agreement Execution" tone="info" />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TX_STEPS.map((st, idx) => (
            <div key={st} className="flex min-w-[116px] flex-1 items-center gap-1.5">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                  idx < 4
                    ? 'bg-emerald-600 text-white'
                    : idx === 4
                      ? 'bg-primary text-white ring-3 ring-primary/20'
                      : 'bg-muted text-muted-foreground',
                )}
              >
                {idx < 4 ? <CheckCircle2 className="size-3.5" /> : idx + 1}
              </span>
              <span className={cn('text-[10.5px] whitespace-nowrap', idx === 4 ? 'font-semibold text-primary' : 'text-muted-foreground')}>
                {st}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Agreements & Conditions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 lg:col-span-7 dark:border-white/[0.11]">
          <div className="flex items-center gap-2">
            <FileSignature className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">Agreement Package (TSAS Integrated)</h3>
          </div>
          <div className="space-y-2.5">
            {agreements.map(ag => (
              <div key={ag.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/65 p-3.5 text-xs">
                <div>
                  <p className="font-semibold text-foreground">{ag.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {ag.governingLaw} · Hash <span className="font-mono">{ag.docHash}</span> · Signatories {ag.signatoriesSigned}/{ag.signatoriesRequired}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={ag.status}
                    tone={ag.status === 'Effective' ? 'success' : ag.status === 'Partially Signed' ? 'warning' : 'info'}
                  />
                  {ag.status !== 'Effective' && (
                    <Button size="xs" className="gap-1 rounded-full" onClick={() => onSignAgreement(ag.id)}>
                      <KeyRound className="size-3" /> Sign
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
          <h3 className="text-sm font-semibold">Conditions Precedent (click to toggle)</h3>
          <div className="space-y-2">
            {conditions.map(cp => (
              <button
                key={cp.id}
                type="button"
                onClick={() => onToggleCondition(cp.id)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 p-3 text-left text-xs transition-colors hover:border-primary/40"
              >
                <div>
                  <p className="font-medium text-foreground">{cp.title}</p>
                  <p className="text-[10.5px] text-muted-foreground">{cp.category} · Required for {cp.requiredFor}</p>
                </div>
                <StatusBadge label={cp.status} tone={cp.status === 'Satisfied' ? 'success' : 'warning'} />
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Funding Instructions Panel */}
      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <Landmark className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">Funding &amp; Disbursement Instructions</h3>
          </div>
          <span className="text-[11px] text-muted-foreground">Authorise → Submit to Bank → Reconcile Bank Confirmation</span>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Instruction</TableHead>
                <TableHead>Beneficiary &amp; Bank</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Value Date</TableHead>
                <TableHead>Maker / Checker</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fundingInstructions.map(f => (
                <TableRow key={f.id}>
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold">{f.id}</p>
                    <p className="font-mono text-[10.5px] text-primary">{f.drrId}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-semibold">{f.beneficiary}</p>
                    <p className="text-[11px] text-muted-foreground">{f.bankName} · {f.accountMasked}</p>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(f.amount, f.currency)}</TableCell>
                  <TableCell className="text-xs">{f.valueDate}</TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">{f.maker} → {f.checker}</TableCell>
                  <TableCell>
                    <StatusBadge
                      label={f.status}
                      tone={f.status === 'Reconciled' ? 'success' : f.status === 'Authorized' || f.status === 'Submitted to Bank' ? 'info' : 'warning'}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    {f.status !== 'Reconciled' ? (
                      <Button
                        size="xs"
                        className="rounded-full"
                        onClick={() => onAdvanceFunding(f.id)}
                      >
                        {f.status === 'Awaiting Authorization'
                          ? 'Authorize'
                          : f.status === 'Authorized'
                            ? 'Submit to Bank'
                            : 'Reconcile'}
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-3.5" /> Settled
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

/* ── 5. PRIMARY PORTFOLIO ACTIVITY (FX-Normalized + Repayment Modal) ──────── */
export function PrimaryPortfolioView({
  positions,
  onNavigate,
  onOpenDrr,
}: {
  positions: PortfolioPosition[];
  onNavigate: (path: string) => void;
  onOpenDrr: (drrId: string) => void;
}) {
  const [scheduleTarget, setScheduleTarget] = useState<PortfolioPosition | null>(null);

  const totalFundedUsd = positions.reduce((s, p) => s + toUsdEq(p.fundedAmount, p.currency), 0);
  const totalOutstandingUsd = positions.reduce((s, p) => s + toUsdEq(p.outstandingAmount, p.currency), 0);
  const avgTenor = Math.round(positions.reduce((s, p) => s + p.daysToMaturity, 0) / Math.max(1, positions.length));

  const chartData = [
    { currency: 'USD', outstanding: Number((positions.filter(p => p.currency === 'USD').reduce((s, p) => s + p.outstandingAmount, 0) / 1_000_000).toFixed(2)) },
    { currency: 'EUR', outstanding: Number((positions.filter(p => p.currency === 'EUR').reduce((s, p) => s + p.outstandingAmount, 0) / 1_000_000).toFixed(2)) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Primary Portfolio Activity</h2>
        <p className="text-xs text-muted-foreground">
          FX-normalized funded positions originating from Primary Marketplace transactions as of 26 Dec 2026.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Funded (USD Eq.)', value: formatMoney(totalFundedUsd, 'USD') },
          { label: 'Outstanding Principal (USD Eq.)', value: formatMoney(totalOutstandingUsd, 'USD') },
          { label: 'Active Positions', value: String(positions.length) },
          { label: 'Weighted Avg Tenor', value: `${avgTenor} days` },
        ].map(m => (
          <Card key={m.label} className="glass-card rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
            <p className="text-[10.5px] font-semibold text-muted-foreground">{m.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{m.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 lg:col-span-8 dark:border-white/[0.11]">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-primary" />
              <h3 className="text-sm font-semibold">Funded Primary Positions</h3>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Position / DRR</TableHead>
                  <TableHead>Originator / Obligor</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead>Maturity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map(pos => (
                  <TableRow key={pos.id}>
                    <TableCell>
                      <p className="font-mono text-[11px] font-semibold">{pos.id}</p>
                      <button type="button" onClick={() => onOpenDrr(pos.drrId)} className="font-mono text-[10.5px] text-primary hover:underline">
                        {pos.drrId}
                      </button>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold">{pos.obligor}</p>
                      <p className="text-[11px] text-muted-foreground">{pos.originator}</p>
                    </TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(pos.outstandingAmount, pos.currency)}</TableCell>
                    <TableCell className="text-xs">{pos.maturityDate}</TableCell>
                    <TableCell>
                      <StatusBadge
                        label={pos.repaymentStatus}
                        tone={pos.repaymentStatus === 'Performing' ? 'success' : pos.repaymentStatus === 'Maturing Soon' ? 'warning' : 'info'}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button size="xs" variant="ghost" className="gap-1 rounded-full" onClick={() => setScheduleTarget(pos)}>
                          <CalendarClock className="size-3" /> Schedule
                        </Button>
                        {pos.transferableSecondary ? (
                          <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => onNavigate('/trade')}>
                            <Repeat2 className="size-3 text-primary" /> Trade <ArrowRight className="size-3" />
                          </Button>
                        ) : (
                          <Button
                            size="xs"
                            variant="outline"
                            className="rounded-full"
                            onClick={() => toast.info(`Secondary transferability review requested for ${pos.drrId}.`)}
                          >
                            Assess Transfer
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-4 dark:border-white/[0.11]">
          <h3 className="mb-3 text-sm font-semibold">Currency Exposure (M)</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="currency" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => `${Number(v ?? 0).toFixed(2)}M`} />
                <Bar dataKey="outstanding" name="Outstanding" fill="#0052ff" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Repayment Schedule Modal */}
      <Dialog open={!!scheduleTarget} onOpenChange={v => !v && setScheduleTarget(null)}>
        <DialogContent className="sm:max-w-md">
          {scheduleTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">Repayment Schedule — {scheduleTarget.id}</DialogTitle>
                <DialogDescription className="text-xs">{scheduleTarget.drrId} · {scheduleTarget.obligor}</DialogDescription>
              </DialogHeader>
              <div className="space-y-2 text-xs">
                {[
                  { date: '15 Jan 2027', label: 'Interim Collection Sweep (25%)', amount: Math.round(scheduleTarget.outstandingAmount * 0.25), status: 'Scheduled' },
                  { date: scheduleTarget.maturityDate, label: 'Final Bullet / Residual Balance (75%)', amount: Math.round(scheduleTarget.outstandingAmount * 0.75), status: 'Upcoming' },
                ].map(row => (
                  <div key={row.date} className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/35 p-3">
                    <div>
                      <p className="font-semibold">{row.label}</p>
                      <p className="text-[10.5px] text-muted-foreground">Due {row.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">{formatMoneyExact(row.amount, scheduleTarget.currency)}</p>
                      <StatusBadge label={row.status} tone="info" />
                    </div>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button size="sm" variant="outline" onClick={() => setScheduleTarget(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
