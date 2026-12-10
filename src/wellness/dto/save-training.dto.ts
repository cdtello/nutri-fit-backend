import { IsArray, IsIn, IsOptional, IsString } from 'class-validator';
import {
  CARDIO_MACHINES,
  type CardioMachine,
} from '../../users/entities/user.entity';

export class SaveTrainingDto {
  @IsOptional()
  @IsArray()
  @IsArray({ each: true })
  exerciseIds?: string[][];

  @IsOptional()
  @IsString()
  @IsIn(CARDIO_MACHINES)
  cardioMachine?: CardioMachine;
}
