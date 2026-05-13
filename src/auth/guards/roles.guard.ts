import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );

    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();

    // 🔥 role check
    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Access denied (role)');
    }

    // 🔥 verification check
    if (!user.isVerified) {
      throw new ForbiddenException('User not verified');
    }

    return true;
  }
}