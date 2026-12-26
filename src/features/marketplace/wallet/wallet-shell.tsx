import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Landmark,
  ShieldCheck,
  TrendingUp,
  Wallet,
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
import { cn } from '@/lib/utils';
import {
  formatMoney,
  formatMoneyExact,
  type InstitutionalUser,
  type PaymentTx,
  type WalletAccount,
} from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import {
  handleImgFallback,
  PageShell,
  resolveAssetImage,
  SectionHeader,
  StatusBadge,
} from '../ui-kit';
import { WalletAccountDetail } from './wallet-account-detail';
import {
  BANK_ACCOUNTS,
  DIGITAL_WALLETS,
  INITIAL_APPROVAL_QUEUE,
  INITIAL_BENEFICIARIES,
  INITIAL_COMPLIANCE_ALERTS,
  INITIAL_DA_TRANSFERS,
  INITIAL_ESCROW_RESERVES,
  INITIAL_PAYMENT_INSTRUCTIONS,
  INITIAL_RECONCILIATION_ITEMS,
  INITIAL_RISK_INCIDENTS,
  INITIAL_WALLET_EXCEPTIONS,
  INITIAL_WHITELIST,
  WALLET_ANALYTICS_SERIES,
  WALLET_FX_RATES,
  toUsdValuation,
  type ApprovalQueueItem,
  type BankAccountRecord,
} from './wallet-data';
import {
  WalletAccountsWalletsView,
  WalletApprovalsView,
  WalletDigitalAssetsView,
  WalletFundingSettlementView,
  WalletOpsAdminView,
  WalletPaymentsView,
  WalletRiskComplianceView,
  WalletTreasuryLedgerView,
} from './wallet-execution-views';

type WalletRouteSection =
  | 'overview'
  | 'institution'
  | 'onboarding'
  | 'access'
  | 'bank-accounts'
  | 'virtual-accounts'
  | 'digital-wallets'
  | 'custody'
  | 'networks'
  | 'security'
  | 'payments'
  | 'beneficiaries'
  | 'internal-transfers'
  | 'international'
  | 'transfers'
  | 'approvals'
  | 'scheduled'
  | 'bulk-payments'
  | 'funding'
  | 'collections'
  | 'settlement'
  | 'escrow'
  | 'reconciliation'
  | 'balances'
  | 'liquidity'
  | 'fx'
  | 'fees'
  | 'ledger'
  | 'token-holdings'
  | 'onchain'
  | 'digital-settlement'
  | 'whitelisting'
  | 'compliance'
  | 'risk'
  | 'limits'
  | 'audit'
  | 'notifications'
  | 'analytics'
  | 'operations'
  | 'reports'
  | 'settings'
  | 'integrations';

const SUB_NAV: { id: string; label: string; path: string; matches: WalletRouteSection[] }[] = [
  { id: 'overview', label: 'Overview', path: '/wallet', matches: ['overview'] },
  { id: 'accounts', label: 'Accounts & Wallets', path: '/wallet/bank-accounts', matches: ['bank-accounts', 'virtual-accounts', 'digital-wallets', 'custody', 'networks', 'security'] },
  { id: 'payments', label: 'Payments', path: '/wallet/payments', matches: ['payments', 'beneficiaries', 'internal-transfers', 'international', 'transfers', 'scheduled', 'bulk-payments'] },
  { id: 'approvals', label: 'Approvals', path: '/wallet/approvals', matches: ['approvals'] },
  { id: 'settlement', label: 'Funding & Settlement', path: '/wallet/settlement', matches: ['funding', 'collections', 'settlement', 'escrow', 'reconciliation'] },
  { id: 'treasury', label: 'Treasury & Ledger', path: '/wallet/liquidity', matches: ['balances', 'liquidity', 'fx', 'fees', 'ledger'] },
  { id: 'digital', label: 'Digital Assets', path: '/wallet/token-holdings', matches: ['token-holdings', 'onchain', 'digital-settlement', 'whitelisting'] },
  { id: 'risk', label: 'Risk & Compliance', path: '/wallet/compliance', matches: ['compliance', 'risk', 'limits', 'audit'] },
  { id: 'admin', label: 'Ops & Admin', path: '/wallet/analytics', matches: ['institution', 'onboarding', 'access', 'notifications', 'analytics', 'operations', 'reports', 'settings', 'integrations'] },
];

