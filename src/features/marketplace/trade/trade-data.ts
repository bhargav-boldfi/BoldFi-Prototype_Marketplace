export type TradingMechanism =
  | 'Primary Subscription'
  | 'Secondary Order Book'
  | 'RFQ'
  | 'Negotiated Trade'
  | 'Block Trade'
  | 'Portfolio Trade'
  | 'Auction'
  | 'Redemption'
  | 'Transfer';

export type InstrumentMarketStatus =
  | 'Trading Open'
  | 'Subscription Open'
  | 'RFQ Only'
  | 'Auction Only'
  | 'Restricted'
  | 'Matured';

export function toUsdEq(amount: number, currency: string): number {
  const fx = currency === 'EUR' ? 1.09 : currency === 'GBP' ? 1.27 : 1;
  return amount * fx;
}

export interface TokenMetaRecord {
  symbol: string;
  drrId: string;
  tokenId: string;
  contractAddress: string;
  network: string;
  standard: string;
  decimals: number;
  originator: string;
  debtor: string;
  sector: string;
  jurisdiction: string;
  governingLaw: string;
  spvTrustee: string;
  custodyModel: string;
  marketStatus: InstrumentMarketStatus;
  supportedMechanisms: TradingMechanism[];
  minOrderNotional: number;
  lrmsStatus: 'Verified' | 'Consent Required';
  eaasStatus: 'Complete' | 'Partial';
  transferRestrictions: string;
  rightsScope: string;
  settlementModel: 'Off-Chain Cash / On-Chain Token' | 'Custodian-Mediated DvP' | 'Escrow Settlement';
  indicativeValuePct: number;
  couponNote: string;
  priceHistory: { date: string; pricePct: number; volumeK: number }[];
}

export interface PrimaryOfferingItem {
  id: string;
  drrId: string;
  symbol: string;
  title: string;
  issuer: string;
  currency: 'USD' | 'EUR';
  targetAmount: number;
  subscribedAmount: number;
  unitPricePct: number;
  minTicket: number;
  maxTicket: number;
  allocationMethod: 'Pro-Rata' | 'First-Come-First-Served' | 'Discretionary (Governed)';
  windowCloses: string;
  indicativeYieldPct: number;
  status: 'Subscription Open' | 'Upcoming' | 'Oversubscribed';
}

export interface RfqRecord {
  id: string;
  symbol: string;
  drrId: string;
  side: 'Buy' | 'Sell' | 'Two-Way';
  quantity: number;
  currency: 'USD' | 'EUR';
  targetPricePct: number;
  counterparty: string;
  quoteType: 'Firm' | 'Indicative';
  quotedPricePct?: number;
  expiry: string;
  status: 'Quotes Received' | 'Evaluation' | 'Counteroffer' | 'Accepted' | 'Expired';
}

export interface BlockPortfolioTradeItem {
  id: string;
  type: 'Block Trade' | 'Portfolio Trade';
  title: string;
  includedDrrs: string[];
  counterparty: string;
  currency: 'USD' | 'EUR';
  notional: number;
  agreedPricePct: number;
  allocationSummary: string;
  status: 'Diligence Review' | 'Approval Pending' | 'Confirmed';
}

export interface TokenAuctionItem {
  id: string;
  symbol: string;
  drrId: string;
  mechanism: 'Open Ascending' | 'Sealed-Bid' | 'Dutch Auction';
  currency: 'USD' | 'EUR';
  notional: number;
  startingPct: number;
  reservePct: number;
  highBidPct?: number;
  qualifiedBidders: number;
  closesAt: string;
  status: 'Open' | 'Sealed — Locked' | 'Closing Soon';
}

