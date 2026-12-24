'use client';

import { useEffect, useState } from 'react';
import type { ProductDto } from '@lmcm/shared-types';

export function AdminProducts() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/catalog/admin/products', { credentials: 'same-origin' })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.error?.message ?? 'Accès refusé');
        setProducts(payload.data ?? []);
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-brand-sand-500">Chargement…</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (products.length === 0) return <p className="text-sm text-brand-sand-600">Aucun produit.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-brand-sand-200 text-brand-sand-500">
            <th className="py-2">Produit</th>
            <th>Statut</th>
            <th>Catégorie</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-brand-sand-100">
              <td className="py-2 font-medium">{product.name}</td>
              <td>{product.status}</td>
              <td>{product.categoryId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
