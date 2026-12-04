import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

import TunnelGame from './TunnelGame';

/** Route adapter (/train): Shuttle Rush with a way back to the family break. The game itself is in French. */
export function TrainGamePage() {
  const { language } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-4">
      <button
        type="button"
        className="mb-3 rounded-lg border border-current/20 px-4 py-2 text-sm font-semibold"
        onClick={() => void navigate(ROUTES.familyBreak)}
      >
        ← {language === 'fr' ? 'Pause en famille' : 'Family break'}
      </button>
      {/* Tall on phones; 16/9 from the sm breakpoint up. */}
      <TunnelGame className="h-[70vh] sm:h-auto" />
    </div>
  );
}
