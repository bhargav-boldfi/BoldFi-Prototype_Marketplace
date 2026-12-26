import type { Opportunity } from '../types';

export type LiquidationCategory =
  | 'Distressed Investment Positions'
  | 'Distressed Receivables'
  | 'Secured & Collateral-Backed'
  | 'Special Situations & Portfolios';

export type LiquidationMechanism =
  | 'Negotiated Sale'
  | 'Open Auction'
  | 'Sealed Bid'
  | 'Buyback Offer'
  | 'Indicative Acquisition'
  | 'Structured Settlement'
  | 'Portfolio Sale'
  | 'Recovery-Linked';

export type DistressClassification =
  | 'Early Delinquency'
  | 'Persistent Delinquency'
  | 'Contractual Default'
  | 'Non-Performing Exposure'
  | 'Impaired Exposure'
  | 'Restructured Exposure'
  | 'Disputed Obligation'
  | 'Insolvency-Related'
  | 'Enforcement Stage'
  | 'Recovery-Only';

export type LegalTransferability =
  | 'Transferable'
  | 'Transferable with Conditions'
  | 'Consent Required'
  | 'Registration Required'
  | 'Under Legal Review'
  | 'Restricted';

export type RecoveryMandateBehavior =
  | 'None Appointed'
  | 'Continues Post-Sale'
  | 'Transfers with Consent'
  | 'Terminates on Sale';

export interface ExposureBreakdown {
  originalPrincipal: number;
  outstandingPrincipal: number;
  accruedInterest: number;
  defaultInterest: number;
  fees: number;
  recoveryExpenses: number;
  otherAdjustments: number;
  paymentsReceived: number;
  disputedAmount: number;
  totalClaimedExposure: number;
  verifiedExposure: number;
  askingPrice: number;
  indicativeValuation: number;
}

export interface DistressEvent {
  date: string;
  title: string;
  detail: string;
  tone: 'neutral' | 'warning' | 'danger' | 'info';
}

export interface RecoveryScenario {
  scenario:
    | 'Base Case'
    | 'Downside Case'
    | 'Severe Downside'
    | 'Collateral Case'
    | 'Negotiated Settlement'
    | 'Legal Enforcement';
  grossRecovery: number;
  enforcementCosts: number;
  otherCosts: number;
  realizationMonths: number;
  probabilityPct: number;
  confidence: 'High' | 'Medium' | 'Low';
  source: 'Contractual' | 'Modelled' | 'Appraisal' | 'Indicative';
  assumption: string;
}

export interface LiquidationAssetMeta {
  opportunityId: string;
  assetId: string;
  positionId?: string;
  drrId: string;
  originalTxnId: string;
  seller: string;
  category: LiquidationCategory;
  mechanism: LiquidationMechanism;
  bindingRule: 'Binding' | 'Indicative' | 'Conditional';
  distressClass: DistressClassification;
  daysPastDue: number;
  firstMissedPayment: string;
  defaultDeclarationDate: string;
  defaultReason: string;
  insolvencyStatus: 'None Verified' | 'Workout / Moratorium' | 'Administration Review';
  enforcementStatus: string;
  transferability: LegalTransferability;
  transferStructure: string;
  consentRequirements: string;
  recoveryPartner?: string;
  recoveryMandateRef?: string;
  recoveryMandateBehavior: RecoveryMandateBehavior;
  expectedRecoveryLow: number;
  expectedRecoveryHigh: number;
  expectedHorizonMonths: number;
  collateralType: string;
  collateralMarketValue: number;
  collateralForcedSaleValue: number;
  collateralValuer: string;
  collateralValuationDate: string;
  securityRegistration: string;
  priorityRanking: string;
  guarantor?: string;
  discountRatePct: number;
  valuationMethod: string;
  exposure: ExposureBreakdown;
  distressTimeline: DistressEvent[];
  scenarios: RecoveryScenario[];
  bidsCount: number;
  highestBid?: number;
  reservePrice?: number;
  reserveMet?: boolean;
  minimumIncrement?: number;
  auctionEnds: string;
  dataRoomAccess: 'Public Summary' | 'Qualified Buyers' | 'NDA Required';
  evidenceScorePct: number;
  disputeNote: string;
}

export interface LiquidationCategoryInfo {
  id: string;
  name: LiquidationCategory;
  shortDesc: string;
  examples: string;
  requiredEvidence: string[];
  accent: string;
  image: string;
}

export interface HeldDistressedPosition {
  positionId: string;
  drrId: string;
  originalTxnId: string;
  title: string;
  debtor: string;
  currency: 'USD' | 'EUR' | 'GBP';
  originalPrincipal: number;
  outstandingPrincipal: number;
  totalExposure: number;
  daysPastDue: number;
  distressClass: DistressClassification;
  recoveryStatus: 'Not Started' | 'Active Mandate' | 'Legal Escalated';
  collateralSummary: string;
  legalStatus: LegalTransferability;
  liquidationStatus: 'Not Assessed' | 'Eligible' | 'Conditional' | 'Listed';
  encumbrance: string;
  recommendedMechanism: LiquidationMechanism;
}

export interface LiquidationListingRecord {
  id: string;
  assetId: string;
  drrId: string;
  title: string;
  category: LiquidationCategory;
  currency: 'USD' | 'EUR' | 'GBP';
  outstandingExposure: number;
  askingPrice: number;
  reservePrice?: number;
  mechanism: LiquidationMechanism;
  offersCount: number;
  highestOffer?: number;
  listedDate: string;
  closingDate: string;
  status:
    | 'Draft'
    | 'Eligibility Review'
    | 'Published'
    | 'Active Auction'
    | 'Negotiation'
    | 'Preferred Buyer'
    | 'Suspended'
    | 'Withdrawn';
  disclosureLevel: 'Public Summary' | 'Qualified Buyers' | 'NDA Required';
}

export interface AuctionConfigRecord {
  id: string;
  listingId: string;
  drrId: string;
  title: string;
  auctionType: 'Open Auction' | 'Sealed Bid';
  currency: 'USD' | 'EUR' | 'GBP';
  startingBid: number;
  reservePrice: number;
  minIncrement: number;
  antiSnipingMinutes: number;
  bidSecurityPct: number;
  bidVisibility: 'Qualified Bidders' | 'Sealed Until Opening';
  opensAt: string;
  closesAt: string;
  qualifiedBidders: number;
  totalBids: number;
  status: 'Open' | 'Closing Soon' | 'Sealed — Locked' | 'Under Evaluation';
  sealedOpened?: boolean;
  integrityFlag?: string;
}

export interface LiquidationBuyerProfile {
  id: string;
  name: string;
  initials: string;
  category: string;
  jurisdiction: string;
  assetAppetite: LiquidationCategory[];
  preferredCountries: string[];
  ticketRange: string;
  discountPreference: string;
  maxDpd: number;
  collateralPreference: string;
  enforcementCapability: string;
  qualification: 'Qualified' | 'Qualified with Restrictions' | 'AML Review';
  capacityUsdM: number;
  accent: string;
}

export interface LiquidationOfferVersion {
  version: number;
  actor: string;
  at: string;
  amount: number;
  structure: string;
  note: string;
}

export interface LiquidationOffer {
  id: string;
  listingId: string;
  drrId: string;
  title: string;
  buyerInstitution: string;
  buyerType: string;
  offerType:
    | 'Open Auction Bid'
    | 'Sealed Bid'
    | 'Negotiated Offer'
    | 'Buyback Proposal'
    | 'Portfolio Offer'
    | 'Recovery-Linked';
  currency: 'USD' | 'EUR' | 'GBP';
  outstandingPrincipal: number;
  askingPrice: number;
  offerAmount: number;
  acquisitionSharePct: number;
  transferStructure: string;
  fundingReadiness: 'Verified' | 'Conditional' | 'Pending Proof';
  diligenceStatus: 'Completed' | 'In Progress' | 'Pending';
  legalConditions: 'Low' | 'Medium' | 'High';
  consentComplexity: 'Limited' | 'Moderate' | 'Multiple';
  closingDays: number;
  buyerQualification: 'Qualified' | 'Conditional';
  expiry: string;
  binding: boolean;
  status:
    | 'Submitted'
    | 'Under Review'
    | 'Negotiation'
    | 'Preferred'
    | 'Accepted in Principle'
    | 'Rejected';
  scores: {
    price: number;
    funding: number;
    legal: number;
    closing: number;
    qualification: number;
    commercial: number;
  };
  version: number;
  versions: LiquidationOfferVersion[];
}

export interface DisposalApprovalItem {
  id: string;
  listingId: string;
  drrId: string;
  title: string;
  buyer: string;
  currency: 'USD' | 'EUR' | 'GBP';
  exposure: number;
  proposedPrice: number;
  accountingImpact: string;
  committee: string;
  approvals: { stage: string; owner: string; status: 'Approved' | 'Pending' | 'Required' }[];
  overallStatus: 'Pending Committee' | 'Conditional Approval' | 'Approved';
}

export interface LiquidationConsentItem {
  id: string;
  transactionId: string;
  party: string;
  consentType: 'Trustee Approval' | 'Debtor Notice' | 'Servicer Consent' | 'Security Registry' | 'Recovery Partner Release';
  legalBasis: string;
  mandatory: boolean;
  dueDate: string;
  owner: string;
  status: 'Pending' | 'Received';
}

export interface LiquidationSettlementItem {
  id: string;
  transactionId: string;
  drrId: string;
  seller: string;
  buyer: string;
  currency: 'USD' | 'EUR' | 'GBP';
  grossPrice: number;
  escrowFee: number;
  legalFees: number;
  withholding: number;
  valueDate: string;
  rail: string;
  lrmsStatus: 'Pending Legal Close' | 'Reconciled';
  status: 'Awaiting Consents' | 'Ready for DvP' | 'Settling' | 'Reconciled';
}