export interface TradeOrderItem {
  id: string;
  symbol: string;
  drrId: string;
  side: 'Buy' | 'Sell';
  orderType: 'Limit' | 'Marketable' | 'RFQ-Linked' | 'Subscription' | 'Block';
  timeInForce: 'Day' | 'GTC' | 'GTD' | 'IOC' | 'FOK';
  quantity: number;
  filledQty: number;
  limitPricePct: number;
  avgExecPct?: number;
  currency: 'USD' | 'EUR';
  createdBy: string;
  approvalStatus: 'Approved' | 'Pending TSAS';
  status: 'Open' | 'Partially Filled' | 'Filled' | 'Cancelled' | 'Approval Pending';
  updatedAt: string;
}

export interface TradeConfirmationItem {
  id: string;
  executionId: string;
  symbol: string;
  drrId: string;
  buyer: string;
  seller: string;
  quantity: number;
  pricePct: number;
  currency: 'USD' | 'EUR';
  fees: number;
  tradeDate: string;
  settlementDate: string;
  version: number;
  status: 'Sent to Counterparty' | 'Acknowledged' | 'Settlement Initiated' | 'Settled';
}

export interface SettlementInstructionItem {
  id: string;
  confirmationId: string;
  symbol: string;
  drrId: string;
  currency: 'USD' | 'EUR';
  quantity: number;
  netCash: number;
  model: 'Off-Chain Cash / On-Chain Token' | 'Custodian-Mediated DvP' | 'Escrow Settlement';
  cashLeg: 'Confirmed' | 'Funding Pending' | 'Exception';
  tokenLeg: 'Confirmed' | 'Transfer Pending' | 'Whitelist Hold';
  legalLeg: 'LRMS Updated' | 'Consent Pending';
  txHash?: string;
  valueDate: string;
  status: 'Settled' | 'Funding Pending' | 'Token Transfer Pending' | 'Exception';
}

export interface CustodyWalletItem {
  id: string;
  name: string;
  address: string;
  network: string;
  custodian: string;
  model: 'Institutional Multi-Sig' | 'Qualified Custodian' | 'HSM-Backed' | 'SPV Trustee Vault';
  signers: string;
  whitelisted: boolean;
  availableUsdEq: number;
  lockedUsdEq: number;
  status: 'Active' | 'Pending Review';
}

export interface TokenTransferItem {
  id: string;
  symbol: string;
  drrId: string;
  category: 'Secondary Trade Transfer' | 'Custodian Reallocation' | 'Redemption Transfer';
  fromWallet: string;
  toWallet: string;
  quantity: number;
  consentStatus: 'Cleared' | 'Pending';
  status: 'Authorised' | 'Network Confirmation' | 'Completed';
}

export interface RedemptionItem {
  id: string;
  symbol: string;
  drrId: string;
  type: 'Scheduled Maturity' | 'Partial Principal Repayment' | 'Early Redemption' | 'Recovery Distribution';
  currency: 'USD' | 'EUR';
  principalDue: number;
  couponDue: number;
  paymentDate: string;
  burnStatus: 'Pending Cash Confirmation' | 'Burn Scheduled' | 'Burned';
  status: 'Upcoming' | 'Payment Processing' | 'Completed';
}

export interface TokenPositionItem {
  symbol: string;
  drrId: string;
  name: string;
  currency: 'USD' | 'EUR';
  heldQty: number;
  lockedQty: number;
  avgCostPct: number;
  indicativePct: number;
  maturityDate: string;
  custodyWallet: string;
  status: 'Performing' | 'Maturing Soon' | 'Restricted';
}

export interface CorporateActionItem {
  id: string;
  symbol: string;
  type: 'Coupon Distribution' | 'Partial Principal Amortization' | 'Consent Vote' | 'Maturity Notice';
  recordDate: string;
  payDate: string;
  amountLabel: string;
  status: 'Scheduled' | 'Action Required' | 'Paid';
}

export interface PriceAlertItem {
  id: string;
  symbol: string;
  condition: string;
  channel: 'In-App & Email' | 'In-App';
  active: boolean;
}

export interface TradeExceptionItem {
  id: string;
  tradeRef: string;
  leg: 'Cash Leg' | 'Token Leg' | 'Legal Leg' | 'Order Validation';
  severity: 'Critical' | 'High' | 'Medium';
  summary: string;
  status: 'Open' | 'Investigating' | 'Resolved';
}

