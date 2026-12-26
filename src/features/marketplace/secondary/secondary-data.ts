export type TransferMechanism =
  | 'Legal Assignment'
  | 'Equitable Assignment'
  | 'Novation'
  | 'Participation'
  | 'Beneficial Interest Transfer'
  | 'Security Interest Transfer'
  | 'Tokenised Interest Transfer';

export interface RightsMatrixRow {
  right: string;
  sellerHolds: boolean;
  buyerReceives: boolean;
  transferAction: string;
}

export interface ScenarioRow {
  scenario: string;
  assumption: string;
  expectedYieldPct: number;
  netRecoveryPct: number;
  basis: 'Modelled' | 'Contractual' | 'Indicative';
}

export interface SecondaryPositionMeta {
  listingId: string;
  positionId: string;
  drrId: string;
  originalTxnId: string;
  seller: string;
  positionType: 'Whole Position' | 'Partial Interest' | 'Participation' | 'Tokenised Beneficial Interest';
  originalFunded: number;
  outstandingPrincipal: number;
  transferableAmount: number;
  transferPct: number;
  askingPrice: number;
  discountPct: number;
  accruedInterest: number;
  repaymentsReceived: number;
  cleanPricePct: number;
  dirtyPricePct: number;
  currentYieldPct: number;
  expectedYtmPct: number;
  irrPct: number;
  moneyMultiple: string;
  remainingTenorDays: number;
  repaymentStatus: 'Performing' | 'Partially Repaid' | 'Delayed';
  transferability: 'Transferable' | 'Consent Required' | 'Conditional';
  transferMechanism: TransferMechanism;
  listingType: 'Fixed Price' | 'Negotiated' | 'Open Auction' | 'Sealed Bid';
  servicer: string;
  trustee: string;
  custodian: string;
  rightsMatrix: RightsMatrixRow[];
  scenarios: ScenarioRow[];
  cashFlows: { date: string; principal: number; interest: number }[];
}

export interface SecondaryListingItem {
  id: string;
  positionId: string;
  drrId: string;
  title: string;
  currency: 'USD' | 'EUR' | 'GBP';
  outstandingPrincipal: number;
  transferableAmount: number;
  askingPrice: number;
  transferredAmount: number;
  offersCount: number;
  interestedBuyers: number;
  expiry: string;
  transferability: 'Transferable' | 'Consent Required' | 'Conditional';
  mechanism: TransferMechanism;
  status: 'Accepting Offers' | 'Under Review' | 'Negotiation' | 'Preferred Buyer' | 'Partially Transferred' | 'Withdrawn';
}

export interface OwnedPositionOption {
  positionId: string;
  drrId: string;
  title: string;
  originalTxnId: string;
  currency: 'USD' | 'EUR' | 'GBP';
  originalPrincipal: number;
  outstandingPrincipal: number;
  accruedInterest: number;
  repaymentsReceived: number;
  maturityDate: string;
  holderEntity: string;
  encumbrance: string;
  recommendedMechanism: TransferMechanism;
}

export interface AcquisitionMandate {
  id: string;
  institution: string;
  assetClass: string;
  positionType: string;
  geographies: string[];
  currency: 'USD' | 'EUR' | 'GBP';
  minTicket: number;
  maxTicket: number;
  minYieldPct: number;
  maxTenorDays: number;
  riskFloor: string;
  matchStatus: 'Exact Match' | 'Strong Match' | 'Partial Match' | 'Approval Required';
  matchNote: string;
  expiry: string;
  status: 'Active' | 'Awaiting Approval';
}

export interface SecondaryOfferVersion {
  version: number;
  submittedBy: string;
  submittedAt: string;
  amount: number;
  purchasePrice: number;
  accruedTreatment: 'Included' | 'Excluded' | 'Settled Separately';
  note: string;
}

