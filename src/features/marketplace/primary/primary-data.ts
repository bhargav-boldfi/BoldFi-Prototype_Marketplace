export type FinancingStructure =
  | 'Receivable Purchase'
  | 'Factoring'
  | 'Secured Lending'
  | 'Assignment-Based Financing'
  | 'Participation';

export interface PrimaryProposalVersion {
  version: number;
  createdBy: string;
  createdAt: string;
  amount: number;
  advanceRatePct: number;
  pricingLabel: string;
  pricingBasis: 'Discount Rate' | 'Interest Rate (p.a.)' | 'Purchase Price';
  feesPct: number;
  tenorDays: number;
  changeReason: string;
}

export interface PrimaryProposal {
  id: string;
  drrId: string;
  opportunityTitle: string;
  counterparty: string;
  institution: string;
  structure: FinancingStructure;
  currency: 'USD' | 'EUR' | 'GBP';
  amount: number;
  advanceRatePct: number;
  pricingLabel: string;
  pricingBasis: 'Discount Rate' | 'Interest Rate (p.a.)' | 'Purchase Price';
  annualizedCostPct: number;
  arrangementFeePct: number;
  servicingFeePct: number;
  tenorDays: number;
  repaymentStructure: 'Bullet' | 'Instalment' | 'Collection Waterfall';
  security: string;
  conditionsSummary: string;
  expectedFundingDate: string;
  validUntil: string;
  approvalStatus: 'Approved' | 'Pending Credit' | 'In Review';
  status:
    | 'Submitted'
    | 'Under Review'
    | 'Negotiation'
    | 'Counterproposal Received'
    | 'Accepted in Principle'
    | 'Rejected';
  version: number;
  versions: PrimaryProposalVersion[];
  preferred?: boolean;
}

export interface DiligenceItem {
  id: string;
  area: string;
  requirement: string;
  reviewer: string;
  status: 'Not Started' | 'In Progress' | 'Clarification Required' | 'Completed' | 'Exception';
  severity: 'Low' | 'Medium' | 'High';
  finding: string;
}

export interface CreditApprovalCase {
  id: string;
  drrId: string;
  opportunityTitle: string;
  institution: string;
  amount: number;
  currency: 'USD' | 'EUR' | 'GBP';
  structure: FinancingStructure;
  stage: string;
  authorityLevel: string;
  riskRecommendation: 'Approve' | 'Approve w/ Conditions' | 'Review Required';
  legalRecommendation: 'Approved' | 'Conditional' | 'Pending';
  deadline: string;
  status: 'Pending Decision' | 'Approved' | 'Approved w/ Conditions' | 'Returned' | 'Rejected';
}

export interface AllocationEntry {
  id: string;
  drrId: string;
  opportunityTitle: string;
  institution: string;
  currency: 'USD' | 'EUR' | 'GBP';
  approvedAmount: number;
  allocatedAmount: number;
  fundedAmount: number;
  sharePct: number;
  method: 'Syndicated' | 'Single-Institution' | 'Tranche-Based';
  status: 'Proposed' | 'Confirmed' | 'Partially Funded' | 'Funded';
}

export interface AgreementRecord {
  id: string;
  title: string;
  type: string;
  drrId: string;
  governingLaw: string;
  parties: string;
  signatoriesSigned: number;
  signatoriesRequired: number;
  docHash: string;
  status: 'Approved for Signature' | 'Partially Signed' | 'Effective';
}

export interface ConditionPrecedent {
  id: string;
  title: string;
  category: 'Legal' | 'Evidence' | 'Banking' | 'Compliance';
  requiredFor: string;
  status: 'Satisfied' | 'Pending' | 'Waived w/ Approval';
}

export interface FundingInstruction {
  id: string;
  drrId: string;
  beneficiary: string;
  bankName: string;
  accountMasked: string;
  currency: 'USD' | 'EUR' | 'GBP';
  amount: number;
  valueDate: string;
  reference: string;
  maker: string;
  checker: string;
  status: 'Awaiting Authorization' | 'Authorized' | 'Submitted to Bank' | 'Reconciled';
}

export interface PortfolioPosition {
  id: string;
  drrId: string;
  transactionId: string;
  originator: string;
  obligor: string;
  assetCategory: string;
  currency: 'USD' | 'EUR' | 'GBP';
  fundedAmount: number;
  outstandingAmount: number;
  maturityDate: string;
  daysToMaturity: number;
  repaymentStatus: 'Performing' | 'Maturing Soon' | 'Partial Repaid';
  riskGrade: string;
  legalStatus: 'Effective' | 'Registered';
  transferableSecondary: boolean;
}

