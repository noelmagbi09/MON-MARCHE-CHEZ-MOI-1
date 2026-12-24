import Link from 'next/link';
import { Container } from '@lmcm/ui';

export default function NotFound() {
  return (
    <main>
      <Container className="py-20 text-center">
        <h1 className="text-3xl font-bold">Page introuvable</h1>
        <Link href="/" className="mt-4 inline-block text-brand-green-700 hover:underline">
          Retour au catalogue
        </Link>
      </Container>
    </main>
  );
}