export interface SecondaryOffer {
  id: string;
  listingId: string;
  positionId: string;
  drrId: string;
  buyerInstitution: string;
  buyerType: 'Bank' | 'Investment Fund' | 'Factoring Company' | 'Liquidity Provider';
  currency: 'USD' | 'EUR' | 'GBP';
  acquisitionAmount: number;
  positionPct: number;
  purchasePrice: number;
  discountPct: number;
  accruedTreatment: 'Included' | 'Excluded' | 'Settled Separately';
  feesAndDeductions: number;
  netSellerProceeds: number;
  settlementDate: string;
  buyerQualification: 'Qualified' | 'Conditional';
  approvalStatus: 'Approved' | 'Pending IC';
  legalConditions: string;
  scoreTotal: number;
  status: 'Submitted' | 'Negotiation' | 'Preferred' | 'Accepted in Principle' | 'Rejected';
  version: number;
  versions: SecondaryOfferVersion[];
}

export interface ConsentItem {
  id: string;
  transactionId: string;
  party: string;
  consentType: 'Trustee Approval' | 'Prior Consent' | 'Servicer Consent' | 'Debtor Notice' | 'Registry Filing';
  legalBasis: string;
  mandatory: boolean;
  dueDate: string;
  owner: string;
  status: 'Pending' | 'Received' | 'Refused';
}

export interface SecondaryAgreement {
  id: string;
  title: string;
  type: string;
  drrId: string;
  governingLaw: string;
  docHash: string;
  signed: number;
  required: number;
  status: 'Approved for Signature' | 'Partially Signed' | 'Effective';
}

export interface SecondarySettlementItem {
  id: string;
  transactionId: string;
  drrId: string;
  seller: string;
  buyer: string;
  currency: 'USD' | 'EUR' | 'GBP';
  agreedPrice: number;
  accruedAmount: number;
  deductions: number;
  withholding: number;
  valueDate: string;
  method: string;
  status: 'Awaiting Consents' | 'Ready for Settlement' | 'Submitted' | 'Reconciled';
}

export interface OwnershipTransferRecord {
  id: string;
  drrId: string;
  positionId: string;
  tokenSymbol?: string;
  previousHolder: string;
  newHolder: string;
  mechanism: TransferMechanism;
  previousInterest: number;
  transferredInterest: number;
  remainingSellerInterest: number;
  currency: 'USD' | 'EUR' | 'GBP';
  lrmsStatus: 'Pending Update' | 'Reconciled';
  tokenSyncStatus: 'Awaiting Legal Close' | 'Synced On-Chain' | 'N/A (Off-Chain)';
}

export interface SecondaryPortfolioItem {
  id: string;
  positionId: string;
  drrId: string;
  counterparty: string;
  currency: 'USD' | 'EUR' | 'GBP';
  acquiredPrincipal: number;
  purchasePrice: number;
  expectedYieldPct: number;
  realizedReturnPct: number;
  maturityDate: string;
  status: 'Performing' | 'Maturing Soon' | 'Transferred Out';
}

