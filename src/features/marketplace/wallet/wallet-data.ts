export type WalletCurrency = 'USD' | 'EUR' | 'GBP' | 'USDC';

export const WALLET_FX_RATES: Record<string, number> = {
  'USD-EUR': 0.9174,
  'EUR-USD': 1.09,
  'USD-GBP': 0.7874,
  'GBP-USD': 1.27,
  'USD-USDC': 1.0,
  'USDC-USD': 1.0,
  'EUR-USDC': 1.09,
  'USDC-EUR': 0.9174,
  'GBP-EUR': 1.165,
  'EUR-GBP': 0.858,
  'GBP-USDC': 1.27,
  'USDC-GBP': 0.7874,
};

/** Converts an amount to an indicative USD valuation for reporting only. Never treat as fiat cash. */
export function toUsdValuation(amount: number, currency: WalletCurrency): number {
  if (currency === 'USD' || currency === 'USDC') return amount;
  return amount * (WALLET_FX_RATES[`${currency}-USD`] ?? 1);
}

export type BalanceSource = 'Bank-Confirmed' | 'Custody-Reported' | 'On-Chain Verified' | 'Internal Ledger';

export interface BankAccountRecord {
  id: string;
  name: string;
  bankName: string;
  ibanOrNumber: string;
  swiftBic: string;
  currency: 'USD' | 'EUR' | 'GBP';
  country: string;
  category: 'Operating' | 'Treasury' | 'Collection' | 'Disbursement' | 'Settlement' | 'Escrow' | 'Reserve' | 'SPV / Trustee';
  ownershipType: 'Direct Institutional' | 'Segregated Client' | 'Trustee-Controlled' | 'SPV Ring-Fenced';
  source: BalanceSource;
  bookBalance: number;
  availableBalance: number;
  reservedBalance: number;
  restrictedBalance: number;
  pendingInbound: number;
  pendingOutbound: number;
  lastReconciled: string;
  status: 'Active' | 'Verification Pending' | 'Restricted' | 'Suspended';
  linkedRail: string;
}

export interface VirtualAccountRecord {
  id: string;
  vIban: string;
  parentAccountId: string;
  parentBank: string;
  currency: 'USD' | 'EUR' | 'GBP';
  purpose: 'Debtor Collection' | 'Receivable-Specific' | 'Portfolio Collection' | 'Investor Distribution' | 'Escrow Collection';
  linkedRef: string;
  debtorOrCounterparty: string;
  autoMatchRatePct: number;
  mtdReceipts: number;
  status: 'Active' | 'Provisioning' | 'Paused';
}

export interface DigitalWalletRecord {
  id: string;
  name: string;
  network: 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc';
  address: string;
  custodyModel: 'Segregated Custody' | 'Omnibus Custody' | 'MPC Institutional' | 'Multisig Self-Custody' | 'HSM-Backed';
  provider: string;
  purpose: 'Treasury' | 'Settlement' | 'Token Holdings' | 'Escrow' | 'Collection';
  signingPolicy: string;
  whitelistOnly: boolean;
  source: BalanceSource;
  stablecoinAsset: string;
  availableBalance: number;
  lockedBalance: number;
  restrictedBalance: number;
  tokenCount: number;
  lastReconciled: string;
  status: 'Active' | 'Verification Pending' | 'Frozen' | 'Cooling-Off';
}

export interface CustodyProviderRecord {
  id: string;
  name: string;
  model: 'Qualified Segregated' | 'Multi-Party MPC' | 'SPV Trustee Custody' | 'Institutional HSM';
  jurisdiction: string;
  license: string;
  networks: string[];
  insuranceDisclosure: string;
  apiLatencyMs: number;
  uptimePct: number;
  lastReconDelta: string;
  status: 'Healthy' | 'Degraded' | 'Review Due';
}

export interface BlockchainNetworkRecord {
  id: string;
  name: 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc';
  chainId: string;
  environment: 'Mainnet' | 'Pilot / Controlled';
  nativeAsset: string;
  tokenStandards: string[];
  finalityModel: string;
  confirmationPolicy: string;
  rpcProvider: string;
  productionReady: boolean;
  status: 'Active' | 'Pilot' | 'Maintenance';
}

export interface PaymentInstructionRecord {
  id: string;
  idempotencyKey: string;
  category:
    | 'Receivable Acquisition'
    | 'Factoring Disbursement'
    | 'Investor Distribution'
    | 'Recovery Partner Payment'
    | 'Fee Payment'
    | 'Internal Treasury'
    | 'Reserve Release'
    | 'International SWIFT'
    | 'Escrow Funding';
  sourceAccount: string;
  beneficiary: string;
  beneficiaryCountry: string;
  rail: 'SEPA Instant' | 'SWIFT MT103' | 'Fedwire' | 'CHAPS' | 'Internal Ledger' | 'Escrow DvP';
  currency: 'USD' | 'EUR' | 'GBP';
  amount: number;
  estimatedFee: number;
  fxRate?: string;
  valueDate: string;
  drrRef?: string;
  initiator: string;
  screeningStatus: 'Cleared' | 'Review Hold' | 'Pending';
  status:
    | 'Draft'
    | 'Awaiting Approval'
    | 'Approved'
    | 'Submitted'
    | 'Processing'
    | 'Completed'
    | 'Failed'
    | 'Returned'
    | 'Reconciled';
  bankReference?: string;
  failureReason?: string;
  fundsDebited?: boolean;
}

export interface BeneficiaryRecord {
  id: string;
  name: string;
  category: 'Originator' | 'Seller' | 'Investor' | 'Recovery Partner' | 'Trustee / SPV' | 'Custodian' | 'Service Provider';
  country: string;
  currency: 'USD' | 'EUR' | 'GBP';
  bankName: string;
  accountMasked: string;
  swiftBic: string;
  sanctionsStatus: 'Cleared' | 'Screening Pending' | 'Escalated';
  recentChangeFlag: boolean;
  verificationStatus: 'Verified' | 'Re-Verification Required' | 'Pending Evidence';
  dailyLimitUsd: number;
}

export interface DigitalAssetTransferRecord {
  id: string;
  sourceWallet: string;
  destinationWallet: string;
  network: 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc';
  asset: string;
  tokenContract: string;
  quantity: number;
  networkFee: string;
  txHash?: string;
  confirmations: string;
  finalityStatus: 'Not Broadcast' | 'Pending Inclusion' | 'Confirmed' | 'Finalised';
  approvalProgress: string;
  legalNote: string;
  status: 'Awaiting Approval' | 'Awaiting Signature' | 'Broadcast' | 'Finalised' | 'Failed';
}

export interface ApprovalQueueItem {
  id: string;
  kind: 'Bank Payment' | 'International SWIFT' | 'Digital Asset Transfer' | 'Escrow Release' | 'Beneficiary Change' | 'Bulk Payout Batch' | 'Limit Exception';
  refId: string;
  summary: string;
  initiator: string;
  counterparty: string;
  currency: WalletCurrency;
  amount: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  screening: 'Cleared' | 'Conditional' | 'Alert Open';
  policy: string;
  approvalsDone: number;
  approvalsRequired: number;
  expiresAt: string;
  status: 'Pending Decision' | 'Approved' | 'Returned' | 'Rejected' | 'On Hold';
}

export interface ScheduledPaymentRecord {
  id: string;
  name: string;
  category: string;
  sourceAccount: string;
  beneficiary: string;
  currency: 'USD' | 'EUR' | 'GBP';
  amount: number;
  frequency: 'Weekly' | 'Monthly' | 'Quarterly';
  nextRun: string;
  lastResult: 'Succeeded' | 'Skipped — Approval' | 'None';
  status: 'Active' | 'Paused';
}

