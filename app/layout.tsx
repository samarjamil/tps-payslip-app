import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TPS Payslip Generator',
  description: 'Generate and send payslips to employees',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