function resolveWalletRoute(rawPath: string): { section: WalletRouteSection; detailId?: string } {
  const clean = rawPath.replace(/^\/wallet\/?/, '').replace(/\/+$/, '');
  if (!clean) return { section: 'overview' };
  if (clean.startsWith('bank-accounts/')) {
    return { section: 'bank-accounts', detailId: decodeURIComponent(clean.replace('bank-accounts/', '')) };
  }
  if (clean.startsWith('digital-wallets/')) {
    return { section: 'digital-wallets', detailId: decodeURIComponent(clean.replace('digital-wallets/', '')) };
  }
  const known: WalletRouteSection[] = [
    'institution', 'onboarding', 'access', 'bank-accounts', 'virtual-accounts', 'digital-wallets',
    'custody', 'networks', 'security', 'payments', 'beneficiaries', 'internal-transfers',
    'international', 'transfers', 'approvals', 'scheduled', 'bulk-payments', 'funding',
    'collections', 'settlement', 'escrow', 'reconciliation', 'balances', 'liquidity', 'fx',
    'fees', 'ledger', 'token-holdings', 'onchain', 'digital-settlement', 'whitelisting',
    'compliance', 'risk', 'limits', 'audit', 'notifications', 'analytics', 'operations',
    'reports', 'settings', 'integrations',
  ];
  if (known.includes(clean as WalletRouteSection)) return { section: clean as WalletRouteSection };
  return { section: 'overview' };
}