export interface BulkPayoutBatch {
  id: string;
  name: string;
  rail: string;
  currency: 'USD' | 'EUR' | 'GBP';
  totalItems: number;
  validItems: number;
  succeededItems: number;
  failedItems: number;
  totalAmount: number;
  uploadedAt: string;
  status: 'Validation Exceptions' | 'Awaiting Approval' | 'Partially Executed' | 'Completed';
}

export interface FundingDepositRecord {
  id: string;
  source: string;
  destination: string;
  assetType: 'Fiat Wire' | 'Stablecoin On-Chain';
  currency: WalletCurrency;
  amount: number;
  reference: string;
  verification: 'Bank-Confirmed' | 'On-Chain Finalised' | 'Pending Source';
  allocationTarget: string;
  status: 'Expected' | 'Pending Verification' | 'Confirmed' | 'Allocated' | 'Unallocated';
}

export interface IncomingCollectionRecord {
  id: string;
  vIban: string;
  remitter: string;
  drrCandidate?: string;
  currency: 'USD' | 'EUR' | 'GBP';
  expectedAmount: number;
  receivedAmount: number;
  matchConfidence: number;
  varianceNote: string;
  valueDate: string;
  status: 'Auto-Matched' | 'Unallocated' | 'Partial Payment' | 'Overpayment' | 'Allocated';
}

export interface SettlementRecord {
  id: string;
  drrRef: string;
  type: 'Factoring Disbursement' | 'OTC Token Trade' | 'Primary Financing' | 'Secondary Transfer' | 'Investor Distribution';
  payer: string;
  payee: string;
  model: 'Bank-to-Bank' | 'Escrow-Mediated' | 'Cash vs. Token (Non-Atomic)' | 'Prefunded Custody';
  currency: WalletCurrency;
  amount: number;
  cashLeg: 'Pending' | 'Initiated' | 'Confirmed';
  tokenLeg: 'N/A' | 'Pending' | 'Broadcast' | 'Finalised';
  legalTransferStatus: 'N/A' | 'Pending Deed' | 'Equitable' | 'Perfected';
  status: 'Initiated' | 'Partially Settled' | 'Settled' | 'Exception';
}

export interface EscrowReserveRecord {
  id: string;
  name: string;
  legalHolder: string;
  category: 'Transaction Escrow' | 'Factoring Holdback' | 'Dilution Reserve' | 'Settlement Reserve' | 'Trustee Safeguarded';
  drrRef: string;
  currency: 'USD' | 'EUR' | 'GBP';
  balance: number;
  releasableAmount: number;
  releaseConditions: string;
  nextReviewDate: string;
  status: 'Locked' | 'Release Eligible' | 'Released';
}

export interface ReconciliationItem {
  id: string;
  source: 'Bank Statement' | 'Custody Report' | 'On-Chain Indexer';
  refId: string;
  account: string;
  currency: WalletCurrency;
  internalAmount: number;
  externalAmount: number;
  delta: number;
  matchMethod: 'Exact Ref' | 'vIBAN' | 'Fuzzy Window' | 'Unmatched';
  detectedAt: string;
  status: 'Matched' | 'Under Investigation' | 'Adjustment Pending' | 'Reconciled';
}

export interface FxQuoteRecord {
  id: string;
  pair: string;
  from: WalletCurrency;
  to: WalletCurrency;
  provider: string;
  quoteType: 'Indicative' | 'Firm';
  rate: number;
  spreadBps: number;
  feeUsd: number;
  expiresIn: string;
}

export interface LedgerEntryRecord {
  id: string;
  journalId: string;
  entryType: 'Debit' | 'Credit' | 'Reversal';
  account: string;
  ledgerType: 'Internal Ledger' | 'Bank Sub-Ledger' | 'Escrow Ledger' | 'Custody Ledger';
  currency: WalletCurrency;
  amount: number;
  relatedRef: string;
  bookingDate: string;
  reconciled: boolean;
}

export interface FeeRecord {
  id: string;
  txRef: string;
  provider: string;
  category: 'SWIFT Fee' | 'FX Spread' | 'Network Gas' | 'Custody Admin' | 'Escrow Fee' | 'SEPA Fee';
  currency: WalletCurrency;
  estimated: number;
  actual: number;
  payer: 'Institution' | 'Counterparty' | 'Shared';
  status: 'Posted' | 'Pending Invoice' | 'Disputed';
}

export interface TokenHoldingRecord {
  id: string;
  symbol: string;
  name: string;
  drrRef: string;
  network: 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc';
  contract: string;
  walletId: string;
  quantity: number;
  availableQty: number;
  lockedQty: number;
  valuationUsd: number;
  custodyRecordStatus: 'Matched' | 'Pending Report';
  beneficialInterestClass: string;
  legalRightsStatus: 'SPV Deed Registered' | 'Pending Assignment' | 'Economic Participation Only';
  valuationTimestamp: string;
}

export interface OnChainTxRecord {
  hash: string;
  network: 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc';
  event: 'Token Transfer' | 'Stablecoin Settlement' | 'Distribution' | 'Mint' | 'Contract Call';
  wallet: string;
  counterparty: string;
  asset: string;
  quantity: string;
  gasFee: string;
  blockRef: string;
  confirmations: string;
  finality: 'Pending' | 'Confirmed' | 'Finalised' | 'Reverted';
  reconciled: boolean;
}

export interface WhitelistEntry {
  id: string;
  label: string;
  owner: string;
  network: 'Ethereum' | 'Stellar' | 'XRP Ledger' | 'Arc';
  address: string;
  category: 'Internal Treasury' | 'Counterparty' | 'Custodian' | 'SPV / Trustee';
  allowedAssets: string;
  dailyLimitUsd: number;
  verification: 'Signed Message' | 'Custodian Letter' | 'Pending';
  coolingOffEnds: string;
  status: 'Active' | 'Cooling-Off' | 'Suspended';
}

export interface ComplianceAlertRecord {
  id: string;
  txRef: string;
  entity: string;
  riskCategory: 'Sanctions Match Review' | 'Unusual Velocity' | 'Beneficiary Change' | 'High-Risk Wallet Exposure' | 'Missing Purpose Code';
  severity: 'Critical' | 'High' | 'Medium';
  blocksExecution: boolean;
  owner: string;
  detectedAt: string;
  status: 'Held Pending Review' | 'Investigating' | 'Cleared' | 'Escalated';
}

export interface RiskIncidentRecord {
  id: string;
  category: 'Payment Diversion' | 'Repeated Signing Failures' | 'Custodian Outage' | 'Duplicate API Retry';
  severity: 'Critical' | 'High' | 'Medium';
  affectedResource: string;
  containment: string;
  owner: string;
  detectedAt: string;
  status: 'Investigating' | 'Contained' | 'Closed';
}

export interface FinancialLimitRule {
  id: string;
  name: string;
  scope: 'Per Payment' | 'Daily Outgoing' | 'Wallet Transfer' | 'FX Conversion' | 'Bulk Batch';
  currency: WalletCurrency;
  limitAmount: number;
  usedToday: number;
  approvalThreshold: string;
  status: 'Active' | 'Near Limit' | 'Exception Requested';
}

export interface AuditLogEntry {
  id: string;
  event: string;
  actor: string;
  resource: string;
  previousState: string;
  newState: string;
  correlationId: string;
  timestamp: string;
}

export interface OnboardingApplication {
  id: string;
  kind: 'Bank Account' | 'Virtual Account' | 'Custodial Wallet' | 'MPC Self-Custody';
  name: string;
  provider: string;
  currencyOrNetwork: string;
  stage: 'Compliance Review' | 'Partner Confirmation' | 'Maker-Checker Approval' | 'Activated';
  submittedAt: string;
  owner: string;
}