export const POSITION_META_MAP: Record<string, SecondaryPositionMeta> = {
  'DRR-2026-74109': {
    listingId: 'SEC-2026-102',
    positionId: 'BFI-POS-74109-A',
    drrId: 'DRR-2026-74109',
    originalTxnId: 'TXN-2026-612',
    seller: 'Meridian Trade Capital',
    positionType: 'Tokenised Beneficial Interest',
    originalFunded: 3_000_000,
    outstandingPrincipal: 3_000_000,
    transferableAmount: 1_800_000,
    transferPct: 60,
    askingPrice: 1_737_000,
    discountPct: 3.5,
    accruedInterest: 28_400,
    repaymentsReceived: 185_000,
    cleanPricePct: 96.5,
    dirtyPricePct: 97.45,
    currentYieldPct: 9.8,
    expectedYtmPct: 10.6,
    irrPct: 10.9,
    moneyMultiple: '1.036x',
    remainingTenorDays: 54,
    repaymentStatus: 'Performing',
    transferability: 'Transferable',
    transferMechanism: 'Tokenised Interest Transfer',
    listingType: 'Negotiated',
    servicer: 'BoldFi Servicing Operations',
    trustee: 'Apex Trustee Services Ltd',
    custodian: 'Standard Chartered Custody',
    rightsMatrix: [
      { right: 'Economic Proceeds', sellerHolds: true, buyerReceives: true, transferAction: 'Contractual transfer' },
      { right: 'Legal Ownership', sellerHolds: false, buyerReceives: false, transferAction: 'Retained by SPV Trustee' },
      { right: 'Beneficial Interest', sellerHolds: true, buyerReceives: true, transferAction: 'Beneficial interest register' },
      { right: 'Collection Right', sellerHolds: false, buyerReceives: false, transferAction: 'Delegated to Servicer' },
      { right: 'Enforcement Right', sellerHolds: false, buyerReceives: false, transferAction: 'Trustee directive power' },
      { right: 'Security Interest', sellerHolds: true, buyerReceives: true, transferAction: 'Beneficial pari passu share' },
      { right: 'Voting / Consent Rights', sellerHolds: true, buyerReceives: true, transferAction: 'Pro-rata 60% participation' },
      { right: 'Token Representation', sellerHolds: true, buyerReceives: true, transferAction: 'Whitelisted tDRR-74109 transfer' },
    ],
    scenarios: [
      { scenario: 'Base Case', assumption: 'On-time bullet repayment at maturity', expectedYieldPct: 10.6, netRecoveryPct: 100, basis: 'Contractual' },
      { scenario: 'Delayed Payment (+20d)', assumption: '20-day administrative grace window', expectedYieldPct: 7.9, netRecoveryPct: 100, basis: 'Modelled' },
      { scenario: 'Partial Repayment (85%)', assumption: '15% disputed deduction held in escrow', expectedYieldPct: -11.4, netRecoveryPct: 85, basis: 'Modelled' },
      { scenario: 'Restructuring (+60d)', assumption: 'Extended maturity w/ 1.5% step-up', expectedYieldPct: 9.2, netRecoveryPct: 100, basis: 'Indicative' },
      { scenario: 'Recovery Case', assumption: '90% Euler Hermes insurance payout', expectedYieldPct: -6.1, netRecoveryPct: 90, basis: 'Modelled' },
      { scenario: 'FX Stress (−3%)', assumption: 'EUR collection hedged via forward', expectedYieldPct: 10.4, netRecoveryPct: 99.7, basis: 'Modelled' },
    ],
    cashFlows: [
      { date: '15 Jan 2027', principal: 0, interest: 14_200 },
      { date: '18 Feb 2027', principal: 1_800_000, interest: 14_200 },
    ],
  },
  'DRR-2026-79033': {
    listingId: 'SEC-2026-109',
    positionId: 'BFI-POS-79033-B',
    drrId: 'DRR-2026-79033',
    originalTxnId: 'TXN-2026-688',
    seller: 'Meridian Trade Capital',
    positionType: 'Partial Interest',
    originalFunded: 1_500_000,
    outstandingPrincipal: 1_250_000,
    transferableAmount: 1_250_000,
    transferPct: 100,
    askingPrice: 1_218_750,
    discountPct: 2.5,
    accruedInterest: 11_600,
    repaymentsReceived: 250_000,
    cleanPricePct: 97.5,
    dirtyPricePct: 98.43,
    currentYieldPct: 11.1,
    expectedYtmPct: 11.8,
    irrPct: 12.1,
    moneyMultiple: '1.026x',
    remainingTenorDays: 40,
    repaymentStatus: 'Partially Repaid',
    transferability: 'Consent Required',
    transferMechanism: 'Participation',
    listingType: 'Fixed Price',
    servicer: 'Atlas Servicing Africa',
    trustee: 'Apex Trustee Services Ltd',
    custodian: 'Standard Chartered Custody',
    rightsMatrix: [
      { right: 'Economic Proceeds', sellerHolds: true, buyerReceives: true, transferAction: 'Participation transfer deed' },
      { right: 'Legal Ownership', sellerHolds: false, buyerReceives: false, transferAction: 'Retained by Lead Bank' },
      { right: 'Beneficial Interest', sellerHolds: true, buyerReceives: true, transferAction: 'Trustee ledger update' },
      { right: 'Collection Right', sellerHolds: false, buyerReceives: false, transferAction: 'Atlas Servicing mandate' },
      { right: 'Enforcement Right', sellerHolds: false, buyerReceives: false, transferAction: 'Facility agent instruction' },
      { right: 'Security Interest', sellerHolds: true, buyerReceives: true, transferAction: 'First-loss reserve share' },
      { right: 'Voting / Consent Rights', sellerHolds: true, buyerReceives: true, transferAction: 'Subject to consent clause' },
      { right: 'Token Representation', sellerHolds: true, buyerReceives: true, transferAction: 'tDRR-79033 registry sync' },
    ],
    scenarios: [
      { scenario: 'Base Case', assumption: 'On-time retail chain settlement', expectedYieldPct: 11.8, netRecoveryPct: 100, basis: 'Contractual' },
      { scenario: 'Delayed Payment (+15d)', assumption: 'Typical grocery settlement lag', expectedYieldPct: 8.6, netRecoveryPct: 100, basis: 'Modelled' },
      { scenario: 'Partial Repayment (90%)', assumption: '12% seller reserve absorbs first loss', expectedYieldPct: 10.9, netRecoveryPct: 100, basis: 'Modelled' },
      { scenario: 'Restructuring (+45d)', assumption: '30–45 day tenor extension', expectedYieldPct: 9.5, netRecoveryPct: 100, basis: 'Indicative' },
      { scenario: 'Recovery Case', assumption: 'Collection sweep + reserve claim', expectedYieldPct: -2.4, netRecoveryPct: 97, basis: 'Modelled' },
      { scenario: 'FX Stress (−5%)', assumption: 'Hard-currency USD settlement', expectedYieldPct: 11.8, netRecoveryPct: 100, basis: 'Modelled' },
    ],
    cashFlows: [
      { date: '18 Jan 2027', principal: 350_000, interest: 5_800 },
      { date: '04 Feb 2027', principal: 900_000, interest: 5_800 },
    ],
  },
  'DRR-2026-81204': {
    listingId: 'SEC-2026-114',
    positionId: 'BFI-POS-81204-C',
    drrId: 'DRR-2026-81204',
    originalTxnId: 'TXN-2026-501',
    seller: 'Meridian Trade Capital',
    positionType: 'Whole Position',
    originalFunded: 2_100_000,
    outstandingPrincipal: 2_100_000,
    transferableAmount: 2_100_000,
    transferPct: 100,
    askingPrice: 1_995_000,
    discountPct: 5.0,
    accruedInterest: 42_000,
    repaymentsReceived: 0,
    cleanPricePct: 95.0,
    dirtyPricePct: 97.0,
    currentYieldPct: 11.6,
    expectedYtmPct: 12.4,
    irrPct: 12.8,
    moneyMultiple: '1.053x',
    remainingTenorDays: 171,
    repaymentStatus: 'Performing',
    transferability: 'Conditional',
    transferMechanism: 'Legal Assignment',
    listingType: 'Open Auction',
    servicer: 'BoldFi Servicing Operations',
    trustee: 'Apex Trustee Services Ltd',
    custodian: 'Barclays Institutional',
    rightsMatrix: [
      { right: 'Economic Proceeds', sellerHolds: true, buyerReceives: true, transferAction: 'Assignment deed' },
      { right: 'Legal Ownership', sellerHolds: true, buyerReceives: true, transferAction: 'SPV trust deed update' },
      { right: 'Beneficial Interest', sellerHolds: true, buyerReceives: true, transferAction: 'Full transfer' },
      { right: 'Collection Right', sellerHolds: true, buyerReceives: true, transferAction: 'Reserve account notice' },
      { right: 'Enforcement Right', sellerHolds: true, buyerReceives: true, transferAction: 'Full assignment' },
      { right: 'Security Interest', sellerHolds: true, buyerReceives: true, transferAction: 'Lease assignment charge' },
      { right: 'Voting / Consent Rights', sellerHolds: true, buyerReceives: true, transferAction: '100% holder control' },
      { right: 'Token Representation', sellerHolds: true, buyerReceives: true, transferAction: 'tDRR-81204 transfer' },
    ],
    scenarios: [
      { scenario: 'Base Case', assumption: 'Quarterly tower lease sweeps', expectedYieldPct: 12.4, netRecoveryPct: 100, basis: 'Contractual' },
      { scenario: 'Delayed Payment (+30d)', assumption: 'FX clearing settlement delay', expectedYieldPct: 10.6, netRecoveryPct: 100, basis: 'Modelled' },
      { scenario: 'Partial Repayment (88%)', assumption: 'Maintenance holdback dispute', expectedYieldPct: 1.8, netRecoveryPct: 88, basis: 'Modelled' },
      { scenario: 'Restructuring (+90d)', assumption: 'Extended lease term coupon', expectedYieldPct: 11.2, netRecoveryPct: 100, basis: 'Indicative' },
      { scenario: 'Recovery Case', assumption: 'Reserve account + assignment enforcement', expectedYieldPct: -4.2, netRecoveryPct: 92, basis: 'Modelled' },
      { scenario: 'FX Stress (−8%)', assumption: 'USD-denominated lease clause', expectedYieldPct: 12.4, netRecoveryPct: 100, basis: 'Modelled' },
    ],
    cashFlows: [
      { date: '15 Mar 2027', principal: 500_000, interest: 21_000 },
      { date: '15 Jun 2027', principal: 1_600_000, interest: 21_000 },
    ],
  },
};

