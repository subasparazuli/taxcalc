'use client';

import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/hooks/useAuth';
import { getSupabaseClient } from '@/lib/supabase/client';
import { fmt } from '@/lib/tax-engine';
import type { TaxResults, TaxInputs } from '@/lib/types';
import TaxBreakdown from './TaxBreakdown';
import Toast from './Toast';

interface Props {
  results: TaxResults;
  inputs: TaxInputs;
}

export default function TaxResultsPanel({ results, inputs }: Props) {
  const { t } = useI18n();
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSave = async () => {
    if (!user) {
      window.location.href = '/auth';
      return;
    }
    setSaving(true);
    const { error } = await getSupabaseClient().from('calculations').insert({
      user_id: user.id,
      sector: inputs.sector,
      total_income: results.assessableIncome,
      tax_liability: results.tax,
      form_data: inputs,
      results,
    });
    setSaving(false);
    if (error) {
      showToast('error', 'Failed to save: ' + error.message);
    } else {
      showToast('success', 'Calculation saved!');
      setTimeout(() => (window.location.href = '/dashboard'), 1500);
    }
  };

  const handleExcelExport = async () => {
    try {
      const res = await fetch('/api/export/excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, results }),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Tax_Calculation_Report.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast('error', 'Excel export failed. Please try again.');
    }
  };

  const handlePdfExport = async () => {
    try {
      const res = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, results }),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Tax_Calculation_Report.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast('error', 'PDF export failed. Please try again.');
    }
  };

  return (
    <>
      {toast && <Toast type={toast.type} message={toast.message} />}

      <div className="card" style={{ marginBottom: '1rem' }}>
        {/* Header */}
        <div className="card-header">
          <div className="card-icon">📊</div>
          <h2 className="card-title">{t('tax_summary')}</h2>
        </div>

        {/* Key Results */}
        <div>
          <div className="result-row">
            <span className="result-label">{t('assessable_income')}</span>
            <span className="result-value">रु. {fmt(results.assessableIncome)}</span>
          </div>
          <div className="result-row">
            <span className="result-label">{t('total_deductions')}</span>
            <span className="result-value" style={{ color: 'var(--accent)' }}>
              - रु. {fmt(results.totalDeductions)}
            </span>
          </div>
          <div className="result-row">
            <span className="result-label">{t('taxable_income')}</span>
            <span className="result-value highlight">रु. {fmt(results.taxableIncome)}</span>
          </div>

          <hr className="divider" />

          <div className="result-row">
            <span className="result-label" style={{ fontWeight: 600 }}>{t('total_tax')}</span>
            <span className="result-value tax">रु. {fmt(results.tax)}</span>
          </div>
          <div className="result-row">
            <span className="result-label">{t('monthly_tax')}</span>
            <span className="result-value" style={{ color: 'var(--warning)', fontWeight: 600 }}>
              रु. {fmt(results.monthlyTax)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1.25rem' }}>
          <button
            id="save-calculation-btn"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
            style={{ width: '100%' }}
          >
            {saving ? '⏳ Saving…' : `💾 ${t('save_btn')}`}
          </button>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              id="export-excel-btn"
              className="btn btn-ghost btn-sm"
              onClick={handleExcelExport}
              style={{ flex: 1 }}
            >
              📊 {t('export_excel')}
            </button>
            <button
              id="export-pdf-btn"
              className="btn btn-ghost btn-sm"
              onClick={handlePdfExport}
              style={{ flex: 1 }}
            >
              📄 {t('export_pdf')}
            </button>
          </div>
        </div>
      </div>

      {/* Breakdown */}
      <TaxBreakdown breakdown={results.breakdownArray} />
    </>
  );
}
