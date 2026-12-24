type CmsBlock = {
  type?: string;
  text?: string;
  url?: string;
  alt?: string;
  items?: string[];
};

/**
 * Rend des blocs CMS sans HTML arbitraire (pas de dangerouslySetInnerHTML).
 * Le format est une liste de blocs ou un objet { blocks: [...] } stocké en base.
 */
export function CmsContent({ content }: { content: unknown }) {
  const candidate = content as { blocks?: unknown } | null;
  const blocks = Array.isArray(content) ? content : candidate?.blocks;
  if (!Array.isArray(blocks)) {
    return <p className="text-brand-sand-600">Contenu non disponible pour cette version.</p>;
  }

  return (
    <div className="space-y-5">
      {blocks.map((rawBlock, index) => {
        if (!rawBlock || typeof rawBlock !== 'object') return null;
        const block = rawBlock as CmsBlock;
        switch (block.type) {
          case 'heading':
            return (
              <h2 key={index} className="text-2xl font-bold text-brand-sand-900">
                {block.text}
              </h2>
            );
          case 'paragraph':
            return (
              <p key={index} className="leading-7 text-brand-sand-700">
                {block.text}
              </p>
            );
          case 'list':
            return (
              <ul key={index} className="list-disc space-y-1 pl-5 text-brand-sand-700">
                {block.items?.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
              </ul>
            );
          case 'image':
            return block.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={index}
                src={block.url}
                alt={block.alt ?? ''}
                className="max-h-96 w-full rounded-2xl object-cover"
              />
            ) : null;
          default:
            return null;
        }
      })}
    </div>
  );
}
