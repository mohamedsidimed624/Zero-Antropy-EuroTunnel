import { Gamepad2, House, TrainFront, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router';

import { cn } from '@/components/ui';
import { ROUTES, type AppRoute } from '@/constants';
import { useLanguage, type TranslationKey } from '@/features/language';

interface NavItem {
  to: AppRoute;
  labelKey: TranslationKey;
  icon: LucideIcon;
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.home, labelKey: 'nav.home', icon: House },
  { to: ROUTES.traversal, labelKey: 'nav.traversal', icon: TrainFront },
  { to: ROUTES.familyBreak, labelKey: 'nav.familyBreak', icon: Gamepad2 },
];

interface MainNavProps {
  className?: string;
}

export function MainNav({ className }: MainNavProps) {
  const { t } = useLanguage();

  return (
    <nav aria-label={t('nav.label')} className={className}>
      <ul className="flex gap-1 overflow-x-auto">
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === ROUTES.home}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-fg-muted hover:bg-fg/5 hover:text-fg',
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              {t(labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
