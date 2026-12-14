import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../../auth/auth.module';
import { UsersModule } from '../../users/users.module';
import { WorkoutSession } from '../entities/workout-session.entity';
import { AchievementController } from './achievement.controller';
import { AchievementService } from './achievement.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkoutSession]),
    UsersModule,
    AuthModule,
  ],
  controllers: [AchievementController],
  providers: [AchievementService],
})
export class AchievementModule {}
