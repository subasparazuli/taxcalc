'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n';
import LangToggle from './LangToggle';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { t } = useI18n();
  const pathname = usePathname();

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
          active 
            ? 'font-semibold bg-[var(--nav-link-active-bg)] text-[var(--nav-text)]' 
            : 'font-normal text-[var(--nav-link)] hover:bg-[var(--nav-link-active-bg)] hover:text-[var(--nav-text)]'
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <nav className="sticky top-0 z-50 bg-[var(--nav-bg)] backdrop-blur-md border-b border-[var(--border)] px-4 py-3 flex items-center justify-between gap-2">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 no-underline shrink-0">
        <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: 'linear-gradient(135deg, #3b5bdb, #10b981)' }}>
          🧾
        </span>
        <span className="font-bold text-base text-[var(--nav-text)] tracking-tight hidden sm:block">
          {t('app_name')}
        </span>
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-1">
        {navLink('/', t('calculator'))}
        {user && navLink('/dashboard', t('dashboard'))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <ThemeToggle />
        <LangToggle />

        {user ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-secondary)] max-w-[100px] truncate hidden md:block">
              {user.email}
            </span>
            <button
              onClick={() => signOut()}
              className="btn btn-ghost btn-sm"
              id="nav-logout-btn"
            >
              {t('logout')}
            </button>
          </div>
        ) : (
          <Link href="/auth" className="btn btn-primary btn-sm" id="nav-login-btn">
            {t('login_signup')}
          </Link>
        )}
      </div>
    </nav>
  );
}