export const PRIMARY_SECTORS = [
  { name: 'Automotive & Manufacturing', volume: '$4.85M', count: 1, yield: '7.9% avg', tone: 'bg-blue-500/10 text-primary' },
  { name: 'Agriculture & Export', volume: '$1.95M', count: 1, yield: '10.2% avg', tone: 'bg-emerald-500/10 text-emerald-700' },
  { name: 'Healthcare Claims', volume: '$3.20M', count: 1, yield: '8.8% avg', tone: 'bg-cyan-500/10 text-cyan-700' },
  { name: 'Energy & Infrastructure', volume: '$2.40M', count: 1, yield: '11.4% avg', tone: 'bg-amber-500/10 text-amber-700' },
];

export const PRIMARY_CORRIDORS = [
  { corridor: 'UK → Germany', assetClass: 'Tier-1 Automotive', currency: 'EUR', volume: '$5.29M', grade: 'A-' },
  { corridor: 'Kenya → Sweden', assetClass: 'Export Commodities', currency: 'USD', volume: '$1.95M', grade: 'BBB+' },
  { corridor: 'UAE Domestic', assetClass: 'Insured Medical Claims', currency: 'USD', volume: '$3.20M', grade: 'BBB+' },
  { corridor: 'Tanzania DFI-Backed', assetClass: 'Solar EPC Milestones', currency: 'USD', volume: '$2.40M', grade: 'BBB' },
];

export const FINANCING_STRUCTURES_INFO: {
  name: FinancingStructure;
  summary: string;
  typicalAdvance: string;
  settlement: string;
}[] = [
  {
    name: 'Receivable Purchase',
    summary: 'Outright true-sale assignment of verified commercial payment obligations with debtor notification.',
    typicalAdvance: '80% – 90%',
    settlement: 'T+1 DvP',
  },
  {
    name: 'Factoring',
    summary: 'Revolving or single-batch invoice financing paired with collection servicing and credit protection.',
    typicalAdvance: '75% – 85%',
    settlement: 'T+1 Escrow',
  },
  {
    name: 'Secured Lending',
    summary: 'Term advance backed by perfected first-ranking security over collection accounts and receivables.',
    typicalAdvance: '70% – 85%',
    settlement: 'T+2 SWIFT',
  },
  {
    name: 'Participation',
    summary: 'Fractional institutional co-investment alongside lead banks via trustee-administered beneficial interests.',
    typicalAdvance: 'Syndicated',
    settlement: 'T+0 Wallet',
  },
];

