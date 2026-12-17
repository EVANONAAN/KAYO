export type Role = 'admin' | 'kitchen' | 'gym' | 'customer';

export type GoalType =
  | 'Fat Loss (Cut)'
  | 'Lean Muscle Gain'
  | 'Bulk & Strength'
  | 'Athletic Maintenance';

export type DietPreference =
  | 'High-Protein Non-Veg'
  | 'Eggetarian'
  | 'Pure Veg (Paneer/Soya/Whey)';

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner';

export type OrderStatus =
  | 'Queued'
  | 'Prepping'
  | 'Packed'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Paused';

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
}

export interface MealItem {
  id: string;
  name: string;
  slot: MealSlot;
  dietType: DietPreference;
  description: string;
  ingredients: string[];
  macros: Macros;
  prepMinutes: number;
  tags: string[];
  active: boolean;
}

export interface DefaultPlan {
  id: string;
  name: string;
  goal: GoalType;
  dietType: DietPreference;
  badge: string;
  description: string;
  pricePerWeek: number;
  meals: Record<MealSlot, string>;
  active: boolean;
}

export interface CloudKitchen {
  id: string;
  name: string;
  area: string;
  city: string;
  capacityPerSlot: number;
  rating: number;
  status: 'Operational' | 'High Load' | 'Maintenance';
  chefLead: string;
  phone: string;
}

export interface PartnerGym {
  id: string;
  name: string;
  area: string;
  kitchenId: string;
  status: 'Active' | 'Pending Approval' | 'Paused';
  referralCode: string;
  commissionPerSub: number;
  memberCount: number;
  contactPerson: string;
  deliveryPoint: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  gymId: string;
  kitchenId: string;
  goal: GoalType;
  dietType: DietPreference;
  weightKg: number;
  heightCm: number;
  age: number;
  workoutDaysPerWeek: number;
  targetMacros: Macros;
  planMode: 'default' | 'custom';
  selectedDefaultPlanId: string;
  customMeals: Record<MealSlot, string>;
  deliveryMode: 'Gym Locker Pickup' | 'Home / Office';
  deliveryAddress: string;
  subscriptionStatus: 'Active' | 'Paused';
  weeklyPrice: number;
  joinedDate: string;
  allergies: string;
}

export interface DailyMealOrder {
  id: string;
  date: string;
  customerId: string;
  kitchenId: string;
  gymId: string;
  slot: MealSlot;
  mealItemId: string;
  status: OrderStatus;
  deliveryMode: 'Gym Locker Pickup' | 'Home / Office';
  customNote?: string;
  updatedAt: string;
}

export interface KayoState {
  meals: MealItem[];
  defaultPlans: DefaultPlan[];
  kitchens: CloudKitchen[];
  gyms: PartnerGym[];
  customers: Customer[];
  orders: DailyMealOrder[];
}
