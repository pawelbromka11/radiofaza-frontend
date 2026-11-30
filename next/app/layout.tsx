import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../../shared/theme.css';

export const metadata: Metadata = {
  title: 'Radiofaza - co było grane (Next.js)',
  robots: { index: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
