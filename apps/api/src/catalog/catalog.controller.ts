import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../common/rbac/permissions';
import { CatalogQuery, CatalogService } from './catalog.service';
import { CreateCategoryDto, CreateProductDto, UpdateProductDto } from './dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get('categories')
  categories() {
    return this.catalog.categories();
  }

  @Public()
  @Get('products')
  products(@Query() query: CatalogQuery) {
    return this.catalog.products(query);
  }

  @Public()
  @Get('products/:slug')
  product(@Param('slug') slug: string) {
    return this.catalog.productBySlug(slug);
  }

  @Get('admin/products')
  @RequirePermissions(PERMISSIONS.PRODUCTS_WRITE)
  adminProducts(@Query() query: CatalogQuery) {
    return this.catalog.adminProducts(query);
  }

  @Post('admin/products')
  @RequirePermissions(PERMISSIONS.PRODUCTS_WRITE)
  createProduct(@Body() dto: CreateProductDto, @CurrentUser() user: RequestUser) {
    return this.catalog.createProduct(dto, user.id);
  }

  @Patch('admin/products/:id')
  @RequirePermissions(PERMISSIONS.PRODUCTS_WRITE)
  updateProduct(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.catalog.updateProduct(id, dto, user.id);
  }

  @Post('admin/categories')
  @RequirePermissions(PERMISSIONS.CATEGORIES_WRITE)
  createCategory(@Body() dto: CreateCategoryDto, @CurrentUser() user: RequestUser) {
    return this.catalog.createCategory(dto, user.id);
  }
}