export interface BuybackOpportunity {
  id: string;
  drrId: string;
  title: string;
  buybackProvider: string;
  basis: 'Contractual Clause' | 'Discretionary Offer';
  currency: 'USD' | 'EUR' | 'GBP';
  outstandingExposure: number;
  proposedRepurchase: number;
  recoveryRatioPct: number;
  deadline: string;
  conditions: string;
  status: 'Open Proposal' | 'IC Review' | 'Agreed in Principle';
}

export interface PortfolioSalePackage {
  id: string;
  name: string;
  assetCount: number;
  jurisdictions: string[];
  currency: 'USD' | 'EUR' | 'GBP';
  aggregateExposure: number;
  askingPrice: number;
  minBid: number;
  avgDpd: number;
  subPortfolioAllowed: boolean;
  recoveryRangePct: string;
  closingDate: string;
  status: 'Accepting Bids' | 'Diligence Open' | 'Sealed Review';
}

export interface RecoveryLinkedDeal {
  id: string;
  drrId: string;
  title: string;
  partner: string;
  currency: 'USD' | 'EUR' | 'GBP';
  upfrontConsideration: number;
  exposure: number;
  upsideSplitPct: number;
  milestoneTrigger: string;
  expectedHorizonMonths: number;
  status: 'Term Sheet' | 'Under Legal Review' | 'Active Mandate';
}

export interface LiquidationPortfolioItem {
  id: string;
  drrId: string;
  title: string;
  role: 'Acquired' | 'Disposed';
  category: LiquidationCategory;
  currency: 'USD' | 'EUR' | 'GBP';
  exposure: number;
  settledPrice: number;
  discountToExposurePct: number;
  projectedOrRealizedRecoveryPct: number;
  closedDate: string;
  status: 'In Recovery' | 'Realized' | 'Closed Sale';
}

export function toUsdEq(amount: number, currency: 'USD' | 'EUR' | 'GBP'): number {
  const rate = currency === 'EUR' ? 1.09 : currency === 'GBP' ? 1.27 : 1;
  return amount * rate;
}

export const LIQUIDATION_CATEGORIES: LiquidationCategoryInfo[] = [
  {
    id: 'cat-positions',
    name: 'Distressed Investment Positions',
    shortDesc: 'Impaired, overdue, or restructured funded credit positions offered for secondary disposal.',
    examples: 'NPL tranches, overdue private credit notes, SPV participations',
    requiredEvidence: ['Facility agreement', 'Ownership chain', 'Payment & default ledger', 'Trustee consent review'],
    accent: 'from-blue-600/90 to-indigo-700/85',
    image: 'images/hero-exchange.jpg',
  },
  {
    id: 'cat-receivables',
    name: 'Distressed Receivables',
    shortDesc: 'Overdue commercial invoices and contractual obligations subject to collection or enforcement.',
    examples: 'Unpaid trade invoices, construction claims, service receivables',
    requiredEvidence: ['Signed commercial contract', 'Delivery / acceptance proof', 'Debtor notices', 'Dispute disclosure'],
    accent: 'from-slate-800/90 to-blue-900/85',
    image: 'images/market-liquidation.jpg',
  },
  {
    id: 'cat-collateral',
    name: 'Secured & Collateral-Backed',
    shortDesc: 'Distressed exposures supported by registered security interests, equipment, or guarantees.',
    examples: 'Fleet leases, solar equipment liens, warehouse mortgages',
    requiredEvidence: ['Security deed & registration', 'Independent appraisal', 'Inspection report', 'Priority / lien search'],
    accent: 'from-emerald-800/90 to-slate-900/85',
    image: 'images/market-recovery.jpg',
  },
  {
    id: 'cat-special',
    name: 'Special Situations & Portfolios',
    shortDesc: 'Bulk workout portfolios, insolvency-adjacent claims, and recovery-linked exits.',
    examples: 'Multi-debtor pools, maritime freight workouts, restructuring packages',
    requiredEvidence: ['Asset tape & DRR schedule', 'Servicer reconciliation', 'Legal opinion', 'Recovery strategy memo'],
    accent: 'from-amber-800/90 to-slate-900/85',
    image: 'images/asset-agri.jpg',
  },
];

