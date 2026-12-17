import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_KAYO_STATE, TODAY_LABEL } from '../data/seedData';
import type {
  CloudKitchen,
  Customer,
  DailyMealOrder,
  DefaultPlan,
  KayoState,
  MealItem,
  MealSlot,
  OrderStatus,
  PartnerGym,
} from '../types/kayo';

const STORAGE_KEY = 'kayo_platform_state_v1';

interface NewCustomerInput {
  name: string;
  phone: string;
  gymId: string;
  goal: Customer['goal'];
  dietType: Customer['dietType'];
  weightKg: number;
  heightCm: number;
  age: number;
  workoutDaysPerWeek: number;
  targetMacros: Customer['targetMacros'];
  planMode: 'default' | 'custom';
  selectedDefaultPlanId: string;
  customMeals: Record<MealSlot, string>;
  deliveryMode: Customer['deliveryMode'];
  deliveryAddress: string;
  weeklyPrice: number;
  allergies: string;
}

interface KayoContextValue {
  state: KayoState;
  // Admin actions
  approveGym: (gymId: string) => void;
  toggleGymStatus: (gymId: string) => void;
  assignGymKitchen: (gymId: string, kitchenId: string) => void;
  addGym: (gym: Omit<PartnerGym, 'id'>) => void;
  addKitchen: (kitchen: Omit<CloudKitchen, 'id'>) => void;
  setKitchenStatus: (kitchenId: string, status: CloudKitchen['status']) => void;
  addMealItem: (meal: Omit<MealItem, 'id'>) => void;
  toggleMealActive: (mealId: string) => void;
  addDefaultPlan: (plan: Omit<DefaultPlan, 'id'>) => void;
  togglePlanActive: (planId: string) => void;
  // Kitchen actions
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  bulkAdvanceSlot: (
    kitchenId: string,
    slot: MealSlot,
    fromStatus: OrderStatus,
    toStatus: OrderStatus
  ) => void;
  // Gym & Onboarding actions
  onboardCustomer: (input: NewCustomerInput) => Customer;
  // Customer actions
  updateCustomerProfile: (
    customerId: string,
    patch: Partial<
      Pick<
        Customer,
        | 'goal'
        | 'dietType'
        | 'weightKg'
        | 'heightCm'
        | 'age'
        | 'workoutDaysPerWeek'
        | 'targetMacros'
        | 'allergies'
        | 'deliveryMode'
        | 'deliveryAddress'
      >
    >
  ) => void;
  selectDefaultPlanForCustomer: (customerId: string, planId: string) => void;
  setCustomMealForCustomer: (
    customerId: string,
    slot: MealSlot,
    mealItemId: string
  ) => void;
  toggleCustomerSubscription: (customerId: string) => void;
  // Global
  resetDemoData: () => void;
}

const KayoStoreContext = createContext<KayoContextValue | null>(null);

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function loadInitialState(): KayoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_KAYO_STATE;
    const parsed = JSON.parse(raw) as KayoState;
    if (!parsed.kitchens || !parsed.meals || !parsed.customers) {
      return INITIAL_KAYO_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_KAYO_STATE;
  }
}