export interface WalletExceptionItem {
  id: string;
  refId: string;
  category: 'Failed Bank Wire' | 'Unconfirmed On-Chain' | 'Duplicate Retry Check' | 'Custody Discrepancy' | 'Unidentified Deposit';
  severity: 'Critical' | 'High' | 'Medium';
  fundsDebitedStatus: 'Confirmed Not Debited' | 'Trace Pending' | 'Debited — Return Expected';
  summary: string;
  owner: string;
  ageHours: number;
  status: 'Open' | 'Investigating' | 'Resolved';
}

export interface WalletIntegrationRecord {
  id: string;
  name: string;
  domain: 'Banking' | 'Payment Rail' | 'Custody' | 'Blockchain RPC' | 'FX / Screening';
  endpoint: string;
  latencyMs: number;
  uptimePct: number;
  webhookStatus: 'Verified' | 'Degraded';
  lastSync: string;
  status: 'Healthy' | 'Degraded';
}

/* ── ILLUSTRATIVE DATASETS ────────────────────────────────────────────────── */

export const BANK_ACCOUNTS: BankAccountRecord[] = [
  {
    id: 'BA-USD-01',
    name: 'US Operating & Settlement Account',
    bankName: 'J.P. Morgan Chase NA',
    ibanOrNumber: 'US•••• 8842',
    swiftBic: 'CHASUS33',
    currency: 'USD',
    country: 'United States',
    category: 'Settlement',
    ownershipType: 'Direct Institutional',
    source: 'Bank-Confirmed',
    bookBalance: 14_250_000,
    availableBalance: 11_800_000,
    reservedBalance: 1_950_000,
    restrictedBalance: 500_000,
    pendingInbound: 1_240_000,
    pendingOutbound: 964_000,
    lastReconciled: '26 Dec · 15:40 UTC',
    status: 'Active',
    linkedRail: 'Fedwire / SWIFT',
  },
  {
    id: 'BA-EUR-01',
    name: 'EU Factoring Treasury & SEPA Hub',
    bankName: 'Deutsche Bank AG',
    ibanOrNumber: 'DE89 •••• 3409',
    swiftBic: 'DEUTDEFF',
    currency: 'EUR',
    country: 'Germany',
    category: 'Treasury',
    ownershipType: 'Direct Institutional',
    source: 'Bank-Confirmed',
    bookBalance: 9_680_000,
    availableBalance: 7_420_000,
    reservedBalance: 2_195_000,
    restrictedBalance: 65_000,
    pendingInbound: 650_000,
    pendingOutbound: 2_195_000,
    lastReconciled: '26 Dec · 15:32 UTC',
    status: 'Active',
    linkedRail: 'SEPA Instant / TARGET2',
  },
  {
    id: 'BA-GBP-01',
    name: 'UK Segregated Client Money Account',
    bankName: 'Barclays Corporate Bank',
    ibanOrNumber: 'GB29 •••• 7710',
    swiftBic: 'BUKBGB22',
    currency: 'GBP',
    country: 'United Kingdom',
    category: 'Escrow',
    ownershipType: 'Segregated Client',
    source: 'Bank-Confirmed',
    bookBalance: 3_940_000,
    availableBalance: 1_120_000,
    reservedBalance: 420_000,
    restrictedBalance: 2_400_000,
    pendingInbound: 310_000,
    pendingOutbound: 0,
    lastReconciled: '26 Dec · 14:55 UTC',
    status: 'Restricted',
    linkedRail: 'CHAPS / Faster Payments',
  },
  {
    id: 'BA-EUR-02',
    name: 'SPV Compartment B Collection Account',
    bankName: 'BNP Paribas Luxembourg',
    ibanOrNumber: 'LU28 •••• 9124',
    swiftBic: 'BNPALULL',
    currency: 'EUR',
    country: 'Luxembourg',
    category: 'Collection',
    ownershipType: 'SPV Ring-Fenced',
    source: 'Bank-Confirmed',
    bookBalance: 2_845_000,
    availableBalance: 1_910_000,
    reservedBalance: 485_000,
    restrictedBalance: 450_000,
    pendingInbound: 420_000,
    pendingOutbound: 0,
    lastReconciled: '26 Dec · 15:10 UTC',
    status: 'Active',
    linkedRail: 'SEPA / SWIFT',
  },
];

export const VIRTUAL_ACCOUNTS: VirtualAccountRecord[] = [
  { id: 'VA-01', vIban: 'DE44 5007 •••• 1001', parentAccountId: 'BA-EUR-01', parentBank: 'Deutsche Bank AG', currency: 'EUR', purpose: 'Debtor Collection', linkedRef: 'DRR-88412', debtorOrCounterparty: 'Bavaria Mobility AG', autoMatchRatePct: 100, mtdReceipts: 1_850_000, status: 'Active' },
  { id: 'VA-02', vIban: 'LU91 0019 •••• 2204', parentAccountId: 'BA-EUR-02', parentBank: 'BNP Paribas Lux', currency: 'EUR', purpose: 'Portfolio Collection', linkedRef: 'PRG-101', debtorOrCounterparty: 'Iberian Agri Pool (8 Buyers)', autoMatchRatePct: 94.2, mtdReceipts: 1_120_000, status: 'Active' },
  { id: 'VA-03', vIban: 'GB60 BARC •••• 5539', parentAccountId: 'BA-GBP-01', parentBank: 'Barclays Corporate', currency: 'GBP', purpose: 'Escrow Collection', linkedRef: 'DRR-88345', debtorOrCounterparty: 'Protected NHS Health Group', autoMatchRatePct: 98.5, mtdReceipts: 620_000, status: 'Active' },
  { id: 'VA-04', vIban: 'US-VIRT-•••• 9912', parentAccountId: 'BA-USD-01', parentBank: 'J.P. Morgan Chase', currency: 'USD', purpose: 'Investor Distribution', linkedRef: 'DIST-Q4', debtorOrCounterparty: 'Horizon Credit LP Syndicate', autoMatchRatePct: 100, mtdReceipts: 2_400_000, status: 'Active' },
];

export const DIGITAL_WALLETS: DigitalWalletRecord[] = [
  {
    id: 'DW-ETH-01',
    name: 'Ethereum Institutional Settlement Vault',
    network: 'Ethereum',
    address: '0x71C9…a48E',
    custodyModel: 'Segregated Custody',
    provider: 'Copper ClearLoop Custody',
    purpose: 'Settlement',
    signingPolicy: '2-of-3 MPC Policy (Treasury + Risk)',
    whitelistOnly: true,
    source: 'Custody-Reported',
    stablecoinAsset: 'USDC',
    availableBalance: 4_850_000,
    lockedBalance: 1_200_000,
    restrictedBalance: 350_000,
    tokenCount: 5,
    lastReconciled: '26 Dec · 15:42 UTC',
    status: 'Active',
  },
  {
    id: 'DW-STL-01',
    name: 'Stellar Cross-Border Treasury Wallet',
    network: 'Stellar',
    address: 'GC4K…7QNP',
    custodyModel: 'MPC Institutional',
    provider: 'Fireblocks Institutional',
    purpose: 'Treasury',
    signingPolicy: '2-of-3 Threshold Signing',
    whitelistOnly: true,
    source: 'On-Chain Verified',
    stablecoinAsset: 'USDC',
    availableBalance: 1_640_000,
    lockedBalance: 0,
    restrictedBalance: 120_000,
    tokenCount: 3,
    lastReconciled: '26 Dec · 15:39 UTC',
    status: 'Active',
  },
  {
    id: 'DW-XRP-01',
    name: 'XRPL Tokenised DRR Holdings Vault',
    network: 'XRP Ledger',
    address: 'rH9p…3VmK',
    custodyModel: 'HSM-Backed',
    provider: 'Metaco Harmonize HSM',
    purpose: 'Token Holdings',
    signingPolicy: '3-of-4 Multisig (HSM Hardware)',
    whitelistOnly: true,
    source: 'On-Chain Verified',
    stablecoinAsset: 'RLUSD',
    availableBalance: 980_000,
    lockedBalance: 640_000,
    restrictedBalance: 0,
    tokenCount: 4,
    lastReconciled: '26 Dec · 15:30 UTC',
    status: 'Active',
  },
  {
    id: 'DW-ARC-01',
    name: 'Arc Pilot Settlement Address',
    network: 'Arc',
    address: 'arc1q…8f2x',
    custodyModel: 'Multisig Self-Custody',
    provider: 'Internal HSM Pilot',
    purpose: 'Escrow',
    signingPolicy: '2-of-2 Pilot Policy',
    whitelistOnly: true,
    source: 'Internal Ledger',
    stablecoinAsset: 'USDC',
    availableBalance: 250_000,
    lockedBalance: 0,
    restrictedBalance: 250_000,
    tokenCount: 1,
    lastReconciled: '26 Dec · 12:00 UTC',
    status: 'Verification Pending',
  },
];

