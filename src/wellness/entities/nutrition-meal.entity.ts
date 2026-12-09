import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type MealFoodEntry = { foodId: string; amount: number };

@Entity('nutrition_meals')
@Index(['userId', 'position'])
export class NutritionMeal {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column({ length: 80 })
  name!: string;

  @Column({ type: 'integer' })
  position!: number;

  @Column({ type: 'simple-json', default: '[]' })
  foods!: MealFoodEntry[];
}
