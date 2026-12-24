import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePageDto, UpdatePageDto, UpdateSettingDto } from './dto';

@Injectable()
export class CmsService {
  constructor(private readonly prisma: PrismaService) {}

  async publishedPage(slug: string, locale = 'FR') {
    const page = await this.prisma.page.findFirst({
      where: { slug, locale: locale as 'FR' | 'EN' | 'PT', status: 'PUBLISHED' },
      include: { publishedVersion: true },
    });
    if (!page?.publishedVersion) throw new NotFoundException('Page introuvable');
    return {
      slug: page.slug,
      title: page.title,
      locale: page.locale,
      content: page.publishedVersion.contentJson,
      version: page.publishedVersion.versionNumber,
      publishedAt: page.publishedVersion.publishedAt,
    };
  }

  async menu(code: string, locale = 'FR') {
    return this.prisma.menu.findFirst({
      where: { code, locale: locale as 'FR' | 'EN' | 'PT', status: 'ACTIVE' },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async banners() {
    const now = new Date();
    return this.prisma.campaignBanner.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { startsAt: null },
          { startsAt: { lte: now } },
        ],
        AND: [
          {
            OR: [
              { endsAt: null },
              { endsAt: { gte: now } },
            ],
          },
        ],
      },
      include: { media: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async adminPages() {
    return this.prisma.page.findMany({
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createPage(dto: CreatePageDto, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      const page = await tx.page.create({
        data: {
          slug: dto.slug,
          title: dto.title,
          locale: dto.locale,
          status: 'DRAFT',
          versions: {
            create: {
              versionNumber: 1,
              contentJson: dto.contentJson as Prisma.InputJsonValue,
              createdById: actorId,
            },
          },
        },
        include: { versions: true },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: 'page.create',
          resourceType: 'page',
          resourceId: page.id,
          afterJson: { id: page.id, slug: page.slug, status: page.status },
        },
      });
      return page;
    });
  }

  async updatePage(id: string, dto: UpdatePageDto, actorId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    });
    if (!page) throw new NotFoundException('Page introuvable');
    const nextVersion = (page.versions[0]?.versionNumber ?? 0) + 1;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.page.update({
        where: { id },
        data: {
          slug: dto.slug,
          title: dto.title,
          locale: dto.locale,
          // Toute modification de contenu redevient un brouillon à publier.
          status: 'DRAFT',
        },
      });
      const version = await tx.pageVersion.create({
        data: {
          pageId: id,
          versionNumber: nextVersion,
          contentJson: (dto.contentJson ?? page.versions[0]?.contentJson ?? {}) as Prisma.InputJsonValue,
          createdById: actorId,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: 'page.update',
          resourceType: 'page',
          resourceId: id,
          afterJson: { versionId: version.id, versionNumber: nextVersion },
        },
      });
      return { page: updated, version };
    });
  }

  async publishPage(id: string, actorId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    });
    const version = page?.versions[0];
    if (!page || !version) throw new NotFoundException('Page ou version introuvable');

    return this.prisma.$transaction(async (tx) => {
      const published = await tx.page.update({
        where: { id },
        data: { status: 'PUBLISHED', publishedVersionId: version.id },
      });
      await tx.pageVersion.update({
        where: { id: version.id },
        data: { publishedAt: new Date() },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: 'page.publish',
          resourceType: 'page',
          resourceId: id,
          afterJson: { versionId: version.id, versionNumber: version.versionNumber },
        },
      });
      return published;
    });
  }

  async settings() {
    return this.prisma.siteSetting.findMany({ orderBy: { key: 'asc' } });
  }

  async updateSetting(key: string, dto: UpdateSettingDto, actorId: string) {
    const setting = await this.prisma.siteSetting.upsert({
      where: { key },
      create: { key, valueJson: dto.valueJson as Prisma.InputJsonValue, updatedById: actorId },
      update: { valueJson: dto.valueJson as Prisma.InputJsonValue, updatedById: actorId },
    });
    await this.prisma.auditLog.create({
      data: {
        actorId,
        action: 'settings.update',
        resourceType: 'site_setting',
        resourceId: setting.id,
        afterJson: { key: setting.key },
      },
    });
    return setting;
  }
}
