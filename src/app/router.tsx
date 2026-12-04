import { createBrowserRouter } from 'react-router';

import { AppLayout } from '@/components/layout';
import { PageLoader } from '@/components/shared';
import { ROUTES } from '@/constants';
import { NetworkStatusPage } from '@/features/offline';

import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorPage } from './pages/RouteErrorPage';

// Shared file: adding a route is a one-line change, coordinate it in your PR description.
// Feature pages are lazy-loaded so each feature ships in its own chunk.
export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    Component: AppLayout,
    // Last-resort boundary if the layout itself fails.
    ErrorBoundary: RouteErrorPage,
    // Shown while a lazy page is loaded on the very first visit (e.g. opening /traversal directly).
    HydrateFallback: PageLoader,
    children: [
      {
        // Page errors are rendered inside the layout, so the header stays usable.
        ErrorBoundary: RouteErrorPage,
        children: [
          { index: true, Component: HomePage },
          {
            path: ROUTES.traversal,
            lazy: {
              Component: async () => (await import('@/features/traversal')).TraversalPage,
            },
          },
          // Family break: the activity chooser, then one page per game.
          {
            path: ROUTES.familyBreak,
            lazy: {
              Component: async () => (await import('@/features/family-game')).FamilyBreakPage,
            },
          },
          {
            path: ROUTES.familyMaze,
            lazy: {
              Component: async () => (await import('@/features/family-game')).FamilyGamePage,
            },
          },
          {
            path: ROUTES.familyQuiz,
            lazy: {
              Component: async () => (await import('@/features/family-quiz')).FamilyQuizPage,
            },
          },
          {
            path: ROUTES.familyTrain,
            lazy: {
              Component: async () => (await import('@/features/family-game')).TrainGamePage,
            },
          },
          // Not lazy: the offline feature is already in the main bundle (used by the layout).
          { path: ROUTES.networkStatus, Component: NetworkStatusPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]);
