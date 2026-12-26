export type OtcCurrency = 'USD' | 'EUR' | 'GBP';

export type OtcTransactionDistinction =
  | 'Financing Against Receivable'
  | 'Outright Purchase & Assignment'
  | 'Economic Participation'
  | 'Position Transfer'
  | 'Bilateral OTC Liquidity';

export type OtcStructure =
  | 'Non-Recourse Factoring'
  | 'Recourse Factoring'
  | 'Invoice Discounting'
  | 'Confidential Factoring'
  | 'Disclosed Factoring'
  | 'Export Factoring'
  | 'Reverse Factoring'
  | 'Forward-Flow Programme'
  | 'Bulk Portfolio Acquisition'
  | 'Bilateral Token Block';

export type RecourseType = 'Non-Recourse' | 'Recourse' | 'Limited Recourse' | 'Participation';
export type DisclosureMode = 'Disclosed' | 'Confidential' | 'Selective NDA';
export type VerificationState = 'Verified' | 'In Review' | 'Conditional' | 'Pending';

export function toUsdEq(amount: number, currency: OtcCurrency): number {
  const fx = currency === 'EUR' ? 1.09 : currency === 'GBP' ? 1.27 : 1;
  return amount * fx;
}

export interface OtcEvidenceItem {
  id: string;
  name: string;
  category: 'Commercial' | 'Legal & Rights' | 'Insurance' | 'Credit & KYC' | 'Tax & Shipping';
  layer: 'EaaS Evidence' | 'LRMS Legal';
  status: 'Verified' | 'Pending' | 'Flagged';
  updatedAt: string;
  fileSize: string;
  hash: string;
}

export interface OtcOpportunity {
  id: string;
  drrId: string;
  title: string;
  subtitle: string;
  seller: string;
  sellerDisclosed: boolean;
  obligor: string;
  obligorDisclosed: boolean;
  sellerJurisdiction: string;
  obligorJurisdiction: string;
  corridor: string;
  industry: string;
  structure: OtcStructure;
  distinction: OtcTransactionDistinction;
  recourseType: RecourseType;
  disclosureMode: DisclosureMode;
  currency: OtcCurrency;
  faceValue: number;
  advanceRatePct: number;
  discountRatePct: number;
  discountAmount: number;
  otherFeesAmount: number;
  reserveHoldbackPct: number;
  reserveHoldbackAmount: number;
  netDisbursement: number;
  indicativePriceLabel: string;
  tenorDays: number;
  maturityDate: string;
  riskGrade: 'A' | 'A-' | 'BBB+' | 'BBB' | 'BB+';
  creditScore: number;
  invoiceCount: number;
  eaasStatus: VerificationState;
  lrmsStatus: VerificationState;
  assignmentType: 'True Sale Legal Assignment' | 'Equitable Assignment' | 'Sub-Participation Deed' | 'Security Pledge Only' | 'Token Ledger Transfer';
  insuranceStatus: 'Allianz Trade Insured (90%)' | 'Euler Hermes Endorsed (85%)' | 'Atradius Covered (80%)' | 'Uninsured — Reserve Enhanced';
  transferredRisks: string[];
  excludedSellerRisks: string[];
  deskCounterparty: string;
  minBlock: number;
  availableBlock: number;
  listedAt: string;
  status: 'Open for Quotes' | 'Under Diligence' | 'Negotiation' | 'Reserved' | 'Closed';
  image: string;
  recommendedReason?: string;
  evidence: OtcEvidenceItem[];
}

export interface OtcProduct {
  id: string;
  name: string;
  distinction: OtcTransactionDistinction;
  recourse: RecourseType;
  disclosure: DisclosureMode;
  typicalAdvance: string;
  typicalTenor: string;
  legalBasis: string;
  settlementRail: string;
  eligibilitySummary: string;
  activeVolumeUsd: number;
  status: 'Active' | 'Restricted' | 'Pilot';
}

export interface OtcMandate {
  id: string;
  name: string;
  structures: OtcStructure[];
  corridors: string[];
  currencies: OtcCurrency[];
  minTicketUsd: number;
  maxTicketUsd: number;
  maxSingleObligorPct: number;
  minRiskGrade: string;
  minAdvanceFloor: string;
  targetYield: string;
  insuranceRequired: boolean;
  remainingCapacityUsd: number;
  totalLimitUsd: number;
  status: 'Active' | 'Paused' | 'Near Limit';
}

export interface OtcDiligenceItem {
  id: string;
  drrId: string;
  dealTitle: string;
  layer: 'EaaS Evidence' | 'LRMS Legal' | 'Credit & AML' | 'Insurance & Tax';
  requirement: string;
  owner: string;
  dueDate: string;
  severity: 'Critical' | 'Standard' | 'Advisory';
  status: 'Verified' | 'In Review' | 'Open' | 'Waived';
}

export interface OtcQuote {
  id: string;
  rfqId: string;
  dealer: string;
  quoteType: 'Indicative' | 'Firm';
  advanceRatePct: number;
  discountRatePct: number;
  feesAmount: number;
  reservePct: number;
  currency: OtcCurrency;
  netProceeds: number;
  recourse: RecourseType;
  validUntil: string;
  conditions: string;
  status: 'Active' | 'Expired' | 'Selected' | 'Declined';
}

export interface OtcRfqRecord {
  id: string;
  drrId: string;
  title: string;
  structure: OtcStructure;
  distinction: OtcTransactionDistinction;
  currency: OtcCurrency;
  notional: number;
  targetAdvancePct: number;
  targetDiscount: string;
  counterpartyPool: string;
  quoteCount: number;
  bestQuoteType: 'Firm' | 'Indicative' | 'None';
  bestPriceLabel?: string;
  expiry: string;
  status: 'Awaiting Quotes' | 'Quotes Ready' | 'Negotiation' | 'Approved' | 'Closed';
  notes: string;
}

export interface OtcOfferVersion {
  version: number;
  author: string;
  timestamp: string;
  advanceRatePct: number;
  discountRatePct: number;
  feesAmount: number;
  reservePct: number;
  recourse: RecourseType;
  note: string;
}

export interface OtcDealRoomMessage {
  id: string;
  scope: 'external' | 'internal';
  sender: string;
  role: string;
  timestamp: string;
  body: string;
}

export interface OtcNegotiationRoom {
  id: string;
  drrId: string;
  title: string;
  counterparty: string;
  structure: OtcStructure;
  currency: OtcCurrency;
  faceValue: number;
  currentVersion: number;
  status: 'Counteroffer Pending' | 'Near Term Sheet' | 'Agreed' | 'On Hold';
  versions: OtcOfferVersion[];
  messages: OtcDealRoomMessage[];
}

export interface OtcStructuringProposal {
  id: string;
  drrId: string;
  title: string;
  baseStructure: OtcStructure;
  proposedStructure: string;
  seniorAdvancePct: number;
  sellerHoldbackPct: number;
  insuranceWrap: string;
  recourseCarveOuts: string;
  expectedYield: string;
  status: 'Draft' | 'Under Legal Review' | 'Approved' | 'Rejected';
}

export interface OtcApprovalPack {
  id: string;
  drrId: string;
  title: string;
  counterparty: string;
  currency: OtcCurrency;
  exposureAmount: number;
  structure: OtcStructure;
  maker: string;
  creditCheck: 'Approved' | 'Pending' | 'Conditioned';
  riskCheck: 'Approved' | 'Pending' | 'Escalated';
  legalCheck: 'Approved' | 'Pending' | 'Conditioned';
  complianceCheck: 'Approved' | 'Pending';
  icDecision: 'Pending Decision' | 'Approved' | 'Returned' | 'Rejected';
  conditions: string;
}

export interface OtcAcquisition {
  id: string;
  drrId: string;
  title: string;
  seller: string;
  obligor: string;
  currency: OtcCurrency;
  faceValue: number;
  purchasePrice: number;
  structure: OtcStructure;
  distinction: OtcTransactionDistinction;
  acquisitionStatus: 'Committed' | 'In Closing' | 'Completed';
  assignmentStatus: 'Pending Deed' | 'Deed Executed' | 'Notice Sent' | 'Perfected';
  perfectionStatus: 'Unperfected' | 'Filing Submitted' | 'Registered & Perfected';
  fundingStatus: 'Awaiting CP' | 'Authorized' | 'Funding Confirmed';
  legalOwnershipStatus: 'Pending Transfer' | 'Equitable Title' | 'Legal Title Updated';
  closingDate: string;
}

export interface OtcPortfolioProgramme {
  id: string;
  name: string;
  originator: string;
  programmeType: 'Forward-Flow' | 'Bulk Portfolio' | 'Revolving Facility';
  currency: OtcCurrency;
  committedLimit: number;
  drawnAmount: number;
  batchCount: number;
  eligibleInvoices: number;
  rejectedInvoices: number;
  concentrationLimitPct: number;
  currentMaxObligorPct: number;
  nextReplenishment: string;
  status: 'Active' | 'Batch Review' | 'Paused';
}

export interface OtcContractRecord {
  id: string;
  drrId: string;
  document: string;
  type: 'Master Factoring Agreement' | 'Deed of Assignment' | 'Notice of Assignment' | 'Sub-Participation Deed' | 'Insurance Endorsement' | 'Buyback Letter';
  counterparty: string;
  signatoriesDone: number;
  signatoriesRequired: number;
  effectiveDate: string;
  governingLaw: string;
  status: 'Draft' | 'Awaiting Signature' | 'Partially Signed' | 'Effective';
}

