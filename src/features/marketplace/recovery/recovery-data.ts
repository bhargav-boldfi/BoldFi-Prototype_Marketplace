export type RecoveryPartnerStatus =
  | 'Approved'
  | 'Conditionally Approved'
  | 'Verification in Progress'
  | 'Suspended';

export type MandateVisibility =
  | 'Public Summary'
  | 'Approved Applicant'
  | 'Appointed Partner';

export type MandateStatus =
  | 'Draft'
  | 'Internal Review'
  | 'Published'
  | 'Applications Open'
  | 'Evaluation'
  | 'Appointed'
  | 'Suspended';

export type CaseStage =
  | 'Evidence Review'
  | 'Assigned'
  | 'Active Recovery'
  | 'Negotiation'
  | 'Settlement Pending'
  | 'Legal Escalation'
  | 'Collateral Realisation'
  | 'Recovery Confirmed'
  | 'Closed';

export type ReceiptStatus =
  | 'Reported'
  | 'Bank Confirmation Pending'
  | 'Confirmed'
  | 'Matched'
  | 'Allocated'
  | 'Remitted'
  | 'Unmatched'
  | 'Disputed';

export function toUsdEq(amount: number, currency: 'USD' | 'EUR' | 'GBP'): number {
  const fx = currency === 'EUR' ? 1.09 : currency === 'GBP' ? 1.27 : 1;
  return amount * fx;
}

export interface PartnerJurisdictionRow {
  country: string;
  office: string;
  licence: string;
  permittedActivities: string;
  requiresLocalCounsel: boolean;
  lastVerified: string;
}

export interface RecoveryPartnerProfile {
  id: string;
  name: string;
  initials: string;
  entityType: string;
  hqCountry: string;
  registrationNo: string;
  jurisdictions: string[];
  assetClasses: string[];
  services: string[];
  languages: string[];
  commercialModels: string[];
  typicalFeeRange: string;
  qualification: RecoveryPartnerStatus;
  verifiedDate: string;
  activeCases: number;
  maxCaseCapacity: number;
  casesCompleted24m: number;
  reportedRecoveryRatePct: number;
  recoveryCohort: string;
  measurementPeriod: string;
  avgResolutionDays: number;
  avgFirstContactDays: number;
  indemnityCover: string;
  description: string;
  accent: string;
  jurisdictionMatrix: PartnerJurisdictionRow[];
  references: { institution: string; scope: string; year: string }[];
}

export interface RecoveryMandateItem {
  id: string;
  drrId: string;
  title: string;
  category: string;
  assetHolder: string;
  debtorSummary: string;
  jurisdiction: string;
  currency: 'USD' | 'EUR' | 'GBP';
  exposureAmount: number;
  caseCount: number;
  dpdRange: string;
  recoveryType: string;
  requiredCapabilities: string[];
  complexity: 'Standard' | 'Elevated' | 'Complex';
  commercialModel: string;
  deadline: string;
  visibility: MandateVisibility;
  status: MandateStatus;
  proposalsCount: number;
  appointedPartner?: string;
  secured: boolean;
  linkedLiquidationId?: string;
  legalAuthorityNote: string;
  lastActivity: string;
}

export interface RecoveryProposal {
  id: string;
  mandateId: string;
  drrId: string;
  partnerId: string;
  partnerName: string;
  strategySummary: string;
  estimatedMonths: number;
  estRecoveryLowPct: number;
  estRecoveryHighPct: number;
  commercialTerms: string;
  feePct: number;
  fixedComponent: number;
  currency: 'USD' | 'EUR' | 'GBP';
  slaFirstActionDays: number;
  conflictsStatus: 'Cleared' | 'Disclosure Noted';
  qualificationStatus: RecoveryPartnerStatus;
  scoreTotal: number;
  status: 'Submitted' | 'Under Evaluation' | 'Shortlisted' | 'Preferred' | 'Selected' | 'Rejected';
}

export interface RecoveryAppointment {
  id: string;
  mandateId: string;
  partnerName: string;
  scope: string;
  assignedDrrs: string[];
  effectiveDate: string;
  expiryDate: string;
  exclusivity: 'Exclusive' | 'Non-Exclusive';
  poaStatus: 'Executed' | 'Pending Counsel' | 'Not Required';
  agreementSigned: boolean;
  accessActive: boolean;
  status: 'Agreement Preparation' | 'Signature Pending' | 'Active' | 'Under Review';
}

export interface RecoveryCaseItem {
  id: string;
  drrId: string;
  mandateId: string;
  title: string;
  debtor: string;
  assetHolder: string;
  category: string;
  jurisdiction: string;
  currency: 'USD' | 'EUR' | 'GBP';
  originalPrincipal: number;
  outstandingExposure: number;
  confirmedRecovered: number;
  dpd: number;
  stage: CaseStage;
  partnerName: string;
  caseManager: string;
  legalStatus: 'Non-Legal' | 'Pre-Litigation' | 'Proceedings' | 'Enforcement';
  priority: 'Critical' | 'High' | 'Normal';
  nextAction: string;
  nextDeadline: string;
  lastUpdated: string;
}

export interface CollectionActivityItem {
  id: string;
  caseId: string;
  debtor: string;
  channel: 'Phone' | 'Email' | 'Formal Demand' | 'Field Visit';
  outcome: 'Contact Established' | 'Demand Issued' | 'Promise to Pay' | 'Promise Broken' | 'Dispute Raised' | 'No Response';
  promisedAmount?: number;
  currency: 'USD' | 'EUR' | 'GBP';
  promisedDate?: string;
  loggedBy: string;
  at: string;
  note: string;
}

