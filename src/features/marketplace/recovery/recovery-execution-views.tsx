import { useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSignature,
  Gavel,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  MessageSquare,
  PhoneCall,
  Plus,
  Receipt,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wallet,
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
  RECOVERY_TREND_SERIES,
  toUsdEq,
  type CollateralRealisationItem,
  type CollectionActivityItem,
  type CrossBorderCorridorItem,
  type LegalProceedingItem,
  type OperationsExceptionItem,
  type PartnerInvoiceItem,
  type ProceedsReceiptItem,
  type RecoveryAppointment,
  type RecoveryCaseItem,
  type RecoveryCommItem,
  type RecoveryMandateItem,
  type RecoveryPartnerProfile,
  type RecoveryPortfolioRecord,
  type RecoveryProposal,
  type SettlementProposalItem,
} from './recovery-data';

export function RecSubPageHeader({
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
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 to-emerald-400/12 text-primary shadow-xs">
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

/* ── 1. PARTNER QUALIFICATION & VERIFICATION ───────────────────────────────── */
const QUAL_CHECKS = [
  { id: 'Q-1', title: 'Corporate & Registration Verification', detail: 'Entity certificate, incorporation & status', ok: true },
  { id: 'Q-2', title: 'UBO, Directors & Signatory Authority', detail: 'Beneficial ownership & PoA verification', ok: true },
  { id: 'Q-3', title: 'Regulatory Licences & Jurisdictions', detail: 'Local recovery permits & legal bar status', ok: true },
  { id: 'Q-4', title: 'AML / CFT, Sanctions & Conduct Screening', detail: 'Adverse media, complaints & conflict check', ok: true },
  { id: 'Q-5', title: 'Operational & PI Insurance Due Diligence', detail: 'Indemnity cover, team capacity & systems', ok: true },
  { id: 'Q-6', title: 'Annual Renewal Review', detail: 'Periodic re-verification before Q1 expiry', ok: false },
];

export function RecoveryQualificationView({
  partners,
  onOpenPartner,
}: {
  partners: RecoveryPartnerProfile[];
  onOpenPartner: (id: string) => void;
}) {
  const [checks, setChecks] = useState(QUAL_CHECKS);
  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={ShieldCheck}
        eyebrow="Partner Governance & Onboarding"
        title="Partner Qualification & Verification"
        description="Track KYB, licensing, compliance screening, indemnity insurance, and renewal status across the recovery partner network."
      />
      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Partner</TableHead>
                <TableHead>Jurisdictions</TableHead>
                <TableHead>PI Insurance</TableHead>
                <TableHead>Last Verified</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {partners.map(p => (
                <TableRow key={p.id} className="hover:bg-muted/35">
                  <TableCell>
                    <p className="text-xs font-semibold">{p.name}</p>
                    <p className="text-[10.5px] text-muted-foreground">{p.entityType}</p>
                  </TableCell>
                  <TableCell className="text-xs">{p.jurisdictions.join(', ')}</TableCell>
                  <TableCell className="text-xs">{p.indemnityCover}</TableCell>
                  <TableCell className="text-xs">{p.verifiedDate}</TableCell>
                  <TableCell><StatusBadge label={p.qualification} tone={p.qualification === 'Approved' ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-right"><Button size="xs" variant="outline" className="rounded-full" onClick={() => onOpenPartner(p.id)}>Inspect</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
      <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <ClipboardCheck className="size-4 text-primary" /> Qualification Review Checklist
        </h3>
        <div className="grid gap-2.5 md:grid-cols-2">
          {checks.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setChecks(prev => prev.map(x => (x.id === c.id ? { ...x, ok: !x.ok } : x)))}
              className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/65 px-3.5 py-3 text-left text-xs hover:border-primary/40"
            >
              <div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-[11px] text-muted-foreground">{c.detail}</p>
              </div>
              <StatusBadge label={c.ok ? 'Verified' : 'Due'} tone={c.ok ? 'success' : 'warning'} />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── 2. MANDATE PUBLICATION WIZARD (OPTION B) ──────────────────────────────── */
const MANDATE_STEPS = ['Mandate Identity', 'Asset & Exposure', 'Recovery Scope', 'Commercial & Legal', 'Review & Publish'];

export function RecoveryMandateCreateWizard({
  currentUser,
  onPublish,
}: {
  currentUser: InstitutionalUser;
  onPublish: (item: RecoveryMandateItem) => void;
}) {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('Regional Trade Receivable Recovery Mandate');
  const [drrId, setDrrId] = useState('DRR-2026-70815');
  const [category, setCategory] = useState('Trade Receivable Recovery');
  const [jurisdiction, setJurisdiction] = useState('Kenya');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');
  const [exposure, setExposure] = useState('760000');
  const [feeModel, setFeeModel] = useState('12% success fee on confirmed proceeds');
  const [visibility, setVisibility] = useState<'Public Summary' | 'Approved Applicant' | 'Appointed Partner'>('Approved Applicant');
  const [deadline, setDeadline] = useState('31 Jan 2027');
  const [scopes, setScopes] = useState<string[]>(['Commercial Collections', 'Formal Demand', 'Settlement Negotiation']);

  const toggleScope = (s: string) =>
    setScopes(prev => (prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]));

  const publish = () => {
    const expNum = Math.max(1000, Number(exposure.replace(/[^0-9.]/g, '')) || 760000);
    const created: RecoveryMandateItem = {
      id: `REC-2026-${440 + Math.floor(Math.random() * 50)}`,
      drrId: drrId.trim() || 'DRR-2026-70815',
      title: title.trim() || 'Recovery Mandate',
      category,
      assetHolder: currentUser.institution,
      debtorSummary: 'Anonymised corporate obligor pending NDA clearance',
      jurisdiction,
      currency,
      exposureAmount: expNum,
      caseCount: 1,
      dpdRange: '90 – 120 DPD',
      recoveryType: scopes.slice(0, 2).join(' & ') || 'Commercial Collections',
      requiredCapabilities: scopes,
      complexity: 'Standard',
      commercialModel: feeModel,
      deadline,
      visibility,
      status: 'Published',
      proposalsCount: 0,
      secured: false,
      legalAuthorityNote: 'Executed mandate & PoA required before debtor contact or legal filing.',
      lastActivity: 'Just now',
    };
    onPublish(created);
    toast.success(`Mandate ${created.id} published to qualified partners.`);
  };

  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={Plus}
        eyebrow={`Draft Auto-Saved · ${currentUser.institution}`}
        title="Publish a Recovery Mandate"
        description="Guided publication workflow with DRR consistency check, legal authority boundary notice, and duplicate-mandate protection."
      >
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          {MANDATE_STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                step === i ? 'bg-primary text-white shadow-xs' : i < step ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' : 'bg-muted/70 text-muted-foreground',
              )}
            >
              <span className="font-mono text-[10px]">{i + 1}</span>
              {label}
            </button>
          ))}
        </div>
      </RecSubPageHeader>

      <Card className="glass-card rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs">Mandate Title</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Trade Receivable Recovery">Trade Receivable Recovery</SelectItem>
                  <SelectItem value="Secured Debt Recovery">Secured Debt Recovery</SelectItem>
                  <SelectItem value="Cross-Border Recovery">Cross-Border Recovery</SelectItem>
                  <SelectItem value="Insolvency & Restructuring">Insolvency &amp; Restructuring</SelectItem>
                  <SelectItem value="Portfolio Recovery">Portfolio Recovery</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Primary Jurisdiction</Label>
              <Input value={jurisdiction} onChange={e => setJurisdiction(e.target.value)} className="h-9 text-xs" />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">DRR Reference</Label>
              <Input value={drrId} onChange={e => setDrrId(e.target.value)} className="h-9 font-mono text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Currency</Label>
              <Select value={currency} onValueChange={v => setCurrency(v as 'USD' | 'EUR' | 'GBP')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Recoverable Exposure</Label>
              <Input value={exposure} onChange={e => setExposure(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <p className="font-semibold">Select Required Recovery Services</p>
            <div className="flex flex-wrap gap-2">
              {['Commercial Collections', 'Formal Demand', 'Field Recovery', 'Debtor Tracing', 'Settlement Negotiation', 'Legal Recovery Coordination', 'Collateral Recovery', 'Cross-Border Recovery'].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleScope(s)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                    scopes.includes(s) ? 'border-primary bg-primary text-white' : 'border-border/70 bg-background/60 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Commercial Model</Label>
              <Input value={feeModel} onChange={e => setFeeModel(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Visibility Tier</Label>
              <Select value={visibility} onValueChange={v => setVisibility(v as 'Public Summary' | 'Approved Applicant' | 'Appointed Partner')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Public Summary">Public Summary</SelectItem>
                  <SelectItem value="Approved Applicant">Approved Applicant</SelectItem>
                  <SelectItem value="Appointed Partner">Appointed Partner</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Proposal Deadline</Label>
              <Input value={deadline} onChange={e => setDeadline(e.target.value)} className="h-9 text-xs" />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-xl border border-border/60 bg-muted/35 p-4 sm:grid-cols-3">
              <div><p className="text-muted-foreground">Mandate &amp; DRR</p><p className="mt-0.5 font-semibold">{title}</p><p className="font-mono text-[10.5px] text-primary">{drrId}</p></div>
              <div><p className="text-muted-foreground">Exposure &amp; Fee</p><p className="mt-0.5 font-semibold tabular-nums">{formatMoneyExact(Number(exposure) || 0, currency)}</p><p className="text-[11px] text-muted-foreground">{feeModel}</p></div>
              <div><p className="text-muted-foreground">Visibility &amp; Deadline</p><p className="mt-0.5 font-semibold">{visibility}</p><p className="text-[11px] text-muted-foreground">Closes {deadline}</p></div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>Publishing a mandate opens partner discovery only — it does not confer power of attorney, legal assignment, or enforcement authority until contracts execute.</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
          <Button size="sm" variant="outline" className="rounded-full" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Back</Button>
          {step < MANDATE_STEPS.length - 1 ? (
            <Button size="sm" className="gap-1.5 rounded-full" onClick={() => setStep(s => s + 1)}>Continue <ArrowRight className="size-3.5" /></Button>
          ) : (
            <Button size="sm" className="gap-1.5 rounded-full" onClick={publish}><CheckCircle2 className="size-3.5" /> Publish Mandate</Button>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ── 3. MY MANDATES & APPOINTMENTS ─────────────────────────────────────────── */
export function RecoveryMyMandatesAppointmentsView({
  mandates,
  appointments,
  onCreateMandate,
  onSignAppointment,
}: {
  mandates: RecoveryMandateItem[];
  appointments: RecoveryAppointment[];
  onCreateMandate: () => void;
  onSignAppointment: (id: string) => void;
}) {
  const [tab, setTab] = useState<'mandates' | 'appointments'>('mandates');

  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={Layers}
        eyebrow="Mandate Lifecycle & Contracting"
        title="My Mandates & Appointments"
        description="Manage published mandates, partner invitations, executed agreements, powers of attorney, and access provisioning."
        actions={
          <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={onCreateMandate}>
            <Plus className="size-3.5" /> Publish Mandate
          </Button>
        }
      >
        <div className="mt-5 flex gap-1.5">
          <button type="button" onClick={() => setTab('mandates')} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold', tab === 'mandates' ? 'bg-primary text-white' : 'bg-white/75 text-muted-foreground dark:bg-white/[0.06]')}>
            My Mandates ({mandates.length})
          </button>
          <button type="button" onClick={() => setTab('appointments')} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold', tab === 'appointments' ? 'bg-primary text-white' : 'bg-white/75 text-muted-foreground dark:bg-white/[0.06]')}>
            Appointments &amp; Agreements ({appointments.length})
          </button>
        </div>
      </RecSubPageHeader>

      {tab === 'mandates' ? (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mandate / DRR</TableHead>
                  <TableHead>Jurisdiction</TableHead>
                  <TableHead className="text-right">Exposure</TableHead>
                  <TableHead>Proposals</TableHead>
                  <TableHead>Appointed Partner</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mandates.map(m => (
                  <TableRow key={m.id} className="hover:bg-muted/35">
                    <TableCell>
                      <p className="font-mono text-[11px] font-semibold text-primary">{m.id} · {m.drrId}</p>
                      <p className="text-xs font-semibold">{m.title}</p>
                    </TableCell>
                    <TableCell className="text-xs">{m.jurisdiction}</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(m.exposureAmount, m.currency)}</TableCell>
                    <TableCell className="text-xs tabular-nums">{m.proposalsCount}</TableCell>
                    <TableCell className="text-xs">{m.appointedPartner ?? 'Unassigned'}</TableCell>
                    <TableCell><StatusBadge label={m.status} tone={m.status === 'Appointed' ? 'success' : m.status === 'Applications Open' ? 'info' : 'warning'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appointments.map(a => (
            <Card key={a.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{a.id} · {a.mandateId}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{a.partnerName}</h3>
                </div>
                <StatusBadge label={a.status} tone={a.status === 'Active' ? 'success' : 'warning'} />
              </div>
              <p className="text-[11.5px] text-muted-foreground">{a.scope}</p>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Effective</dt><dd className="font-semibold">{a.effectiveDate}</dd></div>
                <div><dt className="text-muted-foreground">Expiry</dt><dd className="font-semibold">{a.expiryDate}</dd></div>
                <div><dt className="text-muted-foreground">PoA Status</dt><dd className="font-semibold">{a.poaStatus}</dd></div>
                <div><dt className="text-muted-foreground">Case Access</dt><dd className="font-semibold">{a.accessActive ? 'Active' : 'Gated until signed'}</dd></div>
              </dl>
              {!a.agreementSigned && (
                <Button size="xs" className="mt-auto w-full gap-1 rounded-full" onClick={() => onSignAppointment(a.id)}>
                  <FileSignature className="size-3" /> Execute Agreement &amp; Provision Access
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── 4. PROPOSALS & COMMERCIAL COMPARISON ──────────────────────────────────── */
export function RecoveryProposalsView({
  proposals,
  onUpdateProposal,
}: {
  proposals: RecoveryProposal[];
  onUpdateProposal: (p: RecoveryProposal) => void;
}) {
  const [compareOpen, setCompareOpen] = useState(false);

  return (
    <div className="space-y-5">
      <RecSubPageHeader
        icon={BadgeCheck}
        eyebrow="Partner Selection & Fee Governance"
        title="Proposals & Commercial Offers"
        description="Evaluate recovery strategies, timelines, conflicts, and fee structures. Estimated recovery rates are partner projections, not guarantees."
        actions={
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold" onClick={() => setCompareOpen(true)}>
            Compare Side-by-Side
          </Button>
        }
      />

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proposal / Mandate</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead>Est. Recovery (Proj.)</TableHead>
                <TableHead>Commercial Terms</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {proposals.map(p => (
                <TableRow key={p.id} className="hover:bg-muted/35">
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold text-primary">{p.id} · {p.mandateId}</p>
                    <p className="text-[10.5px] text-muted-foreground">{p.drrId}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-semibold">{p.partnerName}</p>
                    <p className="text-[10.5px] text-muted-foreground">Conflicts: {p.conflictsStatus} · SLA {p.slaFirstActionDays}d</p>
                  </TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">{p.estRecoveryLowPct}% – {p.estRecoveryHighPct}% · {p.estimatedMonths}m</TableCell>
                  <TableCell className="text-xs">{p.commercialTerms}</TableCell>
                  <TableCell className="min-w-[100px]">
                    <span className="text-[11px] font-semibold tabular-nums">{p.scoreTotal}/100</span>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={cn('h-full rounded-full', p.scoreTotal >= 90 ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${p.scoreTotal}%` }} />
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge label={p.status} tone={p.status === 'Selected' || p.status === 'Preferred' ? 'success' : p.status === 'Rejected' ? 'danger' : 'info'} /></TableCell>
                  <TableCell className="text-right">
                    {p.status !== 'Selected' && p.status !== 'Rejected' && (
                      <div className="flex justify-end gap-1.5">
                        <Button size="xs" className="rounded-full" onClick={() => { onUpdateProposal({ ...p, status: 'Selected' }); toast.success(`${p.partnerName} selected for appointment.`); }}>Appoint</Button>
                        <Button size="xs" variant="ghost" className="rounded-full text-rose-600" onClick={() => { onUpdateProposal({ ...p, status: 'Rejected' }); toast.info(`${p.id} rejected.`); }}>Reject</Button>
                      </div>
                    )}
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
            <DialogTitle className="text-base">Partner Proposal Comparison</DialogTitle>
            <DialogDescription className="text-xs">Recovery projections reflect partner estimates rather than guaranteed outcomes.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 md:grid-cols-3">
            {proposals.slice(0, 3).map(p => (
              <Card key={p.id} className="space-y-2 rounded-xl border p-4 text-xs">
                <p className="font-semibold">{p.partnerName}</p>
                <p className="text-[11px] text-muted-foreground">{p.strategySummary}</p>
                <dl className="space-y-1 border-t border-border/60 pt-2 text-[11px]">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Est. Recovery</dt><dd className="font-semibold">{p.estRecoveryLowPct}–{p.estRecoveryHighPct}%</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Timeline</dt><dd>{p.estimatedMonths} months</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Fee</dt><dd>{p.feePct}%</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Score</dt><dd className="font-semibold text-primary">{p.scoreTotal}/100</dd></div>
                </dl>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 5. RECOVERY CASES WORKSPACE ───────────────────────────────────────────── */
export function RecoveryCasesView({
  cases,
  onNavigate,
}: {
  cases: RecoveryCaseItem[];
  onNavigate: (path: string) => void;
}) {
  const [selected, setSelected] = useState<RecoveryCaseItem | null>(null);
  const expUsd = cases.reduce((s, c) => s + toUsdEq(c.outstandingExposure, c.currency), 0);
  const recUsd = cases.reduce((s, c) => s + toUsdEq(c.confirmedRecovered, c.currency), 0);

  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={BriefcaseBusiness}
        eyebrow="Active Execution Monitoring"
        title="Recovery Case Operations"
        description="Unified case tracking linked to DRRs, executed mandates, legal proceedings, and confirmed proceeds."
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
            <p className="text-[10.5px] text-muted-foreground">Active Cases</p>
            <p className="mt-0.5 text-xl font-semibold">{cases.length}</p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
            <p className="text-[10.5px] text-muted-foreground">Exposure Under Recovery (USD Eq.)</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums">{formatMoney(expUsd, 'USD')}</p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
            <p className="text-[10.5px] text-muted-foreground">Confirmed Recovered (USD Eq.)</p>
            <p className="mt-0.5 text-xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatMoney(recUsd, 'USD')}</p>
          </div>
        </div>
      </RecSubPageHeader>

      <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Case / DRR</TableHead>
                <TableHead>Debtor &amp; Partner</TableHead>
                <TableHead className="text-right">Exposure</TableHead>
                <TableHead className="text-right">Confirmed Rec.</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Inspect</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cases.map(c => (
                <TableRow key={c.id} className="cursor-pointer hover:bg-muted/35" onClick={() => setSelected(c)}>
                  <TableCell>
                    <p className="font-mono text-[11px] font-semibold text-primary">{c.id} · {c.drrId}</p>
                    <p className="text-xs font-semibold">{c.title}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-medium">{c.debtor}</p>
                    <p className="text-[10.5px] text-muted-foreground">{c.partnerName}</p>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(c.outstandingExposure, c.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatMoneyExact(c.confirmedRecovered, c.currency)}</TableCell>
                  <TableCell><StatusBadge label={c.stage} tone="info" /></TableCell>
                  <TableCell><StatusBadge label={c.priority} tone={c.priority === 'Critical' ? 'danger' : 'warning'} /></TableCell>
                  <TableCell className="text-right"><Button size="xs" variant="outline" className="rounded-full">Open</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">{selected.id} — {selected.title}</DialogTitle>
                <DialogDescription className="text-xs">{selected.drrId} · Mandate {selected.mandateId} · {selected.jurisdiction}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-muted/40 p-3"><p className="text-muted-foreground">Outstanding Exposure</p><p className="mt-0.5 text-sm font-semibold tabular-nums">{formatMoneyExact(selected.outstandingExposure, selected.currency)}</p></div>
                  <div className="rounded-xl bg-emerald-500/[0.08] p-3"><p className="text-muted-foreground">Confirmed Recovered</p><p className="mt-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatMoneyExact(selected.confirmedRecovered, selected.currency)}</p></div>
                </div>
                <div className="rounded-xl border border-border/60 p-3">
                  <p className="font-semibold">Next Scheduled Action ({selected.nextDeadline})</p>
                  <p className="mt-1 text-muted-foreground">{selected.nextAction}</p>
                </div>
                <p className="text-[11px] text-muted-foreground">Partner: <strong>{selected.partnerName}</strong> · Legal status: <strong>{selected.legalStatus}</strong></p>
              </div>
              <DialogFooter>
                <Button size="sm" variant="outline" onClick={() => { setSelected(null); onNavigate('/marketplace/liquidation/discover'); }}>Check Liquidation Option</Button>
                <Button size="sm" onClick={() => setSelected(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 6. COLLECTIONS, SETTLEMENTS, LEGAL, COLLATERAL & CROSS-BORDER ─────────── */
export function RecoveryExecutionSuiteView({
  initialTab,
  collections,
  settlements,
  proceedings,
  collateral,
  corridors,
  onLogCollection,
  onApproveSettlement,
  onOpenLiquidation,
}: {
  initialTab: 'collections' | 'settlements' | 'enforcement' | 'collateral' | 'cross-border';
  collections: CollectionActivityItem[];
  settlements: SettlementProposalItem[];
  proceedings: LegalProceedingItem[];
  collateral: CollateralRealisationItem[];
  corridors: CrossBorderCorridorItem[];
  onLogCollection: (item: CollectionActivityItem) => void;
  onApproveSettlement: (id: string) => void;
  onOpenLiquidation: (drrId: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [logOpen, setLogOpen] = useState(false);
  const [debtor, setDebtor] = useState('Harbourfront Developers Ltd');
  const [promisedAmt, setPromisedAmt] = useState('120000');
  const [logNote, setLogNote] = useState('');

  const addLog = () => {
    const item: CollectionActivityItem = {
      id: `COL-${410 + Math.floor(Math.random() * 80)}`,
      caseId: 'RC-2026-119',
      debtor,
      channel: 'Phone',
      outcome: 'Promise to Pay',
      promisedAmount: Number(promisedAmt) || 0,
      currency: 'USD',
      promisedDate: '12 Jan 2027',
      loggedBy: 'Horizon Credit Fund',
      at: 'Just now',
      note: logNote.trim() || 'Promise to pay logged — distinct from bank-confirmed receipt.',
    };
    onLogCollection(item);
    setLogOpen(false);
    setLogNote('');
    toast.success('Promise-to-pay activity logged (not recorded as confirmed recovery).');
  };

  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={Gavel}
        eyebrow="Field, Legal & Workout Execution"
        title="Collections, Settlements & Enforcement"
        description="Coordinate debtor engagement, restructuring proposals, legal proceedings, collateral realisations, and cross-border recovery corridors."
        actions={
          tab === 'collections' && (
            <Button size="sm" className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold" onClick={() => setLogOpen(true)}>
              <PhoneCall className="size-3.5" /> Log Activity / PTP
            </Button>
          )
        }
      >
        <div className="mt-5 flex flex-wrap gap-1.5">
          {[
            { id: 'collections', label: 'Collections & PTP' },
            { id: 'settlements', label: 'Settlements' },
            { id: 'enforcement', label: 'Legal & Courts' },
            { id: 'collateral', label: 'Collateral Realisation' },
            { id: 'cross-border', label: 'Cross-Border' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                tab === t.id ? 'bg-primary text-white shadow-xs' : 'bg-white/75 text-muted-foreground hover:text-foreground dark:bg-white/[0.06]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </RecSubPageHeader>

      {tab === 'collections' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-2xl border border-blue-500/25 bg-blue-500/[0.06] px-4 py-3 text-xs text-blue-900 dark:text-blue-200">
            <AlertTriangle className="size-4 shrink-0" />
            <strong>Control notice:</strong> Promises to pay are strictly separated from confirmed bank receipts and never reduce DRR balances.
          </div>
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ref / Case</TableHead>
                    <TableHead>Debtor &amp; Channel</TableHead>
                    <TableHead>Outcome</TableHead>
                    <TableHead className="text-right">Promised Amt</TableHead>
                    <TableHead>Note</TableHead>
                    <TableHead>Logged</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collections.map(c => (
                    <TableRow key={c.id}>
                      <TableCell><p className="font-mono text-[11px] font-semibold text-primary">{c.id}</p><p className="text-[10.5px] text-muted-foreground">{c.caseId}</p></TableCell>
                      <TableCell className="text-xs"><p className="font-semibold">{c.debtor}</p><p className="text-[10.5px] text-muted-foreground">{c.channel}</p></TableCell>
                      <TableCell><StatusBadge label={c.outcome} tone={c.outcome === 'Promise to Pay' ? 'warning' : 'info'} /></TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{c.promisedAmount ? formatMoneyExact(c.promisedAmount, c.currency) : '—'}</TableCell>
                      <TableCell className="max-w-xs text-[11.5px] text-muted-foreground">{c.note}</TableCell>
                      <TableCell className="text-[11px] text-muted-foreground">{c.at}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'settlements' && (
        <div className="grid gap-4 md:grid-cols-2">
          {settlements.map(s => (
            <Card key={s.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{s.id} · {s.caseId} · {s.drrId}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{s.debtor}</h3>
                </div>
                <StatusBadge label={s.status} tone={s.status === 'Approved' || s.status === 'Executed' ? 'success' : 'warning'} />
              </div>
              <p className="text-[11.5px] text-muted-foreground">{s.scheduleSummary}</p>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Proposed Settlement</dt><dd className="font-semibold text-primary tabular-nums">{formatMoneyExact(s.proposedAmount, s.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Discount to Exposure</dt><dd className="font-semibold">{s.discountPct}%</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Rights Reservation</dt><dd>{s.rightsReservation}</dd></div>
              </dl>
              {s.status !== 'Approved' && s.status !== 'Executed' && (
                <Button size="xs" className="mt-auto w-full rounded-full" onClick={() => onApproveSettlement(s.id)}>
                  Approve Settlement Terms
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'enforcement' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Legal ID / Ref</TableHead>
                  <TableHead>Proceedings &amp; Court</TableHead>
                  <TableHead>Counsel</TableHead>
                  <TableHead className="text-right">Claim</TableHead>
                  <TableHead>Next Milestone</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {proceedings.map(l => (
                  <TableRow key={l.id}>
                    <TableCell><p className="font-mono text-[11px] font-semibold text-primary">{l.id}</p><p className="font-mono text-[10px] text-muted-foreground">{l.courtRef}</p></TableCell>
                    <TableCell className="text-xs"><p className="font-semibold">{l.proceedingsType}</p><p className="text-[10.5px] text-muted-foreground">{l.jurisdiction}</p></TableCell>
                    <TableCell className="text-xs">{l.counsel}</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(l.claimAmount, l.currency)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{l.nextMilestone}</TableCell>
                    <TableCell><StatusBadge label={l.status} tone="info" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {tab === 'collateral' && (
        <div className="grid gap-4 md:grid-cols-2">
          {collateral.map(c => (
            <Card key={c.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{c.id} · {c.drrId}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{c.assetType} — {c.location}</h3>
                </div>
                <StatusBadge label={c.status} tone={c.status === 'Listed on Liquidation' ? 'info' : 'success'} />
              </div>
              <p className="text-[11.5px] text-muted-foreground">{c.description}</p>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Est. Market Value</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(c.marketValue, c.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Priority &amp; Perfection</dt><dd className="font-semibold">{c.perfectionStatus}</dd></div>
              </dl>
              <Button size="xs" variant="outline" className="mt-auto w-full gap-1 rounded-full" onClick={() => onOpenLiquidation(c.drrId)}>
                Open Linked Liquidation Asset <ArrowRight className="size-3" />
              </Button>
            </Card>
          ))}
        </div>
      )}

      {tab === 'cross-border' && (
        <div className="grid gap-4 md:grid-cols-2">
          {corridors.map(cb => (
            <Card key={cb.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold"><Globe2 className="size-4 text-primary" /> {cb.creditorCountry} → {cb.debtorCountry}</span>
                <StatusBadge label={cb.status} tone="info" />
              </div>
              <dl className="grid grid-cols-2 gap-2 text-[11px]">
                <div><dt className="text-muted-foreground">Governing Law</dt><dd className="font-medium">{cb.governingLaw}</dd></div>
                <div><dt className="text-muted-foreground">FX Corridor</dt><dd className="font-mono font-semibold">{cb.fxPair}</dd></div>
                <div><dt className="text-muted-foreground">Lead Partner</dt><dd className="font-medium">{cb.leadPartner}</dd></div>
                <div><dt className="text-muted-foreground">Local Counsel</dt><dd className="font-medium">{cb.localPartner}</dd></div>
              </dl>
              <p className="rounded-lg bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">Docs: {cb.docReadiness}</p>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={logOpen} onOpenChange={setLogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Log Collection Activity / Promise to Pay</DialogTitle>
            <DialogDescription className="text-xs">Promises are tracked separately and never counted as confirmed proceeds.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5"><Label className="text-xs">Debtor</Label><Input value={debtor} onChange={e => setDebtor(e.target.value)} className="h-9 text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Promised Amount (USD)</Label><Input value={promisedAmt} onChange={e => setPromisedAmt(e.target.value)} className="h-9 font-mono text-xs" /></div>
            <Textarea rows={2} value={logNote} onChange={e => setLogNote(e.target.value)} placeholder="Contact channel summary or next follow-up commitment…" className="text-xs" />
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setLogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={addLog}>Save Activity</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 7. PROCEEDS RECONCILIATION & PARTNER BILLING ──────────────────────────── */
export function RecoveryProceedsBillingView({
  initialTab,
  receipts,
  invoices,
  onConfirmReceipt,
  onApproveInvoice,
}: {
  initialTab: 'proceeds' | 'billing';
  receipts: ProceedsReceiptItem[];
  invoices: PartnerInvoiceItem[];
  onConfirmReceipt: (id: string) => void;
  onApproveInvoice: (id: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const confirmedUsd = receipts
    .filter(r => r.status === 'Confirmed' || r.status === 'Allocated' || r.status === 'Remitted')
    .reduce((s, r) => s + toUsdEq(r.grossAmount, r.currency), 0);
  const pendingUsd = receipts
    .filter(r => r.status === 'Bank Confirmation Pending' || r.status === 'Reported')
    .reduce((s, r) => s + toUsdEq(r.grossAmount, r.currency), 0);

  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={Wallet}
        eyebrow="Financial Control & Allocation"
        title="Recovery Proceeds & Partner Billing"
        description="Bank-confirm incoming funds before DRR balance updates, apply approved allocation waterfalls, and separate fee approval from payment execution."
      >
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setTab('proceeds')} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold', tab === 'proceeds' ? 'bg-primary text-white' : 'bg-white/75 text-muted-foreground dark:bg-white/[0.06]')}>
              Proceeds &amp; Reconciliation ({receipts.length})
            </button>
            <button type="button" onClick={() => setTab('billing')} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold', tab === 'billing' ? 'bg-primary text-white' : 'bg-white/75 text-muted-foreground dark:bg-white/[0.06]')}>
              Fees &amp; Invoices ({invoices.length})
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <span>Confirmed: <strong className="text-emerald-700 dark:text-emerald-300 tabular-nums">{formatMoney(confirmedUsd, 'USD')}</strong></span>
            <span>Pending Bank: <strong className="text-amber-600 tabular-nums">{formatMoney(pendingUsd, 'USD')}</strong></span>
          </div>
        </div>
      </RecSubPageHeader>

      {tab === 'proceeds' ? (
        <div className="space-y-4">
          {receipts.map(r => {
            const net = r.grossAmount - r.enforcementExpenses - r.recoveryExpenses - r.partnerFee;
            return (
              <Card key={r.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-primary">{r.id} · {r.caseId} · {r.drrId}</p>
                    <p className="text-sm font-semibold">{r.payer} → {r.receivingBank} ({r.bankRef})</p>
                  </div>
                  <StatusBadge label={r.status} tone={r.status === 'Allocated' || r.status === 'Confirmed' ? 'success' : 'warning'} />
                </div>
                <div className="grid gap-2 border-t border-border/60 pt-3 sm:grid-cols-5">
                  <div><p className="text-[10px] text-muted-foreground">Gross Received</p><p className="font-semibold tabular-nums">{formatMoneyExact(r.grossAmount, r.currency)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Enforcement Exp.</p><p className="text-rose-600 tabular-nums">−{formatMoneyExact(r.enforcementExpenses, r.currency)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Recovery Exp.</p><p className="text-rose-600 tabular-nums">−{formatMoneyExact(r.recoveryExpenses, r.currency)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Partner Fee</p><p className="text-rose-600 tabular-nums">−{formatMoneyExact(r.partnerFee, r.currency)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Net to Beneficiary</p><p className="font-semibold text-primary tabular-nums">{formatMoneyExact(net, r.currency)}</p></div>
                </div>
                {r.status === 'Bank Confirmation Pending' && (
                  <Button size="xs" className="gap-1 rounded-full" onClick={() => onConfirmReceipt(r.id)}>
                    <KeyRound className="size-3" /> Confirm Bank Receipt &amp; Allocate
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice / Case</TableHead>
                  <TableHead>Partner</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Total Payable</TableHead>
                  <TableHead>Approval</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map(inv => {
                  const total = inv.feeAmount + inv.taxAmount + inv.reimbursable;
                  return (
                    <TableRow key={inv.id}>
                      <TableCell><p className="font-mono text-[11px] font-semibold text-primary">{inv.id}</p><p className="text-[10.5px] text-muted-foreground">{inv.caseId}</p></TableCell>
                      <TableCell className="text-xs font-semibold">{inv.partnerName}</TableCell>
                      <TableCell className="text-xs">{inv.feeCategory}</TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(total, inv.currency)}</TableCell>
                      <TableCell><StatusBadge label={inv.approvalStatus} tone={inv.approvalStatus === 'Approved' ? 'success' : 'warning'} /></TableCell>
                      <TableCell><StatusBadge label={inv.paymentStatus} tone={inv.paymentStatus === 'Paid' ? 'success' : 'info'} /></TableCell>
                      <TableCell className="text-right">
                        {inv.approvalStatus !== 'Approved' ? (
                          <Button size="xs" className="gap-1 rounded-full" onClick={() => onApproveInvoice(inv.id)}>
                            <Receipt className="size-3" /> Approve Fee
                          </Button>
                        ) : (
                          <CheckCircle2 className="ml-auto size-4 text-emerald-600" />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

/* ── 8. PORTFOLIO, INTELLIGENCE, COMMS, OPS, SETTINGS & REPORTS ────────────── */
export function RecoveryIntelOpsView({
  initialTab,
  portfolios,
  exceptions,
  comms,
  onResolveException,
}: {
  initialTab: 'portfolio' | 'intelligence' | 'communications' | 'operations' | 'settings' | 'reports';
  portfolios: RecoveryPortfolioRecord[];
  exceptions: OperationsExceptionItem[];
  comms: RecoveryCommItem[];
  onResolveException: (id: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const exportReport = (name: string) => {
    const csv = ['Portfolio,Exposure,Confirmed Recovered,Expenses', ...portfolios.map(p => `"${p.name}",${p.assignedExposure},${p.confirmedRecovered},${p.recoveryExpenses}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `boldfi-${name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${name} exported to CSV.`);
  };

  return (
    <div className="space-y-6">
      <RecSubPageHeader
        icon={TrendingUp}
        eyebrow="Portfolio · Analytics · Operations"
        title="Recovery Portfolio, Intelligence & Governance"
        description="Consolidated exposure analytics, exception queues, privileged communications, institution settings, and audit-ready reports."
      >
        <div className="mt-5 flex flex-wrap gap-1.5">
          {[
            { id: 'portfolio', label: 'Portfolios' },
            { id: 'intelligence', label: 'Intelligence' },
            { id: 'operations', label: `Exceptions (${exceptions.filter(e => e.status !== 'Resolved').length})` },
            { id: 'communications', label: 'Comms' },
            { id: 'reports', label: 'Reports' },
            { id: 'settings', label: 'Settings' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                tab === t.id ? 'bg-primary text-white shadow-xs' : 'bg-white/75 text-muted-foreground hover:text-foreground dark:bg-white/[0.06]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </RecSubPageHeader>

      {tab === 'portfolio' && (
        <div className="grid gap-4 md:grid-cols-2">
          {portfolios.map(p => (
            <Card key={p.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary">{p.id} · {p.drrCount} DRRs</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{p.name}</h3>
                </div>
                <StatusBadge label={p.status} tone="info" />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Assigned Exposure</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(p.assignedExposure, p.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Confirmed Recovered</dt><dd className="font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatMoneyExact(p.confirmedRecovered, p.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Jurisdictions</dt><dd>{p.jurisdictions.join(', ')}</dd></div>
                <div><dt className="text-muted-foreground">Expenses</dt><dd className="tabular-nums">{formatMoneyExact(p.recoveryExpenses, p.currency)}</dd></div>
              </dl>
            </Card>
          ))}
        </div>
      )}

      {tab === 'intelligence' && (
        <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Confirmed Collections vs. Target ($K)</h3>
              <p className="text-xs text-muted-foreground">Illustrative cohort-adjusted recovery performance across active mandates.</p>
            </div>
            <StatusBadge label="Live Series" tone="success" />
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={RECOVERY_TREND_SERIES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => `$${v ?? 0}K`} />
                <Area type="monotone" dataKey="collectedK" name="Confirmed Collected" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
                <Area type="monotone" dataKey="targetK" name="Recovery Target" stroke="#0052ff" fill="#0052ff" fillOpacity={0.08} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {tab === 'operations' && (
        <div className="space-y-3">
          {exceptions.map(e => (
            <Card key={e.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldAlert className="size-4 text-amber-600" />
                  <span className="font-mono font-semibold text-primary">{e.id} · {e.drrId}</span>
                  <StatusBadge label={e.severity} tone={e.severity === 'Critical' ? 'danger' : 'warning'} />
                  <StatusBadge label={e.category} tone="neutral" />
                </div>
                <p className="text-muted-foreground">{e.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={e.status} tone={e.status === 'Resolved' ? 'success' : 'warning'} />
                {e.status !== 'Resolved' && (
                  <Button size="xs" className="rounded-full" onClick={() => onResolveException(e.id)}>Resolve</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'communications' && (
        <div className="space-y-2.5">
          {comms.map(c => (
            <Card key={c.id} className={cn('glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-xs', c.scope === 'Internal Privileged' ? 'border-amber-500/30 bg-amber-500/[0.04]' : 'border-white/85 dark:border-white/[0.11]')}>
              <div className="flex items-start gap-2.5">
                {c.scope === 'Internal Privileged' ? <Lock className="mt-0.5 size-4 text-amber-600" /> : c.category === 'Payment' ? <Bell className="mt-0.5 size-4 text-primary" /> : <MessageSquare className="mt-0.5 size-4 text-primary" />}
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-[11px] text-muted-foreground">{c.sender} · {c.contextRef} · {c.at}</p>
                </div>
              </div>
              <StatusBadge label={c.scope} tone={c.scope === 'Internal Privileged' ? 'warning' : 'info'} />
            </Card>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="grid gap-4 md:grid-cols-3">
          {['Recovery Portfolio Summary', 'Collections & PTP Register', 'Confirmed Proceeds & Reconciliation'].map(rep => (
            <Card key={rep} className="glass-card flex flex-col justify-between gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div>
                <Scale className="size-5 text-primary" />
                <h3 className="mt-2 text-sm font-semibold">{rep}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground">Audit-ready CSV export reflecting reconciled balances only.</p>
              </div>
              <Button size="xs" variant="outline" className="w-full gap-1.5 rounded-full" onClick={() => exportReport(rep)}>
                <Download className="size-3" /> Export CSV
              </Button>
            </Card>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Settings className="size-4 text-primary" /> Institution Recovery Preferences
          </h3>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Permitted Jurisdictions</dt><dd className="mt-0.5 font-semibold">Kenya, Nigeria, Ghana, Germany, United Kingdom</dd></div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Settlement Approval Authority</dt><dd className="mt-0.5 font-semibold">Dual sign-off required above $100,000</dd></div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Proceeds Bank Account</dt><dd className="mt-0.5 font-mono font-semibold">Std Chartered Institutional ·•••4821</dd></div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Partner Billing Control</dt><dd className="mt-0.5 font-semibold">Approval &amp; execution strictly separated</dd></div>
          </dl>
        </Card>
      )}
    </div>
  );
}
