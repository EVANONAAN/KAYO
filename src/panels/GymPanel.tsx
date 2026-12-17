import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Dumbbell,
  PackageCheck,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { MacroChips, OrderStatusBadge } from '../components/MacroDisplay';
import { useKayoStore } from '../context/KayoStoreContext';
import type { DietPreference, GoalType, MealSlot } from '../types/kayo';
import {
  calculateRecommendedMacros,
  formatCurrency,
  sumMealMacros,
} from '../utils/macros';

type GymTab = 'onboard' | 'members' | 'locker';

export const GymPanel: React.FC = () => {
  const { state, onboardCustomer } = useKayoStore();
  const [selectedGymId, setSelectedGymId] = useState(state.gyms[0]?.id ?? 'gym-1');
  const [tab, setTab] = useState<GymTab>('onboard');
  const [justOnboardedName, setJustOnboardedName] = useState<string | null>(null);

  const gym = state.gyms.find((g) => g.id === selectedGymId) ?? state.gyms[0];
  const kitchen = state.kitchens.find((k) => k.id === gym?.kitchenId);

  const gymCustomers = useMemo(
    () => state.customers.filter((c) => c.gymId === gym?.id),
    [state.customers, gym?.id]
  );

  const gymOrders = useMemo(
    () => state.orders.filter((o) => o.gymId === gym?.id && o.status !== 'Paused'),
    [state.orders, gym?.id]
  );

  // Onboarding form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState<GoalType>('Lean Muscle Gain');
  const [dietType, setDietType] = useState<DietPreference>('High-Protein Non-Veg');
  const [weightKg, setWeightKg] = useState(74);
  const [heightCm, setHeightCm] = useState(176);
  const [age, setAge] = useState(26);
  const [workoutDaysPerWeek, setWorkoutDaysPerWeek] = useState(5);
  const [planMode, setPlanMode] = useState<'default' | 'custom'>('default');
  const [selectedDefaultPlanId, setSelectedDefaultPlanId] = useState(
    state.defaultPlans[1]?.id ?? state.defaultPlans[0]?.id ?? ''
  );
  const [customMeals, setCustomMeals] = useState<Record<MealSlot, string>>({
    Breakfast: state.meals.find((m) => m.slot === 'Breakfast')?.id ?? '',
    Lunch: state.meals.find((m) => m.slot === 'Lunch')?.id ?? '',
    Dinner: state.meals.find((m) => m.slot === 'Dinner')?.id ?? '',
  });
  const [deliveryMode, setDeliveryMode] = useState<
    'Gym Locker Pickup' | 'Home / Office'
  >('Gym Locker Pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [allergies, setAllergies] = useState('None');

  const recommendedMacros = useMemo(
    () =>
      calculateRecommendedMacros({
        weightKg,
        heightCm,
        age,
        workoutDaysPerWeek,
        goal,
      }),
    [weightKg, heightCm, age, workoutDaysPerWeek, goal]
  );

  const activePlanObj = state.defaultPlans.find(
    (p) => p.id === selectedDefaultPlanId
  );

  const selectedMealsRecord =
    planMode === 'default' && activePlanObj ? activePlanObj.meals : customMeals;

  const selectedMealsMacros = useMemo(
    () => sumMealMacros(selectedMealsRecord, state.meals),
    [selectedMealsRecord, state.meals]
  );

  const activeSubs = gymCustomers.filter(
    (c) => c.subscriptionStatus === 'Active'
  ).length;
  const monthlyCommission = activeSubs * (gym?.commissionPerSub ?? 0);

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !gym) return;

    const chosenPrice =
      planMode === 'default' && activePlanObj ? activePlanObj.pricePerWeek : 2599;

    const created = onboardCustomer({
      name: name.trim(),
      phone: phone.trim() || '+91 98000 11223',
      gymId: gym.id,
      goal,
      dietType,
      weightKg,
      heightCm,
      age,
      workoutDaysPerWeek,
      targetMacros: recommendedMacros,
      planMode,
      selectedDefaultPlanId: selectedDefaultPlanId || state.defaultPlans[0]?.id,
      customMeals: selectedMealsRecord,
      deliveryMode,
      deliveryAddress:
        deliveryMode === 'Gym Locker Pickup'
          ? `${gym.name} — ${gym.deliveryPoint}`
          : deliveryAddress.trim() || `${gym.area} Local Address`,
      weeklyPrice: chosenPrice,
      allergies: allergies.trim() || 'None',
    });

    setJustOnboardedName(created.name);
    setName('');
    setPhone('');
    setDeliveryAddress('');
  };

  return (
    <div>
      <div className="panel-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1>Partner Gym Portal</h1>
            {gym && (
              <span
                className={`badge ${
                  gym.status === 'Active'
                    ? 'badge-green'
                    : gym.status === 'Pending Approval'
                      ? 'badge-amber'
                      : 'badge-slate'
                }`}
              >
                {gym.status}
              </span>
            )}
          </div>
          <p className="panel-subtitle">
            Collaborating with <strong>{kitchen?.name ?? 'KAYO Kitchen'}</strong> •
            Referral Code: <code>{gym?.referralCode}</code> • Locker:{' '}
            {gym?.deliveryPoint}
          </p>
        </div>

        <div className="context-selector">
          <Dumbbell size={16} color="#e11d48" />
          <label>Gym:</label>
          <select
            value={gym?.id ?? ''}
            onChange={(e) => setSelectedGymId(e.target.value)}
          >
            {state.gyms.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.area})
              </option>
            ))}
          </select>
        </div>
      </div>

      {gym?.status === 'Pending Approval' && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fcd34d',
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 18,
            fontSize: 13.5,
            color: '#92400e',
          }}
        >
          <strong>Pending KAYO HQ Approval:</strong> Switch to the{' '}
          <strong>Admin</strong> panel to approve <strong>{gym.name}</strong> and
          enable live kitchen pickups.
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Active KAYO Members</div>
          <div className="kpi-value">{activeSubs}</div>
          <div className="kpi-meta">Out of {gym?.memberCount ?? 0} total gym members</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Gym Partner Commission</div>
          <div className="kpi-value">{formatCurrency(monthlyCommission)}</div>
          <div className="kpi-meta">
            {formatCurrency(gym?.commissionPerSub ?? 0)} per active member/mo
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Locker Meals Today</div>
          <div className="kpi-value">
            {
              gymOrders.filter((o) => o.deliveryMode === 'Gym Locker Pickup')
                .length
            }
          </div>
          <div className="kpi-meta">
            {
              gymOrders.filter(
                (o) =>
                  o.deliveryMode === 'Gym Locker Pickup' &&
                  o.status === 'Delivered'
              ).length
            }{' '}
            already in chiller locker
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Serving Kitchen</div>
          <div className="kpi-value" style={{ fontSize: 18 }}>
            {kitchen?.name ?? '—'}
          </div>
          <div className="kpi-meta">{kitchen?.area}</div>
        </div>
      </div>

      <div className="subtabs">
        <button
          className={`subtab ${tab === 'onboard' ? 'active' : ''}`}
          onClick={() => setTab('onboard')}
        >
          <UserPlus size={15} /> Onboard Gym Member
        </button>
        <button
          className={`subtab ${tab === 'members' ? 'active' : ''}`}
          onClick={() => setTab('members')}
        >
          <Users size={15} /> Subscribed Members ({gymCustomers.length})
        </button>
        <button
          className={`subtab ${tab === 'locker' ? 'active' : ''}`}
          onClick={() => setTab('locker')}
        >
          <PackageCheck size={15} /> Chiller Locker Drops Today
        </button>
      </div>

      {tab === 'onboard' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <UserPlus size={18} color="var(--kayo-green)" /> Member Intake &
                Goal Capture
              </div>
            </div>

            {justOnboardedName && (
              <div
                style={{
                  background: 'var(--kayo-green-soft)',
                  color: '#166534',
                  padding: '10px 14px',
                  borderRadius: 10,
                  marginBottom: 14,
                  fontSize: 13.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2 size={16} />
                <span>
                  <strong>{justOnboardedName}</strong> onboarded! 3 daily meals
                  queued in <strong>{kitchen?.name}</strong> and visible in the
                  Customer & Kitchen panels.
                </span>
              </div>
            )}

            <form
              onSubmit={handleOnboardSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div className="form-grid">
                <div className="field">
                  <label>Member Full Name</label>
                  <input
                    required
                    placeholder="e.g., Siddharth Menon"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Phone / WhatsApp</label>
                  <input
                    placeholder="+91 98..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Fitness Goal</label>
                  <select
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as GoalType)}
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
                    value={dietType}
                    onChange={(e) => setDietType(e.target.value as DietPreference)}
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
                    min={40}
                    max={160}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <label>Height (cm)</label>
                  <input
                    type="number"
                    min={130}
                    max={220}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <label>Age</label>
                  <input
                    type="number"
                    min={16}
                    max={75}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <label>Gym Days / Week</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={workoutDaysPerWeek}
                    onChange={(e) => setWorkoutDaysPerWeek(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Delivery Mode</label>
                  <select
                    value={deliveryMode}
                    onChange={(e) =>
                      setDeliveryMode(
                        e.target.value as 'Gym Locker Pickup' | 'Home / Office'
                      )
                    }
                  >
                    <option value="Gym Locker Pickup">
                      Gym Locker Pickup ({gym?.deliveryPoint})
                    </option>
                    <option value="Home / Office">Home / Office Delivery</option>
                  </select>
                </div>
                <div className="field">
                  <label>Allergies / Restrictions</label>
                  <input
                    placeholder="e.g., No peanuts, Lactose free"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                  />
                </div>
              </div>

              {deliveryMode === 'Home / Office' && (
                <div className="field">
                  <label>Home / Office Delivery Address</label>
                  <input
                    placeholder="Apartment, Street, Landmark"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                </div>
              )}

              <button type="submit" className="btn btn-accent">
                <Sparkles size={16} /> Onboard Member & Queue 3 Daily Meals
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                Live Macro Requirement & Meal Plan Selection
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-subtle)',
                borderRadius: 12,
                padding: 14,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: 8,
                }}
              >
                Recommended Daily Target ({goal})
              </div>
              <MacroChips macros={recommendedMacros} />
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <button
                type="button"
                className={`btn btn-sm ${
                  planMode === 'default' ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setPlanMode('default')}
              >
                Use Default KAYO Plan
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  planMode === 'custom' ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setPlanMode('custom')}
              >
                Customize 3 Meals
              </button>
            </div>

            {planMode === 'default' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {state.defaultPlans
                  .filter((p) => p.active)
                  .map((plan) => {
                    const planMacros = sumMealMacros(plan.meals, state.meals);
                    const isSelected = plan.id === selectedDefaultPlanId;
                    return (
                      <div
                        key={plan.id}
                        className={`selectable-card ${isSelected ? 'selected' : ''}`}
                        style={{ cursor: 'pointer', padding: 12 }}
                        onClick={() => setSelectedDefaultPlanId(plan.id)}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700 }}>{plan.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              {plan.goal} • {plan.dietType}
                            </div>
                          </div>
                          <div style={{ fontWeight: 700 }}>
                            {formatCurrency(plan.pricePerWeek)}/wk
                          </div>
                        </div>
                        <MacroChips macros={planMacros} compact />
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(['Breakfast', 'Lunch', 'Dinner'] as MealSlot[]).map((slot) => (
                  <div key={slot} className="field">
                    <label>{slot} Selection</label>
                    <select
                      value={customMeals[slot]}
                      onChange={(e) =>
                        setCustomMeals({ ...customMeals, [slot]: e.target.value })
                      }
                    >
                      {state.meals
                        .filter((m) => m.slot === slot && m.active)
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.macros.protein}g P • {m.macros.fiber}g Fib •{' '}
                            {m.macros.calories} kcal)
                          </option>
                        ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <div className="divider" />
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                Selected 3-Meal Daily Output:
              </div>
              <MacroChips macros={selectedMealsMacros} />
            </div>
          </div>
        </div>
      )}

      {tab === 'members' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Goal & Diet</th>
                  <th>Plan Mode</th>
                  <th>Target Macros</th>
                  <th>Delivery</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {gymCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No members onboarded at {gym?.name} yet. Use the Onboard tab to
                      add your first member!
                    </td>
                  </tr>
                ) : (
                  gymCustomers.map((c) => {
                    const plan = state.defaultPlans.find(
                      (p) => p.id === c.selectedDefaultPlanId
                    );
                    return (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{c.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {c.weightKg}kg • {c.workoutDaysPerWeek}d/wk • {c.phone}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{c.goal}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {c.dietType}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              c.planMode === 'default' ? 'badge-blue' : 'badge-lime'
                            }`}
                          >
                            {c.planMode === 'default'
                              ? plan?.name ?? 'Default'
                              : 'Custom 3-Meal'}
                          </span>
                        </td>
                        <td>
                          <MacroChips macros={c.targetMacros} compact />
                        </td>
                        <td style={{ fontSize: 12.5 }}>{c.deliveryMode}</td>
                        <td>
                          <span
                            className={`badge ${
                              c.subscriptionStatus === 'Active'
                                ? 'badge-green'
                                : 'badge-rose'
                            }`}
                          >
                            {c.subscriptionStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'locker' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              Chiller Locker Arrivals — {gym?.deliveryPoint}
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Slot</th>
                  <th>Member</th>
                  <th>Meal Box</th>
                  <th>Macros</th>
                  <th>Kitchen / Rider Status</th>
                </tr>
              </thead>
              <tbody>
                {gymOrders.filter((o) => o.deliveryMode === 'Gym Locker Pickup')
                  .length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-state">
                      No gym locker pickups scheduled today for {gym?.name}.
                    </td>
                  </tr>
                ) : (
                  gymOrders
                    .filter((o) => o.deliveryMode === 'Gym Locker Pickup')
                    .map((o) => {
                      const cust = state.customers.find(
                        (c) => c.id === o.customerId
                      );
                      const meal = state.meals.find((m) => m.id === o.mealItemId);
                      return (
                        <tr key={o.id}>
                          <td>
                            <span className="badge badge-slate">{o.slot}</span>
                          </td>
                          <td style={{ fontWeight: 700 }}>{cust?.name}</td>
                          <td>{meal?.name}</td>
                          <td>{meal && <MacroChips macros={meal.macros} compact />}</td>
                          <td>
                            <OrderStatusBadge status={o.status} />
                          </td>
                        </tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