export const CUSTODY_PROVIDERS: CustodyProviderRecord[] = [
  { id: 'CUS-01', name: 'Copper ClearLoop Custody', model: 'Qualified Segregated', jurisdiction: 'UK / Switzerland', license: 'FINMA / FCA Registered', networks: ['Ethereum'], insuranceDisclosure: '$500M specie/crime wrapper (segregated)', apiLatencyMs: 118, uptimePct: 99.98, lastReconDelta: '$0.00', status: 'Healthy' },
  { id: 'CUS-02', name: 'Fireblocks Institutional', model: 'Multi-Party MPC', jurisdiction: 'United States / EU', license: 'SOC2 Type II · ISO 27001', networks: ['Ethereum', 'Stellar'], insuranceDisclosure: 'MPC policy engine + insurer SLA', apiLatencyMs: 92, uptimePct: 99.99, lastReconDelta: '$0.00', status: 'Healthy' },
  { id: 'CUS-03', name: 'Metaco Harmonize HSM', model: 'Institutional HSM', jurisdiction: 'Switzerland', license: 'Tier-1 Bank HSM Grade', networks: ['XRP Ledger', 'Ethereum'], insuranceDisclosure: 'Client-owned HSM enclave', apiLatencyMs: 164, uptimePct: 99.94, lastReconDelta: '$0.00', status: 'Healthy' },
];

export const BLOCKCHAIN_NETWORKS: BlockchainNetworkRecord[] = [
  { id: 'NET-ETH', name: 'Ethereum', chainId: '1 (Mainnet)', environment: 'Mainnet', nativeAsset: 'ETH', tokenStandards: ['ERC-20', 'ERC-3643'], finalityModel: 'PoS Casper FFG (~12.8 min)', confirmationPolicy: '2 finalised epochs for settlement', rpcProvider: 'Alchemy Enterprise', productionReady: true, status: 'Active' },
  { id: 'NET-STL', name: 'Stellar', chainId: 'Public Global', environment: 'Mainnet', nativeAsset: 'XLM', tokenStandards: ['Stellar Asset', 'Soroban'], finalityModel: 'SCP Instant (~5s deterministic)', confirmationPolicy: '1 closed ledger + trustline check', rpcProvider: 'Horizon Institutional', productionReady: true, status: 'Active' },
  { id: 'NET-XRP', name: 'XRP Ledger', chainId: 'XRPL Mainnet', environment: 'Mainnet', nativeAsset: 'XRP', tokenStandards: ['IOU', 'MPT'], finalityModel: 'RPCA (~3–5s deterministic)', confirmationPolicy: 'Validated ledger index', rpcProvider: 'Ripple Institutional Node', productionReady: true, status: 'Active' },
  { id: 'NET-ARC', name: 'Arc', chainId: 'arc-pilot-1', environment: 'Pilot / Controlled', nativeAsset: 'ARC', tokenStandards: ['ERC-20 Compat'], finalityModel: 'BFT Instant (subject to audit)', confirmationPolicy: 'Manual dual review (pilot only)', rpcProvider: 'BoldFi Managed Node', productionReady: false, status: 'Pilot' },
];

export const INITIAL_PAYMENT_INSTRUCTIONS: PaymentInstructionRecord[] = [
  { id: 'PAY-9401', idempotencyKey: 'idk-88412-disb', category: 'Factoring Disbursement', sourceAccount: 'BA-EUR-01 (Deutsche Bank)', beneficiary: 'Rheinwerk Components GmbH', beneficiaryCountry: 'Germany', rail: 'SEPA Instant', currency: 'EUR', amount: 2_195_000, estimatedFee: 18, valueDate: '29 Dec 2026', drrRef: 'DRR-88412', initiator: 'Marcus Chen', screeningStatus: 'Cleared', status: 'Awaiting Approval' },
  { id: 'PAY-9402', idempotencyKey: 'idk-88390-swft', category: 'International SWIFT', sourceAccount: 'BA-USD-01 (J.P. Morgan)', beneficiary: 'Al Noor Industrial Exports LLC', beneficiaryCountry: 'UAE', rail: 'SWIFT MT103', currency: 'USD', amount: 1_506_800, estimatedFee: 45, fxRate: 'USD/AED 3.6725', valueDate: '30 Dec 2026', drrRef: 'DRR-88390', initiator: 'Priya Nair', screeningStatus: 'Review Hold', status: 'Awaiting Approval' },
  { id: 'PAY-9403', idempotencyKey: 'idk-88298-dvp', category: 'Receivable Acquisition', sourceAccount: 'BA-USD-01 (J.P. Morgan)', beneficiary: 'Nordic Liquidity Fund II', beneficiaryCountry: 'Luxembourg', rail: 'Escrow DvP', currency: 'USD', amount: 964_000, estimatedFee: 25, valueDate: '26 Dec 2026', drrRef: 'DRR-88298', initiator: 'Elena Vance', screeningStatus: 'Cleared', status: 'Completed', bankReference: 'JPM-2612-77410' },
  { id: 'PAY-9404', idempotencyKey: 'idk-87612-rec', category: 'Recovery Partner Payment', sourceAccount: 'BA-EUR-01 (Deutsche Bank)', beneficiary: 'Veritas Legal Recovery SRL', beneficiaryCountry: 'Italy', rail: 'SEPA Instant', currency: 'EUR', amount: 24_600, estimatedFee: 4, valueDate: '24 Dec 2026', drrRef: 'DRR-87612', initiator: 'David Okonkwo', screeningStatus: 'Cleared', status: 'Reconciled', bankReference: 'DB-2412-00192' },
  { id: 'PAY-9405', idempotencyKey: 'idk-88210-ret', category: 'Internal Treasury', sourceAccount: 'BA-USD-01 (J.P. Morgan)', beneficiary: 'Horizon SA Operating', beneficiaryCountry: 'South Africa', rail: 'SWIFT MT103', currency: 'USD', amount: 112_500, estimatedFee: 38, valueDate: '23 Dec 2026', initiator: 'Priya Nair', screeningStatus: 'Cleared', status: 'Failed', failureReason: 'Correspondent IBAN checksum mismatch — funds NOT debited.', fundsDebited: false },
];

