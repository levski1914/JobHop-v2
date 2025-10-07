// src/auth/roles.guard.ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const reqRoles = (
      this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]) || []
    ).map((r) => r.toLowerCase());

    if (reqRoles.length === 0) return true;

    const req = ctx.switchToHttp().getRequest();
    const raw = (req.user?.role ?? '').toString();
    const normalized =
      raw.toLowerCase() === 'worker' ? 'candidate' : raw.toLowerCase();

    if (!reqRoles.includes(normalized)) {
      throw new ForbiddenException('Insufficient role');
    }
    return true;
  }
}
