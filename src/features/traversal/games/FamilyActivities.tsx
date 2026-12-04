import { useTheme } from '@/contexts/theme';
import { FamilyGame } from '@/features/family-game';
import { FamilyQuiz } from '@/features/family-quiz';
import { useLanguage } from '@/features/language';

/** The family break games, wired to the app language and theme for use inside the tunnel. */
export function ArrowPuzzleActivity({ onExit }: { onExit: () => void }) {
  const { language } = useLanguage();
  const { theme } = useTheme();
  return <FamilyGame language={language} theme={theme} onExit={onExit} />;
}

export function QuizActivity({ onExit }: { onExit: () => void }) {
  const { language } = useLanguage();
  const { theme } = useTheme();
  return <FamilyQuiz language={language} theme={theme} onExit={onExit} />;
}
