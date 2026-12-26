import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { formatMoneyExact } from './types';
import { StatusBadge } from './ui-kit';
import type {
  OtcCurrency,
  OtcRecourseClaim,
  RecourseType,
} from './otc/otc-data';
import type {
  BulkPayoutBatch,
  DigitalWalletRecord,
  ScheduledPaymentRecord,
} from './wallet/wallet-data';

function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="mb-3 flex items-center gap-2 border-b border-border/60 pb-3">
      {steps.map((label, idx) => {
        const active = idx === current;
        const done = idx < current;
        return (
          <div key={label} className="flex flex-1 items-center gap-1.5 text-[11px]">
            <span
              className={cn(
                'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                done
                  ? 'bg-emerald-500 text-white'
                  : active
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-muted text-muted-foreground',
              )}
            >
              {done ? '✓' : idx + 1}
            </span>
            <span className={cn('truncate font-semibold', active ? 'text-foreground' : 'text-muted-foreground')}>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ── 1. 3-STEP DIGITAL WALLET ONBOARDING WIZARD ───────────────────────────── */
export function WalletOnboardingWizardDialog({
  open,
  onClose,
  onComplete,
}: {
  open: boolean;
  onClose: () => void;
  onComplete: (wallet: DigitalWalletRecord) => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [network, setNetwork] = useState<DigitalWalletRecord['network']>('Ethereum');
  const [custodyModel, setCustodyModel] = useState<DigitalWalletRecord['custodyModel']>('Segregated Custody');
  const [provider, setProvider] = useState('Copper ClearLoop Custody');
  const [address, setAddress] = useState('');
  const [policy, setPolicy] = useState('2-of-3 MPC Policy (Treasury + Risk)');
  const [asset, setAsset] = useState('USDC');
  const [whitelistOnly, setWhitelistOnly] = useState(true);

  const resetAndClose = () => {
    setStep(0);
    setName('');
    setAddress('');
    onClose();
  };

  const handleFinish = () => {
    onComplete({
      id: `DW-${network.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
      name: name.trim() || `${network} Institutional Vault`,
      network,
      address: address.trim() || 'Pending Verification',
      custodyModel,
      provider,
      purpose: 'Settlement',
      signingPolicy: policy,
      whitelistOnly,
      source: 'Internal Ledger',
      stablecoinAsset: asset,
      availableBalance: 0,
      lockedBalance: 0,
      restrictedBalance: 0,
      tokenCount: 0,
      lastReconciled: 'Pending initial check',
      status: 'Verification Pending',
    });
    toast.success('Digital wallet submitted for verification & compliance review.', {
      description: 'Transfers remain disabled until ownership and signing policy are approved.',
    });
    resetAndClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && resetAndClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4 text-primary" /> Onboard Institutional Digital Wallet
          </DialogTitle>
          <DialogDescription className="text-xs">
            Register a public custody or MPC wallet address. Never enter private keys or seed phrases.
          </DialogDescription>
        </DialogHeader>

        <StepIndicator steps={['Network & Custody', 'Address & Policy', 'Review & Submit']} current={step} />

        {step === 0 && (
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1">
              <Label>Wallet Label</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. EU Treasury Settlement Vault" className="h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Blockchain Network</Label>
                <Select value={network} onValueChange={v => setNetwork(v as DigitalWalletRecord['network'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ethereum">Ethereum (Mainnet)</SelectItem>
                    <SelectItem value="Stellar">Stellar (Mainnet)</SelectItem>
                    <SelectItem value="XRP Ledger">XRP Ledger (Mainnet)</SelectItem>
                    <SelectItem value="Arc">Arc (Pilot)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Custody Model</Label>
                <Select value={custodyModel} onValueChange={v => setCustodyModel(v as DigitalWalletRecord['custodyModel'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Segregated Custody">Segregated Custody</SelectItem>
                    <SelectItem value="MPC Institutional">MPC Institutional</SelectItem>
                    <SelectItem value="HSM-Backed">HSM-Backed</SelectItem>
                    <SelectItem value="Multisig Self-Custody">Multisig Self-Custody</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Custodian / Key Provider</Label>
              <Input value={provider} onChange={e => setProvider(e.target.value)} className="h-9 text-xs" />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1">
              <Label>Public Wallet Address</Label>
              <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="0x… / G… / r…" className="h-9 font-mono text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Signing Policy</Label>
                <Select value={policy} onValueChange={setPolicy}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2-of-3 MPC Policy (Treasury + Risk)">2-of-3 MPC Policy</SelectItem>
                    <SelectItem value="3-of-4 Multisig (HSM Hardware)">3-of-4 HSM Multisig</SelectItem>
                    <SelectItem value="2-of-2 Dual Signatory">2-of-2 Dual Signatory</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Primary Settlement Asset</Label>
                <Select value={asset} onValueChange={setAsset}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USDC">USDC</SelectItem>
                    <SelectItem value="RLUSD">RLUSD</SelectItem>
                    <SelectItem value="tDRR">tDRR Holdings</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border/60 bg-background/65 p-3">
              <input type="checkbox" checked={whitelistOnly} onChange={e => setWhitelistOnly(e.target.checked)} className="accent-primary" />
              <span>Enforce strict whitelist-only outbound transfers</span>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1.5 rounded-xl border border-border/60 bg-background/65 p-4">
              <div className="flex justify-between"><span className="text-muted-foreground">Wallet Name</span><strong className="text-foreground">{name || `${network} Institutional Vault`}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Network / Model</span><strong>{network} · {custodyModel}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Provider</span><strong>{provider}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Address</span><span className="font-mono">{address || 'Pending Verification'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Signing Policy</span><strong>{policy}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status on Submit</span><StatusBadge label="Verification Pending" tone="warning" /></div>
            </div>
            <p className="flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/8 p-3 text-[11px]">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              Wallet activation is separate from legal asset ownership. No signing capability turns on until compliance approval completes.
            </p>
          </div>
        )}

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button size="sm" variant="outline" onClick={() => (step === 0 ? resetAndClose() : setStep(s => s - 1))}>
            {step === 0 ? 'Cancel' : <><ArrowLeft className="mr-1 size-3.5" /> Back</>}
          </Button>
          {step < 2 ? (
            <Button size="sm" onClick={() => {
              if (step === 0 && !name.trim()) { toast.error('Enter a wallet label to continue.'); return; }
              if (step === 1 && address.trim().length < 6) { toast.error('Enter a valid public wallet address.'); return; }
              setStep(s => s + 1);
            }}>
              Next <ArrowRight className="ml-1 size-3.5" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleFinish}>Submit for Verification</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── 2. 3-STEP BULK PAYOUT VALIDATION WIZARD ──────────────────────────────── */
export function BulkPayoutWizardDialog({
  open,
  onClose,
  onSubmitBatch,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitBatch: (batch: BulkPayoutBatch) => void;
}) {
  const [step, setStep] = useState(0);
  const [batchName, setBatchName] = useState('Q4 Investor Distribution Run');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('EUR');
  const [rail, setRail] = useState('SEPA Batch (pain.001)');
  const [csvText, setCsvText] = useState(
    'Rheinwerk Components,DE276120001122,125000\nNordic Liquidity Fund,LU423019882211,210000\nInvalid Row,BAD,0',
  );

  const parsed = useMemo(() => {
    const lines = csvText.split('\n').map(l => l.trim()).filter(Boolean);
    return lines.map((line, i) => {
      const [beneficiary = '', iban = '', amtRaw = '0'] = line.split(',').map(s => s.trim());
      const amount = Number(amtRaw) || 0;
      const valid = beneficiary.length >= 2 && iban.length >= 8 && amount > 0;
      return { idx: i + 1, beneficiary, iban, amount, valid, reason: !valid ? (amount <= 0 ? 'Amount must be > 0' : 'Invalid IBAN/Account') : '' };
    });
  }, [csvText]);

  const validRows = parsed.filter(r => r.valid);
  const invalidRows = parsed.filter(r => !r.valid);
  const totalAmount = validRows.reduce((s, r) => s + r.amount, 0);

  const resetAndClose = () => {
    setStep(0);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && resetAndClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Upload className="size-4 text-primary" /> Bulk Payout Upload &amp; Validation Wizard
          </DialogTitle>
          <DialogDescription className="text-xs">
            Validate each line item individually so exceptions never corrupt valid payments in the batch.
          </DialogDescription>
        </DialogHeader>

        <StepIndicator steps={['Upload CSV', 'Validate Rows', 'Submit Batch']} current={step} />

        {step === 0 && (
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Batch Name</Label><Input value={batchName} onChange={e => setBatchName(e.target.value)} className="h-9 text-xs" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Currency</Label>
                <Select value={currency} onValueChange={v => setCurrency(v as 'USD' | 'EUR' | 'GBP')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Payment Rail</Label><Input value={rail} onChange={e => setRail(e.target.value)} className="h-9 text-xs" /></div>
            </div>
            <div className="space-y-1">
              <Label>CSV Lines (<code>Beneficiary,IBAN/Account,Amount</code>)</Label>
              <Textarea rows={4} value={csvText} onChange={e => setCsvText(e.target.value)} className="font-mono text-[11px]" />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3 py-1 text-xs">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-border/60 bg-background/65 p-2.5"><p className="text-[10px] text-muted-foreground">Total Rows</p><p className="text-base font-semibold tabular-nums">{parsed.length}</p></div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-2.5"><p className="text-[10px] text-emerald-700">Valid</p><p className="text-base font-semibold tabular-nums text-emerald-700">{validRows.length}</p></div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/8 p-2.5"><p className="text-[10px] text-rose-600">Exceptions</p><p className="text-base font-semibold tabular-nums text-rose-600">{invalidRows.length}</p></div>
            </div>
            <div className="max-h-44 space-y-1.5 overflow-y-auto">
              {parsed.map(r => (
                <div key={r.idx} className={cn('flex items-center justify-between rounded-xl border px-3 py-2 text-[11px]', r.valid ? 'border-emerald-500/25 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5')}>
                  <div>
                    <strong>#{r.idx} {r.beneficiary || 'Unnamed'}</strong> <span className="font-mono text-muted-foreground">({r.iban})</span>
                    {!r.valid && <p className="text-rose-600">{r.reason} — excluded from submission</p>}
                  </div>
                  <span className="font-semibold tabular-nums">{formatMoneyExact(r.amount, currency)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1.5 rounded-xl border border-border/60 bg-background/65 p-4">
              <div className="flex justify-between"><span className="text-muted-foreground">Batch</span><strong>{batchName}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Valid Instructions</span><strong>{validRows.length} / {parsed.length}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Valid Total</span><strong className="text-primary tabular-nums">{formatMoneyExact(totalAmount, currency)}</strong></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Initial Status</span><StatusBadge label={invalidRows.length > 0 ? 'Validation Exceptions' : 'Awaiting Approval'} tone={invalidRows.length > 0 ? 'warning' : 'info'} /></div>
            </div>
          </div>
        )}

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button size="sm" variant="outline" onClick={() => (step === 0 ? resetAndClose() : setStep(s => s - 1))}>
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>
          {step < 2 ? (
            <Button size="sm" onClick={() => setStep(s => s + 1)}>
              {step === 0 ? 'Validate Lines' : 'Continue'}
            </Button>
          ) : (
            <Button size="sm" disabled={validRows.length === 0} onClick={() => {
              onSubmitBatch({
                id: `BLK-${510 + Math.floor(Math.random() * 80)}`,
                name: batchName.trim() || 'Institutional Payout Batch',
                rail,
                currency,
                totalItems: parsed.length,
                validItems: validRows.length,
                succeededItems: 0,
                failedItems: invalidRows.length,
                totalAmount,
                uploadedAt: 'Just now',
                status: invalidRows.length > 0 ? 'Validation Exceptions' : 'Awaiting Approval',
              });
              toast.success('Bulk payout batch queued.', {
                description: `${validRows.length} valid line items prepared; ${invalidRows.length} exceptions isolated.`,
              });
              resetAndClose();
            }}>
              Submit Batch
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── 3. OTC RECOURSE / DILUTION CLAIM ELIGIBILITY WIZARD ──────────────────── */
export function RecourseClaimWizardDialog({
  open,
  onClose,
  onFileClaim,
}: {
  open: boolean;
  onClose: () => void;
  onFileClaim: (claim: OtcRecourseClaim) => void;
}) {
  const [drrId, setDrrId] = useState('DRR-88261');
  const [seller, setSeller] = useState('SolAgri Cooperativa S.A.');
  const [originalRecourse, setOriginalRecourse] = useState<RecourseType>('Non-Recourse');
  const [triggerCategory, setTriggerCategory] = useState<OtcRecourseClaim['triggerCategory']>('Commercial Dilution / Credit Note');
  const [currency, setCurrency] = useState<OtcCurrency>('EUR');
  const [amount, setAmount] = useState('16800');
  const [rationale, setRationale] = useState('');

  const eligible =
    originalRecourse === 'Recourse' ||
    triggerCategory !== 'Obligor Non-Payment (Credit)';

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <ShieldAlert className="size-4 text-primary" /> File Recourse / Dilution Claim
          </DialogTitle>
          <DialogDescription className="text-xs">
            Checks contractual eligibility before submitting — non-recourse credit default is never auto-charged to the seller.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>DRR Reference</Label><Input value={drrId} onChange={e => setDrrId(e.target.value)} className="h-9 font-mono text-xs" /></div>
            <div className="space-y-1"><Label>Seller</Label><Input value={seller} onChange={e => setSeller(e.target.value)} className="h-9 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Original Facility Recourse</Label>
              <Select value={originalRecourse} onValueChange={v => setOriginalRecourse(v as RecourseType)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Non-Recourse">Non-Recourse</SelectItem>
                  <SelectItem value="Limited Recourse">Limited Recourse</SelectItem>
                  <SelectItem value="Recourse">Recourse</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Trigger Category</Label>
              <Select value={triggerCategory} onValueChange={v => setTriggerCategory(v as OtcRecourseClaim['triggerCategory'])}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Commercial Dilution / Credit Note">Commercial Dilution / Credit Note</SelectItem>
                  <SelectItem value="Invoice Fraud / Invalidity">Invoice Fraud / Invalidity</SelectItem>
                  <SelectItem value="Unresolved Dispute">Unresolved Dispute</SelectItem>
                  <SelectItem value="Obligor Non-Payment (Credit)">Obligor Non-Payment (Credit)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={v => setCurrency(v as OtcCurrency)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Claimed Amount</Label><Input value={amount} onChange={e => setAmount(e.target.value)} className="h-9 font-mono text-xs" /></div>
          </div>
          <div className="space-y-1"><Label>Supporting Rationale</Label><Textarea rows={2} value={rationale} onChange={e => setRationale(e.target.value)} placeholder="Reference credit note, dispute log, or deed clause…" className="text-xs" /></div>

          <div className={cn('flex items-start gap-2 rounded-xl border p-3 text-[11px]', eligible ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-900 dark:text-emerald-200' : 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200')}>
            {eligible ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />}
            <span>
              {eligible
                ? 'Eligible contractual trigger detected — claim may be routed to legal & seller desk for review.'
                : 'Not eligible under true-sale non-recourse terms: pure obligor credit non-payment is absorbed by the buyer/insurer.'}
            </span>
          </div>
        </div>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={() => {
            onFileClaim({
              id: `REC-${110 + Math.floor(Math.random() * 80)}`,
              drrId: drrId.trim() || 'DRR-88261',
              seller: seller.trim() || 'Originator',
              originalRecourse,
              triggerCategory,
              currency,
              claimedAmount: Math.max(0, Number(amount.replace(/[^0-9.]/g, '')) || 0),
              eligibleForRecourse: eligible,
              rationale: rationale.trim() || (eligible ? 'Submitted with contractual evidence reference.' : 'Logged for audit — pure credit risk absorbed.'),
              filedAt: 'Just now',
              status: eligible ? 'Under Review' : 'Denied — Credit Risk Absorbed',
            });
            toast.success(eligible ? 'Recourse claim filed for review.' : 'Logged as non-eligible credit event.');
            onClose();
          }}>
            {eligible ? 'Submit Recourse Claim' : 'Log Audit Record'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── 4. SCHEDULED PAYMENT FORM DIALOG ─────────────────────────────────────── */
export function ScheduledPaymentDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (s: ScheduledPaymentRecord) => void;
}) {
  const [name, setName] = useState('');
  const [beneficiary, setBeneficiary] = useState('Copper ClearLoop Custody');
  const [amount, setAmount] = useState('12500');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');
  const [frequency, setFrequency] = useState<'Weekly' | 'Monthly' | 'Quarterly'>('Monthly');

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Create Scheduled Payment</DialogTitle>
          <DialogDescription className="text-xs">Balance, beneficiary, and compliance screening re-run before every execution.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1 text-xs">
          <div className="space-y-1"><Label>Schedule Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Monthly Servicing Fee" className="h-9 text-xs" /></div>
          <div className="space-y-1"><Label>Beneficiary</Label><Input value={beneficiary} onChange={e => setBeneficiary(e.target.value)} className="h-9 text-xs" /></div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1"><Label>Amount</Label><Input value={amount} onChange={e => setAmount(e.target.value)} className="h-9 font-mono text-xs" /></div>
            <div className="space-y-1">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={v => setCurrency(v as 'USD' | 'EUR' | 'GBP')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="EUR">EUR</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Frequency</Label>
              <Select value={frequency} onValueChange={v => setFrequency(v as 'Weekly' | 'Monthly' | 'Quarterly')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Weekly">Weekly</SelectItem><SelectItem value="Monthly">Monthly</SelectItem><SelectItem value="Quarterly">Quarterly</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={() => {
            if (!name.trim()) { toast.error('Enter a schedule name.'); return; }
            onCreate({
              id: `SCH-${10 + Math.floor(Math.random() * 80)}`,
              name: name.trim(),
              category: 'Recurring Instruction',
              sourceAccount: currency === 'EUR' ? 'BA-EUR-01' : currency === 'GBP' ? 'BA-GBP-01' : 'BA-USD-01',
              beneficiary: beneficiary.trim() || 'Verified Beneficiary',
              currency,
              amount: Math.max(0, Number(amount.replace(/[^0-9.]/g, '')) || 0),
              frequency,
              nextRun: '01 Feb 2027',
              lastResult: 'None',
              status: 'Active',
            });
            toast.success('Recurring payment schedule activated.');
            setName('');
            onClose();
          }}>Save Schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
