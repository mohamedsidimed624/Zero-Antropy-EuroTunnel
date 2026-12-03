import { useCallback } from 'react';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

import { FamilyGame } from './FamilyGame';

/** Route adapter (/family-break): wires the app language and navigation into the game's props. */
export function FamilyGamePage() {
  const { language } = useLanguage();
  const navigate = useNavigate();

  const handleExit = useCallback(() => {
    void navigate(ROUTES.home);
  }, [navigate]);

  return <FamilyGame language={language} onExit={handleExit} />;
}
