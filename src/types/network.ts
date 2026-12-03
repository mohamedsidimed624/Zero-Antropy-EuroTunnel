/**
 * Connectivity state shared across the application.
 *
 * Contract owner: Developer 1 (Offline & Architecture).
 * Produced by `useNetworkStatus()` from `@/features/offline`.
 */
export interface NetworkStatus {
  /**
   * Browser-reported connectivity (`navigator.onLine`).
   * `false` reliably means "offline"; `true` only means "a network interface is up",
   * not that the internet is reachable.
   */
  isOnline: boolean;
}
