import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Card, Container, Price } from '@lmcm/ui';
import type { ProductDto } from '@lmcm/shared-types';
import { apiRequest } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const response = await apiRequest<ProductDto>(`/catalog/products/${encodeURIComponent(params.slug)}`);
  const product = response?.data;
  if (!product) notFound();

  return (
    <main>
      <Container className="py-8">
        <Link href="/#catalogue" className="text-sm text-brand-green-700 hover:underline">
          ← Catalogue
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="grid gap-3 sm:grid-cols-2">
            {product.images.map((image, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${image.url}-${index}`}
                src={image.url}
                alt={image.alt ?? product.name}
                className="aspect-square w-full rounded-2xl bg-brand-sand-100 object-cover"
              />
            ))}
          </div>
          <Card>
            <div className="flex flex-wrap gap-2">
              {product.origin && <Badge tone={product.origin === 'LOCAL' ? 'green' : 'gold'}>{product.origin}</Badge>}
              {product.isOrganic && <Badge tone="green">Bio</Badge>}
            </div>
            <h1 className="mt-3 text-3xl font-bold text-brand-sand-900">{product.name}</h1>
            {product.description && <p className="mt-4 text-brand-sand-700">{product.description}</p>}
            <div className="mt-6 space-y-4">
              {product.variants.map((variant) => (
                <div key={variant.id} className="rounded-xl border border-brand-sand-200 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{variant.unitLabel ?? variant.sku}</p>
                      <p className="text-sm text-brand-sand-500">{variant.packageType ?? variant.saleMode}</p>
                    </div>
                    {variant.price ? (
                      <Price
                        amountMinor={variant.price.sale ?? variant.price.regular}
                        compareMinor={variant.price.sale != null ? variant.price.regular : null}
                        currency={variant.price.currency}
                      />
                    ) : (
                      <span className="text-sm text-brand-sand-500">Prix à confirmer</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-brand-sand-600">
                    {variant.available ? `${variant.stockAvailable} disponible(s)` : 'Indisponible'}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Container>
    </main>
  );
}
