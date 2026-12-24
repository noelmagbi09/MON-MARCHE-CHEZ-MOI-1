import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { RbacSeedService } from './rbac/rbac-seed.service';

/** Module d'amorçage : initialise les rôles/permissions au démarrage. */
@Module({
  imports: [PrismaModule],
  providers: [RbacSeedService],
  exports: [RbacSeedService],
})
export class SetupModule {}
