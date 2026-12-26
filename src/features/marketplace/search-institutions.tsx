import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BellPlus,
  Building2,
  Globe2,
  Search,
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { Institution, Opportunity, TransactionRecord } from './types';
import { OpportunityCard, PageShell, StatusBadge } from './ui-kit';

export function GlobalSearchPage({
  initialQuery = '',
  opportunities,
  institutions,
  transactions,
  savedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onOpenOpportunity,
  onAction,
  onNavigate,
}: {
  initialQuery?: string;
  opportunities: Opportunity[];
  institutions: Institution[];
  transactions: TransactionRecord[];
  savedIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenOpportunity: (item: Opportunity) => void;
  onAction: (item: Opportunity) => void;
  onNavigate: (path: string) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState<'all' | 'primary' | 'secondary' | 'liquidation' | 'recovery' | 'institutions' | 'transactions'>('all');

  const q = query.trim().toLowerCase();
  const matchedOps = opportunities.filter(o => {
    if (scope !== 'all' && scope !== o.market) return false;
    return (
      !q ||
      o.title.toLowerCase().includes(q) ||
      o.drrId.toLowerCase().includes(q) ||
      o.originator.toLowerCase().includes(q) ||
      o.obligor.toLowerCase().includes(q) ||
      o.jurisdiction.toLowerCase().includes(q) ||
      o.assetCategory.toLowerCase().includes(q)
    );
  });

  const matchedInst = institutions.filter(
    i =>
      !q ||
      i.name.toLowerCase().includes(q) ||
      i.category.toLowerCase().includes(q) ||
      i.jurisdictions.some(j => j.toLowerCase().includes(q)),
  );

  const matchedTxns = transactions.filter(
    t => !q || t.id.toLowerCase().includes(q) || t.drrId.toLowerCase().includes(q) || t.title.toLowerCase().includes(q),
  );

  return (
    <PageShell className="space-y-6">
      <div className="glass-panel rounded-[24px] border border-white/80 p-6 dark:border-white/[0.11]">
        <h1 className="text-2xl font-semibold tracking-tight">Global Marketplace Search</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Permission-aware search across receivables, DRR references, primary pools, secondary positions, liquidation auctions, recovery mandates, institutions, and transactions.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute top-3 left-3.5 size-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search DRR-2026-88412, Kenya, automotive, trade receivables…"
              className="h-11 rounded-xl pl-10 text-sm"
            />
          </div>
          <Button
            variant="outline"
            className="h-11 gap-1.5 rounded-xl text-xs"
            onClick={() => toast.success('Saved search alert enabled', { description: `We will notify you when new matches appear for "${query || 'all markets'}".` })}
          >
            <BellPlus className="size-4 text-primary" /> Save Alert
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {([
            ['all', 'All Results'],
            ['primary', 'Primary'],
            ['secondary', 'Secondary'],
            ['liquidation', 'Liquidation'],
            ['recovery', 'Recovery'],
            ['institutions', 'Institutions'],
            ['transactions', 'Transactions'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setScope(id)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                scope === id ? 'border-primary bg-primary text-white' : 'border-border/70 bg-background/70 text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {scope !== 'institutions' && scope !== 'transactions' && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {matchedOps.map(op => (
            <OpportunityCard
              key={op.id}
              item={op}
              saved={savedIds.includes(op.id)}
              compared={compareIds.includes(op.id)}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onOpen={onOpenOpportunity}
              onAction={onAction}
            />
          ))}
        </div>
      )}

      {(scope === 'all' || scope === 'institutions') && matchedInst.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold">Institutions ({matchedInst.length})</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matchedInst.map(inst => (
              <button
                key={inst.id}
                type="button"
                onClick={() => onNavigate(`/institutions/${inst.id}`)}
                className="glass-card flex items-start gap-3 rounded-2xl border border-white/80 p-4 text-left hover:border-primary/40 dark:border-white/[0.11]"
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${inst.accent} text-xs font-bold text-white`}>
                  {inst.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{inst.name}</p>
                  <p className="text-[11px] font-medium text-primary">{inst.category}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{inst.jurisdictions.join(', ')}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {(scope === 'all' || scope === 'transactions') && matchedTxns.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold">Transactions ({matchedTxns.length})</h2>
          <div className="space-y-2">
            {matchedTxns.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => onNavigate(`/transactions/${t.id}`)}
                className="glass-card flex w-full items-center justify-between gap-3 rounded-xl border border-white/80 p-4 text-left text-xs hover:border-primary/40 dark:border-white/[0.11]"
              >
                <div>
                  <p className="font-mono text-[10.5px] text-primary">{t.id} · {t.drrId}</p>
                  <p className="font-semibold">{t.title}</p>
                </div>
                <StatusBadge label={t.status} tone={t.status === 'Completed' ? 'success' : 'info'} />
              </button>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}

export function InstitutionsPage({
  institutions,
  selectedId,
  onNavigate,
}: {
  institutions: Institution[];
  selectedId?: string;
  onNavigate: (path: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [partnerModal, setPartnerModal] = useState<Institution | null>(null);
  const [note, setNote] = useState('');

  const detail = selectedId ? institutions.find(i => i.id === selectedId) : undefined;

  if (detail) {
    return (
      <PageShell className="space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('/institutions')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Institutional Directory
        </button>

        <Card className="glass-panel rounded-[26px] border border-white/80 p-6 sm:p-8 dark:border-white/[0.11]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className={`grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${detail.accent} text-lg font-bold text-white shadow-md`}>
                {detail.initials}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight">{detail.name}</h1>
                  {detail.verified && <BadgeCheck className="size-5 text-primary" />}
                </div>
                <p className="text-sm font-medium text-primary">{detail.category} · {detail.capacity}</p>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground">{detail.description}</p>
              </div>
            </div>
            <Button size="sm" className="h-9 rounded-xl px-4 text-xs font-semibold" onClick={() => setPartnerModal(detail)}>
              Request Partnership
            </Button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border/60 bg-background/60 p-4 text-xs">
              <p className="font-semibold text-foreground">Operating Jurisdictions</p>
              <p className="mt-1.5 text-muted-foreground">{detail.jurisdictions.join(' · ')}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/60 p-4 text-xs">
              <p className="font-semibold text-foreground">Supported Capabilities</p>
              <p className="mt-1.5 text-muted-foreground">{detail.capabilities.join(' · ')}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/60 p-4 text-xs">
              <p className="font-semibold text-foreground">Verified Standing</p>
              <p className="mt-1.5 font-medium text-emerald-700 dark:text-emerald-300">{detail.performanceMetric}</p>
            </div>
          </div>
        </Card>

        <Dialog open={!!partnerModal} onOpenChange={v => !v && setPartnerModal(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base">Request Partnership — {detail.name}</DialogTitle>
              <DialogDescription className="text-xs">Introduce your institution through BoldFi’s verified messaging channel.</DialogDescription>
            </DialogHeader>
            <Textarea rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Outline financing mandate, jurisdictions, or recovery scope..." className="text-xs" />
            <DialogFooter>
              <Button size="sm" variant="outline" onClick={() => setPartnerModal(null)}>Cancel</Button>
              <Button size="sm" onClick={() => { setPartnerModal(null); setNote(''); toast.success(`Partnership request sent to ${detail.name}`); }}>
                Send Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageShell>
    );
  }

  const categories = ['All', ...Array.from(new Set(institutions.map(i => i.category)))];
  const visible = institutions.filter(i => {
    const q = query.trim().toLowerCase();
    if (category !== 'All' && i.category !== category) return false;
    return !q || i.name.toLowerCase().includes(q) || i.jurisdictions.some(j => j.toLowerCase().includes(q));
  });

  return (
    <PageShell className="space-y-6">
      <div className="glass-panel rounded-[26px] border border-white/80 p-6 sm:p-8 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">
              <Building2 className="size-3.5" /> Verified Directory
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Institutional Participants</h1>
            <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
              Discover verified banks, capital providers, secondary funds, liquidity providers, recovery agencies, and cross-border legal counsel.
            </p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
            <Input className="h-9 rounded-xl pl-8 text-xs" placeholder="Search institutions or countries…" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {categories.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold',
                category === c ? 'border-primary bg-primary text-white' : 'border-border/70 bg-background/70 text-muted-foreground hover:text-foreground',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map(inst => (
          <Card key={inst.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/80 p-5 dark:border-white/[0.11]">
            <div className="flex items-start gap-3">
              <span className={`grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${inst.accent} text-xs font-bold text-white`}>
                {inst.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-sm font-semibold">{inst.name}</h3>
                  {inst.verified && <BadgeCheck className="size-4 shrink-0 text-primary" />}
                </div>
                <p className="text-[11px] font-medium text-primary">{inst.category}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{inst.description}</p>
            <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Globe2 className="size-3" /> {inst.jurisdictions.join(', ')}
            </p>
            <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3">
              <span className="text-[11px] font-semibold text-foreground">{inst.performanceMetric}</span>
              <Button size="xs" variant="outline" onClick={() => onNavigate(`/institutions/${inst.id}`)}>
                View Profile
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
