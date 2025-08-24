import './globals.css';
import Header from '@/components/Header';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'AI Movie Studio (Skeleton)',
  description: 'Storyboard-first AI movie studio MVP UI skeleton',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
          {children}
        </main>
      </body>
    </html>
  );
}