export const EXTRA_LIQUIDATION_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'LIQ-2026-318',
    drrId: 'DRR-2026-62914',
    market: 'liquidation',
    title: 'Impaired Cold-Chain Logistics Credit Position (142 DPD)',
    assetCategory: 'Distressed Investment Position',
    industry: 'Cold-Chain & Logistics',
    originator: 'Nordic Freight SPV',
    obligor: 'Rheinland Reefer GmbH',
    jurisdiction: 'Germany',
    obligorCountry: 'Germany',
    currency: 'EUR',
    faceValue: 1_150_000,
    headlineAmount: 621_000,
    headlineLabel: 'Indicative Ask',
    maturityDate: '30 Jul 2026',
    tenorDays: 0,
    indicativeRate: '54.0% of face',
    rateLabel: 'Indicative Price',
    riskGrade: 'BB',
    listingStatus: 'Negotiation Open',
    saleMechanism: 'Negotiated Sale',
    daysOverdue: 142,
    recoveryProb: 68,
    fraudProb: 'Low (1.9%)',
    liquidityScore: 71,
    minimumTicket: 621_000,
    deadline: '16 Jan 2027 · 17:00 CET',
    featured: true,
    recommendedReason: 'German SPV credit tranche with warehouse equipment lien and standstill agreement.',
    listedAt: '1 day ago',
    pricingBasis: 'Indicative',
    summary:
      'Existing institutional lender seeking negotiated exit of a non-performing senior cold-chain tranche. Standstill covenant signed with debtor; recovery partner prepared for transition.',
    governingLaw: 'Laws of Germany (HGB / InsO)',
    assignmentEligibility: 'Assignable with SPV Trustee Consent',
    collateral: 'First-ranking charge over refrigeration equipment (€780K appraisal)',
    disputeStatus: 'No commercial dispute — cash-flow deferral requested',
    image: 'images/hero-exchange.jpg',
    verification: {
      institutionVerified: true,
      assetVerified: true,
      evidenceComplete: true,
      legalReviewed: true,
      ownershipVerified: true,
      amlCleared: true,
      transferable: true,
    },
    documents: [
      { id: 'DOC-51', title: 'Senior Facility & Standstill Agreement', type: 'Legal', status: 'Verified', date: '18 Dec 2026', size: '5.2 MB' },
      { id: 'DOC-52', title: 'Cold-Storage Equipment Appraisal', type: 'Valuation', status: 'Verified', date: '10 Dec 2026', size: '3.8 MB' },
      { id: 'DOC-53', title: 'Insolvency Watch & Creditor Priority Memo', type: 'Legal', status: 'Restricted', date: '22 Dec 2026', size: '1.9 MB', confidential: true },
    ],
    timeline: [
      { date: '30 Jul 2026', title: 'Maturity Default Recorded', actor: 'Nordic Freight SPV', stage: 'Default', note: 'Bullet repayment missed.' },
      { date: '12 Oct 2026', title: 'Standstill Executed', actor: 'Debtor Counsel', stage: 'Restructuring', note: '90-day enforcement deferral granted.' },
      { date: '25 Dec 2026', title: 'Liquidation Listing Published', actor: 'BoldFi Exchange', stage: 'Negotiation Open', note: 'Qualified institutional buyers invited.' },
    ],
  },
  {
    id: 'LIQ-2026-322',
    drrId: 'DRR-2026-64108',
    market: 'liquidation',
    title: 'East Africa Agri-Processing Bulk Receivable Pool (112 DPD)',
    assetCategory: 'Portfolio Sale',
    industry: 'Agriculture & Exports',
    originator: 'Savannah Trade Finance',
    obligor: 'Diversified (9 Exporters)',
    jurisdiction: 'Kenya',
    obligorCountry: 'Kenya',
    currency: 'USD',
    faceValue: 2_650_000,
    headlineAmount: 1_272_000,
    headlineLabel: 'Portfolio Ask',
    maturityDate: '05 Sep 2026',
    tenorDays: 0,
    indicativeRate: '48.0% of face',
    rateLabel: 'Indicative Price',
    riskGrade: 'BB',
    listingStatus: 'Portfolio Sale',
    saleMechanism: 'Negotiated Sale',
    daysOverdue: 112,
    recoveryProb: 64,
    fraudProb: 'Low (2.7%)',
    liquidityScore: 63,
    minimumTicket: 600_000,
    deadline: '22 Jan 2027 · 16:00 UTC',
    featured: true,
    recommendedReason: '9 diversified trade obligors with warehouse receipts and export insurance claims.',
    listedAt: '3 days ago',
    pricingBasis: 'Indicative',
    summary:
      'Bulk disposition of 9 overdue export processing receivables packaged as a single acquisition pool, with permitted sub-portfolio slices above $600K.',
    governingLaw: 'English Law / Kenya Local Enforcement',
    assignmentEligibility: 'Deed of Assignment — Sub-Portfolio Slices Permitted',
    collateral: 'Export warehouse receipts + partial credit insurance endorsements',
    disputeStatus: '1 of 9 invoices ($94K) carries quality adjustment claim',
    image: 'images/asset-agri.jpg',
    verification: {
      institutionVerified: true,
      assetVerified: true,
      evidenceComplete: true,
      legalReviewed: true,
      ownershipVerified: true,
      amlCleared: true,
      transferable: true,
    },
    documents: [
      { id: 'DOC-61', title: 'Portfolio Data Tape (9 DRRs)', type: 'Schedule', status: 'Verified', date: '20 Dec 2026', size: '1.1 MB' },
      { id: 'DOC-62', title: 'Servicer Balance Reconciliation Pack', type: 'Financial', status: 'Verified', date: '21 Dec 2026', size: '4.6 MB' },
      { id: 'DOC-63', title: 'Insurance Claim Status Extract', type: 'Legal', status: 'Restricted', date: '22 Dec 2026', size: '2.4 MB', confidential: true },
    ],
    timeline: [
      { date: '05 Sep 2026', title: 'Pool Crossed 90 DPD Threshold', actor: 'Servicing Desk', stage: 'Overdue', note: 'Grouped for workout disposal.' },
      { date: '23 Dec 2026', title: 'Bulk Portfolio Package Published', actor: 'BoldFi Exchange', stage: 'Portfolio Sale', note: 'Sub-portfolio bids enabled.' },
    ],
  },
  {
    id: 'LIQ-2026-327',
    drrId: 'DRR-2026-65820',
    market: 'liquidation',
    title: 'Solar Microgrid Equipment Facility — Buyback Track (196 DPD)',
    assetCategory: 'Secured Equipment Exposure',
    industry: 'Renewable Energy',
    originator: 'Helios Infrastructure Finance',
    obligor: 'Karoo Energy Grids Pty',
    jurisdiction: 'South Africa',
    obligorCountry: 'South Africa',
    currency: 'USD',
    faceValue: 1_840_000,
    headlineAmount: 956_800,
    headlineLabel: 'Buyback Indicative',
    maturityDate: '12 Jun 2026',
    tenorDays: 0,
    indicativeRate: '52.0% of face',
    rateLabel: 'Repurchase Ratio',
    riskGrade: 'B+',
    listingStatus: 'Buyback Window',
    saleMechanism: 'Buyback Offer',
    daysOverdue: 196,
    recoveryProb: 71,
    fraudProb: 'Low (2.2%)',
    liquidityScore: 60,
    minimumTicket: 956_800,
    deadline: '12 Jan 2027 · 17:00 UTC',
    listedAt: '4 days ago',
    pricingBasis: 'Proposed',
    summary:
      'Defaulted microgrid hardware lease eligible for contractual originator buyback or parallel third-party acquisition if repurchase window lapses.',
    governingLaw: 'Laws of South Africa',
    assignmentEligibility: 'Originator First-Look Right Active Until 12 Jan',
    collateral: 'Registered asset charge over 6 modular solar arrays ($1.24M resale)',
    disputeStatus: 'Undisputed principal; metering revenue sweep active',
    image: 'images/market-recovery.jpg',
    verification: {
      institutionVerified: true,
      assetVerified: true,
      evidenceComplete: true,
      legalReviewed: true,
      ownershipVerified: true,
      amlCleared: true,
      transferable: true,
    },
    documents: [
      { id: 'DOC-71', title: 'Originator Buyback Option Notice', type: 'Legal', status: 'Verified', date: '18 Dec 2026', size: '1.8 MB' },
      { id: 'DOC-72', title: 'Hardware Asset Inspection Report', type: 'Valuation', status: 'Verified', date: '11 Dec 2026', size: '6.3 MB' },
    ],
    timeline: [
      { date: '12 Jun 2026', title: 'Facility Payment Default', actor: 'Servicing Desk', stage: 'Default', note: 'Off-taker payment delayed.' },
      { date: '19 Dec 2026', title: 'Buyback Window Triggered', actor: 'Helios Finance', stage: 'Buyback Window', note: 'Repurchase offer opened at 52% face.' },
    ],
  },
  {
    id: 'LIQ-2026-331',
    drrId: 'DRR-2026-67402',
    market: 'liquidation',
    title: 'Restructured Maritime Freight Factoring Claim (94 DPD)',
    assetCategory: 'Recovery-Linked Opportunity',
    industry: 'Maritime & Trade',
    originator: 'Thames Shipping Factoring',
    obligor: 'Albion Bulk Carriers Ltd',
    jurisdiction: 'United Kingdom',
    obligorCountry: 'United Kingdom',
    currency: 'GBP',
    faceValue: 780_000,
    headlineAmount: 343_200,
    headlineLabel: 'Upfront Floor',
    maturityDate: '23 Sep 2026',
    tenorDays: 0,
    indicativeRate: '44% + 35% upside',
    rateLabel: 'Structure',
    riskGrade: 'BB+',
    listingStatus: 'Recovery-Linked',
    saleMechanism: 'Negotiated Sale',
    daysOverdue: 94,
    recoveryProb: 66,
    fraudProb: 'Low (1.6%)',
    liquidityScore: 67,
    minimumTicket: 343_200,
    deadline: '28 Jan 2027 · 17:00 GMT',
    listedAt: '6 days ago',
    pricingBasis: 'Proposed',
    summary:
      'Maritime demurrage and charter factoring claim offered via recovery-linked acquisition: upfront floor payment plus milestone-triggered share of net enforcement proceeds.',
    governingLaw: 'English Law (Admiralty Jurisdiction)',
    assignmentEligibility: 'Equitable Assignment + Notice of Transfer',
    collateral: 'Charterparty earnings assignment + P&I club notification',
    disputeStatus: 'Partial demurrage calculation under arbitration review',
    image: 'images/market-secondary.jpg',
    verification: {
      institutionVerified: true,
      assetVerified: true,
      evidenceComplete: true,
      legalReviewed: true,
      ownershipVerified: true,
      amlCleared: true,
      transferable: true,
    },
    documents: [
      { id: 'DOC-81', title: 'Charterparty & Demurrage Statement', type: 'Contract', status: 'Verified', date: '15 Dec 2026', size: '3.4 MB' },
      { id: 'DOC-82', title: 'Recovery Counsel Strategy Brief', type: 'Legal', status: 'Restricted', date: '22 Dec 2026', size: '2.0 MB', confidential: true },
    ],
    timeline: [
      { date: '23 Sep 2026', title: 'Demurrage Invoice Overdue', actor: 'Thames Factoring', stage: 'Overdue', note: 'Formal payment demand sent.' },
      { date: '20 Dec 2026', title: 'Recovery-Linked Listing Live', actor: 'BoldFi Exchange', stage: 'Recovery-Linked', note: 'Open to specialist maritime funds.' },
    ],
  },
];

