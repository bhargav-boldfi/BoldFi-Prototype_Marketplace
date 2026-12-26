import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  KeyRound,
  Layers,
  Repeat2,
  ShieldCheck,
  Users,
  Wallet,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  formatMoneyExact,
  type InstitutionalUser,
  type OfferRecord,
  type Opportunity,
  type TokenTradeRecord,
  type TransactionRecord,
  type WalletAccount,
} from './types';
import { OpportunityCard, PageShell, StatusBadge } from './ui-kit';

type WorkspaceTab =
  | 'overview'
  | 'opportunities'
  | 'trades'
  | 'offers'
  | 'transactions'
  | 'approvals'
  | 'institution';

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'opportunities', label: 'Saved & Watchlist' },
  { id: 'trades', label: 'Token Trades' },
  { id: 'offers', label: 'EOIs, Bids & Offers' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'approvals', label: 'Approvals & TSAS' },
  { id: 'institution', label: 'Institution & Billing' },
];

export function MyBoldFiPage({
  initialTab = 'overview',
  currentUser,
  opportunities,
  savedIds,
  compareIds,
  offers,
  trades,
  wallets,
  transactions,
  onUpdateOffer,
  onAuthorizeTxn,
  onToggleSave,
  onToggleCompare,
  onOpenOpportunity,
  onAction,
  onNavigate,
}: {
  initialTab?: string;
  currentUser: InstitutionalUser;
  opportunities: Opportunity[];
  savedIds: string[];
  compareIds: string[];
  offers: OfferRecord[];
  trades: TokenTradeRecord[];
  wallets: WalletAccount[];
  transactions: TransactionRecord[];
  onUpdateOffer: (offer: OfferRecord) => void;
  onAuthorizeTxn: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenOpportunity: (item: Opportunity) => void;
  onAction: (item: Opportunity) => void;
  onNavigate: (path: string) => void;
}) {
  const validTab = TABS.some(t => t.id === initialTab) ? (initialTab as WorkspaceTab) : 'overview';
  const [tab, setTab] = useState<WorkspaceTab>(validTab);
  const [counterTarget, setCounterTarget] = useState<OfferRecord | null>(null);
  const [counterTerms, setCounterTerms] = useState('');

  const savedItems = opportunities.filter(o => savedIds.includes(o.id));
  const pendingApprovals = offers.filter(o => o.approvalStatus === 'Pending Approval');
  const pendingTxns = transactions.filter(t => t.status === 'Authorization Pending');

  const submitCounter = () => {
    if (!counterTarget || !counterTerms.trim()) return;
    onUpdateOffer({
      ...counterTarget,
      version: counterTarget.version + 1,
      terms: counterTerms.trim(),
      status: 'Counteroffer',
    });
    setCounterTarget(null);
    setCounterTerms('');
    toast.success('Counteroffer version recorded', { description: 'Previous offer version preserved in audit history.' });
  };

  return (
    <PageShell className="space-y-6">
      {/* Greeting Banner — NO sidebar */}
      <div className="glass-panel rounded-[26px] border border-white/80 p-6 sm:p-8 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
              My BoldFi · Private Institutional Workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back, {currentUser.name}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {currentUser.institution} ({currentUser.title}) — EOIs, tokenised DRR trades, wallet balances, and TSAS settlements.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold" onClick={() => onNavigate('/wallet')}>
              <Wallet className="size-3.5 text-primary" /> Wallet
            </Button>
            <Button size="sm" className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold" onClick={() => onNavigate('/trade')}>
              <Repeat2 className="size-3.5" /> Trading Desk
            </Button>
          </div>
        </div>

        {/* Horizontal workspace tabs */}
        <div className="mt-6 flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors',
                tab === t.id
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-background/60 text-muted-foreground hover:bg-background hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Saved Watchlist', value: savedItems.length, tab: 'opportunities' as WorkspaceTab, icon: Bookmark },
              { label: 'Token Trades', value: trades.length, tab: 'trades' as WorkspaceTab, icon: Repeat2 },
              { label: 'Active EOIs & Bids', value: offers.length, tab: 'offers' as WorkspaceTab, icon: BriefcaseBusiness },
              { label: 'Pending TSAS Approvals', value: pendingApprovals.length + pendingTxns.length, tab: 'approvals' as WorkspaceTab, icon: KeyRound },
            ].map(({ label, value, tab: target, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => setTab(target)}
                className="glass-card flex flex-col gap-2 rounded-2xl border border-white/80 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 dark:border-white/[0.11]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{label}</span>
                  <Icon className="size-4 text-primary" />
                </div>
                <p className="text-2xl font-semibold tabular-nums">{value}</p>
              </button>
            ))}
          </div>

          {/* Quick Wallet Snapshot */}
          <Card className="glass-card rounded-2xl border border-white/80 p-5 dark:border-white/[0.11]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wallet className="size-4 text-primary" />
                <h2 className="text-base font-semibold">Settlement Wallet Balances</h2>
              </div>
              <Button size="xs" variant="outline" onClick={() => onNavigate('/wallet')}>
                Manage Wallets <ArrowRight className="ml-1 size-3" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {wallets.map(w => (
                <div key={w.id} className="rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                  <p className="font-semibold text-foreground">{w.label}</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-primary">
                    {formatMoneyExact(w.available, w.currency)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                    Escrow hold: {formatMoneyExact(w.escrowHold, w.currency)}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-card rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
            <h2 className="mb-3 text-base font-semibold">Pending Actions Requiring Attention</h2>
            <div className="space-y-2.5 text-xs">
              {pendingTxns.map(tx => (
                <div key={tx.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-3.5">
                  <div>
                    <p className="font-semibold">{tx.id} — TSAS signature required ({tx.tsasSigned}/{tx.tsasRequired})</p>
                    <p className="text-[11px] text-muted-foreground">{tx.title} · {formatMoneyExact(tx.amount, tx.currency)}</p>
                  </div>
                  <Button size="xs" onClick={() => onNavigate(`/transactions/${tx.id}`)}>Review &amp; Sign</Button>
                </div>
              ))}
              {pendingApprovals.map(o => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/[0.05] p-3.5">
                  <div>
                    <p className="font-semibold">{o.id} — {o.offerType} v{o.version} ({o.status})</p>
                    <p className="text-[11px] text-muted-foreground">{o.counterparty} · {formatMoneyExact(o.amount, o.currency)}</p>
                  </div>
                  <Button size="xs" variant="outline" onClick={() => setTab('offers')}>Inspect Offer</Button>
                </div>
              ))}
              {pendingTxns.length === 0 && pendingApprovals.length === 0 && (
                <p className="rounded-xl bg-muted/40 p-6 text-center text-muted-foreground">
                  You’re all caught up. There are no approvals waiting for your action.
                </p>
              )}
            </div>
          </Card>
        </div>
      )}

      {tab === 'opportunities' && (
        savedItems.length === 0 ? (
          <Card className="glass-card rounded-2xl border p-12 text-center">
            <Bookmark className="mx-auto size-8 text-muted-foreground/60" />
            <h3 className="mt-3 text-base font-semibold">No saved opportunities</h3>
            <p className="mt-1 text-xs text-muted-foreground">Save opportunities across any of the four markets to revisit and compare them here.</p>
            <Button size="sm" className="mt-4" onClick={() => onNavigate('/marketplace')}>Explore Marketplace</Button>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {savedItems.map(op => (
              <OpportunityCard
                key={op.id}
                item={op}
                saved
                compared={compareIds.includes(op.id)}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
                onOpen={onOpenOpportunity}
                onAction={onAction}
              />
            ))}
          </div>
        )
      )}

      {tab === 'trades' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/80 dark:border-white/[0.11]">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Layers className="size-4 text-primary" /> Tokenised DRR Trades
            </h2>
            <Button size="xs" onClick={() => onNavigate('/trade')}>Open Trading Desk</Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trade</TableHead>
                  <TableHead>Instrument</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-right">Notional</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Settlement</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-[11px] font-semibold">{t.id}</TableCell>
                    <TableCell className="font-mono text-xs text-primary">{t.symbol}</TableCell>
                    <TableCell><StatusBadge label={t.side} tone={t.side === 'Buy' ? 'success' : 'danger'} /></TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(t.notional, t.currency)}</TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">{t.pricePct.toFixed(2)}%</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(t.settlementAmount, t.currency)}</TableCell>
                    <TableCell><StatusBadge label={t.status} tone={t.status === 'Settled' ? 'success' : 'info'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {tab === 'offers' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/80 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref</TableHead>
                  <TableHead>Type / DRR</TableHead>
                  <TableHead>Counterparty</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Terms &amp; Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offers.map(o => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-[11px] font-semibold">{o.id}</TableCell>
                    <TableCell>
                      <p className="text-xs font-semibold">{o.offerType}</p>
                      <p className="font-mono text-[10.5px] text-primary">{o.drrId}</p>
                    </TableCell>
                    <TableCell className="text-xs">{o.counterparty}</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(o.amount, o.currency)}</TableCell>
                    <TableCell className="text-xs">
                      <p>{o.terms}</p>
                      <p className="text-[10.5px] text-muted-foreground">v{o.version} · {o.binding ? 'Binding' : 'Indicative'} · Exp {o.expiry}</p>
                    </TableCell>
                    <TableCell><StatusBadge label={o.status} tone={o.status === 'Accepted' ? 'success' : 'info'} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button size="xs" variant="outline" onClick={() => { setCounterTarget(o); setCounterTerms(o.terms); }}>
                          Counter
                        </Button>
                        {o.approvalStatus === 'Pending Approval' && (
                          <Button size="xs" onClick={() => { onUpdateOffer({ ...o, approvalStatus: 'Approved', status: 'Accepted' }); toast.success(`Offer ${o.id} approved`); }}>
                            Approve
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
      )}

      {tab === 'transactions' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/80 dark:border-white/[0.11]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction</TableHead>
                  <TableHead>Type / DRR</TableHead>
                  <TableHead>Counterparty</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>TSAS Auth</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map(t => (
                  <TableRow key={t.id} className="cursor-pointer hover:bg-muted/40" onClick={() => onNavigate(`/transactions/${t.id}`)}>
                    <TableCell className="font-mono text-[11px] font-semibold">{t.id}</TableCell>
                    <TableCell>
                      <p className="text-xs font-semibold">{t.type}</p>
                      <p className="font-mono text-[10.5px] text-primary">{t.drrId}</p>
                    </TableCell>
                    <TableCell className="text-xs">{t.counterparty}</TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(t.amount, t.currency)}</TableCell>
                    <TableCell className="text-xs tabular-nums">{t.tsasSigned}/{t.tsasRequired} signed</TableCell>
                    <TableCell><StatusBadge label={t.status} tone={t.status === 'Completed' ? 'success' : t.status === 'Authorization Pending' ? 'warning' : 'info'} /></TableCell>
                    <TableCell className="text-right">
                      <Button size="xs" variant="outline">Track <ArrowRight className="ml-1 size-3" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {tab === 'approvals' && (
        <Card className="glass-card space-y-3 rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            <h2 className="text-base font-semibold">Institutional Approval &amp; TSAS Queue</h2>
          </div>
          {pendingTxns.map(tx => (
            <div key={tx.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4 text-xs">
              <div>
                <p className="font-semibold">{tx.id} — {tx.title}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {tx.type} · {formatMoneyExact(tx.amount, tx.currency)} · Signatories {tx.tsasSigned}/{tx.tsasRequired}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="xs" variant="outline" onClick={() => onNavigate(`/transactions/${tx.id}`)}>Inspect</Button>
                <Button size="xs" onClick={() => onAuthorizeTxn(tx.id)}>Authorize Signature</Button>
              </div>
            </div>
          ))}
          {pendingTxns.length === 0 && (
            <p className="rounded-xl bg-emerald-500/[0.06] p-5 text-center text-xs text-emerald-700 dark:text-emerald-300">
              All pending TSAS transaction authorizations have been completed.
            </p>
          )}
        </Card>
      )}

      {tab === 'institution' && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="glass-card space-y-2 rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
            <Building2 className="size-5 text-primary" />
            <h3 className="text-sm font-semibold">Institution Profile</h3>
            <p className="text-muted-foreground">{currentUser.institution}</p>
            <p className="text-[11px] text-muted-foreground">{currentUser.jurisdiction}</p>
            <StatusBadge label="KYB Verified" tone="success" />
          </Card>
          <Card className="glass-card space-y-2 rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
            <Users className="size-5 text-primary" />
            <h3 className="text-sm font-semibold">Signatory &amp; Risk Policies</h3>
            <p className="text-muted-foreground">Dual-signatory TSAS required above $500K. Maker-checker segregation active across EOIs and wallet withdrawals.</p>
            <StatusBadge label="Policy Enforced" tone="info" />
          </Card>
          <Card className="glass-card space-y-2 rounded-2xl border border-white/80 p-5 text-xs dark:border-white/[0.11]">
            <CreditCard className="size-5 text-primary" />
            <h3 className="text-sm font-semibold">Platform Fees &amp; Billing</h3>
            <p className="text-muted-foreground">Exchange access fees and custody charges are invoiced separately from receivable consideration and DvP settlements.</p>
            <StatusBadge label="Institutional Tier" tone="success" />
          </Card>
        </div>
      )}

      <Dialog open={!!counterTarget} onOpenChange={v => !v && setCounterTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Submit Counteroffer — {counterTarget?.id}</DialogTitle>
            <DialogDescription className="text-xs">Creates version {(counterTarget?.version ?? 1) + 1} while retaining prior revisions.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-1">
            <Label className="text-xs">Revised Commercial Terms</Label>
            <Input value={counterTerms} onChange={e => setCounterTerms(e.target.value)} className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setCounterTarget(null)}>Cancel</Button>
            <Button size="sm" onClick={submitCounter}>Send Counteroffer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

const TXN_STAGES = [
  'Initiated',
  'Due Diligence',
  'Approval',
  'TSAS Authorization',
  'Funding',
  'Settlement Processing',
  'Completed',
];

export function TransactionDetailPage({
  txn,
  onAuthorize,
  onBack,
}: {
  txn: TransactionRecord;
  onAuthorize: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <PageShell className="max-w-4xl space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-3.5" /> Back to My Transactions
      </button>

      <Card className="glass-panel rounded-[26px] border border-white/80 p-6 sm:p-8 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold text-primary">{txn.id} · {txn.drrId}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">{txn.title}</h1>
            <p className="mt-1 text-xs text-muted-foreground">{txn.type} · Counterparty: {txn.counterparty}</p>
          </div>
          <StatusBadge label={txn.status} tone={txn.status === 'Completed' ? 'success' : txn.status === 'Authorization Pending' ? 'warning' : 'info'} />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
            <p className="text-[10.5px] text-muted-foreground">Consideration</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{formatMoneyExact(txn.amount, txn.currency)}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
            <p className="text-[10.5px] text-muted-foreground">TSAS Signatures</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{txn.tsasSigned} / {txn.tsasRequired}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
            <p className="text-[10.5px] text-muted-foreground">Settlement Reference</p>
            <p className="mt-1 font-mono text-sm font-semibold">{txn.settlementRef}</p>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <p className="text-xs font-semibold">Execution &amp; Settlement Progress</p>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TXN_STAGES.map((st, idx) => (
              <div key={st} className="flex min-w-[100px] flex-1 items-center gap-1.5">
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                    idx < txn.stageIndex || txn.status === 'Completed'
                      ? 'bg-emerald-600 text-white'
                      : idx === txn.stageIndex
                        ? 'bg-primary text-white ring-3 ring-primary/20'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {idx < txn.stageIndex || txn.status === 'Completed' ? <CheckCircle2 className="size-3.5" /> : idx + 1}
                </span>
                <span className="text-[10.5px] whitespace-nowrap text-muted-foreground">{st}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4 text-xs">
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <FileCheck2 className="size-4 text-primary" /> Accepted offers execute DvP settlement only after authorized wallet funding confirmation.
          </p>
          {txn.status === 'Authorization Pending' && (
            <Button size="sm" className="gap-1.5" onClick={() => onAuthorize(txn.id)}>
              <KeyRound className="size-3.5" /> Authorize TSAS Signature
            </Button>
          )}
        </div>
      </Card>
    </PageShell>
  );
}
