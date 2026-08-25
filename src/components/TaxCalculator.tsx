'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useI18n } from '@/lib/i18n';
import {
  DESIGNATION_SALARY_MAP,
  DESIGNATIONS,
  SERVICES,
  LEVELS,
  NEPAL_CIVIL_SERVICE_GROUPS,
  GOV_FIXED_VALUES,
  NEPALI_MONTHS,
} from '@/lib/constants';
import { calculateTax, deriveGovInsuranceExemption } from '@/lib/tax-engine';
import type { TaxInputs, TaxResults as TaxResultsType } from '@/lib/types';
import TaxResultsPanel from './TaxResults';

// Default form state
const DEFAULT_INPUTS: TaxInputs = {
  sector: 'gov',
  panNo: '',
  gender: 'male',
  maritalStatus: 'single',
  disability: 'no',
  residentStatus: 'resident',
  designation: '',
  level: '',
  service: '',
  group: '',
  remoteArea: 'none',
  basicSalary: 0,
  totalGrades: 0,
  gradeChangeMonth: 0,
  gradeAmountBefore: 0,
  gradeAmountAfter: 0,
  sameGradeAmount: false,
  technicalGrade: 0,
  festivalMonth: 3,
  performanceIncentive: 0,
  performanceIncentivePercent: 10,
  otherAllowance: 0,
  dearnessAllowance: GOV_FIXED_VALUES.dearnessAllowance,
  uniformAllowance: GOV_FIXED_VALUES.uniformAllowance,
  govInsuranceIncome: GOV_FIXED_VALUES.govInsuranceIncome,
  hasProvidentFund: 'yes',
  hasPensionFund: 'no',
  privateProvidentFund: 0,
  citDeduction: 0,
  lifeInsurance: 0,
  healthInsurance: 0,
  buildingInsurance: 0,
  govInsuranceExemption: GOV_FIXED_VALUES.govInsuranceIncome * 12 * 2,
  foreignAllowanceExemption: 0,
  childEducationFee: 0,
  donationCharity: 0,
  pmDisasterFund: 0,
  startupSeedCapital: 0,
  otherExemptions: 0,
};

interface FieldProps {
  id: string;
  label: string;
  children: React.ReactNode;
  hint?: string;
  autoHint?: boolean;
}

function FormGroup({ id, label, children, hint, autoHint }: FieldProps) {
  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {hint && (
        <p className={`form-hint${autoHint ? ' auto' : ''}`}>
          {autoHint && <span>⚡</span>}
          {hint}
        </p>
      )}
    </div>
  );
}