export const INITIAL_OWNED_POSITIONS: OwnedPositionOption[] = [
  {
    positionId: 'POS-HC-101',
    drrId: 'DRR-2026-88490',
    title: 'East Africa Export Agri-Commodities Bridge Tranche',
    originalTxnId: 'TXN-2026-908',
    currency: 'USD',
    originalPrincipal: 750_000,
    outstandingPrincipal: 750_000,
    accruedInterest: 8_200,
    repaymentsReceived: 0,
    maturityDate: '12 Feb 2027',
    holderEntity: 'Horizon Credit Fund',
    encumbrance: 'Unencumbered — Eligible for transfer',
    recommendedMechanism: 'Participation',
  },
  {
    positionId: 'POS-HC-094',
    drrId: 'DRR-2026-74109',
    title: 'Industrial Metals Senior Tokenised DRR (Residual 40%)',
    originalTxnId: 'TXN-2026-872',
    currency: 'USD',
    originalPrincipal: 1_500_000,
    outstandingPrincipal: 1_200_000,
    accruedInterest: 14_900,
    repaymentsReceived: 300_000,
    maturityDate: '18 Feb 2027',
    holderEntity: 'Horizon Credit Fund',
    encumbrance: 'Unencumbered — Whitelisted tDRR-74109',
    recommendedMechanism: 'Tokenised Interest Transfer',
  },
  {
    positionId: 'POS-HC-088',
    drrId: 'DRR-2026-70112',
    title: 'Pan-Africa Telecoms Infrastructure Lease Senior Piece',
    originalTxnId: 'TXN-2026-841',
    currency: 'EUR',
    originalPrincipal: 1_800_000,
    outstandingPrincipal: 1_800_000,
    accruedInterest: 26_100,
    repaymentsReceived: 0,
    maturityDate: '15 Jan 2027',
    holderEntity: 'Horizon Credit Fund',
    encumbrance: 'Trustee consent required under Deed §9.2',
    recommendedMechanism: 'Beneficial Interest Transfer',
  },
];

