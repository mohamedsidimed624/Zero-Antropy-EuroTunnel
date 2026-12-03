import { TrainFront } from 'lucide-react';

import { PlaceholderPanel } from '@/components/shared';
import { useLanguage } from '@/features/language';

/**
 * Entry point of the traversal feature (route: /traversal).
 * Placeholder: the timeline and the five crossing events are built on feature/ui-traversal.
 */
export function TraversalPage() {
  const { t } = useLanguage();

  return (
    <PlaceholderPanel
      icon={TrainFront}
      badge={t('common.comingSoon')}
      title={t('traversal.title')}
      description={t('traversal.placeholder')}
    />
  );
}
