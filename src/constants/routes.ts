/** Every URL of the app. Use these constants instead of hard-coded paths. */
export const ROUTES = {
  home: '/',
  traversal: '/traversal',
  familyBreak: '/family-break',
  familyMaze: '/maze',
  familyQuiz: '/quiz',
  familyTrain: '/train',
  networkStatus: '/network-status',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
