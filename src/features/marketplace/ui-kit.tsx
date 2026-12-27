import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Bookmark,
  CheckCircle2,
  Clock,
  GitCompareArrows,
  Globe2,
  Lock,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { MOTION_EASE, MOTION_SPRING } from './motion';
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  formatMoney,
  formatMoneyExact,
  MARKET_META,
  type InstitutionalUser,
  type MarketType,
  type NotificationItem,
  type OfferRecord,
  type Opportunity,
  type VerificationChecks,
} from './types';

export type PillTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const TONE_CLASS: Record<PillTone, string> = {
  success: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
  info: 'bg-primary/10 text-primary ring-primary/20',
  warning: 'bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300',
  danger: 'bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-300',
  neutral: 'bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300',
};

export function marketTone(market: MarketType): PillTone {
  if (market === 'primary') return 'info';
  if (market === 'secondary') return 'success';
  if (market === 'liquidation') return 'warning';
  return 'neutral';
}

export function resolveAssetImage(path?: string): string {
  if (!path) return `${import.meta.env.BASE_URL}1.png`;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

export function handleImgFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  const fallback = `${import.meta.env.BASE_URL}1.png`;
  const finalFallback = `${import.meta.env.BASE_URL}Glassy%20Blue%20Ribbon%20Flow.png`;
  if (!img.dataset.fb1) {
    img.dataset.fb1 = '1';
    img.src = fallback;
  } else if (!img.dataset.fb2) {
    img.dataset.fb2 = '1';
    img.src = finalFallback;
  }
}

export function StatusBadge({
  label,
  tone = 'neutral',
  className,
}: {
  label: string;
  tone?: PillTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[10.5px] font-semibold whitespace-nowrap ring-1 ring-inset',
        TONE_CLASS[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label}
    </span>
  );
}

/**
 * Separate institutional verification badges — avoids a single misleading
 * stamp by reporting each independent assessment clearly.
 */
export function VerificationPillRow({ checks }: { checks: VerificationChecks }) {
  const items = [
    { key: 'KYB', ok: checks.institutionVerified },
    { key: 'Asset', ok: checks.assetVerified },
    { key: 'Evidence', ok: checks.evidenceComplete },
    { key: 'Legal', ok: checks.legalReviewed },
    { key: 'AML', ok: checks.amlCleared },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {items.map(it => (
        <span
          key={it.key}
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset',
            it.ok
              ? 'bg-emerald-500/[0.08] text-emerald-700 ring-emerald-500/20 dark:text-emerald-300'
              : 'bg-amber-500/[0.09] text-amber-700 ring-amber-500/25 dark:text-amber-300',
          )}
        >
          {it.ok ? <CheckCircle2 className="size-2.5" /> : <Clock className="size-2.5" />}
          {it.key}
        </span>
      ))}
    </div>
  );
}