export interface SettlementProposalItem {
  id: string;
  caseId: string;
  drrId: string;
  debtor: string;
  settlementType: 'Discounted Lump-Sum' | 'Instalment Repayment' | 'Principal Restructuring';
  currency: 'USD' | 'EUR' | 'GBP';
  outstandingExposure: number;
  proposedAmount: number;
  discountPct: number;
  scheduleSummary: string;
  rightsReservation: string;
  status: 'Partner Review' | 'Risk & Legal Review' | 'Approval Pending' | 'Approved' | 'Executed';
}

export interface LegalProceedingItem {
  id: string;
  caseId: string;
  drrId: string;
  courtRef: string;
  proceedingsType: 'Litigation' | 'Arbitration' | 'Security Enforcement' | 'Insolvency Filing';
  jurisdiction: string;
  counsel: string;
  currency: 'USD' | 'EUR' | 'GBP';
  claimAmount: number;
  estLegalCosts: number;
  nextMilestone: string;
  status: 'Pre-Litigation' | 'Filed' | 'Under Proceedings' | 'Order Received' | 'Enforcement in Progress';
}

export interface CollateralRealisationItem {
  id: string;
  caseId: string;
  drrId: string;
  assetType: string;
  description: string;
  location: string;
  currency: 'USD' | 'EUR' | 'GBP';
  marketValue: number;
  priority: string;
  perfectionStatus: 'Perfected' | 'Filing Pending';
  method: 'Public Auction' | 'Negotiated Sale' | 'Trustee-Supervised Sale';
  linkedLiquidationId?: string;
  status: 'Valuation Verified' | 'Approved for Sale' | 'Listed on Liquidation';
}

export interface CrossBorderCorridorItem {
  id: string;
  caseId: string;
  drrId: string;
  creditorCountry: string;
  debtorCountry: string;
  governingLaw: string;
  leadPartner: string;
  localPartner: string;
  docReadiness: string;
  fxPair: string;
  status: 'Local Counsel Appointed' | 'Apostille Pending' | 'Active Recovery';
}

export interface ProceedsReceiptItem {
  id: string;
  caseId: string;
  drrId: string;
  mandateId: string;
  payer: string;
  receivingBank: string;
  bankRef: string;
  currency: 'USD' | 'EUR' | 'GBP';
  grossAmount: number;
  enforcementExpenses: number;
  recoveryExpenses: number;
  partnerFee: number;
  valueDate: string;
  status: ReceiptStatus;
}

export interface PartnerInvoiceItem {
  id: string;
  partnerName: string;
  mandateId: string;
  caseId: string;
  feeCategory: 'Success Fee' | 'Fixed Retainer' | 'Legal Coordination' | 'Approved Expenses';
  currency: 'USD' | 'EUR' | 'GBP';
  basisAmount: number;
  feeAmount: number;
  taxAmount: number;
  reimbursable: number;
  dueDate: string;
  approvalStatus: 'Pending Review' | 'Approved' | 'Disputed';
  paymentStatus: 'Unpaid' | 'Scheduled' | 'Paid';
}

export interface RecoveryPortfolioRecord {
  id: string;
  name: string;
  jurisdictions: string[];
  drrCount: number;
  caseCount: number;
  currency: 'USD' | 'EUR' | 'GBP';
  assignedExposure: number;
  confirmedRecovered: number;
  recoveryExpenses: number;
  assignedPartners: string[];
  status: 'Active' | 'Monitoring' | 'Closure Review';
}

export interface OperationsExceptionItem {
  id: string;
  category: 'Authority' | 'Financial' | 'SLA' | 'Compliance' | 'Duplicate Assignment';
  severity: 'Critical' | 'High' | 'Medium';
  drrId: string;
  summary: string;
  owner: string;
  detectedAt: string;
  status: 'Open' | 'Investigating' | 'Resolved';
}

export interface RecoveryCommItem {
  id: string;
  category: 'Mandate' | 'Proposal' | 'Legal' | 'Payment' | 'Exception';
  title: string;
  contextRef: string;
  sender: string;
  at: string;
  scope: 'External' | 'Internal Privileged';
  read: boolean;
}