export const LIQUIDATION_META_MAP: Record<string, LiquidationAssetMeta> = {
  'DRR-2026-59210': {
    opportunityId: 'LIQ-2026-304',
    assetId: 'LIQ-AST-59210',
    positionId: 'BFI-POS-59210-A',
    drrId: 'DRR-2026-59210',
    originalTxnId: 'TXN-2025-882',
    seller: 'Rift Valley Leasing Ltd',
    category: 'Secured & Collateral-Backed',
    mechanism: 'Open Auction',
    bindingRule: 'Binding',
    distressClass: 'Contractual Default',
    daysPastDue: 128,
    firstMissedPayment: '20 Aug 2026',
    defaultDeclarationDate: '19 Oct 2026',
    defaultReason: 'Installment #9–11 unpaid following corridor contract suspension.',
    insolvencyStatus: 'None Verified',
    enforcementStatus: 'Default & acceleration notices served; repossession prep ready.',
    transferability: 'Transferable',
    transferStructure: 'Legal Assignment + Chattels Security Transfer',
    consentRequirements: 'Debtor notice post-closing; registry filing within 14 days.',
    recoveryPartner: 'Apex East Africa Recovery',
    recoveryMandateRef: 'MAN-REC-409',
    recoveryMandateBehavior: 'Transfers with Consent',
    expectedRecoveryLow: 740_000,
    expectedRecoveryHigh: 980_000,
    expectedHorizonMonths: 9,
    collateralType: '14 Heavy Commercial Trucks (Volvo / Scania)',
    collateralMarketValue: 1_120_000,
    collateralForcedSaleValue: 890_000,
    collateralValuer: 'Knight Frank Valuations EA',
    collateralValuationDate: '19 Dec 2026',
    securityRegistration: 'MPSR Filing #KE-884120 (Active)',
    priorityRanking: 'First-Ranking Fixed Charge',
    guarantor: 'Continental Holdings Ltd (Corporate Guarantee)',
    discountRatePct: 16,
    valuationMethod: 'Collateral-Backed Probability-Weighted Recovery',
    exposure: {
      originalPrincipal: 1_650_000,
      outstandingPrincipal: 1_480_000,
      accruedInterest: 64_200,
      defaultInterest: 38_900,
      fees: 18_500,
      recoveryExpenses: 24_800,
      otherAdjustments: 0,
      paymentsReceived: 170_000,
      disputedAmount: 0,
      totalClaimedExposure: 1_626_400,
      verifiedExposure: 1_601_600,
      askingPrice: 680_000,
      indicativeValuation: 792_000,
    },
    distressTimeline: [
      { date: '15 Jan 2025', title: 'Fleet Facility Originated', detail: '36-month amortizing lease over 14 trucks.', tone: 'neutral' },
      { date: '20 Aug 2026', title: 'First Missed Installment', detail: 'Installment #9 ($72,400) returned unpaid.', tone: 'warning' },
      { date: '04 Sep 2026', title: 'Formal Demand Notice', detail: '14-day cure period issued to obligor & guarantor.', tone: 'warning' },
      { date: '19 Oct 2026', title: 'Acceleration & Default Declaration', detail: 'Entire balance accelerated under Clause 14.', tone: 'danger' },
      { date: '19 Dec 2026', title: 'Collateral Appraisal Verified', detail: 'Forced-sale value confirmed at $890,000.', tone: 'info' },
      { date: '24 Dec 2026', title: 'Open Auction Published', detail: 'Reserve $680K · min increment $15K.', tone: 'info' },
    ],
    scenarios: [
      { scenario: 'Base Case', grossRecovery: 940_000, enforcementCosts: 82_000, otherCosts: 18_000, realizationMonths: 9, probabilityPct: 40, confidence: 'High', source: 'Modelled', assumption: 'Orderly resale of 14 trucks via dealer network.' },
      { scenario: 'Downside Case', grossRecovery: 760_000, enforcementCosts: 96_000, otherCosts: 22_000, realizationMonths: 14, probabilityPct: 20, confidence: 'Medium', source: 'Modelled', assumption: 'Slower regional fleet absorption & repair deductions.' },
      { scenario: 'Severe Downside', grossRecovery: 520_000, enforcementCosts: 112_000, otherCosts: 30_000, realizationMonths: 20, probabilityPct: 10, confidence: 'Low', source: 'Indicative', assumption: 'Contested repossession & forced auction discount.' },
      { scenario: 'Collateral Case', grossRecovery: 890_000, enforcementCosts: 78_000, otherCosts: 16_000, realizationMonths: 8, probabilityPct: 15, confidence: 'High', source: 'Appraisal', assumption: 'Direct realization at certified forced-sale appraisal.' },
      { scenario: 'Negotiated Settlement', grossRecovery: 840_000, enforcementCosts: 24_000, otherCosts: 12_000, realizationMonths: 5, probabilityPct: 10, confidence: 'Medium', source: 'Indicative', assumption: 'Lump-sum refinancing payout by obligor.' },
      { scenario: 'Legal Enforcement', grossRecovery: 980_000, enforcementCosts: 138_000, otherCosts: 28_000, realizationMonths: 16, probabilityPct: 5, confidence: 'Low', source: 'Contractual', assumption: 'Full judgment enforcement against corporate guarantor.' },
    ],
    bidsCount: 3,
    highestBid: 710_000,
    reservePrice: 680_000,
    reserveMet: true,
    minimumIncrement: 15_000,
    auctionEnds: '04 Jan 2027 · 17:00 UTC',
    dataRoomAccess: 'Qualified Buyers',
    evidenceScorePct: 96,
    disputeNote: 'No balance dispute — obligor acknowledged default notice.',
  },
  'DRR-2026-61044': {
    opportunityId: 'LIQ-2026-311',
    assetId: 'LIQ-AST-61044',
    drrId: 'DRR-2026-61044',
    originalTxnId: 'TXN-2025-994',
    seller: 'Meridian Build Supplies',
    category: 'Distressed Receivables',
    mechanism: 'Sealed Bid',
    bindingRule: 'Conditional',
    distressClass: 'Disputed Obligation',
    daysPastDue: 164,
    firstMissedPayment: '15 Jul 2026',
    defaultDeclarationDate: '29 Sep 2026',
    defaultReason: 'Developer delayed payment citing project milestone holdback.',
    insolvencyStatus: 'None Verified',
    enforcementStatus: 'Pre-legal demand issued; sealed bids unsealed 09 Jan.',
    transferability: 'Consent Required',
    transferStructure: 'Deed of Assignment (Notice Required)',
    consentRequirements: 'Debtor notification post-assignment; legal review of retention clause.',
    recoveryPartner: 'Meridian West Africa Legal',
    recoveryMandateRef: 'MAN-REC-431',
    recoveryMandateBehavior: 'Terminates on Sale',
    expectedRecoveryLow: 410_000,
    expectedRecoveryHigh: 640_000,
    expectedHorizonMonths: 12,
    collateralType: 'Personal Director Guarantee + 2nd Lien Warehouse Lot',
    collateralMarketValue: 590_000,
    collateralForcedSaleValue: 420_000,
    collateralValuer: 'Lagos Chartered Appraisers',
    collateralValuationDate: '02 Dec 2026',
    securityRegistration: '2nd Lien Deed Filed (Subordinate)',
    priorityRanking: 'Second-Ranking Lien',
    guarantor: 'Managing Director Personal Guarantee',
    discountRatePct: 20,
    valuationMethod: 'Scenario-Weighted Recovery Valuation',
    exposure: {
      originalPrincipal: 920_000,
      outstandingPrincipal: 920_000,
      accruedInterest: 41_500,
      defaultInterest: 29_200,
      fees: 9_800,
      recoveryExpenses: 14_500,
      otherAdjustments: -42_000,
      paymentsReceived: 0,
      disputedAmount: 42_000,
      totalClaimedExposure: 1_015_000,
      verifiedExposure: 973_000,
      askingPrice: 365_000,
      indicativeValuation: 408_000,
    },
    distressTimeline: [
      { date: '10 Apr 2026', title: 'Cement & Steel Delivered', detail: 'Waybills signed at Harbourfront site.', tone: 'neutral' },
      { date: '15 Jul 2026', title: 'Final Maturity Missed', detail: '90-day trade invoice expired unpaid.', tone: 'warning' },
      { date: '18 Aug 2026', title: 'Retention Hold Raised', detail: '$42,000 disputed for damaged pallets.', tone: 'warning' },
      { date: '29 Sep 2026', title: 'Legal Demand Served', detail: 'Undisputed $878K balance demanded.', tone: 'danger' },
      { date: '21 Dec 2026', title: 'Sealed-Bid Auction Live', detail: 'Confidential bids locked until 09 Jan 2027.', tone: 'info' },
    ],
    scenarios: [
      { scenario: 'Base Case', grossRecovery: 590_000, enforcementCosts: 72_000, otherCosts: 14_000, realizationMonths: 12, probabilityPct: 35, confidence: 'Medium', source: 'Modelled', assumption: 'Settlement post pre-action protocol.' },
      { scenario: 'Downside Case', grossRecovery: 430_000, enforcementCosts: 95_000, otherCosts: 18_000, realizationMonths: 18, probabilityPct: 25, confidence: 'Medium', source: 'Modelled', assumption: 'Litigated retention dispute & delayed judgment.' },
      { scenario: 'Severe Downside', grossRecovery: 280_000, enforcementCosts: 110_000, otherCosts: 22_000, realizationMonths: 24, probabilityPct: 10, confidence: 'Low', source: 'Indicative', assumption: 'Subordinate lien leaves partial unsecured claim.' },
      { scenario: 'Collateral Case', grossRecovery: 420_000, enforcementCosts: 88_000, otherCosts: 20_000, realizationMonths: 15, probabilityPct: 10, confidence: 'Medium', source: 'Appraisal', assumption: 'Residual warehouse equity after first charge.' },
      { scenario: 'Negotiated Settlement', grossRecovery: 540_000, enforcementCosts: 22_000, otherCosts: 10_000, realizationMonths: 6, probabilityPct: 15, confidence: 'Medium', source: 'Indicative', assumption: 'Staged 6-month payout backed by guarantor.' },
      { scenario: 'Legal Enforcement', grossRecovery: 640_000, enforcementCosts: 132_000, otherCosts: 24_000, realizationMonths: 22, probabilityPct: 5, confidence: 'Low', source: 'Contractual', assumption: 'Full enforcement plus interest recovery.' },
    ],
    bidsCount: 4,
    reservePrice: 350_000,
    auctionEnds: '09 Jan 2027 · 15:00 UTC',
    dataRoomAccess: 'NDA Required',
    evidenceScorePct: 84,
    disputeNote: 'Minor retention holdback ($42K) segregated from verified claim.',
  },
  'DRR-2026-62914': {
    opportunityId: 'LIQ-2026-318',
    assetId: 'LIQ-AST-62914',
    positionId: 'BFI-POS-62914-S',
    drrId: 'DRR-2026-62914',
    originalTxnId: 'TXN-2025-702',
    seller: 'Nordic Freight SPV',
    category: 'Distressed Investment Positions',
    mechanism: 'Negotiated Sale',
    bindingRule: 'Indicative',
    distressClass: 'Restructured Exposure',
    daysPastDue: 142,
    firstMissedPayment: '30 Jul 2026',
    defaultDeclarationDate: '12 Oct 2026',
    defaultReason: 'Energy tariff spike depressed cold-chain EBITDA; standstill entered.',
    insolvencyStatus: 'Workout / Moratorium',
    enforcementStatus: '90-day standstill active; no insolvency petition filed.',
    transferability: 'Transferable with Conditions',
    transferStructure: 'SPV Participation / Beneficial Interest Transfer',
    consentRequirements: 'Trustee approval & buyer KYB under German SPV deed.',
    recoveryPartner: 'Helvetia Special Situations',
    recoveryMandateRef: 'MAN-REC-455',
    recoveryMandateBehavior: 'Continues Post-Sale',
    expectedRecoveryLow: 660_000,
    expectedRecoveryHigh: 890_000,
    expectedHorizonMonths: 11,
    collateralType: 'First-Ranking Charge — Refrigeration Fleet & Plant',
    collateralMarketValue: 960_000,
    collateralForcedSaleValue: 780_000,
    collateralValuer: 'TÜV Süd Asset Appraisal',
    collateralValuationDate: '10 Dec 2026',
    securityRegistration: 'German Chattel & Plant Registry Filed',
    priorityRanking: 'First-Ranking Senior Secured',
    discountRatePct: 14,
    valuationMethod: 'Discounted Expected Cash Flow (Workout)',
    exposure: {
      originalPrincipal: 1_250_000,
      outstandingPrincipal: 1_150_000,
      accruedInterest: 49_000,
      defaultInterest: 18_400,
      fees: 12_000,
      recoveryExpenses: 16_200,
      otherAdjustments: 0,
      paymentsReceived: 100_000,
      disputedAmount: 0,
      totalClaimedExposure: 1_245_600,
      verifiedExposure: 1_245_600,
      askingPrice: 621_000,
      indicativeValuation: 718_000,
    },
    distressTimeline: [
      { date: '15 Nov 2025', title: 'Senior Tranche Funded', detail: '€1.25M working-capital credit facility.', tone: 'neutral' },
      { date: '30 Jul 2026', title: 'Coupon & Principal Missed', detail: 'Margin compression triggered covenant breach.', tone: 'warning' },
      { date: '12 Oct 2026', title: 'Standstill & Workout Deed', detail: '90-day moratorium with cash-sweep covenant.', tone: 'info' },
      { date: '25 Dec 2026', title: 'Liquidation Listing Open', detail: 'Negotiated exit open for distressed credit desks.', tone: 'info' },
    ],
    scenarios: [
      { scenario: 'Base Case', grossRecovery: 830_000, enforcementCosts: 48_000, otherCosts: 14_000, realizationMonths: 11, probabilityPct: 45, confidence: 'High', source: 'Modelled', assumption: 'Restructured cash sweep + refinance exit.' },
      { scenario: 'Downside Case', grossRecovery: 680_000, enforcementCosts: 64_000, otherCosts: 16_000, realizationMonths: 16, probabilityPct: 20, confidence: 'Medium', source: 'Modelled', assumption: 'Extended moratorium before plant disposal.' },
      { scenario: 'Severe Downside', grossRecovery: 490_000, enforcementCosts: 92_000, otherCosts: 22_000, realizationMonths: 22, probabilityPct: 10, confidence: 'Low', source: 'Indicative', assumption: 'Formal InsO filing & secondary auction.' },
      { scenario: 'Collateral Case', grossRecovery: 780_000, enforcementCosts: 62_000, otherCosts: 12_000, realizationMonths: 10, probabilityPct: 15, confidence: 'High', source: 'Appraisal', assumption: 'Sale of specialized cold-storage equipment.' },
      { scenario: 'Negotiated Settlement', grossRecovery: 760_000, enforcementCosts: 18_000, otherCosts: 8_000, realizationMonths: 6, probabilityPct: 5, confidence: 'Medium', source: 'Indicative', assumption: 'Par-discounted buyout by sponsor.' },
      { scenario: 'Legal Enforcement', grossRecovery: 890_000, enforcementCosts: 105_000, otherCosts: 20_000, realizationMonths: 19, probabilityPct: 5, confidence: 'Medium', source: 'Contractual', assumption: 'Full enforcement of senior plant lien.' },
    ],
    bidsCount: 2,
    highestBid: 598_000,
    auctionEnds: '16 Jan 2027 · 17:00 CET',
    dataRoomAccess: 'NDA Required',
    evidenceScorePct: 92,
    disputeNote: 'Clean claim — debtor cooperating under standstill deed.',
  },
  'DRR-2026-64108': {
    opportunityId: 'LIQ-2026-322',
    assetId: 'LIQ-AST-64108',
    drrId: 'DRR-2026-64108',
    originalTxnId: 'TXN-2026-114',
    seller: 'Savannah Trade Finance',
    category: 'Special Situations & Portfolios',
    mechanism: 'Portfolio Sale',
    bindingRule: 'Indicative',
    distressClass: 'Non-Performing Exposure',
    daysPastDue: 112,
    firstMissedPayment: '05 Sep 2026',
    defaultDeclarationDate: '15 Nov 2026',
    defaultReason: 'Seasonal port clearance congestion delayed export settlements.',
    insolvencyStatus: 'None Verified',
    enforcementStatus: 'Structured workout underway; 9 obligors tracked on tape.',
    transferability: 'Transferable with Conditions',
    transferStructure: 'Bulk Portfolio Deed of Assignment',
    consentRequirements: 'Sub-portfolio split requires servicer ledger notice.',
    recoveryMandateBehavior: 'None Appointed',
    expectedRecoveryLow: 1_450_000,
    expectedRecoveryHigh: 1_920_000,
    expectedHorizonMonths: 10,
    collateralType: 'Export Warehouse Receipts + Partial Insurance Endorsements',
    collateralMarketValue: 1_680_000,
    collateralForcedSaleValue: 1_310_000,
    collateralValuer: 'East Africa Collateral Audit',
    collateralValuationDate: '14 Dec 2026',
    securityRegistration: 'Warehouse Receipts Endorsed',
    priorityRanking: 'Pari Passu Pool Security',
    discountRatePct: 17,
    valuationMethod: 'Portfolio Stratification & Recovery Tape',
    exposure: {
      originalPrincipal: 2_800_000,
      outstandingPrincipal: 2_650_000,
      accruedInterest: 96_000,
      defaultInterest: 42_500,
      fees: 22_000,
      recoveryExpenses: 19_000,
      otherAdjustments: -94_000,
      paymentsReceived: 150_000,
      disputedAmount: 94_000,
      totalClaimedExposure: 2_829_500,
      verifiedExposure: 2_735_500,
      askingPrice: 1_272_000,
      indicativeValuation: 1_480_000,
    },
    distressTimeline: [
      { date: '10 May 2026', title: 'Export Pool Originated', detail: '9 agri-processing trade lines funded.', tone: 'neutral' },
      { date: '05 Sep 2026', title: 'Mombasa Port Backlog Delay', detail: 'Initial settlement window missed.', tone: 'warning' },
      { date: '15 Nov 2026', title: 'Pool Moved to NPL Book', detail: 'Consolidated into workout disposal package.', tone: 'danger' },
      { date: '23 Dec 2026', title: 'Portfolio Sale Live', detail: 'Whole or sub-portfolio ($600K+) bids welcome.', tone: 'info' },
    ],
    scenarios: [
      { scenario: 'Base Case', grossRecovery: 1_760_000, enforcementCosts: 118_000, otherCosts: 28_000, realizationMonths: 10, probabilityPct: 40, confidence: 'High', source: 'Modelled', assumption: '7 of 9 obligors settle via export receipts.' },
      { scenario: 'Downside Case', grossRecovery: 1_420_000, enforcementCosts: 146_000, otherCosts: 36_000, realizationMonths: 15, probabilityPct: 25, confidence: 'Medium', source: 'Modelled', assumption: 'Commodity price markdown on warehouse releases.' },
      { scenario: 'Severe Downside', grossRecovery: 980_000, enforcementCosts: 185_000, otherCosts: 44_000, realizationMonths: 22, probabilityPct: 10, confidence: 'Low', source: 'Indicative', assumption: 'Two largest exporters enter administration.' },
      { scenario: 'Collateral Case', grossRecovery: 1_310_000, enforcementCosts: 110_000, otherCosts: 26_000, realizationMonths: 8, probabilityPct: 10, confidence: 'Medium', source: 'Appraisal', assumption: 'Warehouse receipt auction liquidation.' },
      { scenario: 'Negotiated Settlement', grossRecovery: 1_620_000, enforcementCosts: 45_000, otherCosts: 18_000, realizationMonths: 6, probabilityPct: 10, confidence: 'Medium', source: 'Indicative', assumption: 'Coordinated discount payoff across pool.' },
      { scenario: 'Legal Enforcement', grossRecovery: 1_920_000, enforcementCosts: 215_000, otherCosts: 42_000, realizationMonths: 18, probabilityPct: 5, confidence: 'Low', source: 'Contractual', assumption: 'Full recovery plus insurance payout.' },
    ],
    bidsCount: 2,
    highestBid: 1_180_000,
    auctionEnds: '22 Jan 2027 · 16:00 UTC',
    dataRoomAccess: 'Qualified Buyers',
    evidenceScorePct: 89,
    disputeNote: '1 of 9 invoices carries $94K moisture-quality claim.',
  },
  'DRR-2026-65820': {
    opportunityId: 'LIQ-2026-327',
    assetId: 'LIQ-AST-65820',
    positionId: 'BFI-POS-65820-B',
    drrId: 'DRR-2026-65820',
    originalTxnId: 'TXN-2025-512',
    seller: 'Helios Infrastructure Finance',
    category: 'Secured & Collateral-Backed',
    mechanism: 'Buyback Offer',
    bindingRule: 'Conditional',
    distressClass: 'Impaired Exposure',
    daysPastDue: 196,
    firstMissedPayment: '12 Jun 2026',
    defaultDeclarationDate: '01 Sep 2026',
    defaultReason: 'Municipal off-taker payment arrears interrupted SPV cash sweep.',
    insolvencyStatus: 'None Verified',
    enforcementStatus: 'Originator buyback window active through 12 Jan 2027.',
    transferability: 'Consent Required',
    transferStructure: 'Contractual Repurchase or Third-Party Assignment',
    consentRequirements: 'Originator ROFR waiver required for third-party buyer.',
    recoveryMandateBehavior: 'None Appointed',
    expectedRecoveryLow: 980_000,
    expectedRecoveryHigh: 1_320_000,
    expectedHorizonMonths: 8,
    collateralType: '6 Modular Solar Arrays + Metering Cash Sweep',
    collateralMarketValue: 1_490_000,
    collateralForcedSaleValue: 1_240_000,
    collateralValuer: 'GreenGrid Technical Auditors',
    collateralValuationDate: '11 Dec 2026',
    securityRegistration: 'South Africa Notarial Bond Active',
    priorityRanking: 'First-Ranking Equipment Bond',
    discountRatePct: 15,
    valuationMethod: 'Collateral Forced-Sale & Buyback Floor',
    exposure: {
      originalPrincipal: 1_960_000,
      outstandingPrincipal: 1_840_000,
      accruedInterest: 84_200,
      defaultInterest: 49_800,
      fees: 15_000,
      recoveryExpenses: 11_400,
      otherAdjustments: 0,
      paymentsReceived: 120_000,
      disputedAmount: 0,
      totalClaimedExposure: 2_000_400,
      verifiedExposure: 2_000_400,
      askingPrice: 956_800,
      indicativeValuation: 1_125_000,
    },
    distressTimeline: [
      { date: '18 Mar 2025', title: 'Microgrid Hardware Funded', detail: '6 commercial solar sites commissioned.', tone: 'neutral' },
      { date: '12 Jun 2026', title: 'Off-Taker Payment Lag', detail: 'Debt service reserve partially drawn.', tone: 'warning' },
      { date: '01 Sep 2026', title: 'Impairment Notice Filed', detail: 'Originator notified under repurchase clause.', tone: 'danger' },
      { date: '19 Dec 2026', title: 'Buyback Track Published', detail: 'Repurchase proposal at 52% face open.', tone: 'info' },
    ],
    scenarios: [
      { scenario: 'Base Case', grossRecovery: 1_240_000, enforcementCosts: 54_000, otherCosts: 14_000, realizationMonths: 8, probabilityPct: 45, confidence: 'High', source: 'Appraisal', assumption: 'Originator or IPP redeploys modular arrays.' },
      { scenario: 'Downside Case', grossRecovery: 1_010_000, enforcementCosts: 72_000, otherCosts: 18_000, realizationMonths: 14, probabilityPct: 20, confidence: 'Medium', source: 'Modelled', assumption: 'Relocation & decommissioning discount.' },
      { scenario: 'Severe Downside', grossRecovery: 760_000, enforcementCosts: 98_000, otherCosts: 24_000, realizationMonths: 20, probabilityPct: 10, confidence: 'Low', source: 'Indicative', assumption: 'Salvage hardware liquidation only.' },
      { scenario: 'Collateral Case', grossRecovery: 1_240_000, enforcementCosts: 68_000, otherCosts: 16_000, realizationMonths: 9, probabilityPct: 15, confidence: 'High', source: 'Appraisal', assumption: 'Direct notarial bond enforcement.' },
      { scenario: 'Negotiated Settlement', grossRecovery: 990_000, enforcementCosts: 12_000, otherCosts: 6_000, realizationMonths: 2, probabilityPct: 5, confidence: 'High', source: 'Contractual', assumption: 'Immediate buyback close at 53.8% face.' },
      { scenario: 'Legal Enforcement', grossRecovery: 1_320_000, enforcementCosts: 122_000, otherCosts: 22_000, realizationMonths: 16, probabilityPct: 5, confidence: 'Medium', source: 'Modelled', assumption: 'Full enforcement plus active PPA arrears.' },
    ],
    bidsCount: 1,
    highestBid: 956_800,
    auctionEnds: '12 Jan 2027 · 17:00 UTC',
    dataRoomAccess: 'Qualified Buyers',
    evidenceScorePct: 95,
    disputeNote: 'Undisputed principal; metering revenue sweep active.',
  },
  'DRR-2026-67402': {
    opportunityId: 'LIQ-2026-331',
    assetId: 'LIQ-AST-67402',
    drrId: 'DRR-2026-67402',
    originalTxnId: 'TXN-2026-205',
    seller: 'Thames Shipping Factoring',
    category: 'Special Situations & Portfolios',
    mechanism: 'Recovery-Linked',
    bindingRule: 'Indicative',
    distressClass: 'Enforcement Stage',
    daysPastDue: 94,
    firstMissedPayment: '23 Sep 2026',
    defaultDeclarationDate: '14 Nov 2026',
    defaultReason: 'Disputed port demurrage schedule escalated to London arbitration.',
    insolvencyStatus: 'None Verified',
    enforcementStatus: 'LMAA arbitration initiated; recovery-linked exit structured.',
    transferability: 'Transferable with Conditions',
    transferStructure: 'Equitable Assignment + Profit-Share Waterfall',
    consentRequirements: 'Notice of assignment to charterer & P&I club.',
    recoveryPartner: 'Baltic Maritime Recovery LLP',
    recoveryMandateRef: 'MAN-REC-472',
    recoveryMandateBehavior: 'Continues Post-Sale',
    expectedRecoveryLow: 420_000,
    expectedRecoveryHigh: 660_000,
    expectedHorizonMonths: 10,
    collateralType: 'Charterparty Earnings Assignment + P&I Notification',
    collateralMarketValue: 540_000,
    collateralForcedSaleValue: 390_000,
    collateralValuer: 'Clarksons Claims Advisory',
    collateralValuationDate: '17 Dec 2026',
    securityRegistration: 'Equitable Assignment Notice Logged',
    priorityRanking: 'Maritime Lien / Assignment',
    discountRatePct: 18,
    valuationMethod: 'Recovery-Linked Waterfall (Upfront + 35% Upside)',
    exposure: {
      originalPrincipal: 780_000,
      outstandingPrincipal: 780_000,
      accruedInterest: 28_400,
      defaultInterest: 16_900,
      fees: 11_000,
      recoveryExpenses: 22_000,
      otherAdjustments: -68_000,
      paymentsReceived: 0,
      disputedAmount: 68_000,
      totalClaimedExposure: 858_300,
      verifiedExposure: 790_300,
      askingPrice: 343_200,
      indicativeValuation: 428_000,
    },
    distressTimeline: [
      { date: '12 Jul 2026', title: 'Demurrage Statement Issued', detail: 'Rotterdam discharge delay claim billed.', tone: 'neutral' },
      { date: '23 Sep 2026', title: 'Payment Overdue', detail: 'Charterer contested 68K weather window.', tone: 'warning' },
      { date: '14 Nov 2026', title: 'Arbitration Notice Served', detail: 'Sole arbitrator appointed under LMAA terms.', tone: 'danger' },
      { date: '20 Dec 2026', title: 'Recovery-Linked Structure Live', detail: '44% upfront floor + 35% net recovery share.', tone: 'info' },
    ],
    scenarios: [
      { scenario: 'Base Case', grossRecovery: 580_000, enforcementCosts: 62_000, otherCosts: 12_000, realizationMonths: 10, probabilityPct: 40, confidence: 'Medium', source: 'Modelled', assumption: 'LMAA award at ~74% face value.' },
      { scenario: 'Downside Case', grossRecovery: 430_000, enforcementCosts: 78_000, otherCosts: 14_000, realizationMonths: 15, probabilityPct: 25, confidence: 'Medium', source: 'Modelled', assumption: 'Weather-exception deduction upheld.' },
      { scenario: 'Severe Downside', grossRecovery: 280_000, enforcementCosts: 95_000, otherCosts: 18_000, realizationMonths: 20, probabilityPct: 10, confidence: 'Low', source: 'Indicative', assumption: 'Extended enforcement against offshore hull SPV.' },
      { scenario: 'Collateral Case', grossRecovery: 390_000, enforcementCosts: 58_000, otherCosts: 10_000, realizationMonths: 9, probabilityPct: 10, confidence: 'Medium', source: 'Appraisal', assumption: 'Security-posted escrow release.' },
      { scenario: 'Negotiated Settlement', grossRecovery: 510_000, enforcementCosts: 18_000, otherCosts: 6_000, realizationMonths: 4, probabilityPct: 10, confidence: 'Medium', source: 'Indicative', assumption: 'Pre-hearing commercial settlement.' },
      { scenario: 'Legal Enforcement', grossRecovery: 660_000, enforcementCosts: 92_000, otherCosts: 16_000, realizationMonths: 16, probabilityPct: 5, confidence: 'Medium', source: 'Contractual', assumption: 'Full award plus legal cost recovery.' },
    ],
    bidsCount: 1,
    highestBid: 343_200,
    auctionEnds: '28 Jan 2027 · 17:00 GMT',
    dataRoomAccess: 'NDA Required',
    evidenceScorePct: 90,
    disputeNote: 'Partial £68K demurrage calculation under arbitration review.',
  },
};