export const INITIAL_SECONDARY_LISTINGS: SecondaryListingItem[] = [
  {
    id: 'LST-SM-401',
    positionId: 'POS-HC-094',
    drrId: 'DRR-2026-74109',
    title: 'Industrial Metals Senior Tokenised DRR (Residual 40%)',
    currency: 'USD',
    outstandingPrincipal: 1_200_000,
    transferableAmount: 1_200_000,
    askingPrice: 1_164_000,
    transferredAmount: 300_000,
    offersCount: 2,
    interestedBuyers: 4,
    expiry: '12 Jan 2027',
    transferability: 'Transferable',
    mechanism: 'Tokenised Interest Transfer',
    status: 'Accepting Offers',
  },
];

export const INITIAL_ACQUISITION_MANDATES: AcquisitionMandate[] = [
  {
    id: 'MND-601',
    institution: 'Horizon Credit Fund',
    assetClass: 'Trade Receivables & Tokenised Notes',
    positionType: 'Whole / Partial Senior',
    geographies: ['United Kingdom', 'Netherlands', 'Belgium', 'Germany'],
    currency: 'USD',
    minTicket: 250_000,
    maxTicket: 3_000_000,
    minYieldPct: 9.5,
    maxTenorDays: 120,
    riskFloor: 'BBB',
    matchStatus: 'Exact Match',
    matchNote: 'Matches SEC-2026-102 (tDRR-74109) at 10.6% YTM, 54d tenor, A- rating.',
    expiry: '31 Mar 2027',
    status: 'Active',
  },
  {
    id: 'MND-604',
    institution: 'Meridian Trade Capital',
    assetClass: 'FMCG & Export Receivables',
    positionType: 'Participation Interest',
    geographies: ['South Africa', 'Kenya', 'Ghana'],
    currency: 'USD',
    minTicket: 500_000,
    maxTicket: 2_500_000,
    minYieldPct: 11.0,
    maxTenorDays: 90,
    riskFloor: 'BBB',
    matchStatus: 'Strong Match',
    matchNote: 'Matches SEC-2026-109 (11.8% YTM); trustee consent review pending.',
    expiry: '28 Feb 2027',
    status: 'Active',
  },
  {
    id: 'MND-609',
    institution: 'Savannah Special Situations',
    assetClass: 'Infrastructure & Lease Notes',
    positionType: 'Whole Position',
    geographies: ['Ghana', 'Nigeria', 'UAE'],
    currency: 'USD',
    minTicket: 1_000_000,
    maxTicket: 5_000_000,
    minYieldPct: 12.0,
    maxTenorDays: 180,
    riskFloor: 'BB+',
    matchStatus: 'Partial Match',
    matchNote: 'SEC-2026-114 matches yield (12.4%) & tenor (171d); legal opinion refresh required.',
    expiry: '15 Feb 2027',
    status: 'Active',
  },
];

