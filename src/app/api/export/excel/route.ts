import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { translations } from '@/lib/translations';

export async function POST(req: NextRequest) {
  try {
    const { inputs, results, lang = 'en' } = await req.json();
    const r = results.details;
    const isNp = lang === 'np';
    const t = (key: string) => translations[isNp ? 'np' : 'en']?.[key] ?? translations['en']?.[key] ?? key;

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'TaxCalc Nepal';
    workbook.created = new Date();

    const ws = workbook.addWorksheet('Tax Calculation', {
      pageSetup: { 
        paperSize: 9, 
        orientation: 'portrait',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 1
      },
    });

    // Column widths — narrower for standard print sizes
    ws.columns = [
      { width: 34 },
      { width: 15 },
      { width: 15 },
      { width: 15 },
    ];

    const addRow = (values: (string | number)[], bold = false, bg?: string, color?: string) => {
      const row = ws.addRow(values);
      row.height = 18; // Tighter rows
      row.eachCell((cell) => {
        cell.font = { bold, name: isNp ? 'Kalimati' : 'Calibri', size: isNp ? 10.5 : 9.5, color: { argb: color || 'FF334155' } };
        if (bg) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      });
      return row;
    };

    const addEmptyRow = () => {
      const row = ws.addRow([]);
      row.height = 8; // Narrower vertical space
    };

    const fmt = (n: number) => Math.round(n);

    // Header
    ws.mergeCells('A1:D1');
    ws.mergeCells('A2:D2');
    ws.mergeCells('A3:D3');
    
    const h1 = addRow([isNp ? 'नेपाल सरकार' : 'Government of Nepal'], true, 'FF3B5BDB', 'FFFFFFFF');
    h1.height = 18;
    const h2 = addRow([isNp ? 'अर्थ मन्त्रालय — आन्तरिक राजस्व विभाग' : 'Ministry of Finance — IRD'], false, 'FF4A6AE5', 'FFDCE6FF');
    h2.height = 15;
    const h3 = addRow([isNp ? 'आयकर गणना रिपोर्ट — आ.व. २०८३/८४' : 'Income Tax Calculation Report — FY 2083/84'], true, 'FF4A6AE5', 'FFFFFFFF');
    h3.height = 18;

    addEmptyRow();

    // Section header helper
    const sectionHeader = (title: string) => {
      const row = ws.addRow([title]);
      row.height = 18;
      ws.mergeCells(`A${row.number}:D${row.number}`);
      row.getCell(1).font = { bold: true, name: isNp ? 'Kalimati' : 'Calibri', size: isNp ? 11 : 10, color: { argb: 'FFFFFFFF' } };
      row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3B5BDB' } };
    };

    // Personal Details
    sectionHeader(t('personal_details'));
    addRow([t('pan_no'), inputs.panNo || '-', t('employment_sector'), t(`sector_${inputs.sector}`)], false, 'FFFFFFFF');
    addRow([t('gender'), t(inputs.gender), t('marital_status'), t(inputs.maritalStatus)], false, 'FFF8FAFC');
    addRow([t('disability'), t(inputs.disability), t('resident_status'), t(inputs.residentStatus.replace('-', '_'))], false, 'FFFFFFFF');
    if (inputs.sector === 'gov') {
      addRow([t('designation'), inputs.designation || '-', t('level'), inputs.level || '-'], false, 'FFF8FAFC');
    }
    addEmptyRow();

    // Income Details
    sectionHeader(t('income_details'));
    addRow([isNp ? 'विवरण' : 'Description', isNp ? 'रकम (रु.)' : 'Amount (Rs.)', '', ''], true, 'FFF1F5F9', 'FF475569');
    addRow([t('monthly_salary').replace(' (रु.)', ''), fmt(r.yearlyBasic)], false, 'FFFFFFFF');
    addRow([t('festival_expense').replace(' (स्वत: गणना)', '').replace(' (auto-calculated)', ''), fmt(r.festivalExpense)], false, 'FFF8FAFC');
    addRow([t('performance_incentive').replace(' (रु.)', ''), fmt(r.performanceIncentive)], false, 'FFFFFFFF');
    addRow([t('other_allowance').replace(' (रु.)', ''), fmt(r.otherAllowance)], false, 'FFF8FAFC');
    addRow([t('dearness_allowance').replace(' (रु.)', ''), fmt(r.yearlyDearness)], false, 'FFF8FAFC');
    addRow([t('uniform_allowance').replace(' (रु.)', ''), fmt(r.yearlyUniform)], false, 'FFFFFFFF');
    addRow([t('gov_insurance_income').replace(' (रु.)', ''), fmt(r.govInsuranceIncome)], false, 'FFF8FAFC');
    addRow([t('pf_deduction') + (isNp ? ' (रोजगारदाता)' : ' (Employer Contribution)'), fmt(r.pfAmount / 2)], false, 'FFFFFFFF');
    addRow([t('pension_fund') + (isNp ? ' योगदान' : ' Contribution'), fmt(r.pensionAmount)], false, 'FFF8FAFC');
    const totalRow = addRow([t('assessable_income') + ' [A]', fmt(results.assessableIncome)], true, 'FFF0FDF4', 'FF057A55');
    totalRow.getCell(2).numFmt = '#,##0';
    addEmptyRow();

    // Deductions
    sectionHeader(t('deductions'));
    addRow([isNp ? 'विवरण' : 'Description', isNp ? 'रकम (रु.)' : 'Amount (Rs.)', '', ''], true, 'FFF1F5F9', 'FF475569');
    addRow([t('pf_deduction') + (isNp ? ' (कुल)' : ' (Total)'), fmt(r.pfAmount)], false, 'FFFFFFFF');
    addRow([t('cit_deduction').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.citDeduction)], false, 'FFF8FAFC');
    addRow([t('life_insurance').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.lifeInsurance)], false, 'FFFFFFFF');
    addRow([t('gov_insurance_exemption').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.govInsuranceExemption)], false, 'FFF8FAFC');
    addRow([t('health_insurance').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.healthInsurance)], false, 'FFFFFFFF');
    addRow([t('building_insurance').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.buildingInsurance)], false, 'FFF8FAFC');
    addRow([t('child_education_fee').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.childEducationFee)], false, 'FFFFFFFF');
    addRow([t('donation_charity').replace(' (रु.)', ''), fmt(r.donationCharity)], false, 'FFF8FAFC');
    addRow([t('pm_disaster_fund').replace(' (रु.)', ''), fmt(r.pmDisasterFund)], false, 'FFFFFFFF');
    addRow([t('startup_seed_capital').replace(' (रु.)', ''), fmt(r.startupSeedCapital)], false, 'FFF8FAFC');
    addRow([t('remote_area').replace(' (वर्ग)', '').replace(' (Category)', '') + (isNp ? ' छुट' : ' Exemption'), fmt(r.remoteAreaDeduction)], false, 'FFFFFFFF');
    addRow([t('foreign_allowance_exemption').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.foreignAllowanceExemption)], false, 'FFF8FAFC');
    addRow([t('other_exemptions').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''), fmt(r.otherExemptions)], false, 'FFFFFFFF');
    addRow([t('total_deductions') + ' [B]', fmt(results.totalDeductions)], true, 'FFFEF3F2', 'FFB91C1C');
    addEmptyRow();

    // Tax Liability
    sectionHeader(isNp ? 'कर दायित्व गणना' : 'Tax Liability Calculation');
    addRow([t('taxable_income') + ' [C = A - B]', fmt(results.taxableIncome)], true, 'FFEEF2FF', 'FF3B5BDB');
    addEmptyRow();
    addRow([t('slab'), t('rate'), t('taxable_amount'), t('tax_amount')], true, 'FFF1F5F9', 'FF475569');
    results.breakdownArray.forEach((b: { label: string; rate: string; taxable: number; tax: number }, i: number) => {
      const slabLabel = isNp ? b.label.replace('Slab ', 'स्ल्याब ').replace('Female Discount', 'महिला छुट') : b.label;
      const rateLabel = isNp ? b.rate.replace('Exempt – Pension Fund', 'छुट – निवृत्तिभरण कोष') : b.rate;
      addRow([slabLabel, rateLabel, fmt(b.taxable), fmt(b.tax)], false, i % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC');
    });
    addRow([t('total_tax'), fmt(results.tax), '', ''], true, 'FFFEF2F2', 'FFDC2626');
    addRow([t('monthly_tax').replace(' (अनुमानित)', '').replace(' (est.)', ''), fmt(results.monthlyTax), '', ''], true, 'FFFFFBEB', 'FFD97706');

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="Tax_Calculation_Report.xlsx"',
      },
    });
  } catch (err) {
    console.error('Excel export error:', err);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
