import type { GoalType, Macros, MealItem, MealSlot } from '../types/kayo';

export function calculateRecommendedMacros(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  workoutDaysPerWeek: number;
  goal: GoalType;
}): Macros {
  const { weightKg, heightCm, age, workoutDaysPerWeek, goal } = params;
  // Mifflin-St Jeor baseline (neutral athletic adjustment)
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  const activityMultiplier =
    workoutDaysPerWeek >= 6
      ? 1.65
      : workoutDaysPerWeek >= 4
        ? 1.52
        : workoutDaysPerWeek >= 2
          ? 1.38
          : 1.25;

  const tdee = bmr * activityMultiplier;

  let calorieDelta = 0;
  let proteinPerKg = 2.0;
  let fatShare = 0.25;
  let fiberTarget = 34;

  switch (goal) {
    case 'Fat Loss (Cut)':
      calorieDelta = -450;
      proteinPerKg = 2.2;
      fatShare = 0.24;
      fiberTarget = 38;
      break;
    case 'Lean Muscle Gain':
      calorieDelta = 250;
      proteinPerKg = 2.1;
      fatShare = 0.25;
      fiberTarget = 35;
      break;
    case 'Bulk & Strength':
      calorieDelta = 550;
      proteinPerKg = 2.0;
      fatShare = 0.26;
      fiberTarget = 36;
      break;
    case 'Athletic Maintenance':
      calorieDelta = 0;
      proteinPerKg = 1.9;
      fatShare = 0.27;
      fiberTarget = 34;
      break;
  }

  const calories = Math.max(1450, Math.round((tdee + calorieDelta) / 10) * 10);
  const protein = Math.round(weightKg * proteinPerKg);
  const fats = Math.round((calories * fatShare) / 9);
  const remainingCals = Math.max(200, calories - protein * 4 - fats * 9);
  const carbs = Math.round(remainingCals / 4);

  return {
    calories,
    protein,
    carbs,
    fats,
    fiber: fiberTarget,
  };
}

export function sumMealMacros(
  mealIds: Record<MealSlot, string>,
  allMeals: MealItem[]
): Macros {
  const byId = new Map(allMeals.map((m) => [m.id, m]));
  const slots: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner'];
  return slots.reduce<Macros>(
    (acc, slot) => {
      const meal = byId.get(mealIds[slot]);
      if (!meal) return acc;
      return {
        calories: acc.calories + meal.macros.calories,
        protein: acc.protein + meal.macros.protein,
        carbs: acc.carbs + meal.macros.carbs,
        fats: acc.fats + meal.macros.fats,
        fiber: acc.fiber + meal.macros.fiber,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
  );
}

export function macroPercentage(actual: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((actual / target) * 100));
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
