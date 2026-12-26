import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Download,
  KeyRound,
  Landmark,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { StatusBadge } from '../ui-kit';
import {
  BulkPayoutWizardDialog,
  ScheduledPaymentDialog,
  WalletOnboardingWizardDialog,
} from '../wizards';
import {
  AUDIT_LOG,
  BLOCKCHAIN_NETWORKS,
  BULK_PAYOUT_BATCHES,
  CUSTODY_PROVIDERS,
  FEE_LEDGER,
  FINANCIAL_LIMITS,
  FUNDING_DEPOSITS,
  FX_QUOTES,
  INCOMING_COLLECTIONS,
  LEDGER_ENTRIES,
  LIQUIDITY_FORECAST_SCENARIOS,
  ONBOARDING_APPS,
  ONCHAIN_TXS,
  SCHEDULED_PAYMENTS,
  SETTLEMENT_RECORDS,
  TOKEN_HOLDINGS,
  VIRTUAL_ACCOUNTS,
  WALLET_ANALYTICS_SERIES,
  WALLET_FX_RATES,
  WALLET_INTEGRATIONS,
  toUsdValuation,
  type ApprovalQueueItem,
  type BankAccountRecord,
  type BeneficiaryRecord,
  type ComplianceAlertRecord,
  type DigitalAssetTransferRecord,
  type DigitalWalletRecord,
  type EscrowReserveRecord,
  type PaymentInstructionRecord,
  type ReconciliationItem,
  type RiskIncidentRecord,
  type WalletCurrency,
  type WalletExceptionItem,
  type WhitelistEntry,
} from './wallet-data';

export function WalletSubPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="glass-panel flex flex-wrap items-start justify-between gap-4 rounded-[24px] border border-white/85 px-6 py-5 dark:border-white/[0.11]">
      <div className="max-w-2xl">
        <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em]">{title}</h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`Exported ${filename}`);
}