export const RECOVERY_PARTNERS: RecoveryPartnerProfile[] = [
  {
    id: 'PRT-REC-01',
    name: 'Apex East Africa Recovery',
    initials: 'AE',
    entityType: 'Licensed Collection & Asset Recovery Firm',
    hqCountry: 'Kenya',
    registrationNo: 'KE-CPR-2019-44120',
    jurisdictions: ['Kenya', 'Tanzania', 'Uganda', 'Rwanda'],
    assetClasses: ['Trade Receivables', 'Fleet & Equipment Leases', 'Secured Debt'],
    services: ['Commercial Collections', 'Field Recovery', 'Collateral Recovery', 'Asset Tracing', 'Settlement Negotiation'],
    languages: ['English', 'Swahili'],
    commercialModels: ['Success Fee', 'Hybrid (Retainer + Success)'],
    typicalFeeRange: '10% – 14% of confirmed proceeds',
    qualification: 'Approved',
    verifiedDate: '12 Nov 2026',
    activeCases: 34,
    maxCaseCapacity: 60,
    casesCompleted24m: 142,
    reportedRecoveryRatePct: 64.2,
    recoveryCohort: 'Secured East Africa commercial claims (90–180 DPD)',
    measurementPeriod: 'Jan 2025 – Dec 2026 (n=142 closed cases)',
    avgResolutionDays: 118,
    avgFirstContactDays: 2,
    indemnityCover: '$5.0M Professional Indemnity (Lloyd’s)',
    description: 'Regional commercial recovery and collateral realization specialist handling heavy transport, agribusiness, and trade finance defaults across East Africa.',
    accent: 'from-blue-600 to-indigo-700',
    jurisdictionMatrix: [
      { country: 'Kenya', office: 'Nairobi HQ', licence: 'MPSR & Agency Permit #8821', permittedActivities: 'Soft/field collection, demand coordination, asset inspection', requiresLocalCounsel: false, lastVerified: '12 Nov 2026' },
      { country: 'Tanzania', office: 'Dar es Salaam', licence: 'Commercial Debt Reg. #TZ-412', permittedActivities: 'Amicable collection, debtor tracing', requiresLocalCounsel: true, lastVerified: '04 Nov 2026' },
      { country: 'Uganda', office: 'Kampala Partner Desk', licence: 'Partner Network Permit', permittedActivities: 'Field verification, settlement negotiation', requiresLocalCounsel: true, lastVerified: '29 Oct 2026' },
    ],
    references: [
      { institution: 'Rift Valley Leasing Ltd', scope: 'Commercial fleet lease recoveries', year: '2026' },
      { institution: 'Savannah Trade Finance', scope: 'Export processing NPL mandate', year: '2025' },
    ],
  },
  {
    id: 'PRT-REC-02',
    name: 'Ashford & Sterling Enforcement LLP',
    initials: 'AS',
    entityType: 'Cross-Border Law Firm',
    hqCountry: 'United Kingdom',
    registrationNo: 'UK-OC-418902',
    jurisdictions: ['United Kingdom', 'Germany', 'Ghana', 'Nigeria'],
    assetClasses: ['Arbitration Awards', 'Corporate Debt', 'Contractual Claims', 'Guarantees'],
    services: ['Legal Recovery Coordination', 'Litigation Support', 'Arbitration Enforcement', 'Insolvency Coordination', 'Cross-Border Recovery'],
    languages: ['English', 'German', 'French'],
    commercialModels: ['Tiered Success Fee', 'Milestone Fee', 'Hybrid'],
    typicalFeeRange: '12% – 18% tiered + capped court disbursements',
    qualification: 'Approved',
    verifiedDate: '02 Dec 2026',
    activeCases: 19,
    maxCaseCapacity: 35,
    casesCompleted24m: 68,
    reportedRecoveryRatePct: 71.5,
    recoveryCohort: 'LCIA / ICC awards & secured corporate claims',
    measurementPeriod: 'Jan 2025 – Dec 2026 (n=68 matters)',
    avgResolutionDays: 196,
    avgFirstContactDays: 3,
    indemnityCover: '$15.0M Solicitor PI Cover',
    description: 'International dispute and enforcement practice specializing in New York Convention arbitral award domestication, maritime claims, and cross-border insolvency workouts.',
    accent: 'from-slate-700 to-blue-900',
    jurisdictionMatrix: [
      { country: 'United Kingdom', office: 'London HQ', licence: 'SRA Authorised #642190', permittedActivities: 'Full litigation, arbitration, insolvency & enforcement', requiresLocalCounsel: false, lastVerified: '02 Dec 2026' },
      { country: 'Ghana', office: 'Accra Affiliate', licence: 'GBA Affiliate Counsel', permittedActivities: 'Domestication filings & execution coordination', requiresLocalCounsel: true, lastVerified: '20 Nov 2026' },
      { country: 'Nigeria', office: 'Lagos Affiliate', licence: 'NBA Affiliate Counsel', permittedActivities: 'Pre-action protocol, High Court enforcement', requiresLocalCounsel: true, lastVerified: '18 Nov 2026' },
    ],
    references: [
      { institution: 'Vanguard Structured Credit', scope: 'LCIA award enforcement across West Africa', year: '2026' },
      { institution: 'Thames Shipping Factoring', scope: 'Maritime charterparty recoveries', year: '2025' },
    ],
  },
  {
    id: 'PRT-REC-03',
    name: 'Rheinland Workout & Insolvency GmbH',
    initials: 'RW',
    entityType: 'Corporate Restructuring & Recovery Advisory',
    hqCountry: 'Germany',
    registrationNo: 'DE-HRB-209412',
    jurisdictions: ['Germany', 'Austria', 'Netherlands', 'Switzerland'],
    assetClasses: ['Corporate Debt', 'Distressed Credit Positions', 'Equipment Loans'],
    services: ['Restructuring Support', 'Insolvency Coordination', 'Settlement Negotiation', 'Collateral Realisation'],
    languages: ['German', 'English'],
    commercialModels: ['Fixed Monthly Retainer', 'Hybrid', 'Milestone Fee'],
    typicalFeeRange: '€7.5K/mo + 6% – 9% realized recovery',
    qualification: 'Approved',
    verifiedDate: '19 Nov 2026',
    activeCases: 22,
    maxCaseCapacity: 40,
    casesCompleted24m: 91,
    reportedRecoveryRatePct: 68.8,
    recoveryCohort: 'DACH mid-market workout & standstill mandates',
    measurementPeriod: 'Jan 2025 – Dec 2026 (n=91 workouts)',
    avgResolutionDays: 142,
    avgFirstContactDays: 2,
    indemnityCover: '€10.0M Fiduciary PI Insurance',
    description: 'DACH corporate restructuring specialist focused on standstill agreements, plant collateral realizations, and creditor committee coordination.',
    accent: 'from-emerald-600 to-teal-700',
    jurisdictionMatrix: [
      { country: 'Germany', office: 'Frankfurt HQ', licence: 'RDG Reg. #FFM-1129', permittedActivities: 'Standstill negotiation, insolvency filings, workout advisory', requiresLocalCounsel: false, lastVerified: '19 Nov 2026' },
      { country: 'Switzerland', office: 'Zurich Desk', licence: 'Cross-Border Mandate', permittedActivities: 'Creditor representation & negotiation', requiresLocalCounsel: true, lastVerified: '11 Nov 2026' },
    ],
    references: [
      { institution: 'Nordic Freight SPV', scope: 'Cold-chain standstill & cash sweep', year: '2026' },
    ],
  },
  {
    id: 'PRT-REC-04',
    name: 'Meridian West Africa Collections',
    initials: 'MW',
    entityType: 'Commercial Collection & Field Agency',
    hqCountry: 'Nigeria',
    registrationNo: 'NG-RC-1829044',
    jurisdictions: ['Nigeria', 'Ghana'],
    assetClasses: ['Trade Receivables', 'SME Invoices', 'Construction Claims'],
    services: ['Commercial Collections', 'Field Recovery', 'Debtor Tracing', 'Dispute Resolution'],
    languages: ['English', 'Yoruba', 'Hausa'],
    commercialModels: ['Success Fee', 'Fixed Fee'],
    typicalFeeRange: '11% – 16% of confirmed collections',
    qualification: 'Conditionally Approved',
    verifiedDate: '08 Oct 2026',
    activeCases: 48,
    maxCaseCapacity: 75,
    casesCompleted24m: 204,
    reportedRecoveryRatePct: 52.4,
    recoveryCohort: 'Unsecured West Africa SME trade receivables',
    measurementPeriod: 'Jan 2025 – Dec 2026 (n=204 cases)',
    avgResolutionDays: 94,
    avgFirstContactDays: 1,
    indemnityCover: '$2.0M Fidelity & PI Policy',
    description: 'High-capacity trade receivable recovery agency with verified field presence across Lagos, Abuja, Port Harcourt, and Accra.',
    accent: 'from-amber-600 to-orange-700',
    jurisdictionMatrix: [
      { country: 'Nigeria', office: 'Lagos HQ', licence: 'CAC Verified · Renewal Due Q1', permittedActivities: 'Commercial collections, field visits, settlement mediation', requiresLocalCounsel: true, lastVerified: '08 Oct 2026' },
      { country: 'Ghana', office: 'Accra Branch', licence: 'Regional Desk', permittedActivities: 'Pre-legal contact & verification', requiresLocalCounsel: true, lastVerified: '29 Sep 2026' },
    ],
    references: [
      { institution: 'Meridian Build Supplies', scope: 'Construction supply overdue book', year: '2026' },
    ],
  },
];