export const INITIAL_PRIMARY_PROPOSALS: PrimaryProposal[] = [
  {
    id: 'PRP-2026-301',
    drrId: 'DRR-2026-88412',
    opportunityTitle: 'European Automotive Tier-1 Supply Invoice Pool',
    counterparty: 'Northwind Trading Limited',
    institution: 'Horizon Credit Fund',
    structure: 'Receivable Purchase',
    currency: 'EUR',
    amount: 2_000_000,
    advanceRatePct: 85,
    pricingLabel: '7.90% p.a.',
    pricingBasis: 'Discount Rate',
    annualizedCostPct: 8.35,
    arrangementFeePct: 0.35,
    servicingFeePct: 0.1,
    tenorDays: 88,
    repaymentStructure: 'Collection Waterfall',
    security: 'Euler Hermes credit insurance (90%) + German notice of assignment',
    conditionsSummary: 'Direct insurance endorsement + verified ERP ledger extract',
    expectedFundingDate: '04 Jan 2027',
    validUntil: '12 Jan 2027',
    approvalStatus: 'Pending Credit',
    status: 'Negotiation',
    version: 2,
    preferred: true,
    versions: [
      {
        version: 1,
        createdBy: 'Horizon Credit Fund',
        createdAt: '23 Dec 2026 · 14:10',
        amount: 2_000_000,
        advanceRatePct: 82,
        pricingLabel: '8.15% p.a.',
        pricingBasis: 'Discount Rate',
        feesPct: 0.5,
        tenorDays: 88,
        changeReason: 'Initial indicative financing proposal submitted.',
      },
      {
        version: 2,
        createdBy: 'Northwind Trading Limited',
        createdAt: '25 Dec 2026 · 11:30',
        amount: 2_000_000,
        advanceRatePct: 85,
        pricingLabel: '7.90% p.a.',
        pricingBasis: 'Discount Rate',
        feesPct: 0.45,
        tenorDays: 88,
        changeReason: 'Adjusted advance rate to 85% given 90% insurance coverage.',
      },
    ],
  },
  {
    id: 'PRP-2026-308',
    drrId: 'DRR-2026-88412',
    opportunityTitle: 'European Automotive Tier-1 Supply Invoice Pool',
    counterparty: 'Northwind Trading Limited',
    institution: 'Standard Chartered Institutional',
    structure: 'Factoring',
    currency: 'EUR',
    amount: 4_120_000,
    advanceRatePct: 85,
    pricingLabel: '7.65% p.a.',
    pricingBasis: 'Interest Rate (p.a.)',
    annualizedCostPct: 8.2,
    arrangementFeePct: 0.4,
    servicingFeePct: 0.15,
    tenorDays: 88,
    repaymentStructure: 'Bullet',
    security: 'First-ranking charge over collection account + credit insurance',
    conditionsSummary: 'Full-pool commitment conditional on debtor acknowledgement',
    expectedFundingDate: '06 Jan 2027',
    validUntil: '10 Jan 2027',
    approvalStatus: 'Approved',
    status: 'Under Review',
    version: 1,
    versions: [
      {
        version: 1,
        createdBy: 'Standard Chartered Institutional',
        createdAt: '24 Dec 2026 · 09:20',
        amount: 4_120_000,
        advanceRatePct: 85,
        pricingLabel: '7.65% p.a.',
        pricingBasis: 'Interest Rate (p.a.)',
        feesPct: 0.55,
        tenorDays: 88,
        changeReason: 'Whole-pool factoring line submission.',
      },
    ],
  },
  {
    id: 'PRP-2026-312',
    drrId: 'DRR-2026-88490',
    opportunityTitle: 'East Africa Export Agri-Commodities Receivable',
    counterparty: 'Savannah Grain Exports Ltd',
    institution: 'Horizon Credit Fund',
    structure: 'Secured Lending',
    currency: 'USD',
    amount: 750_000,
    advanceRatePct: 80,
    pricingLabel: '10.20% p.a.',
    pricingBasis: 'Interest Rate (p.a.)',
    annualizedCostPct: 10.95,
    arrangementFeePct: 0.6,
    servicingFeePct: 0.15,
    tenorDays: 48,
    repaymentStructure: 'Bullet',
    security: 'Ocean bills of lading + cargo transit insurance assignment',
    conditionsSummary: 'Verified Gothenburg port arrival & SGS weight match',
    expectedFundingDate: '05 Jan 2027',
    validUntil: '08 Jan 2027',
    approvalStatus: 'Approved',
    status: 'Accepted in Principle',
    version: 1,
    versions: [
      {
        version: 1,
        createdBy: 'Horizon Credit Fund',
        createdAt: '24 Dec 2026 · 17:45',
        amount: 750_000,
        advanceRatePct: 80,
        pricingLabel: '10.20% p.a.',
        pricingBasis: 'Interest Rate (p.a.)',
        feesPct: 0.75,
        tenorDays: 48,
        changeReason: 'Short-tenor export bridge tranche proposal.',
      },
    ],
  },
];

export const INITIAL_DILIGENCE_ITEMS: DiligenceItem[] = [
  { id: 'DD-01', area: 'Asset Identity', requirement: 'Verify contract, invoice pack & DRR reference mapping', reviewer: 'M. Lindqvist', status: 'Completed', severity: 'Low', finding: 'All 18 invoices reconciled against SAP S/4HANA ledger.' },
  { id: 'DD-02', area: 'Commercial Authenticity', requirement: 'Confirm goods shipped & accepted with zero credit notes', reviewer: 'M. Lindqvist', status: 'Completed', severity: 'Low', finding: 'Delivery notes match purchase orders 100%.' },
  { id: 'DD-03', area: 'Debtor Verification', requirement: 'Credit capacity & 24-month payment history review', reviewer: 'R. Patel', status: 'Completed', severity: 'Low', finding: 'Zero late payments across prior 24 cycles.' },
  { id: 'DD-04', area: 'Ownership & Encumbrance', requirement: 'Duplicate financing & prior lien registry check', reviewer: 'Legal Desk', status: 'Completed', severity: 'Low', finding: 'Zero competing security filings detected.' },
  { id: 'DD-05', area: 'Legal & Assignment', requirement: 'German assignment notice & governing law opinion', reviewer: 'Allen & Partners', status: 'In Progress', severity: 'Medium', finding: 'Draft acknowledgement notice awaiting final countersign.' },
  { id: 'DD-06', area: 'Credit Insurance', requirement: 'Confirm direct Euler Hermes loss-payee endorsement', reviewer: 'Risk Officer', status: 'Clarification Required', severity: 'Medium', finding: 'Endorsement schedule uploaded as restricted; awaiting wet-ink copy.' },
  { id: 'DD-07', area: 'Compliance & Sanctions', requirement: 'KYB, UBO & sanctions screening for originator and obligor', reviewer: 'Compliance', status: 'Completed', severity: 'Low', finding: 'All parties cleared with zero adverse hits.' },
  { id: 'DD-08', area: 'Concentration Limits', requirement: 'Single-obligor & Germany corridor portfolio cap check', reviewer: 'Treasury', status: 'Completed', severity: 'Low', finding: 'Post-deal exposure 4.8% (cap: 7.5%).' },
];

