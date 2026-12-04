import { useCallback } from 'react';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants';
import { useTheme } from '@/contexts/theme';
import { useLanguage } from '@/features/language';

import { FamilyQuiz } from './FamilyQuiz';

/** Route adapter (/quiz): wires the app language, theme and navigation into the quiz's props. */
export function FamilyQuizPage() {
  const { language } = useLanguage();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const handleExit = useCallback(() => {
    void navigate(ROUTES.home);
  }, [navigate]);

  return <FamilyQuiz language={language} theme={theme} onExit={handleExit} />;
}