export const RECOVERY_MANDATES: RecoveryMandateItem[] = [
  {
    id: 'REC-2026-401',
    drrId: 'DRR-2026-59210',
    title: 'Cross-Border Commercial Debt & Collateral Enforcement',
    category: 'Secured Debt Recovery',
    assetHolder: 'Horizon Credit Fund',
    debtorSummary: 'Regional transport operator (14 trucks charged)',
    jurisdiction: 'Kenya',
    currency: 'USD',
    exposureAmount: 1_480_000,
    caseCount: 1,
    dpdRange: '128 DPD',
    recoveryType: 'Legal & Field Enforcement',
    requiredCapabilities: ['Commercial Collections', 'Collateral Recovery', 'Asset Tracing'],
    complexity: 'Elevated',
    commercialModel: '12% success fee',
    deadline: '07 Jan 2027',
    visibility: 'Approved Applicant',
    status: 'Evaluation',
    proposalsCount: 2,
    appointedPartner: 'Apex East Africa Recovery',
    secured: true,
    linkedLiquidationId: 'LIQ-2026-304',
    legalAuthorityNote: 'Executed collection mandate required prior to debtor contact; repossession requires counsel review.',
    lastActivity: '2 hours ago',
  },
  {
    id: 'REC-2026-415',
    drrId: 'DRR-2026-66201',
    title: 'Arbitration Award Enforcement — Cross-Border EPC Claim',
    category: 'Cross-Border Recovery',
    assetHolder: 'Vanguard Structured Credit',
    debtorSummary: 'EPC infrastructure contractor (LCIA final award)',
    jurisdiction: 'United Kingdom / Ghana',
    currency: 'USD',
    exposureAmount: 2_350_000,
    caseCount: 1,
    dpdRange: '208 DPD',
    recoveryType: 'Arbitration Enforcement',
    requiredCapabilities: ['Arbitration Enforcement', 'Cross-Border Recovery', 'Asset Tracing'],
    complexity: 'Complex',
    commercialModel: '15% tiered fee',
    deadline: '22 Jan 2027',
    visibility: 'Approved Applicant',
    status: 'Applications Open',
    proposalsCount: 3,
    secured: false,
    legalAuthorityNote: 'Power of attorney & certified New York Convention award pack issued upon appointment.',
    lastActivity: '1 day ago',
  },
  {
    id: 'REC-2026-421',
    drrId: 'DRR-2026-62914',
    title: 'German Cold-Chain Workout & Standstill Monitoring',
    category: 'Insolvency & Restructuring',
    assetHolder: 'Nordic Freight SPV',
    debtorSummary: 'Temperature-controlled logistics borrower',
    jurisdiction: 'Germany',
    currency: 'EUR',
    exposureAmount: 1_150_000,
    caseCount: 1,
    dpdRange: '142 DPD',
    recoveryType: 'Restructuring & Cash Sweep',
    requiredCapabilities: ['Restructuring Support', 'Settlement Negotiation'],
    complexity: 'Elevated',
    commercialModel: '€6K/mo + 8% success',
    deadline: '15 Jan 2027',
    visibility: 'Public Summary',
    status: 'Appointed',
    proposalsCount: 2,
    appointedPartner: 'Rheinland Workout & Insolvency GmbH',
    secured: true,
    linkedLiquidationId: 'LIQ-2026-318',
    legalAuthorityNote: 'Standstill monitoring authority only — enforcement prohibited during moratorium.',
    lastActivity: '5 hours ago',
  },
  {
    id: 'REC-2026-429',
    drrId: 'DRR-2026-64108',
    title: 'East Africa Agri-Export Portfolio Soft & Field Collections',
    category: 'Portfolio Recovery',
    assetHolder: 'Savannah Trade Finance',
    debtorSummary: '9 mid-market agricultural exporters (anonymised)',
    jurisdiction: 'Kenya',
    currency: 'USD',
    exposureAmount: 2_650_000,
    caseCount: 9,
    dpdRange: '90 – 135 DPD',
    recoveryType: 'Portfolio Recovery',
    requiredCapabilities: ['Commercial Collections', 'Field Recovery', 'Settlement Negotiation'],
    complexity: 'Elevated',
    commercialModel: '10% – 13% tiered success',
    deadline: '28 Jan 2027',
    visibility: 'Public Summary',
    status: 'Applications Open',
    proposalsCount: 1,
    secured: true,
    linkedLiquidationId: 'LIQ-2026-322',
    legalAuthorityNote: 'Coordinated strategy prevents overlapping Liquidation disposal conflicts.',
    lastActivity: '3 days ago',
  },
];