export interface OtcFundingInstruction {
  id: string;
  drrId: string;
  beneficiary: string;
  rail: 'SEPA Instant' | 'SWIFT MT103' | 'CHAPS' | 'Fedwire' | 'Escrow DvP';
  currency: OtcCurrency;
  grossAdvance: number;
  deductedDiscount: number;
  deductedFees: number;
  netWireAmount: number;
  valueDate: string;
  maker: string;
  checker?: string;
  cpCleared: boolean;
  status: 'Awaiting CP' | 'Awaiting Authorization' | 'Authorized' | 'Submitted to Bank' | 'Funding Confirmed';
}

export interface OtcCollectionRecord {
  id: string;
  drrId: string;
  obligor: string;
  currency: OtcCurrency;
  expectedAmount: number;
  receivedAmount: number;
  principalAllocated: number;
  discountEarned: number;
  reserveCredited: number;
  valueDate: string;
  paymentRef: string;
  varianceType: 'None' | 'Commercial Dilution' | 'Short Pay / Dispute' | 'Partial Timing' | 'FX Difference';
  status: 'Reconciled' | 'Unallocated' | 'Disputed';
}

export interface OtcSettlementRow {
  id: string;
  drrId: string;
  counterparty: string;
  leg: 'Purchase Consideration' | 'Collection Sweep' | 'Reserve Release' | 'Fee Settlement';
  currency: OtcCurrency;
  expected: number;
  settled: number;
  variance: number;
  rail: string;
  settledAt: string;
  status: 'Matched' | 'Pending Value' | 'Exception';
}

export interface OtcFeeReserveRow {
  id: string;
  drrId: string;
  title: string;
  currency: OtcCurrency;
  discountAccrued: number;
  servicingFee: number;
  setupFee: number;
  reserveHeld: number;
  reserveReleasable: number;
  releaseCondition: string;
  status: 'Held in Escrow' | 'Eligible for Release' | 'Released';
}

export interface OtcRecourseClaim {
  id: string;
  drrId: string;
  seller: string;
  originalRecourse: RecourseType;
  triggerCategory: 'Commercial Dilution / Credit Note' | 'Invoice Fraud / Invalidity' | 'Unresolved Dispute' | 'Contractual Insolvency' | 'Obligor Non-Payment (Credit)';
  currency: OtcCurrency;
  claimedAmount: number;
  eligibleForRecourse: boolean;
  rationale: string;
  filedAt: string;
  status: 'Under Review' | 'Approved Claim' | 'Denied — Credit Risk Absorbed' | 'Settled';
}

export interface OtcAcquiredAsset {
  id: string;
  drrId: string;
  title: string;
  obligor: string;
  corridor: string;
  structure: OtcStructure;
  currency: OtcCurrency;
  faceValue: number;
  costBasis: number;
  reserveHeld: number;
  daysToMaturity: number;
  maturityDate: string;
  perfection: 'Perfected' | 'Equitable' | 'Sub-Participation';
  health: 'Performing' | 'Watchlist' | 'Past Due';
  yieldPct: number;
}

export interface OtcExposureLimit {
  dimension: string;
  category: 'Obligor' | 'Jurisdiction' | 'Industry' | 'Product';
  usedUsd: number;
  limitUsd: number;
  status: 'Within Limit' | 'Near Cap' | 'Breach Warning';
}

export interface OtcSurveillanceAlert {
  id: string;
  domain: 'Risk' | 'Legal' | 'Compliance';
  severity: 'High' | 'Medium' | 'Low';
  drrId?: string;
  title: string;
  detail: string;
  owner: string;
  raisedAt: string;
  status: 'Open' | 'Investigating' | 'Resolved';
}

export interface OtcRecoveryHandoff {
  id: string;
  drrId: string;
  obligor: string;
  daysPastDue: number;
  currency: OtcCurrency;
  exposureAmount: number;
  partnerAssigned: string;
  recourseChecked: boolean;
  insuranceClaimStatus: 'Not Applicable' | 'Notice Filed' | 'Under Assessment';
  status: 'Candidate' | 'Referred to Recovery' | 'Active Mandate';
}

export interface OtcInstitution {
  id: string;
  name: string;
  type: 'Bank / Arranger' | 'Factoring House' | 'Private Credit Fund' | 'Trade Insurer' | 'Originator / Seller';
  jurisdiction: string;
  kybStatus: 'Verified' | 'Periodic Review' | 'Pending Refresh';
  creditLimitUsd: number;
  utilizedUsd: number;
  activeDeals: number;
  rating: string;
}

export interface OtcExceptionItem {
  id: string;
  drrId: string;
  category: 'Wire Mismatch' | 'Missing Notice Ack' | 'Duplicate Invoice Alert' | 'Signature Timeout';
  severity: 'Critical' | 'Medium';
  summary: string;
  assignedTo: string;
  ageHours: number;
  status: 'Open' | 'In Remediation' | 'Cleared';
}

export interface OtcIntegration {
  id: string;
  name: string;
  type: 'Banking Rail' | 'Credit Insurance' | 'Registry & EaaS' | 'Webhook / ERP';
  endpoint: string;
  latencyMs: number;
  uptimePct: number;
  lastSync: string;
  status: 'Healthy' | 'Degraded';
}

/* ── ILLUSTRATIVE DATA ────────────────────────────────────────────────────── */

export const OTC_TRANSACTION_DISTINCTIONS: {
  type: OtcTransactionDistinction;
  title: string;
  transfersTitle: boolean;
  summary: string;
  legalNote: string;
}[] = [
  {
    type: 'Financing Against Receivable',
    title: 'Invoice Discounting / Lending',
    transfersTitle: false,
    summary: 'Advancing credit secured by a receivable pledge while the seller retains legal title.',
    legalNote: 'Requires security filing & collection waterfall agreement.',
  },
  {
    type: 'Outright Purchase & Assignment',
    title: 'True Sale Factoring',
    transfersTitle: true,
    summary: 'Purchasing the receivable outright and acquiring legal or equitable rights to debtor cash flows.',
    legalNote: 'Funding confirmation is tracked separately from legal assignment perfection.',
  },
  {
    type: 'Economic Participation',
    title: 'Sub-Participation / Risk Sharing',
    transfersTitle: false,
    summary: 'Acquiring an economic share of cash flows from the lender of record without debtor notice.',
    legalNote: 'No direct legal claim against the underlying obligor.',
  },
  {
    type: 'Position Transfer',
    title: 'Existing Position Transfer',
    transfersTitle: true,
    summary: 'Acquiring a previously funded factoring or private credit position from an incumbent investor.',
    legalNote: 'Subject to transfer restrictions and trustee/agent consent.',
  },
  {
    type: 'Bilateral OTC Liquidity',
    title: 'Negotiated OTC Block / Token',
    transfersTitle: true,
    summary: 'Off-order-book institutional execution of block strips or tokenised DRR interests.',
    legalNote: 'Token ledger transfer ≠ automatic legal transfer of receivable title.',
  },
];

