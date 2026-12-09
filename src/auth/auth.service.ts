import {
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { UsersService } from '../users/services/users.service';
import type { User } from '../users/entities/user.entity';
import type { SessionPayload } from './auth.types';

const scrypt = promisify(nodeScrypt);

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = this.configService
      .get<string>('ADMIN_EMAIL', 'admin@nutrifit.local')
      .trim()
      .toLowerCase();
    const existing = await this.usersService.findByEmailWithPassword(email);
    if (!existing) {
      await this.usersService.createAccount({
        name: this.configService.get<string>('ADMIN_NAME', 'Administrador NutriFit'),
        email,
        passwordHash: await this.hashPassword(
          this.configService.get<string>('ADMIN_PASSWORD', 'Nutr1Fit-Local-2026!'),
        ),
        role: 'Admin',
      });
    }
  }

  async register(name: string, email: string, password: string): Promise<User> {
    return this.usersService.createAccount({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await this.hashPassword(password),
      role: 'User',
    });
  }

  async login(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmailWithPassword(
      email.trim().toLowerCase(),
    );
    if (!user?.passwordHash || !(await this.verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    delete user.passwordHash;
    return user;
  }

  createSession(user: User): string {
    const payload: SessionPayload = {
      sub: user.id,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${encoded}.${this.sign(encoded)}`;
  }

  verifySession(token: string): SessionPayload {
    const [encoded, signature] = token.split('.');
    if (!encoded || !signature) throw new UnauthorizedException('Sesión inválida');
    const expected = this.sign(encoded);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Sesión inválida');
    }
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as SessionPayload;
    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('La sesión expiró');
    }
    return payload;
  }

  private sign(value: string): string {
    return createHmac(
      'sha256',
      this.configService.get<string>('SESSION_SECRET', 'nutrifit-local-development-secret'),
    )
      .update(value)
      .digest('base64url');
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt, 64)) as Buffer;
    return `${salt}:${hash.toString('hex')}`;
  }

  private async verifyPassword(password: string, stored: string): Promise<boolean> {
    const [salt, hashHex] = stored.split(':');
    if (!salt || !hashHex) return false;
    const storedHash = Buffer.from(hashHex, 'hex');
    const candidate = (await scrypt(password, salt, storedHash.length)) as Buffer;
    return timingSafeEqual(storedHash, candidate);
  }
}