export const INITIAL_RECOVERY_PROPOSALS: RecoveryProposal[] = [
  {
    id: 'PRP-801',
    mandateId: 'REC-2026-401',
    drrId: 'DRR-2026-59210',
    partnerId: 'PRT-REC-01',
    partnerName: 'Apex East Africa Recovery',
    strategySummary: 'Joint demand notice + GPS fleet audit + structured refinancing proposal within 30 days.',
    estimatedMonths: 7,
    estRecoveryLowPct: 58,
    estRecoveryHighPct: 72,
    commercialTerms: '12% success fee on confirmed proceeds only',
    feePct: 12,
    fixedComponent: 0,
    currency: 'USD',
    slaFirstActionDays: 2,
    conflictsStatus: 'Cleared',
    qualificationStatus: 'Approved',
    scoreTotal: 93,
    status: 'Preferred',
  },
  {
    id: 'PRP-804',
    mandateId: 'REC-2026-415',
    drrId: 'DRR-2026-66201',
    partnerId: 'PRT-REC-02',
    partnerName: 'Ashford & Sterling Enforcement LLP',
    strategySummary: 'Parallel UK asset freeze review & Ghana High Court exequatur filing under NY Convention.',
    estimatedMonths: 11,
    estRecoveryLowPct: 60,
    estRecoveryHighPct: 78,
    commercialTerms: '15% tiered success + $18K milestone filing cap',
    feePct: 15,
    fixedComponent: 18_000,
    currency: 'USD',
    slaFirstActionDays: 3,
    conflictsStatus: 'Cleared',
    qualificationStatus: 'Approved',
    scoreTotal: 95,
    status: 'Shortlisted',
  },
  {
    id: 'PRP-809',
    mandateId: 'REC-2026-401',
    drrId: 'DRR-2026-59210',
    partnerId: 'PRT-REC-04',
    partnerName: 'Meridian West Africa Collections',
    strategySummary: 'Soft collection escalation through regional affiliate network.',
    estimatedMonths: 9,
    estRecoveryLowPct: 48,
    estRecoveryHighPct: 62,
    commercialTerms: '11% success fee',
    feePct: 11,
    fixedComponent: 0,
    currency: 'USD',
    slaFirstActionDays: 3,
    conflictsStatus: 'Disclosure Noted',
    qualificationStatus: 'Conditionally Approved',
    scoreTotal: 78,
    status: 'Under Evaluation',
  },
];

export const INITIAL_APPOINTMENTS: RecoveryAppointment[] = [
  {
    id: 'APT-301',
    mandateId: 'REC-2026-421',
    partnerName: 'Rheinland Workout & Insolvency GmbH',
    scope: 'Standstill monitoring, cash-sweep reconciliation & workout negotiation',
    assignedDrrs: ['DRR-2026-62914'],
    effectiveDate: '15 Nov 2026',
    expiryDate: '15 May 2027',
    exclusivity: 'Exclusive',
    poaStatus: 'Executed',
    agreementSigned: true,
    accessActive: true,
    status: 'Active',
  },
  {
    id: 'APT-304',
    mandateId: 'REC-2026-401',
    partnerName: 'Apex East Africa Recovery',
    scope: 'Formal demand coordination, asset tracing & collateral inspection',
    assignedDrrs: ['DRR-2026-59210'],
    effectiveDate: '02 Jan 2027',
    expiryDate: '02 Jul 2027',
    exclusivity: 'Exclusive',
    poaStatus: 'Pending Counsel',
    agreementSigned: false,
    accessActive: false,
    status: 'Signature Pending',
  },
];

