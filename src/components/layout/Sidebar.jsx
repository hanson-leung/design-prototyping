import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutList, CalendarDays, Megaphone } from 'lucide-react';

const navItems = [
  { to: '/campaigns', label: 'Campaigns', icon: LayoutList },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
];

export default function Sidebar() {
  return (
    <aside className="flex w-[220px] flex-col border-r border-white/10 bg-[hsl(var(--sidebar))]">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600">
          <Megaphone className="h-3.5 w-3.5 text-white" />
        </div>
        <span className="text-sm font-bold tracking-tight text-[hsl(var(--sidebar-active))]">
          Campaign Manager
        </span>
      </div>

      <nav className="flex flex-col gap-0.5 px-3 mt-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-white/10 text-[hsl(var(--sidebar-active))]'
                  : 'text-[hsl(var(--sidebar-foreground))] hover:bg-white/5 hover:text-[hsl(var(--sidebar-active))]'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-[11px] font-semibold text-[hsl(var(--sidebar-active))]">
            SC
          </div>
          <div>
            <p className="text-[12px] font-medium text-[hsl(var(--sidebar-active))]">Sarah Chen</p>
            <p className="text-[11px] text-[hsl(var(--sidebar-foreground))]">PMM</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