/* ── 1. ACCOUNTS, VIRTUAL ACCOUNTS, WALLETS, CUSTODY, NETWORKS & SECURITY ─── */
export function WalletAccountsWalletsView({
  mode,
  bankAccounts,
  digitalWallets,
  onRegisterBank,
  onOpenBank,
  onOpenWallet,
  onSwitchMode,
}: {
  mode: 'bank-accounts' | 'virtual-accounts' | 'digital-wallets' | 'custody' | 'networks' | 'security';
  bankAccounts: BankAccountRecord[];
  digitalWallets: DigitalWalletRecord[];
  onRegisterBank: (b: BankAccountRecord) => void;
  onOpenBank: (id: string) => void;
  onOpenWallet: (id: string) => void;
  onSwitchMode: (path: string) => void;
}) {
  const [regOpen, setRegOpen] = useState(false);
  const [walletWizardOpen, setWalletWizardOpen] = useState(false);
  const [extraWallets, setExtraWallets] = useState<DigitalWalletRecord[]>([]);
  const allWallets = [...extraWallets, ...digitalWallets];
  const [bName, setBName] = useState('');
  const [bBank, setBBank] = useState('');
  const [bCurrency, setBCurrency] = useState<'USD' | 'EUR' | 'GBP'>('EUR');
  const [bSwift, setBSwift] = useState('');

  const handleRegister = () => {
    if (!bName.trim() || !bBank.trim()) {
      toast.error('Enter account name and bank institution.');
      return;
    }
    onRegisterBank({
      id: `BA-${bCurrency}-0${bankAccounts.length + 1}`,
      name: bName.trim(),
      bankName: bBank.trim(),
      ibanOrNumber: `${bCurrency === 'EUR' ? 'DE' : bCurrency === 'GBP' ? 'GB' : 'US'}•• •••• ${Math.floor(1000 + Math.random() * 8999)}`,
      swiftBic: bSwift.trim() || 'PENDING',
      currency: bCurrency,
      country: bCurrency === 'EUR' ? 'EU' : bCurrency === 'GBP' ? 'United Kingdom' : 'United States',
      category: 'Operating',
      ownershipType: 'Direct Institutional',
      source: 'Internal Ledger',
      bookBalance: 0,
      availableBalance: 0,
      reservedBalance: 0,
      restrictedBalance: 0,
      pendingInbound: 0,
      pendingOutbound: 0,
      lastReconciled: 'Pending verification',
      status: 'Verification Pending',
      linkedRail: bCurrency === 'EUR' ? 'SEPA' : bCurrency === 'GBP' ? 'CHAPS' : 'Fedwire',
    });
    setRegOpen(false);
    setBName('');
    setBBank('');
    setBSwift('');
    toast.success('Bank account submitted for ownership verification.', {
      description: 'Account remains unavailable for payments until maker-checker activation.',
    });
  };

  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Accounts & Digital Custody"
        title="Bank Accounts, Virtual IBANs & Digital Wallets"
        description="Unified registry separating bank-confirmed balances, segregated client money, custody-reported vaults, and network-specific signing policies."
        actions={
          <>
            <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
              {[
                { id: 'bank-accounts', label: 'Bank Accounts', path: '/wallet/bank-accounts' },
                { id: 'virtual-accounts', label: 'Virtual IBANs', path: '/wallet/virtual-accounts' },
                { id: 'digital-wallets', label: 'Digital Wallets', path: '/wallet/digital-wallets' },
                { id: 'custody', label: 'Custody', path: '/wallet/custody' },
                { id: 'networks', label: 'Networks', path: '/wallet/networks' },
                { id: 'security', label: 'Key Security', path: '/wallet/security' },
              ].map(t => (
                <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  {t.label}
                </button>
              ))}
            </div>
            {mode === 'digital-wallets' ? (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setWalletWizardOpen(true)}>
                <Plus className="size-3.5" /> Onboard Wallet
              </Button>
            ) : (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setRegOpen(true)}>
                <Plus className="size-3.5" /> Register Account
              </Button>
            )}
          </>
        }
      />

      {mode === 'bank-accounts' && (
        <div className="grid gap-4 md:grid-cols-2">
          {bankAccounts.map(b => (
            <Card key={b.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Landmark className="size-5" /></span>
                  <div>
                    <p className="text-sm font-semibold">{b.name}</p>
                    <p className="text-[11px] text-muted-foreground">{b.bankName} · {b.ibanOrNumber}</p>
                  </div>
                </div>
                <StatusBadge label={b.status} tone={b.status === 'Active' ? 'success' : b.status === 'Restricted' ? 'warning' : 'info'} />
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                <StatusBadge label={b.source} tone={b.source === 'Bank-Confirmed' ? 'success' : 'neutral'} />
                <span className="rounded-full bg-muted px-2 py-0.5 font-semibold">{b.category}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 font-semibold">{b.ownershipType}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/65 p-3 text-xs">
                <div><p className="text-[10px] text-muted-foreground">Available</p><p className="font-semibold text-primary tabular-nums">{formatMoney(b.availableBalance, b.currency)}</p></div>
                <div><p className="text-[10px] text-muted-foreground">Reserved</p><p className="font-medium tabular-nums">{formatMoney(b.reservedBalance, b.currency)}</p></div>
                <div><p className="text-[10px] text-muted-foreground">Restricted</p><p className="font-medium tabular-nums text-amber-700 dark:text-amber-300">{formatMoney(b.restrictedBalance, b.currency)}</p></div>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3 text-[11px]">
                <span className="text-muted-foreground">Recon: {b.lastReconciled}</span>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => onOpenBank(b.id)}>Inspect Account</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === 'virtual-accounts' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Virtual IBAN / ID</TableHead>
                <TableHead>Parent Bank</TableHead>
                <TableHead>Purpose / Linked Ref</TableHead>
                <TableHead>Debtor / Pool</TableHead>
                <TableHead className="text-right">Auto-Match</TableHead>
                <TableHead className="text-right">MTD Receipts</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VIRTUAL_ACCOUNTS.map(v => (
                <TableRow key={v.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{v.vIban}<span className="block font-sans text-[10px] font-normal text-muted-foreground">{v.id}</span></TableCell>
                  <TableCell className="text-xs">{v.parentBank}</TableCell>
                  <TableCell className="text-xs">{v.purpose}<span className="block font-mono text-[10px] text-primary">{v.linkedRef}</span></TableCell>
                  <TableCell className="text-xs">{v.debtorOrCounterparty}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">{v.autoMatchRatePct}%</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(v.mtdReceipts, v.currency)}</TableCell>
                  <TableCell><StatusBadge label={v.status} tone="success" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'digital-wallets' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs">
            <strong>Security Guarantee:</strong> Private keys and seed phrases are never stored or displayed in BoldFi. Cryptographic signing executes strictly within qualified custodian, MPC, or HSM enclaves.
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {allWallets.map(w => (
              <Card key={w.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Wallet className="size-5" /></span>
                    <div>
                      <p className="text-sm font-semibold">{w.name}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{w.network} · {w.address}</p>
                    </div>
                  </div>
                  <StatusBadge label={w.status} tone={w.status === 'Active' ? 'success' : 'warning'} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge label={w.source} tone={w.source === 'On-Chain Verified' ? 'success' : 'info'} />
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold">{w.custodyModel}</span>
                  {w.whitelistOnly && <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">Whitelist Only</span>}
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/65 p-3 text-xs">
                  <div><p className="text-[10px] text-muted-foreground">Available ({w.stablecoinAsset})</p><p className="font-semibold text-primary tabular-nums">{w.availableBalance.toLocaleString('en-US')}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Locked</p><p className="font-medium tabular-nums">{w.lockedBalance.toLocaleString('en-US')}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Tokens</p><p className="font-medium tabular-nums">{w.tokenCount} assets</p></div>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3 text-[11px]">
                  <span className="text-muted-foreground">{w.signingPolicy}</span>
                  <Button size="xs" variant="outline" className="rounded-full" onClick={() => onOpenWallet(w.id)}>Inspect Wallet</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {mode === 'custody' && (
        <div className="grid gap-4 lg:grid-cols-3">
          {CUSTODY_PROVIDERS.map(c => (
            <Card key={c.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <StatusBadge label={c.model} tone="info" />
                <StatusBadge label={c.status} tone="success" />
              </div>
              <div>
                <h3 className="text-base font-semibold">{c.name}</h3>
                <p className="text-xs text-muted-foreground">{c.jurisdiction} · {c.license}</p>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Networks</span><span className="font-semibold">{c.networks.join(', ')}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">API Latency / Uptime</span><span className="tabular-nums">{c.apiLatencyMs}ms · {c.uptimePct}%</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Last Recon Delta</span><span className="font-semibold text-emerald-700 dark:text-emerald-300">{c.lastReconDelta}</span></div>
              </div>
              <p className="border-t border-border/50 pt-2 text-[11px] text-muted-foreground">{c.insuranceDisclosure}</p>
            </Card>
          ))}
        </div>
      )}

      {mode === 'networks' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Network</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Standards</TableHead>
                <TableHead>Finality Model</TableHead>
                <TableHead>Confirmation Policy</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {BLOCKCHAIN_NETWORKS.map(n => (
                <TableRow key={n.id}>
                  <TableCell className="text-xs font-semibold">{n.name}<span className="block font-mono text-[10px] font-normal text-muted-foreground">Chain {n.chainId}</span></TableCell>
                  <TableCell><StatusBadge label={n.environment} tone={n.productionReady ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-xs">{n.tokenStandards.join(', ')}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{n.finalityModel}</TableCell>
                  <TableCell className="text-xs">{n.confirmationPolicy}</TableCell>
                  <TableCell><StatusBadge label={n.status} tone={n.status === 'Active' ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'security' && (
        <div className="grid gap-4 md:grid-cols-2">
          {digitalWallets.map(w => (
            <Card key={w.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-sm"><KeyRound className="size-4 text-primary" /> {w.name}</span>
                <StatusBadge label={w.custodyModel} tone="info" />
              </div>
              <p className="text-muted-foreground">Policy: <strong className="text-foreground">{w.signingPolicy}</strong></p>
              <p className="text-muted-foreground">Provider Enclave: <strong className="text-foreground">{w.provider}</strong></p>
              <div className="flex items-center justify-between border-t border-border/50 pt-3">
                <span className="text-[11px] text-emerald-700 dark:text-emerald-300">Zero key material exposed</span>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => toast.warning(`Signing suspension request logged for ${w.id}.`)}>Emergency Freeze</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={regOpen} onOpenChange={v => !v && setRegOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Register Institutional Bank Account</DialogTitle>
            <DialogDescription className="text-xs">New accounts enter Verification Pending and cannot initiate payments until approved.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Account Label</Label><Input value={bName} onChange={e => setBName(e.target.value)} placeholder="e.g. Iberia EUR Collection Hub" className="h-9 text-xs" /></div>
            <div className="space-y-1"><Label>Banking Institution</Label><Input value={bBank} onChange={e => setBBank(e.target.value)} placeholder="e.g. Santander Corporate" className="h-9 text-xs" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Currency</Label>
                <Select value={bCurrency} onValueChange={v => setBCurrency(v as 'USD' | 'EUR' | 'GBP')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="GBP">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>SWIFT / BIC</Label><Input value={bSwift} onChange={e => setBSwift(e.target.value)} placeholder="BSCHESMM" className="h-9 font-mono text-xs" /></div>
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setRegOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleRegister}>Submit for Verification</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <WalletOnboardingWizardDialog
        open={walletWizardOpen}
        onClose={() => setWalletWizardOpen(false)}
        onComplete={w => setExtraWallets(prev => [w, ...prev])}
      />
    </div>
  );
}

/* ── 2. PAYMENTS, BENEFICIARIES, INTERNAL, INTERNATIONAL, TRANSFERS, SCHED, BULK ─ */
export function WalletPaymentsView({
  mode,
  currentUser,
  payments,
  beneficiaries,
  daTransfers,
  onCreatePayment,
  onAddBeneficiary,
  onAdvanceDaTransfer,
  onSwitchMode,
}: {
  mode: 'payments' | 'beneficiaries' | 'internal-transfers' | 'international' | 'transfers' | 'scheduled' | 'bulk-payments';
  currentUser: InstitutionalUser;
  payments: PaymentInstructionRecord[];
  beneficiaries: BeneficiaryRecord[];
  daTransfers: DigitalAssetTransferRecord[];
  onCreatePayment: (p: PaymentInstructionRecord) => void;
  onAddBeneficiary: (b: BeneficiaryRecord) => void;
  onAdvanceDaTransfer: (id: string) => void;
  onSwitchMode: (path: string) => void;
}) {
  const [payOpen, setPayOpen] = useState(false);
  const [pBeneficiary, setPBeneficiary] = useState(beneficiaries[0]?.name ?? '');
  const [pAmount, setPAmount] = useState('250000');
  const [pCurrency, setPCurrency] = useState<'USD' | 'EUR' | 'GBP'>('EUR');
  const [pRail, setPRail] = useState<'SEPA Instant' | 'SWIFT MT103' | 'Fedwire' | 'CHAPS'>('SEPA Instant');
  const [pDrr, setPDrr] = useState('DRR-88412');

  const [benOpen, setBenOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [schedOpen, setSchedOpen] = useState(false);
  const [extraBatches, setExtraBatches] = useState<typeof BULK_PAYOUT_BATCHES>([]);
  const [extraSchedules, setExtraSchedules] = useState<typeof SCHEDULED_PAYMENTS>([]);
  const [benName, setBenName] = useState('');
  const [benBank, setBenBank] = useState('');
  const [benCountry, setBenCountry] = useState('Germany');

  const submitPayment = () => {
    const amt = Math.max(0, Number(pAmount.replace(/[^0-9.]/g, '')) || 0);
    if (amt <= 0) {
      toast.error('Enter a valid payment amount.');
      return;
    }
    onCreatePayment({
      id: `PAY-${9420 + Math.floor(Math.random() * 500)}`,
      idempotencyKey: `idk-${Date.now()}`,
      category: pRail === 'SWIFT MT103' ? 'International SWIFT' : 'Factoring Disbursement',
      sourceAccount: pCurrency === 'EUR' ? 'BA-EUR-01 (Deutsche Bank)' : pCurrency === 'GBP' ? 'BA-GBP-01 (Barclays)' : 'BA-USD-01 (J.P. Morgan)',
      beneficiary: pBeneficiary || 'Verified Beneficiary',
      beneficiaryCountry: 'EU / Global',
      rail: pRail,
      currency: pCurrency,
      amount: amt,
      estimatedFee: pRail === 'SWIFT MT103' ? 45 : 12,
      valueDate: '27 Dec 2026',
      drrRef: pDrr.trim() || undefined,
      initiator: currentUser.name,
      screeningStatus: 'Cleared',
      status: 'Awaiting Approval',
    });
    setPayOpen(false);
    toast.success('Payment instruction created and queued for maker-checker approval.', {
      description: 'Balances update only after bank confirmation.',
    });
  };

  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Payments & Transfers"
        title="Payment Initiation, Beneficiaries & Asset Transfers"
        description="Attribute every movement to an authorised institution, verified beneficiary, valid funding source, and idempotent reference."
        actions={
          <>
            <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
              {[
                { id: 'payments', label: 'Payments', path: '/wallet/payments' },
                { id: 'beneficiaries', label: 'Beneficiaries', path: '/wallet/beneficiaries' },
                { id: 'internal-transfers', label: 'Internal', path: '/wallet/internal-transfers' },
                { id: 'international', label: 'International', path: '/wallet/international' },
                { id: 'transfers', label: 'Digital Transfers', path: '/wallet/transfers' },
                { id: 'scheduled', label: 'Scheduled', path: '/wallet/scheduled' },
                { id: 'bulk-payments', label: 'Bulk Payouts', path: '/wallet/bulk-payments' },
              ].map(t => (
                <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  {t.label}
                </button>
              ))}
            </div>
            {mode === 'beneficiaries' ? (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setBenOpen(true)}><Plus className="size-3.5" /> Add Beneficiary</Button>
            ) : mode === 'bulk-payments' ? (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setBulkOpen(true)}><Plus className="size-3.5" /> Upload Batch</Button>
            ) : mode === 'scheduled' ? (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setSchedOpen(true)}><Plus className="size-3.5" /> New Schedule</Button>
            ) : (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setPayOpen(true)}><Plus className="size-3.5" /> Initiate Payment</Button>
            )}
          </>
        }
      />

      {['payments', 'internal-transfers', 'international'].includes(mode) && (
        <div className="space-y-4">
          {mode === 'internal-transfers' && (
            <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs">
              <strong>Important Distinction:</strong> An internal ledger reallocation between BoldFi sub-accounts is <strong>not</strong> a bank payment or transfer of legally segregated funds unless executed through the underlying bank/trustee account.
            </div>
          )}
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment / Idempotency</TableHead>
                  <TableHead>Category &amp; Rail</TableHead>
                  <TableHead>Beneficiary</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Screening</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments
                  .filter(p =>
                    mode === 'international'
                      ? p.rail === 'SWIFT MT103'
                      : mode === 'internal-transfers'
                        ? p.category === 'Internal Treasury'
                        : true,
                  )
                  .map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-[11px] font-semibold">{p.id}<span className="block font-sans text-[10px] font-normal text-muted-foreground">{p.idempotencyKey}</span></TableCell>
                      <TableCell className="text-xs font-medium">{p.category}<span className="block text-[10.5px] font-normal text-muted-foreground">{p.rail} · {p.valueDate}</span></TableCell>
                      <TableCell className="text-xs">{p.beneficiary}<span className="block text-[10.5px] text-muted-foreground">{p.sourceAccount}</span></TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(p.amount, p.currency)}<span className="block text-[10px] font-normal text-muted-foreground">Fee {formatMoneyExact(p.estimatedFee, p.currency)}</span></TableCell>
                      <TableCell><StatusBadge label={p.screeningStatus} tone={p.screeningStatus === 'Cleared' ? 'success' : 'danger'} /></TableCell>
                      <TableCell>
                        <StatusBadge label={p.status} tone={['Completed', 'Reconciled'].includes(p.status) ? 'success' : p.status === 'Failed' ? 'danger' : 'warning'} />
                        {p.failureReason && <p className="mt-1 max-w-[180px] text-[10px] text-rose-600">{p.failureReason}</p>}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {mode === 'beneficiaries' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Beneficiary</TableHead>
                <TableHead>Category / Country</TableHead>
                <TableHead>Bank Details</TableHead>
                <TableHead>Sanctions</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead className="text-right">Daily Limit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {beneficiaries.map(b => (
                <TableRow key={b.id}>
                  <TableCell className="text-xs font-semibold">{b.name}{b.recentChangeFlag && <span className="ml-1.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-700 dark:text-amber-300">Bank Modified</span>}</TableCell>
                  <TableCell className="text-xs">{b.category} · {b.country}</TableCell>
                  <TableCell className="text-xs">{b.bankName}<span className="block font-mono text-[10px] text-muted-foreground">{b.accountMasked} · {b.swiftBic}</span></TableCell>
                  <TableCell><StatusBadge label={b.sanctionsStatus} tone={b.sanctionsStatus === 'Cleared' ? 'success' : 'warning'} /></TableCell>
                  <TableCell><StatusBadge label={b.verificationStatus} tone={b.verificationStatus === 'Verified' ? 'success' : 'danger'} /></TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(b.dailyLimitUsd, 'USD')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'transfers' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            <strong>Legal Boundary:</strong> A finalised on-chain token transfer does <strong>not</strong> automatically constitute legal assignment of an underlying receivable. Legal rights records update separately after deed execution.
          </div>
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transfer / Network</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead className="text-right">Asset / Qty</TableHead>
                  <TableHead>Approval / Signing</TableHead>
                  <TableHead>Finality</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daTransfers.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-[11px] font-semibold">{t.id}<span className="block font-sans text-[10px] font-normal text-primary">{t.network}</span></TableCell>
                    <TableCell className="text-xs">{t.sourceWallet} → <span className="text-muted-foreground">{t.destinationWallet}</span></TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{t.quantity.toLocaleString('en-US')} {t.asset}<span className="block text-[10px] font-normal text-muted-foreground">Fee: {t.networkFee}</span></TableCell>
                    <TableCell className="text-xs">{t.approvalProgress}</TableCell>
                    <TableCell><StatusBadge label={t.finalityStatus} tone={t.finalityStatus === 'Finalised' ? 'success' : 'warning'} /></TableCell>
                    <TableCell className="text-right">
                      {t.status !== 'Finalised' ? (
                        <Button size="xs" className="rounded-full" onClick={() => onAdvanceDaTransfer(t.id)}>
                          {t.status === 'Awaiting Signature' ? 'Sign & Broadcast' : 'Confirm Finality'}
                        </Button>
                      ) : <span className="font-mono text-[10.5px] text-emerald-700">{t.txHash}</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {mode === 'scheduled' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Schedule</TableHead><TableHead>Beneficiary</TableHead><TableHead>Frequency</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Next Run</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...extraSchedules, ...SCHEDULED_PAYMENTS].map(s => (
                <TableRow key={s.id}>
                  <TableCell className="text-xs font-semibold">{s.name}<span className="block text-[10.5px] font-normal text-muted-foreground">{s.sourceAccount}</span></TableCell>
                  <TableCell className="text-xs">{s.beneficiary}</TableCell>
                  <TableCell className="text-xs">{s.frequency}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(s.amount, s.currency)}</TableCell>
                  <TableCell className="text-xs">{s.nextRun}</TableCell>
                  <TableCell><StatusBadge label={s.status} tone={s.status === 'Active' ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'bulk-payments' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs">
            <strong>Partial Success Support:</strong> Failure of an individual beneficiary line item isolates that exception without rolling back or mislabeling confirmed payouts in the same batch.
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[...extraBatches, ...BULK_PAYOUT_BATCHES].map(b => (
              <Card key={b.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-primary">{b.id}</span>
                  <StatusBadge label={b.status} tone={b.status === 'Partially Executed' ? 'warning' : 'danger'} />
                </div>
                <h3 className="text-base font-semibold">{b.name}</h3>
                <p className="text-xs text-muted-foreground">{b.rail} · Total {formatMoneyExact(b.totalAmount, b.currency)}</p>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/65 p-2"><p className="text-[10px] text-muted-foreground">Total</p><p className="font-semibold tabular-nums">{b.totalItems}</p></div>
                  <div className="rounded-xl border border-border/60 bg-background/65 p-2"><p className="text-[10px] text-muted-foreground">Valid</p><p className="font-semibold tabular-nums">{b.validItems}</p></div>
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-2"><p className="text-[10px] text-emerald-700">Paid</p><p className="font-semibold tabular-nums text-emerald-700">{b.succeededItems}</p></div>
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/8 p-2"><p className="text-[10px] text-rose-600">Failed</p><p className="font-semibold tabular-nums text-rose-600">{b.failedItems}</p></div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Dialog open={payOpen} onOpenChange={v => !v && setPayOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Initiate Payment Instruction</DialogTitle>
            <DialogDescription className="text-xs">Routed through validation, sanctions screening, and maker-checker approval before bank submission.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1">
              <Label>Verified Beneficiary</Label>
              <Select value={pBeneficiary} onValueChange={setPBeneficiary}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {beneficiaries.map(b => <SelectItem key={b.id} value={b.name} className="text-xs">{b.name} ({b.verificationStatus})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Amount</Label><Input value={pAmount} onChange={e => setPAmount(e.target.value)} className="h-9 font-mono text-xs" /></div>
              <div className="space-y-1">
                <Label>Currency</Label>
                <Select value={pCurrency} onValueChange={v => setPCurrency(v as 'USD' | 'EUR' | 'GBP')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Payment Rail</Label>
                <Select value={pRail} onValueChange={v => setPRail(v as 'SEPA Instant' | 'SWIFT MT103' | 'Fedwire' | 'CHAPS')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="SEPA Instant">SEPA Instant</SelectItem><SelectItem value="SWIFT MT103">SWIFT MT103</SelectItem><SelectItem value="Fedwire">Fedwire</SelectItem><SelectItem value="CHAPS">CHAPS</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>DRR Reference</Label><Input value={pDrr} onChange={e => setPDrr(e.target.value)} className="h-9 font-mono text-xs" /></div>
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setPayOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={submitPayment}>Submit for Approval</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={benOpen} onOpenChange={v => !v && setBenOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Payment Beneficiary</DialogTitle>
            <DialogDescription className="text-xs">New beneficiaries require legal entity verification and sanctions clearance.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Legal Entity Name</Label><Input value={benName} onChange={e => setBenName(e.target.value)} className="h-9 text-xs" /></div>
            <div className="space-y-1"><Label>Bank Institution</Label><Input value={benBank} onChange={e => setBenBank(e.target.value)} className="h-9 text-xs" /></div>
            <div className="space-y-1"><Label>Country</Label><Input value={benCountry} onChange={e => setBenCountry(e.target.value)} className="h-9 text-xs" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setBenOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!benName.trim()) return;
              onAddBeneficiary({
                id: `BEN-0${beneficiaries.length + 1}`,
                name: benName.trim(),
                category: 'Originator',
                country: benCountry.trim() || 'Germany',
                currency: 'EUR',
                bankName: benBank.trim() || 'Pending Confirmation',
                accountMasked: 'PENDING',
                swiftBic: 'PENDING',
                sanctionsStatus: 'Screening Pending',
                recentChangeFlag: true,
                verificationStatus: 'Pending Evidence',
                dailyLimitUsd: 1_000_000,
              });
              setBenOpen(false);
              setBenName('');
              setBenBank('');
              toast.success('Beneficiary added — pending verification & sanctions screening.');
            }}>Submit Beneficiary</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BulkPayoutWizardDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onSubmitBatch={b => setExtraBatches(prev => [b, ...prev])}
      />

      <ScheduledPaymentDialog
        open={schedOpen}
        onClose={() => setSchedOpen(false)}
        onCreate={s => setExtraSchedules(prev => [s, ...prev])}
      />
    </div>
  );
}

/* ── 3. CENTRAL APPROVALS QUEUE ───────────────────────────────────────────── */
export function WalletApprovalsView({
  approvals,
  onDecide,
}: {
  approvals: ApprovalQueueItem[];
  onDecide: (id: string, status: ApprovalQueueItem['status']) => void;
}) {
  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Maker-Checker Authorisation"
        title="Payment & Wallet Approvals Queue"
        description="Central authorisation workspace with strict segregation of duties — initiators cannot self-approve, and approval is distinct from bank execution."
      />
      <div className="grid gap-4">
        {approvals.map(a => (
          <Card key={a.id} className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-primary">{a.id} · {a.refId}</span>
                <StatusBadge label={a.kind} tone="info" />
                <StatusBadge label={`Risk: ${a.riskLevel}`} tone={a.riskLevel === 'High' ? 'danger' : a.riskLevel === 'Medium' ? 'warning' : 'success'} />
                <StatusBadge label={`Screening: ${a.screening}`} tone={a.screening === 'Cleared' ? 'success' : 'danger'} />
              </div>
              <h3 className="text-sm font-semibold">{a.summary}</h3>
              <p className="text-xs text-muted-foreground">
                Initiator: <strong>{a.initiator}</strong> · Beneficiary: <strong>{a.counterparty}</strong> · Policy: {a.policy} ({a.approvalsDone}/{a.approvalsRequired})
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <p className="text-base font-semibold tabular-nums">{formatMoneyExact(a.amount, a.currency)}</p>
              {a.status === 'Pending Decision' ? (
                <div className="flex gap-1.5">
                  <Button size="xs" className="rounded-full" disabled={a.screening === 'Alert Open'} onClick={() => onDecide(a.id, 'Approved')}>Approve</Button>
                  <Button size="xs" variant="outline" className="rounded-full" onClick={() => onDecide(a.id, 'Returned')}>Return</Button>
                  <Button size="xs" variant="outline" className="rounded-full text-rose-600" onClick={() => onDecide(a.id, 'Rejected')}>Reject</Button>
                </div>
              ) : (
                <StatusBadge label={a.status} tone={a.status === 'Approved' ? 'success' : 'warning'} />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── 4. FUNDING, COLLECTIONS, SETTLEMENT, ESCROW & RECONCILIATION ─────────── */
export function WalletFundingSettlementView({
  mode,
  escrow,
  recon,
  onReleaseEscrow,
  onResolveRecon,
  onSwitchMode,
}: {
  mode: 'funding' | 'collections' | 'settlement' | 'escrow' | 'reconciliation';
  escrow: EscrowReserveRecord[];
  recon: ReconciliationItem[];
  onReleaseEscrow: (id: string) => void;
  onResolveRecon: (id: string) => void;
  onSwitchMode: (path: string) => void;
}) {
  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Funding, Settlement & Reconciliation"
        title="Deposits, Collections, Multi-Leg Settlement & Escrow"
        description="Track Cash Legs, Token Legs, and Legal Transfer statuses independently — never marking a trade settled while a leg remains open."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'funding', label: 'Deposits', path: '/wallet/funding' },
              { id: 'collections', label: 'Collections', path: '/wallet/collections' },
              { id: 'settlement', label: 'Settlement', path: '/wallet/settlement' },
              { id: 'escrow', label: 'Escrow & Reserves', path: '/wallet/escrow' },
              { id: 'reconciliation', label: 'Reconciliation', path: '/wallet/reconciliation' },
            ].map(t => (
              <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {mode === 'funding' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Ref</TableHead><TableHead>Source → Destination</TableHead><TableHead>Verification</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Allocation Target</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {FUNDING_DEPOSITS.map(d => (
                <TableRow key={d.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{d.id}<span className="block text-[10px] font-normal text-muted-foreground">{d.reference}</span></TableCell>
                  <TableCell className="text-xs">{d.source} → <strong>{d.destination}</strong></TableCell>
                  <TableCell><StatusBadge label={d.verification} tone={d.verification === 'Pending Source' ? 'warning' : 'success'} /></TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(d.amount, d.currency)}</TableCell>
                  <TableCell className="text-xs">{d.allocationTarget}</TableCell>
                  <TableCell><StatusBadge label={d.status} tone={d.status === 'Allocated' ? 'success' : d.status === 'Unallocated' ? 'danger' : 'info'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'collections' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Receipt / vIBAN</TableHead><TableHead>Remitter / DRR</TableHead><TableHead className="text-right">Expected</TableHead><TableHead className="text-right">Received</TableHead><TableHead className="text-right">Confidence</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {INCOMING_COLLECTIONS.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{c.id}<span className="block font-sans text-[10px] font-normal text-muted-foreground">{c.vIban}</span></TableCell>
                  <TableCell className="text-xs font-semibold">{c.remitter}<span className="block font-mono text-[10px] font-normal text-primary">{c.drrCandidate ?? 'Unmatched'}</span></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(c.expectedAmount, c.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(c.receivedAmount, c.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{c.matchConfidence}%</TableCell>
                  <TableCell><StatusBadge label={c.status} tone={c.status === 'Auto-Matched' ? 'success' : c.status === 'Unallocated' ? 'danger' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'settlement' && (
        <div className="space-y-4">
          {SETTLEMENT_RECORDS.map(s => (
            <Card key={s.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-primary">{s.id} · {s.drrRef}</span>
                  <h3 className="text-base font-semibold">{s.type} — {s.payee}</h3>
                  <p className="text-xs text-muted-foreground">Model: <strong>{s.model}</strong></p>
                </div>
                <div className="text-right">
                  <p className="text-base font-semibold tabular-nums">{formatMoneyExact(s.amount, s.currency)}</p>
                  <StatusBadge label={s.status} tone={s.status === 'Settled' ? 'success' : 'warning'} />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3"><p className="text-[10px] text-muted-foreground">Cash Leg</p><StatusBadge label={s.cashLeg} tone={s.cashLeg === 'Confirmed' ? 'success' : 'warning'} /></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3"><p className="text-[10px] text-muted-foreground">Token Leg</p><StatusBadge label={s.tokenLeg} tone={s.tokenLeg === 'Finalised' ? 'success' : 'neutral'} /></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3"><p className="text-[10px] text-muted-foreground">Legal Transfer Status</p><StatusBadge label={s.legalTransferStatus} tone={s.legalTransferStatus === 'Perfected' ? 'success' : 'info'} /></div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === 'escrow' && (
        <div className="grid gap-4 lg:grid-cols-3">
          {escrow.map(e => (
            <Card key={e.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <StatusBadge label={e.category} tone="info" />
                <StatusBadge label={e.status} tone={e.status === 'Release Eligible' ? 'success' : e.status === 'Released' ? 'neutral' : 'warning'} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{e.name}</h3>
                <p className="text-[11px] text-muted-foreground">Holder: {e.legalHolder} · {e.drrRef}</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Balance</span><span className="font-semibold tabular-nums">{formatMoneyExact(e.balance, e.currency)}</span></div>
                <div className="flex justify-between mt-1"><span className="text-muted-foreground">Releasable</span><span className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">{formatMoneyExact(e.releasableAmount, e.currency)}</span></div>
              </div>
              <p className="text-[11px] text-muted-foreground">{e.releaseConditions}</p>
              {e.status === 'Release Eligible' && (
                <Button size="xs" className="mt-auto rounded-full" onClick={() => onReleaseEscrow(e.id)}>Request Release</Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {mode === 'reconciliation' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Ref / Source</TableHead><TableHead>Account</TableHead><TableHead className="text-right">Internal</TableHead><TableHead className="text-right">External</TableHead><TableHead className="text-right">Delta</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {recon.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{r.refId}<span className="block font-sans text-[10px] font-normal text-muted-foreground">{r.source} · {r.matchMethod}</span></TableCell>
                  <TableCell className="text-xs">{r.account}</TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(r.internalAmount, r.currency)}</TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(r.externalAmount, r.currency)}</TableCell>
                  <TableCell className={cn('text-right text-xs font-semibold tabular-nums', r.delta !== 0 && 'text-amber-600')}>{formatMoneyExact(r.delta, r.currency)}</TableCell>
                  <TableCell><StatusBadge label={r.status} tone={['Matched', 'Reconciled'].includes(r.status) ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-right">
                    {!['Matched', 'Reconciled'].includes(r.status) && (
                      <Button size="xs" variant="outline" className="rounded-full" onClick={() => onResolveRecon(r.id)}>Post Adjustment</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 5. TREASURY, BALANCES, LIQUIDITY, FX, FEES & DOUBLE-ENTRY LEDGER ─────── */
export function WalletTreasuryLedgerView({
  mode,
  bankAccounts,
  digitalWallets,
  liveWallets,
  onExecuteFx,
  onSwitchMode,
}: {
  mode: 'balances' | 'liquidity' | 'fx' | 'fees' | 'ledger';
  bankAccounts: BankAccountRecord[];
  digitalWallets: DigitalWalletRecord[];
  liveWallets: WalletAccount[];
  onExecuteFx: (fromId: string, toId: string, amount: number, rate: number) => void;
  onSwitchMode: (path: string) => void;
}) {
  const [scenario, setScenario] = useState<'base' | 'delayed' | 'outflowStress'>('base');
  const [fromId, setFromId] = useState(liveWallets[0]?.id ?? 'WLT-USD');
  const [toId, setToId] = useState(liveWallets[1]?.id ?? 'WLT-EUR');
  const [fxAmount, setFxAmount] = useState('250000');

  const fromW = liveWallets.find(w => w.id === fromId) ?? liveWallets[0];
  const toW = liveWallets.find(w => w.id === toId) ?? liveWallets[1] ?? liveWallets[0];
  const fxRate = WALLET_FX_RATES[`${fromW.currency}-${toW.currency}`] ?? 1;

  const fiatTotalUsd = useMemo(() => bankAccounts.reduce((s, b) => s + toUsdValuation(b.availableBalance, b.currency), 0), [bankAccounts]);
  const digitalValUsd = useMemo(() => digitalWallets.reduce((s, w) => s + w.availableBalance, 0), [digitalWallets]);

  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Treasury & Financial Ledger"
        title="Multi-Currency Balances, Liquidity, FX & Statements"
        description="Separate bank-confirmed fiat cash from custody token valuations, run 30-day liquidity stress tests, and execute firm FX quotes."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'balances', label: 'Balances', path: '/wallet/balances' },
              { id: 'liquidity', label: 'Liquidity', path: '/wallet/liquidity' },
              { id: 'fx', label: 'FX Desk', path: '/wallet/fx' },
              { id: 'fees', label: 'Fees', path: '/wallet/fees' },
              { id: 'ledger', label: 'Ledger', path: '/wallet/ledger' },
            ].map(t => (
              <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {mode === 'balances' && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-primary">Bank-Confirmed Fiat</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{formatMoney(fiatTotalUsd, 'USD')}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">USD Eq. reporting valuation · Excludes restricted escrow</p>
          </Card>
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Digital Asset Valuation</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{formatMoney(digitalValUsd, 'USD')}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Indicative valuation of stablecoins &amp; vaults — not fiat cash</p>
          </Card>
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Reconciled Sub-Ledgers</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{bankAccounts.length + digitalWallets.length} Active</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Snapshot timestamp: 26 Dec 2026 · 15:42 UTC</p>
          </Card>
        </div>
      )}

      {mode === 'liquidity' && (
        <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold">30-Day Cash-Flow Forecast &amp; Stress Scenario ($M)</h3>
              <p className="text-xs text-muted-foreground">Forecast cash is segregated from confirmed bank balances.</p>
            </div>
            <div className="flex rounded-full border border-border/60 bg-white/75 p-0.5 text-xs">
              {[
                { id: 'base', label: 'Base' },
                { id: 'delayed', label: 'Delayed Collections' },
                { id: 'outflowStress', label: 'Outflow Stress' },
              ].map(s => (
                <button key={s.id} type="button" onClick={() => setScenario(s.id as 'base' | 'delayed' | 'outflowStress')} className={cn('rounded-full px-3 py-1 font-semibold', scenario === s.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={LIQUIDITY_FORECAST_SCENARIOS[scenario]}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="netCashM" name="Projected Cash ($M)" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                <Area type="monotone" dataKey="outflowM" name="Outflows ($M)" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={1.8} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {mode === 'fx' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.11]">
            <div className="flex items-center gap-2"><ArrowLeftRight className="size-4 text-primary" /><h3 className="text-base font-semibold">Execute Live FX Conversion</h3></div>
            <div className="space-y-3 text-xs">
              <div className="space-y-1"><Label>From Wallet</Label><Select value={fromId} onValueChange={setFromId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{liveWallets.map(w => <SelectItem key={w.id} value={w.id}>{w.label} ({formatMoneyExact(w.available, w.currency)})</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1"><Label>To Wallet</Label><Select value={toId} onValueChange={setToId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{liveWallets.map(w => <SelectItem key={w.id} value={w.id}>{w.label} ({w.currency})</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1"><Label>Amount ({fromW.currency})</Label><Input value={fxAmount} onChange={e => setFxAmount(e.target.value)} className="h-9 font-mono text-xs" /></div>
              <div className="rounded-xl bg-primary/8 p-3 text-[11px]">
                Rate ({fromW.currency} → {toW.currency}): <strong className="text-primary tabular-nums">{fxRate.toFixed(4)}</strong> · Est. credit:{' '}
                <strong className="tabular-nums">{formatMoneyExact(Math.round((Number(fxAmount.replace(/[^0-9.]/g, '')) || 0) * fxRate), toW.currency)}</strong>
              </div>
              <Button className="w-full rounded-full" onClick={() => onExecuteFx(fromId, toId, Number(fxAmount.replace(/[^0-9.]/g, '')) || 0, fxRate)}>
                Execute Firm Conversion
              </Button>
            </div>
          </Card>

          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 lg:col-span-7 dark:border-white/[0.11]">
            <div className="border-b border-border/60 px-5 py-3.5"><h3 className="text-sm font-semibold">Live Indicative vs. Firm FX Quotes</h3></div>
            <Table>
              <TableHeader><TableRow><TableHead>Pair</TableHead><TableHead>Provider</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Rate</TableHead><TableHead className="text-right">Spread</TableHead><TableHead>Expiry</TableHead></TableRow></TableHeader>
              <TableBody>
                {FX_QUOTES.map(q => (
                  <TableRow key={q.id}>
                    <TableCell className="text-xs font-semibold">{q.pair}</TableCell>
                    <TableCell className="text-xs">{q.provider}</TableCell>
                    <TableCell><StatusBadge label={q.quoteType} tone={q.quoteType === 'Firm' ? 'success' : 'warning'} /></TableCell>
                    <TableCell className="text-right text-xs font-semibold tabular-nums">{q.rate.toFixed(4)}</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{q.spreadBps} bps</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{q.expiresIn}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {mode === 'fees' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Fee / Tx</TableHead><TableHead>Provider</TableHead><TableHead>Category</TableHead><TableHead className="text-right">Estimated</TableHead><TableHead className="text-right">Actual</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {FEE_LEDGER.map(f => (
                <TableRow key={f.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{f.id}<span className="block text-[10px] font-normal text-primary">{f.txRef}</span></TableCell>
                  <TableCell className="text-xs">{f.provider}</TableCell>
                  <TableCell className="text-xs">{f.category}</TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{formatMoneyExact(f.estimated, f.currency)}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(f.actual, f.currency)}</TableCell>
                  <TableCell><StatusBadge label={f.status} tone={f.status === 'Posted' ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'ledger' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
            <h3 className="text-sm font-semibold">Double-Entry Journal Ledger</h3>
            <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => downloadCsv('boldfi-journal-ledger.csv', ['ID', 'Journal', 'Type', 'Account', 'Ledger', 'Currency', 'Amount', 'Ref', 'Date'], LEDGER_ENTRIES.map(l => [l.id, l.journalId, l.entryType, l.account, l.ledgerType, l.currency, l.amount, l.relatedRef, l.bookingDate]))}>
              <Download className="size-3" /> Export CSV
            </Button>
          </div>
          <Table>
            <TableHeader><TableRow><TableHead>Journal / ID</TableHead><TableHead>Entry</TableHead><TableHead>Account</TableHead><TableHead>Ledger Source</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Recon</TableHead></TableRow></TableHeader>
            <TableBody>
              {LEDGER_ENTRIES.map(l => (
                <TableRow key={l.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{l.journalId}<span className="block text-[10px] font-normal text-muted-foreground">{l.id}</span></TableCell>
                  <TableCell><StatusBadge label={l.entryType} tone={l.entryType === 'Debit' ? 'info' : 'neutral'} /></TableCell>
                  <TableCell className="text-xs font-medium">{l.account}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{l.ledgerType}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoneyExact(l.amount, l.currency)}</TableCell>
                  <TableCell><StatusBadge label={l.reconciled ? 'Reconciled' : 'Pending'} tone={l.reconciled ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 6. DIGITAL ASSET OPS: HOLDINGS, ON-CHAIN, RECON & WHITELIST ──────────── */
export function WalletDigitalAssetsView({
  mode,
  whitelist,
  onAddWhitelist,
  onSwitchMode,
}: {
  mode: 'token-holdings' | 'onchain' | 'digital-settlement' | 'whitelisting';
  whitelist: WhitelistEntry[];
  onAddWhitelist: (w: WhitelistEntry) => void;
  onSwitchMode: (path: string) => void;
}) {
  const [wlOpen, setWlOpen] = useState(false);
  const [wlLabel, setWlLabel] = useState('');
  const [wlAddr, setWlAddr] = useState('');
  const [wlNet, setWlNet] = useState<'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc'>('Ethereum');

  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Digital Asset Operations"
        title="Token Holdings, On-Chain Monitor & Whitelisting"
        description="Maintain clear separation between TokenHolding, CustodyRecord, BeneficialInterest, and LegalRightsRecord."
        actions={
          <>
            <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
              {[
                { id: 'token-holdings', label: 'Token Holdings', path: '/wallet/token-holdings' },
                { id: 'onchain', label: 'On-Chain', path: '/wallet/onchain' },
                { id: 'digital-settlement', label: 'Digital Recon', path: '/wallet/digital-settlement' },
                { id: 'whitelisting', label: 'Whitelist', path: '/wallet/whitelisting' },
              ].map(t => (
                <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                  {t.label}
                </button>
              ))}
            </div>
            {mode === 'whitelisting' && (
              <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs" onClick={() => setWlOpen(true)}><Plus className="size-3.5" /> Add Address</Button>
            )}
          </>
        }
      />

      {mode === 'token-holdings' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Token / Contract</TableHead><TableHead>Network / Wallet</TableHead><TableHead className="text-right">Available / Locked</TableHead><TableHead className="text-right">Valuation (USD)*</TableHead><TableHead>Custody</TableHead><TableHead>Legal Rights Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {TOKEN_HOLDINGS.map(th => (
                <TableRow key={th.id}>
                  <TableCell><p className="text-xs font-semibold">{th.symbol} — {th.name}</p><p className="font-mono text-[10px] text-muted-foreground">{th.contract} · {th.drrRef}</p></TableCell>
                  <TableCell className="text-xs">{th.network}<span className="block text-[10px] text-muted-foreground">{th.walletId}</span></TableCell>
                  <TableCell className="text-right text-xs tabular-nums">{th.availableQty.toLocaleString('en-US')} / {th.lockedQty.toLocaleString('en-US')}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(th.valuationUsd, 'USD')}</TableCell>
                  <TableCell><StatusBadge label={th.custodyRecordStatus} tone="success" /></TableCell>
                  <TableCell><StatusBadge label={th.legalRightsStatus} tone={th.legalRightsStatus === 'SPV Deed Registered' ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="border-t border-border/50 px-5 py-2.5 text-[10.5px] text-muted-foreground">*Indicative valuation as of 26 Dec · 15:42 UTC. Token holdings are not fiat cash balances.</p>
        </Card>
      )}

      {(mode === 'onchain' || mode === 'digital-settlement') && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Tx Hash / Network</TableHead><TableHead>Event</TableHead><TableHead>Asset / Qty</TableHead><TableHead>Block / Confirmations</TableHead><TableHead>Finality</TableHead><TableHead>Reconciled</TableHead></TableRow></TableHeader>
            <TableBody>
              {ONCHAIN_TXS.map(tx => (
                <TableRow key={tx.hash}>
                  <TableCell className="font-mono text-[11px] font-semibold text-primary">{tx.hash}<span className="block font-sans text-[10px] font-normal text-muted-foreground">{tx.network}</span></TableCell>
                  <TableCell className="text-xs">{tx.event}</TableCell>
                  <TableCell className="text-xs font-semibold">{tx.quantity} {tx.asset}<span className="block text-[10px] font-normal text-muted-foreground">Fee {tx.gasFee}</span></TableCell>
                  <TableCell className="text-xs tabular-nums">{tx.blockRef}<span className="block text-[10px] text-muted-foreground">{tx.confirmations}</span></TableCell>
                  <TableCell><StatusBadge label={tx.finality} tone={tx.finality === 'Finalised' ? 'success' : 'warning'} /></TableCell>
                  <TableCell><StatusBadge label={tx.reconciled ? 'Matched' : 'Pending'} tone={tx.reconciled ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'whitelisting' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Label / Address</TableHead><TableHead>Network / Assets</TableHead><TableHead>Verification</TableHead><TableHead className="text-right">Daily Limit</TableHead><TableHead>Cooling-Off</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {whitelist.map(wl => (
                <TableRow key={wl.id}>
                  <TableCell><p className="text-xs font-semibold">{wl.label}</p><p className="font-mono text-[10px] text-muted-foreground">{wl.address}</p></TableCell>
                  <TableCell className="text-xs">{wl.network}<span className="block text-[10px] text-muted-foreground">{wl.allowedAssets}</span></TableCell>
                  <TableCell className="text-xs">{wl.verification}</TableCell>
                  <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(wl.dailyLimitUsd, 'USD')}</TableCell>
                  <TableCell className="text-xs">{wl.coolingOffEnds}</TableCell>
                  <TableCell><StatusBadge label={wl.status} tone={wl.status === 'Active' ? 'success' : 'warning'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={wlOpen} onOpenChange={v => !v && setWlOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="text-base">Submit Whitelist Address</DialogTitle><DialogDescription className="text-xs">New addresses undergo screening and a mandatory 48-hour cooling-off period.</DialogDescription></DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Label</Label><Input value={wlLabel} onChange={e => setWlLabel(e.target.value)} className="h-9 text-xs" /></div>
            <div className="space-y-1"><Label>Address</Label><Input value={wlAddr} onChange={e => setWlAddr(e.target.value)} className="h-9 font-mono text-xs" /></div>
            <div className="space-y-1"><Label>Network</Label><Select value={wlNet} onValueChange={v => setWlNet(v as 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc')}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Ethereum">Ethereum</SelectItem><SelectItem value="Stellar">Stellar</SelectItem><SelectItem value="XRP Ledger">XRP Ledger</SelectItem><SelectItem value="Arc">Arc</SelectItem></SelectContent></Select></div>
          </div>
          <DialogFooter><Button size="sm" variant="outline" onClick={() => setWlOpen(false)}>Cancel</Button><Button size="sm" onClick={() => { if (!wlLabel.trim() || !wlAddr.trim()) return; onAddWhitelist({ id: `WL-0${whitelist.length + 1}`, label: wlLabel.trim(), owner: 'Submitted Institution', network: wlNet, address: wlAddr.trim(), category: 'Counterparty', allowedAssets: 'USDC', dailyLimitUsd: 1_000_000, verification: 'Pending', coolingOffEnds: '48h pending', status: 'Cooling-Off' }); setWlOpen(false); setWlLabel(''); setWlAddr(''); toast.success('Address queued into 48h cooling-off & sanctions screening.'); }}>Submit Address</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 7. RISK, COMPLIANCE, LIMITS & IMMUTABLE AUDIT ────────────────────────── */
export function WalletRiskComplianceView({
  mode,
  compliance,
  incidents,
  onClearAlert,
  onContainIncident,
  onSwitchMode,
}: {
  mode: 'compliance' | 'risk' | 'limits' | 'audit';
  compliance: ComplianceAlertRecord[];
  incidents: RiskIncidentRecord[];
  onClearAlert: (id: string) => void;
  onContainIncident: (id: string) => void;
  onSwitchMode: (path: string) => void;
}) {
  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Risk, Security & Compliance"
        title="Screening Holds, Fraud Response, Limits & Audit Log"
        description="Enforce execution-blocking compliance holds, configurable payment limits, and append-only audit traceability."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'compliance', label: 'Compliance', path: '/wallet/compliance' },
              { id: 'risk', label: 'Risk & Fraud', path: '/wallet/risk' },
              { id: 'limits', label: 'Limits', path: '/wallet/limits' },
              { id: 'audit', label: 'Audit Log', path: '/wallet/audit' },
            ].map(t => (
              <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id ? 'bg-primary text-white' : 'text-muted-foreground')}>
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {mode === 'compliance' && (
        <div className="space-y-3">
          {compliance.map(c => (
            <Card key={c.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
              <div className="space-y-1">
                <div className="flex items-center gap-2"><span className="font-mono text-[11px] font-semibold text-primary">{c.id} · {c.txRef}</span><StatusBadge label={c.severity} tone={c.severity === 'High' ? 'danger' : 'warning'} />{c.blocksExecution && <StatusBadge label="Blocks Execution" tone="danger" />}</div>
                <p className="text-sm font-semibold">{c.riskCategory} — {c.entity}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={c.status} tone={c.status === 'Cleared' ? 'success' : 'warning'} />
                {c.status !== 'Cleared' && <Button size="xs" variant="outline" className="rounded-full" onClick={() => onClearAlert(c.id)}>Clear Hold</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === 'risk' && (
        <div className="space-y-3">
          {incidents.map(inc => (
            <Card key={inc.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
              <div className="space-y-1">
                <div className="flex items-center gap-2"><span className="font-mono text-[11px] font-semibold text-primary">{inc.id}</span><StatusBadge label={inc.severity} tone={inc.severity === 'High' ? 'danger' : 'warning'} /></div>
                <p className="text-sm font-semibold">{inc.category} — {inc.affectedResource}</p>
                <p className="text-xs text-muted-foreground">{inc.containment}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={inc.status} tone={inc.status === 'Contained' ? 'success' : 'warning'} />
                {inc.status === 'Investigating' && <Button size="xs" className="rounded-full" onClick={() => onContainIncident(inc.id)}>Mark Contained</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === 'limits' && (
        <div className="grid gap-4 md:grid-cols-2">
          {FINANCIAL_LIMITS.map(l => {
            const pct = Math.min(100, Math.round((l.usedToday / l.limitAmount) * 100));
            return (
              <Card key={l.id} className="glass-card space-y-2 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase text-muted-foreground">{l.scope}</p><h3 className="text-sm font-semibold">{l.name}</h3></div><StatusBadge label={l.status} tone={l.status === 'Near Limit' ? 'warning' : 'success'} /></div>
                <div className="flex justify-between text-xs tabular-nums"><span className="font-semibold">{formatMoney(l.usedToday, l.currency)} used</span><span className="text-muted-foreground">Cap {formatMoney(l.limitAmount, l.currency)} ({pct}%)</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', pct > 70 ? 'bg-amber-500' : 'bg-primary')} style={{ width: `${pct}%` }} /></div>
                <p className="text-[11px] text-muted-foreground">Threshold policy: {l.approvalThreshold}</p>
              </Card>
            );
          })}
        </div>
      )}

      {mode === 'audit' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Audit ID</TableHead><TableHead>Event</TableHead><TableHead>Actor / Resource</TableHead><TableHead>Transition</TableHead><TableHead>Correlation ID</TableHead><TableHead className="text-right">Timestamp</TableHead></TableRow></TableHeader>
            <TableBody>
              {AUDIT_LOG.map(a => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-[11px] font-semibold">{a.id}</TableCell>
                  <TableCell className="text-xs font-semibold text-primary">{a.event}</TableCell>
                  <TableCell className="text-xs">{a.actor} · <span className="font-mono">{a.resource}</span></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{a.previousState} → <strong className="text-foreground">{a.newState}</strong></TableCell>
                  <TableCell className="font-mono text-[10.5px] text-muted-foreground">{a.correlationId}</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">{a.timestamp}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 8. WORKSPACE ADMIN, ONBOARDING, ACCESS, ANALYTICS, OPS, REPORTS, APIS ── */
export function WalletOpsAdminView({
  mode,
  currentUser,
  exceptions,
  onResolveException,
  onSwitchMode,
}: {
  mode: 'institution' | 'onboarding' | 'access' | 'notifications' | 'analytics' | 'operations' | 'reports' | 'settings' | 'integrations';
  currentUser: InstitutionalUser;
  exceptions: WalletExceptionItem[];
  onResolveException: (id: string) => void;
  onSwitchMode: (path: string) => void;
}) {
  return (
    <div className="space-y-5">
      <WalletSubPageHeader
        eyebrow="Administration & Intelligence"
        title="Profile, Onboarding, Analytics, Exceptions & Integrations"
        description="Institutional operating profile, account onboarding workflows, failed payment trace verification, analytics, and provider health."
        actions={
          <div className="flex flex-wrap rounded-full border border-border/60 bg-white/75 p-1 text-xs">
            {[
              { id: 'analytics', label: 'Analytics', path: '/wallet/analytics' },
              { id: 'operations', label: 'Exceptions', path: '/wallet/operations' },
              { id: 'onboarding', label: 'Onboarding', path: '/wallet/onboarding' },
              { id: 'institution', label: 'Profile', path: '/wallet/institution' },
              { id: 'access', label: 'Access', path: '/wallet/access' },
              { id: 'reports', label: 'Reports', path: '/wallet/reports' },
              { id: 'integrations', label: 'APIs', path: '/wallet/integrations' },
            ].map(t => (
              <button key={t.id} type="button" onClick={() => onSwitchMode(t.path)} className={cn('rounded-full px-3 py-1 font-semibold', mode === t.id || (t.id === 'integrations' && ['settings', 'notifications'].includes(mode)) ? 'bg-primary text-white' : 'text-muted-foreground')}>
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {mode === 'analytics' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="text-base font-semibold">Fiat Cash vs. Digital Asset Valuation ($M)</h3>
            <div className="mt-4 h-64">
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
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="text-base font-semibold">Auto-Reconciliation Match Rate (%)</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WALLET_ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis domain={[96, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => `${v ?? 0}%`} />
                  <Area type="monotone" dataKey="reconPct" name="Reconciled %" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {mode === 'operations' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            <strong>Duplicate Payment Protection:</strong> Never retry a failed API call before verifying the bank or blockchain debit status below.
          </div>
          {exceptions.map(ex => (
            <Card key={ex.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[11px] font-semibold text-primary">{ex.id} · {ex.refId}</span><StatusBadge label={ex.category} tone="danger" /><StatusBadge label={ex.fundsDebitedStatus} tone={ex.fundsDebitedStatus.startsWith('Confirmed') ? 'success' : 'warning'} /></div>
                <p className="text-xs">{ex.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={ex.status} tone={ex.status === 'Resolved' ? 'success' : 'warning'} />
                {ex.status !== 'Resolved' && <Button size="xs" variant="outline" className="rounded-full" onClick={() => onResolveException(ex.id)}>Resolve</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === 'onboarding' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader><TableRow><TableHead>Application</TableHead><TableHead>Type</TableHead><TableHead>Provider</TableHead><TableHead>Currency / Network</TableHead><TableHead>Stage</TableHead><TableHead>Owner</TableHead></TableRow></TableHeader>
            <TableBody>
              {ONBOARDING_APPS.map(a => (
                <TableRow key={a.id}>
                  <TableCell className="text-xs font-semibold">{a.name}<span className="block font-mono text-[10px] text-primary">{a.id}</span></TableCell>
                  <TableCell className="text-xs">{a.kind}</TableCell>
                  <TableCell className="text-xs">{a.provider}</TableCell>
                  <TableCell className="text-xs">{a.currencyOrNetwork}</TableCell>
                  <TableCell><StatusBadge label={a.stage} tone={a.stage === 'Activated' ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{a.owner}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {mode === 'institution' && (
        <Card className="glass-card grid gap-4 rounded-2xl border border-white/85 p-5 sm:grid-cols-2 lg:grid-cols-3 text-xs dark:border-white/[0.11]">
          {[
            { label: 'Legal Entity', value: currentUser.institution },
            { label: 'Authorized Lead', value: `${currentUser.name} · ${currentUser.title}` },
            { label: 'Base Reporting Currency', value: 'USD (Indicative FX Valuation)' },
            { label: 'KYB Verification', value: 'Verified · Annual Review Active' },
            { label: 'Connected Rails', value: 'Fedwire, SWIFT, SEPA, CHAPS, USDC' },
            { label: 'Custody Providers', value: 'Copper ClearLoop, Fireblocks, Metaco HSM' },
          ].map(i => (
            <div key={i.label} className="rounded-xl border border-border/60 bg-background/65 p-3.5">
              <p className="text-[10.5px] text-muted-foreground">{i.label}</p>
              <p className="mt-1 font-semibold">{i.value}</p>
            </div>
          ))}
        </Card>
      )}

      {mode === 'access' && (
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { role: 'Payment Initiator', scope: 'Draft payments, upload bulk payout batches, view balances' },
            { role: 'Payment Approver / Signatory', scope: 'Authorise wires > $500K, sign MPC/HSM transfers' },
            { role: 'Reconciliation & Compliance', scope: 'Investigate exceptions, clear AML holds, export audit logs' },
          ].map(r => (
            <Card key={r.role} className="glass-card rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
              <p className="inline-flex items-center gap-1.5 font-semibold"><Lock className="size-3.5 text-primary" /> {r.role}</p>
              <p className="mt-1 text-muted-foreground">{r.scope}</p>
            </Card>
          ))}
        </div>
      )}

      {mode === 'reports' && (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'Journal Ledger Export CSV', desc: 'Double-entry debit, credit, and reconciliation records.', run: () => downloadCsv('wallet-journal.csv', ['ID', 'Journal', 'Type', 'Account', 'Amount', 'Currency'], LEDGER_ENTRIES.map(l => [l.id, l.journalId, l.entryType, l.account, l.amount, l.currency])) },
            { title: 'Fee & Charge Breakdown CSV', desc: 'SWIFT, SEPA, FX spread, gas, and custody charges.', run: () => downloadCsv('wallet-fees.csv', ['ID', 'TxRef', 'Provider', 'Category', 'Estimated', 'Actual', 'Currency'], FEE_LEDGER.map(f => [f.id, f.txRef, f.provider, f.category, f.estimated, f.actual, f.currency])) },
            { title: 'Append-Only Audit Trail CSV', desc: 'Time-stamped correlation IDs and state transitions.', run: () => downloadCsv('wallet-audit.csv', ['ID', 'Event', 'Actor', 'Resource', 'Prev', 'New', 'Timestamp'], AUDIT_LOG.map(a => [a.id, a.event, a.actor, a.resource, a.previousState, a.newState, a.timestamp])) },
          ].map(rep => (
            <Card key={rep.title} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <Building2 className="size-5 text-primary" />
              <h3 className="text-sm font-semibold">{rep.title}</h3>
              <p className="text-xs text-muted-foreground">{rep.desc}</p>
              <Button size="sm" variant="outline" className="mt-auto gap-1.5 rounded-full text-xs" onClick={rep.run}><Download className="size-3.5" /> Export CSV</Button>
            </Card>
          ))}
        </div>
      )}

      {['integrations', 'settings', 'notifications'].includes(mode) && (
        <div className="grid gap-4 md:grid-cols-2">
          {WALLET_INTEGRATIONS.map(intg => (
            <Card key={intg.id} className="glass-card flex items-start justify-between gap-3 rounded-2xl border border-white/85 p-4 dark:border-white/[0.11]">
              <div className="space-y-1">
                <p className="text-xs font-semibold">{intg.name}</p>
                <p className="font-mono text-[10.5px] text-muted-foreground">{intg.endpoint}</p>
                <p className="text-[11px] text-muted-foreground">{intg.latencyMs}ms · {intg.uptimePct}% uptime · Webhook: {intg.webhookStatus}</p>
              </div>
              <StatusBadge label={intg.status} tone={intg.status === 'Healthy' ? 'success' : 'warning'} />
            </Card>
          ))}
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <AlertTriangle /><CheckCircle2 /><ShieldAlert /><ShieldCheck />
      </div>
    </div>
  );
}

// Re-export PaymentTx type usage notice
export type { PaymentTx };
