import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { INTERNAL_SECRET_HEADER } from '@workspace/constants';
import type { FastifyRequest } from 'fastify';
import { timingSafeEqual } from 'node:crypto';

@Injectable()
export class InternalSecretGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext) {
    const secret = this.config.get<string>('INTERNAL_API_SECRET');
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const header = request.headers[INTERNAL_SECRET_HEADER];

    if (!secret || typeof header !== 'string') {
      throw new UnauthorizedException();
    }
    const expected = Buffer.from(secret);
    const received = Buffer.from(header);
    if (
      expected.length !== received.length ||
      !timingSafeEqual(expected, received)
    ) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
