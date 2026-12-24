import { notFound } from 'next/navigation';
import { Container } from '@lmcm/ui';
import { CmsContent } from '@/components/cms-content';
import { apiRequest } from '@/lib/api';

export const dynamic = 'force-dynamic';

type CmsPage = {
  slug: string;
  title: string;
  locale: string;
  content: unknown;
  version: number;
  publishedAt: string | null;
};

/** Route CMS data-driven : une publication en base est visible sans rebuild. */
export default async function CmsPageRoute({ params }: { params: { slug: string } }) {
  const response = await apiRequest<CmsPage>(`/cms/pages/${encodeURIComponent(params.slug)}`);
  const page = response?.data;
  if (!page) notFound();

  return (
    <main>
      <Container className="max-w-4xl py-10">
        <article>
          <header className="mb-8 border-b border-brand-sand-200 pb-6">
            <h1 className="text-4xl font-bold text-brand-sand-900">{page.title}</h1>
            <p className="mt-2 text-sm text-brand-sand-500">Version {page.version}</p>
          </header>
          <CmsContent content={page.content} />
        </article>
      </Container>
    </main>
  );
}
