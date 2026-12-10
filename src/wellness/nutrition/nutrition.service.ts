import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../../users/services/users.service';
import type { MealPlanDto } from '../dto/meal-plan.dto';
import type { NutritionQueryDto } from '../dto/nutrition-query.dto';
import type { SaveMealDto } from '../dto/save-meal.dto';
import {
  NutritionMeal,
  type MealFoodEntry,
} from '../entities/nutrition-meal.entity';
import { FOOD_CATALOG, type FoodCatalogItem } from '../food-catalog';
import { calculateNutritionPlan } from './nutrition-calculator';
import { MEAL_PLAN_TEMPLATES } from './nutrition.config';
import type { MealPlanEntry, NutritionTargets } from './nutrition.types';

type MacroTotals = NutritionTargets;

@Injectable()
export class NutritionService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(NutritionMeal)
    private readonly mealRepository: Repository<NutritionMeal>,
  ) {}

  getFoodCatalog() {
    return FOOD_CATALOG.map((food) => ({
      ...food,
      defaultAmount: food.entryMode === 'units' ? 1 : 100,
      amountStep: food.entryMode === 'units' ? 0.5 : 1,
    }));
  }

  async getPlan(userId: number, query: NutritionQueryDto) {
    const user = await this.requireCompleteProfile(userId);
    return calculateNutritionPlan(user, query);
  }

  async listMeals(userId: number) {
    const meals = await this.ensureMeals(userId);
    return this.presentMealPlan(meals);
  }

  async addMeal(userId: number, dto: SaveMealDto) {
    const count = await this.mealRepository.count({ where: { userId } });
    const meal = await this.mealRepository.save(
      this.mealRepository.create({
        userId,
        name: dto.name?.trim() || `Comida ${count + 1}`,
        position: count,
        foods: this.validateFoods(dto.foods ?? []),
      }),
    );
    return this.presentMeal(meal);
  }

  async updateMeal(userId: number, id: number, dto: SaveMealDto) {
    const meal = await this.mealRepository.findOne({ where: { id, userId } });
    if (!meal) throw new NotFoundException('Comida no encontrada');
    if (dto.name !== undefined) meal.name = dto.name.trim();
    if (dto.foods !== undefined) meal.foods = this.validateFoods(dto.foods);
    return this.presentMeal(await this.mealRepository.save(meal));
  }

  async deleteMeal(userId: number, id: number) {
    const result = await this.mealRepository.delete({ id, userId });
    if (!result.affected) throw new NotFoundException('Comida no encontrada');
    return { success: true };
  }

  async generateMealPlan(userId: number, dto: MealPlanDto) {
    const plan = await this.getPlan(userId, {
      sex: dto.sex,
      deficit: dto.deficit,
    });
    const template = MEAL_PLAN_TEMPLATES[dto.format];
    const optimized = this.optimizeMeals(template, plan.targetMacros);
    return this.replaceMeals(userId, optimized);
  }

  async rebalanceMealPlan(userId: number, dto: MealPlanDto) {
    const plan = await this.getPlan(userId, {
      sex: dto.sex,
      deficit: dto.deficit,
    });
    const existing = await this.ensureMeals(userId);
    const source = existing.map(({ name, foods }) => ({ name, foods }));
    const hasFoods = source.some((meal) => meal.foods.length > 0);
    const balanced = hasFoods
      ? this.addBalancingFoods(source, plan.targetMacros)
      : MEAL_PLAN_TEMPLATES[dto.format];
    return this.replaceMeals(
      userId,
      this.optimizeMeals(balanced, plan.targetMacros),
    );
  }

  private async ensureMeals(userId: number) {
    let meals = await this.mealRepository.find({
      where: { userId },
      order: { position: 'ASC' },
    });
    if (meals.length === 0) {
      meals = await this.mealRepository.save(
        ['Desayuno', 'Almuerzo', 'Cena'].map((name, position) =>
          this.mealRepository.create({ userId, name, position, foods: [] }),
        ),
      );
    }
    return meals;
  }

  private async replaceMeals(userId: number, entries: MealPlanEntry[]) {
    const existing = await this.ensureMeals(userId);
    const saved: NutritionMeal[] = [];
    for (let position = 0; position < entries.length; position += 1) {
      const entry = entries[position];
      const meal = existing[position] ?? this.mealRepository.create({ userId });
      meal.name = entry.name;
      meal.position = position;
      meal.foods = this.validateFoods(entry.foods);
      saved.push(await this.mealRepository.save(meal));
    }
    const obsoleteIds = existing.slice(entries.length).map((meal) => meal.id);
    if (obsoleteIds.length) await this.mealRepository.delete(obsoleteIds);
    return this.presentMealPlan(saved);
  }

  private presentMealPlan(meals: NutritionMeal[]) {
    const presentedMeals = meals.map((meal) => this.presentMeal(meal));
    const totals = presentedMeals.reduce(
      (sum, meal) => this.addTotals(sum, meal.totals),
      this.emptyTotals(),
    );
    return { meals: presentedMeals, totals: this.roundTotals(totals) };
  }

  private validateFoods(foods: MealFoodEntry[]) {
    for (const entry of foods) {
      if (!FOOD_CATALOG.some((food) => food.id === entry.foodId))
        throw new BadRequestException(`Alimento no válido: ${entry.foodId}`);
    }
    return foods.map((entry) => ({ ...entry }));
  }

  private presentMeal(meal: NutritionMeal) {
    const foods = meal.foods.map((entry) => {
      const food = FOOD_CATALOG.find((item) => item.id === entry.foodId)!;
      const calculated = this.calculateFood(food, entry.amount);
      return {
        ...entry,
        food,
        grams: calculated.grams,
        nutrients: this.roundTotals(calculated.nutrients),
      };
    });
    const totals = foods.reduce(
      (sum, entry) => this.addTotals(sum, entry.nutrients),
      this.emptyTotals(),
    );
    return {
      id: meal.id,
      name: meal.name,
      position: meal.position,
      foods,
      totals: this.roundTotals(totals),
    };
  }

  private addBalancingFoods(
    source: MealPlanEntry[],
    targets: NutritionTargets,
  ) {
    const meals = this.cloneMeals(source);
    if (!meals.length) return meals;
    const totals = this.calculatePlanTotals(meals);
    const addIfMissing = (
      mealIndex: number,
      foodId: string,
      amount: number,
    ) => {
      if (
        !meals.some((meal) => meal.foods.some((food) => food.foodId === foodId))
      )
        meals[Math.min(mealIndex, meals.length - 1)].foods.push({
          foodId,
          amount,
        });
    };
    if (totals.protein < targets.protein * 0.85)
      addIfMissing(meals.length - 1, 'protein-powder-unsweetened', 1);
    if (totals.carbs < targets.carbs * 0.85)
      addIfMissing(1, 'rice-white-cooked', 100);
    if (totals.fat < targets.fat * 0.8) addIfMissing(1, 'avocado', 50);
    return meals;
  }

  private optimizeMeals(source: MealPlanEntry[], targets: NutritionTargets) {
    const meals = this.cloneMeals(source);
    const current = this.calculatePlanTotals(meals);
    if (current.calories > 0) {
      const scale = Math.min(
        2.5,
        Math.max(0.35, targets.calories / current.calories),
      );
      for (const meal of meals) {
        for (const entry of meal.foods) {
          const food = this.findFood(entry.foodId);
          entry.amount = this.clampAmount(entry.amount * scale, food);
        }
      }
    }
    for (let iteration = 0; iteration < 350; iteration += 1) {
      let bestScore = this.planScore(meals, targets);
      let bestChange:
        { mealIndex: number; foodIndex: number; amount: number } | undefined;
      meals.forEach((meal, mealIndex) =>
        meal.foods.forEach((entry, foodIndex) => {
          const food = this.findFood(entry.foodId);
          const step = food.entryMode === 'units' ? 0.25 : 5;
          for (const direction of [-1, 1]) {
            const candidate = this.clampAmount(
              entry.amount + step * direction,
              food,
            );
            if (candidate === entry.amount) continue;
            const previous = entry.amount;
            entry.amount = candidate;
            const score = this.planScore(meals, targets);
            entry.amount = previous;
            if (score < bestScore - 0.000001) {
              bestScore = score;
              bestChange = { mealIndex, foodIndex, amount: candidate };
            }
          }
        }),
      );
      if (!bestChange) break;
      meals[bestChange.mealIndex].foods[bestChange.foodIndex].amount =
        bestChange.amount;
    }
    return meals;
  }

  private planScore(meals: MealPlanEntry[], targets: NutritionTargets) {
    const totals = this.calculatePlanTotals(meals);
    const error = (actual: number, target: number) =>
      target ? ((actual - target) / target) ** 2 : 0;
    return (
      error(totals.calories, targets.calories) * 0.7 +
      error(totals.protein, targets.protein) * 1.2 +
      error(totals.carbs, targets.carbs) +
      error(totals.fat, targets.fat)
    );
  }

  private calculatePlanTotals(meals: MealPlanEntry[]) {
    return meals.reduce(
      (planTotal, meal) =>
        meal.foods.reduce((mealTotal, entry) => {
          const food = this.findFood(entry.foodId);
          return this.addTotals(
            mealTotal,
            this.calculateFood(food, entry.amount).nutrients,
          );
        }, planTotal),
      this.emptyTotals(),
    );
  }

  private calculateFood(food: FoodCatalogItem, amount: number) {
    const grams =
      food.entryMode === 'units'
        ? amount * (food.unitWeightGrams ?? 0)
        : amount;
    const ratio = grams / 100;
    return {
      grams: Math.round(grams * 10) / 10,
      nutrients: {
        calories: food.calories * ratio,
        protein: food.protein * ratio,
        carbs: food.carbs * ratio,
        fat: food.fat * ratio,
      },
    };
  }

  private clampAmount(amount: number, food: FoodCatalogItem) {
    return food.entryMode === 'units'
      ? Math.round(Math.min(10, Math.max(0.25, amount)) * 4) / 4
      : Math.round(Math.min(600, Math.max(5, amount)));
  }

  private findFood(foodId: string) {
    const food = FOOD_CATALOG.find((item) => item.id === foodId);
    if (!food) throw new BadRequestException(`Alimento no válido: ${foodId}`);
    return food;
  }

  private cloneMeals(meals: MealPlanEntry[]): MealPlanEntry[] {
    return meals.map((meal) => ({
      name: meal.name,
      foods: meal.foods.map((food) => ({ ...food })),
    }));
  }

  private emptyTotals(): MacroTotals {
    return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  }

  private addTotals(a: MacroTotals, b: MacroTotals): MacroTotals {
    return {
      calories: a.calories + b.calories,
      protein: a.protein + b.protein,
      carbs: a.carbs + b.carbs,
      fat: a.fat + b.fat,
    };
  }

  private roundTotals(totals: MacroTotals): MacroTotals {
    return {
      calories: Math.round(totals.calories),
      protein: Number(totals.protein.toFixed(1)),
      carbs: Number(totals.carbs.toFixed(1)),
      fat: Number(totals.fat.toFixed(1)),
    };
  }

  private async requireCompleteProfile(userId: number) {
    const user = await this.usersService.findActiveById(userId);
    if (!user) throw new BadRequestException('Usuario no encontrado');
    if (
      !user.fitnessGoal ||
      !user.activityLevel ||
      !user.age ||
      !user.heightCm ||
      !user.weightKg
    ) {
      throw new BadRequestException(
        'Completa objetivo, actividad, edad, estatura y peso en tu perfil',
      );
    }
    return user;
  }
}