export const TOKEN_META_MAP: Record<string, TokenMetaRecord> = {
  'tDRR-74109': {
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    tokenId: 'TKN-BFI-74109',
    contractAddress: '0x7410…9cA2',
    network: 'BoldFi Permissioned EVM',
    standard: 'ERC-3643 (Permissioned)',
    decimals: 2,
    originator: 'Meridian Trade Capital',
    debtor: 'Atlantic Metals Corp',
    sector: 'Industrial Metals',
    jurisdiction: 'United Kingdom',
    governingLaw: 'English Law',
    spvTrustee: 'Apex Trustee Services Ltd',
    custodyModel: 'Qualified Custodian (Segregated)',
    marketStatus: 'Trading Open',
    supportedMechanisms: ['Secondary Order Book', 'RFQ', 'Block Trade', 'Transfer'],
    minOrderNotional: 50_000,
    lrmsStatus: 'Verified',
    eaasStatus: 'Complete',
    transferRestrictions: 'Whitelisted KYB institutional investors only · no retail distribution.',
    rightsScope: 'Economic beneficial interest; legal title retained by SPV Trustee.',
    settlementModel: 'Off-Chain Cash / On-Chain Token',
    indicativeValuePct: 96.6,
    couponNote: 'Discount-to-par bullet repayment at maturity',
    priceHistory: [
      { date: '18 Dec', pricePct: 96.1, volumeK: 320 },
      { date: '20 Dec', pricePct: 96.25, volumeK: 480 },
      { date: '22 Dec', pricePct: 96.3, volumeK: 290 },
      { date: '24 Dec', pricePct: 96.42, volumeK: 610 },
      { date: '26 Dec', pricePct: 96.5, volumeK: 750 },
    ],
  },
  'tDRR-79033': {
    symbol: 'tDRR-79033',
    drrId: 'DRR-2026-79033',
    tokenId: 'TKN-BFI-79033',
    contractAddress: '0x7903…3eF1',
    network: 'BoldFi Permissioned EVM',
    standard: 'ERC-3643 (Permissioned)',
    decimals: 2,
    originator: 'Atlas Credit Partners',
    debtor: 'Regional FMCG Distributors',
    sector: 'Consumer & FMCG',
    jurisdiction: 'Kenya',
    governingLaw: 'English Law / Kenya Local Collection',
    spvTrustee: 'Apex Trustee Services Ltd',
    custodyModel: 'Institutional Multi-Sig',
    marketStatus: 'Trading Open',
    supportedMechanisms: ['Secondary Order Book', 'RFQ', 'Transfer'],
    minOrderNotional: 50_000,
    lrmsStatus: 'Consent Required',
    eaasStatus: 'Complete',
    transferRestrictions: 'Prior servicer notice required on transfers above 25% tranche.',
    rightsScope: 'Participation beneficial interest with 12% first-loss reserve.',
    settlementModel: 'Custodian-Mediated DvP',
    indicativeValuePct: 97.45,
    couponNote: 'Short-duration amortizing distributor sweep',
    priceHistory: [
      { date: '18 Dec', pricePct: 97.1, volumeK: 180 },
      { date: '20 Dec', pricePct: 97.2, volumeK: 220 },
      { date: '22 Dec', pricePct: 97.35, volumeK: 260 },
      { date: '24 Dec', pricePct: 97.42, volumeK: 195 },
      { date: '26 Dec', pricePct: 97.5, volumeK: 300 },
    ],
  },
  'tDRR-81204': {
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    tokenId: 'TKN-BFI-81204',
    contractAddress: '0x8120…4bB8',
    network: 'BoldFi Permissioned EVM',
    standard: 'ERC-3643 (Permissioned)',
    decimals: 2,
    originator: 'Helix Tower SPV',
    debtor: 'Pan-African Telecom Towers',
    sector: 'Telecom Infrastructure',
    jurisdiction: 'United Kingdom',
    governingLaw: 'English Law',
    spvTrustee: 'Apex Trustee Services Ltd',
    custodyModel: 'SPV Trustee Vault',
    marketStatus: 'RFQ Only',
    supportedMechanisms: ['RFQ', 'Block Trade', 'Negotiated Trade', 'Auction'],
    minOrderNotional: 100_000,
    lrmsStatus: 'Consent Required',
    eaasStatus: 'Complete',
    transferRestrictions: 'Institutional funds & banks; lock-up expires 15 Jan 2027.',
    rightsScope: 'Beneficial lease-stream share; enforcement power via Trustee.',
    settlementModel: 'Escrow Settlement',
    indicativeValuePct: 95.1,
    couponNote: 'Quarterly lease sweep + bullet redemption Jun 2027',
    priceHistory: [
      { date: '18 Dec', pricePct: 95.3, volumeK: 420 },
      { date: '20 Dec', pricePct: 95.22, volumeK: 380 },
      { date: '22 Dec', pricePct: 95.18, volumeK: 410 },
      { date: '24 Dec', pricePct: 95.12, volumeK: 460 },
      { date: '26 Dec', pricePct: 95.0, volumeK: 500 },
    ],
  },
  'tDRR-88412': {
    symbol: 'tDRR-88412',
    drrId: 'DRR-2026-88412',
    tokenId: 'TKN-BFI-88412',
    contractAddress: '0x8841…2aD9',
    network: 'BoldFi Permissioned EVM',
    standard: 'ERC-3643 (Permissioned)',
    decimals: 2,
    originator: 'Northwind Funding SPV',
    debtor: 'Tier-1 EU Automotive OEM',
    sector: 'Automotive Supply',
    jurisdiction: 'Germany',
    governingLaw: 'Laws of Germany',
    spvTrustee: 'Deutsche Clearing Trustee',
    custodyModel: 'Qualified Custodian (Segregated)',
    marketStatus: 'Subscription Open',
    supportedMechanisms: ['Primary Subscription', 'Secondary Order Book', 'RFQ', 'Block Trade'],
    minOrderNotional: 100_000,
    lrmsStatus: 'Verified',
    eaasStatus: 'Complete',
    transferRestrictions: 'EEA / UK Professional Investors (MiFID II / Qualified).',
    rightsScope: 'Tokenised senior note backed by insured trade receivable pool.',
    settlementModel: 'Custodian-Mediated DvP',
    indicativeValuePct: 98.15,
    couponNote: 'EUR insured pool · 7.9% annualized implied discount',
    priceHistory: [
      { date: '18 Dec', pricePct: 97.8, volumeK: 820 },
      { date: '20 Dec', pricePct: 97.88, volumeK: 940 },
      { date: '22 Dec', pricePct: 97.96, volumeK: 1050 },
      { date: '24 Dec', pricePct: 98.05, volumeK: 1120 },
      { date: '26 Dec', pricePct: 98.1, volumeK: 1200 },
    ],
  },
};

