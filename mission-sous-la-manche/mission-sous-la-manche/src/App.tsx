import { TraversalExperience } from './features/traversal';
import { TUNNEL_ACTIVITIES } from './games/activities';

export default function App() {
  return <TraversalExperience activities={TUNNEL_ACTIVITIES} />;
}
