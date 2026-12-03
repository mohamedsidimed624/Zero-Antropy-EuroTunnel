import { MapPinOff } from 'lucide-react';
import { Link } from 'react-router';

import { PlaceholderPanel } from '@/components/shared';
import { buttonStyles } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <PlaceholderPanel
      icon={MapPinOff}
      title={t('notFound.title')}
      description={t('notFound.description')}
    >
      <Link to={ROUTES.home} className={buttonStyles()}>
        {t('common.backHome')}
      </Link>
    </PlaceholderPanel>
  );
}