export function WalletShell({
  currentPath,
  currentUser,
  wallets,
  payments,
  onAdjustWallets,
  onNavigate,
}: {
  currentPath: string;
  currentUser: InstitutionalUser;
  wallets: WalletAccount[];
  payments: PaymentTx[];
  onAdjustWallets: (nextWallets: WalletAccount[], tx: PaymentTx) => void;
  onNavigate: (path: string) => void;
}) {
  const { section, detailId } = resolveWalletRoute(currentPath);

  const [bankAccounts, setBankAccounts] = useState<BankAccountRecord[]>(BANK_ACCOUNTS);
  const [digitalWallets] = useState(DIGITAL_WALLETS);
  const [paymentInstructions, setPaymentInstructions] = useState(INITIAL_PAYMENT_INSTRUCTIONS);
  const [beneficiaries, setBeneficiaries] = useState(INITIAL_BENEFICIARIES);
  const [daTransfers, setDaTransfers] = useState(INITIAL_DA_TRANSFERS);
  const [approvals, setApprovals] = useState<ApprovalQueueItem[]>(INITIAL_APPROVAL_QUEUE);
  const [escrow, setEscrow] = useState(INITIAL_ESCROW_RESERVES);
  const [recon, setRecon] = useState(INITIAL_RECONCILIATION_ITEMS);
  const [whitelist, setWhitelist] = useState(INITIAL_WHITELIST);
  const [compliance, setCompliance] = useState(INITIAL_COMPLIANCE_ALERTS);
  const [incidents, setIncidents] = useState(INITIAL_RISK_INCIDENTS);
  const [exceptions, setExceptions] = useState(INITIAL_WALLET_EXCEPTIONS);

  // Quick deposit / withdraw modal connected to App.tsx live wallets
  const [quickModal, setQuickModal] = useState<'deposit' | 'withdraw' | null>(null);
  const [targetWalletId, setTargetWalletId] = useState(wallets[0]?.id ?? 'WLT-USD');
  const [amountInput, setAmountInput] = useState('250000');

  const selectedBank = section === 'bank-accounts' && detailId ? bankAccounts.find(b => b.id === detailId) : undefined;
  const selectedWallet = section === 'digital-wallets' && detailId ? digitalWallets.find(w => w.id === detailId) : undefined;

  const fiatAvailableUsd = useMemo(
    () => bankAccounts.reduce((s, b) => s + toUsdValuation(b.availableBalance, b.currency), 0),
    [bankAccounts],
  );
  const restrictedEscrowUsd = useMemo(
    () => bankAccounts.reduce((s, b) => s + toUsdValuation(b.restrictedBalance + b.reservedBalance, b.currency), 0),
    [bankAccounts],
  );
  const digitalValUsd = useMemo(
    () => digitalWallets.reduce((s, w) => s + w.availableBalance, 0),
    [digitalWallets],
  );
  const pendingApprovalCount = approvals.filter(a => a.status === 'Pending Decision').length;
  const openExceptionCount = exceptions.filter(e => e.status !== 'Resolved').length;

  const handleQuickAction = () => {
    const wallet = wallets.find(w => w.id === targetWalletId) ?? wallets[0];
    const amt = Math.max(0, Number(amountInput.replace(/[^0-9.]/g, '')) || 0);
    if (!wallet || amt <= 0) {
      toast.error('Enter a valid amount.');
      return;
    }
    if (quickModal === 'withdraw' && amt > wallet.available) {
      toast.error('Amount exceeds available balance.');
      return;
    }
    const next = wallets.map(w =>
      w.id === wallet.id
        ? { ...w, available: quickModal === 'deposit' ? w.available + amt : w.available - amt }
        : w,
    );
    const tx: PaymentTx = {
      id: `PAY-${9420 + Math.floor(Math.random() * 500)}`,
      type: quickModal === 'deposit' ? 'Deposit' : 'Withdrawal',
      counterparty: quickModal === 'deposit' ? `${currentUser.institution} Treasury Wire` : `${wallet.rail} ${wallet.accountMasked}`,
      reference: `${quickModal === 'deposit' ? 'DEP' : 'WD'}-${Math.floor(10000 + Math.random() * 89999)}`,
      currency: wallet.currency,
      amount: amt,
      direction: quickModal === 'deposit' ? 'in' : 'out',
      at: 'Just now',
      status: 'Processing',
    };
    onAdjustWallets(next, tx);
    setQuickModal(null);
    toast.success(`${quickModal === 'deposit' ? 'Deposit' : 'Withdrawal'} instruction submitted`, {
      description: `${formatMoneyExact(amt, wallet.currency)} routed via ${wallet.rail}.`,
    });
  };

  const handleExecuteFx = (fromId: string, toId: string, amount: number, rate: number) => {
    const fromW = wallets.find(w => w.id === fromId);
    const toW = wallets.find(w => w.id === toId);
    if (!fromW || !toW || fromId === toId) {
      toast.error('Select two distinct wallets.');
      return;
    }
    if (amount <= 0 || amount > fromW.available) {
      toast.error('Enter a valid amount within available balance.');
      return;
    }
    const converted = Math.round(amount * (WALLET_FX_RATES[`${fromW.currency}-${toW.currency}`] ?? rate));
    const next = wallets.map(w => {
      if (w.id === fromId) return { ...w, available: w.available - amount };
      if (w.id === toId) return { ...w, available: w.available + converted };
      return w;
    });
    const tx: PaymentTx = {
      id: `PAY-${9450 + Math.floor(Math.random() * 400)}`,
      type: 'FX Conversion',
      counterparty: `${fromW.currency} → ${toW.currency} @ ${rate.toFixed(4)}`,
      reference: `FX-${Math.floor(10000 + Math.random() * 89999)}`,
      currency: fromW.currency,
      amount,
      direction: 'out',
      at: 'Just now',
      status: 'Settled',
    };
    onAdjustWallets(next, tx);
    toast.success(`Converted ${formatMoneyExact(amount, fromW.currency)} → ${formatMoneyExact(converted, toW.currency)}`);
  };

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO sidebar) */}
      <GlassTabBar
        layoutId="boldfi-wallet-subnav"
        items={SUB_NAV.map(nav => ({
          id: nav.id,
          label: nav.label,
          active: !detailId && nav.matches.includes(section),
          badge:
            nav.id === 'approvals' && pendingApprovalCount > 0
              ? pendingApprovalCount
              : nav.id === 'admin' && openExceptionCount > 0
                ? openExceptionCount
                : undefined,
          onClick: () => onNavigate(nav.path),
        }))}
        trailing={
          <>
            <ShieldCheck className="size-3.5 text-primary" /> Segregated Fiat &amp; Custody
          </>
        }
      />

      {/* Dedicated Account or Digital Wallet Deep Dive */}
      {selectedBank || selectedWallet ? (
        <WalletAccountDetail
          bankAccount={selectedBank}
          digitalWallet={selectedWallet}
          onBack={() => onNavigate(selectedBank ? '/wallet/bank-accounts' : '/wallet/digital-wallets')}
          onNavigate={onNavigate}
        />
      ) : section === 'overview' ? (
        <div className="space-y-10">
          {/* Editorial Photo Hero — matching marketplace/primary */}
          <section className="relative overflow-hidden rounded-[28px] border border-white/45 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_68px_-26px_rgba(4,28,75,0.45)] sm:px-10 sm:py-12">
            <img
              src={resolveAssetImage('images/market-secondary.jpg')}
              alt=""
              aria-hidden="true"
              onError={handleImgFallback}
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-100"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/80 via-[#041c4b]/48 to-[#041c4b]/25"
            />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041c4b]/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-[#00e6b8]" />
                {currentUser.institution} · Institutional Wallet &amp; Payments
              </span>
              <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] drop-shadow-[0_4px_20px_rgba(4,28,75,0.6)] sm:text-[42px]">
                Control bank cash, custody vaults, and multi-leg settlements in one place.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(4,28,75,0.7)]">
                Fiat balances, restricted reserves, and digital asset valuations are always separated by source and reconciliation timestamp — never blended into ambiguous totals.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" className="h-9 gap-1.5 rounded-full bg-white text-xs font-semibold text-[#041c4b] hover:bg-white/90" onClick={() => setQuickModal('deposit')}>
                  <ArrowDownLeft className="size-3.5" /> Deposit Funds
                </Button>
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full border-white/40 bg-[#041c4b]/35 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/15" onClick={() => setQuickModal('withdraw')}>
                  <ArrowUpRight className="size-3.5" /> Withdraw
                </Button>
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full border-white/40 bg-[#041c4b]/35 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/15" onClick={() => onNavigate('/wallet/fx')}>
                  <ArrowLeftRight className="size-3.5" /> FX Desk
                </Button>
                <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full border-emerald-300/40 bg-emerald-500/25 text-xs font-semibold text-white backdrop-blur-md hover:bg-emerald-500" onClick={() => onNavigate('/wallet/approvals')}>
                  Approvals ({pendingApprovalCount})
                </Button>
              </div>
            </div>

            {/* Strictly Separated KPI Strip */}
            <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Bank-Confirmed Fiat (USD Eq.)', value: formatMoney(fiatAvailableUsd, 'USD'), sub: 'Unrestricted operating cash' },
                { label: 'Restricted & Escrow (USD Eq.)', value: formatMoney(restrictedEscrowUsd, 'USD'), sub: 'Reserved / client-money held' },
                { label: 'Digital Asset Valuation*', value: formatMoney(digitalValUsd, 'USD'), sub: 'Custody & on-chain tokens' },
                { label: 'Approvals / Exceptions', value: `${pendingApprovalCount} / ${openExceptionCount}`, sub: 'Actionable treasury queues' },
              ].map(k => (
                <div key={k.label} className="rounded-2xl border border-white/25 bg-[#041c4b]/44 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10.5px] font-medium text-white/80">{k.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums text-white">{k.value}</p>
                  <p className="mt-0.5 text-[10px] text-white/70">{k.sub}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Live Marketplace Settlement Wallets (connected to /trade) */}
          <section>
            <SectionHeader
              eyebrow="Live Settlement Rails"
              title="Active institutional settlement wallets"
              description="Balances reflect live DvP executions across the Tokenised DRR Trading Desk and Quick FX actions."
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1 rounded-full text-xs" onClick={() => onNavigate('/wallet/bank-accounts')}>
                  All accounts <ArrowRight className="size-3.5" />
                </Button>
              }
            />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {wallets.map(w => (
                <Card key={w.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                      {w.currency === 'USDC' ? <Wallet className="size-5" /> : <Landmark className="size-5" />}
                    </span>
                    <StatusBadge label={w.currency === 'USDC' ? 'Custody Token' : 'Bank-Confirmed'} tone={w.currency === 'USDC' ? 'info' : 'success'} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{w.label}</p>
                    <p className="text-[11px] text-muted-foreground">{w.rail} · {w.accountMasked}</p>
                  </div>
                  <div className="mt-auto space-y-1 border-t border-border/50 pt-3 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Available</span><span className="font-semibold tabular-nums">{formatMoneyExact(w.available, w.currency)}</span></div>
                    <div className="flex justify-between text-[11px]"><span className="text-muted-foreground">Escrow Hold</span><span className="font-medium tabular-nums text-amber-700 dark:text-amber-300">{formatMoneyExact(w.escrowHold, w.currency)}</span></div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Operational Queues + Liquidity Chart */}
          <section className="grid gap-5 lg:grid-cols-12">
            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                  <AlertTriangle className="size-3.5" /> Operational Work Queues
                </p>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { label: 'Payments awaiting maker-checker approval', count: pendingApprovalCount, path: '/wallet/approvals', tone: 'warning' as const },
                  { label: 'Failed / returned wire trace queue', count: openExceptionCount, path: '/wallet/operations', tone: 'danger' as const },
                  { label: 'Unreconciled ledger & custody deltas', count: recon.filter(r => !['Matched', 'Reconciled'].includes(r.status)).length, path: '/wallet/reconciliation', tone: 'info' as const },
                  { label: 'Active compliance execution holds', count: compliance.filter(c => c.status !== 'Cleared').length, path: '/wallet/compliance', tone: 'danger' as const },
                ].map(q => (
                  <button key={q.label} type="button" onClick={() => onNavigate(q.path)} className="flex w-full items-center justify-between rounded-xl border border-border/60 bg-background/65 px-3.5 py-2.5 text-left transition-colors hover:border-primary/40">
                    <span className="font-medium">{q.label}</span>
                    <StatusBadge label={String(q.count)} tone={q.tone} />
                  </button>
                ))}
              </div>
            </Card>

            <Card className="glass-card rounded-2xl border border-white/85 p-5 lg:col-span-7 dark:border-white/[0.11]">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-primary"><TrendingUp className="size-3" /> Separated Balance Trend</p>
                  <h3 className="text-base font-semibold">Fiat Cash vs. Digital Asset Valuation ($M)</h3>
                </div>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate('/wallet/liquidity')}>Stress Forecast</Button>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WALLET_ANALYTICS_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="fiatM" name="Bank-Confirmed Fiat" fill="#0052ff" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="digitalM" name="Digital Asset Valuation" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </section>

          {/* Recent Live Payments Activity */}
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Recent Payment &amp; Settlement Activity</h2>
                <p className="text-xs text-muted-foreground">Live feed across deposits, FX conversions, and marketplace DvP executions.</p>
              </div>
              <Button size="xs" variant="outline" className="rounded-full" onClick={() => onNavigate('/wallet/payments')}>Full Payment Desk</Button>
            </div>
            <Table>
              <TableHeader><TableRow><TableHead>Payment ID</TableHead><TableHead>Type</TableHead><TableHead>Counterparty</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Time</TableHead></TableRow></TableHeader>
              <TableBody>
                {payments.slice(0, 6).map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-[11px] font-semibold">{p.id}</TableCell>
                    <TableCell className="text-xs font-medium">{p.type}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.counterparty}</TableCell>
                    <TableCell className={cn('text-right text-xs font-semibold tabular-nums', p.direction === 'in' && 'text-emerald-700 dark:text-emerald-300')}>{p.direction === 'in' ? '+' : '−'}{formatMoneyExact(p.amount, p.currency)}</TableCell>
                    <TableCell><StatusBadge label={p.status} tone={p.status === 'Settled' ? 'success' : p.status === 'Escrow Held' ? 'warning' : 'info'} /></TableCell>
                    <TableCell className="text-right text-[11px] text-muted-foreground">{p.at}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <p className="text-[11px] text-muted-foreground">
            *Indicative valuation timestamp: 26 Dec 2026 · 15:42 UTC. Digital asset valuations are shown for reporting convenience and are strictly segregated from bank-confirmed fiat cash.
          </p>
        </div>
      ) : ['bank-accounts', 'virtual-accounts', 'digital-wallets', 'custody', 'networks', 'security'].includes(section) ? (
        <WalletAccountsWalletsView
          mode={section as 'bank-accounts' | 'virtual-accounts' | 'digital-wallets' | 'custody' | 'networks' | 'security'}
          bankAccounts={bankAccounts}
          digitalWallets={digitalWallets}
          onRegisterBank={b => setBankAccounts(prev => [b, ...prev])}
          onOpenBank={id => onNavigate(`/wallet/bank-accounts/${id}`)}
          onOpenWallet={id => onNavigate(`/wallet/digital-wallets/${id}`)}
          onSwitchMode={onNavigate}
        />
      ) : ['payments', 'beneficiaries', 'internal-transfers', 'international', 'transfers', 'scheduled', 'bulk-payments'].includes(section) ? (
        <WalletPaymentsView
          mode={section as 'payments' | 'beneficiaries' | 'internal-transfers' | 'international' | 'transfers' | 'scheduled' | 'bulk-payments'}
          currentUser={currentUser}
          payments={paymentInstructions}
          beneficiaries={beneficiaries}
          daTransfers={daTransfers}
          onCreatePayment={p => setPaymentInstructions(prev => [p, ...prev])}
          onAddBeneficiary={b => setBeneficiaries(prev => [b, ...prev])}
          onAdvanceDaTransfer={id => {
            setDaTransfers(prev =>
              prev.map(t => {
                if (t.id !== id) return t;
                if (t.status === 'Awaiting Signature') {
                  toast.success(`Transfer ${id} signed and broadcast.`);
                  return { ...t, approvalProgress: '2 / 2 signed', finalityStatus: 'Pending Inclusion', status: 'Broadcast', txHash: '0xbb72…e109' };
                }
                toast.success(`Transfer ${id} finalised on-chain. Legal ownership updated separately.`);
                return { ...t, confirmations: 'Finalised', finalityStatus: 'Finalised', status: 'Finalised' };
              }),
            );
          }}
          onSwitchMode={onNavigate}
        />
      ) : section === 'approvals' ? (
        <WalletApprovalsView
          approvals={approvals}
          onDecide={(id, status) => {
            setApprovals(prev => prev.map(a => (a.id === id ? { ...a, status } : a)));
            toast.success(`Approval decision recorded: ${status}. Execution remains separate.`);
          }}
        />
      ) : ['funding', 'collections', 'settlement', 'escrow', 'reconciliation'].includes(section) ? (
        <WalletFundingSettlementView
          mode={section as 'funding' | 'collections' | 'settlement' | 'escrow' | 'reconciliation'}
          escrow={escrow}
          recon={recon}
          onReleaseEscrow={id => {
            setEscrow(prev => prev.map(e => (e.id === id ? { ...e, releasableAmount: 0, status: 'Released' } : e)));
            toast.success(`Escrow release instruction logged for ${id}.`);
          }}
          onResolveRecon={id => {
            setRecon(prev => prev.map(r => (r.id === id ? { ...r, delta: 0, status: 'Reconciled' } : r)));
            toast.success(`Approved adjustment posted and ${id} reconciled.`);
          }}
          onSwitchMode={onNavigate}
        />
      ) : ['balances', 'liquidity', 'fx', 'fees', 'ledger'].includes(section) ? (
        <WalletTreasuryLedgerView
          mode={section as 'balances' | 'liquidity' | 'fx' | 'fees' | 'ledger'}
          bankAccounts={bankAccounts}
          digitalWallets={digitalWallets}
          liveWallets={wallets}
          onExecuteFx={handleExecuteFx}
          onSwitchMode={onNavigate}
        />
      ) : ['token-holdings', 'onchain', 'digital-settlement', 'whitelisting'].includes(section) ? (
        <WalletDigitalAssetsView
          mode={section as 'token-holdings' | 'onchain' | 'digital-settlement' | 'whitelisting'}
          whitelist={whitelist}
          onAddWhitelist={w => setWhitelist(prev => [w, ...prev])}
          onSwitchMode={onNavigate}
        />
      ) : ['compliance', 'risk', 'limits', 'audit'].includes(section) ? (
        <WalletRiskComplianceView
          mode={section as 'compliance' | 'risk' | 'limits' | 'audit'}
          compliance={compliance}
          incidents={incidents}
          onClearAlert={id => {
            setCompliance(prev => prev.map(c => (c.id === id ? { ...c, status: 'Cleared', blocksExecution: false } : c)));
            toast.success(`Compliance hold cleared on ${id}.`);
          }}
          onContainIncident={id => {
            setIncidents(prev => prev.map(inc => (inc.id === id ? { ...inc, status: 'Contained' } : inc)));
            toast.success(`Incident ${id} marked contained.`);
          }}
          onSwitchMode={onNavigate}
        />
      ) : (
        <WalletOpsAdminView
          mode={section as 'institution' | 'onboarding' | 'access' | 'notifications' | 'analytics' | 'operations' | 'reports' | 'settings' | 'integrations'}
          currentUser={currentUser}
          exceptions={exceptions}
          onResolveException={id => {
            setExceptions(prev => prev.map(e => (e.id === id ? { ...e, status: 'Resolved' } : e)));
            toast.success(`Exception ${id} resolved.`);
          }}
          onSwitchMode={onNavigate}
        />
      )}

      {/* Quick Deposit / Withdraw Modal */}
      <Dialog open={quickModal !== null} onOpenChange={v => !v && setQuickModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{quickModal === 'deposit' ? 'Initiate Treasury Deposit' : 'Withdraw to Verified Bank Rail'}</DialogTitle>
            <DialogDescription className="text-xs">Routed strictly via verified institutional accounts registered to {currentUser.institution}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1">
              <Label>Settlement Wallet</Label>
              <Select value={targetWalletId} onValueChange={setTargetWalletId}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {wallets.map(w => <SelectItem key={w.id} value={w.id} className="text-xs">{w.label} ({formatMoneyExact(w.available, w.currency)})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Amount</Label>
              <Input value={amountInput} onChange={e => setAmountInput(e.target.value)} className="h-9 font-mono text-sm tabular-nums" />
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setQuickModal(null)}>Cancel</Button>
            <Button size="sm" onClick={handleQuickAction}>Submit Instruction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
