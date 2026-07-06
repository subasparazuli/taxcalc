'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import TaxCalculator from '@/components/TaxCalculator';
import type { TaxInputs } from '@/lib/types';

function CalculatorPage() {
  const searchParams = useSearchParams();
  const dataParam = searchParams.get('data');
  let initialData: Partial<TaxInputs> | undefined;

  if (dataParam) {
    try {
      initialData = JSON.parse(decodeURIComponent(dataParam));
    } catch {
      // ignore invalid data
    }
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 md:px-6 md:py-8">
      {/* Page heading */}
      <div className="mb-6">
        <h1
          style={{
            fontSize: '1.6rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-0.02em',
            marginBottom: '0.375rem',
          }}
        >
          Nepal Income Tax Calculator
          <span
            style={{
              display: 'inline-block',
              marginLeft: '0.75rem',
              padding: '0.2rem 0.625rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.04em',
              borderRadius: '99px',
              background: 'var(--badge-bg)',
              color: 'var(--badge-color)',
              verticalAlign: 'middle',
            }}
          >
            FY 2082/83
          </span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          कर्मचारीको आयकर गणना — Government, Semi-Government & Private Sector
        </p>
      </div>

      <TaxCalculator initialData={initialData} />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          Loading calculator…
        </div>
      }
    >
      <CalculatorPage />
    </Suspense>
  );
}
