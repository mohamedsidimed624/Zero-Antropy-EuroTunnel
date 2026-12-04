import { useLanguage } from '@/features/language';
import { DEMO_INNOVATIONS, InnovationCard } from '@/features/museum';

import { SectionHeading } from './SectionHeading';

export function CollectionsSection({ id }: { id: string }) {
  const { t } = useLanguage();

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby="home-museum-title"
      className="scroll-mt-32 outline-none md:scroll-mt-24"
    >
      <SectionHeading
        id="home-museum-title"
        eyebrow={t('home.museum.eyebrow')}
        title={t('home.museum.title')}
        description={t('home.museum.description')}
      />
      <div className="grid gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-[1.4fr_1fr_1fr]">
        {DEMO_INNOVATIONS.map((innovation, index) => (
          <InnovationCard
            key={innovation.id}
            innovation={innovation}
            featured={index === 0}
            className={index === 0 ? 'md:col-span-2 lg:col-span-1' : 'lg:pt-16'}
          />
        ))}
      </div>
    </section>
  );
}
