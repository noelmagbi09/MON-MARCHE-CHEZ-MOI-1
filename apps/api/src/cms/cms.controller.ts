import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../common/rbac/permissions';
import { CmsService } from './cms.service';
import { CreatePageDto, UpdatePageDto, UpdateSettingDto } from './dto';

@Controller('cms')
export class CmsController {
  constructor(private readonly cms: CmsService) {}

  @Public()
  @Get('pages/:slug')
  page(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.cms.publishedPage(slug, locale);
  }

  @Public()
  @Get('menus/:code')
  menu(@Param('code') code: string, @Query('locale') locale?: string) {
    return this.cms.menu(code, locale);
  }

  @Public()
  @Get('banners')
  banners() {
    return this.cms.banners();
  }

  @Get('admin/pages')
  @RequirePermissions(PERMISSIONS.CMS_READ)
  pages() {
    return this.cms.adminPages();
  }

  @Post('admin/pages')
  @RequirePermissions(PERMISSIONS.CMS_WRITE)
  createPage(@Body() dto: CreatePageDto, @CurrentUser() user: RequestUser) {
    return this.cms.createPage(dto, user.id);
  }

  @Post('admin/pages/:id')
  @RequirePermissions(PERMISSIONS.CMS_WRITE)
  updatePage(@Param('id') id: string, @Body() dto: UpdatePageDto, @CurrentUser() user: RequestUser) {
    return this.cms.updatePage(id, dto, user.id);
  }

  @Post('admin/pages/:id/publish')
  @RequirePermissions(PERMISSIONS.PAGES_PUBLISH)
  publishPage(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.cms.publishPage(id, user.id);
  }

  @Get('admin/settings')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  settings() {
    return this.cms.settings();
  }

  @Put('admin/settings/:key')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  updateSetting(
    @Param('key') key: string,
    @Body() dto: UpdateSettingDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.cms.updateSetting(key, dto, user.id);
  }
}