export const INITIAL_BENEFICIARIES: BeneficiaryRecord[] = [
  { id: 'BEN-01', name: 'Rheinwerk Components GmbH', category: 'Originator', country: 'Germany', currency: 'EUR', bankName: 'Commerzbank AG', accountMasked: 'DE27 •••• 6120', swiftBic: 'COBADEFF', sanctionsStatus: 'Cleared', recentChangeFlag: false, verificationStatus: 'Verified', dailyLimitUsd: 8_000_000 },
  { id: 'BEN-02', name: 'Al Noor Industrial Exports LLC', category: 'Seller', country: 'UAE', currency: 'USD', bankName: 'First Abu Dhabi Bank', accountMasked: 'AE07 •••• 9981', swiftBic: 'NBADAEAA', sanctionsStatus: 'Screening Pending', recentChangeFlag: true, verificationStatus: 'Re-Verification Required', dailyLimitUsd: 5_000_000 },
  { id: 'BEN-03', name: 'Nordic Liquidity Fund II', category: 'Investor', country: 'Luxembourg', currency: 'USD', bankName: 'BNP Paribas Lux', accountMasked: 'LU42 •••• 3019', swiftBic: 'BNPALULL', sanctionsStatus: 'Cleared', recentChangeFlag: false, verificationStatus: 'Verified', dailyLimitUsd: 10_000_000 },
  { id: 'BEN-04', name: 'Veritas Legal Recovery SRL', category: 'Recovery Partner', country: 'Italy', currency: 'EUR', bankName: 'UniCredit SpA', accountMasked: 'IT60 •••• 4402', swiftBic: 'UNCRITMM', sanctionsStatus: 'Cleared', recentChangeFlag: false, verificationStatus: 'Verified', dailyLimitUsd: 1_000_000 },
];

export const INITIAL_DA_TRANSFERS: DigitalAssetTransferRecord[] = [
  { id: 'DAT-301', sourceWallet: 'DW-ETH-01', destinationWallet: 'Savannah Custody (0x92A…1f4)', network: 'Ethereum', asset: 'tDRR-74109', tokenContract: '0x4b12…88e0', quantity: 1000, networkFee: '0.0042 ETH', txHash: '0x998c…3fa1', confirmations: '2 epochs', finalityStatus: 'Finalised', approvalProgress: '2 / 2 signed', legalNote: 'Economic token transfer only; SPV register updated separately.', status: 'Finalised' },
  { id: 'DAT-302', sourceWallet: 'DW-STL-01', destinationWallet: 'Meridian Treasury (GB7M…2KP)', network: 'Stellar', asset: 'USDC', tokenContract: 'GA5Z…circle', quantity: 450_000, networkFee: '0.0001 XLM', confirmations: '0 / 1 ledger', finalityStatus: 'Not Broadcast', approvalProgress: '1 / 2 signed', legalNote: 'Settlement stablecoin transfer pending second MPC signer.', status: 'Awaiting Signature' },
  { id: 'DAT-303', sourceWallet: 'DW-XRP-01', destinationWallet: 'EuroYield Fund (rQ8k…9mT)', network: 'XRP Ledger', asset: 'tDRR-88298', tokenContract: 'rBFi…tDRR', quantity: 500, networkFee: '0.000012 XRP', txHash: '8F4A…21BC', confirmations: 'Validated', finalityStatus: 'Finalised', approvalProgress: '3 / 3 signed', legalNote: 'Custody balance updated; trustee assignment pending.', status: 'Finalised' },
];

export const INITIAL_APPROVAL_QUEUE: ApprovalQueueItem[] = [
  { id: 'APV-01', kind: 'Bank Payment', refId: 'PAY-9401', summary: 'Non-recourse factoring disbursement for DRR-88412', initiator: 'Marcus Chen', counterparty: 'Rheinwerk Components GmbH', currency: 'EUR', amount: 2_195_000, riskLevel: 'Medium', screening: 'Cleared', policy: 'Dual Signatory (> €500K)', approvalsDone: 1, approvalsRequired: 2, expiresAt: '27 Dec · 16:00 UTC', status: 'Pending Decision' },
  { id: 'APV-02', kind: 'International SWIFT', refId: 'PAY-9402', summary: 'GCC export forfaiting payout (bank detail recently updated)', initiator: 'Priya Nair', counterparty: 'Al Noor Industrial Exports', currency: 'USD', amount: 1_506_800, riskLevel: 'High', screening: 'Alert Open', policy: 'Senior + Compliance Sign-Off', approvalsDone: 0, approvalsRequired: 3, expiresAt: '28 Dec · 12:00 UTC', status: 'Pending Decision' },
  { id: 'APV-03', kind: 'Digital Asset Transfer', refId: 'DAT-302', summary: 'Stellar USDC transfer to Meridian Treasury', initiator: 'Marcus Chen', counterparty: 'Meridian Treasury', currency: 'USDC', amount: 450_000, riskLevel: 'Medium', screening: 'Cleared', policy: '2-of-3 MPC Threshold', approvalsDone: 1, approvalsRequired: 2, expiresAt: '27 Dec · 19:00 UTC', status: 'Pending Decision' },
  { id: 'APV-04', kind: 'Escrow Release', refId: 'ESC-201', summary: 'Partial reserve holdback release for Nordic Marine batch', initiator: 'David Okonkwo', counterparty: 'Kattegat Shipping ApS', currency: 'EUR', amount: 65_000, riskLevel: 'Low', screening: 'Cleared', policy: 'Single Treasury Approval', approvalsDone: 0, approvalsRequired: 1, expiresAt: '29 Dec · 17:00 UTC', status: 'Pending Decision' },
];

export const SCHEDULED_PAYMENTS: ScheduledPaymentRecord[] = [
  { id: 'SCH-01', name: 'Monthly Custody Administration Fee', category: 'Fee Payment', sourceAccount: 'BA-USD-01', beneficiary: 'Copper ClearLoop Custody', currency: 'USD', amount: 12_500, frequency: 'Monthly', nextRun: '01 Jan 2027', lastResult: 'Succeeded', status: 'Active' },
  { id: 'SCH-02', name: 'Iberian Agri Batch #07 Servicing Sweep', category: 'Servicing Fee', sourceAccount: 'BA-EUR-02', beneficiary: 'SolAgri Cooperativa S.A.', currency: 'EUR', amount: 4_250, frequency: 'Monthly', nextRun: '05 Jan 2027', lastResult: 'Succeeded', status: 'Active' },
  { id: 'SCH-03', name: 'LP Quarterly Distribution Tranche', category: 'Investor Distribution', sourceAccount: 'BA-USD-01', beneficiary: 'Horizon Credit LP Syndicate', currency: 'USD', amount: 840_000, frequency: 'Quarterly', nextRun: '31 Mar 2027', lastResult: 'Skipped — Approval', status: 'Paused' },
];

export const BULK_PAYOUT_BATCHES: BulkPayoutBatch[] = [
  { id: 'BLK-501', name: 'December Investor Yield Distribution', rail: 'SEPA / Fedwire Mix', currency: 'USD', totalItems: 42, validItems: 42, succeededItems: 40, failedItems: 2, totalAmount: 1_840_000, uploadedAt: '25 Dec · 14:20', status: 'Partially Executed' },
  { id: 'BLK-502', name: 'Factoring Seller Rebate Payouts #12', rail: 'SEPA Batch (pain.001)', currency: 'EUR', totalItems: 18, validItems: 16, succeededItems: 0, failedItems: 0, totalAmount: 428_500, uploadedAt: '26 Dec · 11:05', status: 'Validation Exceptions' },
];

export const FUNDING_DEPOSITS: FundingDepositRecord[] = [
  { id: 'DEP-101', source: 'Horizon Credit Master Fund Wire', destination: 'BA-USD-01 (J.P. Morgan)', assetType: 'Fiat Wire', currency: 'USD', amount: 2_500_000, reference: 'FED-2612-9012', verification: 'Bank-Confirmed', allocationTarget: 'Factoring Funding Pool', status: 'Allocated' },
  { id: 'DEP-102', source: 'Circle Mint Redemption Settlement', destination: 'DW-ETH-01 (Copper)', assetType: 'Stablecoin On-Chain', currency: 'USDC', amount: 1_200_000, reference: '0x71de…09aa', verification: 'On-Chain Finalised', allocationTarget: 'Primary Settlement Vault', status: 'Confirmed' },
  { id: 'DEP-103', source: 'Unidentified Third-Party Remitter', destination: 'BA-EUR-02 (BNP Paribas)', assetType: 'Fiat Wire', currency: 'EUR', amount: 84_200, reference: 'SEPA-UNK-331', verification: 'Pending Source', allocationTarget: 'Unallocated Queue', status: 'Unallocated' },
];