export const OTC_OPPORTUNITIES: OtcOpportunity[] = [
  {
    id: 'OTC-OPP-01',
    drrId: 'DRR-88412',
    title: 'Rheinwerk Auto Tier-1 Receivables Strip',
    subtitle: '90-day non-recourse disclosed invoice strip from German OEM supplier',
    seller: 'Rheinwerk Components GmbH',
    sellerDisclosed: true,
    obligor: 'Bavaria Mobility AG',
    obligorDisclosed: true,
    sellerJurisdiction: 'Germany',
    obligorJurisdiction: 'Germany / EU',
    corridor: 'EU Core Industrial',
    industry: 'Automotive Manufacturing',
    structure: 'Non-Recourse Factoring',
    distinction: 'Outright Purchase & Assignment',
    recourseType: 'Non-Recourse',
    disclosureMode: 'Disclosed',
    currency: 'EUR',
    faceValue: 4_500_000,
    advanceRatePct: 90,
    discountRatePct: 7.8,
    discountAmount: 87_750,
    otherFeesAmount: 11_250,
    reserveHoldbackPct: 10,
    reserveHoldbackAmount: 450_000,
    netDisbursement: 3_951_000,
    indicativePriceLabel: '7.65% – 7.95% p.a.',
    tenorDays: 90,
    maturityDate: '26 Mar 2027',
    riskGrade: 'A',
    creditScore: 88,
    invoiceCount: 34,
    eaasStatus: 'Verified',
    lrmsStatus: 'Verified',
    assignmentType: 'True Sale Legal Assignment',
    insuranceStatus: 'Allianz Trade Insured (90%)',
    transferredRisks: ['Obligor insolvency risk', 'Protracted credit default (beyond 90d grace)'],
    excludedSellerRisks: ['Commercial invoice disputes', 'Credit notes & product dilution', 'Fraud or unenforceable delivery'],
    deskCounterparty: 'Standard Chartered Desk',
    minBlock: 500_000,
    availableBlock: 4_050_000,
    listedAt: '26 Dec 2026',
    status: 'Open for Quotes',
    image: 'images/market-primary.jpg',
    recommendedReason: 'Matches EU IG Industrial Mandate · Allianz Trade endorsed',
    evidence: [
      { id: 'EV-101', name: 'Batch Invoice Schedule (34 Invoices).xlsx', category: 'Commercial', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '26 Dec 2026', fileSize: '1.8 MB', hash: '0x9a4f…c21d' },
      { id: 'EV-102', name: 'Signed Delivery Proofs & ERP Match.pdf', category: 'Tax & Shipping', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '25 Dec 2026', fileSize: '6.4 MB', hash: '0x4b12…88e0' },
      { id: 'EV-103', name: 'German Law Assignment Opinion.pdf', category: 'Legal & Rights', layer: 'LRMS Legal', status: 'Verified', updatedAt: '24 Dec 2026', fileSize: '2.1 MB', hash: '0x71de…09aa' },
      { id: 'EV-104', name: 'Allianz Trade Endorsement Schedule.pdf', category: 'Insurance', layer: 'LRMS Legal', status: 'Verified', updatedAt: '24 Dec 2026', fileSize: '940 KB', hash: '0xc09b…34f1' },
    ],
  },
  {
    id: 'OTC-OPP-02',
    drrId: 'DRR-88390',
    title: 'GCC Insured Export Forfaiting Block',
    subtitle: 'Cross-border confirmed export invoices with credit insurance wrap',
    seller: 'Al Noor Industrial Exports LLC',
    sellerDisclosed: true,
    obligor: 'Gulf National Industrial PJSC',
    obligorDisclosed: true,
    sellerJurisdiction: 'UAE',
    obligorJurisdiction: 'UAE / Saudi Arabia',
    corridor: 'GCC & MENA Export',
    industry: 'Energy & Industrials',
    structure: 'Export Factoring',
    distinction: 'Outright Purchase & Assignment',
    recourseType: 'Non-Recourse',
    disclosureMode: 'Disclosed',
    currency: 'USD',
    faceValue: 3_200_000,
    advanceRatePct: 88,
    discountRatePct: 8.6,
    discountAmount: 137_600,
    otherFeesAmount: 12_800,
    reserveHoldbackPct: 12,
    reserveHoldbackAmount: 384_000,
    netDisbursement: 2_665_600,
    indicativePriceLabel: '8.40% – 8.85% p.a.',
    tenorDays: 180,
    maturityDate: '24 Jun 2027',
    riskGrade: 'BBB+',
    creditScore: 81,
    invoiceCount: 16,
    eaasStatus: 'Verified',
    lrmsStatus: 'Conditional',
    assignmentType: 'True Sale Legal Assignment',
    insuranceStatus: 'Euler Hermes Endorsed (85%)',
    transferredRisks: ['Obligor insolvency', 'Cross-border sovereign transfer delay (covered rider)'],
    excludedSellerRisks: ['Quality / specification disputes', 'Delayed bill of lading exceptions', 'Pre-shipment cancellation'],
    deskCounterparty: 'Meridian Structured Desk',
    minBlock: 500_000,
    availableBlock: 2_816_000,
    listedAt: '25 Dec 2026',
    status: 'Negotiation',
    image: 'images/hero-exchange.jpg',
    recommendedReason: 'Strong USD carry with Euler Hermes endorsement',
    evidence: [
      { id: 'EV-201', name: 'Ocean Bills of Lading & Customs Pack.pdf', category: 'Tax & Shipping', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '25 Dec 2026', fileSize: '8.2 MB', hash: '0x2d8a…7f14' },
      { id: 'EV-202', name: 'DIFC Notice of Assignment Draft.docx', category: 'Legal & Rights', layer: 'LRMS Legal', status: 'Pending', updatedAt: '26 Dec 2026', fileSize: '420 KB', hash: '0x5e11…a8bc' },
      { id: 'EV-203', name: 'Euler Hermes Policy Addendum.pdf', category: 'Insurance', layer: 'LRMS Legal', status: 'Verified', updatedAt: '23 Dec 2026', fileSize: '1.3 MB', hash: '0x993c…12de' },
    ],
  },
  {
    id: 'OTC-OPP-03',
    drrId: 'DRR-88345',
    title: 'UK Healthcare Confidential Discounting',
    subtitle: 'Confidential invoice discounting line against NHS Trust & private hospital group',
    seller: 'Anonymised Seller #UK-441',
    sellerDisclosed: false,
    obligor: 'Protected Obligor (AA- Equivalent Health Group)',
    obligorDisclosed: false,
    sellerJurisdiction: 'United Kingdom',
    obligorJurisdiction: 'United Kingdom',
    corridor: 'UK Domestic Credit',
    industry: 'Healthcare Supplies',
    structure: 'Confidential Factoring',
    distinction: 'Financing Against Receivable',
    recourseType: 'Recourse',
    disclosureMode: 'Confidential',
    currency: 'GBP',
    faceValue: 2_400_000,
    advanceRatePct: 85,
    discountRatePct: 7.4,
    discountAmount: 29_600,
    otherFeesAmount: 4_800,
    reserveHoldbackPct: 15,
    reserveHoldbackAmount: 360_000,
    netDisbursement: 2_005_600,
    indicativePriceLabel: '7.15% – 7.60% p.a.',
    tenorDays: 60,
    maturityDate: '24 Feb 2027',
    riskGrade: 'A-',
    creditScore: 86,
    invoiceCount: 68,
    eaasStatus: 'Verified',
    lrmsStatus: 'Verified',
    assignmentType: 'Security Pledge Only',
    insuranceStatus: 'Uninsured — Reserve Enhanced',
    transferredRisks: ['None — credit default remains with seller under recourse covenant'],
    excludedSellerRisks: ['Obligor non-payment', 'Dilution & NHS rebate adjustments', 'Disputes & contract termination'],
    deskCounterparty: 'Albion Trade Capital',
    minBlock: 250_000,
    availableBlock: 2_040_000,
    listedAt: '24 Dec 2026',
    status: 'Open for Quotes',
    image: 'images/market-secondary.jpg',
    recommendedReason: 'High-grade UK obligor pool · Short 60d duration',
    evidence: [
      { id: 'EV-301', name: 'Redacted NHS Remittance History (12m).pdf', category: 'Commercial', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '24 Dec 2026', fileSize: '3.0 MB', hash: '0x331f…91ba' },
      { id: 'EV-302', name: 'Companies House Fixed & Floating Charge.pdf', category: 'Legal & Rights', layer: 'LRMS Legal', status: 'Verified', updatedAt: '22 Dec 2026', fileSize: '1.1 MB', hash: '0x88ab…40ff' },
    ],
  },
  {
    id: 'OTC-OPP-04',
    drrId: 'DRR-88298',
    title: 'Benelux Steelworks Bilateral Token Block',
    subtitle: 'Off-order-book block transfer of tokenised DRR economic interests',
    seller: 'Nordic Liquidity Fund II',
    sellerDisclosed: true,
    obligor: 'Benelux Steelworks NV',
    obligorDisclosed: true,
    sellerJurisdiction: 'Luxembourg',
    obligorJurisdiction: 'Belgium / NL',
    corridor: 'Benelux Metals & Trade',
    industry: 'Metals & Commodities',
    structure: 'Bilateral Token Block',
    distinction: 'Bilateral OTC Liquidity',
    recourseType: 'Participation',
    disclosureMode: 'Selective NDA',
    currency: 'USD',
    faceValue: 2_500_000,
    advanceRatePct: 96,
    discountRatePct: 10.6,
    discountAmount: 87_500,
    otherFeesAmount: 6_250,
    reserveHoldbackPct: 4,
    reserveHoldbackAmount: 100_000,
    netDisbursement: 2_306_250,
    indicativePriceLabel: '96.35% par (10.6% YTM)',
    tenorDays: 54,
    maturityDate: '18 Feb 2027',
    riskGrade: 'A-',
    creditScore: 84,
    invoiceCount: 9,
    eaasStatus: 'Verified',
    lrmsStatus: 'Verified',
    assignmentType: 'Token Ledger Transfer',
    insuranceStatus: 'Atradius Covered (80%)',
    transferredRisks: ['Economic return participation only (subject to trustee waterfall)'],
    excludedSellerRisks: ['Seller title warranty', 'Token-to-title legal conversion outside SPV deed'],
    deskCounterparty: 'Savannah Liquidity Desk',
    minBlock: 500_000,
    availableBlock: 2_400_000,
    listedAt: '23 Dec 2026',
    status: 'Under Diligence',
    image: 'images/market-liquidation.jpg',
    evidence: [
      { id: 'EV-401', name: 'SPV Token Rights Disclosure Memo.pdf', category: 'Legal & Rights', layer: 'LRMS Legal', status: 'Verified', updatedAt: '23 Dec 2026', fileSize: '2.7 MB', hash: '0x6a9d…7e21' },
      { id: 'EV-402', name: 'Atradius Cover Confirmation.pdf', category: 'Insurance', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '21 Dec 2026', fileSize: '780 KB', hash: '0xf104…b3a9' },
    ],
  },
  {
    id: 'OTC-OPP-05',
    drrId: 'DRR-88261',
    title: 'Iberian Agri-Export Forward-Flow Batch #07',
    subtitle: 'Revolving quarterly purchase slot backed by European supermarket payables',
    seller: 'SolAgri Cooperativa S.A.',
    sellerDisclosed: true,
    obligor: 'Diversified EU Retail Pool (8 Buyers)',
    obligorDisclosed: false,
    sellerJurisdiction: 'Spain',
    obligorJurisdiction: 'Spain / France / NL',
    corridor: 'EU Agri-Food Supply',
    industry: 'Agribusiness & Food',
    structure: 'Forward-Flow Programme',
    distinction: 'Outright Purchase & Assignment',
    recourseType: 'Limited Recourse',
    disclosureMode: 'Selective NDA',
    currency: 'EUR',
    faceValue: 1_850_000,
    advanceRatePct: 90,
    discountRatePct: 8.1,
    discountAmount: 37_000,
    otherFeesAmount: 9_250,
    reserveHoldbackPct: 10,
    reserveHoldbackAmount: 185_000,
    netDisbursement: 1_618_750,
    indicativePriceLabel: '7.90% – 8.35% p.a.',
    tenorDays: 75,
    maturityDate: '11 Mar 2027',
    riskGrade: 'BBB+',
    creditScore: 79,
    invoiceCount: 112,
    eaasStatus: 'Verified',
    lrmsStatus: 'In Review',
    assignmentType: 'Equitable Assignment',
    insuranceStatus: 'Allianz Trade Insured (90%)',
    transferredRisks: ['Obligor insolvency above 2% first-loss reserve'],
    excludedSellerRisks: ['Perishable spoilage credit notes', 'Shelf-life rejection disputes', 'Dilution above 4%'],
    deskCounterparty: 'Iberia Credit Partners',
    minBlock: 300_000,
    availableBlock: 1_665_000,
    listedAt: '22 Dec 2026',
    status: 'Open for Quotes',
    image: 'images/asset-agri.jpg',
    evidence: [
      { id: 'EV-501', name: 'Batch #07 Dilution Tape (24m History).csv', category: 'Commercial', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '22 Dec 2026', fileSize: '4.1 MB', hash: '0x12cf…d8e2' },
      { id: 'EV-502', name: 'Spanish Ley 5/2015 Assignment Checklist.pdf', category: 'Legal & Rights', layer: 'LRMS Legal', status: 'Pending', updatedAt: '25 Dec 2026', fileSize: '1.5 MB', hash: '0x7c8e…20f1' },
    ],
  },
  {
    id: 'OTC-OPP-06',
    drrId: 'DRR-88210',
    title: 'Sub-Saharan FMCG Revolving Recourse Pool',
    subtitle: 'Short-tenor recourse factoring line secured by modern retail receivables',
    seller: 'Horizon Distribution Holdings',
    sellerDisclosed: true,
    obligor: 'Metro Supermarket Holdings',
    obligorDisclosed: true,
    sellerJurisdiction: 'South Africa',
    obligorJurisdiction: 'South Africa',
    corridor: 'Sub-Saharan Africa',
    industry: 'FMCG & Retail',
    structure: 'Recourse Factoring',
    distinction: 'Financing Against Receivable',
    recourseType: 'Recourse',
    disclosureMode: 'Disclosed',
    currency: 'USD',
    faceValue: 1_500_000,
    advanceRatePct: 82,
    discountRatePct: 11.4,
    discountAmount: 21_375,
    otherFeesAmount: 7_500,
    reserveHoldbackPct: 18,
    reserveHoldbackAmount: 270_000,
    netDisbursement: 1_201_125,
    indicativePriceLabel: '11.20% – 11.75% p.a.',
    tenorDays: 45,
    maturityDate: '09 Feb 2027',
    riskGrade: 'BBB',
    creditScore: 73,
    invoiceCount: 44,
    eaasStatus: 'Verified',
    lrmsStatus: 'Verified',
    assignmentType: 'Security Pledge Only',
    insuranceStatus: 'Uninsured — Reserve Enhanced',
    transferredRisks: ['None — full seller recourse upon obligor non-payment past 30d grace'],
    excludedSellerRisks: ['All obligor credit risk', 'Returns & promotional rebates', 'FX convertibility delays'],
    deskCounterparty: 'Horizon Credit OTC',
    minBlock: 250_000,
    availableBlock: 1_230_000,
    listedAt: '21 Dec 2026',
    status: 'Open for Quotes',
    image: 'images/market-recovery.jpg',
    evidence: [
      { id: 'EV-601', name: 'Retailer Electronic POD Reconciliation.pdf', category: 'Commercial', layer: 'EaaS Evidence', status: 'Verified', updatedAt: '21 Dec 2026', fileSize: '5.5 MB', hash: '0xaa11…66cd' },
      { id: 'EV-602', name: 'SA Cession in Securitatem Debiti Deed.pdf', category: 'Legal & Rights', layer: 'LRMS Legal', status: 'Verified', updatedAt: '20 Dec 2026', fileSize: '1.9 MB', hash: '0xbe20…f901' },
    ],
  },
];

