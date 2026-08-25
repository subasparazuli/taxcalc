// =============================================================================
// Pure tax calculation engine — no DOM dependencies
// FY 2083/84 — Fully typed with TypeScript
// =============================================================================
import { TAX_SLABS, GOV_FIXED_VALUES } from './constants';
import type { TaxInputs, TaxResults, SlabBreakdown } from './types';

export function calculateTax(inputs: TaxInputs): TaxResults {
  const {
    sector,
    gender,
    maritalStatus,
    disability,
    residentStatus,
    basicSalary,
    totalGrades,
    gradeChangeMonth,
    gradeAmountBefore,
    gradeAmountAfter,
    technicalGrade,
    festivalMonth,
    otherAllowance,
    performanceIncentive,
    dearnessAllowance,
    uniformAllowance,
    govInsuranceIncome,
    hasProvidentFund,
    hasPensionFund,
    privateProvidentFund,
    citDeduction,
    lifeInsurance,
    healthInsurance,
    buildingInsurance,
    govInsuranceExemption,
    foreignAllowanceExemption,
    childEducationFee,
    donationCharity,
    pmDisasterFund,
    startupSeedCapital,
    otherExemptions,
    remoteArea,
  } = inputs;

  const isCouple = maritalStatus === 'couple';
  const isFemale = gender === 'female';
  const hasDisability = disability === 'yes';
  const isResident = residentStatus === 'resident';

  // ---- Grade calculations ----
  const totalGradeValBefore = gradeAmountBefore * totalGrades;
  const newTotalGrades = totalGrades < 8 ? totalGrades + 1 : totalGrades;
  const totalGradeValAfter = gradeAmountAfter * newTotalGrades;

  // Festival expense based on which grade applies at festival month
  const currentGradeForFestival =
    festivalMonth < gradeChangeMonth ? totalGradeValBefore : totalGradeValAfter;
  const festivalExpense = basicSalary + currentGradeForFestival;

  // ---- Yearly basic income ----
  let yearlyBasic = 0;
  let pfAmount = 0;
  let pensionAmount = 0;

  if (sector === 'gov') {
    const monthsBeforeIncrease = gradeChangeMonth;
    const monthsAfterIncrease = 12 - monthsBeforeIncrease;

    const basicYearly = basicSalary * 12;
    const gradeYearly =
      totalGradeValBefore * monthsBeforeIncrease +
      totalGradeValAfter * monthsAfterIncrease;
    const techGradeYearly = technicalGrade * 12;

    const basicPlusGrade = basicYearly + gradeYearly;
    yearlyBasic = basicPlusGrade + techGradeYearly;

    if (hasProvidentFund === 'yes') {
      pfAmount = basicPlusGrade * 0.1; // 10% — employer matches employee, so total = 20% but employee = 10%
    }
    if (hasPensionFund === 'yes') {
      pensionAmount = basicPlusGrade * 0.12;
    }
  } else if (sector === 'semi') {
    yearlyBasic = basicSalary * 12;
    if (hasProvidentFund === 'yes') {
      pfAmount = yearlyBasic * 0.2;
    }
  } else {
    // private
    yearlyBasic = basicSalary * 12;
    pfAmount = privateProvidentFund;
  }

  const yearlyDearness = sector !== 'private' ? dearnessAllowance * 12 : 0;
  const yearlyUniform = sector !== 'private' ? uniformAllowance : 0;

  // ---- Remote area exemption (FY 2083/84) ----
  // क=50,000, ख=40,000, ग=30,000, घ=20,000, ङ=10,000
  let remoteAreaDeduction = 0;
  if (sector === 'gov') {
    if (remoteArea === 'A') remoteAreaDeduction = 50000;
    else if (remoteArea === 'B') remoteAreaDeduction = 40000;
    else if (remoteArea === 'C') remoteAreaDeduction = 30000;
    else if (remoteArea === 'D') remoteAreaDeduction = 20000;
    else if (remoteArea === 'E') remoteAreaDeduction = 10000;
  }

  // ---- Assessable income ----
  const assessableIncome =
    yearlyBasic +
    festivalExpense +
    performanceIncentive * 12 +
    otherAllowance +
    yearlyDearness +
    yearlyUniform +
    pfAmount +         // employer PF contribution
    pensionAmount +
    govInsuranceIncome * 12;

  // ---- Deductions ----
  const allowedGovIns = Math.min(govInsuranceExemption, 40000);
  const allowedLifeIns = Math.min(lifeInsurance, 40000 - allowedGovIns);
  const allowedHealthIns = Math.min(healthInsurance, 20000);
  const allowedBuildingIns = Math.min(buildingInsurance, GOV_FIXED_VALUES.buildingInsuranceMax);

  // Children education fee: 25% of amount paid, max 25,000
  const allowedChildEducationFee = Math.min(
    childEducationFee * GOV_FIXED_VALUES.childEducationFeeRate,
    GOV_FIXED_VALUES.childEducationFeeMax
  );

  const totalRetirementContribution = pfAmount * 2 + citDeduction + pensionAmount;
  const maxRetirementCap = Math.min(500000, assessableIncome / 3);
  const allowedRetirement = Math.min(totalRetirementContribution, maxRetirementCap);

  // Adjusted taxable income for donation cap calculation
  const adjustedTaxableIncome = assessableIncome - allowedRetirement;
  
  // Donation to charity: min of 3,00,000 or 5% of adjusted taxable income
  const donationCap = Math.min(300000, adjustedTaxableIncome * 0.05);
  const allowedDonation = Math.min(donationCharity, donationCap);

  // PM Disaster Relief Fund — full amount deductible
  const allowedPmFund = pmDisasterFund;

  // Startup seed capital — max 1,00,000 per business
  const allowedStartup = Math.min(startupSeedCapital, 100000);

  let totalDeductions =
    allowedRetirement +
    allowedGovIns +
    allowedLifeIns +
    allowedHealthIns +
    allowedBuildingIns +
    allowedChildEducationFee +
    allowedDonation +
    allowedPmFund +
    allowedStartup +
    remoteAreaDeduction +
    foreignAllowanceExemption +
    otherExemptions;

  const baseLimit = isCouple ? 1200000 : 1000000;
  if (hasDisability) {
    totalDeductions += baseLimit * 0.5;
  }

  const taxableIncome = Math.max(0, assessableIncome - totalDeductions);

  // ---- Tax slabs (FY 2083/84) ----
  let tax = 0;
  let remaining = taxableIncome;
  const breakdownArray: SlabBreakdown[] = [];
  const hasPensionExemption = pensionAmount > 0;

  // Adjust slabs for couple (first slab 12,00,000)
  const currentSlabs = TAX_SLABS.map((s, i) => {
    if (!isCouple) return s;
    if (i === 0) return { ...s, limit: 1200000 };
    return s;
  });

  currentSlabs.forEach((slab, idx) => {
    if (remaining > 0) {
      const taxableAtSlab = Math.min(remaining, slab.limit);
      const isExemptSlab = idx === 0 && hasPensionExemption;
      const effectiveRate = isExemptSlab ? 0 : slab.rate;
      const taxAtSlab = taxableAtSlab * effectiveRate;

      tax += taxAtSlab;
      remaining -= taxableAtSlab;

      breakdownArray.push({
        label: `Slab ${idx + 1}`,
        rate: isExemptSlab
          ? '0% (Exempt – Pension Fund)'
          : `${(slab.rate * 100).toFixed(0)}%`,
        taxable: taxableAtSlab,
        tax: taxAtSlab,
        isExempt: isExemptSlab,
      });
    }
  });

  // Above 40L: 29%
  if (remaining > 0) {
    const taxAtSlab = remaining * 0.29;
    tax += taxAtSlab;
    breakdownArray.push({
      label: `Slab ${TAX_SLABS.length + 1}`,
      rate: '29%',
      taxable: remaining,
      tax: taxAtSlab,
    });
  }

  // Female discount (10% rebate) — only private/semi, resident female
  if (isFemale && isResident && sector !== 'gov') {
    const rebate = tax * 0.1;
    tax -= rebate;
    breakdownArray.push({
      label: 'Female Discount',
      rate: '-10%',
      taxable: 0,
      tax: -rebate,
      isExempt: true,
    });
  }

  return {
    yearlyBasic,
    festivalExpense,
    assessableIncome,
    pfAmount,
    pensionAmount,
    allowedGovIns,
    allowedLifeIns,
    allowedHealthIns,
    allowedBuildingIns,
    allowedRetirement,
    remoteAreaDeduction,
    totalDeductions,
    taxableIncome,
    breakdownArray,
    tax,
    monthlyTax: tax / 12,
    details: {
      yearlyBasic,
      festivalExpense,
      performanceIncentive: performanceIncentive * 12,
      otherAllowance,
      yearlyDearness,
      yearlyUniform,
      pfAmount: pfAmount * 2,
      pensionAmount,
      govInsuranceIncome: govInsuranceIncome * 12,
      citDeduction,
      govInsuranceExemption: allowedGovIns,
      lifeInsurance: allowedLifeIns,
      healthInsurance: allowedHealthIns,
      buildingInsurance: allowedBuildingIns,
      remoteAreaDeduction,
      foreignAllowanceExemption,
      childEducationFee: allowedChildEducationFee,
      donationCharity: allowedDonation,
      pmDisasterFund: allowedPmFund,
      startupSeedCapital: allowedStartup,
      otherExemptions,
    },
  };
}

export function deriveGovInsuranceExemption(govInsuranceIncome: number): number {
  return govInsuranceIncome * 12 * 2;
}

export function fmt(n: number): string {
  return n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}
