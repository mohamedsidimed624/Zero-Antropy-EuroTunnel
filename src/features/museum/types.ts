import type { LucideIcon } from 'lucide-react';

import type { TranslationKey } from '@/features/language';

export type InnovationCategory = 'mobility' | 'health' | 'energy';

/** One exhibit of the museum (2006–2046). Texts are translation keys. */
export interface Innovation {
  id: string;
  year: number;
  category: InnovationCategory;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  /** Optional picture served by the app itself; a drawing per category is used otherwise. */
  image?: string;
  /** Detail page. Leave empty until the route really exists. */
  href?: string;
  /** Placeholder content, shown with a visible "demo" label. */
  isDemo?: boolean;
}

export type MuseumSpaceId = 'guidedTours' | 'thematicRooms' | 'innovations' | 'exhibitions';

/** Entry point of a future area of the museum. */
export interface MuseumSpace {
  id: MuseumSpaceId;
  icon: LucideIcon;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  /** Set it once the route exists: the entry then becomes a link. */
  to?: string;
}
