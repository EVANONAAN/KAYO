import React from 'react';
import type { Macros, OrderStatus } from '../types/kayo';
import { macroPercentage } from '../utils/macros';

export const MacroChips: React.FC<{ macros: Macros; compact?: boolean }> = ({
  macros,
  compact = false,
}) => (
  <div className="macro-row">
    <span className="macro-chip cal">{macros.calories} kcal</span>
    <span className="macro-chip protein">P {macros.protein}g</span>
    <span className="macro-chip carbs">C {macros.carbs}g</span>
    <span className="macro-chip fats">F {macros.fats}g</span>
    <span className="macro-chip fiber">
      {compact ? `Fib ${macros.fiber}g` : `Fiber ${macros.fiber}g`}
    </span>
  </div>
);

export const MacroProgressPanel: React.FC<{
  actual: Macros;
  target: Macros;
}> = ({ actual, target }) => {
  const items = [
    {
      label: 'Protein',
      actual: actual.protein,
      target: target.protein,
      unit: 'g',
      color: 'var(--macro-protein)',
    },
    {
      label: 'Carbs',
      actual: actual.carbs,
      target: target.carbs,
      unit: 'g',
      color: 'var(--macro-carbs)',
    },
    {
      label: 'Fats',
      actual: actual.fats,
      target: target.fats,
      unit: 'g',
      color: 'var(--macro-fats)',
    },
    {
      label: 'Dietary Fiber',
      actual: actual.fiber,
      target: target.fiber,
      unit: 'g',
      color: 'var(--macro-fiber)',
    },
    {
      label: 'Calories',
      actual: actual.calories,
      target: target.calories,
      unit: ' kcal',
      color: '#0f172a',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map((item) => {
        const pct = macroPercentage(item.actual, item.target);
        return (
          <div key={item.label} className="macro-bar-item">
            <div className="macro-bar-head">
              <span>{item.label}</span>
              <span style={{ color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>
                  {item.actual}
                  {item.unit}
                </strong>{' '}
                / {item.target}
                {item.unit} ({pct}%)
              </span>
            </div>
            <div className="macro-track">
              <div
                className="macro-fill"
                style={{ width: `${pct}%`, background: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({
  status,
}) => {
  const map: Record<OrderStatus, string> = {
    Queued: 'badge badge-slate',
    Prepping: 'badge badge-amber',
    Packed: 'badge badge-blue',
    'Out for Delivery': 'badge badge-lime',
    Delivered: 'badge badge-green',
    Paused: 'badge badge-rose',
  };
  return <span className={map[status]}>{status}</span>;
};
