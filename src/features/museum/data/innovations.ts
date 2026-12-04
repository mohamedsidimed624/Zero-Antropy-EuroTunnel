import type { Innovation } from '../types';

/** DEMO DATA ONLY: layout examples, not historical facts. Replace with the real exhibits. */
export const DEMO_INNOVATIONS: readonly Innovation[] = [
  {
    id: 'demo-mobility',
    year: 2006,
    category: 'mobility',
    titleKey: 'museum.demo.mobility.title',
    descriptionKey: 'museum.demo.mobility.description',
    isDemo: true,
  },
  {
    id: 'demo-health',
    year: 2026,
    category: 'health',
    titleKey: 'museum.demo.health.title',
    descriptionKey: 'museum.demo.health.description',
    isDemo: true,
  },
  {
    id: 'demo-energy',
    year: 2046,
    category: 'energy',
    titleKey: 'museum.demo.energy.title',
    descriptionKey: 'museum.demo.energy.description',
    isDemo: true,
  },
];
