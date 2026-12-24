import type { Locale, ProductStatus } from './common';

/** Catégorie publique (lecture). */
export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  status: 'ACTIVE' | 'INACTIVE';
  parentId: string | null;
  children?: CategoryDto[];
}

/** Variante vendable publique. */
export interface ProductVariantDto {
  id: string;
  sku: string;
  barcode: string | null;
  unitType: string;
  unitLabel: string | null;
  packageType: string | null;
  saleMode: string;
  price: {
    regular: number; // unités mineures
    sale: number | null;
    currency: string;
  } | null;
  available: boolean;
  stockAvailable: number;
}

/** Fiche produit publique (lecture). */
export interface ProductDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string;
  brand: string | null;
  origin: 'LOCAL' | 'IMPORTED' | null;
  isOrganic: boolean;
  status: ProductStatus;
  images: { url: string; alt: string | null }[];
  variants: ProductVariantDto[];
  locale?: Locale;
}

/** Résultat de recherche. */
export interface SearchResult {
  query: string;
  products: ProductDto[];
  categories: { id: string; name: string; slug: string }[];
  total: number;
}
