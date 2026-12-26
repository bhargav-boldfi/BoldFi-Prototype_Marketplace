export type MarketType = 'primary' | 'secondary' | 'liquidation' | 'recovery';

export interface InstitutionalUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  title: string;
  institution: string;
  jurisdiction: string;
  verified: boolean;
  avatarSrc?: string;
}

export interface VerificationChecks {
  institutionVerified: boolean;
  assetVerified: boolean;
  evidenceComplete: boolean;
  legalReviewed: boolean;
  ownershipVerified: boolean;
  amlCleared: boolean;
  transferable: boolean;
}

export interface EvidenceDoc {
  id: string;
  title: string;
  type: string;
  status: 'Verified' | 'Submitted' | 'Restricted';
  date: string;
  size: string;
  confidential?: boolean;
}

export interface DrrTimelineEvent {
  date: string;
  title: string;
  actor: string;
  stage: string;
  note: string;
}

export interface Opportunity {
  id: string;
  drrId: string;
  tokenSymbol?: string;
  market: MarketType;
  title: string;
  assetCategory: string;
  industry: string;
  originator: string;
  obligor: string;
  jurisdiction: string;
  obligorCountry: string;
  currency: 'USD' | 'EUR' | 'GBP';
  faceValue: number;
  headlineAmount: number;
  headlineLabel: string;
  maturityDate: string;
  tenorDays: number;
  indicativeRate: string;
  rateLabel: string;
  riskGrade: 'A-' | 'BBB+' | 'BBB' | 'BB+' | 'BB' | 'B+';
  listingStatus: string;
  saleMechanism?: 'Open Auction' | 'Sealed Bid' | 'Negotiated Sale' | 'Buyback Offer' | 'Direct Mandate';
  daysOverdue?: number;
  recoveryProb?: number;
  fraudProb?: string;
  liquidityScore?: number;
  advanceRate?: string;
  existingFinancing?: number;
  minimumTicket?: number;
  deadline: string;
  featured?: boolean;
  recommendedReason?: string;
  listedAt: string;
  pricingBasis: 'Indicative' | 'Requested' | 'Proposed' | 'Reserve';
  summary: string;
  governingLaw: string;
  assignmentEligibility: string;
  collateral: string;
  disputeStatus: string;
  image: string;
  verification: VerificationChecks;
  documents: EvidenceDoc[];
  timeline: DrrTimelineEvent[];
}

export interface Institution {
  id: string;
  name: string;
  initials: string;
  category:
    | 'Bank'
    | 'Capital Provider'
    | 'Investment Fund'
    | 'Factoring Company'
    | 'Liquidity Provider'
    | 'Recovery Agency'
    | 'Legal Firm'
    | 'SPV / Trustee';
  jurisdictions: string[];
  verified: boolean;
  capabilities: string[];
  assetClasses: string[];
  languages: string[];
  capacity: string;
  performanceMetric: string;
  description: string;
  accent: string;
}

export interface OfferRecord {
  id: string;
  opportunityId: string;
  drrId: string;
  market: MarketType;
  offerType:
    | 'Expression of Interest'
    | 'Token Trade Order'
    | 'Liquidation Bid'
    | 'Recovery Proposal';
  counterparty: string;
  amount: number;
  currency: string;
  terms: string;
  binding: boolean;
  version: number;
  expiry: string;
  approvalStatus: 'Pending Approval' | 'Approved';
  status: 'Submitted' | 'Counteroffer' | 'Accepted' | 'Under Review';
  notes: string;
}

export interface TokenInstrument {
  symbol: string;
  drrId: string;
  name: string;
  issuer: string;
  currency: 'USD' | 'EUR';
  parValue: number;
  lastPricePct: number;
  change24h: string;
  ytmPct: number;
  volume24h: number;
  availableUnits: number;
  rating: string;
  maturity: string;
  settlement: string;
  bids: { pricePct: number; size: number }[];
  asks: { pricePct: number; size: number }[];
}

export interface TokenTradeRecord {
  id: string;
  symbol: string;
  drrId: string;
  side: 'Buy' | 'Sell';
  notional: number;
  currency: string;
  pricePct: number;
  settlementAmount: number;
  walletUsed: string;
  at: string;
  status: 'Settling (DvP)' | 'Settled' | 'Awaiting Sign-off';
}

export interface WalletAccount {
  id: string;
  label: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'USDC';
  rail: string;
  accountMasked: string;
  available: number;
  escrowHold: number;
  status: 'Verified' | 'Active';
}

export interface PaymentTx {
  id: string;
  type: 'Deposit' | 'Withdrawal' | 'DvP Settlement' | 'Escrow Release' | 'FX Conversion';
  counterparty: string;
  reference: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'USDC';
  amount: number;
  direction: 'in' | 'out';
  at: string;
  status: 'Settled' | 'Processing' | 'Escrow Held';
}

export interface TransactionRecord {
  id: string;
  type: 'Primary Financing' | 'Tokenised DRR Trade' | 'Liquidation Acquisition' | 'Recovery Settlement';
  drrId: string;
  title: string;
  counterparty: string;
  amount: number;
  currency: string;
  initiatedDate: string;
  lastUpdated: string;
  status:
    | 'Approval Pending'
    | 'Authorization Pending'
    | 'Settlement Processing'
    | 'Completed';
  stageIndex: number;
  tsasRequired: number;
  tsasSigned: number;
  settlementRef: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  category: 'Opportunity' | 'EOI & Offer' | 'Token Trade' | 'Wallet' | 'Approval';
  summary: string;
  at: string;
  read: boolean;
  targetPath: string;
}

export const MARKET_META: Record<
  MarketType,
  {
    key: MarketType;
    name: string;
    shortName: string;
    tagline: string;
    route: string;
    statLabel: string;
    image: string;
  }
> = {
  primary: {
    key: 'primary',
    name: 'Primary Financing',
    shortName: 'Primary',
    tagline: 'Review verified trade receivables published by originators and submit expressions of interest or funding terms.',
    route: '/marketplace/primary',
    statLabel: 'Financing Requested',
    image: 'images/market-primary.jpg',
  },
  secondary: {
    key: 'secondary',
    name: 'Secondary & DRR Trading',
    shortName: 'Secondary',
    tagline: 'Trade tokenised DRR positions between verified institutions with DvP wallet settlement and trustee updates.',
    route: '/marketplace/secondary',
    statLabel: 'Transferable Value',
    image: 'images/market-secondary.jpg',
  },
  liquidation: {
    key: 'liquidation',
    name: 'Liquidation Market',
    shortName: 'Liquidation',
    tagline: 'Structured price discovery, open auctions, and negotiated acquisitions for overdue or distressed assets.',
    route: '/marketplace/liquidation',
    statLabel: 'Distressed Exposure',
    image: 'images/market-liquidation.jpg',
  },
  recovery: {
    key: 'recovery',
    name: 'Recovery & Enforcement',
    shortName: 'Recovery',
    tagline: 'Evaluate published recovery mandates and connect with accredited enforcement agencies and legal counsel.',
    route: '/marketplace/recovery',
    statLabel: 'Active Claims',
    image: 'images/market-recovery.jpg',
  },
};

export function formatMoney(amount: number, currency = 'USD'): string {
  const sym =
    currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'USDC' ? 'USDC ' : '$';
  if (amount >= 1_000_000) return `${sym}${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `${sym}${(amount / 1_000).toFixed(0)}K`;
  return `${sym}${amount.toLocaleString('en-US')}`;
}

export function formatMoneyExact(amount: number, currency = 'USD'): string {
  if (currency === 'USDC') {
    return `${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })} USDC`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
