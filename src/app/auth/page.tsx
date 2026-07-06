import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Login / Sign Up — TaxCalc Nepal',
  description: 'Sign in or create an account to save your Nepal income tax calculations.',
};

export default function AuthPage() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 3.5rem - 3rem)',
        padding: '2rem 1rem',
      }}
    >
      <AuthForm />
    </div>
  );
}