export const INITIAL_RECOVERY_CASES: RecoveryCaseItem[] = [
  {
    id: 'RC-2026-101',
    drrId: 'DRR-2026-59210',
    mandateId: 'REC-2026-401',
    title: 'Continental Haulage — Fleet Lease Recovery',
    debtor: 'Continental Haulage Corp',
    assetHolder: 'Horizon Credit Fund',
    category: 'Secured Debt Recovery',
    jurisdiction: 'Kenya',
    currency: 'USD',
    originalPrincipal: 1_650_000,
    outstandingExposure: 1_480_000,
    confirmedRecovered: 170_000,
    dpd: 128,
    stage: 'Collateral Realisation',
    partnerName: 'Apex East Africa Recovery',
    caseManager: 'Elena Vance',
    legalStatus: 'Pre-Litigation',
    priority: 'Critical',
    nextAction: 'Finalize MPSR enforcement instruction & monitor LIQ-2026-304 auction',
    nextDeadline: '04 Jan 2027',
    lastUpdated: '2h ago',
  },
  {
    id: 'RC-2026-108',
    drrId: 'DRR-2026-62914',
    mandateId: 'REC-2026-421',
    title: 'Rheinland Reefer — Standstill & Cash Sweep',
    debtor: 'Rheinland Reefer GmbH',
    assetHolder: 'Nordic Freight SPV',
    category: 'Insolvency & Restructuring',
    jurisdiction: 'Germany',
    currency: 'EUR',
    originalPrincipal: 1_250_000,
    outstandingExposure: 1_150_000,
    confirmedRecovered: 100_000,
    dpd: 142,
    stage: 'Negotiation',
    partnerName: 'Rheinland Workout & Insolvency GmbH',
    caseManager: 'Marcus Osei',
    legalStatus: 'Pre-Litigation',
    priority: 'High',
    nextAction: 'Review Q1 standstill cash-sweep forecast',
    nextDeadline: '10 Jan 2027',
    lastUpdated: '5h ago',
  },
  {
    id: 'RC-2026-112',
    drrId: 'DRR-2026-66201',
    mandateId: 'REC-2026-415',
    title: 'Kalahari Civil Works — LCIA Award Enforcement',
    debtor: 'Kalahari Civil Works SA',
    assetHolder: 'Vanguard Structured Credit',
    category: 'Cross-Border Recovery',
    jurisdiction: 'United Kingdom / Ghana',
    currency: 'USD',
    originalPrincipal: 2_350_000,
    outstandingExposure: 2_350_000,
    confirmedRecovered: 0,
    dpd: 208,
    stage: 'Legal Escalation',
    partnerName: 'Ashford & Sterling Enforcement LLP',
    caseManager: 'Claire Bennett',
    legalStatus: 'Proceedings',
    priority: 'Critical',
    nextAction: 'Exequatur hearing bundle filing in Accra High Court',
    nextDeadline: '18 Jan 2027',
    lastUpdated: '1d ago',
  },
  {
    id: 'RC-2026-119',
    drrId: 'DRR-2026-61044',
    mandateId: 'REC-2026-429',
    title: 'Harbourfront Developers — Construction Claim',
    debtor: 'Harbourfront Developers Ltd',
    assetHolder: 'Meridian Build Supplies',
    category: 'Trade Receivable Recovery',
    jurisdiction: 'Nigeria',
    currency: 'USD',
    originalPrincipal: 920_000,
    outstandingExposure: 920_000,
    confirmedRecovered: 85_000,
    dpd: 164,
    stage: 'Settlement Pending',
    partnerName: 'Meridian West Africa Collections',
    caseManager: 'David Okafor',
    legalStatus: 'Pre-Litigation',
    priority: 'High',
    nextAction: 'Approve 6-month instalment settlement term sheet',
    nextDeadline: '08 Jan 2027',
    lastUpdated: '4h ago',
  },
];

export const INITIAL_COLLECTIONS_LOG: CollectionActivityItem[] = [
  {
    id: 'COL-401',
    caseId: 'RC-2026-119',
    debtor: 'Harbourfront Developers Ltd',
    channel: 'Phone',
    outcome: 'Promise to Pay',
    promisedAmount: 140_000,
    currency: 'USD',
    promisedDate: '06 Jan 2027',
    loggedBy: 'Meridian West Africa',
    at: '26 Dec · 10:15',
    note: 'Obligor promised initial instalment — awaiting bank wire confirmation (not yet confirmed recovery).',
  },
  {
    id: 'COL-402',
    caseId: 'RC-2026-101',
    debtor: 'Continental Haulage Corp',
    channel: 'Formal Demand',
    outcome: 'Demand Issued',
    currency: 'USD',
    loggedBy: 'Apex East Africa',
    at: '23 Dec · 14:40',
    note: 'Statutory demand delivered with courier proof; 14-day cure clock active.',
  },
  {
    id: 'COL-403',
    caseId: 'RC-2026-108',
    debtor: 'Rheinland Reefer GmbH',
    channel: 'Email',
    outcome: 'Contact Established',
    currency: 'EUR',
    loggedBy: 'Rheinland Workout',
    at: '25 Dec · 09:20',
    note: 'Debtor CFO submitted updated December EBITDA & cash-sweep pack.',
  },
];

