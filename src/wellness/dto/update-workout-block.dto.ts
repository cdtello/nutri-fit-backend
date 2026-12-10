import { IsIn } from 'class-validator';
import type { WorkoutBlockStatus } from '../entities/workout-session.entity';

export class UpdateWorkoutBlockDto {
  @IsIn(['pending', 'done', 'canceled'])
  status!: WorkoutBlockStatus;
}
