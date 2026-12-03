import type { Language } from '@/types';

/**
 * Texts specific to the offline feature. The short "Online" / "Offline" labels stay
 * in the shared dictionaries (`network.*` keys) so they are never duplicated.
 */
export interface NetworkStatusStrings {
  onlineDetail: string;
  offlineDetail: string;
  limitation: string;
}

export const NETWORK_STATUS_STRINGS: Record<Language, NetworkStatusStrings> = {
  en: {
    onlineDetail: 'Your browser reports a network connection.',
    offlineDetail: 'Your browser reports that there is no network.',
    limitation: 'This does not check that the internet or a server can actually be reached.',
  },
  fr: {
    onlineDetail: 'Votre navigateur détecte une connexion réseau.',
    offlineDetail: "Votre navigateur indique qu'il n'y a pas de réseau.",
    limitation: "Cela ne vérifie pas qu'Internet ou un serveur soit réellement joignable.",
  },
};