export const OTC_PRODUCTS: OtcProduct[] = [
  {
    id: 'PRD-01',
    name: 'Non-Recourse Factoring',
    distinction: 'Outright Purchase & Assignment',
    recourse: 'Non-Recourse',
    disclosure: 'Disclosed',
    typicalAdvance: '85% – 92%',
    typicalTenor: '30 – 120d',
    legalBasis: 'True sale deed + debtor notice',
    settlementRail: 'SEPA / SWIFT / Escrow',
    eligibilitySummary: 'IG/sub-IG obligors, optional credit insurance wrap, commercial dilution excluded.',
    activeVolumeUsd: 68_400_000,
    status: 'Active',
  },
  {
    id: 'PRD-02',
    name: 'Recourse Factoring',
    distinction: 'Financing Against Receivable',
    recourse: 'Recourse',
    disclosure: 'Disclosed',
    typicalAdvance: '80% – 85%',
    typicalTenor: '30 – 90d',
    legalBasis: 'Assignment with repurchase covenant',
    settlementRail: 'SEPA / Fedwire / CHAPS',
    eligibilitySummary: 'Verified seller balance sheet, reserve holdback 15%–20%, monthly dilution audit.',
    activeVolumeUsd: 34_200_000,
    status: 'Active',
  },
  {
    id: 'PRD-03',
    name: 'Confidential Factoring / Invoice Discounting',
    distinction: 'Financing Against Receivable',
    recourse: 'Recourse',
    disclosure: 'Confidential',
    typicalAdvance: '75% – 85%',
    typicalTenor: '30 – 90d',
    legalBasis: 'Undisclosed equitable assignment + control acct',
    settlementRail: 'Trust Collection Account',
    eligibilitySummary: 'Strong seller governance, direct ERP feed, no debtor notice unless trigger breached.',
    activeVolumeUsd: 26_800_000,
    status: 'Active',
  },
  {
    id: 'PRD-04',
    name: 'Export & Cross-Border Factoring',
    distinction: 'Outright Purchase & Assignment',
    recourse: 'Non-Recourse',
    disclosure: 'Disclosed',
    typicalAdvance: '80% – 90%',
    typicalTenor: '60 – 180d',
    legalBasis: 'Dual-jurisdiction assignment opinion',
    settlementRail: 'SWIFT MT103 Escrow',
    eligibilitySummary: 'Ocean B/L or airway bill proof, trade credit insurer endorsement required.',
    activeVolumeUsd: 41_900_000,
    status: 'Active',
  },
  {
    id: 'PRD-05',
    name: 'Forward-Flow & Bulk Portfolio Acquisition',
    distinction: 'Outright Purchase & Assignment',
    recourse: 'Limited Recourse',
    disclosure: 'Selective NDA',
    typicalAdvance: '85% – 92%',
    typicalTenor: 'Revolving 12–36m',
    legalBasis: 'Master purchase agreement + batch schedules',
    settlementRail: 'Batch SEPA / SWIFT',
    eligibilitySummary: 'Automated eligibility tapes, obligor concentration cap ≤ 15%, monthly replenishment.',
    activeVolumeUsd: 52_600_000,
    status: 'Active',
  },
  {
    id: 'PRD-06',
    name: 'Bilateral Tokenised DRR Block OTC',
    distinction: 'Bilateral OTC Liquidity',
    recourse: 'Participation',
    disclosure: 'Selective NDA',
    typicalAdvance: '94% – 98% par',
    typicalTenor: '15 – 120d',
    legalBasis: 'SPV participation deed + registry ledger transfer',
    settlementRail: 'T+0 Wallet DvP / Escrow',
    eligibilitySummary: 'Whitelisted institutional wallets only; legal rights follow underlying SPV deed.',
    activeVolumeUsd: 19_500_000,
    status: 'Pilot',
  },
];

