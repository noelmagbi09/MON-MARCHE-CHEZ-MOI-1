import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@lmcm/ui';
import '@lmcm/ui/styles';

export const metadata: Metadata = {
  title: { default: 'LE MARCHÉ CHEZ MOI', template: '%s · LE MARCHÉ CHEZ MOI' },
  description: 'Plateforme e-commerce de LE MARCHÉ CHEZ MOI — Côte d’Ivoire.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="border-b border-brand-sand-200 bg-white">
          <Container className="flex items-center justify-between py-4">
            <Link href="/" className="text-lg font-bold text-brand-green-700">
              LE MARCHÉ CHEZ MOI
            </Link>
            <nav className="flex items-center gap-4 text-sm" aria-label="Navigation principale">
              <Link href="/#catalogue" className="text-brand-sand-700 hover:text-brand-green-700">
                Catalogue
              </Link>
              <Link href="/admin" className="text-brand-sand-700 hover:text-brand-green-700">
                Administration
              </Link>
            </nav>
          </Container>
        </header>
        {children}
        <footer className="mt-12 border-t border-brand-sand-200 bg-white">
          <Container className="py-6 text-sm text-brand-sand-500">
            LE MARCHÉ CHEZ MOI · Côte d’Ivoire
          </Container>
        </footer>
      </body>
    </html>
  );
}
