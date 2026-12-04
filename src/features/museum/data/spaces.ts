import { DoorOpen, GalleryVerticalEnd, Gem, Route } from 'lucide-react';

import type { MuseumSpace } from '../types';

export const MUSEUM_SPACES: readonly MuseumSpace[] = [
  {
    id: 'guidedTours',
    icon: Route,
    titleKey: 'museum.space.guidedTours.title',
    descriptionKey: 'museum.space.guidedTours.description',
  },
  {
    id: 'thematicRooms',
    icon: DoorOpen,
    titleKey: 'museum.space.thematicRooms.title',
    descriptionKey: 'museum.space.thematicRooms.description',
  },
  {
    id: 'innovations',
    icon: Gem,
    titleKey: 'museum.space.innovations.title',
    descriptionKey: 'museum.space.innovations.description',
  },
  {
    id: 'exhibitions',
    icon: GalleryVerticalEnd,
    titleKey: 'museum.space.exhibitions.title',
    descriptionKey: 'museum.space.exhibitions.description',
  },
];
