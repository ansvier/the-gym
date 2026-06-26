import type { LucideIcon } from 'lucide-react';

export interface NavItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface BottomNavProps<T extends string> {
  activeView: T;
  items: NavItem<T>[];
  onChange: (view: T) => void;
}

export function BottomNav<T extends string>({ activeView, items, onChange }: BottomNavProps<T>) {
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeView;

        return (
          <button
            aria-current={isActive ? 'page' : undefined}
            className={`bottom-nav__button ${isActive ? 'bottom-nav__button--active' : ''}`}
            key={item.id}
            onClick={() => onChange(item.id)}
            title={item.label}
            type="button"
          >
            <Icon aria-hidden="true" size={22} strokeWidth={2.4} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

