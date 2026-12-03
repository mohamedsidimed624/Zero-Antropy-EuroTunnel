/**
 * The five events of a crossing, in the order they happen.
 *
 * Contract owner: Developer 2 (UI/UX & Traversal).
 * `familyBreak` is the hand-off point to the family game (Developer 3).
 */
export type TraversalEventType =
  | 'turbulence'
  | 'enterTunnel'
  | 'ukControl'
  | 'returnFrance'
  | 'familyBreak';