export const HELD_DISTRESSED_POSITIONS: HeldDistressedPosition[] = [
  {
    positionId: 'POS-HC-402',
    drrId: 'DRR-2026-59210',
    originalTxnId: 'TXN-2025-882',
    title: 'Overdue Commercial Fleet Leasing Portfolio (128 DPD)',
    debtor: 'Continental Haulage Corp',
    currency: 'USD',
    originalPrincipal: 1_650_000,
    outstandingPrincipal: 1_480_000,
    totalExposure: 1_601_600,
    daysPastDue: 128,
    distressClass: 'Contractual Default',
    recoveryStatus: 'Active Mandate',
    collateralSummary: '14 heavy commercial trucks ($890K FSV)',
    legalStatus: 'Transferable',
    liquidationStatus: 'Listed',
    encumbrance: 'Unencumbered — SPV consent logged',
    recommendedMechanism: 'Open Auction',
  },
  {
    positionId: 'POS-HC-419',
    drrId: 'DRR-2026-70815',
    originalTxnId: 'TXN-2025-941',
    title: 'West Africa Telecom Spare-Parts Credit Line (108 DPD)',
    debtor: 'Sahel Connect Infrastructure',
    currency: 'USD',
    originalPrincipal: 850_000,
    outstandingPrincipal: 760_000,
    totalExposure: 814_200,
    daysPastDue: 108,
    distressClass: 'Persistent Delinquency',
    recoveryStatus: 'Not Started',
    collateralSummary: 'Bonded warehouse inventory + parent comfort letter',
    legalStatus: 'Transferable with Conditions',
    liquidationStatus: 'Eligible',
    encumbrance: 'Clear — IC disposal memo pending',
    recommendedMechanism: 'Negotiated Sale',
  },
  {
    positionId: 'POS-HC-424',
    drrId: 'DRR-2026-71502',
    originalTxnId: 'TXN-2026-044',
    title: 'Iberian Textile Export Receivable Tranche (151 DPD)',
    debtor: 'Moda Sur Distribución SL',
    currency: 'EUR',
    originalPrincipal: 640_000,
    outstandingPrincipal: 640_000,
    totalExposure: 682_400,
    daysPastDue: 151,
    distressClass: 'Restructured Exposure',
    recoveryStatus: 'Legal Escalated',
    collateralSummary: 'Unsecured — credit insurance claim 70% filed',
    legalStatus: 'Consent Required',
    liquidationStatus: 'Conditional',
    encumbrance: 'Insurer subrogation waiver required',
    recommendedMechanism: 'Sealed Bid',
  },
];

