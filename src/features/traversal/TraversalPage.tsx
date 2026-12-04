import { useTheme } from '@/contexts/theme';
import { FamilyGame } from '@/features/family-game';
import { useLanguage } from '@/features/language';

import { TUNNEL_ACTIVITIES } from './games/tunnelActivities';
import { TraversalExperience } from './TraversalExperience';

/** Entry point of the traversal feature (route: /traversal). */
export function TraversalPage() {
  const { language } = useLanguage();
  const { theme } = useTheme();

  return (
    <TraversalExperience
      activities={TUNNEL_ACTIVITIES}
      familyBreak={(close) => <FamilyGame language={language} theme={theme} onExit={close} />}
    />
  );
}
