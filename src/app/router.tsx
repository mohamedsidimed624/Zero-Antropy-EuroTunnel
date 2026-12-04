
import { FamilyBreakPage } from "../features/family-game/FamilyBreakPage";
import { FamilyQuiz } from "@/features/language/family-quiz/FamilyQuiz";
import { createBrowserRouter } from 'react-router';

import { AppLayout } from '@/components/layout';
import { PageLoader } from '@/components/shared';
import { ROUTES } from '@/constants';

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
          {
  path: ROUTES.familyBreak,
  Component: FamilyBreakPage,
},
          { index: true, Component: HomePage },
          {
  path: "quiz",
  element: (
    <FamilyQuiz
      language="fr"
      theme="dark"
      onExit={() => window.location.assign("/")}
    />
  ),
},
          {
            path: ROUTES.traversal,
            lazy: {
              Component: async () => (await import('@/features/traversal')).TraversalPage,
            },
          },
          {
 path: "maze",
  lazy: {
    Component: async () => {
      const { FamilyGame } = await import(
        "../features/family-game/index"
      );

      return function FamilyGamePage() {
        return (
          <FamilyGame
            language="fr"
            theme="dark"
            onExit={() => window.location.assign("/")}
          />
        );
      };
    },
  },
},
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]);