export const INCOMING_COLLECTIONS: IncomingCollectionRecord[] = [
  { id: 'COL-W01', vIban: 'DE44 5007 •••• 1001', remitter: 'Bavaria Mobility AG', drrCandidate: 'DRR-88412', currency: 'EUR', expectedAmount: 650_000, receivedAmount: 650_000, matchConfidence: 100, varianceNote: 'Exact vIBAN + invoice ref', valueDate: '26 Dec', status: 'Auto-Matched' },
  { id: 'COL-W02', vIban: 'LU91 0019 •••• 2204', remitter: 'Carrefour Iberia S.A.', drrCandidate: 'DRR-88261', currency: 'EUR', expectedAmount: 420_000, receivedAmount: 403_200, matchConfidence: 88, varianceNote: '−€16,800 commercial dilution deduction', valueDate: '25 Dec', status: 'Partial Payment' },
  { id: 'COL-W03', vIban: 'GB60 BARC •••• 5539', remitter: 'Unknown Remitter REF-X9', currency: 'GBP', expectedAmount: 0, receivedAmount: 41_500, matchConfidence: 32, varianceNote: 'No invoice reference supplied', valueDate: '26 Dec', status: 'Unallocated' },
];

export const SETTLEMENT_RECORDS: SettlementRecord[] = [
  { id: 'SET-W01', drrRef: 'DRR-88298', type: 'OTC Token Trade', payer: 'Horizon Credit Fund', payee: 'Nordic Liquidity Fund II', model: 'Cash vs. Token (Non-Atomic)', currency: 'USD', amount: 964_000, cashLeg: 'Confirmed', tokenLeg: 'Finalised', legalTransferStatus: 'Equitable', status: 'Partially Settled' },
  { id: 'SET-W02', drrRef: 'DRR-88412', type: 'Factoring Disbursement', payer: 'Horizon Credit Fund', payee: 'Rheinwerk Components', model: 'Bank-to-Bank', currency: 'EUR', amount: 2_195_000, cashLeg: 'Pending', tokenLeg: 'N/A', legalTransferStatus: 'Pending Deed', status: 'Initiated' },
  { id: 'SET-W03', drrRef: 'DRR-87910', type: 'Primary Financing', payer: 'Horizon Credit Fund', payee: 'Kattegat Shipping ApS', model: 'Escrow-Mediated', currency: 'EUR', amount: 1_531_250, cashLeg: 'Confirmed', tokenLeg: 'N/A', legalTransferStatus: 'Perfected', status: 'Settled' },
];

export const INITIAL_ESCROW_RESERVES: EscrowReserveRecord[] = [
  { id: 'ESC-201', name: 'Nordic Marine Factoring Holdback', legalHolder: 'BNP Paribas Trustee', category: 'Factoring Holdback', drrRef: 'DRR-87910', currency: 'EUR', balance: 175_000, releasableAmount: 65_000, releaseConditions: 'Partial invoice settled + zero dispute confirmation', nextReviewDate: '28 Dec 2026', status: 'Release Eligible' },
  { id: 'ESC-202', name: 'Iberian Agri Dilution Reserve', legalHolder: 'BNP Paribas Trustee', category: 'Dilution Reserve', drrRef: 'DRR-88261', currency: 'EUR', balance: 185_000, releasableAmount: 0, releaseConditions: 'Paused pending €16.8K perishable credit-note reconciliation', nextReviewDate: '04 Jan 2027', status: 'Locked' },
  { id: 'ESC-203', name: 'UK Client Money Safeguarded Pool', legalHolder: 'Barclays Trustee Acct', category: 'Trustee Safeguarded', drrRef: 'DRR-88345', currency: 'GBP', balance: 2_400_000, releasableAmount: 0, releaseConditions: 'Contractually segregated client money — not operating cash', nextReviewDate: '15 Jan 2027', status: 'Locked' },
];

export const INITIAL_RECONCILIATION_ITEMS: ReconciliationItem[] = [
  { id: 'RCN-01', source: 'Bank Statement', refId: 'PAY-9403', account: 'BA-USD-01', currency: 'USD', internalAmount: 964_000, externalAmount: 964_000, delta: 0, matchMethod: 'Exact Ref', detectedAt: '26 Dec · 15:40', status: 'Reconciled' },
  { id: 'RCN-02', source: 'Bank Statement', refId: 'COL-W02', account: 'BA-EUR-02', currency: 'EUR', internalAmount: 420_000, externalAmount: 403_200, delta: -16_800, matchMethod: 'vIBAN', detectedAt: '25 Dec · 17:12', status: 'Under Investigation' },
  { id: 'RCN-03', source: 'Custody Report', refId: 'DAT-301', account: 'DW-ETH-01', currency: 'USDC', internalAmount: 1_000, externalAmount: 1_000, delta: 0, matchMethod: 'Exact Ref', detectedAt: '26 Dec · 15:42', status: 'Matched' },
  { id: 'RCN-04', source: 'On-Chain Indexer', refId: 'DEP-103', account: 'BA-EUR-02', currency: 'EUR', internalAmount: 0, externalAmount: 84_200, delta: 84_200, matchMethod: 'Unmatched', detectedAt: '26 Dec · 13:05', status: 'Adjustment Pending' },
];

export const FX_QUOTES: FxQuoteRecord[] = [
  { id: 'FXQ-01', pair: 'USD / EUR', from: 'USD', to: 'EUR', provider: 'J.P. Morgan FX Desk', quoteType: 'Firm', rate: 0.9178, spreadBps: 4, feeUsd: 0, expiresIn: '28s' },
  { id: 'FXQ-02', pair: 'USD / EUR', from: 'USD', to: 'EUR', provider: 'Deutsche Bank FX', quoteType: 'Indicative', rate: 0.9172, spreadBps: 8, feeUsd: 15, expiresIn: 'Indicative' },
  { id: 'FXQ-03', pair: 'EUR / USD', from: 'EUR', to: 'USD', provider: 'J.P. Morgan FX Desk', quoteType: 'Firm', rate: 1.0904, spreadBps: 5, feeUsd: 0, expiresIn: '22s' },
  { id: 'FXQ-04', pair: 'GBP / USD', from: 'GBP', to: 'USD', provider: 'Barclays Markets', quoteType: 'Firm', rate: 1.2706, spreadBps: 6, feeUsd: 0, expiresIn: '19s' },
];

export const FEE_LEDGER: FeeRecord[] = [
  { id: 'FEE-01', txRef: 'PAY-9403', provider: 'J.P. Morgan', category: 'Escrow Fee', currency: 'USD', estimated: 25, actual: 25, payer: 'Institution', status: 'Posted' },
  { id: 'FEE-02', txRef: 'DAT-301', provider: 'Ethereum Mainnet', category: 'Network Gas', currency: 'USDC', estimated: 14, actual: 16.4, payer: 'Institution', status: 'Posted' },
  { id: 'FEE-03', txRef: 'PAY-9402', provider: 'SWIFT Correspondent', category: 'SWIFT Fee', currency: 'USD', estimated: 45, actual: 0, payer: 'Shared', status: 'Pending Invoice' },
  { id: 'FEE-04', txRef: 'CUS-01', provider: 'Copper ClearLoop', category: 'Custody Admin', currency: 'USD', estimated: 12_500, actual: 12_500, payer: 'Institution', status: 'Posted' },
];

