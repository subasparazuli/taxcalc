import { NextRequest, NextResponse } from 'next/server';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const fmt = (n: number) => Math.round(n).toLocaleString('en-IN');

export async function POST(req: NextRequest) {
  try {
    const { inputs, results } = await req.json();
    const r = results.details;

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Compact Header — height reduced to 24mm
    doc.setFillColor(59, 91, 219);
    doc.rect(0, 0, 210, 24, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Government of Nepal', 14, 8);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(220, 230, 255);
    doc.text('Ministry of Finance — Inland Revenue Department', 14, 13);

    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('Income Tax Calculation Report — FY 2082/83', 14, 19);

    let y = 29;

    // Personal Details (compact spacing)
    autoTable(doc, {
      startY: y,
      head: [['Personal Details', '', '', '']],
      body: [
        ['PAN No.', inputs.panNo || '-', 'Sector', inputs.sector],
        ['Gender', inputs.gender, 'Marital Status', inputs.maritalStatus],
        ['Disability', inputs.disability, 'Resident', inputs.residentStatus],
        ...(inputs.sector === 'gov'
          ? [['Designation', inputs.designation || '-', 'Level', inputs.level || '-']]
          : []),
      ],
      theme: 'grid',
      headStyles: { fillColor: [59, 91, 219], textColor: [255, 255, 255], fontStyle: 'bold', cellPadding: 1.0 },
      alternateRowStyles: { fillColor: [245, 247, 252] },
      styles: { fillColor: [255, 255, 255], textColor: [51, 65, 85], fontSize: 8, cellPadding: 1.0 },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

    // Income Details (compact spacing)
    autoTable(doc, {
      startY: y,
      head: [['Income Details', 'Amount (Rs.)']],
      body: [
        ['Yearly Basic Salary (incl. Grade)', fmt(r.yearlyBasic)],
        ['Festival Expense', fmt(r.festivalExpense)],
        ['Other Allowance', fmt(r.otherAllowance)],
        ['Dearness Allowance (Yearly)', fmt(r.yearlyDearness)],
        ['Uniform Allowance (Yearly)', fmt(r.yearlyUniform)],
        ['Government Insurance Income', fmt(r.govInsuranceIncome)],
        ['Provident Fund (Employer)', fmt(r.pfAmount / 2)],
        ['Pension Fund', fmt(r.pensionAmount)],
      ],
      foot: [['Total Assessable Income [A]', `Rs. ${fmt(results.assessableIncome)}`]],
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], cellPadding: 1.0 },
      footStyles: { fillColor: [240, 253, 244], textColor: [5, 122, 85], fontStyle: 'bold', cellPadding: 1.0 },
      styles: { fillColor: [255, 255, 255], textColor: [51, 65, 85], fontSize: 8, cellPadding: 1.0 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

    // Deductions (compact spacing)
    autoTable(doc, {
      startY: y,
      head: [['Deductions & Exemptions', 'Amount (Rs.)']],
      body: [
        ['Provident Fund (Total)', fmt(r.pfAmount)],
        ['Citizen Investment Trust (CIT)', fmt(r.citDeduction)],
        ['Life Insurance Premium', fmt(r.lifeInsurance)],
        ['Health Insurance Premium', fmt(r.healthInsurance)],
        ['Building Insurance Premium', fmt(r.buildingInsurance)],
        ['Remote Area Exemption', fmt(r.remoteAreaDeduction)],
        ['Foreign Allowance Exemption', fmt(r.foreignAllowanceExemption)],
        ['Other Exemptions', fmt(r.otherExemptions)],
      ],
      foot: [['Total Deductions [B]', `Rs. ${fmt(results.totalDeductions)}`]],
      theme: 'striped',
      headStyles: { fillColor: [220, 53, 69], textColor: [255, 255, 255], cellPadding: 1.0 },
      footStyles: { fillColor: [254, 243, 242], textColor: [185, 28, 28], fontStyle: 'bold', cellPadding: 1.0 },
      styles: { fillColor: [255, 255, 255], textColor: [51, 65, 85], fontSize: 8, cellPadding: 1.0 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

    // Summary line
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 91, 219);
    doc.text(`Taxable Income [C = A - B]: Rs. ${fmt(results.taxableIncome)}`, 14, y);
    y += 4;

    // Slab breakdown (compact spacing)
    const breakdownBody = results.breakdownArray.map((b: { label: string; rate: string; taxable: number; tax: number }) => [
      b.label,
      b.rate,
      `Rs. ${fmt(b.taxable)}`,
      `Rs. ${fmt(b.tax)}`,
    ]);
    breakdownBody.push(['Total Tax Liability', '', '', `Rs. ${fmt(results.tax)}`]);
    breakdownBody.push(['Monthly Tax (Estimated)', '', '', `Rs. ${fmt(results.monthlyTax)}`]);

    autoTable(doc, {
      startY: y,
      head: [['Tax Slab', 'Rate', 'Taxable Amount', 'Tax']],
      body: breakdownBody,
      theme: 'grid',
      headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255], cellPadding: 1.0 },
      styles: { fillColor: [255, 255, 255], textColor: [51, 65, 85], fontSize: 8, cellPadding: 1.0 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    // Footer note
    const pageCount = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Generated by TaxCalc Nepal — For reference only. Consult IRD Nepal for official figures. Page ${i}/${pageCount}`,
        14,
        290
      );
    }

    const buffer = Buffer.from(doc.output('arraybuffer'));

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Tax_Calculation_Report.pdf"',
      },
    });
  } catch (err) {
    console.error('PDF export error:', err);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
