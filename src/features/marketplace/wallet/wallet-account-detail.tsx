import { useState } from 'react';
import {
  ArrowLeft,
  Download,
  KeyRound,
  Landmark,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { formatMoneyExact } from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import { StatusBadge } from '../ui-kit';
import type {
  BankAccountRecord,
  DigitalWalletRecord,
} from './wallet-data';

type DetailTab = 'overview' | 'controls' | 'activity';

export function WalletAccountDetail({
  bankAccount,
  digitalWallet,
  onBack,
  onNavigate,
}: {
  bankAccount?: BankAccountRecord;
  digitalWallet?: DigitalWalletRecord;
  onBack: () => void;
  onNavigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<DetailTab>('overview');
  const [frozen, setFrozen] = useState(
    bankAccount?.status === 'Suspended' || digitalWallet?.status === 'Frozen',
  );

  if (!bankAccount && !digitalWallet) return null;

  const isBank = Boolean(bankAccount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to {isBank ? 'Bank Accounts' : 'Digital Wallets'}
        </button>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 rounded-full text-xs"
            onClick={() => toast.success(`Statement export queued for ${bankAccount?.id ?? digitalWallet?.id}.`)}
          >
            <Download className="size-3.5" /> Export Statement
          </Button>
          <Button
            size="sm"
            variant={frozen ? 'default' : 'outline'}
            className={cn('h-8 rounded-full text-xs', !frozen && 'border-rose-500/40 text-rose-600 hover:bg-rose-500/10')}
            onClick={() => {
              setFrozen(v => !v);
              toast.warning(frozen ? 'Suspension lifted pending maker-checker confirmation.' : 'Emergency hold / freeze placed on account.');
            }}
          >
            {frozen ? 'Request Unfreeze' : isBank ? 'Suspend Account' : 'Freeze Signing'}
          </Button>
        </div>
      </div>

      {/* Editorial Navy Header */}
      <section className="relative overflow-hidden rounded-[26px] border border-white/45 bg-gradient-to-br from-[#041c4b] via-[#0a2f73] to-[#0052ff]/85 p-6 text-white shadow-[0_24px_60px_-24px_rgba(4,28,75,0.42)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/15 px-2.5 py-0.5 backdrop-blur-md">
                {isBank ? <Landmark className="size-3" /> : <Wallet className="size-3" />}
                {isBank ? bankAccount!.id : digitalWallet!.id}
              </span>
              <span className="rounded-full border border-emerald-300/40 bg-emerald-500/25 px-2.5 py-0.5 text-emerald-100">
                {isBank ? bankAccount!.source : digitalWallet!.source}
              </span>
              <span className="rounded-full border border-white/25 bg-[#041c4b]/40 px-2.5 py-0.5">
                {frozen ? 'Frozen / On Hold' : isBank ? bankAccount!.status : digitalWallet!.status}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              {isBank ? bankAccount!.name : digitalWallet!.name}
            </h1>
            <p className="text-sm text-white/88">
              {isBank
                ? `${bankAccount!.bankName} · ${bankAccount!.country} · ${bankAccount!.ibanOrNumber} (${bankAccount!.swiftBic})`
                : `${digitalWallet!.provider} · ${digitalWallet!.network} · ${digitalWallet!.address}`}
            </p>
            <p className="text-[11px] text-white/75">
              Last reconciled: <strong>{isBank ? bankAccount!.lastReconciled : digitalWallet!.lastReconciled}</strong>
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-white/75">
              {isBank ? `Available (${bankAccount!.currency})` : `Available (${digitalWallet!.stablecoinAsset})`}
            </p>
            <p className="text-3xl font-semibold tabular-nums">
              {isBank
                ? formatMoneyExact(bankAccount!.availableBalance, bankAccount!.currency)
                : `${digitalWallet!.availableBalance.toLocaleString('en-US')} ${digitalWallet!.stablecoinAsset}`}
            </p>
            <Button
              size="sm"
              className="mt-1 h-9 rounded-full bg-white text-xs font-semibold text-[#041c4b] hover:bg-white/90"
              onClick={() => onNavigate(isBank ? '/wallet/payments' : '/wallet/transfers')}
            >
              {isBank ? 'Initiate Bank Payment' : 'Initiate Asset Transfer'}
            </Button>
          </div>
        </div>
      </section>

      {/* Independent Balance Classifications */}
      {isBank && bankAccount && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {[
            { label: 'Book Balance', value: formatMoneyExact(bankAccount.bookBalance, bankAccount.currency) },
            { label: 'Available Balance', value: formatMoneyExact(bankAccount.availableBalance, bankAccount.currency), accent: true },
            { label: 'Reserved (Pending)', value: formatMoneyExact(bankAccount.reservedBalance, bankAccount.currency) },
            { label: 'Restricted / Escrow', value: formatMoneyExact(bankAccount.restrictedBalance, bankAccount.currency) },
            { label: 'Pending Inbound', value: `+${formatMoneyExact(bankAccount.pendingInbound, bankAccount.currency)}` },
            { label: 'Pending Outbound', value: `−${formatMoneyExact(bankAccount.pendingOutbound, bankAccount.currency)}` },
          ].map(k => (
            <Card key={k.label} className={cn('glass-card rounded-2xl border p-3.5', k.accent ? 'border-primary/40 bg-primary/8' : 'border-white/85 dark:border-white/[0.11]')}>
              <p className="text-[10px] text-muted-foreground">{k.label}</p>
              <p className={cn('mt-1 text-sm font-semibold tabular-nums', k.accent && 'text-primary')}>{k.value}</p>
            </Card>
          ))}
        </div>
      )}

      {!isBank && digitalWallet && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Available Token Units', value: `${digitalWallet.availableBalance.toLocaleString('en-US')} ${digitalWallet.stablecoinAsset}`, accent: true },
            { label: 'Locked / Reserved', value: `${digitalWallet.lockedBalance.toLocaleString('en-US')} ${digitalWallet.stablecoinAsset}` },
            { label: 'Restricted Quantity', value: `${digitalWallet.restrictedBalance.toLocaleString('en-US')} ${digitalWallet.stablecoinAsset}` },
            { label: 'Registered Contracts', value: `${digitalWallet.tokenCount} tokens` },
          ].map(k => (
            <Card key={k.label} className={cn('glass-card rounded-2xl border p-4', k.accent ? 'border-primary/40 bg-primary/8' : 'border-white/85 dark:border-white/[0.11]')}>
              <p className="text-[10.5px] text-muted-foreground">{k.label}</p>
              <p className={cn('mt-1 text-base font-semibold tabular-nums', k.accent && 'text-primary')}>{k.value}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Sub-Tabs */}
      <GlassTabBar
        layoutId="boldfi-wallet-detail-tabs"
        size="sm"
        items={[
          { id: 'overview', label: 'Profile & Balance Source', active: tab === 'overview', onClick: () => setTab('overview') },
          { id: 'controls', label: isBank ? 'Mandates & Limits' : 'Signing & Key Controls', active: tab === 'controls', onClick: () => setTab('controls') },
          { id: 'activity', label: 'Recent Ledger Activity', active: tab === 'activity', onClick: () => setTab('activity') },
        ]}
      />

      {tab === 'overview' && (
        <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {(isBank && bankAccount
              ? [
                  { label: 'Ownership Classification', value: bankAccount.ownershipType },
                  { label: 'Account Category', value: bankAccount.category },
                  { label: 'Connected Rail', value: bankAccount.linkedRail },
                  { label: 'Authoritative Source', value: bankAccount.source },
                  { label: 'SWIFT / BIC', value: bankAccount.swiftBic },
                  { label: 'Last Reconciled', value: bankAccount.lastReconciled },
                ]
              : [
                  { label: 'Custody Model', value: digitalWallet!.custodyModel },
                  { label: 'Provider', value: digitalWallet!.provider },
                  { label: 'Network', value: digitalWallet!.network },
                  { label: 'Signing Policy', value: digitalWallet!.signingPolicy },
                  { label: 'Whitelist Enforcement', value: digitalWallet!.whitelistOnly ? 'Strict Whitelist Only' : 'Open' },
                  { label: 'Authoritative Source', value: digitalWallet!.source },
                ]
            ).map(item => (
              <div key={item.label} className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10.5px] text-muted-foreground">{item.label}</p>
                <p className="mt-0.5 font-semibold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/8 p-3.5 text-xs text-amber-900 dark:text-amber-200">
            <strong>Balance Integrity Rule:</strong>{' '}
            {isBank
              ? 'Available balance reflects bank-confirmed rules and contractual restrictions — never an unchecked book minus pending subtraction.'
              : 'No private keys or seed phrases are ever stored or displayed here. Wallet holdings do not automatically establish legal ownership of underlying receivables.'}
          </div>
        </Card>
      )}

      {tab === 'controls' && (
        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
          <div className="flex items-center gap-2">
            {isBank ? <ShieldCheck className="size-4 text-primary" /> : <KeyRound className="size-4 text-primary" />}
            <h3 className="text-sm font-semibold">{isBank ? 'Authorised Signatory & Limit Policy' : 'MPC / HSM Signing Governance'}</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
              <p className="font-semibold">Approval Threshold</p>
              <p className="mt-1 text-muted-foreground">{isBank ? 'Dual maker-checker required above $500K / €500K equivalent.' : digitalWallet!.signingPolicy}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
              <p className="font-semibold">Security Boundary</p>
              <p className="mt-1 text-muted-foreground inline-flex items-center gap-1.5">
                <Lock className="size-3.5 text-primary" />
                {isBank ? 'Any beneficiary edit triggers re-verification before release.' : 'Private signing material isolated inside qualified custodian / HSM enclave.'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {tab === 'activity' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ref</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-[11px] font-semibold">REF-2612-01</TableCell>
                <TableCell className="text-xs">Scheduled institutional settlement &amp; reconciliation check</TableCell>
                <TableCell className="text-xs">Inbound</TableCell>
                <TableCell className="text-right text-xs font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                  {isBank ? formatMoneyExact(bankAccount!.pendingInbound, bankAccount!.currency) : `450,000 ${digitalWallet!.stablecoinAsset}`}
                </TableCell>
                <TableCell><StatusBadge label="Reconciled" tone="success" /></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
