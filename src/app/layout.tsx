import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/hooks/useAuth';
import { ThemeProvider } from '@/components/ThemeProvider';
import Navbar from '@/components/Navbar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TaxCalc Nepal — Nepal Income Tax Calculator FY 2082/83',
  description:
    'Free Nepal income tax calculator for government, semi-government, and private sector employees. Accurate calculations per IRD Nepal rules for FY 2082/83.',
  keywords: 'Nepal tax calculator, income tax Nepal, कर गणना, IRD Nepal, government salary tax',
  openGraph: {
    title: 'TaxCalc Nepal — Free Tax Calculator',
    description: 'Calculate your Nepal income tax accurately for FY 2082/83.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} data-theme="dark" suppressHydrationWarning>
      <body style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <ThemeProvider>
          <I18nProvider>
            <AuthProvider>
              <div className="hero-glow" aria-hidden="true" />
              <Navbar />
              <main style={{ flex: 1, position: 'relative', zIndex: 1 }}>
                {children}
              </main>
              <footer
                style={{
                  position: 'relative',
                  zIndex: 1,
                  borderTop: '1px solid var(--footer-border)',
                  padding: '1rem 1.5rem',
                  textAlign: 'center',
                  fontSize: '0.8rem',
                  color: 'var(--footer-color)',
                }}
              >
                TaxCalc Nepal © {new Date().getFullYear()} — Based on IRD Nepal rules for FY 2082/83. For reference only.
              </footer>
            </AuthProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
