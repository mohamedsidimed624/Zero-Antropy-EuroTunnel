import { Languages, SunMoon, WifiOff } from 'lucide-react';

import { useLanguage } from '@/features/language';
import { MUSEUM_SPACES, MuseumSpaceList } from '@/features/museum';

import { SectionHeading } from './SectionHeading';

export function AccessSection() {
  const { t } = useLanguage();

  const available = [
    { icon: Languages, label: t('home.access.bilingual') },
    { icon: SunMoon, label: t('home.access.themes') },
    { icon: WifiOff, label: t('home.access.offline') },
  ];

  return (
    <section aria-labelledby="home-access-title" className="grid gap-x-12 lg:grid-cols-[2fr_3fr]">
      <div>
        <SectionHeading
          id="home-access-title"
          eyebrow={t('home.access.eyebrow')}
          title={t('home.access.title')}
          description={t('home.access.description')}
        />
        <ul className="mb-10 space-y-3">
          {available.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm font-medium">
              <Icon className="size-5 shrink-0 text-accent" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
      <MuseumSpaceList spaces={MUSEUM_SPACES} />
    </section>
  );
}
