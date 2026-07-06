'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n';

export default function AuthForm() {
  const { t } = useI18n();
  const { signIn, signUp } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    let result: { error: string | null };
    if (mode === 'login') {
      result = await signIn(email, password);
    } else {
      result = await signUp(email, password, name);
    }

    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="max-w-[420px] w-full mx-auto px-4">
      <div className="card p-6 sm:p-8">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '3rem',
              height: '3rem',
              borderRadius: '0.75rem',
              background: 'linear-gradient(135deg, #3b5bdb, #10b981)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              margin: '0 auto 1rem',
            }}
          >
            🧾
          </div>
          <h1
            style={{
              fontSize: '1.4rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '0.375rem',
            }}
          >
            {mode === 'login' ? t('welcome_back') : t('create_account')}
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>TaxCalc Nepal</p>
        </div>

        {/* Tab Toggle */}
        <div
          style={{
            display: 'flex',
            background: 'var(--tab-bg)',
            border: '1px solid var(--tab-border)',
            borderRadius: '0.625rem',
            padding: '0.25rem',
            gap: '0.25rem',
            marginBottom: '1.5rem',
          }}
        >
          {(['login', 'signup'] as const).map((m) => (
            <button
              key={m}
              id={`auth-tab-${m}`}
              onClick={() => { setMode(m); setError(''); }}
              style={{
                flex: 1,
                padding: '0.5rem',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: 600,
                fontFamily: 'inherit',
                transition: 'all 0.2s',
                background: mode === m ? 'var(--tab-active-bg)' : 'transparent',
                color: mode === m ? 'var(--tab-active-color)' : 'var(--tab-color)',
              }}
            >
              {m === 'login' ? t('login') : t('signup')}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="auth-name" className="form-label">{t('name_label')}</label>
              <input
                id="auth-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ram Bahadur"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email" className="form-label">{t('email_label')}</label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password" className="form-label">{t('password_label')}</label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={6}
              required
            />
          </div>

          {error && (
            <div
              style={{
                background: 'var(--error-bg)',
                border: '1px solid var(--error-border)',
                color: 'var(--error-color)',
                borderRadius: '0.5rem',
                padding: '0.75rem 1rem',
                fontSize: '0.875rem',
              }}
            >
              {error}
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '0.25rem' }}
          >
            {loading ? '⏳ Please wait…' : mode === 'login' ? t('login') : t('signup')}
          </button>
        </form>

        {/* Switch mode */}
        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          {mode === 'login' ? t('dont_have_account') : t('already_have_account')}{' '}
          <button
            id="auth-mode-switch-btn"
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--link-color)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.875rem',
              fontFamily: 'inherit',
            }}
          >
            {mode === 'login' ? t('signup') : t('login')}
          </button>
        </p>
      </div>
    </div>
  );
}
