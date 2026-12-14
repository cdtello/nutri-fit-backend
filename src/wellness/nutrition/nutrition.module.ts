import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../../auth/auth.module';
import { UsersModule } from '../../users/users.module';
import { NutritionMeal } from '../entities/nutrition-meal.entity';
import { NutritionController } from './nutrition.controller';
import { NutritionService } from './nutrition.service';

@Module({
  imports: [TypeOrmModule.forFeature([NutritionMeal]), UsersModule, AuthModule],
  controllers: [NutritionController],
  providers: [NutritionService],
})
export class NutritionModule {}
