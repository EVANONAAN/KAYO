import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  MapPin,
  PauseCircle,
  PlayCircle,
  Sliders,
  Sparkles,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import {
  MacroChips,
  MacroProgressPanel,
  OrderStatusBadge,
} from '../components/MacroDisplay';
import { useKayoStore } from '../context/KayoStoreContext';
import type { DietPreference, GoalType, MealSlot } from '../types/kayo';
import {
  calculateRecommendedMacros,
  formatCurrency,
  sumMealMacros,
} from '../utils/macros';

type CustomerTab = 'today' | 'defaults' | 'custom' | 'profile';

export const CustomerPanel: React.FC = () => {
  const {
    state,
    selectDefaultPlanForCustomer,
    setCustomMealForCustomer,
    updateCustomerProfile,
    toggleCustomerSubscription,
  } = useKayoStore();

  const [selectedCustomerId, setSelectedCustomerId] = useState(
    state.customers[0]?.id ?? 'cust-1'
  );
  const [tab, setTab] = useState<CustomerTab>('today');
  const [dietFilter, setDietFilter] = useState<DietPreference | 'All'>('All');

  const customer =
    state.customers.find((c) => c.id === selectedCustomerId) ??
    state.customers[0];

  const gym = state.gyms.find((g) => g.id === customer?.gymId);
  const kitchen = state.kitchens.find((k) => k.id === customer?.kitchenId);
  const activeDefaultPlan = state.defaultPlans.find(
    (p) => p.id === customer?.selectedDefaultPlanId
  );

  // Local editable profile state synced when switching customer
  const [profileForm, setProfileForm] = useState({
    goal: customer?.goal ?? ('Lean Muscle Gain' as GoalType),
    dietType: customer?.dietType ?? ('High-Protein Non-Veg' as DietPreference),
    weightKg: customer?.weightKg ?? 75,
    heightCm: customer?.heightCm ?? 175,
    age: customer?.age ?? 26,
    workoutDaysPerWeek: customer?.workoutDaysPerWeek ?? 5,
    deliveryMode: customer?.deliveryMode ?? ('Gym Locker Pickup' as const),
    deliveryAddress: customer?.deliveryAddress ?? '',
    allergies: customer?.allergies ?? 'None',
  });

  const handleSelectCustomer = (id: string) => {
    setSelectedCustomerId(id);
    const next = state.customers.find((c) => c.id === id);
    if (next) {
      setProfileForm({
        goal: next.goal,
        dietType: next.dietType,
        weightKg: next.weightKg,
        heightCm: next.heightCm,
        age: next.age,
        workoutDaysPerWeek: next.workoutDaysPerWeek,
        deliveryMode: next.deliveryMode,
        deliveryAddress: next.deliveryAddress,
        allergies: next.allergies,
      });
    }
  };

  const currentMealIds: Record<MealSlot, string> = useMemo(() => {
    if (!customer) return { Breakfast: '', Lunch: '', Dinner: '' };
    if (customer.planMode === 'default' && activeDefaultPlan) {
      return activeDefaultPlan.meals;
    }
    return customer.customMeals;
  }, [customer, activeDefaultPlan]);

  const plannedMacros = useMemo(
    () => sumMealMacros(currentMealIds, state.meals),
    [currentMealIds, state.meals]
  );

  const customerOrders = useMemo(
    () => state.orders.filter((o) => o.customerId === customer?.id),
    [state.orders, customer?.id]
  );

  if (!customer) {
    return <div className="empty-state">No customers available.</div>;
  }

  const handleSaveProfileAndRecalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const newTargets = calculateRecommendedMacros({
      weightKg: profileForm.weightKg,
      heightCm: profileForm.heightCm,
      age: profileForm.age,
      workoutDaysPerWeek: profileForm.workoutDaysPerWeek,
      goal: profileForm.goal,
    });
    updateCustomerProfile(customer.id, {
      ...profileForm,
      targetMacros: newTargets,
    });
  };

  return (
    <div>
      <div className="panel-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1>Hey {customer.name.split(' ')[0]}, Your Daily Fuel</h1>
            <span
              className={`badge ${
                customer.subscriptionStatus === 'Active'
                  ? 'badge-green'
                  : 'badge-rose'
              }`}
            >
              {customer.subscriptionStatus}
            </span>
          </div>
          <p className="panel-subtitle">
            Goal: <strong>{customer.goal}</strong> • Gym:{' '}
            <strong>{gym?.name ?? '—'}</strong> • Prepared by{' '}
            <strong>{kitchen?.name ?? '—'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="context-selector">
            <User size={16} color="var(--kayo-green)" />
            <label>Customer:</label>
            <select
              value={customer.id}
              onChange={(e) => handleSelectCustomer(e.target.value)}
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.goal})
                </option>
              ))}
            </select>
          </div>
          <button
            className={`btn btn-sm ${
              customer.subscriptionStatus === 'Active'
                ? 'btn-outline'
                : 'btn-success'
            }`}
            onClick={() => toggleCustomerSubscription(customer.id)}
          >
            {customer.subscriptionStatus === 'Active' ? (
              <>
                <PauseCircle size={15} /> Pause Plan
              </>
            ) : (
              <>
                <PlayCircle size={15} /> Resume Plan
              </>
            )}
          </button>
        </div>
      </div>

      <div className="subtabs">
        <button
          className={`subtab ${tab === 'today' ? 'active' : ''}`}
          onClick={() => setTab('today')}
        >
          <Flame size={15} /> Today’s 3 Meals & Macros
        </button>
        <button
          className={`subtab ${tab === 'defaults' ? 'active' : ''}`}
          onClick={() => setTab('defaults')}
        >
          <Sparkles size={15} /> Default Meal Plans
        </button>
        <button
          className={`subtab ${tab === 'custom' ? 'active' : ''}`}
          onClick={() => setTab('custom')}
        >
          <UtensilsCrossed size={15} /> Build My 3 Meals
        </button>
        <button
          className={`subtab ${tab === 'profile' ? 'active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <Sliders size={15} /> Body Specs & Delivery
        </button>
      </div>

      {tab === 'today' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Daily Macro Target vs Planned Food</div>
              <span
                className={`badge ${
                  customer.planMode === 'default' ? 'badge-blue' : 'badge-lime'
                }`}
              >
                {customer.planMode === 'default'
                  ? `Default: ${activeDefaultPlan?.name}`
                  : 'Custom 3-Meal Plan'}
              </span>
            </div>

            <MacroProgressPanel
              actual={plannedMacros}
              target={customer.targetMacros}
            />

            <div className="divider" />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 13.5,
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div>
                <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                <strong>{customer.deliveryMode}:</strong> {customer.deliveryAddress}
              </div>
              <div style={{ fontWeight: 700 }}>
                {formatCurrency(customer.weeklyPrice)}/week
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {(['Breakfast', 'Lunch', 'Dinner'] as MealSlot[]).map((slot) => {
              const meal = state.meals.find((m) => m.id === currentMealIds[slot]);
              const order = customerOrders.find((o) => o.slot === slot);
              const canSwap = !order || order.status === 'Queued';

              return (
                <div key={slot} className="card" style={{ padding: 16 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="badge badge-slate">{slot}</span>
                      {order && <OrderStatusBadge status={order.status} />}
                    </div>
                    {canSwap ? (
                      <select
                        aria-label={`Change ${slot} meal`}
                        value={currentMealIds[slot]}
                        onChange={(e) =>
                          setCustomMealForCustomer(customer.id, slot, e.target.value)
                        }
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid var(--border-strong)',
                          background: '#ffffff',
                          fontSize: 12.5,
                          fontWeight: 600,
                          maxWidth: 230,
                          cursor: 'pointer',
                        }}
                      >
                        {state.meals
                          .filter((m) => m.slot === slot && m.active)
                          .map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.macros.protein}g P)
                            </option>
                          ))}
                      </select>
                    ) : (
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        Locked (already {order?.status})
                      </span>
                    )}
                  </div>

                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>
                    {meal?.name ?? 'Select a meal'}
                  </div>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: 'var(--text-secondary)',
                      marginBottom: 10,
                    }}
                  >
                    {meal?.description}
                  </p>
                  {meal && <MacroChips macros={meal.macros} />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'defaults' && (
        <div className="grid-2">
          {state.defaultPlans
            .filter((p) => p.active)
            .map((plan) => {
              const totals = sumMealMacros(plan.meals, state.meals);
              const isSelected =
                customer.planMode === 'default' &&
                customer.selectedDefaultPlanId === plan.id;
              const b = state.meals.find((m) => m.id === plan.meals.Breakfast);
              const l = state.meals.find((m) => m.id === plan.meals.Lunch);
              const d = state.meals.find((m) => m.id === plan.meals.Dinner);

              return (
                <div
                  key={plan.id}
                  className={`selectable-card ${isSelected ? 'selected' : ''}`}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div>
                      <span className="badge badge-lime" style={{ marginBottom: 6 }}>
                        {plan.badge}
                      </span>
                      <h3 style={{ fontSize: 18 }}>{plan.name}</h3>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {plan.goal} • {plan.dietType}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: 18 }}>
                        {formatCurrency(plan.pricePerWeek)}
                        <span style={{ fontSize: 12, fontWeight: 500 }}>/wk</span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {plan.description}
                  </p>
                  <MacroChips macros={totals} />
                  <details
                    style={{
                      background: 'var(--bg-subtle)',
                      borderRadius: 10,
                      padding: '8px 12px',
                      fontSize: 12.5,
                    }}
                  >
                    <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
                      View included 3-meal menu
                    </summary>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        marginTop: 8,
                      }}
                    >
                      <div>
                        <strong>Breakfast:</strong> {b?.name}
                      </div>
                      <div>
                        <strong>Lunch:</strong> {l?.name}
                      </div>
                      <div>
                        <strong>Dinner:</strong> {d?.name}
                      </div>
                    </div>
                  </details>
                  <button
                    className={`btn ${isSelected ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => selectDefaultPlanForCustomer(customer.id, plan.id)}
                  >
                    {isSelected ? (
                      <>
                        <Check size={15} /> Active Plan
                      </>
                    ) : (
                      'Switch to This Default Plan'
                    )}
                  </button>
                </div>
              );
            })}
        </div>
      )}

      {tab === 'custom' && (
        <div>
          <div className="card" style={{ marginBottom: 18 }}>
            <div className="card-header">
              <div>
                <div className="card-title">
                  Custom 3-Meal Builder — Live Daily Totals
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  Pick any Breakfast, Lunch, and Dinner dish. Queued orders in{' '}
                  {kitchen?.name} update automatically.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(
                  [
                    'All',
                    'High-Protein Non-Veg',
                    'Eggetarian',
                    'Pure Veg (Paneer/Soya/Whey)',
                  ] as const
                ).map((d) => (
                  <button
                    key={d}
                    className={`btn btn-sm ${
                      dietFilter === d ? 'btn-primary' : 'btn-outline'
                    }`}
                    onClick={() => setDietFilter(d)}
                  >
                    {d === 'Pure Veg (Paneer/Soya/Whey)' ? 'Pure Veg' : d}
                  </button>
                ))}
              </div>
            </div>
            <MacroProgressPanel
              actual={plannedMacros}
              target={customer.targetMacros}
            />
          </div>

          <div className="grid-3">
            {(['Breakfast', 'Lunch', 'Dinner'] as MealSlot[]).map((slot) => {
              const slotMeals = state.meals.filter(
                (m) =>
                  m.slot === slot &&
                  m.active &&
                  (dietFilter === 'All' || m.dietType === dietFilter)
              );
              const selectedMeal =
                slotMeals.find((m) => m.id === currentMealIds[slot]) ??
                state.meals.find((m) => m.id === currentMealIds[slot]);

              return (
                <div key={slot} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: 18 }}>{slot}</h2>
                    <span className="badge badge-slate">
                      {slotMeals.length} options
                    </span>
                  </div>

                  <div className="field">
                    <label htmlFor={`select-${slot}`}>Select {slot} from menu</label>
                    <select
                      id={`select-${slot}`}
                      value={selectedMeal?.id ?? ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          setCustomMealForCustomer(customer.id, slot, e.target.value);
                        }
                      }}
                    >
                      {slotMeals.length === 0 ? (
                        <option value="">No dishes match filter</option>
                      ) : (
                        slotMeals.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.macros.calories} kcal • {m.macros.protein}g P • {m.macros.fiber}g Fib)
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {selectedMeal && (
                    <div
                      style={{
                        background: 'var(--bg-subtle)',
                        borderRadius: 10,
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        marginTop: 'auto',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: 14 }}>{selectedMeal.name}</strong>
                        <span className="badge badge-green">Selected</span>
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {selectedMeal.description}
                      </p>
                      <MacroChips macros={selectedMeal.macros} compact />
                      <div className="tag-list">
                        {selectedMeal.tags.map((t) => (
                          <span key={t} className="tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                Fitness Metrics & Macro Recalculator
              </div>
            </div>
            <form
              onSubmit={handleSaveProfileAndRecalculate}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div className="form-grid">
                <div className="field">
                  <label>Goal</label>
                  <select
                    value={profileForm.goal}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        goal: e.target.value as GoalType,
                      })
                    }
                  >
                    <option value="Fat Loss (Cut)">Fat Loss (Cut)</option>
                    <option value="Lean Muscle Gain">Lean Muscle Gain</option>
                    <option value="Bulk & Strength">Bulk & Strength</option>
                    <option value="Athletic Maintenance">
                      Athletic Maintenance
                    </option>
                  </select>
                </div>
                <div className="field">
                  <label>Diet Preference</label>
                  <select
                    value={profileForm.dietType}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        dietType: e.target.value as DietPreference,
                      })
                    }
                  >
                    <option value="High-Protein Non-Veg">
                      High-Protein Non-Veg
                    </option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Pure Veg (Paneer/Soya/Whey)">
                      Pure Veg (Paneer/Soya/Whey)
                    </option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Weight (kg)</label>
                  <input
                    type="number"
                    value={profileForm.weightKg}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        weightKg: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label>Height (cm)</label>
                  <input
                    type="number"
                    value={profileForm.heightCm}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        heightCm: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label>Age</label>
                  <input
                    type="number"
                    value={profileForm.age}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        age: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label>Workouts / Week</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={profileForm.workoutDaysPerWeek}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        workoutDaysPerWeek: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Delivery Mode</label>
                  <select
                    value={profileForm.deliveryMode}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        deliveryMode: e.target.value as
                          | 'Gym Locker Pickup'
                          | 'Home / Office',
                      })
                    }
                  >
                    <option value="Gym Locker Pickup">Gym Locker Pickup</option>
                    <option value="Home / Office">Home / Office</option>
                  </select>
                </div>
                <div className="field">
                  <label>Allergies / Kitchen Note</label>
                  <input
                    value={profileForm.allergies}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        allergies: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label>Delivery Address / Locker Note</label>
                <input
                  value={profileForm.deliveryAddress}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      deliveryAddress: e.target.value,
                    })
                  }
                />
              </div>
              <button type="submit" className="btn btn-accent">
                Save & Recalculate Macro Targets
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Calculated Daily Requirements</div>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
              Based on your body stats ({customer.weightKg}kg, {customer.heightCm}
              cm, {customer.workoutDaysPerWeek} workouts/wk) and{' '}
              <strong>{customer.goal}</strong> goal:
            </p>
            <MacroChips macros={customer.targetMacros} />
            <div className="divider" />
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              <div>
                <strong>Protein:</strong> ~2.0–2.2g per kg bodyweight for muscle
                retention and hypertrophy.
              </div>
              <div>
                <strong>Fiber:</strong> 34–38g daily from oats, quinoa, millets,
                edamame, and greens for digestion.
              </div>
              <div>
                <strong>Partner Gym:</strong> {gym?.name} ({gym?.area})
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