export const OTC_MANDATES: OtcMandate[] = [
  {
    id: 'MND-OTC-01',
    name: 'EU IG Industrial Receivables Mandate',
    structures: ['Non-Recourse Factoring', 'Confidential Factoring'],
    corridors: ['Germany', 'Netherlands', 'France', 'Benelux'],
    currencies: ['EUR', 'USD'],
    minTicketUsd: 500_000,
    maxTicketUsd: 8_000_000,
    maxSingleObligorPct: 18,
    minRiskGrade: 'BBB+',
    minAdvanceFloor: '≤ 90%',
    targetYield: '7.5% – 8.5%',
    insuranceRequired: true,
    remainingCapacityUsd: 14_200_000,
    totalLimitUsd: 40_000_000,
    status: 'Active',
  },
  {
    id: 'MND-OTC-02',
    name: 'GCC Insured Export Carry Programme',
    structures: ['Export Factoring', 'Bilateral Token Block'],
    corridors: ['UAE', 'Saudi Arabia', 'Oman'],
    currencies: ['USD'],
    minTicketUsd: 500_000,
    maxTicketUsd: 5_000_000,
    maxSingleObligorPct: 15,
    minRiskGrade: 'BBB',
    minAdvanceFloor: '≤ 88%',
    targetYield: '8.3% – 9.6%',
    insuranceRequired: true,
    remainingCapacityUsd: 3_400_000,
    totalLimitUsd: 25_000_000,
    status: 'Near Limit',
  },
  {
    id: 'MND-OTC-03',
    name: 'UK & Iberia Short-Tenor Supply Chain',
    structures: ['Recourse Factoring', 'Forward-Flow Programme'],
    corridors: ['United Kingdom', 'Spain', 'Portugal'],
    currencies: ['GBP', 'EUR'],
    minTicketUsd: 250_000,
    maxTicketUsd: 3_500_000,
    maxSingleObligorPct: 12,
    minRiskGrade: 'BBB+',
    minAdvanceFloor: '≤ 85%',
    targetYield: '7.4% – 8.9%',
    insuranceRequired: false,
    remainingCapacityUsd: 18_750_000,
    totalLimitUsd: 30_000_000,
    status: 'Active',
  },
];

export const INITIAL_OTC_DILIGENCE: OtcDiligenceItem[] = [
  { id: 'DD-01', drrId: 'DRR-88412', dealTitle: 'Rheinwerk Auto Strip', layer: 'EaaS Evidence', requirement: '34-invoice ERP hash match & delivery proof sampling', owner: 'EaaS Verification', dueDate: '27 Dec 2026', severity: 'Critical', status: 'Verified' },
  { id: 'DD-02', drrId: 'DRR-88412', dealTitle: 'Rheinwerk Auto Strip', layer: 'LRMS Legal', requirement: 'German law true-sale perfection & anti-assignment check', owner: 'Legal Counsel', dueDate: '27 Dec 2026', severity: 'Critical', status: 'Verified' },
  { id: 'DD-03', drrId: 'DRR-88390', dealTitle: 'GCC Export Forfaiting', layer: 'LRMS Legal', requirement: 'DIFC Notice of Assignment countersignature', owner: 'External Counsel', dueDate: '29 Dec 2026', severity: 'Critical', status: 'Open' },
  { id: 'DD-04', drrId: 'DRR-88390', dealTitle: 'GCC Export Forfaiting', layer: 'Insurance & Tax', requirement: 'Confirm Euler Hermes first-loss & waiting period rider', owner: 'Underwriting', dueDate: '28 Dec 2026', severity: 'Standard', status: 'In Review' },
  { id: 'DD-05', drrId: 'DRR-88345', dealTitle: 'UK Healthcare Confidential', layer: 'Credit & AML', requirement: 'Verify seller tax clearance & HMRC arrears attestation', owner: 'Compliance Desk', dueDate: '30 Dec 2026', severity: 'Standard', status: 'In Review' },
  { id: 'DD-06', drrId: 'DRR-88261', dealTitle: 'Iberian Agri Forward-Flow', layer: 'EaaS Evidence', requirement: '24-month dilution & credit-note aging stress test', owner: 'Risk Analytics', dueDate: '28 Dec 2026', severity: 'Critical', status: 'Verified' },
];

export const INITIAL_OTC_RFQS: OtcRfqRecord[] = [
  {
    id: 'RFQ-5104',
    drrId: 'DRR-88412',
    title: 'Rheinwerk Auto Tier-1 Receivables Strip',
    structure: 'Non-Recourse Factoring',
    distinction: 'Outright Purchase & Assignment',
    currency: 'EUR',
    notional: 2_500_000,
    targetAdvancePct: 90,
    targetDiscount: '7.75% p.a.',
    counterpartyPool: 'Standard Chartered Desk, Deutsche Trade Desk',
    quoteCount: 2,
    bestQuoteType: 'Firm',
    bestPriceLabel: '7.80% p.a. · 90% adv',
    expiry: '27 Dec · 17:00 UTC',
    status: 'Quotes Ready',
    notes: 'Subject to Allianz Trade endorsement schedule confirming Horizon Credit Fund as loss payee.',
  },
  {
    id: 'RFQ-5099',
    drrId: 'DRR-88390',
    title: 'GCC Insured Export Forfaiting Block',
    structure: 'Export Factoring',
    distinction: 'Outright Purchase & Assignment',
    currency: 'USD',
    notional: 1_800_000,
    targetAdvancePct: 88,
    targetDiscount: '8.50% p.a.',
    counterpartyPool: 'Meridian Structured Desk',
    quoteCount: 1,
    bestQuoteType: 'Indicative',
    bestPriceLabel: '8.65% p.a. · 88% adv',
    expiry: '28 Dec · 12:00 UTC',
    status: 'Negotiation',
    notes: 'Awaiting firm quote pending DIFC notice draft sign-off.',
  },
  {
    id: 'RFQ-5092',
    drrId: 'DRR-88298',
    title: 'Benelux Steelworks Bilateral Token Block',
    structure: 'Bilateral Token Block',
    distinction: 'Bilateral OTC Liquidity',
    currency: 'USD',
    notional: 1_000_000,
    targetAdvancePct: 96,
    targetDiscount: '96.30% par',
    counterpartyPool: 'Savannah Liquidity Desk',
    quoteCount: 1,
    bestQuoteType: 'Firm',
    bestPriceLabel: '96.40% par',
    expiry: '26 Dec · 20:00 UTC',
    status: 'Approved',
    notes: 'Wallet whitelist confirmed; ready for DvP instruction.',
  },
];

export const INITIAL_OTC_QUOTES: OtcQuote[] = [
  {
    id: 'QT-901',
    rfqId: 'RFQ-5104',
    dealer: 'Standard Chartered Desk',
    quoteType: 'Firm',
    advanceRatePct: 90,
    discountRatePct: 7.8,
    feesAmount: 6_250,
    reservePct: 10,
    currency: 'EUR',
    netProceeds: 2_195_000,
    recourse: 'Non-Recourse',
    validUntil: '27 Dec · 16:00 UTC',
    conditions: 'Allianz Trade loss-payee rider effective at closing.',
    status: 'Active',
  },
  {
    id: 'QT-902',
    rfqId: 'RFQ-5104',
    dealer: 'Deutsche Trade Desk',
    quoteType: 'Indicative',
    advanceRatePct: 88,
    discountRatePct: 7.65,
    feesAmount: 7_500,
    reservePct: 12,
    currency: 'EUR',
    netProceeds: 2_150_400,
    recourse: 'Non-Recourse',
    validUntil: '27 Dec · 19:00 UTC',
    conditions: 'Subject to final credit committee check on Bavaria Mobility exposure.',
    status: 'Active',
  },
  {
    id: 'QT-903',
    rfqId: 'RFQ-5099',
    dealer: 'Meridian Structured Desk',
    quoteType: 'Indicative',
    advanceRatePct: 88,
    discountRatePct: 8.65,
    feesAmount: 8_400,
    reservePct: 12,
    currency: 'USD',
    netProceeds: 1_517_800,
    recourse: 'Non-Recourse',
    validUntil: '28 Dec · 10:00 UTC',
    conditions: 'Indicative only — firm pricing upon signed DIFC notice.',
    status: 'Active',
  },
];

export const INITIAL_OTC_NEGOTIATIONS: OtcNegotiationRoom[] = [
  {
    id: 'NEG-301',
    drrId: 'DRR-88412',
    title: 'Rheinwerk Auto Tier-1 Strip',
    counterparty: 'Standard Chartered Desk',
    structure: 'Non-Recourse Factoring',
    currency: 'EUR',
    faceValue: 2_500_000,
    currentVersion: 2,
    status: 'Counteroffer Pending',
    versions: [
      { version: 1, author: 'Horizon Credit Fund', timestamp: '25 Dec · 11:20', advanceRatePct: 90, discountRatePct: 7.75, feesAmount: 5_000, reservePct: 10, recourse: 'Non-Recourse', note: 'Initial bilateral bid conditional on 90% insurance.' },
      { version: 2, author: 'Standard Chartered Desk', timestamp: '26 Dec · 09:40', advanceRatePct: 90, discountRatePct: 7.8, feesAmount: 6_250, reservePct: 10, recourse: 'Non-Recourse', note: 'Countered +5 bps on discount rate to cover notice agent cost.' },
    ],
    messages: [
      { id: 'M-1', scope: 'external', sender: 'Standard Chartered Desk', role: 'Structuring Desk', timestamp: '26 Dec · 09:42', body: 'Allianz Trade confirmed loss-payee endorsement turnaround within 24 hours. Our firm quote holds until 16:00 UTC tomorrow.' },
      { id: 'M-2', scope: 'internal', sender: 'Elena Vance', role: 'Head of Trade Credit', timestamp: '26 Dec · 10:05', body: 'Internal note: 7.80% clears our 7.50% EU IG hurdle by 30 bps. Recommend accepting if legal signs off on anti-assignment carve-out.' },
    ],
  },
  {
    id: 'NEG-302',
    drrId: 'DRR-88390',
    title: 'GCC Export Forfaiting Block',
    counterparty: 'Meridian Structured Desk',
    structure: 'Export Factoring',
    currency: 'USD',
    faceValue: 1_800_000,
    currentVersion: 1,
    status: 'Near Term Sheet',
    versions: [
      { version: 1, author: 'Meridian Structured Desk', timestamp: '25 Dec · 15:10', advanceRatePct: 88, discountRatePct: 8.65, feesAmount: 8_400, reservePct: 12, recourse: 'Non-Recourse', note: 'Indicative term sheet with 12% reserve holdback.' },
    ],
    messages: [
      { id: 'M-3', scope: 'external', sender: 'Meridian Structured Desk', role: 'Trade Distribution', timestamp: '25 Dec · 15:12', body: 'DIFC counsel reviewing final assignment notice language.' },
    ],
  },
];