export default function TaxCalculator({ initialData }: { initialData?: Partial<TaxInputs> }) {
  const { t, lang } = useI18n();
  const [inputs, setInputs] = useState<TaxInputs>({ ...DEFAULT_INPUTS, ...initialData });
  const [results, setResults] = useState<TaxResultsType | null>(null);
  const [incentiveEditMode, setIncentiveEditMode] = useState(false);

  const isGov = inputs.sector === 'gov';
  const isSemi = inputs.sector === 'semi';
  const isPrivate = inputs.sector === 'private';
  const isGovOrSemi = isGov || isSemi;

  // Apply government auto-fill when sector changes to gov or designation changes
  const applyGovAutoFill = useCallback((prev: TaxInputs): TaxInputs => {
    const salary = prev.designation ? (DESIGNATION_SALARY_MAP[prev.designation] ?? 0) : 0;
    const monthlySalaryWithGrade = salary + (prev.gradeAmountBefore * prev.totalGrades);
    return {
      ...prev,
      basicSalary: salary,
      dearnessAllowance: GOV_FIXED_VALUES.dearnessAllowance,
      uniformAllowance: GOV_FIXED_VALUES.uniformAllowance,
      govInsuranceIncome: GOV_FIXED_VALUES.govInsuranceIncome,
      govInsuranceExemption: deriveGovInsuranceExemption(GOV_FIXED_VALUES.govInsuranceIncome),
      hasProvidentFund: 'yes',
      performanceIncentive: Math.round(monthlySalaryWithGrade * prev.performanceIncentivePercent / 100),
    };
  }, []);

  // Clear gov auto-fill when switching away
  const clearGovAutoFill = useCallback((prev: TaxInputs): TaxInputs => ({
    ...prev,
    basicSalary: 0,
    dearnessAllowance: 0,
    uniformAllowance: 0,
    govInsuranceIncome: 0,
    govInsuranceExemption: 0,
    performanceIncentive: 0,
  }), []);

  // Handle sector change
  const handleSectorChange = (sector: TaxInputs['sector']) => {
    setInputs((prev) => {
      let next = { ...prev, sector };
      if (sector === 'gov') {
        next = applyGovAutoFill(next);
      } else {
        next = clearGovAutoFill(next);
      }
      return next;
    });
  };

  // Generic field setter
  const set = <K extends keyof TaxInputs>(key: K, value: TaxInputs[K]) => {
    setInputs((prev) => {
      let next = { ...prev, [key]: value };
      // Re-apply gov auto-fill when designation changes
      if (key === 'designation' && prev.sector === 'gov') {
        next = applyGovAutoFill(next);
      }
      // Mirror same-grade amount
      if (key === 'sameGradeAmount' && value === true) {
        next.gradeAmountAfter = next.gradeAmountBefore;
      }
      if (key === 'gradeAmountBefore' && next.sameGradeAmount) {
        next.gradeAmountAfter = value as number;
      }
      // Auto-update gov insurance exemption
      if (key === 'govInsuranceIncome') {
        next.govInsuranceExemption = deriveGovInsuranceExemption(value as number);
      }
      // Recompute performance incentive when relevant fields change
      if (
        key === 'basicSalary' ||
        key === 'gradeAmountBefore' ||
        key === 'gradeAmountAfter' ||
        key === 'totalGrades' ||
        key === 'sameGradeAmount' ||
        key === 'performanceIncentivePercent'
      ) {
        const monthlySalaryWithGrade = next.basicSalary + (next.gradeAmountBefore * next.totalGrades);
        next.performanceIncentive = Math.round(monthlySalaryWithGrade * next.performanceIncentivePercent / 100);
      }
      return next;
    });
  };

  const n = (v: string) => parseFloat(v) || 0;
  const ni = (v: string) => parseInt(v) || 0;

  // Recalculate whenever inputs change
  useEffect(() => {
    setResults(calculateTax(inputs));
  }, [inputs]);

  // Available groups for selected service
  const availableGroups = inputs.service ? (NEPAL_CIVIL_SERVICE_GROUPS[inputs.service] ?? []) : [];

  const sectionHeader = (icon: string, title: string) => (
    <div className="card-header">
      <div className="card-icon">{icon}</div>
      <h2 className="card-title">{title}</h2>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
      {/* ================================================================
          FORM (left column)
          ================================================================ */}
      <div className="flex-1 min-w-0 flex flex-col gap-5 w-full">

        {/* ── PERSONAL DETAILS ── */}
        <div className="card">
          {sectionHeader('👤', t('personal_details'))}

          <FormGroup id="empSector" label={t('employment_sector')}>
            <select
              id="empSector"
              className="form-select"
              value={inputs.sector}
              onChange={(e) => handleSectorChange(e.target.value as TaxInputs['sector'])}
            >
              <option value="gov">{t('sector_gov')}</option>
              <option value="semi">{t('sector_semi')}</option>
              <option value="private">{t('sector_private')}</option>
            </select>
          </FormGroup>

          <div className="grid-2">
            <FormGroup id="panNo" label={t('pan_no')}>
              <input
                id="panNo"
                type="text"
                className="form-input"
                value={inputs.panNo}
                onChange={(e) => set('panNo', e.target.value)}
                placeholder="e.g. 123456789"
              />
            </FormGroup>

            <FormGroup id="gender" label={t('gender')}>
              <select
                id="gender"
                className="form-select"
                value={inputs.gender}
                onChange={(e) => set('gender', e.target.value as TaxInputs['gender'])}
              >
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
              </select>
            </FormGroup>

            <FormGroup id="maritalStatus" label={t('marital_status')}>
              <select
                id="maritalStatus"
                className="form-select"
                value={inputs.maritalStatus}
                onChange={(e) => set('maritalStatus', e.target.value as TaxInputs['maritalStatus'])}
              >
                <option value="single">{t('single')}</option>
                <option value="couple">{t('couple')}</option>
              </select>
            </FormGroup>

            <FormGroup id="disability" label={t('disability')}>
              <select
                id="disability"
                className="form-select"
                value={inputs.disability}
                onChange={(e) => set('disability', e.target.value as TaxInputs['disability'])}
              >
                <option value="no">{t('no')}</option>
                <option value="yes">{t('yes')}</option>
              </select>
            </FormGroup>

            <FormGroup id="residentStatus" label={t('resident_status')}>
              <select
                id="residentStatus"
                className="form-select"
                value={inputs.residentStatus}
                onChange={(e) => set('residentStatus', e.target.value as TaxInputs['residentStatus'])}
              >
                <option value="resident">{t('resident')}</option>
                <option value="non-resident">{t('non_resident')}</option>
              </select>
            </FormGroup>

            <FormGroup id="festivalMonth" label={t('festival_month')}>
              <select
                id="festivalMonth"
                className="form-select"
                value={inputs.festivalMonth}
                onChange={(e) => set('festivalMonth', ni(e.target.value))}
              >
                {NEPALI_MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {lang === 'np' ? m.np : m.en}
                  </option>
                ))}
              </select>
            </FormGroup>
          </div>

          {/* Gov-only fields */}
          {isGov && (
            <>
              <hr className="divider" />
              <div className="grid-2">
                <FormGroup id="designation" label={t('designation')}>
                  <select
                    id="designation"
                    className="form-select"
                    value={inputs.designation}
                    onChange={(e) => set('designation', e.target.value)}
                  >
                    <option value="">-- {t('designation')} --</option>
                    {DESIGNATIONS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </FormGroup>

                <FormGroup id="level" label={t('level')}>
                  <select
                    id="level"
                    className="form-select"
                    value={inputs.level}
                    onChange={(e) => set('level', e.target.value)}
                  >
                    <option value="">-- {t('level')} --</option>
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </FormGroup>

                <FormGroup id="service" label={t('service')}>
                  <select
                    id="service"
                    className="form-select"
                    value={inputs.service}
                    onChange={(e) => {
                      set('service', e.target.value);
                      set('group', '');
                    }}
                  >
                    <option value="">-- {t('service')} --</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </FormGroup>

                <FormGroup id="group" label={t('group')}>
                  <select
                    id="group"
                    className="form-select"
                    value={inputs.group}
                    onChange={(e) => set('group', e.target.value)}
                    disabled={!inputs.service || availableGroups.length === 0}
                  >
                    <option value="">
                      {availableGroups.length === 0 ? '-- No Group --' : `-- ${t('group')} --`}
                    </option>
                    {availableGroups.map((g) => (
                      <option key={g.value} value={g.value}>{g.label}</option>
                    ))}
                  </select>
                </FormGroup>

                <FormGroup id="remoteArea" label={t('remote_area')}>
                  <select
                    id="remoteArea"
                    className="form-select"
                    value={inputs.remoteArea}
                    onChange={(e) => set('remoteArea', e.target.value as TaxInputs['remoteArea'])}
                  >
                    <option value="none">{t('none')}</option>
                    <option value="A">{t('area_a')} (रु. 50,000)</option>
                    <option value="B">{t('area_b')} (रु. 40,000)</option>
                    <option value="C">{t('area_c')} (रु. 30,000)</option>
                    <option value="D">{t('area_d')} (रु. 20,000)</option>
                    <option value="E">{t('area_e')} (रु. 10,000)</option>
                  </select>
                </FormGroup>
              </div>
            </>
          )}
        </div>

        {/* ── INCOME DETAILS ── */}
        <div className="card">
          {sectionHeader('💰', t('income_details'))}

          <FormGroup
            id="basicSalary"
            label={t('monthly_salary')}
            hint={isGov ? t('autofilled') : undefined}
            autoHint={isGov}
          >
            <input
              id="basicSalary"
              type="number"
              min="0"
              className={`form-input${isGov ? ' auto-filled' : ''}`}
              value={inputs.basicSalary || ''}
              readOnly={isGov}
              onChange={(e) => !isGov && set('basicSalary', n(e.target.value))}
            />
          </FormGroup>

          {/* Grade details — gov/semi */}
          {isGovOrSemi && (
            <>
              <div
                style={{
                  background: 'var(--grade-bg)',
                  border: '1px solid var(--grade-border)',
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <p
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--grade-title)',
                    marginBottom: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  📊 {t('grade_details')}
                </p>
                <div className="grid-2">
                  <FormGroup id="totalGrades" label={t('total_grades')}>
                    <input
                      id="totalGrades"
                      type="number"
                      min="0"
                      max="8"
                      className="form-input"
                      value={inputs.totalGrades || ''}
                      onChange={(e) => set('totalGrades', ni(e.target.value))}
                    />
                  </FormGroup>

                  <FormGroup id="gradeChangeMonth" label={t('grade_change_month')}>
                    <input
                      id="gradeChangeMonth"
                      type="number"
                      min="0"
                      max="12"
                      className="form-input"
                      value={inputs.gradeChangeMonth || ''}
                      onChange={(e) => set('gradeChangeMonth', ni(e.target.value))}
                    />
                  </FormGroup>

                  <FormGroup id="gradeAmountBefore" label={t('grade_amount_before')}>
                    <input
                      id="gradeAmountBefore"
                      type="number"
                      min="0"
                      className="form-input"
                      value={inputs.gradeAmountBefore || ''}
                      onChange={(e) => set('gradeAmountBefore', n(e.target.value))}
                    />
                  </FormGroup>

                  <FormGroup id="gradeAmountAfter" label={t('grade_amount_after')}>
                    <input
                      id="gradeAmountAfter"
                      type="number"
                      min="0"
                      className={`form-input${inputs.sameGradeAmount ? ' auto-filled' : ''}`}
                      value={inputs.gradeAmountAfter || ''}
                      readOnly={inputs.sameGradeAmount}
                      onChange={(e) => !inputs.sameGradeAmount && set('gradeAmountAfter', n(e.target.value))}
                    />
                  </FormGroup>
                </div>

                <label className="checkbox-label" style={{ marginTop: '0.5rem' }}>
                  <input
                    id="sameGradeAmount"
                    type="checkbox"
                    checked={inputs.sameGradeAmount}
                    onChange={(e) => set('sameGradeAmount', e.target.checked)}
                  />
                  {t('same_grade_amount')}
                </label>
              </div>

              {isGov && (
                <div className="grid-2">
                  <FormGroup id="technicalGrade" label={t('technical_grade')}>
                    <input
                      id="technicalGrade"
                      type="number"
                      min="0"
                      className="form-input"
                      value={inputs.technicalGrade || ''}
                      onChange={(e) => set('technicalGrade', n(e.target.value))}
                    />
                  </FormGroup>

                  <FormGroup
                    id="govInsuranceIncome"
                    label={t('gov_insurance_income')}
                    hint={t('autofilled')}
                    autoHint
                  >
                    <input
                      id="govInsuranceIncome"
                      type="number"
                      min="0"
                      className="form-input auto-filled"
                      value={inputs.govInsuranceIncome || ''}
                      readOnly
                    />
                  </FormGroup>
                </div>
              )}
            </>
          )}

          <div className="grid-2">
            <FormGroup id="festivalExpense" label={t('festival_expense')} autoHint hint={t('autofilled')}>
              <input
                id="festivalExpense"
                type="text"
                className="form-input auto-filled"
                value={results ? `रु. ${results.festivalExpense.toLocaleString('en-IN')}` : '—'}
                readOnly
              />
            </FormGroup>

            <FormGroup id="otherAllowance" label={t('other_allowance')}>
              <input
                id="otherAllowance"
                type="number"
                min="0"
                className="form-input"
                value={inputs.otherAllowance || ''}
                onChange={(e) => set('otherAllowance', n(e.target.value))}
              />
            </FormGroup>

            {isGovOrSemi && (
              <FormGroup
                id="performanceIncentive"
                label={t('performance_incentive')}
                hint={`${inputs.performanceIncentivePercent}% ${t('performance_incentive_percent')}`}
                autoHint
              >
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    id="performanceIncentive"
                    type="number"
                    min="0"
                    className="form-input auto-filled"
                    value={inputs.performanceIncentive || ''}
                    readOnly
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setIncentiveEditMode(!incentiveEditMode)}
                    style={{ flexShrink: 0, fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
                    title="Edit percentage"
                  >
                    {incentiveEditMode ? '✓' : '✏️'}
                  </button>
                </div>
                {incentiveEditMode && (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                    <input
                      id="performanceIncentivePercent"
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      className="form-input"
                      value={inputs.performanceIncentivePercent}
                      onChange={(e) => set('performanceIncentivePercent', n(e.target.value))}
                      style={{ width: '80px', textAlign: 'center' }}
                    />
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>%</span>
                  </div>
                )}
              </FormGroup>
            )}

            {isGovOrSemi && (
              <>
                <FormGroup
                  id="dearnessAllowance"
                  label={t('dearness_allowance')}
                  hint={isGov ? t('autofilled') : undefined}
                  autoHint={isGov}
                >
                  <input
                    id="dearnessAllowance"
                    type="number"
                    min="0"
                    className={`form-input${isGov ? ' auto-filled' : ''}`}
                    value={inputs.dearnessAllowance || ''}
                    readOnly={isGov}
                    onChange={(e) => !isGov && set('dearnessAllowance', n(e.target.value))}
                  />
                </FormGroup>

                <FormGroup
                  id="uniformAllowance"
                  label={t('uniform_allowance')}
                  hint={isGov ? t('autofilled') : undefined}
                  autoHint={isGov}
                >
                  <input
                    id="uniformAllowance"
                    type="number"
                    min="0"
                    className={`form-input${isGov ? ' auto-filled' : ''}`}
                    value={inputs.uniformAllowance || ''}
                    readOnly={isGov}
                    onChange={(e) => !isGov && set('uniformAllowance', n(e.target.value))}
                  />
                </FormGroup>

                <FormGroup id="hasProvidentFund" label={t('pf_deduction')}>
                  <select
                    id="hasProvidentFund"
                    className={`form-select${isGov ? ' auto-filled' : ''}`}
                    value={inputs.hasProvidentFund}
                    disabled={isGov}
                    onChange={(e) => set('hasProvidentFund', e.target.value as 'yes' | 'no')}
                  >
                    <option value="yes">{t('yes')}</option>
                    <option value="no">{t('no')}</option>
                  </select>
                </FormGroup>
              </>
            )}

            {isGov && (
              <FormGroup id="hasPensionFund" label={t('pension_fund')}>
                <select
                  id="hasPensionFund"
                  className="form-select"
                  value={inputs.hasPensionFund}
                  onChange={(e) => set('hasPensionFund', e.target.value as 'yes' | 'no')}
                >
                  <option value="no">{t('no')}</option>
                  <option value="yes">{t('yes')}</option>
                </select>
              </FormGroup>
            )}

            {isPrivate && (
              <FormGroup id="privateProvidentFund" label={t('private_pf')}>
                <input
                  id="privateProvidentFund"
                  type="number"
                  min="0"
                  className="form-input"
                  value={inputs.privateProvidentFund || ''}
                  onChange={(e) => set('privateProvidentFund', n(e.target.value))}
                />
              </FormGroup>
            )}
          </div>
        </div>

        {/* ── DEDUCTIONS ── */}
        <div className="card">
          {sectionHeader('🏷️', t('deductions'))}

          <div className="grid-2">
            <FormGroup id="citDeduction" label={t('cit_deduction')}>
              <input
                id="citDeduction"
                type="number"
                min="0"
                className="form-input"
                value={inputs.citDeduction || ''}
                onChange={(e) => set('citDeduction', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="lifeInsurance" label={t('life_insurance')}>
              <input
                id="lifeInsurance"
                type="number"
                min="0"
                className="form-input"
                value={inputs.lifeInsurance || ''}
                onChange={(e) => set('lifeInsurance', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="healthInsurance" label={t('health_insurance')}>
              <input
                id="healthInsurance"
                type="number"
                min="0"
                className="form-input"
                value={inputs.healthInsurance || ''}
                onChange={(e) => set('healthInsurance', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="buildingInsurance" label={t('building_insurance')}>
              <input
                id="buildingInsurance"
                type="number"
                min="0"
                className="form-input"
                value={inputs.buildingInsurance || ''}
                onChange={(e) => set('buildingInsurance', n(e.target.value))}
              />
            </FormGroup>

            {isGov && (
              <FormGroup
                id="govInsuranceExemption"
                label={t('gov_insurance_exemption')}
                hint={t('autofilled')}
                autoHint
              >
                <input
                  id="govInsuranceExemption"
                  type="number"
                  min="0"
                  className="form-input auto-filled"
                  value={inputs.govInsuranceExemption || ''}
                  readOnly
                />
              </FormGroup>
            )}

            {isGovOrSemi && (
              <FormGroup id="foreignAllowanceExemption" label={t('foreign_allowance_exemption')}>
                <input
                  id="foreignAllowanceExemption"
                  type="number"
                  min="0"
                  className="form-input"
                  value={inputs.foreignAllowanceExemption || ''}
                  onChange={(e) => set('foreignAllowanceExemption', n(e.target.value))}
                />
              </FormGroup>
            )}

            <FormGroup id="otherExemptions" label={t('other_exemptions')}>
              <input
                id="otherExemptions"
                type="number"
                min="0"
                className="form-input"
                value={inputs.otherExemptions || ''}
                onChange={(e) => set('otherExemptions', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="childEducationFee" label={t('child_education_fee')}>
              <input
                id="childEducationFee"
                type="number"
                min="0"
                className="form-input"
                value={inputs.childEducationFee || ''}
                onChange={(e) => set('childEducationFee', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="donationCharity" label={t('donation_charity')}>
              <input
                id="donationCharity"
                type="number"
                min="0"
                className="form-input"
                value={inputs.donationCharity || ''}
                onChange={(e) => set('donationCharity', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="pmDisasterFund" label={t('pm_disaster_fund')}>
              <input
                id="pmDisasterFund"
                type="number"
                min="0"
                className="form-input"
                value={inputs.pmDisasterFund || ''}
                onChange={(e) => set('pmDisasterFund', n(e.target.value))}
              />
            </FormGroup>

            <FormGroup id="startupSeedCapital" label={t('startup_seed_capital')}>
              <input
                id="startupSeedCapital"
                type="number"
                min="0"
                className="form-input"
                value={inputs.startupSeedCapital || ''}
                onChange={(e) => set('startupSeedCapital', n(e.target.value))}
              />
            </FormGroup>
          </div>
        </div>
      </div>

      {/* ================================================================
          RESULTS (right sticky column)
          ================================================================ */}
      {results && (
        <div className="w-full lg:w-[360px] flex-shrink-0 lg:sticky lg:top-[4.5rem] lg:max-h-[calc(100vh-5rem)] overflow-y-auto">
          <TaxResultsPanel results={results} inputs={inputs} />
        </div>
      )}
    </div>
  );
}