export const INITIAL_APPROVAL_CASES: CreditApprovalCase[] = [
  {
    id: 'APR-901',
    drrId: 'DRR-2026-88412',
    opportunityTitle: 'European Automotive Tier-1 Supply Invoice Pool',
    institution: 'Horizon Credit Fund',
    amount: 2_000_000,
    currency: 'EUR',
    structure: 'Receivable Purchase',
    stage: 'Credit Committee',
    authorityLevel: 'Dual Signatory + IC (> €1M)',
    riskRecommendation: 'Approve w/ Conditions',
    legalRecommendation: 'Approved',
    deadline: '29 Dec 2026',
    status: 'Pending Decision',
  },
  {
    id: 'APR-896',
    drrId: 'DRR-2026-88490',
    opportunityTitle: 'East Africa Export Agri-Commodities Receivable',
    institution: 'Horizon Credit Fund',
    amount: 750_000,
    currency: 'USD',
    structure: 'Secured Lending',
    stage: 'Authorized Signatory',
    authorityLevel: 'Head of Trade Credit',
    riskRecommendation: 'Approve',
    legalRecommendation: 'Approved',
    deadline: '27 Dec 2026',
    status: 'Approved',
  },
];

export const INITIAL_ALLOCATIONS: AllocationEntry[] = [
  {
    id: 'ALC-501',
    drrId: 'DRR-2026-88412',
    opportunityTitle: 'European Automotive Tier-1 Supply Invoice Pool',
    institution: 'Horizon Credit Fund',
    currency: 'EUR',
    approvedAmount: 2_000_000,
    allocatedAmount: 2_000_000,
    fundedAmount: 0,
    sharePct: 48.5,
    method: 'Syndicated',
    status: 'Confirmed',
  },
  {
    id: 'ALC-502',
    drrId: 'DRR-2026-88412',
    opportunityTitle: 'European Automotive Tier-1 Supply Invoice Pool',
    institution: 'Standard Chartered Institutional',
    currency: 'EUR',
    approvedAmount: 2_120_000,
    allocatedAmount: 2_120_000,
    fundedAmount: 0,
    sharePct: 51.5,
    method: 'Syndicated',
    status: 'Proposed',
  },
  {
    id: 'ALC-503',
    drrId: 'DRR-2026-88490',
    opportunityTitle: 'East Africa Export Agri-Commodities Receivable',
    institution: 'Horizon Credit Fund',
    currency: 'USD',
    approvedAmount: 750_000,
    allocatedAmount: 750_000,
    fundedAmount: 750_000,
    sharePct: 48.1,
    method: 'Tranche-Based',
    status: 'Funded',
  },
];

export const INITIAL_AGREEMENTS: AgreementRecord[] = [
  {
    id: 'AGR-701',
    title: 'Receivable Purchase & Assignment Deed',
    type: 'Master Purchase Agreement',
    drrId: 'DRR-2026-88412',
    governingLaw: 'English Law',
    parties: 'Northwind Trading Ltd ↔ Horizon Credit Fund SPV',
    signatoriesSigned: 1,
    signatoriesRequired: 2,
    docHash: '0x8b42f1…9c3d',
    status: 'Partially Signed',
  },
  {
    id: 'AGR-702',
    title: 'Notice of Assignment (Rheinwerk GmbH)',
    type: 'Debtor Notification',
    drrId: 'DRR-2026-88412',
    governingLaw: 'German Civil Code (§398 BGB)',
    parties: 'Northwind Trading Ltd → Rheinwerk Components GmbH',
    signatoriesSigned: 0,
    signatoriesRequired: 2,
    docHash: '0x3a91e0…4f71',
    status: 'Approved for Signature',
  },
  {
    id: 'AGR-703',
    title: 'Export Facility Security & Escrow Deed',
    type: 'Secured Lending Agreement',
    drrId: 'DRR-2026-88490',
    governingLaw: 'English Law',
    parties: 'Savannah Grain Exports ↔ Horizon Credit Fund',
    signatoriesSigned: 2,
    signatoriesRequired: 2,
    docHash: '0x5c18d7…2e0a',
    status: 'Effective',
  },
];