export function OpportunityCard({
  item,
  saved,
  compared,
  onToggleSave,
  onToggleCompare,
  onOpen,
  onAction,
}: {
  item: Opportunity;
  saved: boolean;
  compared: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpen: (item: Opportunity) => void;
  onAction: (item: Opportunity) => void;
}) {
  const actionLabel =
    item.market === 'primary'
      ? 'Express Interest'
      : item.market === 'secondary'
        ? 'Trade Position'
        : item.market === 'liquidation'
          ? item.saleMechanism === 'Open Auction'
            ? 'Place Bid'
            : 'Submit Offer'
          : 'Submit Proposal';

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: MOTION_EASE }}
      className="h-full will-change-transform"
    >
    <Card className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 p-0 transition-all duration-200 hover:border-primary/35 hover:shadow-[0_22px_46px_-22px_rgba(0,82,255,0.24)] dark:border-white/[0.11]">
      {/* 16:9 Editorial Stock Photography Cover */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0a1a3a]">
        <img
          src={resolveAssetImage(item.image)}
          alt={item.title}
          loading="lazy"
          decoding="async"
          onError={handleImgFallback}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041c4b]/75 via-[#041c4b]/15 to-transparent"
        />
        <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex h-5 items-center gap-1.5 rounded-full bg-white/92 px-2 text-[10px] font-semibold text-[#041c4b] shadow-xs backdrop-blur-md">
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  item.market === 'primary' && 'bg-primary',
                  item.market === 'secondary' && 'bg-emerald-500',
                  item.market === 'liquidation' && 'bg-amber-500',
                  item.market === 'recovery' && 'bg-slate-600',
                )}
              />
              {MARKET_META[item.market].shortName}
            </span>
            {item.tokenSymbol && (
              <span className="rounded-full bg-[#041c4b]/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7df9e2] ring-1 ring-white/20 backdrop-blur-md">
                {item.tokenSymbol}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={compared ? 'Remove from comparison' : 'Add to comparison'}
              onClick={e => {
                e.stopPropagation();
                onToggleCompare(item.id);
              }}
              className={cn(
                'grid size-8 place-items-center rounded-full border backdrop-blur-md transition-colors',
                compared
                  ? 'border-primary bg-primary text-white'
                  : 'border-white/60 bg-white/85 text-slate-700 hover:bg-white hover:text-primary',
              )}
            >
              <GitCompareArrows className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label={saved ? 'Remove from saved' : 'Save opportunity'}
              onClick={e => {
                e.stopPropagation();
                onToggleSave(item.id);
              }}
              className={cn(
                'grid size-8 place-items-center rounded-full border backdrop-blur-md transition-colors',
                saved
                  ? 'border-primary bg-primary text-white'
                  : 'border-white/60 bg-white/85 text-slate-700 hover:bg-white hover:text-primary',
              )}
            >
              <Bookmark className={cn('size-3.5', saved && 'fill-current')} />
            </button>
          </div>
        </div>

        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2 text-[10.5px] font-medium text-white/95">
          <span className="font-mono tracking-tight text-white">{item.drrId}</span>
          <span className="rounded-md bg-black/35 px-1.5 py-0.5 backdrop-blur-sm">
            {item.assetCategory}
          </span>
        </div>
      </div>

      {/* Card Body — locked flex column so footers align horizontally across rows */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <button type="button" onClick={() => onOpen(item)} className="flex flex-1 flex-col text-left">
          <h3 className="line-clamp-2 min-h-[2.6em] text-[15px] leading-snug font-semibold tracking-tight text-foreground group-hover:text-primary">
            {item.title}
          </h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {item.originator} → <span className="font-medium text-foreground/85">{item.obligor}</span>
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-border/60 bg-background/65 p-3">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-medium text-muted-foreground">{item.headlineLabel}</p>
              <p className="mt-0.5 text-base font-semibold tracking-tight tabular-nums text-foreground">
                {formatMoney(item.headlineAmount, item.currency)}
              </p>
              <p className="text-[10px] text-muted-foreground tabular-nums">
                Face: {formatMoney(item.faceValue, item.currency)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-medium text-muted-foreground">
                {item.rateLabel} ({item.pricingBasis})
              </p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-primary">{item.indicativeRate}</p>
              <p className="text-[10px] text-muted-foreground">
                {item.daysOverdue ? `${item.daysOverdue} DPD` : `Due ${item.maturityDate}`}
              </p>
            </div>
          </div>

          <div className="mt-auto space-y-2.5 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Globe2 className="size-3" /> {item.jurisdiction}
              </span>
              <span className="inline-flex items-center gap-1">
                Risk <strong className="text-foreground">{item.riskGrade}</strong>
              </span>
              {item.saleMechanism && (
                <span className="font-medium text-foreground/80">{item.saleMechanism}</span>
              )}
            </div>

            <VerificationPillRow checks={item.verification} />
          </div>
        </button>

        {item.recommendedReason && (
          <p className="rounded-lg bg-primary/[0.05] px-2.5 py-1.5 text-[10.5px] leading-snug text-primary">
            {item.recommendedReason}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2.5">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 gap-1 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            onClick={() => onOpen(item)}
          >
            View Details <ArrowRight className="size-3.5" />
          </Button>
          <Button size="sm" className="h-8 rounded-lg px-3 text-xs font-semibold shadow-xs" onClick={() => onAction(item)}>
            {actionLabel}
          </Button>
        </div>
      </div>
    </Card>
    </motion.div>
  );
}

export function CompareBar({
  items,
  onRemove,
  onClear,
  onOpenCompare,
}: {
  items: Opportunity[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenCompare: () => void;
}) {
  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={MOTION_SPRING}
          className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-3xl rounded-2xl border border-primary/30 bg-[#041c4b]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <GitCompareArrows className="size-4 text-[#00e6b8]" />
              <span className="font-semibold">Comparing {items.length} / 4</span>
              <div className="flex flex-wrap gap-1.5">
                {items.map(it => (
                  <span key={it.id} className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-[10.5px]">
                    {it.drrId}
                    <button type="button" onClick={() => onRemove(it.id)} aria-label="Remove">
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="xs" variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white" onClick={onClear}>
                Clear
              </Button>
              <Button size="xs" className="bg-[#00e6b8] text-[#041c4b] hover:bg-[#00e6b8]/90" onClick={onOpenCompare}>
                Compare Side-by-Side
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CompareDrawer({
  open,
  onClose,
  items,
  onOpenOpportunity,
}: {
  open: boolean;
  onClose: () => void;
  items: Opportunity[];
  onOpenOpportunity: (item: Opportunity) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
        <SheetHeader>
          <SheetTitle>Opportunity Comparison</SheetTitle>
          <SheetDescription>Side-by-side financial, risk, legal, and verification comparison across selected DRR records.</SheetDescription>
        </SheetHeader>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(it => (
            <Card key={it.id} className="flex flex-col gap-2.5 rounded-xl border p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge label={MARKET_META[it.market].shortName} tone={marketTone(it.market)} />
                <span className="font-mono text-[10px] text-primary">{it.drrId}</span>
              </div>
              <p className="font-semibold leading-snug">{it.title}</p>
              <dl className="space-y-1.5 border-t border-border/60 pt-2 text-[11px]">
                <div className="flex justify-between"><dt className="text-muted-foreground">Face Value</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(it.faceValue, it.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">{it.headlineLabel}</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(it.headlineAmount, it.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">{it.rateLabel}</dt><dd className="font-semibold text-primary">{it.indicativeRate}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Risk Grade</dt><dd className="font-semibold">{it.riskGrade}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Jurisdiction</dt><dd className="font-medium">{it.jurisdiction}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Recovery Prob.</dt><dd className="font-medium">{it.recoveryProb ?? '—'}%</dd></div>
              </dl>
              <VerificationPillRow checks={it.verification} />
              <Button size="xs" variant="outline" className="mt-auto" onClick={() => { onClose(); onOpenOpportunity(it); }}>
                Open DRR Detail
              </Button>
            </Card>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function OfferModal({
  opportunity,
  currentUser,
  onClose,
  onSubmit,
}: {
  opportunity: Opportunity | null;
  currentUser: InstitutionalUser;
  onClose: () => void;
  onSubmit: (offer: OfferRecord) => void;
}) {
  const [amount, setAmount] = useState('');
  const [terms, setTerms] = useState('');
  const [expiry, setExpiry] = useState('14 Jan 2027');
  const [notes, setNotes] = useState('');
  const [binding, setBinding] = useState(false);

  if (!opportunity) return null;

  const offerType: OfferRecord['offerType'] =
    opportunity.market === 'primary'
      ? 'Expression of Interest'
      : opportunity.market === 'secondary'
        ? 'Token Trade Order'
        : opportunity.market === 'liquidation'
          ? 'Liquidation Bid'
          : 'Recovery Proposal';

  const defaultAmt = String(opportunity.headlineAmount);

  const handleSend = () => {
    const num = Number((amount || defaultAmt).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(num) || num <= 0) return;
    onSubmit({
      id: `${opportunity.market === 'primary' ? 'EOI' : opportunity.market === 'secondary' ? 'ORD' : opportunity.market === 'liquidation' ? 'BID' : 'PRO'}-${884 + Math.floor(Math.random() * 100)}`,
      opportunityId: opportunity.id,
      drrId: opportunity.drrId,
      market: opportunity.market,
      offerType,
      counterparty: opportunity.originator,
      amount: num,
      currency: opportunity.currency,
      terms: terms.trim() || `${opportunity.indicativeRate} · standard documentation`,
      binding: opportunity.market === 'liquidation' ? true : binding,
      version: 1,
      expiry,
      approvalStatus: 'Pending Approval',
      status: 'Submitted',
      notes: notes.trim() || 'Submitted via BoldFi Institutional Marketplace.',
    });
    setAmount('');
    setTerms('');
    setNotes('');
    onClose();
  };

  return (
    <Dialog open={!!opportunity} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{offerType} — {opportunity.drrId}</DialogTitle>
          <DialogDescription className="text-xs">
            Submitting on behalf of <strong className="text-foreground">{currentUser.institution}</strong> ({currentUser.name}). Execution requires institutional authorization and wallet DvP settlement.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1 text-xs">
          <div className="rounded-xl border border-border/60 bg-muted/40 p-3">
            <p className="font-semibold text-foreground">{opportunity.title}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {opportunity.headlineLabel}: {formatMoneyExact(opportunity.headlineAmount, opportunity.currency)} · {opportunity.indicativeRate} ({opportunity.pricingBasis})
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Target Amount ({opportunity.currency})</Label>
              <Input
                className="h-9 text-xs tabular-nums"
                placeholder={defaultAmt}
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Validity Date</Label>
              <Input className="h-9 text-xs" value={expiry} onChange={e => setExpiry(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Indicative Commercial Terms</Label>
            <Input
              className="h-9 text-xs"
              placeholder={opportunity.market === 'recovery' ? 'e.g. 11% success fee · 180-day SLA' : `e.g. ${opportunity.indicativeRate} · T+0 DvP wallet settlement`}
              value={terms}
              onChange={e => setTerms(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 p-2.5">
            <button
              type="button"
              onClick={() => setBinding(false)}
              className={cn('flex-1 rounded-lg py-1.5 text-[11px] font-semibold transition-colors', !binding ? 'bg-primary text-white' : 'text-muted-foreground')}
            >
              Expression of Interest (Non-binding)
            </button>
            <button
              type="button"
              onClick={() => setBinding(true)}
              className={cn('flex-1 rounded-lg py-1.5 text-[11px] font-semibold transition-colors', binding ? 'bg-primary text-white' : 'text-muted-foreground')}
            >
              Firm {opportunity.market === 'liquidation' ? 'Auction Bid' : 'Order'}
            </button>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Conditions / Diligence Notes</Label>
            <Textarea rows={3} className="text-xs" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Conditions precedent, diligence items, or settlement rail preference..." />
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="size-3.5 text-primary" /> Maker-checker institutional sign-off required prior to DvP settlement.
          </p>
        </div>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSend}>Submit {offerType}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function NotificationDrawer({
  open,
  onClose,
  items,
  onMarkAllRead,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  items: NotificationItem[];
  onMarkAllRead: () => void;
  onSelect: (n: NotificationItem) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Bell className="size-4 text-primary" /> Notifications
          </SheetTitle>
          <SheetDescription>Real-time EOI updates, token trade fills, wallet settlements, and TSAS approvals.</SheetDescription>
        </SheetHeader>
        <div className="mt-4 flex justify-end">
          <Button size="xs" variant="outline" onClick={onMarkAllRead}>Mark all read</Button>
        </div>
        <div className="mt-3 space-y-2.5">
          {items.map(n => (
            <button
              key={n.id}
              type="button"
              onClick={() => { onSelect(n); onClose(); }}
              className={cn(
                'w-full rounded-xl border p-3.5 text-left text-xs transition-colors hover:border-primary/40',
                n.read ? 'border-border/60 bg-background/60' : 'border-primary/30 bg-primary/[0.05]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge label={n.category} tone={n.category === 'Approval' ? 'warning' : 'info'} />
                <span className="text-[10.5px] text-muted-foreground">{n.at}</span>
              </div>
              <p className="mt-1.5 font-semibold text-foreground">{n.title}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{n.summary}</p>
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function GlobalSearchModal({
  open,
  onClose,
  opportunities,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  opportunities: Opportunity[];
  onNavigate: (path: string) => void;
}) {
  const [q, setQ] = useState('');
  const trimmed = q.trim().toLowerCase();
  const matches = opportunities
    .filter(
      o =>
        !trimmed ||
        o.title.toLowerCase().includes(trimmed) ||
        o.drrId.toLowerCase().includes(trimmed) ||
        (o.tokenSymbol?.toLowerCase().includes(trimmed) ?? false) ||
        o.originator.toLowerCase().includes(trimmed) ||
        o.obligor.toLowerCase().includes(trimmed) ||
        o.jurisdiction.toLowerCase().includes(trimmed) ||
        o.assetCategory.toLowerCase().includes(trimmed),
    )
    .slice(0, 6);

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
          <Search className="size-4 text-muted-foreground" />
          <Input
            autoFocus
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search receivables, DRR IDs, tDRR symbols, obligors, jurisdictions…"
            className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
          <Button
            size="xs"
            variant="outline"
            onClick={() => {
              onClose();
              onNavigate(trimmed ? `/search?q=${encodeURIComponent(q.trim())}` : '/search');
            }}
          >
            All Results
          </Button>
        </div>
        <div className="max-h-96 space-y-1.5 overflow-y-auto p-3">
          {matches.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onClose();
                onNavigate(`/assets/${m.drrId}`);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors hover:bg-muted/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <StatusBadge label={MARKET_META[m.market].shortName} tone={marketTone(m.market)} />
                  <span className="font-mono text-[10.5px] text-primary">{m.drrId}</span>
                  {m.tokenSymbol && (
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                      {m.tokenSymbol}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate font-semibold text-foreground">{m.title}</p>
                <p className="truncate text-[11px] text-muted-foreground">{m.originator} · {m.jurisdiction}</p>
              </div>
              <span className="shrink-0 font-semibold tabular-nums">{formatMoney(m.headlineAmount, m.currency)}</span>
            </button>
          ))}
          {matches.length === 0 && (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No matching records. Try searching by DRR ID, token symbol, country, or asset category.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: MOTION_EASE }}
      className={cn('mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8', className)}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.34, ease: MOTION_EASE }}
      className="mb-5 flex flex-wrap items-end justify-between gap-3"
    >
      <div>
        {eyebrow && (
          <p className="mb-1 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
            <ShieldCheck className="size-3.5" /> {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
}