export const INITIAL_SETTLEMENTS: SettlementProposalItem[] = [
  {
    id: 'STL-REC-09',
    caseId: 'RC-2026-119',
    drrId: 'DRR-2026-61044',
    debtor: 'Harbourfront Developers Ltd',
    settlementType: 'Instalment Repayment',
    currency: 'USD',
    outstandingExposure: 920_000,
    proposedAmount: 760_000,
    discountPct: 17.4,
    scheduleSummary: '$140K upfront + 5 monthly payments of $124K',
    rightsReservation: 'Full claim & guarantee preserved until final cleared receipt.',
    status: 'Approval Pending',
  },
  {
    id: 'STL-REC-12',
    caseId: 'RC-2026-108',
    drrId: 'DRR-2026-62914',
    debtor: 'Rheinland Reefer GmbH',
    settlementType: 'Principal Restructuring',
    currency: 'EUR',
    outstandingExposure: 1_150_000,
    proposedAmount: 1_050_000,
    discountPct: 8.7,
    scheduleSummary: '9-month standstill extension + 2% cash-sweep step-up',
    rightsReservation: 'First-ranking plant lien remains perfected.',
    status: 'Risk & Legal Review',
  },
];

export const INITIAL_LEGAL_PROCEEDINGS: LegalProceedingItem[] = [
  {
    id: 'LEG-501',
    caseId: 'RC-2026-112',
    drrId: 'DRR-2026-66201',
    courtRef: 'ACC/COMM/2026-1142',
    proceedingsType: 'Arbitration',
    jurisdiction: 'Ghana (New York Conv.)',
    counsel: 'Ashford & Sterling Enforcement LLP',
    currency: 'USD',
    claimAmount: 2_350_000,
    estLegalCosts: 48_000,
    nextMilestone: 'Exequatur hearing — 18 Jan 2027',
    status: 'Under Proceedings',
  },
  {
    id: 'LEG-504',
    caseId: 'RC-2026-101',
    drrId: 'DRR-2026-59210',
    courtRef: 'NBI-PRE-2026-089',
    proceedingsType: 'Security Enforcement',
    jurisdiction: 'Kenya (MPSR)',
    counsel: 'Local Nairobi Affiliate Counsel',
    currency: 'USD',
    claimAmount: 1_480_000,
    estLegalCosts: 24_500,
    nextMilestone: 'Confirm repossession notice expiry — 05 Jan 2027',
    status: 'Pre-Litigation',
  },
];

export const COLLATERAL_REALISATIONS: CollateralRealisationItem[] = [
  {
    id: 'CLR-201',
    caseId: 'RC-2026-101',
    drrId: 'DRR-2026-59210',
    assetType: 'Commercial Fleet',
    description: '14 heavy trucks (Volvo / Scania) under MPSR first charge',
    location: 'Nairobi, Kenya',
    currency: 'USD',
    marketValue: 1_120_000,
    priority: '1st-Ranking Fixed Charge',
    perfectionStatus: 'Perfected',
    method: 'Public Auction',
    linkedLiquidationId: 'LIQ-2026-304',
    status: 'Listed on Liquidation',
  },
  {
    id: 'CLR-204',
    caseId: 'RC-2026-108',
    drrId: 'DRR-2026-62914',
    assetType: 'Industrial Equipment',
    description: 'Cold-storage refrigeration compressors & racking plant',
    location: 'Düsseldorf, Germany',
    currency: 'EUR',
    marketValue: 960_000,
    priority: '1st-Ranking Senior Charge',
    perfectionStatus: 'Perfected',
    method: 'Trustee-Supervised Sale',
    linkedLiquidationId: 'LIQ-2026-318',
    status: 'Valuation Verified',
  },
];

export const CROSS_BORDER_CORRIDORS: CrossBorderCorridorItem[] = [
  {
    id: 'CB-01',
    caseId: 'RC-2026-112',
    drrId: 'DRR-2026-66201',
    creditorCountry: 'United Kingdom',
    debtorCountry: 'Ghana',
    governingLaw: 'English Law (LCIA)',
    leadPartner: 'Ashford & Sterling Enforcement LLP',
    localPartner: 'Accra Commercial Chambers',
    docReadiness: 'Apostilled award certified',
    fxPair: 'USD / GHS',
    status: 'Local Counsel Appointed',
  },
  {
    id: 'CB-02',
    caseId: 'RC-2026-108',
    drrId: 'DRR-2026-62914',
    creditorCountry: 'Luxembourg',
    debtorCountry: 'Germany',
    governingLaw: 'Laws of Germany (HGB)',
    leadPartner: 'Rheinland Workout & Insolvency GmbH',
    localPartner: 'In-house Frankfurt team',
    docReadiness: 'Notarised standstill deed filed',
    fxPair: 'EUR / EUR',
    status: 'Active Recovery',
  },
];

export const INITIAL_PROCEEDS_RECEIPTS: ProceedsReceiptItem[] = [
  {
    id: 'RCPT-901',
    caseId: 'RC-2026-101',
    drrId: 'DRR-2026-59210',
    mandateId: 'REC-2026-401',
    payer: 'Continental Haulage Corp',
    receivingBank: 'Standard Chartered Kenya',
    bankRef: 'SCB-KE-8849201',
    currency: 'USD',
    grossAmount: 170_000,
    enforcementExpenses: 12_400,
    recoveryExpenses: 4_800,
    partnerFee: 18_336,
    valueDate: '12 Dec 2026',
    status: 'Allocated',
  },
  {
    id: 'RCPT-904',
    caseId: 'RC-2026-108',
    drrId: 'DRR-2026-62914',
    mandateId: 'REC-2026-421',
    payer: 'Rheinland Reefer GmbH',
    receivingBank: 'Deutsche Bank Clearing',
    bankRef: 'DB-DE-4410293',
    currency: 'EUR',
    grossAmount: 100_000,
    enforcementExpenses: 0,
    recoveryExpenses: 6_000,
    partnerFee: 8_000,
    valueDate: '20 Dec 2026',
    status: 'Confirmed',
  },
  {
    id: 'RCPT-908',
    caseId: 'RC-2026-119',
    drrId: 'DRR-2026-61044',
    mandateId: 'REC-2026-429',
    payer: 'Harbourfront Developers Ltd',
    receivingBank: 'Access Bank Escrow',
    bankRef: 'PENDING-SWIFT',
    currency: 'USD',
    grossAmount: 85_000,
    enforcementExpenses: 0,
    recoveryExpenses: 1_500,
    partnerFee: 9_350,
    valueDate: '26 Dec 2026',
    status: 'Bank Confirmation Pending',
  },
];

