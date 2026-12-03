import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge, Card } from '@/components/ui';

interface PlaceholderPanelProps {
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
  children?: ReactNode;
}

/** Page-level placeholder for a feature that is not built yet. Renders the page <h1>. */
export function PlaceholderPanel({
  icon: Icon,
  title,
  description,
  badge,
  children,
}: PlaceholderPanelProps) {
  return (
    <Card className="flex flex-col items-center gap-4 px-6 py-12 text-center sm:py-16">
      <span className="grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      {badge && <Badge tone="accent">{badge}</Badge>}
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      <p className="max-w-md text-fg-muted">{description}</p>
      {children}
    </Card>
  );
}
