import { TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

import { Button, buttonStyles, Card } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

function describeError(error: unknown): string | undefined {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`;
  if (error instanceof Error) return error.message;
  return undefined;
}

/**
 * Error boundary of the router. Used at two levels (see router.tsx):
 * inside the layout for page errors, and as a last resort if the layout itself crashes.
 */
export function RouteErrorPage() {
  const error = useRouteError();
  const { t } = useLanguage();
  const details = describeError(error);

  useEffect(() => {
    console.error('[router] Unhandled error', error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card className="flex flex-col items-center gap-4 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-warning/10 text-warning">
          <TriangleAlert className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">{t('error.title')}</h1>
        <p className="text-fg-muted">{t('error.description')}</p>
        {import.meta.env.DEV && details && (
          <pre className="w-full overflow-x-auto rounded-lg bg-fg/5 p-3 text-left text-xs">
            {details}
          </pre>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()}>{t('error.reload')}</Button>
          <Link to={ROUTES.home} className={buttonStyles({ variant: 'secondary' })}>
            {t('common.backHome')}
          </Link>
        </div>
      </Card>
    </div>
  );
}