export const INITIAL_LIQUIDATION_LISTINGS: LiquidationListingRecord[] = [
  {
    id: 'LST-LIQ-304',
    assetId: 'LIQ-AST-59210',
    drrId: 'DRR-2026-59210',
    title: 'Overdue Commercial Fleet Leasing Portfolio (128 DPD)',
    category: 'Secured & Collateral-Backed',
    currency: 'USD',
    outstandingExposure: 1_601_600,
    askingPrice: 680_000,
    reservePrice: 680_000,
    mechanism: 'Open Auction',
    offersCount: 3,
    highestOffer: 710_000,
    listedDate: '24 Dec 2026',
    closingDate: '04 Jan 2027',
    status: 'Active Auction',
    disclosureLevel: 'Qualified Buyers',
  },
  {
    id: 'LST-LIQ-311',
    assetId: 'LIQ-AST-61044',
    drrId: 'DRR-2026-61044',
    title: 'Distressed Construction Supply Claim (164 DPD)',
    category: 'Distressed Receivables',
    currency: 'USD',
    outstandingExposure: 973_000,
    askingPrice: 365_000,
    reservePrice: 350_000,
    mechanism: 'Sealed Bid',
    offersCount: 4,
    listedDate: '21 Dec 2026',
    closingDate: '09 Jan 2027',
    status: 'Published',
    disclosureLevel: 'NDA Required',
  },
  {
    id: 'LST-LIQ-419',
    assetId: 'LIQ-AST-70815',
    drrId: 'DRR-2026-70815',
    title: 'West Africa Telecom Spare-Parts Credit Line (108 DPD)',
    category: 'Distressed Investment Positions',
    currency: 'USD',
    outstandingExposure: 814_200,
    askingPrice: 448_000,
    mechanism: 'Negotiated Sale',
    offersCount: 0,
    listedDate: '26 Dec 2026',
    closingDate: '25 Jan 2027',
    status: 'Eligibility Review',
    disclosureLevel: 'Qualified Buyers',
  },
];

