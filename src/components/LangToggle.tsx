'use client';

import { useI18n } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export default function LangToggle() {
  const { lang, setLang } = useI18n();

  const btn = (l: Lang, label: string) => (
    <button
      key={l}
      id={`lang-btn-${l}`}
      onClick={() => setLang(l)}
      style={{
        padding: '0.25rem 0.625rem',
        fontSize: '0.8rem',
        fontWeight: 600,
        borderRadius: '0.375rem',
        border: 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'all 0.2s ease',
        background: lang === l ? 'var(--tab-active-bg)' : 'transparent',
        color: lang === l ? 'var(--tab-active-color)' : 'var(--tab-color)',
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        background: 'var(--tab-bg)',
        border: '1px solid var(--tab-border)',
        borderRadius: '0.5rem',
        padding: '0.125rem',
        gap: '0.125rem',
      }}
    >
      {btn('en', 'EN')}
      {btn('np', 'NP')}
    </div>
  );
}
