import Link from 'next/link';
import { Card, Container } from '@lmcm/ui';
import { AdminProducts } from '@/components/admin-products';

export default function AdminPage() {
  return (
    <main>
      <Container className="py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Administration</h1>
            <p className="mt-2 text-brand-sand-600">Catalogue, contenu et permissions sont gérés côté serveur.</p>
          </div>
          <Link href="/login" className="text-sm text-brand-green-700 hover:underline">
            Changer de compte
          </Link>
        </div>
        <Card className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">Produits</h2>
          <AdminProducts />
        </Card>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card>
            <h2 className="font-semibold">Contenu</h2>
            <p className="mt-2 text-sm text-brand-sand-600">Pages versionnées, menus et bannières via l’API CMS.</p>
          </Card>
          <Card>
            <h2 className="font-semibold">Paiements</h2>
            <p className="mt-2 text-sm text-brand-sand-600">Totaux recalculés et webhooks signés par le serveur.</p>
          </Card>
          <Card>
            <h2 className="font-semibold">Audit</h2>
            <p className="mt-2 text-sm text-brand-sand-600">Les écritures sensibles sont journalisées dans PostgreSQL.</p>
          </Card>
        </div>
      </Container>
    </main>
  );
}
