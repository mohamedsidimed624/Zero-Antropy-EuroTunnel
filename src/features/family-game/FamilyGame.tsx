import { ArrowLeft, Gamepad2 } from 'lucide-react';

import { PlaceholderPanel } from '@/components/shared';
import { Button } from '@/components/ui';
import type { FamilyGameProps } from '@/types';

import { FAMILY_GAME_STRINGS } from './data/strings';

/**
 * Entry component of the family game. Depends only on its props (shared contract),
 * so it can be rendered by the /family-break route or by the traversal `familyBreak` event.
 * Placeholder: the game itself is built on feature/family-game.
 */
export function FamilyGame({ language, onExit }: FamilyGameProps) {
  const strings = FAMILY_GAME_STRINGS[language];

  return (
    <PlaceholderPanel
      icon={Gamepad2}
      badge={strings.comingSoon}
      title={strings.title}
      description={strings.description}
    >
      <Button variant="secondary" onClick={onExit}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        {strings.exit}
      </Button>
    </PlaceholderPanel>
  );
}
