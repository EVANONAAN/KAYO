import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Dumbbell,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import { MacroChips } from '../components/MacroDisplay';
import { useKayoStore } from '../context/KayoStoreContext';
import type { DietPreference, GoalType, MealSlot } from '../types/kayo';
import { formatCurrency, sumMealMacros } from '../utils/macros';

type AdminTab = 'overview' | 'plans' | 'gyms' | 'kitchens';

export const AdminPanel: React.FC = () => {
  const {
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
  } = useKayoStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [openDishCategories, setOpenDishCategories] = useState<
    Record<MealSlot, boolean>
  >({
    Breakfast: false,
    Lunch: false,
    Dinner: false,
  });
  const [showNewMealModal, setShowNewMealModal] = useState(false);
  const [showNewPlanModal, setShowNewPlanModal] = useState(false);
  const [showNewGymModal, setShowNewGymModal] = useState(false);
  const [showNewKitchenModal, setShowNewKitchenModal] = useState(false);

  // Form states
  const [mealForm, setMealForm] = useState({
    name: '',
    slot: 'Lunch' as MealSlot,
    dietType: 'High-Protein Non-Veg' as DietPreference,
    description: '',
    ingredients: 'Chicken Breast 180g, Quinoa 130g, Broccoli 100g',
    calories: 560,
    protein: 50,
    carbs: 52,
    fats: 14,
    fiber: 12,
    prepMinutes: 16,
    tags: 'High Protein, Clean Carbs',
  });

  const [planForm, setPlanForm] = useState({
    name: '',
    goal: 'Lean Muscle Gain' as GoalType,
    dietType: 'High-Protein Non-Veg' as DietPreference,
    badge: 'Coach Pick',
    description: '',
    pricePerWeek: 2599,
    Breakfast: state.meals.find((m) => m.slot === 'Breakfast')?.id ?? '',
    Lunch: state.meals.find((m) => m.slot === 'Lunch')?.id ?? '',
    Dinner: state.meals.find((m) => m.slot === 'Dinner')?.id ?? '',
  });

  const [gymForm, setGymForm] = useState({
    name: '',
    area: '',
    kitchenId: state.kitchens[0]?.id ?? 'kit-1',
    referralCode: '',
    commissionPerSub: 350,
    memberCount: 250,
    contactPerson: '',
    deliveryPoint: 'Front Desk Chiller Locker',
  });

  const [kitchenForm, setKitchenForm] = useState({
    name: '',
    area: '',
    city: 'Bengaluru',
    capacityPerSlot: 100,
    chefLead: '',
    phone: '',
  });

  const activeCustomers = state.customers.filter(
    (c) => c.subscriptionStatus === 'Active'
  );
  const weeklyRevenue = activeCustomers.reduce(
    (sum, c) => sum + c.weeklyPrice,
    0
  );
  const pendingGyms = state.gyms.filter((g) => g.status === 'Pending Approval');
  const activeGyms = state.gyms.filter((g) => g.status === 'Active');
  const todayMealsCount = state.orders.filter(
    (o) => o.status !== 'Paused'
  ).length;

  const handleCreateMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealForm.name.trim()) return;
    addMealItem({
      name: mealForm.name.trim(),
      slot: mealForm.slot,
      dietType: mealForm.dietType,
      description:
        mealForm.description.trim() ||
        'Macro-calibrated gym meal freshly prepared by KAYO kitchen.',
      ingredients: mealForm.ingredients
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      macros: {
        calories: Number(mealForm.calories),
        protein: Number(mealForm.protein),
        carbs: Number(mealForm.carbs),
        fats: Number(mealForm.fats),
        fiber: Number(mealForm.fiber),
      },
      prepMinutes: Number(mealForm.prepMinutes),
      tags: mealForm.tags
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      active: true,
    });
    setShowNewMealModal(false);
    setMealForm({ ...mealForm, name: '', description: '' });
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name.trim()) return;
    addDefaultPlan({
      name: planForm.name.trim(),
      goal: planForm.goal,
      dietType: planForm.dietType,
      badge: planForm.badge.trim() || 'KAYO Curated',
      description:
        planForm.description.trim() ||
        '3-meal daily macro plan calibrated for gym performance.',
      pricePerWeek: Number(planForm.pricePerWeek),
      meals: {
        Breakfast: planForm.Breakfast,
        Lunch: planForm.Lunch,
        Dinner: planForm.Dinner,
      },
      active: true,
    });
    setShowNewPlanModal(false);
    setPlanForm({ ...planForm, name: '', description: '' });
  };

  const handleCreateGym = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gymForm.name.trim()) return;
    addGym({
      name: gymForm.name.trim(),
      area: gymForm.area.trim() || 'Bengaluru',
      kitchenId: gymForm.kitchenId,
      status: 'Active',
      referralCode:
        gymForm.referralCode.trim().toUpperCase() ||
        `KAYO-${gymForm.name.slice(0, 4).toUpperCase()}15`,
      commissionPerSub: Number(gymForm.commissionPerSub),
      memberCount: Number(gymForm.memberCount),
      contactPerson: gymForm.contactPerson.trim() || 'Gym Manager',
      deliveryPoint: gymForm.deliveryPoint.trim() || 'Reception Desk',
    });
    setShowNewGymModal(false);
    setGymForm({ ...gymForm, name: '', area: '', referralCode: '', contactPerson: '' });
  };

  const handleCreateKitchen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitchenForm.name.trim()) return;
    addKitchen({
      name: kitchenForm.name.trim(),
      area: kitchenForm.area.trim() || 'Central Zone',
      city: kitchenForm.city.trim() || 'Bengaluru',
      capacityPerSlot: Number(kitchenForm.capacityPerSlot),
      rating: 5.0,
      status: 'Operational',
      chefLead: kitchenForm.chefLead.trim() || 'Head Chef',
      phone: kitchenForm.phone.trim() || '+91 98000 00000',
    });
    setShowNewKitchenModal(false);
    setKitchenForm({ ...kitchenForm, name: '', area: '', chefLead: '', phone: '' });
  };

  return (
    <div>
      <div className="panel-header">
        <div>
          <h1>KAYO HQ — Admin Command Center</h1>
          <p className="panel-subtitle">
            Manage cloud kitchens, approve gym collaborations, curate default macro
            plans, and track subscriptions.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline"
            onClick={() => setShowNewGymModal(true)}
          >
            <Plus size={15} /> Add Gym Partner
          </button>
          <button
            className="btn btn-accent"
            onClick={() => setShowNewPlanModal(true)}
          >
            <Sparkles size={15} /> New Default Plan
          </button>
        </div>
      </div>

      <div className="subtabs">
        <button
          className={`subtab ${tab === 'overview' ? 'active' : ''}`}
          onClick={() => setTab('overview')}
        >
          <ShieldCheck size={15} /> Overview
        </button>
        <button
          className={`subtab ${tab === 'plans' ? 'active' : ''}`}
          onClick={() => setTab('plans')}
        >
          <Utensils size={15} /> Default Plans & Dishes ({state.defaultPlans.length})
        </button>
        <button
          className={`subtab ${tab === 'gyms' ? 'active' : ''}`}
          onClick={() => setTab('gyms')}
        >
          <Dumbbell size={15} /> Partner Gyms ({state.gyms.length})
          {pendingGyms.length > 0 && (
            <span className="badge badge-amber">{pendingGyms.length} pending</span>
          )}
        </button>
        <button
          className={`subtab ${tab === 'kitchens' ? 'active' : ''}`}
          onClick={() => setTab('kitchens')}
        >
          <ChefHat size={15} /> Cloud Kitchens ({state.kitchens.length})
        </button>
      </div>

      {tab === 'overview' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">
                <span>Weekly Run Rate</span>
                <Flame size={16} color="#16a34a" />
              </div>
              <div className="kpi-value">{formatCurrency(weeklyRevenue)}</div>
              <div className="kpi-meta">
                ~{formatCurrency(weeklyRevenue * 4)} projected monthly
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">
                <span>Active Subscribers</span>
                <Users size={16} color="#0284c7" />
              </div>
              <div className="kpi-value">
                {activeCustomers.length}{' '}
                <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-muted)' }}>
                  / {state.customers.length} total
                </span>
              </div>
              <div className="kpi-meta">
                {state.customers.filter((c) => c.planMode === 'custom').length} custom
                builders •{' '}
                {state.customers.filter((c) => c.planMode === 'default').length} default
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">
                <span>Meals Scheduled Today</span>
                <ClipboardList size={16} color="#d97706" />
              </div>
              <div className="kpi-value">{todayMealsCount}</div>
              <div className="kpi-meta">
                {state.orders.filter((o) => o.status === 'Delivered').length} delivered •{' '}
                {state.orders.filter((o) => o.status === 'Prepping' || o.status === 'Packed').length}{' '}
                in kitchen
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">
                <span>Partner Gyms</span>
                <Dumbbell size={16} color="#e11d48" />
              </div>
              <div className="kpi-value">{activeGyms.length} Active</div>
              <div className="kpi-meta">
                {pendingGyms.length > 0
                  ? `${pendingGyms.length} awaiting approval`
                  : 'All gyms verified'}
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <ChefHat size={18} color="var(--kayo-green)" /> Kitchen Load &
                  Gym Coverage
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {state.kitchens.map((k) => {
                  const ordersCount = state.orders.filter(
                    (o) => o.kitchenId === k.id && o.status !== 'Paused'
                  ).length;
                  const linkedGyms = state.gyms.filter((g) => g.kitchenId === k.id);
                  const pct = Math.min(
                    100,
                    Math.round((ordersCount / (k.capacityPerSlot * 3)) * 100)
                  );
                  return (
                    <div
                      key={k.id}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 14,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{k.name}</div>
                          <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                            {k.area} • {k.chefLead}
                          </div>
                        </div>
                        <span
                          className={`badge ${
                            k.status === 'Operational'
                              ? 'badge-green'
                              : k.status === 'High Load'
                                ? 'badge-amber'
                                : 'badge-rose'
                          }`}
                        >
                          {k.status}
                        </span>
                      </div>
                      <div className="macro-bar-item">
                        <div className="macro-bar-head">
                          <span style={{ color: 'var(--text-secondary)' }}>
                            Daily Slot Load ({ordersCount} / {k.capacityPerSlot * 3} meals)
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="macro-track">
                          <div
                            className="macro-fill"
                            style={{
                              width: `${Math.max(6, pct)}%`,
                              background: 'var(--kayo-green)',
                            }}
                          />
                        </div>
                      </div>
                      <div
                        style={{
                          marginTop: 10,
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Serving gyms:{' '}
                        {linkedGyms.length > 0
                          ? linkedGyms.map((g) => g.name).join(', ')
                          : 'None assigned'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Dumbbell size={18} color="#e11d48" /> Gym Collaborations &
                  Approvals
                </div>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => setTab('gyms')}
                >
                  Manage All
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {state.gyms.map((gym) => {
                  const subCount = state.customers.filter(
                    (c) => c.gymId === gym.id && c.subscriptionStatus === 'Active'
                  ).length;
                  const kitchen = state.kitchens.find((k) => k.id === gym.kitchenId);
                  return (
                    <div
                      key={gym.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        padding: 12,
                        borderRadius: 10,
                        border: '1px solid var(--border)',
                        background:
                          gym.status === 'Pending Approval' ? '#fffbeb' : '#ffffff',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>
                          {gym.name}{' '}
                          <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>
                            ({gym.area})
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                          Kitchen: {kitchen?.name ?? 'Unassigned'} • {subCount} KAYO subs •
                          Code: <code>{gym.referralCode}</code>
                        </div>
                      </div>
                      <div>
                        {gym.status === 'Pending Approval' ? (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => approveGym(gym.id)}
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                        ) : (
                          <span
                            className={`badge ${
                              gym.status === 'Active' ? 'badge-green' : 'badge-slate'
                            }`}
                          >
                            {gym.status}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <div className="card-header">
              <div className="card-title">
                <Users size={18} color="#0284c7" /> Active Customer Subscriptions
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Partner Gym</th>
                    <th>Goal & Diet</th>
                    <th>Plan Mode</th>
                    <th>Daily Target Macros</th>
                    <th>Delivery</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {state.customers.map((c) => {
                    const gym = state.gyms.find((g) => g.id === c.gymId);
                    const plan = state.defaultPlans.find(
                      (p) => p.id === c.selectedDefaultPlanId
                    );
                    return (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{c.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {c.phone}
                          </div>
                        </td>
                        <td>{gym?.name ?? '—'}</td>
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
                              ? `Default: ${plan?.name ?? 'Plan'}`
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
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'plans' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Curated Default Meal Plans</div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Pre-engineered 3-meal daily plans customers can subscribe to in one
                  click.
                </p>
              </div>
              <button
                className="btn btn-accent"
                onClick={() => setShowNewPlanModal(true)}
              >
                <Plus size={15} /> Create Default Plan
              </button>
            </div>

            <div className="grid-2">
              {state.defaultPlans.map((plan) => {
                const totals = sumMealMacros(plan.meals, state.meals);
                const b = state.meals.find((m) => m.id === plan.meals.Breakfast);
                const l = state.meals.find((m) => m.id === plan.meals.Lunch);
                const d = state.meals.find((m) => m.id === plan.meals.Dinner);

                return (
                  <div
                    key={plan.id}
                    className="selectable-card"
                    style={{ opacity: plan.active ? 1 : 0.6 }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div>
                        <span className="badge badge-lime" style={{ marginBottom: 6 }}>
                          {plan.badge}
                        </span>
                        <h3 style={{ fontSize: 17 }}>{plan.name}</h3>
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                          {plan.goal} • {plan.dietType}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, fontSize: 17 }}>
                          {formatCurrency(plan.pricePerWeek)}
                          <span style={{ fontSize: 12, fontWeight: 500 }}>/wk</span>
                        </div>
                        <button
                          className="btn btn-sm btn-outline"
                          style={{ marginTop: 6 }}
                          onClick={() => togglePlanActive(plan.id)}
                        >
                          {plan.active ? 'Active' : 'Disabled'}
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {plan.description}
                    </p>
                    <MacroChips macros={totals} />
                    <div
                      style={{
                        background: 'var(--bg-subtle)',
                        borderRadius: 10,
                        padding: 10,
                        fontSize: 12.5,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div>
                        <strong>Breakfast:</strong> {b?.name ?? '—'}
                      </div>
                      <div>
                        <strong>Lunch:</strong> {l?.name ?? '—'}
                      </div>
                      <div>
                        <strong>Dinner:</strong> {d?.name ?? '—'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Kitchen Dish Catalog (Custom Builder Pool)</div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Individual macro-verified dishes available for default plans & customer
                  self-customization.
                </p>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setShowNewMealModal(true)}
              >
                <Plus size={15} /> Add Dish
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(['Breakfast', 'Lunch', 'Dinner'] as MealSlot[]).map((slot) => {
                const slotMeals = state.meals.filter((m) => m.slot === slot);
                const activeCount = slotMeals.filter((m) => m.active).length;
                const isOpen = openDishCategories[slot];

                return (
                  <div
                    key={slot}
                    className={`category-dropdown ${isOpen ? 'open' : ''}`}
                  >
                    <button
                      type="button"
                      className="category-dropdown-trigger"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenDishCategories((prev) => ({
                          ...prev,
                          [slot]: !prev[slot],
                        }))
                      }
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 16 }}>
                          {slot} Dishes
                        </span>
                        <span className="badge badge-slate">
                          {slotMeals.length} total
                        </span>
                        <span className="badge badge-green">
                          {activeCount} active
                        </span>
                      </div>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'var(--kayo-green)',
                        }}
                      >
                        {isOpen ? 'Collapse' : 'View Category'}
                        {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="category-dropdown-body" style={{ padding: 0, background: '#ffffff' }}>
                        <div className="table-wrap">
                          <table>
                            <thead>
                              <tr>
                                <th>Dish Name</th>
                                <th>Diet Category</th>
                                <th>Macros (kcal / P / C / F / Fiber)</th>
                                <th>Prep</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {slotMeals.map((meal) => (
                                <tr key={meal.id}>
                                  <td>
                                    <div style={{ fontWeight: 700 }}>{meal.name}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                      {meal.ingredients.slice(0, 3).join(' • ')}
                                    </div>
                                  </td>
                                  <td style={{ fontSize: 12.5 }}>{meal.dietType}</td>
                                  <td>
                                    <MacroChips macros={meal.macros} compact />
                                  </td>
                                  <td>{meal.prepMinutes}m</td>
                                  <td>
                                    <button
                                      className={`btn btn-sm ${
                                        meal.active ? 'btn-outline' : 'btn-primary'
                                      }`}
                                      onClick={() => toggleMealActive(meal.id)}
                                    >
                                      {meal.active ? 'Active' : 'Enable'}
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'gyms' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Dumbbell size={18} /> Partner Gym Network & Commission Tracking
            </div>
            <button
              className="btn btn-accent"
              onClick={() => setShowNewGymModal(true)}
            >
              <Plus size={15} /> Add Partner Gym
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Gym Name</th>
                  <th>Assigned Cloud Kitchen</th>
                  <th>Chiller / Drop Point</th>
                  <th>Active KAYO Subs</th>
                  <th>Monthly Payout</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.gyms.map((gym) => {
                  const activeSubs = state.customers.filter(
                    (c) => c.gymId === gym.id && c.subscriptionStatus === 'Active'
                  ).length;
                  const payout = activeSubs * gym.commissionPerSub;
                  return (
                    <tr key={gym.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{gym.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {gym.area} • Contact: {gym.contactPerson} • Code:{' '}
                          <code>{gym.referralCode}</code>
                        </div>
                      </td>
                      <td>
                        <select
                          value={gym.kitchenId}
                          onChange={(e) => assignGymKitchen(gym.id, e.target.value)}
                          style={{
                            padding: '6px 8px',
                            borderRadius: 7,
                            border: '1px solid var(--border-strong)',
                            fontSize: 12.5,
                          }}
                        >
                          {state.kitchens.map((k) => (
                            <option key={k.id} value={k.id}>
                              {k.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{gym.deliveryPoint}</td>
                      <td>
                        <strong>{activeSubs}</strong>{' '}
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          / {gym.memberCount} members
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>
                        {formatCurrency(payout)}{' '}
                        <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--text-muted)' }}>
                          ({formatCurrency(gym.commissionPerSub)}/sub)
                        </span>
                      </td>
                      <td>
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
                      </td>
                      <td>
                        {gym.status === 'Pending Approval' ? (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => approveGym(gym.id)}
                          >
                            Approve Gym
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => toggleGymStatus(gym.id)}
                          >
                            {gym.status === 'Active' ? 'Pause' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'kitchens' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Building2 size={18} /> KAYO Cloud Kitchen Hubs
            </div>
            <button
              className="btn btn-accent"
              onClick={() => setShowNewKitchenModal(true)}
            >
              <Plus size={15} /> Add Cloud Kitchen
            </button>
          </div>
          <div className="grid-2">
            {state.kitchens.map((k) => {
              const gymsServed = state.gyms.filter((g) => g.kitchenId === k.id);
              const orders = state.orders.filter(
                (o) => o.kitchenId === k.id && o.status !== 'Paused'
              );
              return (
                <div key={k.id} className="selectable-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div>
                      <h3 style={{ fontSize: 18 }}>{k.name}</h3>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {k.area}, {k.city} • Lead: {k.chefLead}
                      </div>
                    </div>
                    <select
                      value={k.status}
                      onChange={(e) =>
                        setKitchenStatus(
                          k.id,
                          e.target.value as typeof k.status
                        )
                      }
                      style={{
                        padding: '6px 9px',
                        borderRadius: 8,
                        border: '1px solid var(--border-strong)',
                        fontWeight: 600,
                        fontSize: 12.5,
                      }}
                    >
                      <option value="Operational">Operational</option>
                      <option value="High Load">High Load</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div className="macro-row">
                    <span className="macro-chip cal">
                      Capacity: {k.capacityPerSlot}/slot
                    </span>
                    <span className="macro-chip fiber">
                      Today Orders: {orders.length}
                    </span>
                    <span className="macro-chip fats">
                      Gyms: {gymsServed.length}
                    </span>
                    <span className="macro-chip carbs">Rating: {k.rating}★</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Phone: {k.phone} • Linked Gyms:{' '}
                    {gymsServed.map((g) => g.name).join(', ') || 'None'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal: Add Dish */}
      {showNewMealModal && (
        <div className="modal-backdrop" onClick={() => setShowNewMealModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 14 }}>Add Macro-Calibrated Dish</h2>
            <form onSubmit={handleCreateMeal} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="field">
                  <label>Dish Name</label>
                  <input
                    required
                    placeholder="e.g., Grilled Turkey & Quinoa Bowl"
                    value={mealForm.name}
                    onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Meal Slot</label>
                  <select
                    value={mealForm.slot}
                    onChange={(e) =>
                      setMealForm({ ...mealForm, slot: e.target.value as MealSlot })
                    }
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                  </select>
                </div>
                <div className="field">
                  <label>Diet Category</label>
                  <select
                    value={mealForm.dietType}
                    onChange={(e) =>
                      setMealForm({
                        ...mealForm,
                        dietType: e.target.value as DietPreference,
                      })
                    }
                  >
                    <option value="High-Protein Non-Veg">High-Protein Non-Veg</option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Pure Veg (Paneer/Soya/Whey)">
                      Pure Veg (Paneer/Soya/Whey)
                    </option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Description</label>
                <input
                  placeholder="Short prep & nutrition summary"
                  value={mealForm.description}
                  onChange={(e) =>
                    setMealForm({ ...mealForm, description: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Weighted Ingredients (comma separated)</label>
                <input
                  value={mealForm.ingredients}
                  onChange={(e) =>
                    setMealForm({ ...mealForm, ingredients: e.target.value })
                  }
                />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Calories (kcal)</label>
                  <input
                    type="number"
                    value={mealForm.calories}
                    onChange={(e) =>
                      setMealForm({ ...mealForm, calories: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>Protein (g)</label>
                  <input
                    type="number"
                    value={mealForm.protein}
                    onChange={(e) =>
                      setMealForm({ ...mealForm, protein: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>Carbs (g)</label>
                  <input
                    type="number"
                    value={mealForm.carbs}
                    onChange={(e) =>
                      setMealForm({ ...mealForm, carbs: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>Fats (g)</label>
                  <input
                    type="number"
                    value={mealForm.fats}
                    onChange={(e) =>
                      setMealForm({ ...mealForm, fats: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>Fiber (g)</label>
                  <input
                    type="number"
                    value={mealForm.fiber}
                    onChange={(e) =>
                      setMealForm({ ...mealForm, fiber: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowNewMealModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Save Dish to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Default Plan */}
      {showNewPlanModal && (
        <div className="modal-backdrop" onClick={() => setShowNewPlanModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 14 }}>Create KAYO Default Meal Plan</h2>
            <form onSubmit={handleCreatePlan} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="field">
                  <label>Plan Name</label>
                  <input
                    required
                    placeholder="e.g., KAYO Bulk 2800"
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Target Goal</label>
                  <select
                    value={planForm.goal}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, goal: e.target.value as GoalType })
                    }
                  >
                    <option value="Fat Loss (Cut)">Fat Loss (Cut)</option>
                    <option value="Lean Muscle Gain">Lean Muscle Gain</option>
                    <option value="Bulk & Strength">Bulk & Strength</option>
                    <option value="Athletic Maintenance">Athletic Maintenance</option>
                  </select>
                </div>
                <div className="field">
                  <label>Diet Preference</label>
                  <select
                    value={planForm.dietType}
                    onChange={(e) =>
                      setPlanForm({
                        ...planForm,
                        dietType: e.target.value as DietPreference,
                      })
                    }
                  >
                    <option value="High-Protein Non-Veg">High-Protein Non-Veg</option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Pure Veg (Paneer/Soya/Whey)">
                      Pure Veg (Paneer/Soya/Whey)
                    </option>
                  </select>
                </div>
                <div className="field">
                  <label>Weekly Price (₹)</label>
                  <input
                    type="number"
                    value={planForm.pricePerWeek}
                    onChange={(e) =>
                      setPlanForm({
                        ...planForm,
                        pricePerWeek: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label>Description</label>
                <input
                  placeholder="Who is this plan built for?"
                  value={planForm.description}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, description: e.target.value })
                  }
                />
              </div>
              {(['Breakfast', 'Lunch', 'Dinner'] as MealSlot[]).map((slot) => (
                <div key={slot} className="field">
                  <label>{slot} Dish</label>
                  <select
                    value={planForm[slot]}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, [slot]: e.target.value })
                    }
                  >
                    {state.meals
                      .filter((m) => m.slot === slot && m.active)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.macros.protein}g P • {m.macros.calories} kcal)
                        </option>
                      ))}
                  </select>
                </div>
              ))}
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  padding: 12,
                  borderRadius: 10,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  Combined Daily Plan Macros:
                </div>
                <MacroChips
                  macros={sumMealMacros(
                    {
                      Breakfast: planForm.Breakfast,
                      Lunch: planForm.Lunch,
                      Dinner: planForm.Dinner,
                    },
                    state.meals
                  )}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowNewPlanModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Publish Default Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Partner Gym */}
      {showNewGymModal && (
        <div className="modal-backdrop" onClick={() => setShowNewGymModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 14 }}>Onboard Partner Gym</h2>
            <form onSubmit={handleCreateGym} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="field">
                  <label>Gym Name</label>
                  <input
                    required
                    placeholder="e.g., Titan Forge Gym"
                    value={gymForm.name}
                    onChange={(e) => setGymForm({ ...gymForm, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Neighborhood / Area</label>
                  <input
                    required
                    placeholder="e.g., Whitefield"
                    value={gymForm.area}
                    onChange={(e) => setGymForm({ ...gymForm, area: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Assigned Cloud Kitchen</label>
                  <select
                    value={gymForm.kitchenId}
                    onChange={(e) =>
                      setGymForm({ ...gymForm, kitchenId: e.target.value })
                    }
                  >
                    {state.kitchens.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Commission / Sub (₹)</label>
                  <input
                    type="number"
                    value={gymForm.commissionPerSub}
                    onChange={(e) =>
                      setGymForm({
                        ...gymForm,
                        commissionPerSub: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label>Contact Person</label>
                  <input
                    placeholder="Owner / Head Coach"
                    value={gymForm.contactPerson}
                    onChange={(e) =>
                      setGymForm({ ...gymForm, contactPerson: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Locker / Drop Location</label>
                  <input
                    value={gymForm.deliveryPoint}
                    onChange={(e) =>
                      setGymForm({ ...gymForm, deliveryPoint: e.target.value })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowNewGymModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Activate Gym Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Cloud Kitchen */}
      {showNewKitchenModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowNewKitchenModal(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 14 }}>Launch New Cloud Kitchen Hub</h2>
            <form
              onSubmit={handleCreateKitchen}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div className="form-grid">
                <div className="field">
                  <label>Kitchen Name</label>
                  <input
                    required
                    placeholder="e.g., KAYO West Kitchen"
                    value={kitchenForm.name}
                    onChange={(e) =>
                      setKitchenForm({ ...kitchenForm, name: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Area</label>
                  <input
                    required
                    placeholder="e.g., Rajajinagar"
                    value={kitchenForm.area}
                    onChange={(e) =>
                      setKitchenForm({ ...kitchenForm, area: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Head Chef</label>
                  <input
                    placeholder="Chef Name"
                    value={kitchenForm.chefLead}
                    onChange={(e) =>
                      setKitchenForm({ ...kitchenForm, chefLead: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Capacity per Slot</label>
                  <input
                    type="number"
                    value={kitchenForm.capacityPerSlot}
                    onChange={(e) =>
                      setKitchenForm({
                        ...kitchenForm,
                        capacityPerSlot: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowNewKitchenModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Add Kitchen Hub
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