export const INITIAL_AUCTIONS: AuctionConfigRecord[] = [
  {
    id: 'AUC-2026-091',
    listingId: 'LST-LIQ-304',
    drrId: 'DRR-2026-59210',
    title: 'Overdue Commercial Fleet Leasing Portfolio (128 DPD)',
    auctionType: 'Open Auction',
    currency: 'USD',
    startingBid: 620_000,
    reservePrice: 680_000,
    minIncrement: 15_000,
    antiSnipingMinutes: 5,
    bidSecurityPct: 5,
    bidVisibility: 'Qualified Bidders',
    opensAt: '24 Dec 2026 · 09:00 UTC',
    closesAt: '04 Jan 2027 · 17:00 UTC',
    qualifiedBidders: 6,
    totalBids: 3,
    status: 'Open',
  },
  {
    id: 'AUC-2026-094',
    listingId: 'LST-LIQ-311',
    drrId: 'DRR-2026-61044',
    title: 'Distressed Construction Supply Claim (164 DPD)',
    auctionType: 'Sealed Bid',
    currency: 'USD',
    startingBid: 300_000,
    reservePrice: 350_000,
    minIncrement: 10_000,
    antiSnipingMinutes: 0,
    bidSecurityPct: 3,
    bidVisibility: 'Sealed Until Opening',
    opensAt: '21 Dec 2026 · 09:00 UTC',
    closesAt: '09 Jan 2027 · 15:00 UTC',
    qualifiedBidders: 5,
    totalBids: 4,
    status: 'Sealed — Locked',
    sealedOpened: false,
    integrityFlag: 'Related-party screening check queued for 1 late registrant (review pending).',
  },
];

export const LIQUIDATION_BUYERS: LiquidationBuyerProfile[] = [
  {
    id: 'BYR-01',
    name: 'Apex Distressed Capital',
    initials: 'AD',
    category: 'Distressed-Debt Fund',
    jurisdiction: 'United Kingdom',
    assetAppetite: ['Secured & Collateral-Backed', 'Distressed Investment Positions'],
    preferredCountries: ['Kenya', 'South Africa', 'Germany'],
    ticketRange: '$500K – $5.0M',
    discountPreference: '35% – 60% off principal',
    maxDpd: 240,
    collateralPreference: 'First-ranking equipment / fleet',
    enforcementCapability: 'In-house regional counsel & repossession desk',
    qualification: 'Qualified',
    capacityUsdM: 42,
    accent: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'BYR-02',
    name: 'Helvetia Special Situations',
    initials: 'HS',
    category: 'Special-Situations Fund',
    jurisdiction: 'Switzerland',
    assetAppetite: ['Special Situations & Portfolios', 'Distressed Investment Positions'],
    preferredCountries: ['Germany', 'United Kingdom', 'Kenya'],
    ticketRange: '$400K – $8.0M',
    discountPreference: '40% – 58% off principal',
    maxDpd: 270,
    collateralPreference: 'Plant charges & arbitration claims',
    enforcementCapability: 'Cross-border restructuring & LMAA specialists',
    qualification: 'Qualified',
    capacityUsdM: 68,
    accent: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'BYR-03',
    name: 'African Factoring Partners',
    initials: 'AF',
    category: 'Factoring Company',
    jurisdiction: 'Mauritius',
    assetAppetite: ['Distressed Receivables', 'Special Situations & Portfolios'],
    preferredCountries: ['Kenya', 'Nigeria', 'South Africa'],
    ticketRange: '$250K – $3.5M',
    discountPreference: '45% – 65% off principal',
    maxDpd: 210,
    collateralPreference: 'Warehouse receipts & guarantees',
    enforcementCapability: 'Local field recovery & collection partners',
    qualification: 'Qualified',
    capacityUsdM: 28,
    accent: 'from-amber-600 to-orange-700',
  },
  {
    id: 'BYR-04',
    name: 'Maritime Recovery Desk LLP',
    initials: 'MR',
    category: 'Recovery-Led Acquirer',
    jurisdiction: 'United Kingdom',
    assetAppetite: ['Special Situations & Portfolios', 'Distressed Receivables'],
    preferredCountries: ['United Kingdom', 'Germany'],
    ticketRange: '$250K – $2.0M',
    discountPreference: 'Recovery-linked (35%–55% floor)',
    maxDpd: 180,
    collateralPreference: 'Charterparty & P&I assignments',
    enforcementCapability: 'Admiralty enforcement & arbitration funding',
    qualification: 'Qualified with Restrictions',
    capacityUsdM: 15,
    accent: 'from-slate-700 to-blue-900',
  },
];

export const INITIAL_LIQUIDATION_OFFERS: LiquidationOffer[] = [
  {
    id: 'LOF-501',
    listingId: 'LST-LIQ-304',
    drrId: 'DRR-2026-59210',
    title: 'Overdue Commercial Fleet Leasing Portfolio',
    buyerInstitution: 'Apex Distressed Capital',
    buyerType: 'Distressed-Debt Fund',
    offerType: 'Open Auction Bid',
    currency: 'USD',
    outstandingPrincipal: 1_480_000,
    askingPrice: 680_000,
    offerAmount: 710_000,
    acquisitionSharePct: 100,
    transferStructure: 'Legal Assignment + Chattels Transfer',
    fundingReadiness: 'Verified',
    diligenceStatus: 'Completed',
    legalConditions: 'Low',
    consentComplexity: 'Limited',
    closingDays: 7,
    buyerQualification: 'Qualified',
    expiry: '04 Jan 2027',
    binding: true,
    status: 'Preferred',
    scores: { price: 96, funding: 98, legal: 92, closing: 94, qualification: 96, commercial: 90 },
    version: 2,
    versions: [
      { version: 1, actor: 'Apex Distressed Capital', at: '24 Dec · 11:20', amount: 680_000, structure: 'Cash DvP T+5', note: 'Opening reserve-matching bid.' },
      { version: 2, actor: 'Apex Distressed Capital', at: '25 Dec · 15:40', amount: 710_000, structure: 'Cash DvP T+3', note: 'Improved bid above reserve following truck inspection.' },
    ],
  },
  {
    id: 'LOF-502',
    listingId: 'LST-LIQ-304',
    drrId: 'DRR-2026-59210',
    title: 'Overdue Commercial Fleet Leasing Portfolio',
    buyerInstitution: 'African Factoring Partners',
    buyerType: 'Factoring Company',
    offerType: 'Open Auction Bid',
    currency: 'USD',
    outstandingPrincipal: 1_480_000,
    askingPrice: 680_000,
    offerAmount: 695_000,
    acquisitionSharePct: 100,
    transferStructure: 'Participation + Servicing Transfer',
    fundingReadiness: 'Verified',
    diligenceStatus: 'In Progress',
    legalConditions: 'Medium',
    consentComplexity: 'Moderate',
    closingDays: 14,
    buyerQualification: 'Qualified',
    expiry: '04 Jan 2027',
    binding: false,
    status: 'Under Review',
    scores: { price: 92, funding: 88, legal: 78, closing: 76, qualification: 92, commercial: 82 },
    version: 1,
    versions: [
      { version: 1, actor: 'African Factoring Partners', at: '25 Dec · 09:15', amount: 695_000, structure: 'Escrow DvP T+10', note: 'Subject to final GPS fleet check.' },
    ],
  },
  {
    id: 'LOF-503',
    listingId: 'LST-LIQ-318',
    drrId: 'DRR-2026-62914',
    title: 'Impaired Cold-Chain Logistics Credit Position',
    buyerInstitution: 'Helvetia Special Situations',
    buyerType: 'Special-Situations Fund',
    offerType: 'Negotiated Offer',
    currency: 'EUR',
    outstandingPrincipal: 1_150_000,
    askingPrice: 621_000,
    offerAmount: 598_000,
    acquisitionSharePct: 100,
    transferStructure: 'SPV Beneficial Interest Transfer',
    fundingReadiness: 'Conditional',
    diligenceStatus: 'In Progress',
    legalConditions: 'Low',
    consentComplexity: 'Moderate',
    closingDays: 12,
    buyerQualification: 'Qualified',
    expiry: '16 Jan 2027',
    binding: false,
    status: 'Negotiation',
    scores: { price: 88, funding: 84, legal: 90, closing: 86, qualification: 95, commercial: 85 },
    version: 1,
    versions: [
      { version: 1, actor: 'Helvetia Special Situations', at: '26 Dec · 10:05', amount: 598_000, structure: 'Negotiated Transfer', note: 'Pending trustee consent & final plant inspection.' },
    ],
  },
];