export const KayoStoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<KayoState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const approveGym = (gymId: string) => {
    setState((prev) => ({
      ...prev,
      gyms: prev.gyms.map((g) =>
        g.id === gymId ? { ...g, status: 'Active' } : g
      ),
    }));
  };

  const toggleGymStatus = (gymId: string) => {
    setState((prev) => ({
      ...prev,
      gyms: prev.gyms.map((g) => {
        if (g.id !== gymId) return g;
        if (g.status === 'Pending Approval') return { ...g, status: 'Active' };
        return { ...g, status: g.status === 'Active' ? 'Paused' : 'Active' };
      }),
    }));
  };

  const assignGymKitchen = (gymId: string, kitchenId: string) => {
    setState((prev) => ({
      ...prev,
      gyms: prev.gyms.map((g) =>
        g.id === gymId ? { ...g, kitchenId } : g
      ),
      customers: prev.customers.map((c) =>
        c.gymId === gymId ? { ...c, kitchenId } : c
      ),
      orders: prev.orders.map((o) =>
        o.gymId === gymId && o.status === 'Queued' ? { ...o, kitchenId } : o
      ),
    }));
  };

  const addGym = (gym: Omit<PartnerGym, 'id'>) => {
    const id = `gym-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      gyms: [...prev.gyms, { ...gym, id }],
    }));
  };

  const addKitchen = (kitchen: Omit<CloudKitchen, 'id'>) => {
    const id = `kit-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      kitchens: [...prev.kitchens, { ...kitchen, id }],
    }));
  };

  const setKitchenStatus = (
    kitchenId: string,
    status: CloudKitchen['status']
  ) => {
    setState((prev) => ({
      ...prev,
      kitchens: prev.kitchens.map((k) =>
        k.id === kitchenId ? { ...k, status } : k
      ),
    }));
  };

  const addMealItem = (meal: Omit<MealItem, 'id'>) => {
    const id = `meal-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      meals: [...prev.meals, { ...meal, id }],
    }));
  };

  const toggleMealActive = (mealId: string) => {
    setState((prev) => ({
      ...prev,
      meals: prev.meals.map((m) =>
        m.id === mealId ? { ...m, active: !m.active } : m
      ),
    }));
  };

  const addDefaultPlan = (plan: Omit<DefaultPlan, 'id'>) => {
    const id = `plan-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      defaultPlans: [...prev.defaultPlans, { ...plan, id }],
    }));
  };

  const togglePlanActive = (planId: string) => {
    setState((prev) => ({
      ...prev,
      defaultPlans: prev.defaultPlans.map((p) =>
        p.id === planId ? { ...p, active: !p.active } : p
      ),
    }));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status, updatedAt: nowTimeLabel() } : o
      ),
    }));
  };

  const bulkAdvanceSlot = (
    kitchenId: string,
    slot: MealSlot,
    fromStatus: OrderStatus,
    toStatus: OrderStatus
  ) => {
    const time = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.kitchenId === kitchenId && o.slot === slot && o.status === fromStatus
          ? { ...o, status: toStatus, updatedAt: time }
          : o
      ),
    }));
  };

  const onboardCustomer = (input: NewCustomerInput): Customer => {
    const id = `cust-${Date.now()}`;
    const gym = state.gyms.find((g) => g.id === input.gymId);
    const kitchenId = gym?.kitchenId || state.kitchens[0]?.id || 'kit-1';
    const newCustomer: Customer = {
      ...input,
      id,
      kitchenId,
      subscriptionStatus: 'Active',
      joinedDate: TODAY_LABEL,
    };

    const slots: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner'];
    const time = nowTimeLabel();
    const newOrders: DailyMealOrder[] = slots.map((slot, idx) => ({
      id: `ord-${Date.now()}-${idx}`,
      date: TODAY_LABEL,
      customerId: id,
      kitchenId,
      gymId: input.gymId,
      slot,
      mealItemId: input.customMeals[slot],
      status: 'Queued',
      deliveryMode: input.deliveryMode,
      customNote: input.allergies && input.allergies !== 'None' ? input.allergies : undefined,
      updatedAt: time,
    }));

    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
      orders: [...newOrders, ...prev.orders],
    }));

    return newCustomer;
  };

  const updateCustomerProfile: KayoContextValue['updateCustomerProfile'] = (
    customerId,
    patch
  ) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, ...patch } : c
      ),
      orders: prev.orders.map((o) => {
        if (o.customerId !== customerId) return o;
        const nextDelivery = patch.deliveryMode ?? o.deliveryMode;
        const nextNote =
          patch.allergies !== undefined
            ? patch.allergies && patch.allergies !== 'None'
              ? patch.allergies
              : undefined
            : o.customNote;
        return {
          ...o,
          deliveryMode: nextDelivery,
          customNote: nextNote,
        };
      }),
    }));
  };

  const selectDefaultPlanForCustomer = (customerId: string, planId: string) => {
    const plan = state.defaultPlans.find((p) => p.id === planId);
    if (!plan) return;
    const time = nowTimeLabel();

    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              planMode: 'default',
              selectedDefaultPlanId: planId,
              customMeals: { ...plan.meals },
              weeklyPrice: plan.pricePerWeek,
            }
          : c
      ),
      orders: prev.orders.map((o) =>
        o.customerId === customerId && o.status === 'Queued'
          ? { ...o, mealItemId: plan.meals[o.slot], updatedAt: time }
          : o
      ),
    }));
  };

  const setCustomMealForCustomer = (
    customerId: string,
    slot: MealSlot,
    mealItemId: string
  ) => {
    const time = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              planMode: 'custom',
              customMeals: { ...c.customMeals, [slot]: mealItemId },
              weeklyPrice: Math.max(c.weeklyPrice, 2599),
            }
          : c
      ),
      orders: prev.orders.map((o) =>
        o.customerId === customerId && o.slot === slot && o.status === 'Queued'
          ? { ...o, mealItemId, updatedAt: time }
          : o
      ),
    }));
  };

  const toggleCustomerSubscription = (customerId: string) => {
    const time = nowTimeLabel();
    setState((prev) => {
      const target = prev.customers.find((c) => c.id === customerId);
      if (!target) return prev;
      const nextSubStatus =
        target.subscriptionStatus === 'Active' ? 'Paused' : 'Active';

      return {
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, subscriptionStatus: nextSubStatus } : c
        ),
        orders: prev.orders.map((o) => {
          if (o.customerId !== customerId) return o;
          if (nextSubStatus === 'Paused' && o.status === 'Queued') {
            return { ...o, status: 'Paused', updatedAt: time };
          }
          if (nextSubStatus === 'Active' && o.status === 'Paused') {
            return { ...o, status: 'Queued', updatedAt: time };
          }
          return o;
        }),
      };
    });
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_KAYO_STATE);
  };

  return (
    <KayoStoreContext.Provider
      value={{
        state,
        approveGym,
        toggleGymStatus,
        assignGymKitchen,
        addGym,
        addKitchen,
        setKitchenStatus,
        addMealItem,
        toggleMealActive,
        addDefaultPlan,
        togglePlanActive,
        updateOrderStatus,
        bulkAdvanceSlot,
        onboardCustomer,
        updateCustomerProfile,
        selectDefaultPlanForCustomer,
        setCustomMealForCustomer,
        toggleCustomerSubscription,
        resetDemoData,
      }}
    >
      {children}
    </KayoStoreContext.Provider>
  );
};

export function useKayoStore() {
  const ctx = useContext(KayoStoreContext);
  if (!ctx) throw new Error('useKayoStore must be used within KayoStoreProvider');
  return ctx;
}
