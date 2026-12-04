/**
 * Steps of a crossing, in the order they happen.
 *
 * The five challenge events are `turbulence`, `enterTunnel`, `ukCheck` (British control),
 * `frenchReturn` and `familyBreak`; `departure` and `exitTunnel` complete the timeline.
 *
 * Contract owner: Developer 2 (UI/UX & Traversal). Runtime list and bus: `@/features/events`.
 * `familyBreak` is the hand-off point to the family game (Developer 3).
 */
export type TraversalEventType =
  | 'departure'
  | 'turbulence'
  | 'enterTunnel'
  | 'familyBreak'
  | 'exitTunnel'
  | 'ukCheck'
  | 'frenchReturn';
