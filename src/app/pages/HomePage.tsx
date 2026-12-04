import { AccessCards, EntryHero } from '@/features/home';

export function HomePage() {
  return (
    <div className="space-y-5">
      <EntryHero />
      <AccessCards />
    </div>
  );
}
