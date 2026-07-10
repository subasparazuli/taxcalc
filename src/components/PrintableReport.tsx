import React, { forwardRef } from 'react';
import type { TaxResults, TaxInputs } from '@/lib/types';
import { fmt } from '@/lib/tax-engine';
import { translations } from '@/lib/translations';

interface Props {
  results: TaxResults;
  inputs: TaxInputs;
  lang: 'en' | 'np';
}

// All colours are hardcoded hex so html2canvas NEVER encounters oklch().
// Tailwind v4 compiles every colour token to oklch(), which html2canvas
// cannot understand — causing it to treat every colour as transparent and
// rendering a completely blank canvas.  By using inline React styles with
// plain hex values we bypass the issue entirely.
const FONT = "'Noto Sans Devanagari', Inter, Arial, sans-serif";

const clr = {
  white:      '#ffffff',
  body:       '#1e293b',
  slate50:    '#f8fafc',
  slate100:   '#f1f5f9',
  slate200:   '#e2e8f0',
  slate300:   '#cbd5e1',
  slate500:   '#64748b',
  slate600:   '#475569',
  blue100:    '#dbeafe',
  blue600:    '#2563eb',
  blue700:    '#1d4ed8',
  green500:   '#10b981',
  green50:    '#ecfdf5',
  green700:   '#047857',
  red600:     '#dc2626',
  red50:      '#fef2f2',
  red700:     '#b91c1c',
  amber50:    '#fffbeb',
  amber600:   '#d97706',
};

const BORDER = `1px solid ${clr.slate300}`;

// ─── Shared cell factories ────────────────────────────────────────────────────

function td(extra: React.CSSProperties = {}): React.CSSProperties {
  return { padding: '0.5rem', border: BORDER, fontFamily: FONT, color: clr.body, ...extra };
}

function th(extra: React.CSSProperties = {}): React.CSSProperties {
  return {
    padding: '0.5rem',
    border: BORDER,
    fontFamily: FONT,
    fontWeight: 600,
    textAlign: 'left',
    backgroundColor: clr.slate100,
    color: clr.body,
    ...extra,
  };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeading({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: bg,
      color: clr.white,
      padding: '0.3rem 0.75rem',
      marginBottom: '0.4rem',
      fontWeight: 700,
      fontSize: '0.95rem',
      fontFamily: FONT,
    }}>
      {children}
    </div>
  );
}

const TABLE: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  marginBottom: '1.4rem',
  fontFamily: FONT,
};

// ─── Main component ────────────────────────────────────────────────────────────