export const LEDGER_ENTRIES: LedgerEntryRecord[] = [
  { id: 'LDG-01', journalId: 'JRN-2612-88', entryType: 'Debit', account: 'Receivable Acquisition — DRR-88298', ledgerType: 'Internal Ledger', currency: 'USD', amount: 964_000, relatedRef: 'PAY-9403', bookingDate: '26 Dec 2026', reconciled: true },
  { id: 'LDG-02', journalId: 'JRN-2612-88', entryType: 'Credit', account: 'BA-USD-01 (J.P. Morgan)', ledgerType: 'Bank Sub-Ledger', currency: 'USD', amount: 964_000, relatedRef: 'PAY-9403', bookingDate: '26 Dec 2026', reconciled: true },
  { id: 'LDG-03', journalId: 'JRN-2612-84', entryType: 'Debit', account: 'BA-EUR-02 (BNP Paribas)', ledgerType: 'Bank Sub-Ledger', currency: 'EUR', amount: 403_200, relatedRef: 'COL-W02', bookingDate: '25 Dec 2026', reconciled: false },
  { id: 'LDG-04', journalId: 'JRN-2612-84', entryType: 'Credit', account: 'Collection Clearing — DRR-88261', ledgerType: 'Escrow Ledger', currency: 'EUR', amount: 403_200, relatedRef: 'COL-W02', bookingDate: '25 Dec 2026', reconciled: false },
];

export const TOKEN_HOLDINGS: TokenHoldingRecord[] = [
  { id: 'TH-01', symbol: 'tDRR-74109', name: 'Benelux Steelworks Participation Token', drrRef: 'DRR-88298', network: 'Ethereum', contract: '0x4b12…88e0', walletId: 'DW-ETH-01', quantity: 1_000, availableQty: 1_000, lockedQty: 0, valuationUsd: 964_000, custodyRecordStatus: 'Matched', beneficialInterestClass: 'SPV Compartment B Economic Share', legalRightsStatus: 'Economic Participation Only', valuationTimestamp: '26 Dec · 15:40 UTC' },
  { id: 'TH-02', symbol: 'tDRR-88298', name: 'GCC Export Insured Note Token', drrRef: 'DRR-88390', network: 'XRP Ledger', contract: 'rBFi…tDRR', walletId: 'DW-XRP-01', quantity: 500, availableQty: 0, lockedQty: 500, valuationUsd: 492_000, custodyRecordStatus: 'Matched', beneficialInterestClass: 'Trustee-Held Senior Tranche', legalRightsStatus: 'Pending Assignment', valuationTimestamp: '26 Dec · 15:35 UTC' },
  { id: 'TH-03', symbol: 'USDC', name: 'USD Coin Institutional Reserve', drrRef: 'TREASURY', network: 'Ethereum', contract: '0xA0b8…eB48', walletId: 'DW-ETH-01', quantity: 4_850_000, availableQty: 4_850_000, lockedQty: 0, valuationUsd: 4_850_000, custodyRecordStatus: 'Matched', beneficialInterestClass: 'Direct Custodial Token Holding', legalRightsStatus: 'SPV Deed Registered', valuationTimestamp: '26 Dec · 15:42 UTC' },
];

export const ONCHAIN_TXS: OnChainTxRecord[] = [
  { hash: '0x998c…3fa1', network: 'Ethereum', event: 'Token Transfer', wallet: 'DW-ETH-01', counterparty: '0x92A…1f4', asset: 'tDRR-74109', quantity: '1,000', gasFee: '0.0042 ETH', blockRef: '21,490,881', confirmations: '2 epochs', finality: 'Finalised', reconciled: true },
  { hash: '8F4A…21BC', network: 'XRP Ledger', event: 'Stablecoin Settlement', wallet: 'DW-XRP-01', counterparty: 'rQ8k…9mT', asset: 'tDRR-88298', quantity: '500', gasFee: '0.000012 XRP', blockRef: '92,810,442', confirmations: 'Validated', finality: 'Finalised', reconciled: true },
  { hash: '0x41da…b802', network: 'Ethereum', event: 'Contract Call', wallet: 'DW-ETH-01', counterparty: '0xA0b8…eB48', asset: 'USDC', quantity: '1,200,000', gasFee: '0.0038 ETH', blockRef: '21,491,004', confirmations: '18 blocks', finality: 'Confirmed', reconciled: false },
];

export const INITIAL_WHITELIST: WhitelistEntry[] = [
  { id: 'WL-01', label: 'Savannah Liquidity Custody', owner: 'Savannah Liquidity Desk', network: 'Ethereum', address: '0x92A4…c1f4', category: 'Custodian', allowedAssets: 'USDC, tDRR-*', dailyLimitUsd: 5_000_000, verification: 'Custodian Letter', coolingOffEnds: 'Cleared', status: 'Active' },
  { id: 'WL-02', label: 'Meridian Treasury Stellar', owner: 'Meridian Structured Desk', network: 'Stellar', address: 'GB7M…2KPQ', category: 'Counterparty', allowedAssets: 'USDC', dailyLimitUsd: 2_000_000, verification: 'Signed Message', coolingOffEnds: 'Cleared', status: 'Active' },
  { id: 'WL-03', label: 'EuroYield Fund XRPL Vault', owner: 'EuroYield Private Credit', network: 'XRP Ledger', address: 'rQ8k…9mTV', category: 'Counterparty', allowedAssets: 'tDRR-*, RLUSD', dailyLimitUsd: 1_500_000, verification: 'Pending', coolingOffEnds: '28 Dec · 12:00 UTC', status: 'Cooling-Off' },
];

export const INITIAL_COMPLIANCE_ALERTS: ComplianceAlertRecord[] = [
  { id: 'CMP-01', txRef: 'PAY-9402', entity: 'Al Noor Industrial Exports LLC', riskCategory: 'Beneficiary Change', severity: 'High', blocksExecution: true, owner: 'Compliance Desk', detectedAt: '26 Dec · 09:12', status: 'Held Pending Review' },
  { id: 'CMP-02', txRef: 'DEP-103', entity: 'Unknown Remitter REF-X9', riskCategory: 'Unusual Velocity', severity: 'Medium', blocksExecution: false, owner: 'AML Operations', detectedAt: '26 Dec · 13:05', status: 'Investigating' },
  { id: 'CMP-03', txRef: 'WL-03', entity: 'EuroYield Fund XRPL', riskCategory: 'High-Risk Wallet Exposure', severity: 'Medium', blocksExecution: true, owner: 'Digital Risk', detectedAt: '25 Dec · 18:40', status: 'Cleared' },
];

export const INITIAL_RISK_INCIDENTS: RiskIncidentRecord[] = [
  { id: 'INC-01', category: 'Duplicate API Retry', severity: 'Medium', affectedResource: 'PAY-9405 (J.P. Morgan Gateway)', containment: 'Idempotency key blocked second submission; trace confirmed non-debit.', owner: 'Payment Ops', detectedAt: '23 Dec · 16:02', status: 'Contained' },
  { id: 'INC-02', category: 'Repeated Signing Failures', severity: 'High', affectedResource: 'DW-ARC-01 (Pilot HSM)', containment: 'Wallet remains in Verification Pending; signing disabled pending audit.', owner: 'Security Ops', detectedAt: '25 Dec · 11:20', status: 'Investigating' },
];

