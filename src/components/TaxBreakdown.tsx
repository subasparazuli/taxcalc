'use client';

import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { fmt } from '@/lib/tax-engine';
import type { SlabBreakdown } from '@/lib/types';

export default function TaxBreakdown({ breakdown }: { breakdown: SlabBreakdown[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  if (!breakdown.length) return null;

  return (
    <div className="card">
      <button
        id="toggle-breakdown-btn"
        className={`btn btn-ghost w-full justify-between ${open ? 'mb-3' : 'mb-0'}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2">
          <span>📋</span>
          {open ? t('hide_breakdown') : t('expand_breakdown')}
        </span>
        <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {open && (
        <div className="overflow-x-auto w-full">
          <table className="breakdown-table min-w-max">
            <thead>
              <tr>
                <th>{t('slab')}</th>
                <th>{t('rate')}</th>
                <th>{t('taxable_amount')}</th>
                <th>{t('tax_amount')}</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((row, i) => (
                <tr key={i} className={row.isExempt ? 'exempt' : ''}>
                  <td>{row.label}</td>
                  <td>{row.rate}</td>
                  <td>{row.taxable > 0 ? `रु. ${fmt(row.taxable)}` : '—'}</td>
                  <td>{row.tax < 0 ? `- रु. ${fmt(Math.abs(row.tax))}` : `रु. ${fmt(row.tax)}`}</td>
                </tr>
              ))}
              {breakdown.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center">{t('no_tax')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
