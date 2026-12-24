import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { Permission } from '../rbac/permissions';
import { RequestUser } from '../decorators/current-user.decorator';

/**
 * Garde de permissions. Si une route déclare @RequirePermissions(...),
 * l'utilisateur doit posséder TOUTES les permissions demandées.
 * S'il n'y a pas de metadata, l'accès est autorisé (la route est déjà
 * protégée par JwtAuthGuard).
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as RequestUser | undefined;
    if (!user || !user.permissions) {
      throw new ForbiddenException('Permissions insuffisantes');
    }

    const granted = new Set(user.permissions);
    const missing = required.filter((p) => !granted.has(p));
    if (missing.length > 0) {
      throw new ForbiddenException(`Permissions requises : ${missing.join(', ')}`);
    }
    return true;
  }
}
