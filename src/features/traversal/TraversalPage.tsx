import { TUNNEL_ACTIVITIES } from './games/tunnelActivities';
import { TraversalExperience } from './TraversalExperience';

/** Entry point of the traversal feature (route: /traversal). */
export function TraversalPage() {
  return <TraversalExperience activities={TUNNEL_ACTIVITIES} />;
}
