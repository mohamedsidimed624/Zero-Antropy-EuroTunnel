import { Link } from 'react-router';

import { BrandMark, ThemeToggle } from '@/components/shared';
import { BRAND_NAME, ROUTES } from '@/constants';
import { LanguageSwitcher } from '@/features/language';
import { NetworkStatusIndicator } from '@/features/offline';

import { MainNav } from './MainNav';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to={ROUTES.home} className="flex items-center gap-2.5 rounded-lg">
          <BrandMark className="size-8" />
          <span className="text-sm font-bold tracking-[0.2em]">{BRAND_NAME}</span>
        </Link>

        <MainNav className="order-last -mx-1 w-full md:order-none md:mx-0 md:w-auto" />

        <div className="ml-auto flex items-center gap-1">
          <NetworkStatusIndicator />
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
