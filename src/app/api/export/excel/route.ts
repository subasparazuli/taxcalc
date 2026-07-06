import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';

export async function POST(req: NextRequest) {
  try {
    const { inputs, results } = await req.json();
    const r = results.details;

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
        cell.font = { bold, name: 'Calibri', size: 9.5, color: { argb: color || 'FF334155' } };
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
    
    const h1 = addRow(['Government of Nepal'], true, 'FF3B5BDB', 'FFFFFFFF');
    h1.height = 18;
    const h2 = addRow(['Ministry of Finance — IRD'], false, 'FF4A6AE5', 'FFDCE6FF');
    h2.height = 15;
    const h3 = addRow(['Income Tax Calculation Report — FY 2082/83'], true, 'FF4A6AE5', 'FFFFFFFF');
    h3.height = 18;

    addEmptyRow();

    // Section header helper
    const sectionHeader = (title: string) => {
      const row = ws.addRow([title]);
      row.height = 18;
      ws.mergeCells(`A${row.number}:D${row.number}`);
      row.getCell(1).font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
      row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3B5BDB' } };
    };

    // Personal Details
    sectionHeader('Personal Details');
    addRow(['PAN No.', inputs.panNo || '-', 'Sector', inputs.sector], false, 'FFFFFFFF');
    addRow(['Gender', inputs.gender, 'Marital Status', inputs.maritalStatus], false, 'FFF8FAFC');
    addRow(['Disability', inputs.disability, 'Resident', inputs.residentStatus], false, 'FFFFFFFF');
    if (inputs.sector === 'gov') {
      addRow(['Designation', inputs.designation || '-', 'Level', inputs.level || '-'], false, 'FFF8FAFC');
    }
    addEmptyRow();

    // Income Details
    sectionHeader('Income Details');
    addRow(['Description', 'Amount (Rs.)', '', ''], true, 'FFF1F5F9', 'FF475569');
    addRow(['Yearly Basic Salary (incl. Grade)', fmt(r.yearlyBasic)], false, 'FFFFFFFF');
    addRow(['Festival Expense', fmt(r.festivalExpense)], false, 'FFF8FAFC');
    addRow(['Other Allowance', fmt(r.otherAllowance)], false, 'FFFFFFFF');
    addRow(['Dearness Allowance (Yearly)', fmt(r.yearlyDearness)], false, 'FFF8FAFC');
    addRow(['Uniform Allowance (Yearly)', fmt(r.yearlyUniform)], false, 'FFFFFFFF');
    addRow(['Government Insurance Income', fmt(r.govInsuranceIncome)], false, 'FFF8FAFC');
    addRow(['Provident Fund (Employer Contribution)', fmt(r.pfAmount / 2)], false, 'FFFFFFFF');
    addRow(['Pension Fund Contribution', fmt(r.pensionAmount)], false, 'FFF8FAFC');
    const totalRow = addRow(['Total Assessable Income [A]', fmt(results.assessableIncome)], true, 'FFF0FDF4', 'FF057A55');
    totalRow.getCell(2).numFmt = '#,##0';
    addEmptyRow();

    // Deductions
    sectionHeader('Deductions & Exemptions');
    addRow(['Description', 'Amount (Rs.)', '', ''], true, 'FFF1F5F9', 'FF475569');
    addRow(['Provident Fund (Total)', fmt(r.pfAmount)], false, 'FFFFFFFF');
    addRow(['Citizen Investment Trust (CIT)', fmt(r.citDeduction)], false, 'FFF8FAFC');
    addRow(['Life Insurance Premium', fmt(r.lifeInsurance)], false, 'FFFFFFFF');
    addRow(['Health Insurance Premium', fmt(r.healthInsurance)], false, 'FFF8FAFC');
    addRow(['Building Insurance Premium', fmt(r.buildingInsurance)], false, 'FFFFFFFF');
    addRow(['Remote Area Exemption', fmt(r.remoteAreaDeduction)], false, 'FFF8FAFC');
    addRow(['Foreign Allowance Exemption', fmt(r.foreignAllowanceExemption)], false, 'FFFFFFFF');
    addRow(['Other Exemptions', fmt(r.otherExemptions)], false, 'FFF8FAFC');
    addRow(['Total Deductions [B]', fmt(results.totalDeductions)], true, 'FFFEF3F2', 'FFB91C1C');
    addEmptyRow();

    // Tax Liability
    sectionHeader('Tax Liability Calculation');
    addRow(['Taxable Income [C = A - B]', fmt(results.taxableIncome)], true, 'FFEEF2FF', 'FF3B5BDB');
    addEmptyRow();
    addRow(['Slab', 'Rate', 'Taxable Amount', 'Tax'], true, 'FFF1F5F9', 'FF475569');
    results.breakdownArray.forEach((b: { label: string; rate: string; taxable: number; tax: number }, i: number) => {
      addRow([b.label, b.rate, fmt(b.taxable), fmt(b.tax)], false, i % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC');
    });
    addRow(['Total Tax Liability', fmt(results.tax), '', ''], true, 'FFFEF2F2', 'FFDC2626');
    addRow(['Monthly Tax (Estimated)', fmt(results.monthlyTax), '', ''], true, 'FFFFFBEB', 'FFD97706');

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
