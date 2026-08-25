// =============================================================================
// TypeScript interfaces for TaxCalc Nepal
// =============================================================================

export type Sector = 'gov' | 'semi' | 'private';
export type Lang = 'en' | 'np';

export interface TaxInputs {
  // Personal
  sector: Sector;
  panNo: string;
  gender: 'male' | 'female';
  maritalStatus: 'single' | 'couple';
  disability: 'yes' | 'no';
  residentStatus: 'resident' | 'non-resident';

  // Gov-specific personal
  designation: string;
  level: string;
  service: string;
  group: string;
  remoteArea: 'none' | 'A' | 'B' | 'C' | 'D' | 'E';

  // Income
  basicSalary: number;

  // Grade details (gov/semi)
  totalGrades: number;
  gradeChangeMonth: number; // 0 = no change this FY
  gradeAmountBefore: number;
  gradeAmountAfter: number;
  sameGradeAmount: boolean;
  technicalGrade: number;

  // Festival
  festivalMonth: number; // 1-12 (Nepali month index)

  // Allowances
  performanceIncentive: number;
  performanceIncentivePercent: number;
  otherAllowance: number;
  dearnessAllowance: number;
  uniformAllowance: number;
  govInsuranceIncome: number;

  // Deductions
  hasProvidentFund: 'yes' | 'no';
  hasPensionFund: 'yes' | 'no';
  privateProvidentFund: number;
  citDeduction: number;
  lifeInsurance: number;
  healthInsurance: number;
  buildingInsurance: number;
  govInsuranceExemption: number;
  foreignAllowanceExemption: number;
  childEducationFee: number;
  donationCharity: number;
  pmDisasterFund: number;
  startupSeedCapital: number;
  otherExemptions: number;
}

export interface SlabBreakdown {
  label: string;
  rate: string;
  taxable: number;
  tax: number;
  isExempt?: boolean;
}

export interface TaxResults {
  // Computed income
  yearlyBasic: number;
  festivalExpense: number;
  assessableIncome: number;

  // Computed deductions
  pfAmount: number;           // total (employee + employer)
  pensionAmount: number;
  allowedGovIns: number;
  allowedLifeIns: number;
  allowedHealthIns: number;
  allowedBuildingIns: number;
  allowedRetirement: number;
  remoteAreaDeduction: number;
  totalDeductions: number;

  // Tax
  taxableIncome: number;
  breakdownArray: SlabBreakdown[];
  tax: number;
  monthlyTax: number;

  // Derived details for export
  details: {
    yearlyBasic: number;
    festivalExpense: number;
    performanceIncentive: number;
    otherAllowance: number;
    yearlyDearness: number;
    yearlyUniform: number;
    pfAmount: number;
    pensionAmount: number;
    govInsuranceIncome: number;
    citDeduction: number;
    govInsuranceExemption: number;
    lifeInsurance: number;
    healthInsurance: number;
    buildingInsurance: number;
    remoteAreaDeduction: number;
    foreignAllowanceExemption: number;
    childEducationFee: number;
    donationCharity: number;
    pmDisasterFund: number;
    startupSeedCapital: number;
    otherExemptions: number;
  };
}

export interface SavedCalculation {
  id: string;
  user_id: string;
  sector: Sector;
  total_income: number;
  tax_liability: number;
  form_data: TaxInputs;
  results: TaxResults;
  created_at: string;
}