export const INITIAL_SECONDARY_OFFERS: SecondaryOffer[] = [
  {
    id: 'SOF-801',
    listingId: 'SEC-2026-102',
    positionId: 'BFI-POS-74109-A',
    drrId: 'DRR-2026-74109',
    buyerInstitution: 'Horizon Credit Fund',
    buyerType: 'Investment Fund',
    currency: 'USD',
    acquisitionAmount: 900_000,
    positionPct: 50,
    purchasePrice: 868_500,
    discountPct: 3.5,
    accruedTreatment: 'Settled Separately',
    feesAndDeductions: 2_100,
    netSellerProceeds: 880_600,
    settlementDate: '29 Dec 2026',
    buyerQualification: 'Qualified',
    approvalStatus: 'Approved',
    legalConditions: 'Whitelisted SPV register update + TSAS execution',
    scoreTotal: 94,
    status: 'Negotiation',
    version: 2,
    versions: [
      { version: 1, submittedBy: 'Horizon Credit Fund', submittedAt: '24 Dec · 10:15', amount: 900_000, purchasePrice: 864_000, accruedTreatment: 'Included', note: 'Initial indicative secondary offer at 96.0% par.' },
      { version: 2, submittedBy: 'Meridian Trade Capital', submittedAt: '25 Dec · 15:40', amount: 900_000, purchasePrice: 868_500, accruedTreatment: 'Settled Separately', note: 'Counter at 96.5% clean + separate accrued coupon.' },
    ],
  },
  {
    id: 'SOF-805',
    listingId: 'SEC-2026-102',
    positionId: 'BFI-POS-74109-A',
    drrId: 'DRR-2026-74109',
    buyerInstitution: 'Standard Chartered Institutional',
    buyerType: 'Bank',
    currency: 'USD',
    acquisitionAmount: 1_800_000,
    positionPct: 100,
    purchasePrice: 1_731_600,
    discountPct: 3.8,
    accruedTreatment: 'Included',
    feesAndDeductions: 4_500,
    netSellerProceeds: 1_727_100,
    settlementDate: '04 Jan 2027',
    buyerQualification: 'Qualified',
    approvalStatus: 'Pending IC',
    legalConditions: 'Whole-slice legal transfer deed + servicer notice',
    scoreTotal: 89,
    status: 'Submitted',
    version: 1,
    versions: [
      { version: 1, submittedBy: 'Standard Chartered Institutional', submittedAt: '25 Dec · 18:20', amount: 1_800_000, purchasePrice: 1_731_600, accruedTreatment: 'Included', note: 'Whole-slice block bid at 96.2% dirty.' },
    ],
  },
];

