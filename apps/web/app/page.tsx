import Link from 'next/link';
import { Badge, Card, Container, ProductCard, SectionHeading } from '@lmcm/ui';
import type { CategoryDto, ProductDto } from '@lmcm/shared-types';
import { apiRequest } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Banner = {
  id: string;
  title: string;
  targetUrl: string | null;
  media: { storageKey: string };
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: { categoryId?: string; search?: string };
}) {
  const productQuery = new URLSearchParams({ perPage: '12' });
  if (searchParams.categoryId) productQuery.set('categoryId', searchParams.categoryId);
  if (searchParams.search) productQuery.set('search', searchParams.search);
  const [productsResponse, categoriesResponse, bannersResponse] = await Promise.all([
    apiRequest<ProductDto[]>(`/catalog/products?${productQuery.toString()}`),
    apiRequest<CategoryDto[]>('/catalog/categories'),
    apiRequest<Banner[]>('/cms/banners'),
  ]);
  const products = productsResponse?.data ?? [];
  const categories = categoriesResponse?.data ?? [];
  const banners = bannersResponse?.data ?? [];
  const banner = banners[0];

  return (
    <main>
      <section className="bg-brand-green-800 text-white">
        <Container className="grid gap-8 py-12 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge tone="gold">Côte d’Ivoire</Badge>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">LE MARCHÉ CHEZ MOI</h1>
            <p className="mt-4 max-w-xl text-brand-green-100">
              {banner?.title ?? 'Catalogue en ligne'}
            </p>
            <Link
              href="/#catalogue"
              className="mt-6 inline-flex rounded-xl bg-brand-gold-500 px-5 py-3 font-medium text-white hover:bg-brand-gold-600"
            >
              Voir le catalogue
            </Link>
          </div>
          {banner?.media.storageKey && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={banner.media.storageKey}
              alt={banner.title}
              className="max-h-80 w-full rounded-2xl object-cover shadow-lg"
            />
          )}
        </Container>
      </section>

      {categories.length > 0 && (
        <Container className="flex flex-wrap gap-2 py-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/?categoryId=${encodeURIComponent(category.id)}#catalogue`}
              className="rounded-full border border-brand-sand-200 bg-white px-3 py-1 text-sm text-brand-sand-700 hover:border-brand-green-500"
            >
              {category.name}
            </Link>
          ))}
        </Container>
      )}

      <section id="catalogue">
        <SectionHeading title="Catalogue" subtitle="Produits publiés par l’administration" />
        <Container>
          {products.length === 0 ? (
            <Card>
              <p className="text-brand-sand-600">Aucun produit publié pour le moment.</p>
            </Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => {
                const variant = product.variants[0];
                const price = variant?.price;
                const amount = price?.sale ?? price?.regular ?? null;
                return (
                  <ProductCard
                    key={product.id}
                    name={product.name}
                    imageUrl={product.images[0]?.url}
                    priceMinor={amount}
                    saleMinor={price?.sale != null ? price.regular : null}
                    currency={price?.currency ?? 'XOF'}
                    origin={product.origin}
                    isOrganic={product.isOrganic}
                    href={`/products/${product.slug}`}
                  />
                );
              })}
            </div>
          )}
        </Container>
      </section>
    </main>
  );
}