export const PRIMARY_OFFERINGS: PrimaryOfferingItem[] = [
  {
    id: 'OFF-PRI-204',
    drrId: 'DRR-2026-88412',
    symbol: 'tDRR-88412',
    title: 'EU Automotive Tier-1 Insured Receivable Note (Series B)',
    issuer: 'Northwind Funding SPV',
    currency: 'EUR',
    targetAmount: 4_850_000,
    subscribedAmount: 3_680_000,
    unitPricePct: 98.1,
    minTicket: 100_000,
    maxTicket: 1_500_000,
    allocationMethod: 'Pro-Rata',
    windowCloses: '08 Jan 2027 · 17:00 CET',
    indicativeYieldPct: 7.9,
    status: 'Subscription Open',
  },
  {
    id: 'OFF-PRI-211',
    drrId: 'DRR-2026-90124',
    symbol: 'tDRR-90124',
    title: 'Nordic Renewable Grid Supply Receivable Certificate',
    issuer: 'Baltic Clean Trade SPV',
    currency: 'USD',
    targetAmount: 3_200_000,
    subscribedAmount: 3_420_000,
    unitPricePct: 97.4,
    minTicket: 100_000,
    maxTicket: 1_000_000,
    allocationMethod: 'Discretionary (Governed)',
    windowCloses: '05 Jan 2027 · 16:00 UTC',
    indicativeYieldPct: 8.6,
    status: 'Oversubscribed',
  },
];

