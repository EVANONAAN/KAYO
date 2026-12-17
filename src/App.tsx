import React, { useState } from 'react';
import {
  ChefHat,
  Dumbbell,
  RotateCcw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { KayoStoreProvider, useKayoStore } from './context/KayoStoreContext';
import { AdminPanel } from './panels/AdminPanel';
import { CustomerPanel } from './panels/CustomerPanel';
import { GymPanel } from './panels/GymPanel';
import { KitchenPanel } from './panels/KitchenPanel';
import type { Role } from './types/kayo';

const ROLES: { id: Role; label: string; icon: React.ReactNode }[] = [
  { id: 'admin', label: 'Admin', icon: <ShieldCheck size={15} /> },
  { id: 'kitchen', label: 'Cloud Kitchens', icon: <ChefHat size={15} /> },
  { id: 'gym', label: 'Gyms', icon: <Dumbbell size={15} /> },
  { id: 'customer', label: 'Customers', icon: <User size={15} /> },
];

const KayoShell: React.FC = () => {
  const [role, setRole] = useState<Role>('admin');
  const { resetDemoData } = useKayoStore();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-logo">K</div>
          <div>
            <div className="brand-title">
              <span className="brand-name">KAYO</span>
              <span className="brand-tag">Gym Cloud Kitchen</span>
            </div>
          </div>
        </div>

        <nav className="role-switcher" aria-label="Panel role switcher">
          {ROLES.map((r) => (
            <button
              key={r.id}
              className={`role-btn ${role === r.id ? 'active' : ''}`}
              onClick={() => setRole(r.id)}
            >
              {r.icon}
              <span>{r.label}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <span className="sync-pill" title="All 4 panels share live state">
            <span className="sync-dot" />
            Live Sync
          </span>
          <button
            className="btn-ghost-dark"
            onClick={resetDemoData}
            title="Reset demo data to defaults"
          >
            <RotateCcw size={13} />
            Reset Demo
          </button>
        </div>
      </header>

      <main className="main-container">
        {role === 'admin' && <AdminPanel />}
        {role === 'kitchen' && <KitchenPanel />}
        {role === 'gym' && <GymPanel />}
        {role === 'customer' && <CustomerPanel />}
      </main>
    </div>
  );
};

export function App() {
  return (
    <KayoStoreProvider>
      <KayoShell />
    </KayoStoreProvider>
  );
}

export default App;