export const PrintableReport = forwardRef<HTMLDivElement, Props>(
  ({ results, inputs, lang }, ref) => {
    const isNp = lang === 'np';
    const t = (key: string) =>
      translations[lang]?.[key] ?? translations['en']?.[key] ?? key;
    const r = results.details;

    const incomeRows: [string, string][] = [
      [t('monthly_salary').replace(' (रु.)', ''),                                      fmt(r.yearlyBasic)],
      [t('festival_expense').replace(' (स्वत: गणना)', '').replace(' (auto-calculated)', ''), fmt(r.festivalExpense)],
      [t('other_allowance').replace(' (रु.)', ''),                                     fmt(r.otherAllowance)],
      [t('dearness_allowance').replace(' (रु.)', ''),                                  fmt(r.yearlyDearness)],
      [t('uniform_allowance').replace(' (रु.)', ''),                                   fmt(r.yearlyUniform)],
      [t('gov_insurance_income').replace(' (रु.)', ''),                                fmt(r.govInsuranceIncome)],
      [t('pf_deduction') + (isNp ? ' (रोजगारदाता)' : ' (Employer)'),                  fmt(r.pfAmount / 2)],
      [t('pension_fund'),                                                               fmt(r.pensionAmount)],
    ];

    const deductionRows: [string, string][] = [
      [t('pf_deduction') + (isNp ? ' (कुल)' : ' (Total)'),                                                  fmt(r.pfAmount)],
      [t('cit_deduction').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),                        fmt(r.citDeduction)],
      [t('life_insurance').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),                      fmt(r.lifeInsurance)],
      [t('gov_insurance_exemption').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),             fmt(r.govInsuranceExemption)],
      [t('health_insurance').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),                    fmt(r.healthInsurance)],
      [t('building_insurance').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),                  fmt(r.buildingInsurance)],
      [t('remote_area').replace(' (वर्ग)', '').replace(' (Category)', '') + (isNp ? ' छुट' : ' Exemption'), fmt(r.remoteAreaDeduction)],
      [t('foreign_allowance_exemption').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),         fmt(r.foreignAllowanceExemption)],
      [t('other_exemptions').replace(' (वार्षिक रु.)', '').replace(' (Yearly रु.)', ''),                    fmt(r.otherExemptions)],
    ];

    return (
      <div
        ref={ref}
        style={{
          backgroundColor: clr.white,
          color: clr.body,
          fontFamily: FONT,
          fontSize: '0.875rem',
          lineHeight: 1.5,
          padding: '2rem',
          width: '800px',
          // Keep off-screen so user doesn't see it; pdfExport will clone this
          position: 'absolute',
          top: '-9999px',
          left: '-9999px',
        }}
      >
        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div style={{
          backgroundColor: clr.blue600,
          color: clr.white,
          padding: '1rem 1.25rem',
          borderRadius: '0.5rem 0.5rem 0 0',
          marginBottom: '1.5rem',
          fontFamily: FONT,
        }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: FONT }}>
            {isNp ? 'नेपाल सरकार' : 'Government of Nepal'}
          </div>
          <div style={{ fontSize: '0.85rem', color: clr.blue100, marginTop: '0.2rem', fontFamily: FONT }}>
            {isNp
              ? 'अर्थ मन्त्रालय — आन्तरिक राजस्व विभाग'
              : 'Ministry of Finance — Inland Revenue Department'}
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: '0.5rem', fontFamily: FONT }}>
            {isNp
              ? 'आयकर गणना रिपोर्ट — आ.व. २०८२/८३'
              : 'Income Tax Calculation Report — FY 2082/83'}
          </div>
        </div>

        {/* ── Personal Details ─────────────────────────────────────────────── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <SectionHeading bg={clr.blue600}>{t('personal_details')}</SectionHeading>
          <table style={TABLE}>
            <tbody>
              <tr>
                <td style={td({ backgroundColor: clr.slate50, fontWeight: 600, width: '25%' })}>{t('pan_no')}</td>
                <td style={td({ width: '25%' })}>{inputs.panNo || '-'}</td>
                <td style={td({ backgroundColor: clr.slate50, fontWeight: 600, width: '25%' })}>{t('employment_sector')}</td>
                <td style={td({ width: '25%' })}>{t(`sector_${inputs.sector}`)}</td>
              </tr>
              <tr>
                <td style={td({ backgroundColor: clr.slate50, fontWeight: 600 })}>{t('gender')}</td>
                <td style={td()}>{t(inputs.gender)}</td>
                <td style={td({ backgroundColor: clr.slate50, fontWeight: 600 })}>{t('marital_status')}</td>
                <td style={td()}>{t(inputs.maritalStatus)}</td>
              </tr>
              <tr>
                <td style={td({ backgroundColor: clr.slate50, fontWeight: 600 })}>{t('disability')}</td>
                <td style={td()}>{t(inputs.disability)}</td>
                <td style={td({ backgroundColor: clr.slate50, fontWeight: 600 })}>{t('resident_status')}</td>
                <td style={td()}>{t(inputs.residentStatus.replace('-', '_'))}</td>
              </tr>
              {inputs.sector === 'gov' && (
                <tr>
                  <td style={td({ backgroundColor: clr.slate50, fontWeight: 600 })}>{t('designation')}</td>
                  <td style={td()}>{inputs.designation || '-'}</td>
                  <td style={td({ backgroundColor: clr.slate50, fontWeight: 600 })}>{t('level')}</td>
                  <td style={td()}>{inputs.level || '-'}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── Income Details ───────────────────────────────────────────────── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <SectionHeading bg={clr.green500}>{t('income_details')}</SectionHeading>
          <table style={TABLE}>
            <thead>
              <tr>
                <th style={th()}>{isNp ? 'विवरण' : 'Description'}</th>
                <th style={th({ textAlign: 'right' })}>{isNp ? 'रकम (रु.)' : 'Amount (Rs.)'}</th>
              </tr>
            </thead>
            <tbody>
              {incomeRows.map(([label, val], i) => (
                <tr key={i}>
                  <td style={td({ backgroundColor: i % 2 === 1 ? clr.slate50 : clr.white })}>{label}</td>
                  <td style={td({ backgroundColor: i % 2 === 1 ? clr.slate50 : clr.white, textAlign: 'right' })}>{val}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td style={td({ backgroundColor: clr.green50, fontWeight: 700, color: clr.green700 })}>
                  {t('assessable_income')} [A]
                </td>
                <td style={td({ backgroundColor: clr.green50, fontWeight: 700, color: clr.green700, textAlign: 'right' })}>
                  Rs. {fmt(results.assessableIncome)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* ── Deductions ───────────────────────────────────────────────────── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <SectionHeading bg={clr.red600}>{t('deductions')}</SectionHeading>
          <table style={TABLE}>
            <thead>
              <tr>
                <th style={th()}>{isNp ? 'विवरण' : 'Description'}</th>
                <th style={th({ textAlign: 'right' })}>{isNp ? 'रकम (रु.)' : 'Amount (Rs.)'}</th>
              </tr>
            </thead>
            <tbody>
              {deductionRows.map(([label, val], i) => (
                <tr key={i}>
                  <td style={td({ backgroundColor: i % 2 === 1 ? clr.slate50 : clr.white })}>{label}</td>
                  <td style={td({ backgroundColor: i % 2 === 1 ? clr.slate50 : clr.white, textAlign: 'right' })}>{val}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td style={td({ backgroundColor: clr.red50, fontWeight: 700, color: clr.red700 })}>
                  {t('total_deductions')} [B]
                </td>
                <td style={td({ backgroundColor: clr.red50, fontWeight: 700, color: clr.red700, textAlign: 'right' })}>
                  Rs. {fmt(results.totalDeductions)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* ── Tax Liability ────────────────────────────────────────────────── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: clr.blue700, marginBottom: '0.6rem', fontFamily: FONT }}>
            {t('taxable_income')} [C = A - B]: Rs. {fmt(results.taxableIncome)}
          </div>
          <table style={TABLE}>
            <thead>
              <tr>
                {[t('slab'), t('rate'), t('taxable_amount'), t('tax_amount')].map((h, i) => (
                  <th key={i} style={th({
                    backgroundColor: clr.slate600,
                    color: clr.white,
                    textAlign: i >= 2 ? 'right' : 'left',
                  })}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.breakdownArray.map((b, i) => {
                const slabLabel = isNp
                  ? b.label.replace('Slab ', 'स्ल्याब ').replace('Female Discount', 'महिला छुट')
                  : b.label;
                const rateLabel = isNp
                  ? b.rate.replace('Exempt – Pension Fund', 'छुट – निवृत्तिभरण कोष')
                  : b.rate;
                const rowBg = i % 2 === 0 ? clr.white : clr.slate50;
                return (
                  <tr key={i}>
                    <td style={td({ backgroundColor: rowBg })}>{slabLabel}</td>
                    <td style={td({ backgroundColor: rowBg })}>{rateLabel}</td>
                    <td style={td({ backgroundColor: rowBg, textAlign: 'right' })}>Rs. {fmt(b.taxable)}</td>
                    <td style={td({ backgroundColor: rowBg, textAlign: 'right' })}>Rs. {fmt(b.tax)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} style={td({ backgroundColor: clr.red50, fontWeight: 700, color: clr.red700 })}>
                  {t('total_tax')}
                </td>
                <td style={td({ backgroundColor: clr.red50, fontWeight: 700, color: clr.red700, textAlign: 'right' })}>
                  Rs. {fmt(results.tax)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} style={td({ backgroundColor: clr.amber50, fontWeight: 700, color: clr.amber600 })}>
                  {t('monthly_tax').replace(' (अनुमानित)', '').replace(' (est.)', '')}
                </td>
                <td style={td({ backgroundColor: clr.amber50, fontWeight: 700, color: clr.amber600, textAlign: 'right' })}>
                  Rs. {fmt(results.monthlyTax)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <div style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: clr.slate500,
          marginTop: '2rem',
          paddingTop: '1rem',
          borderTop: `1px solid ${clr.slate200}`,
          fontFamily: FONT,
        }}>
          {isNp
            ? 'TaxCalc Nepal द्वारा उत्पादित — सन्दर्भको लागि मात्र। आधिकारिक जानकारीको लागि आन्तरिक राजस्व विभागसँग परामर्श लिनुहोस्।'
            : 'Generated by TaxCalc Nepal — For reference only. Consult IRD Nepal for official figures.'}
        </div>
      </div>
    );
  }
);

PrintableReport.displayName = 'PrintableReport';