export const INITIAL_CONDITIONS: ConditionPrecedent[] = [
  { id: 'CP-01', title: 'Executed Receivable Purchase Agreement (TSAS verified)', category: 'Legal', requiredFor: 'Disbursement', status: 'Pending' },
  { id: 'CP-02', title: 'Euler Hermes direct loss-payee endorsement attached', category: 'Evidence', requiredFor: 'Disbursement', status: 'Pending' },
  { id: 'CP-03', title: 'Segregated EUR collection account confirmed', category: 'Banking', requiredFor: 'Disbursement', status: 'Satisfied' },
  { id: 'CP-04', title: 'Originator & obligor sanctions refresh passed', category: 'Compliance', requiredFor: 'Disbursement', status: 'Satisfied' },
];

export const INITIAL_FUNDING_INSTRUCTIONS: FundingInstruction[] = [
  {
    id: 'FND-301',
    drrId: 'DRR-2026-88412',
    beneficiary: 'Northwind Trading Limited',
    bankName: 'Deutsche Clearing Bank',
    accountMasked: 'DE89 •••• 5509',
    currency: 'EUR',
    amount: 2_000_000,
    valueDate: '04 Jan 2027',
    reference: 'BFI-PRI-88412-HC',
    maker: 'Elena Vance',
    checker: 'Pending Dual Signatory',
    status: 'Awaiting Authorization',
  },
  {
    id: 'FND-298',
    drrId: 'DRR-2026-88490',
    beneficiary: 'Savannah Grain Exports Ltd',
    bankName: 'Standard Chartered Kenya',
    accountMasked: 'KE41 •••• 1842',
    currency: 'USD',
    amount: 750_000,
    valueDate: '24 Dec 2026',
    reference: 'BFI-PRI-88490-HC',
    maker: 'Elena Vance',
    checker: 'Marcus Chen',
    status: 'Reconciled',
  },
];

export const INITIAL_PORTFOLIO_POSITIONS: PortfolioPosition[] = [
  {
    id: 'POS-101',
    drrId: 'DRR-2026-88490',
    transactionId: 'TXN-2026-908',
    originator: 'Savannah Grain Exports Ltd',
    obligor: 'Nordic Foods Distribution AB',
    assetCategory: 'Export Receivables',
    currency: 'USD',
    fundedAmount: 750_000,
    outstandingAmount: 750_000,
    maturityDate: '12 Feb 2027',
    daysToMaturity: 48,
    repaymentStatus: 'Performing',
    riskGrade: 'BBB+',
    legalStatus: 'Registered',
    transferableSecondary: true,
  },
  {
    id: 'POS-094',
    drrId: 'DRR-2026-74109',
    transactionId: 'TXN-2026-872',
    originator: 'Atlantic Metals Group',
    obligor: 'Benelux Steelworks NV',
    assetCategory: 'Trade Receivables',
    currency: 'USD',
    fundedAmount: 1_500_000,
    outstandingAmount: 1_200_000,
    maturityDate: '18 Feb 2027',
    daysToMaturity: 54,
    repaymentStatus: 'Partial Repaid',
    riskGrade: 'A-',
    legalStatus: 'Effective',
    transferableSecondary: true,
  },
  {
    id: 'POS-088',
    drrId: 'DRR-2026-70112',
    transactionId: 'TXN-2026-841',
    originator: 'Helix Tower Holdings',
    obligor: 'Pan-Africa Mobile Corp',
    assetCategory: 'Infrastructure Lease',
    currency: 'EUR',
    fundedAmount: 1_800_000,
    outstandingAmount: 1_800_000,
    maturityDate: '15 Jan 2027',
    daysToMaturity: 20,
    repaymentStatus: 'Maturing Soon',
    riskGrade: 'BBB',
    legalStatus: 'Registered',
    transferableSecondary: false,
  },
];

export const PRIMARY_PRICING_TREND = [
  { month: 'Jul', avgYield: 8.6, advanceRate: 80 },
  { month: 'Aug', avgYield: 8.8, advanceRate: 81 },
  { month: 'Sep', avgYield: 8.4, advanceRate: 82 },
  { month: 'Oct', avgYield: 8.2, advanceRate: 83 },
  { month: 'Nov', avgYield: 8.1, advanceRate: 84 },
  { month: 'Dec', avgYield: 8.3, advanceRate: 84 },
];
