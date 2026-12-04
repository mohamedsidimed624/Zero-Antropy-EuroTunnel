import { AccessSection, CollectionsSection, HeroSection, JourneySection } from '@/features/home';

const MUSEUM_SECTION_ID = 'museum';

export function HomePage() {
  return (
    <div className="space-y-20 sm:space-y-28">
      <HeroSection museumId={MUSEUM_SECTION_ID} />
      <CollectionsSection id={MUSEUM_SECTION_ID} />
      <JourneySection />
      <AccessSection />
    </div>
  );
}
