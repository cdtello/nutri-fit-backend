import type { UserRole } from '../users/entities/user.entity';
import type { Request } from 'express';

export interface SessionPayload {
  sub: number;
  role: UserRole;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  authUser?: SessionPayload;
}
