import { ArrowRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

import type { AppRoute } from '@/constants';

interface ActionCardProps {
  to: AppRoute;
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Large clickable card leading to a section of the app. */
export function ActionCard({ to, icon: Icon, title, description }: ActionCardProps) {
  return (
    <Link
      to={to}
      className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-accent/50 hover:bg-surface-raised"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-2 text-lg font-semibold">
          {title}
          <ArrowRight
            className="size-4 text-fg-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
            aria-hidden="true"
          />
        </span>
        <span className="mt-1 block text-sm text-fg-muted">{description}</span>
      </span>
    </Link>
  );
}