export const INITIAL_OTC_STRUCTURING: OtcStructuringProposal[] = [
  {
    id: 'STR-201',
    drrId: 'DRR-88261',
    title: 'Iberian Agri-Export Batch #07',
    baseStructure: 'Forward-Flow Programme',
    proposedStructure: 'Senior 85% / Seller 15% First-Loss Tranche',
    seniorAdvancePct: 85,
    sellerHoldbackPct: 15,
    insuranceWrap: 'Allianz Trade (90% above 2% deductible)',
    recourseCarveOuts: 'Perishable spoilage & shelf-life credit notes remain seller recourse',
    expectedYield: '8.15% p.a.',
    status: 'Under Legal Review',
  },
  {
    id: 'STR-202',
    drrId: 'DRR-88298',
    title: 'Benelux Steelworks Token Block',
    baseStructure: 'Bilateral Token Block',
    proposedStructure: 'Economic Sub-Participation via Lux SPV Compartment B',
    seniorAdvancePct: 96,
    sellerHoldbackPct: 4,
    insuranceWrap: 'Atradius 80% Pool Policy',
    recourseCarveOuts: 'No seller credit recourse; title warranty retained by SPV',
    expectedYield: '10.60% YTM',
    status: 'Approved',
  },
];

export const INITIAL_OTC_APPROVALS: OtcApprovalPack[] = [
  {
    id: 'APR-701',
    drrId: 'DRR-88412',
    title: 'Rheinwerk Auto Tier-1 Strip',
    counterparty: 'Standard Chartered Desk',
    currency: 'EUR',
    exposureAmount: 2_250_000,
    structure: 'Non-Recourse Factoring',
    maker: 'Marcus Chen',
    creditCheck: 'Approved',
    riskCheck: 'Approved',
    legalCheck: 'Approved',
    complianceCheck: 'Approved',
    icDecision: 'Pending Decision',
    conditions: 'Allianz Trade endorsement filed before wire release.',
  },
  {
    id: 'APR-702',
    drrId: 'DRR-88390',
    title: 'GCC Export Forfaiting Block',
    counterparty: 'Meridian Structured Desk',
    currency: 'USD',
    exposureAmount: 1_584_000,
    structure: 'Export Factoring',
    maker: 'Priya Nair',
    creditCheck: 'Approved',
    riskCheck: 'Escalated',
    legalCheck: 'Conditioned',
    complianceCheck: 'Approved',
    icDecision: 'Pending Decision',
    conditions: 'GCC corridor currently at 86% limit; requires IC waiver + signed DIFC notice.',
  },
  {
    id: 'APR-703',
    drrId: 'DRR-88298',
    title: 'Benelux Steelworks Token Block',
    counterparty: 'Savannah Liquidity Desk',
    currency: 'USD',
    exposureAmount: 964_000,
    structure: 'Bilateral Token Block',
    maker: 'Elena Vance',
    creditCheck: 'Approved',
    riskCheck: 'Approved',
    legalCheck: 'Approved',
    complianceCheck: 'Approved',
    icDecision: 'Approved',
    conditions: 'Clears via whitelisted custody wallet DvP.',
  },
];

export const INITIAL_OTC_ACQUISITIONS: OtcAcquisition[] = [
  {
    id: 'ACQ-401',
    drrId: 'DRR-88298',
    title: 'Benelux Steelworks Bilateral Block',
    seller: 'Nordic Liquidity Fund II',
    obligor: 'Benelux Steelworks NV',
    currency: 'USD',
    faceValue: 1_000_000,
    purchasePrice: 964_000,
    structure: 'Bilateral Token Block',
    distinction: 'Bilateral OTC Liquidity',
    acquisitionStatus: 'In Closing',
    assignmentStatus: 'Deed Executed',
    perfectionStatus: 'Filing Submitted',
    fundingStatus: 'Funding Confirmed',
    legalOwnershipStatus: 'Equitable Title',
    closingDate: '27 Dec 2026',
  },
  {
    id: 'ACQ-402',
    drrId: 'DRR-88412',
    title: 'Rheinwerk Auto Strip (Tranche A)',
    seller: 'Rheinwerk Components GmbH',
    obligor: 'Bavaria Mobility AG',
    currency: 'EUR',
    faceValue: 2_500_000,
    purchasePrice: 2_195_000,
    structure: 'Non-Recourse Factoring',
    distinction: 'Outright Purchase & Assignment',
    acquisitionStatus: 'Committed',
    assignmentStatus: 'Pending Deed',
    perfectionStatus: 'Unperfected',
    fundingStatus: 'Awaiting CP',
    legalOwnershipStatus: 'Pending Transfer',
    closingDate: '29 Dec 2026',
  },
  {
    id: 'ACQ-403',
    drrId: 'DRR-87910',
    title: 'Nordic Marine Logistics Invoices',
    seller: 'Kattegat Shipping ApS',
    obligor: 'Baltic Freight Terminal AS',
    currency: 'EUR',
    faceValue: 1_750_000,
    purchasePrice: 1_531_250,
    structure: 'Non-Recourse Factoring',
    distinction: 'Outright Purchase & Assignment',
    acquisitionStatus: 'Completed',
    assignmentStatus: 'Perfected',
    perfectionStatus: 'Registered & Perfected',
    fundingStatus: 'Funding Confirmed',
    legalOwnershipStatus: 'Legal Title Updated',
    closingDate: '12 Dec 2026',
  },
];

export const OTC_PORTFOLIO_PROGRAMMES: OtcPortfolioProgramme[] = [
  {
    id: 'PRG-101',
    name: 'Iberian Agri-Export Forward-Flow',
    originator: 'SolAgri Cooperativa S.A.',
    programmeType: 'Forward-Flow',
    currency: 'EUR',
    committedLimit: 15_000_000,
    drawnAmount: 9_850_000,
    batchCount: 7,
    eligibleInvoices: 742,
    rejectedInvoices: 14,
    concentrationLimitPct: 15,
    currentMaxObligorPct: 11.4,
    nextReplenishment: '04 Jan 2027',
    status: 'Active',
  },
  {
    id: 'PRG-102',
    name: 'UK Healthcare Revolving Discounting',
    originator: 'MedLine Supply Ltd',
    programmeType: 'Revolving Facility',
    currency: 'GBP',
    committedLimit: 10_000_000,
    drawnAmount: 6_400_000,
    batchCount: 12,
    eligibleInvoices: 1_104,
    rejectedInvoices: 6,
    concentrationLimitPct: 20,
    currentMaxObligorPct: 16.2,
    nextReplenishment: '02 Jan 2027',
    status: 'Batch Review',
  },
  {
    id: 'PRG-103',
    name: 'DACH Tier-2 Auto Bulk Purchase #4',
    originator: 'Mittelstand Trade Pool',
    programmeType: 'Bulk Portfolio',
    currency: 'EUR',
    committedLimit: 12_000_000,
    drawnAmount: 11_120_000,
    batchCount: 4,
    eligibleInvoices: 318,
    rejectedInvoices: 9,
    concentrationLimitPct: 12,
    currentMaxObligorPct: 10.8,
    nextReplenishment: '15 Jan 2027',
    status: 'Active',
  },
];

export const INITIAL_OTC_CONTRACTS: OtcContractRecord[] = [
  { id: 'CNT-801', drrId: 'DRR-88412', document: 'Master Non-Recourse Factoring Agreement', type: 'Master Factoring Agreement', counterparty: 'Rheinwerk Components GmbH', signatoriesDone: 1, signatoriesRequired: 2, effectiveDate: 'Pending', governingLaw: 'German Law', status: 'Partially Signed' },
  { id: 'CNT-802', drrId: 'DRR-88412', document: 'True Sale Deed of Assignment (Batch #12)', type: 'Deed of Assignment', counterparty: 'Standard Chartered Desk', signatoriesDone: 0, signatoriesRequired: 2, effectiveDate: 'Pending', governingLaw: 'German Law', status: 'Awaiting Signature' },
  { id: 'CNT-803', drrId: 'DRR-88390', document: 'DIFC Notice of Assignment', type: 'Notice of Assignment', counterparty: 'Gulf National Industrial PJSC', signatoriesDone: 0, signatoriesRequired: 2, effectiveDate: 'Draft', governingLaw: 'DIFC Law', status: 'Draft' },
  { id: 'CNT-804', drrId: 'DRR-88298', document: 'SPV Sub-Participation Deed', type: 'Sub-Participation Deed', counterparty: 'Nordic Liquidity Fund II', signatoriesDone: 2, signatoriesRequired: 2, effectiveDate: '26 Dec 2026', governingLaw: 'Luxembourg Law', status: 'Effective' },
  { id: 'CNT-805', drrId: 'DRR-87910', document: 'Allianz Trade Loss-Payee Endorsement', type: 'Insurance Endorsement', counterparty: 'Allianz Trade SA', signatoriesDone: 2, signatoriesRequired: 2, effectiveDate: '12 Dec 2026', governingLaw: 'French Law', status: 'Effective' },
];