export const FINANCIAL_LIMITS: FinancialLimitRule[] = [
  { id: 'LIM-01', name: 'Daily Institutional Wire Outflow', scope: 'Daily Outgoing', currency: 'USD', limitAmount: 10_000_000, usedToday: 3_159_000, approvalThreshold: 'Dual > $500K', status: 'Active' },
  { id: 'LIM-02', name: 'Single SEPA Disbursement Cap', scope: 'Per Payment', currency: 'EUR', limitAmount: 3_000_000, usedToday: 2_195_000, approvalThreshold: 'Senior > €1.5M', status: 'Near Limit' },
  { id: 'LIM-03', name: 'On-Chain Stablecoin Transfer Cap', scope: 'Wallet Transfer', currency: 'USDC', limitAmount: 2_500_000, usedToday: 450_000, approvalThreshold: '2-of-3 MPC', status: 'Active' },
  { id: 'LIM-04', name: 'Daily Spot FX Conversion Limit', scope: 'FX Conversion', currency: 'USD', limitAmount: 5_000_000, usedToday: 1_200_000, approvalThreshold: 'Single < $2M', status: 'Active' },
];

export const AUDIT_LOG: AuditLogEntry[] = [
  { id: 'AUD-901', event: 'PaymentApprovalRequested', actor: 'Marcus Chen', resource: 'PAY-9401', previousState: 'Validation Passed', newState: 'Awaiting Approval', correlationId: 'corr-88412-a1', timestamp: '26 Dec · 15:18:04' },
  { id: 'AUD-902', event: 'BlockchainTransactionFinalised', actor: 'System (XRPL Watcher)', resource: 'DAT-303', previousState: 'Confirmed', newState: 'Finalised', correlationId: 'corr-88298-x9', timestamp: '26 Dec · 14:44:12' },
  { id: 'AUD-903', event: 'BeneficiaryBankModified', actor: 'Priya Nair', resource: 'BEN-02', previousState: 'Verified', newState: 'Re-Verification Required', correlationId: 'corr-88390-b2', timestamp: '26 Dec · 09:11:55' },
  { id: 'AUD-904', event: 'ReconciliationCompleted', actor: 'Reconciliation Engine', resource: 'BA-USD-01', previousState: 'Matching', newState: 'Reconciled ($0 delta)', correlationId: 'corr-rec-2612', timestamp: '26 Dec · 08:00:01' },
];

export const ONBOARDING_APPS: OnboardingApplication[] = [
  { id: 'ONB-01', kind: 'MPC Self-Custody', name: 'Arc Pilot Settlement Address', provider: 'Internal HSM Pilot', currencyOrNetwork: 'Arc (Pilot)', stage: 'Compliance Review', submittedAt: '22 Dec 2026', owner: 'Wallet Admin' },
  { id: 'ONB-02', kind: 'Virtual Account', name: 'GCC Export USD Collection vIBAN', provider: 'J.P. Morgan Chase', currencyOrNetwork: 'USD', stage: 'Partner Confirmation', submittedAt: '24 Dec 2026', owner: 'Treasury Ops' },
  { id: 'ONB-03', kind: 'Bank Account', name: 'SPV Compartment B Collection', provider: 'BNP Paribas Lux', currencyOrNetwork: 'EUR', stage: 'Activated', submittedAt: '10 Dec 2026', owner: 'Head of Treasury' },
];

export const INITIAL_WALLET_EXCEPTIONS: WalletExceptionItem[] = [
  { id: 'WEX-01', refId: 'PAY-9405', category: 'Failed Bank Wire', severity: 'High', fundsDebitedStatus: 'Confirmed Not Debited', summary: 'Correspondent rejected IBAN checksum; verify beneficiary before replacement instruction.', owner: 'Payment Ops', ageHours: 28, status: 'Open' },
  { id: 'WEX-02', refId: 'DEP-103', category: 'Unidentified Deposit', severity: 'Medium', fundsDebitedStatus: 'Debited — Return Expected', summary: '€84,200 incoming wire lacking DRR/invoice reference; held in unallocated queue.', owner: 'Reconciliation', ageHours: 14, status: 'Investigating' },
  { id: 'WEX-03', refId: 'ONC-03', category: 'Unconfirmed On-Chain', severity: 'Medium', fundsDebitedStatus: 'Trace Pending', summary: '1.2M USDC contract call awaiting 2nd Ethereum epoch finality before ledger sync.', owner: 'Digital Asset Ops', ageHours: 2, status: 'Open' },
];

export const WALLET_INTEGRATIONS: WalletIntegrationRecord[] = [
  { id: 'WIN-01', name: 'J.P. Morgan Access API', domain: 'Banking', endpoint: 'api.jpmorgan.internal/treasury/v3', latencyMs: 132, uptimePct: 99.98, webhookStatus: 'Verified', lastSync: '1 min ago', status: 'Healthy' },
  { id: 'WIN-02', name: 'Deutsche Bank SEPA Gateway', domain: 'Payment Rail', endpoint: 'db-sepa.boldfi.internal/pain001', latencyMs: 148, uptimePct: 99.95, webhookStatus: 'Verified', lastSync: '3 mins ago', status: 'Healthy' },
  { id: 'WIN-03', name: 'Copper & Fireblocks Custody', domain: 'Custody', endpoint: 'custody-router.boldfi.internal/v2', latencyMs: 104, uptimePct: 99.99, webhookStatus: 'Verified', lastSync: 'Just now', status: 'Healthy' },
  { id: 'WIN-04', name: 'Arc Pilot RPC Node', domain: 'Blockchain RPC', endpoint: 'arc-pilot.boldfi.internal/rpc', latencyMs: 420, uptimePct: 97.8, webhookStatus: 'Degraded', lastSync: '42 mins ago', status: 'Degraded' },
];

export const LIQUIDITY_FORECAST_SCENARIOS = {
  base: [
    { day: 'D+0', inflowM: 2.4, outflowM: 2.2, netCashM: 19.2 },
    { day: 'D+7', inflowM: 4.1, outflowM: 3.1, netCashM: 20.2 },
    { day: 'D+14', inflowM: 3.8, outflowM: 2.6, netCashM: 21.4 },
    { day: 'D+21', inflowM: 5.2, outflowM: 4.0, netCashM: 22.6 },
    { day: 'D+30', inflowM: 6.4, outflowM: 4.5, netCashM: 24.5 },
  ],
  delayed: [
    { day: 'D+0', inflowM: 1.2, outflowM: 2.2, netCashM: 18.0 },
    { day: 'D+7', inflowM: 2.0, outflowM: 3.1, netCashM: 16.9 },
    { day: 'D+14', inflowM: 2.6, outflowM: 2.6, netCashM: 16.9 },
    { day: 'D+21', inflowM: 3.4, outflowM: 4.0, netCashM: 16.3 },
    { day: 'D+30', inflowM: 4.8, outflowM: 4.5, netCashM: 16.6 },
  ],
  outflowStress: [
    { day: 'D+0', inflowM: 2.4, outflowM: 4.8, netCashM: 16.6 },
    { day: 'D+7', inflowM: 3.5, outflowM: 5.2, netCashM: 14.9 },
    { day: 'D+14', inflowM: 3.8, outflowM: 4.1, netCashM: 14.6 },
    { day: 'D+21', inflowM: 5.2, outflowM: 4.9, netCashM: 14.9 },
    { day: 'D+30', inflowM: 6.4, outflowM: 5.1, netCashM: 16.2 },
  ],
};

export const WALLET_ANALYTICS_SERIES = [
  { month: 'Jul', fiatM: 18.4, digitalM: 4.2, reconPct: 97.4 },
  { month: 'Aug', fiatM: 21.1, digitalM: 4.9, reconPct: 98.1 },
  { month: 'Sep', fiatM: 23.6, digitalM: 5.5, reconPct: 98.4 },
  { month: 'Oct', fiatM: 26.2, digitalM: 6.1, reconPct: 98.9 },
  { month: 'Nov', fiatM: 28.9, digitalM: 6.8, reconPct: 99.1 },
  { month: 'Dec', fiatM: 32.4, digitalM: 7.7, reconPct: 99.4 },
];
