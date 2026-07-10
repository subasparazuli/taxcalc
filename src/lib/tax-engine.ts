// =============================================================================
// Pure tax calculation engine — no DOM dependencies
// Ported from calculator.js, fully typed with TypeScript
// =============================================================================
import { TAX_SLABS } from './constants';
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

  // ---- Remote area exemption ----
  let remoteAreaDeduction = 0;
  if (sector === 'gov') {
    if (remoteArea === 'A') remoteAreaDeduction = 500000;
    else if (remoteArea === 'B') remoteAreaDeduction = 40000;
    else if (remoteArea === 'C') remoteAreaDeduction = 30000;
    else if (remoteArea === 'D') remoteAreaDeduction = 20000;
    else if (remoteArea === 'E') remoteAreaDeduction = 10000;
  }

  // ---- Assessable income ----
  const assessableIncome =
    yearlyBasic +
    festivalExpense +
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
  const allowedBuildingIns = Math.min(buildingInsurance, 5000);

  const totalRetirementContribution = pfAmount * 2 + citDeduction + pensionAmount;
  const maxRetirementCap = Math.min(500000, assessableIncome / 3);
  const allowedRetirement = Math.min(totalRetirementContribution, maxRetirementCap);

  let totalDeductions =
    allowedRetirement +
    allowedGovIns +
    allowedLifeIns +
    allowedHealthIns +
    allowedBuildingIns +
    remoteAreaDeduction +
    foreignAllowanceExemption +
    otherExemptions;

  const baseLimit = isCouple ? 600000 : 500000;
  if (hasDisability) {
    totalDeductions += baseLimit * 0.5;
  }

  const taxableIncome = Math.max(0, assessableIncome - totalDeductions);

  // ---- Tax slabs ----
  let tax = 0;
  let remaining = taxableIncome;
  const breakdownArray: SlabBreakdown[] = [];
  const hasPensionExemption = pensionAmount > 0;

  // Adjust slabs for couple (first slab 600,000, fourth slab 900,000)
  const currentSlabs = TAX_SLABS.map((s, i) => {
    if (!isCouple) return s;
    if (i === 0) return { ...s, limit: 600000 };
    if (i === 3) return { ...s, limit: 900000 };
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

  // Above 50L: 39%
  if (remaining > 0) {
    const taxAtSlab = remaining * 0.39;
    tax += taxAtSlab;
    breakdownArray.push({
      label: `Slab ${TAX_SLABS.length + 1}`,
      rate: '39%',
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