export const INITIAL_RFQS: RfqRecord[] = [
  {
    id: 'RFQ-401',
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    side: 'Buy',
    quantity: 500_000,
    currency: 'USD',
    targetPricePct: 94.8,
    counterparty: 'Meridian Trade Capital',
    quoteType: 'Firm',
    quotedPricePct: 95.0,
    expiry: '26 Dec · 18:00 UTC',
    status: 'Quotes Received',
  },
  {
    id: 'RFQ-409',
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    side: 'Sell',
    quantity: 400_000,
    currency: 'USD',
    targetPricePct: 96.6,
    counterparty: 'Nordic Credit Fund',
    quoteType: 'Indicative',
    quotedPricePct: 96.35,
    expiry: '27 Dec · 15:00 UTC',
    status: 'Evaluation',
  },
];

export const BLOCK_PORTFOLIO_TRADES: BlockPortfolioTradeItem[] = [
  {
    id: 'BLK-301',
    type: 'Block Trade',
    title: 'Industrial Metals Senior Block Cross',
    includedDrrs: ['DRR-2026-74109'],
    counterparty: 'Standard Chartered Credit Desk',
    currency: 'USD',
    notional: 1_000_000,
    agreedPricePct: 96.45,
    allocationSummary: 'Single DRR · confidential off-book print',
    status: 'Approval Pending',
  },
  {
    id: 'PFT-308',
    type: 'Portfolio Trade',
    title: 'Short-Duration Trade Credit Rebalance Basket',
    includedDrrs: ['DRR-2026-74109', 'DRR-2026-79033'],
    counterparty: 'Horizon Peer Syndicate',
    currency: 'USD',
    notional: 1_350_000,
    agreedPricePct: 96.82,
    allocationSummary: '65% tDRR-74109 @ 96.4% · 35% tDRR-79033 @ 97.6%',
    status: 'Diligence Review',
  },
];

export const TOKEN_AUCTIONS: TokenAuctionItem[] = [
  {
    id: 'TAUC-102',
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    mechanism: 'Sealed-Bid',
    currency: 'USD',
    notional: 750_000,
    startingPct: 93.5,
    reservePct: 94.75,
    qualifiedBidders: 5,
    closesAt: '03 Jan 2027 · 16:00 UTC',
    status: 'Sealed — Locked',
  },
  {
    id: 'TAUC-108',
    symbol: 'tDRR-79033',
    drrId: 'DRR-2026-79033',
    mechanism: 'Open Ascending',
    currency: 'USD',
    notional: 500_000,
    startingPct: 96.5,
    reservePct: 97.1,
    highBidPct: 97.35,
    qualifiedBidders: 4,
    closesAt: '30 Dec 2026 · 14:00 UTC',
    status: 'Open',
  },
];

export const INITIAL_OPEN_ORDERS: TradeOrderItem[] = [
  {
    id: 'ORD-9012',
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    side: 'Buy',
    orderType: 'Limit',
    timeInForce: 'GTC',
    quantity: 300_000,
    filledQty: 100_000,
    limitPricePct: 96.25,
    avgExecPct: 96.25,
    currency: 'USD',
    createdBy: 'Elena Vance',
    approvalStatus: 'Approved',
    status: 'Partially Filled',
    updatedAt: '12m ago',
  },
  {
    id: 'ORD-9015',
    symbol: 'tDRR-88412',
    drrId: 'DRR-2026-88412',
    side: 'Buy',
    orderType: 'Subscription',
    timeInForce: 'GTD',
    quantity: 500_000,
    filledQty: 0,
    limitPricePct: 98.1,
    currency: 'EUR',
    createdBy: 'Elena Vance',
    approvalStatus: 'Pending TSAS',
    status: 'Approval Pending',
    updatedAt: '1h ago',
  },
];