export const INITIAL_DISPOSAL_APPROVALS: DisposalApprovalItem[] = [
  {
    id: 'DAP-2026-118',
    listingId: 'LST-LIQ-304',
    drrId: 'DRR-2026-59210',
    title: 'Overdue Commercial Fleet Leasing Portfolio',
    buyer: 'Apex Distressed Capital',
    currency: 'USD',
    exposure: 1_601_600,
    proposedPrice: 710_000,
    accountingImpact: '−$770K gross write-down vs. principal (offset by existing provision)',
    committee: 'Distressed Credit Disposal Committee',
    approvals: [
      { stage: 'Portfolio Manager Rec.', owner: 'Elena Vance', status: 'Approved' },
      { stage: 'Risk & Valuation Review', owner: 'Marcus Osei', status: 'Approved' },
      { stage: 'Legal & Compliance', owner: 'Claire Bennett', status: 'Pending' },
      { stage: 'Disposal Committee', owner: 'Chair — IC Credit', status: 'Required' },
    ],
    overallStatus: 'Pending Committee',
  },
];

export const INITIAL_LIQ_CONSENTS: LiquidationConsentItem[] = [
  {
    id: 'CNS-L01',
    transactionId: 'LTX-2026-304',
    party: 'Apex Trustee Services Ltd',
    consentType: 'Trustee Approval',
    legalBasis: 'Security Deed Clause 14.2',
    mandatory: true,
    dueDate: '02 Jan 2027',
    owner: 'Legal Counsel',
    status: 'Pending',
  },
  {
    id: 'CNS-L02',
    transactionId: 'LTX-2026-304',
    party: 'Kenya MPSR Registry',
    consentType: 'Security Registry',
    legalBasis: 'Movable Property Security Filing',
    mandatory: true,
    dueDate: '08 Jan 2027',
    owner: 'Closing Desk',
    status: 'Pending',
  },
  {
    id: 'CNS-L03',
    transactionId: 'LTX-2026-304',
    party: 'Apex East Africa Recovery',
    consentType: 'Recovery Partner Release',
    legalBasis: 'Mandate MAN-REC-409 Assignment Addendum',
    mandatory: false,
    dueDate: '05 Jan 2027',
    owner: 'Servicing Desk',
    status: 'Received',
  },
];

export const INITIAL_LIQ_SETTLEMENTS: LiquidationSettlementItem[] = [
  {
    id: 'STL-L01',
    transactionId: 'LTX-2026-304',
    drrId: 'DRR-2026-59210',
    seller: 'Rift Valley Leasing Ltd',
    buyer: 'Apex Distressed Capital',
    currency: 'USD',
    grossPrice: 710_000,
    escrowFee: 3_550,
    legalFees: 6_200,
    withholding: 0,
    valueDate: '07 Jan 2027',
    rail: 'BoldFi Escrow DvP · Std Chartered USD',
    lrmsStatus: 'Pending Legal Close',
    status: 'Awaiting Consents',
  },
];

export const BUYBACK_OPPORTUNITIES: BuybackOpportunity[] = [
  {
    id: 'BBK-2026-014',
    drrId: 'DRR-2026-65820',
    title: 'Solar Microgrid Equipment Facility — Contractual Repurchase',
    buybackProvider: 'Helios Infrastructure Finance',
    basis: 'Contractual Clause',
    currency: 'USD',
    outstandingExposure: 2_000_400,
    proposedRepurchase: 956_800,
    recoveryRatioPct: 52,
    deadline: '12 Jan 2027',
    conditions: 'Notarial bond release & metering sweep transfer upon DvP settlement.',
    status: 'Open Proposal',
  },
  {
    id: 'BBK-2026-018',
    drrId: 'DRR-2026-59210',
    title: 'Fleet Leasing Obligor Sponsor Buyback Option',
    buybackProvider: 'Continental Holdings Ltd',
    basis: 'Discretionary Offer',
    currency: 'USD',
    outstandingExposure: 1_601_600,
    proposedRepurchase: 660_000,
    recoveryRatioPct: 44.6,
    deadline: '03 Jan 2027',
    conditions: 'Below current open auction high bid ($710K) — backup liquidity floor.',
    status: 'IC Review',
  },
];

export const PORTFOLIO_SALE_PACKAGES: PortfolioSalePackage[] = [
  {
    id: 'PRT-2026-009',
    name: 'East Africa Agri-Processing Bulk Receivable Pool',
    assetCount: 9,
    jurisdictions: ['Kenya'],
    currency: 'USD',
    aggregateExposure: 2_735_500,
    askingPrice: 1_272_000,
    minBid: 600_000,
    avgDpd: 112,
    subPortfolioAllowed: true,
    recoveryRangePct: '53% – 70%',
    closingDate: '22 Jan 2027',
    status: 'Accepting Bids',
  },
  {
    id: 'PRT-2026-012',
    name: 'Cross-Border SME Trade Invoice NPL Package',
    assetCount: 14,
    jurisdictions: ['Germany', 'United Kingdom'],
    currency: 'EUR',
    aggregateExposure: 1_890_000,
    askingPrice: 888_300,
    minBid: 850_000,
    avgDpd: 138,
    subPortfolioAllowed: false,
    recoveryRangePct: '49% – 64%',
    closingDate: '30 Jan 2027',
    status: 'Diligence Open',
  },
];

export const RECOVERY_LINKED_DEALS: RecoveryLinkedDeal[] = [
  {
    id: 'RLK-2026-004',
    drrId: 'DRR-2026-67402',
    title: 'Maritime Freight Demurrage Claim — LMAA Arbitration Split',
    partner: 'Baltic Maritime Recovery LLP',
    currency: 'GBP',
    upfrontConsideration: 343_200,
    exposure: 790_300,
    upsideSplitPct: 35,
    milestoneTrigger: 'Net arbitration recoveries above £420,000',
    expectedHorizonMonths: 10,
    status: 'Term Sheet',
  },
  {
    id: 'RLK-2026-007',
    drrId: 'DRR-2026-61044',
    title: 'Construction Supply Claim — Litigation Co-Funding Option',
    partner: 'Meridian West Africa Legal',
    currency: 'USD',
    upfrontConsideration: 320_000,
    exposure: 973_000,
    upsideSplitPct: 30,
    milestoneTrigger: 'Verified enforcement receipts above $450,000',
    expectedHorizonMonths: 12,
    status: 'Under Legal Review',
  },
];

export const LIQUIDATION_PORTFOLIO_HISTORY: LiquidationPortfolioItem[] = [
  {
    id: 'HLIQ-01',
    drrId: 'DRR-2026-44120',
    title: 'Port Crane Lease Defaulted Tranche',
    role: 'Acquired',
    category: 'Secured & Collateral-Backed',
    currency: 'USD',
    exposure: 1_120_000,
    settledPrice: 537_600,
    discountToExposurePct: 52.0,
    projectedOrRealizedRecoveryPct: 67.4,
    closedDate: '14 Oct 2026',
    status: 'In Recovery',
  },
  {
    id: 'HLIQ-02',
    drrId: 'DRR-2026-40918',
    title: 'Overdue Pharmaceutical Distributor Invoice Pool',
    role: 'Disposed',
    category: 'Distressed Receivables',
    currency: 'EUR',
    exposure: 840_000,
    settledPrice: 436_800,
    discountToExposurePct: 48.0,
    projectedOrRealizedRecoveryPct: 52.0,
    closedDate: '02 Nov 2026',
    status: 'Closed Sale',
  },
  {
    id: 'HLIQ-03',
    drrId: 'DRR-2026-38440',
    title: 'Secured Cold-Storage Equipment Note',
    role: 'Acquired',
    category: 'Secured & Collateral-Backed',
    currency: 'GBP',
    exposure: 690_000,
    settledPrice: 358_800,
    discountToExposurePct: 48.0,
    projectedOrRealizedRecoveryPct: 71.2,
    closedDate: '29 Nov 2026',
    status: 'Realized',
  },
];

export const LIQUIDATION_MARKET_SERIES = [
  { month: 'Jul', avgPricePct: 45.2, avgRecoveryPct: 58.0, volumeUsdM: 4.1 },
  { month: 'Aug', avgPricePct: 46.8, avgRecoveryPct: 59.5, volumeUsdM: 5.3 },
  { month: 'Sep', avgPricePct: 47.4, avgRecoveryPct: 60.2, volumeUsdM: 4.9 },
  { month: 'Oct', avgPricePct: 48.9, avgRecoveryPct: 62.1, volumeUsdM: 6.4 },
  { month: 'Nov', avgPricePct: 47.6, avgRecoveryPct: 61.4, volumeUsdM: 7.2 },
  { month: 'Dec', avgPricePct: 49.4, avgRecoveryPct: 63.8, volumeUsdM: 8.6 },
];