export const INITIAL_OTC_FUNDING: OtcFundingInstruction[] = [
  { id: 'FND-601', drrId: 'DRR-88412', beneficiary: 'Rheinwerk Components GmbH', rail: 'SEPA Instant', currency: 'EUR', grossAdvance: 2_250_000, deductedDiscount: 48_750, deductedFees: 6_250, netWireAmount: 2_195_000, valueDate: '29 Dec 2026', maker: 'Marcus Chen', cpCleared: true, status: 'Awaiting Authorization' },
  { id: 'FND-602', drrId: 'DRR-88390', beneficiary: 'Al Noor Industrial Exports LLC', rail: 'SWIFT MT103', currency: 'USD', grossAdvance: 1_584_000, deductedDiscount: 68_800, deductedFees: 8_400, netWireAmount: 1_506_800, valueDate: '30 Dec 2026', maker: 'Priya Nair', cpCleared: false, status: 'Awaiting CP' },
  { id: 'FND-603', drrId: 'DRR-88298', beneficiary: 'Nordic Liquidity Fund II', rail: 'Escrow DvP', currency: 'USD', grossAdvance: 964_000, deductedDiscount: 0, deductedFees: 1_200, netWireAmount: 962_800, valueDate: '26 Dec 2026', maker: 'Elena Vance', checker: 'David Okonkwo', cpCleared: true, status: 'Funding Confirmed' },
];

export const INITIAL_OTC_COLLECTIONS: OtcCollectionRecord[] = [
  { id: 'COL-301', drrId: 'DRR-87910', obligor: 'Baltic Freight Terminal AS', currency: 'EUR', expectedAmount: 650_000, receivedAmount: 650_000, principalAllocated: 568_750, discountEarned: 16_250, reserveCredited: 65_000, valueDate: '24 Dec 2026', paymentRef: 'SEPA-2612-8841', varianceType: 'None', status: 'Reconciled' },
  { id: 'COL-302', drrId: 'DRR-88261', obligor: 'Carrefour Iberia S.A.', currency: 'EUR', expectedAmount: 420_000, receivedAmount: 403_200, principalAllocated: 378_000, discountEarned: 9_400, reserveCredited: 15_800, valueDate: '23 Dec 2026', paymentRef: 'SEPA-2312-4420', varianceType: 'Commercial Dilution', status: 'Disputed' },
  { id: 'COL-303', drrId: 'DRR-88345', obligor: 'Protected Obligor (#UK-441)', currency: 'GBP', expectedAmount: 310_000, receivedAmount: 310_000, principalAllocated: 263_500, discountEarned: 6_100, reserveCredited: 40_400, valueDate: '26 Dec 2026', paymentRef: 'CHAPS-2612-009', varianceType: 'None', status: 'Unallocated' },
];

export const OTC_SETTLEMENT_LEDGER: OtcSettlementRow[] = [
  { id: 'STL-901', drrId: 'DRR-88298', counterparty: 'Nordic Liquidity Fund II', leg: 'Purchase Consideration', currency: 'USD', expected: 964_000, settled: 964_000, variance: 0, rail: 'Escrow DvP', settledAt: '26 Dec 2026', status: 'Matched' },
  { id: 'STL-902', drrId: 'DRR-87910', counterparty: 'Baltic Freight Terminal AS', leg: 'Collection Sweep', currency: 'EUR', expected: 650_000, settled: 650_000, variance: 0, rail: 'SEPA', settledAt: '24 Dec 2026', status: 'Matched' },
  { id: 'STL-903', drrId: 'DRR-88261', counterparty: 'SolAgri Cooperativa S.A.', leg: 'Collection Sweep', currency: 'EUR', expected: 420_000, settled: 403_200, variance: -16_800, rail: 'SEPA', settledAt: '23 Dec 2026', status: 'Exception' },
  { id: 'STL-904', drrId: 'DRR-87910', counterparty: 'Kattegat Shipping ApS', leg: 'Reserve Release', currency: 'EUR', expected: 65_000, settled: 0, variance: -65_000, rail: 'SEPA', settledAt: 'Scheduled 28 Dec', status: 'Pending Value' },
];

export const INITIAL_OTC_FEES_RESERVES: OtcFeeReserveRow[] = [
  { id: 'FR-201', drrId: 'DRR-87910', title: 'Nordic Marine Logistics', currency: 'EUR', discountAccrued: 43_750, servicingFee: 3_500, setupFee: 4_500, reserveHeld: 175_000, reserveReleasable: 65_000, releaseCondition: 'Partial batch settled · clean audit', status: 'Eligible for Release' },
  { id: 'FR-202', drrId: 'DRR-88261', title: 'Iberian Agri Forward-Flow #07', currency: 'EUR', discountAccrued: 37_000, servicingFee: 4_250, setupFee: 5_000, reserveHeld: 185_000, reserveReleasable: 0, releaseCondition: 'Held pending €16.8K dilution credit note review', status: 'Held in Escrow' },
  { id: 'FR-203', drrId: 'DRR-88298', title: 'Benelux Steelworks Block', currency: 'USD', discountAccrued: 87_500, servicingFee: 1_200, setupFee: 5_050, reserveHeld: 100_000, reserveReleasable: 0, releaseCondition: 'Maturity release on 18 Feb 2027', status: 'Held in Escrow' },
];

export const INITIAL_OTC_RECOURSE_CLAIMS: OtcRecourseClaim[] = [
  {
    id: 'REC-101',
    drrId: 'DRR-88261',
    seller: 'SolAgri Cooperativa S.A.',
    originalRecourse: 'Limited Recourse',
    triggerCategory: 'Commercial Dilution / Credit Note',
    currency: 'EUR',
    claimedAmount: 16_800,
    eligibleForRecourse: true,
    rationale: 'Short-pay caused by perishable-goods credit note issued post-assignment; commercial dilution is explicitly excluded from credit risk transfer.',
    filedAt: '24 Dec 2026',
    status: 'Under Review',
  },
  {
    id: 'REC-102',
    drrId: 'DRR-87804',
    seller: 'Helvetia Tech Supply AG',
    originalRecourse: 'Non-Recourse',
    triggerCategory: 'Obligor Non-Payment (Credit)',
    currency: 'EUR',
    claimedAmount: 145_000,
    eligibleForRecourse: false,
    rationale: 'Overdue invoice stems solely from obligor financial distress with zero dispute or dilution. Under true-sale non-recourse terms, credit risk stays with buyer/insurer — not seller repurchase.',
    filedAt: '19 Dec 2026',
    status: 'Denied — Credit Risk Absorbed',
  },
  {
    id: 'REC-103',
    drrId: 'DRR-88210',
    seller: 'Horizon Distribution Holdings',
    originalRecourse: 'Recourse',
    triggerCategory: 'Unresolved Dispute',
    currency: 'USD',
    claimedAmount: 38_500,
    eligibleForRecourse: true,
    rationale: 'Full recourse facility; invoice disputed beyond 30-day cure period triggers seller repurchase clause.',
    filedAt: '21 Dec 2026',
    status: 'Approved Claim',
  },
];

export const OTC_ACQUIRED_ASSETS: OtcAcquiredAsset[] = [
  { id: 'AST-01', drrId: 'DRR-87910', title: 'Nordic Marine Logistics Strip', obligor: 'Baltic Freight Terminal AS', corridor: 'Nordics', structure: 'Non-Recourse Factoring', currency: 'EUR', faceValue: 1_750_000, costBasis: 1_531_250, reserveHeld: 175_000, daysToMaturity: 22, maturityDate: '17 Jan 2027', perfection: 'Perfected', health: 'Performing', yieldPct: 7.9 },
  { id: 'AST-02', drrId: 'DRR-88298', title: 'Benelux Steelworks Token Block', obligor: 'Benelux Steelworks NV', corridor: 'Benelux', structure: 'Bilateral Token Block', currency: 'USD', faceValue: 1_000_000, costBasis: 964_000, reserveHeld: 100_000, daysToMaturity: 54, maturityDate: '18 Feb 2027', perfection: 'Sub-Participation', health: 'Performing', yieldPct: 10.6 },
  { id: 'AST-03', drrId: 'DRR-88261', title: 'Iberian Agri Forward-Flow #07', obligor: 'Carrefour Iberia Pool', corridor: 'Iberia', structure: 'Forward-Flow Programme', currency: 'EUR', faceValue: 1_850_000, costBasis: 1_618_750, reserveHeld: 185_000, daysToMaturity: 75, maturityDate: '11 Mar 2027', perfection: 'Equitable', health: 'Watchlist', yieldPct: 8.15 },
  { id: 'AST-04', drrId: 'DRR-87804', title: 'Helvetia Precision Tooling', obligor: 'Alpen Industrial GmbH', corridor: 'DACH', structure: 'Non-Recourse Factoring', currency: 'EUR', faceValue: 640_000, costBasis: 562_000, reserveHeld: 64_000, daysToMaturity: -18, maturityDate: '08 Dec 2026', perfection: 'Perfected', health: 'Past Due', yieldPct: 0 },
];

