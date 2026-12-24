import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginate, parsePagination } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, CreateProductDto, UpdateProductDto } from './dto';

export interface CatalogQuery {
  page?: string;
  perPage?: string;
  search?: string;
  categoryId?: string;
}

const productInclude = {
  category: true,
  brand: true,
  images: { include: { media: true } },
  variants: { include: { inventoryItems: true, variantPrices: { include: { priceList: true } } } },
} satisfies Prisma.ProductInclude;

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async categories() {
    return this.prisma.category.findMany({
      where: { status: 'ACTIVE' },
      include: { children: { where: { status: 'ACTIVE' }, orderBy: { sortOrder: 'asc' } } },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async products(query: CatalogQuery) {
    const params = parsePagination(query);
    const where: Prisma.ProductWhereInput = { status: 'PUBLISHED' };
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: { createdAt: 'desc' },
        skip: params.skip,
        take: params.take,
      }),
      this.prisma.product.count({ where }),
    ]);
    return paginate(items.map((product) => this.toPublicProduct(product)), total, params);
  }

  async productBySlug(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include: productInclude,
    });
    if (!product) throw new NotFoundException('Produit introuvable');
    return this.toPublicProduct(product);
  }

  async adminProducts(query: CatalogQuery) {
    const params = parsePagination(query);
    const where: Prisma.ProductWhereInput = {};
    if (query.search?.trim()) {
      where.OR = [{ name: { contains: query.search, mode: 'insensitive' } }];
    }
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: { updatedAt: 'desc' },
        skip: params.skip,
        take: params.take,
      }),
      this.prisma.product.count({ where }),
    ]);
    return paginate(items, total, params);
  }

  async createProduct(dto: CreateProductDto, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          categoryId: dto.categoryId,
          brandId: dto.brandId,
          productType: dto.productType,
          description: dto.description,
          isLocal: dto.isLocal ?? false,
          isOrganic: dto.isOrganic ?? false,
          status: 'DRAFT',
        },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: 'product.create',
          resourceType: 'product',
          resourceId: product.id,
          afterJson: { id: product.id, name: product.name, slug: product.slug, status: product.status },
        },
      });
      return product;
    });
  }

  async updateProduct(id: string, dto: UpdateProductDto, actorId: string) {
    const before = await this.prisma.product.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('Produit introuvable');
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.update({ where: { id }, data: dto });
      await tx.auditLog.create({
        data: {
          actorId,
          action: 'product.update',
          resourceType: 'product',
          resourceId: id,
          beforeJson: { name: before.name, slug: before.slug, status: before.status },
          afterJson: { name: product.name, slug: product.slug, status: product.status },
        },
      });
      return product;
    });
  }

  async createCategory(dto: CreateCategoryDto, actorId: string) {
    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        parentId: dto.parentId,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorId,
        action: 'category.create',
        resourceType: 'category',
        resourceId: category.id,
        afterJson: { id: category.id, name: category.name, slug: category.slug },
      },
    });
    return category;
  }

  private toPublicProduct(product: any) {
    const now = Date.now();
    const variants = product.variants
      .filter((variant: any) => variant.status === 'PUBLISHED')
      .map((variant: any) => {
        const prices = variant.variantPrices
          .filter((price: any) => {
            if (!price.priceList.active) return false;
            if (price.validFrom && new Date(price.validFrom).getTime() > now) return false;
            if (price.validTo && new Date(price.validTo).getTime() < now) return false;
            return true;
          })
          .sort(
            (a: any, b: any) =>
              new Date(a.priceList.createdAt).getTime() - new Date(b.priceList.createdAt).getTime(),
          );
        const selected = prices[0];
        const stockAvailable = variant.inventoryItems.reduce(
          (sum: number, item: any) => sum + Math.max(0, item.onHand - item.reserved),
          0,
        );
        return {
          id: variant.id,
          sku: variant.sku,
          barcode: variant.barcode,
          unitType: variant.unitType,
          unitLabel: variant.unitLabel,
          packageType: variant.packageType,
          saleMode: variant.saleMode,
          stockAvailable,
          available: stockAvailable > 0,
          price: selected
            ? {
                regular: selected.regularPrice,
                sale: selected.salePrice,
                currency: selected.priceList.currencyCode,
              }
            : null,
        };
      });
    const { variants: _variants, images, ...fields } = product;
    return {
      ...fields,
      brand: product.brand?.name ?? null,
      origin: product.isLocal ? 'LOCAL' : 'IMPORTED',
      images: images.map((image: any) => ({
        url: image.media.storageKey,
        alt: image.altText,
        sortOrder: image.sortOrder,
      })),
      variants,
    };
  }
}