export const INITIAL_PARTNER_INVOICES: PartnerInvoiceItem[] = [
  {
    id: 'INV-REC-220',
    partnerName: 'Apex East Africa Recovery',
    mandateId: 'REC-2026-401',
    caseId: 'RC-2026-101',
    feeCategory: 'Success Fee',
    currency: 'USD',
    basisAmount: 170_000,
    feeAmount: 18_336,
    taxAmount: 2_934,
    reimbursable: 4_800,
    dueDate: '11 Jan 2027',
    approvalStatus: 'Approved',
    paymentStatus: 'Scheduled',
  },
  {
    id: 'INV-REC-224',
    partnerName: 'Rheinland Workout & Insolvency GmbH',
    mandateId: 'REC-2026-421',
    caseId: 'RC-2026-108',
    feeCategory: 'Fixed Retainer',
    currency: 'EUR',
    basisAmount: 100_000,
    feeAmount: 6_000,
    taxAmount: 1_140,
    reimbursable: 0,
    dueDate: '15 Jan 2027',
    approvalStatus: 'Pending Review',
    paymentStatus: 'Unpaid',
  },
];

export const RECOVERY_PORTFOLIOS: RecoveryPortfolioRecord[] = [
  {
    id: 'RPF-2026-01',
    name: 'East Africa Secured Fleet & Agri Book',
    jurisdictions: ['Kenya', 'Tanzania'],
    drrCount: 10,
    caseCount: 10,
    currency: 'USD',
    assignedExposure: 4_130_000,
    confirmedRecovered: 170_000,
    recoveryExpenses: 22_000,
    assignedPartners: ['Apex East Africa Recovery'],
    status: 'Active',
  },
  {
    id: 'RPF-2026-02',
    name: 'Cross-Border Arbitration & European Workouts',
    jurisdictions: ['United Kingdom', 'Germany', 'Ghana'],
    drrCount: 2,
    caseCount: 2,
    currency: 'USD',
    assignedExposure: 3_603_500,
    confirmedRecovered: 109_000,
    recoveryExpenses: 54_000,
    assignedPartners: ['Ashford & Sterling Enforcement LLP', 'Rheinland Workout & Insolvency GmbH'],
    status: 'Monitoring',
  },
];

export const INITIAL_OPS_EXCEPTIONS: OperationsExceptionItem[] = [
  {
    id: 'EXC-701',
    category: 'Financial',
    severity: 'High',
    drrId: 'DRR-2026-61044',
    summary: 'Receipt RCPT-908 ($85K) reported by partner — awaiting SWIFT confirmation before DRR balance adjustment.',
    owner: 'Financial Reconciliation',
    detectedAt: '26 Dec · 11:02',
    status: 'Open',
  },
  {
    id: 'EXC-704',
    category: 'Authority',
    severity: 'Critical',
    drrId: 'DRR-2026-59210',
    summary: 'Appointment APT-304 pending executed power of attorney before field repossession action.',
    owner: 'Legal Operations',
    detectedAt: '25 Dec · 16:40',
    status: 'Investigating',
  },
  {
    id: 'EXC-709',
    category: 'Compliance',
    severity: 'Medium',
    drrId: 'DRR-2026-61044',
    summary: 'Meridian West Africa Collections annual license renewal due Q1 2027.',
    owner: 'Partner Qualification',
    detectedAt: '22 Dec · 09:15',
    status: 'Open',
  },
];

export const RECOVERY_COMMS: RecoveryCommItem[] = [
  { id: 'COM-1', category: 'Payment', title: 'Wire confirmation requested for RCPT-908 ($85,000)', contextRef: 'RC-2026-119', sender: 'Finance Control', at: '1h ago', scope: 'Internal Privileged', read: false },
  { id: 'COM-2', category: 'Legal', title: 'Ghana High Court exequatur filing date confirmed (18 Jan)', contextRef: 'LEG-501', sender: 'Ashford & Sterling', at: '4h ago', scope: 'External', read: false },
  { id: 'COM-3', category: 'Mandate', title: 'Proposal PRP-804 shortlisted for REC-2026-415', contextRef: 'REC-2026-415', sender: 'Horizon Credit Fund', at: '1d ago', scope: 'External', read: true },
  { id: 'COM-4', category: 'Exception', title: 'PoA signature required before field enforcement on DRR-2026-59210', contextRef: 'APT-304', sender: 'Legal Operations', at: '1d ago', scope: 'Internal Privileged', read: true },
];

export const RECOVERY_TREND_SERIES = [
  { month: 'Jul', collectedK: 145, targetK: 160, ratePct: 18.2 },
  { month: 'Aug', collectedK: 168, targetK: 175, ratePct: 21.4 },
  { month: 'Sep', collectedK: 192, targetK: 190, ratePct: 24.8 },
  { month: 'Oct', collectedK: 215, targetK: 205, ratePct: 27.1 },
  { month: 'Nov', collectedK: 238, targetK: 225, ratePct: 29.6 },
  { month: 'Dec', collectedK: 270, targetK: 250, ratePct: 33.4 },
];