export const OTC_EXPOSURE_LIMITS: OtcExposureLimit[] = [
  { dimension: 'EU Core Industrial', category: 'Jurisdiction', usedUsd: 25_800_000, limitUsd: 40_000_000, status: 'Within Limit' },
  { dimension: 'GCC & MENA Export', category: 'Jurisdiction', usedUsd: 21_600_000, limitUsd: 25_000_000, status: 'Near Cap' },
  { dimension: 'Bavaria Mobility AG', category: 'Obligor', usedUsd: 4_905_000, limitUsd: 6_000_000, status: 'Near Cap' },
  { dimension: 'Automotive Manufacturing', category: 'Industry', usedUsd: 16_200_000, limitUsd: 28_000_000, status: 'Within Limit' },
  { dimension: 'Non-Recourse Factoring', category: 'Product', usedUsd: 38_400_000, limitUsd: 55_000_000, status: 'Within Limit' },
  { dimension: 'Bilateral Tokenised OTC', category: 'Product', usedUsd: 6_800_000, limitUsd: 10_000_000, status: 'Within Limit' },
];

export const INITIAL_OTC_ALERTS: OtcSurveillanceAlert[] = [
  { id: 'ALT-01', domain: 'Risk', severity: 'High', drrId: 'DRR-87804', title: 'Obligor 18 Days Past Due — Insurance Grace Window', detail: 'Alpen Industrial GmbH unpaid invoice enters Euler Hermes notification window in 12 days.', owner: 'Risk Desk', raisedAt: '26 Dec · 08:15', status: 'Investigating' },
  { id: 'ALT-02', domain: 'Legal', severity: 'Medium', drrId: 'DRR-88390', title: 'Unperfected Cross-Border Notice', detail: 'GCC export assignment requires signed DIFC notice prior to wire release.', owner: 'Legal Counsel', raisedAt: '25 Dec · 17:40', status: 'Open' },
  { id: 'ALT-03', domain: 'Compliance', severity: 'Low', drrId: 'DRR-88345', title: 'Periodic Tax Clearance Refresh', detail: 'Seller annual HMRC clearance expires in 21 days for confidential facility.', owner: 'Compliance', raisedAt: '24 Dec · 13:10', status: 'Open' },
  { id: 'ALT-04', domain: 'Risk', severity: 'Medium', drrId: 'DRR-88261', title: 'Dilution Spike Above 3.5% Threshold', detail: 'Batch #07 recorded €16.8K perishable credit note; reserve release paused.', owner: 'Portfolio Ops', raisedAt: '24 Dec · 10:05', status: 'Investigating' },
];

export const OTC_RECOVERY_HANDOFFS: OtcRecoveryHandoff[] = [
  { id: 'RHO-01', drrId: 'DRR-87804', obligor: 'Alpen Industrial GmbH', daysPastDue: 18, currency: 'EUR', exposureAmount: 145_000, partnerAssigned: 'Pending Appointment', recourseChecked: true, insuranceClaimStatus: 'Notice Filed', status: 'Candidate' },
  { id: 'RHO-02', drrId: 'DRR-87612', obligor: 'Adriatic Freight Solutions S.r.l.', daysPastDue: 64, currency: 'EUR', exposureAmount: 312_000, partnerAssigned: 'Veritas Legal Recovery', recourseChecked: true, insuranceClaimStatus: 'Under Assessment', status: 'Active Mandate' },
];

export const OTC_INSTITUTIONS: OtcInstitution[] = [
  { id: 'INS-01', name: 'Standard Chartered Desk', type: 'Bank / Arranger', jurisdiction: 'UK / Germany', kybStatus: 'Verified', creditLimitUsd: 35_000_000, utilizedUsd: 18_400_000, activeDeals: 6, rating: 'A+' },
  { id: 'INS-02', name: 'Meridian Structured Desk', type: 'Factoring House', jurisdiction: 'UAE / DIFC', kybStatus: 'Verified', creditLimitUsd: 20_000_000, utilizedUsd: 11_200_000, activeDeals: 4, rating: 'A-' },
  { id: 'INS-03', name: 'Nordic Liquidity Fund II', type: 'Private Credit Fund', jurisdiction: 'Luxembourg', kybStatus: 'Verified', creditLimitUsd: 18_000_000, utilizedUsd: 6_900_000, activeDeals: 3, rating: 'A-' },
  { id: 'INS-04', name: 'Allianz Trade SA', type: 'Trade Insurer', jurisdiction: 'France / EU', kybStatus: 'Verified', creditLimitUsd: 60_000_000, utilizedUsd: 31_500_000, activeDeals: 11, rating: 'AA' },
  { id: 'INS-05', name: 'Rheinwerk Components GmbH', type: 'Originator / Seller', jurisdiction: 'Germany', kybStatus: 'Periodic Review', creditLimitUsd: 12_000_000, utilizedUsd: 4_905_000, activeDeals: 2, rating: 'A' },
];

export const INITIAL_OTC_EXCEPTIONS: OtcExceptionItem[] = [
  { id: 'EXC-01', drrId: 'DRR-88261', category: 'Wire Mismatch', severity: 'Critical', summary: 'Obligor remittance short by €16,800 against batch invoice face value.', assignedTo: 'Reconciliation Team', ageHours: 38, status: 'In Remediation' },
  { id: 'EXC-02', drrId: 'DRR-88390', category: 'Missing Notice Ack', severity: 'Medium', summary: 'Obligor treasury acknowledgement pending on DIFC notice.', assignedTo: 'Legal Closing', ageHours: 19, status: 'Open' },
  { id: 'EXC-03', drrId: 'DRR-88412', category: 'Signature Timeout', severity: 'Medium', summary: 'Seller co-signatory link expired after 24h on Master Agreement.', assignedTo: 'Closing Coordinator', ageHours: 6, status: 'Open' },
];

export const OTC_INTEGRATIONS: OtcIntegration[] = [
  { id: 'INT-01', name: 'SEPA / SWIFT Bank Gateway', type: 'Banking Rail', endpoint: 'bank-gateway.boldfi.internal/v2', latencyMs: 142, uptimePct: 99.98, lastSync: '2 mins ago', status: 'Healthy' },
  { id: 'INT-02', name: 'Allianz Trade Policy API', type: 'Credit Insurance', endpoint: 'api.allianz-trade.com/endorsements', latencyMs: 288, uptimePct: 99.91, lastSync: '14 mins ago', status: 'Healthy' },
  { id: 'INT-03', name: 'BoldFi EaaS & LRMS Registry', type: 'Registry & EaaS', endpoint: 'registry.boldfi.internal/drr', latencyMs: 64, uptimePct: 99.99, lastSync: 'Just now', status: 'Healthy' },
  { id: 'INT-04', name: 'ERP Invoice Tape Webhook', type: 'Webhook / ERP', endpoint: 'hooks.horizoncredit.io/otc-tapes', latencyMs: 512, uptimePct: 98.40, lastSync: '1 hr ago', status: 'Degraded' },
];

export const OTC_ANALYTICS_SERIES = [
  { month: 'Jul', volumeM: 28.4, discountPct: 8.45, nonRecourseM: 17.2, recourseM: 7.4, tokenOtcM: 3.8 },
  { month: 'Aug', volumeM: 32.1, discountPct: 8.32, nonRecourseM: 19.6, recourseM: 8.1, tokenOtcM: 4.4 },
  { month: 'Sep', volumeM: 35.8, discountPct: 8.21, nonRecourseM: 21.8, recourseM: 8.9, tokenOtcM: 5.1 },
  { month: 'Oct', volumeM: 39.2, discountPct: 8.08, nonRecourseM: 24.0, recourseM: 9.2, tokenOtcM: 6.0 },
  { month: 'Nov', volumeM: 42.6, discountPct: 7.96, nonRecourseM: 26.5, recourseM: 9.6, tokenOtcM: 6.5 },
  { month: 'Dec', volumeM: 46.8, discountPct: 7.84, nonRecourseM: 28.8, recourseM: 10.4, tokenOtcM: 7.6 },
];

export const OTC_CORRIDORS = [
  { corridor: 'EU Core Industrial', volume: '$68.4M', grade: 'A- / A', currency: 'EUR', share: '34%' },
  { corridor: 'GCC & MENA Export', volume: '$41.9M', grade: 'BBB+', currency: 'USD', share: '21%' },
  { corridor: 'UK Domestic Credit', volume: '$34.2M', grade: 'A-', currency: 'GBP', share: '17%' },
  { corridor: 'Benelux & Iberia Pools', volume: '$39.4M', grade: 'BBB+', currency: 'EUR', share: '20%' },
  { corridor: 'Sub-Saharan Retail', volume: '$16.1M', grade: 'BBB', currency: 'USD', share: '8%' },
];
