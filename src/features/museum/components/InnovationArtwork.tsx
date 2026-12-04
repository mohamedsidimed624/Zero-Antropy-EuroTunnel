import type { InnovationCategory } from '../types';

const DRAWINGS: Record<InnovationCategory, string> = {
  mobility:
    'M20 150h200M45 150V90c0-30 30-45 75-45s75 15 75 45v60M70 80h100v30H70zM75 132h14M151 132h14M80 150l-22 28M160 150l22 28',
  health: 'M20 100h55l16-40 28 84 24-64 14 20h63M120 20a78 78 0 1 1-.1 0',
  energy:
    'M120 55a40 40 0 1 1-.1 0M120 15v22M120 153v22M40 95h22M178 95h22M64 39l16 16M160 135l16 16M64 151l16-16M160 55l16-16',
};

/** Offline-friendly line drawing used when an innovation has no picture. */
export function InnovationArtwork({ category }: { category: InnovationCategory }) {
  return (
    <svg
      viewBox="0 0 240 190"
      className="h-full w-full text-sky-200/80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={DRAWINGS[category]} />
    </svg>
  );
}