export const INITIAL_CONFIRMATIONS: TradeConfirmationItem[] = [
  {
    id: 'CNF-771',
    executionId: 'TRD-5091',
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    buyer: 'Horizon Credit Fund',
    seller: 'Meridian Trade Capital',
    quantity: 500_000,
    pricePct: 96.5,
    currency: 'USD',
    fees: 482,
    tradeDate: '26 Dec 2026',
    settlementDate: '26 Dec 2026',
    version: 1,
    status: 'Settled',
  },
  {
    id: 'CNF-774',
    executionId: 'TRD-5088',
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    buyer: 'Nordic Credit Fund',
    seller: 'Horizon Credit Fund',
    quantity: 250_000,
    pricePct: 95.1,
    currency: 'USD',
    fees: 238,
    tradeDate: '25 Dec 2026',
    settlementDate: '27 Dec 2026',
    version: 1,
    status: 'Sent to Counterparty',
  },
];

export const INITIAL_SETTLEMENTS: SettlementInstructionItem[] = [
  {
    id: 'STL-601',
    confirmationId: 'CNF-771',
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    currency: 'USD',
    quantity: 500_000,
    netCash: 482_500,
    model: 'Off-Chain Cash / On-Chain Token',
    cashLeg: 'Confirmed',
    tokenLeg: 'Confirmed',
    legalLeg: 'LRMS Updated',
    txHash: '0x9a4f…c218',
    valueDate: '26 Dec 2026',
    status: 'Settled',
  },
  {
    id: 'STL-604',
    confirmationId: 'CNF-774',
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    currency: 'USD',
    quantity: 250_000,
    netCash: 237_750,
    model: 'Escrow Settlement',
    cashLeg: 'Confirmed',
    tokenLeg: 'Transfer Pending',
    legalLeg: 'Consent Pending',
    valueDate: '27 Dec 2026',
    status: 'Token Transfer Pending',
  },
];

export const INITIAL_CUSTODY_WALLETS: CustodyWalletItem[] = [
  {
    id: 'CW-01',
    name: 'Horizon Segregated Token Vault',
    address: '0xHCF1…88e2',
    network: 'BoldFi Permissioned EVM',
    custodian: 'Standard Chartered Digital Custody',
    model: 'Qualified Custodian',
    signers: '2-of-3 Multi-Sig (HSM)',
    whitelisted: true,
    availableUsdEq: 1_850_000,
    lockedUsdEq: 250_000,
    status: 'Active',
  },
  {
    id: 'CW-02',
    name: 'EUR Settlement Treasury Wallet',
    address: '0xHCF2…41a9',
    network: 'BoldFi Permissioned EVM',
    custodian: 'Deutsche Clearing Custody',
    model: 'Institutional Multi-Sig',
    signers: '2-of-3 Multi-Sig',
    whitelisted: true,
    availableUsdEq: 1_090_000,
    lockedUsdEq: 0,
    status: 'Active',
  },
];

export const TOKEN_TRANSFERS: TokenTransferItem[] = [
  {
    id: 'TRF-210',
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    category: 'Secondary Trade Transfer',
    fromWallet: '0xMTC9…3f11',
    toWallet: '0xHCF1…88e2',
    quantity: 500_000,
    consentStatus: 'Cleared',
    status: 'Completed',
  },
  {
    id: 'TRF-214',
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    category: 'Custodian Reallocation',
    fromWallet: '0xHCF1…88e2',
    toWallet: '0xNCF4…7c90',
    quantity: 250_000,
    consentStatus: 'Pending',
    status: 'Authorised',
  },
];

