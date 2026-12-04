import { useContext } from 'react';
import { TraversalContext, type TraversalContextValue } from '../features/traversal/TraversalProvider';

/** Accès à l'état de la traversée (étape, progression, simulation...). */
export function useTraversal(): TraversalContextValue {
  const ctx = useContext(TraversalContext);
  if (!ctx) throw new Error('useTraversal doit être utilisé dans <TraversalProvider>.');
  return ctx;
}
