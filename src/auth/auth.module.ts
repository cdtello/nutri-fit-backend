import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SessionAuthGuard } from './session-auth.guard';
import { AdminGuard } from './admin.guard';
import { UsersModule } from '../users/users.module';
import { UsersController } from '../users/controllers/users.controller';

@Module({
  imports: [UsersModule],
  controllers: [AuthController, UsersController],
  providers: [AuthService, SessionAuthGuard, AdminGuard],
  exports: [AuthService, SessionAuthGuard, AdminGuard],
})
export class AuthModule {}
