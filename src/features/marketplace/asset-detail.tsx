import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  formatMoneyExact,
  MARKET_META,
  type EvidenceDoc,
  type InstitutionalUser,
  type Opportunity,
} from './types';
import {
  handleImgFallback,
  marketTone,
  PageShell,
  resolveAssetImage,
  StatusBadge,
} from './ui-kit';

const LIFECYCLE_STAGES = [
  'Originated',
  'Verified',
  'Published',
  'EOI / Trading',
  'Authorized',
  'Settled',
];

export function AssetDetailPage({
  opportunity,
  currentUser,
  saved,
  compared,
  onToggleSave,
  onToggleCompare,
  onAction,
  onNavigate,
  onBack,
}: {
  opportunity: Opportunity;
  currentUser: InstitutionalUser;
  saved: boolean;
  compared: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onAction: (item: Opportunity) => void;
  onNavigate: (path: string) => void;
  onBack: () => void;
}) {
  const [previewDoc, setPreviewDoc] = useState<EvidenceDoc | null>(null);
  const [msgScope, setMsgScope] = useState<'external' | 'internal'>('external');
  const [msgDraft, setMsgDraft] = useState('');
  const [messages, setMessages] = useState([
    {
      scope: 'external' as const,
      sender: opportunity.originator,
      at: '25 Dec · 14:20',
      text: 'All verified evidence bundles are available inside the document room. Happy to address diligence questions.',
    },
    {
      scope: 'internal' as const,
      sender: 'Credit Risk Desk',
      at: '25 Dec · 16:05',
      text: 'Internal note only: obligor concentration remains within approved single-name threshold.',
    },
  ]);

  const currentStage = opportunity.market === 'primary' ? 2 : 3;

  const sendMsg = () => {
    if (!msgDraft.trim()) return;
    setMessages(prev => [
      ...prev,
      { scope: msgScope, sender: currentUser.name, at: 'Just now', text: msgDraft.trim() },
    ]);
    setMsgDraft('');
  };

  return (
    <PageShell className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to {MARKET_META[opportunity.market].name}
      </button>

      {/* DRR Lifecycle Ribbon */}
      <Card className="glass-card rounded-2xl border border-white/80 p-4 dark:border-white/[0.11]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-primary">{opportunity.drrId} · Universal Asset Record</span>
            {opportunity.tokenSymbol && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-primary">
                Tokenised: {opportunity.tokenSymbol}
              </span>
            )}
          </div>
          <StatusBadge label={opportunity.listingStatus} tone={marketTone(opportunity.market)} />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {LIFECYCLE_STAGES.map((stage, i) => (
            <div key={stage} className="flex min-w-[100px] flex-1 items-center gap-1.5">
              <span
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                  i < currentStage
                    ? 'bg-emerald-600 text-white'
                    : i === currentStage
                      ? 'bg-primary text-white ring-3 ring-primary/20'
                      : 'bg-muted text-muted-foreground',
                )}
              >
                {i < currentStage ? '✓' : i + 1}
              </span>
              <span className={cn('text-[11px] whitespace-nowrap', i === currentStage ? 'font-semibold text-primary' : 'text-muted-foreground')}>
                {stage}
              </span>
              {i < LIFECYCLE_STAGES.length - 1 && <span className="h-px flex-1 bg-border" />}
            </div>
          ))}
        </div>
      </Card>

      {/* 2-Column Product-Style Detail Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Summary Card with Editorial Cover */}
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/80 p-0 dark:border-white/[0.11]">
            <div className="relative h-56 w-full overflow-hidden bg-[#0a1a3a]">
              <img
                src={resolveAssetImage(opportunity.image)}
                alt={opportunity.title}
                onError={handleImgFallback}
                className="size-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#041c4b]/85 via-[#041c4b]/25 to-transparent"
              />
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-2 text-white">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={MARKET_META[opportunity.market].name} tone={marketTone(opportunity.market)} className="bg-white/95 text-[#041c4b]" />
                  <span className="rounded-md bg-black/40 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    {opportunity.assetCategory} · {opportunity.industry}
                  </span>
                  {opportunity.saleMechanism && (
                    <StatusBadge label={opportunity.saleMechanism} tone="warning" className="bg-amber-500 text-white ring-0" />
                  )}
                </div>
                {opportunity.tokenSymbol && (
                  <Button
                    size="xs"
                    className="gap-1 rounded-lg bg-[#00e6b8] text-[#041c4b] hover:bg-[#00e6b8]/90"
                    onClick={() => onNavigate(`/trade?symbol=${opportunity.tokenSymbol}`)}
                  >
                    <Repeat2 className="size-3" /> Trade {opportunity.tokenSymbol}
                  </Button>
                )}
              </div>
            </div>

            <div className="p-6">
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px]">
                {opportunity.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{opportunity.summary}</p>

              {/* Financial Structure */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Gross Face Value', value: formatMoneyExact(opportunity.faceValue, opportunity.currency) },
                  { label: `${opportunity.headlineLabel} (${opportunity.pricingBasis})`, value: formatMoneyExact(opportunity.headlineAmount, opportunity.currency) },
                  { label: opportunity.rateLabel, value: opportunity.indicativeRate },
                ].map(m => (
                  <div key={m.label} className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <p className="text-[10.5px] font-medium text-muted-foreground">{m.label}</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Counterparties */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="glass-card rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Originator / Seller</p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">{opportunity.originator}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-muted-foreground">
                <Globe2 className="size-3.5" /> Jurisdiction: {opportunity.jurisdiction}
              </p>
            </Card>
            <Card className="glass-card rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Obligor / Debtor</p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">{opportunity.obligor}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-muted-foreground">
                <Globe2 className="size-3.5" /> Country: {opportunity.obligorCountry}
              </p>
            </Card>
          </div>

          {/* Evidence & Watermarked Document Room */}
          <Card className="glass-card rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-primary" />
                <h2 className="text-base font-semibold">Evidence &amp; Document Room</h2>
              </div>
              <StatusBadge label="Watermarked · Audit Logged" tone="info" />
            </div>
            <div className="space-y-2.5">
              {opportunity.documents.map(doc => (
                <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                  <div className="flex items-center gap-3">
                    {doc.confidential ? (
                      <Lock className="size-4 text-amber-600" />
                    ) : (
                      <FileText className="size-4 text-primary" />
                    )}
                    <div>
                      <p className="font-semibold text-foreground">{doc.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {doc.type} · {doc.size} · Uploaded {doc.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={doc.status} tone={doc.status === 'Verified' ? 'success' : doc.status === 'Restricted' ? 'warning' : 'info'} />
                    <Button size="xs" variant="outline" className="gap-1" onClick={() => setPreviewDoc(doc)}>
                      <Eye className="size-3" /> Preview
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Risk Intelligence & Legal Enforceability */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="glass-card rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <ShieldAlert className="size-4 text-primary" /> Risk Intelligence
                </p>
                <StatusBadge label="Analytical Output" tone="neutral" />
              </div>
              <dl className="space-y-2 text-[12px]">
                <div className="flex justify-between"><dt className="text-muted-foreground">Risk Grade</dt><dd className="font-semibold">{opportunity.riskGrade}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Recovery Probability</dt><dd className="font-semibold tabular-nums">{opportunity.recoveryProb ?? 90}%</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Fraud Signal</dt><dd className="font-semibold">{opportunity.fraudProb ?? 'Low (1.5%)'}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Liquidity Score</dt><dd className="font-semibold tabular-nums">{opportunity.liquidityScore ?? 82} / 100</dd></div>
              </dl>
              <p className="mt-3 text-[10.5px] leading-snug text-muted-foreground">
                Model-generated assessments are analytical indicators — not legal opinions or guaranteed repayment predictions.
              </p>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
              <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
                <Scale className="size-4 text-primary" /> Legal &amp; Enforceability
              </p>
              <dl className="space-y-2 text-[12px]">
                <div><dt className="text-[10.5px] text-muted-foreground">Governing Law</dt><dd className="font-medium">{opportunity.governingLaw}</dd></div>
                <div><dt className="text-[10.5px] text-muted-foreground">Assignment Eligibility</dt><dd className="font-medium">{opportunity.assignmentEligibility}</dd></div>
                <div><dt className="text-[10.5px] text-muted-foreground">Security / Collateral</dt><dd className="font-medium">{opportunity.collateral}</dd></div>
                <div><dt className="text-[10.5px] text-muted-foreground">Dispute Status</dt><dd className="font-medium">{opportunity.disputeStatus}</dd></div>
              </dl>
            </Card>
          </div>

          {/* Chronological Timeline */}
          <Card className="glass-card rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
            <h2 className="mb-4 text-base font-semibold">DRR Lifecycle Timeline</h2>
            <ol className="space-y-3">
              {opportunity.timeline.map((ev, i) => (
                <li key={i} className="flex gap-3 text-xs">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <div className="flex-1 rounded-xl border border-border/60 bg-background/60 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{ev.title}</span>
                      <span className="text-[10.5px] tabular-nums text-muted-foreground">{ev.date}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{ev.note} — <span className="text-foreground">{ev.actor}</span></p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          {/* Contextual Communication Panel */}
          <Card className="glass-card rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <MessageSquare className="size-4 text-primary" /> Contextual Communications
              </h2>
              <div className="inline-flex rounded-lg border border-border/70 bg-background p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setMsgScope('external')}
                  className={cn('rounded-md px-2.5 py-1 font-semibold', msgScope === 'external' ? 'bg-primary text-white' : 'text-muted-foreground')}
                >
                  Counterparty
                </button>
                <button
                  type="button"
                  onClick={() => setMsgScope('internal')}
                  className={cn('rounded-md px-2.5 py-1 font-semibold', msgScope === 'internal' ? 'bg-amber-600 text-white' : 'text-muted-foreground')}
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
                      'rounded-xl border p-3 text-xs',
                      msgScope === 'internal' ? 'border-amber-500/30 bg-amber-500/[0.06]' : 'border-border/60 bg-background/60',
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
            <div className="mt-3 flex gap-2">
              <Textarea
                rows={2}
                value={msgDraft}
                onChange={e => setMsgDraft(e.target.value)}
                placeholder={msgScope === 'internal' ? 'Add private internal institutional note…' : 'Message counterparty through BoldFi…'}
                className="text-xs"
              />
              <Button size="sm" className="h-auto gap-1.5 px-4" onClick={sendMsg}>
                <Send className="size-3.5" /> Send
              </Button>
            </div>
          </Card>
        </div>

        {/* Sticky Contextual Action Panel */}
        <div className="lg:col-span-4">
          <div className="sticky top-[96px] space-y-4">
            <Card className="glass-panel rounded-2xl border border-white/85 p-5 shadow-[0_22px_50px_-24px_rgba(0,82,255,0.22)] dark:border-white/[0.12]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
                {opportunity.pricingBasis} Participation
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatMoneyExact(opportunity.headlineAmount, opportunity.currency)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {opportunity.headlineLabel} · {opportunity.indicativeRate}
              </p>

              <dl className="mt-4 space-y-2 border-y border-border/60 py-3.5 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Deadline</dt><dd className="font-semibold">{opportunity.deadline}</dd></div>
                {opportunity.minimumTicket && (
                  <div className="flex justify-between"><dt className="text-muted-foreground">Minimum Ticket</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(opportunity.minimumTicket, opportunity.currency)}</dd></div>
                )}
                <div className="flex justify-between"><dt className="text-muted-foreground">Maturity</dt><dd className="font-medium">{opportunity.maturityDate}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Acting As</dt><dd className="font-medium">{currentUser.institution}</dd></div>
              </dl>

              <div className="mt-4 space-y-2">
                <Button size="lg" className="h-11 w-full rounded-xl text-xs font-semibold shadow-sm" onClick={() => onAction(opportunity)}>
                  {opportunity.market === 'primary'
                    ? 'Submit Expression of Interest'
                    : opportunity.market === 'secondary'
                      ? 'Submit Token Trade Order'
                      : opportunity.market === 'liquidation'
                        ? 'Submit Liquidation Bid'
                        : 'Submit Recovery Proposal'}
                </Button>
                {opportunity.tokenSymbol && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold"
                    onClick={() => onNavigate(`/trade?symbol=${opportunity.tokenSymbol}`)}
                  >
                    <Repeat2 className="size-3.5 text-primary" /> Open Order Book ({opportunity.tokenSymbol})
                  </Button>
                )}
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-xl text-xs" onClick={() => onToggleSave(opportunity.id)}>
                  <Bookmark className={cn('size-3.5', saved && 'fill-current text-primary')} /> {saved ? 'Saved' : 'Save'}
                </Button>
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-xl text-xs" onClick={() => onToggleCompare(opportunity.id)}>
                  <GitCompareArrows className="size-3.5" /> {compared ? 'Comparing' : 'Compare'}
                </Button>
              </div>
            </Card>

            {/* Independent Verification Checklist */}
            <Card className="glass-card rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
              <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="size-4 text-primary" /> Independent Assessments
              </p>
              <div className="space-y-2">
                {[
                  { label: 'Institution KYB Verification', ok: opportunity.verification.institutionVerified },
                  { label: 'Asset Existence Verification', ok: opportunity.verification.assetVerified },
                  { label: 'Evidence Completeness', ok: opportunity.verification.evidenceComplete },
                  { label: 'Legal Review & Enforceability', ok: opportunity.verification.legalReviewed },
                  { label: 'Ownership Verification', ok: opportunity.verification.ownershipVerified },
                  { label: 'AML & Sanctions Screening', ok: opportunity.verification.amlCleared },
                  { label: 'Transferability Eligibility', ok: opportunity.verification.transferable },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between gap-2">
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

      {/* Watermarked Document Preview Modal */}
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
              <div className="relative overflow-hidden rounded-xl border border-border bg-muted/40 p-8 text-center text-xs">
                <p className="pointer-events-none select-none font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/40">
                  CONFIDENTIAL · {currentUser.institution} · {opportunity.drrId}
                </p>
                <p className="mt-4 text-sm font-semibold text-foreground">
                  {previewDoc.confidential
                    ? 'Restricted Diligence Document'
                    : 'Verified Evidence Snapshot'}
                </p>
                <p className="mx-auto mt-1 max-w-sm text-[11px] text-muted-foreground">
                  {previewDoc.confidential
                    ? 'Download disabled. Full viewing requires active confidentiality acknowledgement and institutional authorization.'
                    : 'Checksum and issuer authenticity confirmed inside BoldFi Evidence Repository.'}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
