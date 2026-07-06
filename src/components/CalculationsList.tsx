'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n';
import { getSupabaseClient } from '@/lib/supabase/client';
import { fmt } from '@/lib/tax-engine';
import type { SavedCalculation } from '@/lib/types';

export default function CalculationsList() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const [calculations, setCalculations] = useState<SavedCalculation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    getSupabaseClient()
      .from('calculations')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setCalculations(data as SavedCalculation[]);
        setLoading(false);
      });
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this calculation?')) return;
    setDeleting(id);
    await getSupabaseClient().from('calculations').delete().eq('id', id);
    setCalculations((prev) => prev.filter((c) => c.id !== id));
    setDeleting(null);
  };

  const handleView = (calc: SavedCalculation) => {
    // Encode form data in URL, router pushes to calculator with data
    const encoded = encodeURIComponent(JSON.stringify(calc.form_data));
    router.push(`/?data=${encoded}`);
  };

  const sectorLabel = (s: string) => {
    if (s === 'gov') return 'Government';
    if (s === 'semi') return 'Semi-Gov';
    return 'Private';
  };

  if (authLoading || loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
        Loading…
      </div>
    );
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
            {t('your_dashboard')}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {t('welcome_user')}{user?.user_metadata?.full_name || user?.email}
          </p>
        </div>
        <Link href="/" className="btn btn-primary whitespace-nowrap self-start sm:self-auto" id="new-calculation-btn">
          + {t('new_calculation')}
        </Link>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
          }}
        >
          <span
            style={{
              width: '2rem',
              height: '2rem',
              borderRadius: '0.5rem',
              background: 'var(--primary-light)',
              color: 'var(--link-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            📋
          </span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t('recent_calculations')}</span>
          <span
            style={{
              marginLeft: 'auto',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              background: 'var(--bg-input)',
              padding: '0.25rem 0.625rem',
              borderRadius: '99px',
            }}
          >
            {calculations.length} {calculations.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {calculations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🧾</div>
            <p style={{ marginBottom: '1rem' }}>{t('no_calculations')}</p>
            <Link href="/" className="btn btn-primary btn-sm" id="start-calculating-btn">
              Start Calculating
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-input)' }}>
                  {[t('date'), 'Sector', t('income'), t('tax'), t('action')].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '0.875rem 1.25rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--text-muted)',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {calculations.map((calc) => (
                  <tr
                    key={calc.id}
                    style={{ borderBottom: '1px solid var(--border)' }}
                  >
                    <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {new Date(calc.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </td>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.2rem 0.625rem',
                          borderRadius: '99px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          background:
                            calc.sector === 'gov'
                              ? 'var(--primary-light)'
                              : calc.sector === 'semi'
                              ? 'rgba(245,158,11,0.15)'
                              : 'rgba(16,185,129,0.15)',
                          color:
                            calc.sector === 'gov'
                              ? 'var(--link-color)'
                              : calc.sector === 'semi'
                              ? 'var(--warning)'
                              : 'var(--accent)',
                        }}
                      >
                        {sectorLabel(calc.sector)}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                      रु. {fmt(calc.total_income)}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: 'var(--danger)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      रु. {fmt(calc.tax_liability)}
                    </td>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          id={`view-calc-${calc.id}`}
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleView(calc)}
                        >
                          {t('view')}
                        </button>
                        <button
                          id={`delete-calc-${calc.id}`}
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(calc.id)}
                          disabled={deleting === calc.id}
                        >
                          {deleting === calc.id ? '…' : t('delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