export const INITIAL_CONSENTS: ConsentItem[] = [
  { id: 'CNS-101', transactionId: 'STX-2026-201', party: 'Apex Trustee Services Ltd', consentType: 'Trustee Approval', legalBasis: 'SPV Trust Deed Clause 11.4', mandatory: true, dueDate: '28 Dec 2026', owner: 'Legal Ops', status: 'Received' },
  { id: 'CNS-102', transactionId: 'STX-2026-201', party: 'BoldFi Servicing Operations', consentType: 'Servicer Consent', legalBasis: 'Servicing Agreement §6.1', mandatory: true, dueDate: '28 Dec 2026', owner: 'Operations', status: 'Pending' },
  { id: 'CNS-103', transactionId: 'STX-2026-201', party: 'Benelux Steelworks NV', consentType: 'Debtor Notice', legalBasis: 'Assignment Notice Schedule 3', mandatory: false, dueDate: '03 Jan 2027', owner: 'Seller Legal', status: 'Pending' },
];

export const INITIAL_SECONDARY_AGREEMENTS: SecondaryAgreement[] = [
  { id: 'SAG-301', title: 'Sale & Purchase Agreement (Secondary Block)', type: 'SPA', drrId: 'DRR-2026-74109', governingLaw: 'English Law', docHash: '0x9d12c4…7a81', signed: 1, required: 2, status: 'Partially Signed' },
  { id: 'SAG-302', title: 'Beneficial Interest Transfer Certificate', type: 'Transfer Certificate', drrId: 'DRR-2026-74109', governingLaw: 'English Law', docHash: '0x4f71b2…90e3', signed: 0, required: 2, status: 'Approved for Signature' },
];

export const INITIAL_SECONDARY_SETTLEMENTS: SecondarySettlementItem[] = [
  {
    id: 'SET-501',
    transactionId: 'STX-2026-201',
    drrId: 'DRR-2026-74109',
    seller: 'Meridian Trade Capital',
    buyer: 'Horizon Credit Fund',
    currency: 'USD',
    agreedPrice: 868_500,
    accruedAmount: 14_200,
    deductions: 2_100,
    withholding: 0,
    valueDate: '29 Dec 2026',
    method: 'Escrow DvP (USD Wallet)',
    status: 'Awaiting Consents',
  },
];

export const INITIAL_OWNERSHIP_TRANSFERS: OwnershipTransferRecord[] = [
  {
    id: 'OWN-401',
    drrId: 'DRR-2026-74109',
    positionId: 'BFI-POS-74109-A',
    tokenSymbol: 'tDRR-74109',
    previousHolder: 'Meridian Trade Capital',
    newHolder: 'Horizon Credit Fund',
    mechanism: 'Tokenised Interest Transfer',
    previousInterest: 1_800_000,
    transferredInterest: 900_000,
    remainingSellerInterest: 900_000,
    currency: 'USD',
    lrmsStatus: 'Pending Update',
    tokenSyncStatus: 'Awaiting Legal Close',
  },
];

export const INITIAL_SECONDARY_PORTFOLIO: SecondaryPortfolioItem[] = [
  {
    id: 'SPO-01',
    positionId: 'BFI-POS-74109-A',
    drrId: 'DRR-2026-74109',
    counterparty: 'Meridian Trade Capital',
    currency: 'USD',
    acquiredPrincipal: 500_000,
    purchasePrice: 482_500,
    expectedYieldPct: 10.6,
    realizedReturnPct: 10.8,
    maturityDate: '18 Feb 2027',
    status: 'Performing',
  },
  {
    id: 'SPO-02',
    positionId: 'BFI-POS-81204-C',
    drrId: 'DRR-2026-81204',
    counterparty: 'Meridian Trade Capital',
    currency: 'USD',
    acquiredPrincipal: 250_000,
    purchasePrice: 237_750,
    expectedYieldPct: 12.4,
    realizedReturnPct: 12.1,
    maturityDate: '15 Jun 2027',
    status: 'Transferred Out',
  },
];

export const SECONDARY_MARKET_SERIES = [
  { month: 'Jul', avgPricePct: 95.8, volumeM: 14 },
  { month: 'Aug', avgPricePct: 96.0, volumeM: 17 },
  { month: 'Sep', avgPricePct: 96.3, volumeM: 21 },
  { month: 'Oct', avgPricePct: 96.4, volumeM: 23 },
  { month: 'Nov', avgPricePct: 96.7, volumeM: 27 },
  { month: 'Dec', avgPricePct: 96.8, volumeM: 31 },
];