export const REDEMPTION_RECORDS: RedemptionItem[] = [
  {
    id: 'RDM-101',
    symbol: 'tDRR-79033',
    drrId: 'DRR-2026-79033',
    type: 'Partial Principal Repayment',
    currency: 'USD',
    principalDue: 180_000,
    couponDue: 4_200,
    paymentDate: '18 Jan 2027',
    burnStatus: 'Pending Cash Confirmation',
    status: 'Upcoming',
  },
  {
    id: 'RDM-104',
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    type: 'Scheduled Maturity',
    currency: 'USD',
    principalDue: 750_000,
    couponDue: 11_400,
    paymentDate: '18 Feb 2027',
    burnStatus: 'Pending Cash Confirmation',
    status: 'Upcoming',
  },
];

export const TOKEN_POSITIONS: TokenPositionItem[] = [
  {
    symbol: 'tDRR-74109',
    drrId: 'DRR-2026-74109',
    name: 'Industrial Metals Senior Slice',
    currency: 'USD',
    heldQty: 750_000,
    lockedQty: 0,
    avgCostPct: 96.2,
    indicativePct: 96.5,
    maturityDate: '18 Feb 2027',
    custodyWallet: 'Horizon Segregated Token Vault',
    status: 'Performing',
  },
  {
    symbol: 'tDRR-81204',
    drrId: 'DRR-2026-81204',
    name: 'Telecoms Tower Lease Note',
    currency: 'USD',
    heldQty: 500_000,
    lockedQty: 250_000,
    avgCostPct: 94.85,
    indicativePct: 95.0,
    maturityDate: '15 Jun 2027',
    custodyWallet: 'Horizon Segregated Token Vault',
    status: 'Restricted',
  },
  {
    symbol: 'tDRR-88412',
    drrId: 'DRR-2026-88412',
    name: 'EU Automotive Supply Pool',
    currency: 'EUR',
    heldQty: 600_000,
    lockedQty: 0,
    avgCostPct: 97.9,
    indicativePct: 98.1,
    maturityDate: '24 Mar 2027',
    custodyWallet: 'EUR Settlement Treasury Wallet',
    status: 'Performing',
  },
];

export const CORPORATE_ACTIONS: CorporateActionItem[] = [
  {
    id: 'CA-301',
    symbol: 'tDRR-79033',
    type: 'Partial Principal Amortization',
    recordDate: '15 Jan 2027',
    payDate: '18 Jan 2027',
    amountLabel: '$180K principal + $4.2K accrued',
    status: 'Scheduled',
  },
  {
    id: 'CA-305',
    symbol: 'tDRR-81204',
    type: 'Consent Vote',
    recordDate: '28 Dec 2026',
    payDate: '05 Jan 2027',
    amountLabel: 'Servicer covenant waiver extension',
    status: 'Action Required',
  },
];

export const INITIAL_ALERTS: PriceAlertItem[] = [
  { id: 'ALT-1', symbol: 'tDRR-74109', condition: 'Ask price ≤ 96.30% par', channel: 'In-App & Email', active: true },
  { id: 'ALT-2', symbol: 'tDRR-88412', condition: 'Bid-ask spread ≤ 0.15%', channel: 'In-App', active: true },
];

export const INITIAL_TRADE_EXCEPTIONS: TradeExceptionItem[] = [
  {
    id: 'TEX-401',
    tradeRef: 'STL-604 · TRD-5088',
    leg: 'Legal Leg',
    severity: 'High',
    summary: 'Cash confirmed in escrow; token transfer paused awaiting trustee consent record update.',
    status: 'Investigating',
  },
  {
    id: 'TEX-406',
    tradeRef: 'ORD-9015',
    leg: 'Order Validation',
    severity: 'Medium',
    summary: 'EUR subscription awaits secondary TSAS signatory authorization.',
    status: 'Open',
  },
];

export const TRADING_VOLUME_SERIES = [
  { day: 'Mon', volumeK: 1420, avgSpreadBps: 24 },
  { day: 'Tue', volumeK: 1850, avgSpreadBps: 22 },
  { day: 'Wed', volumeK: 1640, avgSpreadBps: 21 },
  { day: 'Thu', volumeK: 2280, avgSpreadBps: 19 },
  { day: 'Fri', volumeK: 2750, avgSpreadBps: 18 },
];
