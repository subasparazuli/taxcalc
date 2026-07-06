import type { Metadata } from 'next';
import CalculationsList from '@/components/CalculationsList';

export const metadata: Metadata = {
  title: 'Dashboard — TaxCalc Nepal',
  description: 'View and manage your saved Nepal income tax calculations.',
};

export default function DashboardPage() {
  return <CalculationsList />;
}
