import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  ChefHat,
  ClipboardList,
  Package,
  Truck,
} from 'lucide-react';
import { MacroChips, OrderStatusBadge } from '../components/MacroDisplay';
import { useKayoStore } from '../context/KayoStoreContext';
import type { MealSlot, OrderStatus } from '../types/kayo';

type KitchenTab = 'queue' | 'batch' | 'dispatch';

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  Queued: 'Prepping',
  Prepping: 'Packed',
  Packed: 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

export const KitchenPanel: React.FC = () => {
  const { state, updateOrderStatus, bulkAdvanceSlot } = useKayoStore();
  const [selectedKitchenId, setSelectedKitchenId] = useState(
    state.kitchens[0]?.id ?? 'kit-1'
  );
  const [tab, setTab] = useState<KitchenTab>('queue');
  const [slotFilter, setSlotFilter] = useState<MealSlot | 'All'>('All');

  const kitchen =
    state.kitchens.find((k) => k.id === selectedKitchenId) ?? state.kitchens[0];

  const kitchenOrders = useMemo(
    () =>
      state.orders.filter(
        (o) => o.kitchenId === kitchen?.id && o.status !== 'Paused'
      ),
    [state.orders, kitchen?.id]
  );

  const filteredOrders = useMemo(
    () =>
      slotFilter === 'All'
        ? kitchenOrders
        : kitchenOrders.filter((o) => o.slot === slotFilter),
    [kitchenOrders, slotFilter]
  );

  const counts = {
    Queued: kitchenOrders.filter((o) => o.status === 'Queued').length,
    Prepping: kitchenOrders.filter((o) => o.status === 'Prepping').length,
    Packed: kitchenOrders.filter((o) => o.status === 'Packed').length,
    Out: kitchenOrders.filter((o) => o.status === 'Out for Delivery').length,
    Delivered: kitchenOrders.filter((o) => o.status === 'Delivered').length,
  };

  // Batch cooking aggregation by slot & meal
  const batchGroups = useMemo(() => {
    const map = new Map<
      string,
      { mealId: string; slot: MealSlot; count: number; notes: string[] }
    >();
    filteredOrders.forEach((o) => {
      if (o.status === 'Delivered') return;
      const key = `${o.slot}::${o.mealItemId}`;
      const existing = map.get(key) ?? {
        mealId: o.mealItemId,
        slot: o.slot,
        count: 0,
        notes: [],
      };
      existing.count += 1;
      if (o.customNote) existing.notes.push(o.customNote);
      map.set(key, existing);
    });
    return Array.from(map.values());
  }, [filteredOrders]);

  const linkedGyms = state.gyms.filter((g) => g.kitchenId === kitchen?.id);

  return (
    <div>
      <div className="panel-header">
        <div>
          <h1>Cloud Kitchen Operations</h1>
          <p className="panel-subtitle">
            Weigh exact protein, carbs, fats & fiber portions, print macro box labels,
            and dispatch to partner gym lockers or customer doors.
          </p>
        </div>
        <div className="context-selector">
          <ChefHat size={16} color="var(--kayo-green)" />
          <label>Kitchen:</label>
          <select
            value={kitchen?.id ?? ''}
            onChange={(e) => setSelectedKitchenId(e.target.value)}
          >
            {state.kitchens.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name} ({k.area})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Queued to Cook</div>
          <div className="kpi-value">{counts.Queued}</div>
          <div className="kpi-meta">Waiting for kitchen fire</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Prepping / Weighing</div>
          <div className="kpi-value" style={{ color: '#b45309' }}>
            {counts.Prepping}
          </div>
          <div className="kpi-meta">Active on macro scales</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Packed & Labeled</div>
          <div className="kpi-value" style={{ color: '#0369a1' }}>
            {counts.Packed}
          </div>
          <div className="kpi-meta">Ready for rider / gym crate</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Delivered Today</div>
          <div className="kpi-value" style={{ color: 'var(--kayo-green)' }}>
            {counts.Delivered}
          </div>
          <div className="kpi-meta">{counts.Out} currently in transit</div>
        </div>
      </div>

      <div className="subtabs">
        <button
          className={`subtab ${tab === 'queue' ? 'active' : ''}`}
          onClick={() => setTab('queue')}
        >
          <ClipboardList size={15} /> Live Prep Queue ({filteredOrders.length})
        </button>
        <button
          className={`subtab ${tab === 'batch' ? 'active' : ''}`}
          onClick={() => setTab('batch')}
        >
          <Package size={15} /> Batch Portioning Sheet
        </button>
        <button
          className={`subtab ${tab === 'dispatch' ? 'active' : ''}`}
          onClick={() => setTab('dispatch')}
        >
          <Truck size={15} /> Gym Locker & Home Dispatch
        </button>
      </div>

      {/* Slot filter bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['All', 'Breakfast', 'Lunch', 'Dinner'] as const).map((slot) => (
            <button
              key={slot}
              className={`btn btn-sm ${
                slotFilter === slot ? 'btn-primary' : 'btn-outline'
              }`}
              onClick={() => setSlotFilter(slot)}
            >
              {slot}
            </button>
          ))}
        </div>

        {slotFilter !== 'All' && kitchen && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn btn-sm btn-outline"
              onClick={() =>
                bulkAdvanceSlot(kitchen.id, slotFilter, 'Queued', 'Prepping')
              }
            >
              <CheckCheck size={14} /> Fire All Queued {slotFilter}
            </button>
            <button
              className="btn btn-sm btn-accent"
              onClick={() =>
                bulkAdvanceSlot(kitchen.id, slotFilter, 'Prepping', 'Packed')
              }
            >
              <Package size={14} /> Pack All Prepping {slotFilter}
            </button>
          </div>
        )}
      </div>

      {tab === 'queue' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Slot & Customer</th>
                  <th>Dish & Macro Label</th>
                  <th>Allergy / Prep Note</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No active meal orders in this slot for {kitchen?.name}.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const customer = state.customers.find(
                      (c) => c.id === order.customerId
                    );
                    const meal = state.meals.find((m) => m.id === order.mealItemId);
                    const gym = state.gyms.find((g) => g.id === order.gymId);
                    const nextStatus = NEXT_STATUS[order.status];

                    return (
                      <tr key={order.id}>
                        <td>
                          <span className="badge badge-slate" style={{ marginBottom: 4 }}>
                            {order.slot}
                          </span>
                          <div style={{ fontWeight: 700 }}>
                            {customer?.name ?? 'Member'}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {customer?.goal}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, marginBottom: 5 }}>
                            {meal?.name ?? 'Meal'}
                          </div>
                          {meal && <MacroChips macros={meal.macros} compact />}
                        </td>
                        <td>
                          {order.customNote ? (
                            <span className="badge badge-rose">
                              <AlertTriangle size={12} /> {order.customNote}
                            </span>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              Standard spec
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>
                            {order.deliveryMode}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {order.deliveryMode === 'Gym Locker Pickup'
                              ? `${gym?.name ?? ''} (${gym?.deliveryPoint ?? ''})`
                              : customer?.deliveryAddress}
                          </div>
                        </td>
                        <td>
                          <OrderStatusBadge status={order.status} />
                          <div
                            style={{
                              fontSize: 11,
                              color: 'var(--text-muted)',
                              marginTop: 3,
                            }}
                          >
                            {order.updatedAt}
                          </div>
                        </td>
                        <td>
                          {nextStatus ? (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => updateOrderStatus(order.id, nextStatus)}
                            >
                              Move to {nextStatus} <ArrowRight size={13} />
                            </button>
                          ) : (
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 600,
                                color: 'var(--kayo-green)',
                              }}
                            >
                              Completed
                            </span>
                          )}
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

      {tab === 'batch' && (
        <div className="grid-2">
          {batchGroups.length === 0 ? (
            <div className="card empty-state" style={{ gridColumn: '1 / -1' }}>
              All filtered meals are already delivered!
            </div>
          ) : (
            batchGroups.map((group) => {
              const meal = state.meals.find((m) => m.id === group.mealId);
              if (!meal) return null;
              return (
                <div key={`${group.slot}-${group.mealId}`} className="card">
                  <div className="card-header">
                    <div>
                      <span className="badge badge-slate" style={{ marginBottom: 4 }}>
                        {group.slot}
                      </span>
                      <div className="card-title">{meal.name}</div>
                    </div>
                    <div
                      style={{
                        background: 'var(--kayo-lime-soft)',
                        color: '#3f6212',
                        fontWeight: 700,
                        padding: '6px 12px',
                        borderRadius: 10,
                        fontSize: 16,
                      }}
                    >
                      × {group.count} boxes
                    </div>
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <MacroChips macros={meal.macros} />
                  </div>
                  <div
                    style={{
                      background: 'var(--bg-subtle)',
                      padding: 12,
                      borderRadius: 10,
                      fontSize: 13,
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>
                      Weighed Ingredients Per Box (Scale Check):
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-secondary)' }}>
                      {meal.ingredients.map((ing) => (
                        <li key={ing}>{ing}</li>
                      ))}
                    </ul>
                  </div>
                  {group.notes.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <span className="badge badge-rose">
                        Allergy flags: {group.notes.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'dispatch' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Partner Gym Chiller Drops</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {linkedGyms.map((gym) => {
                const gymOrders = filteredOrders.filter(
                  (o) =>
                    o.gymId === gym.id && o.deliveryMode === 'Gym Locker Pickup'
                );
                return (
                  <div
                    key={gym.id}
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
                        <div style={{ fontWeight: 700 }}>{gym.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Drop point: {gym.deliveryPoint}
                        </div>
                      </div>
                      <span className="badge badge-lime">
                        {gymOrders.length} boxes
                      </span>
                    </div>
                    {gymOrders.length === 0 ? (
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        No locker drops in this slot filter.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {gymOrders.map((o) => {
                          const cust = state.customers.find(
                            (c) => c.id === o.customerId
                          );
                          const meal = state.meals.find(
                            (m) => m.id === o.mealItemId
                          );
                          return (
                            <div
                              key={o.id}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: 12.5,
                                padding: '6px 8px',
                                background: 'var(--bg-subtle)',
                                borderRadius: 8,
                              }}
                            >
                              <span>
                                <strong>{cust?.name}</strong> • {o.slot}: {meal?.name}
                              </span>
                              <OrderStatusBadge status={o.status} />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Direct Home / Office Deliveries</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredOrders
                .filter((o) => o.deliveryMode === 'Home / Office')
                .map((o) => {
                  const cust = state.customers.find((c) => c.id === o.customerId);
                  const meal = state.meals.find((m) => m.id === o.mealItemId);
                  return (
                    <div
                      key={o.id}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: 12,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>
                          {cust?.name}{' '}
                          <span className="badge badge-slate">{o.slot}</span>
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                          {meal?.name}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Address: {cust?.deliveryAddress}
                        </div>
                      </div>
                      <OrderStatusBadge status={o.status} />
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
