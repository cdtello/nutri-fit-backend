import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export type MealFoodEntry = { foodId: string; amount: number };

@Entity('nutrition_meals')
@Index(['userId', 'position'])
export class NutritionMeal {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ length: 80 })
  name!: string;

  @Column({ type: 'integer' })
  position!: number;

  @Column({ type: 'simple-json', default: '[]' })
  foods!: MealFoodEntry[];
}
