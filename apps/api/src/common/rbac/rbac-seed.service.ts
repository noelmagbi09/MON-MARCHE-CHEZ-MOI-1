import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DEFAULT_ROLE_PERMISSIONS, PERMISSIONS, ROLE_CODES } from './permissions';

const ROLE_LABELS: Record<string, string> = {
  [ROLE_CODES.SUPER_ADMIN]: 'Super administrateur',
  [ROLE_CODES.ADMIN]: 'Administrateur',
  [ROLE_CODES.PRODUCT_MANAGER]: 'Gestionnaire produits',
  [ROLE_CODES.COMMERCIAL_MANAGER]: 'Gestionnaire commercial',
  [ROLE_CODES.ACCOUNTANT]: 'Comptable',
  [ROLE_CODES.DELIVERY_MANAGER]: 'Responsable livraison',
  [ROLE_CODES.CONTENT_MANAGER]: 'Responsable contenu',
  [ROLE_CODES.CUSTOMER_SERVICE]: 'Service client',
  [ROLE_CODES.CUSTOMER]: 'Client',
};

/**
 * Amorce la base avec les permissions et rôles initiaux (TRD §13.4).
 * Idempotent : n'insère que si la table est vide.
 */
@Injectable()
export class RbacSeedService implements OnModuleInit {
  private readonly logger = new Logger('RbacSeed');

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    try {
      await this.seed();
    } catch (err) {
      this.logger.warn(`Seed RBAC différé (base indisponible ?) : ${(err as Error).message}`);
    }
  }

  async seed() {
    const permCount = await this.prisma.permission.count();
    if (permCount === 0) {
      await this.prisma.permission.createMany({
        data: Object.values(PERMISSIONS).map((code) => ({ code, description: code })),
      });
      this.logger.log('Permissions initiales créées.');
    }

    const roleCount = await this.prisma.role.count();
    if (roleCount === 0) {
      for (const code of Object.values(ROLE_CODES)) {
        const role = await this.prisma.role.create({
          data: { code, label: ROLE_LABELS[code] ?? code },
        });
        const perms = DEFAULT_ROLE_PERMISSIONS[code] ?? [];
        if (perms.length > 0) {
          const records = await this.prisma.permission.findMany({ where: { code: { in: perms } } });
          await this.prisma.rolePermission.createMany({
            data: records.map((p) => ({ roleId: role.id, permissionId: p.id })),
          });
        }
      }
      this.logger.log('Rôles initiaux créés.');
    }
  }
}
