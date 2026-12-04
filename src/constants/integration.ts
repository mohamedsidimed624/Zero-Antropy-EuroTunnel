/**
 * How the Getlink module plugs into the Museum of Humanity's achievements.
 * Set at build time (see .env.example): no museum address is assumed by the code.
 */
const museumUrl: unknown = import.meta.env.VITE_MUSEUM_URL;
const hideHeader: unknown = import.meta.env.VITE_HIDE_HEADER;

export const MUSEUM_INTEGRATION = {
  /** Target of the "Back to the museum" button; `null` while the museum has no address. */
  museumUrl: typeof museumUrl === 'string' && museumUrl.trim() !== '' ? museumUrl.trim() : null,
  /** true when the museum brings its own navigation: the home page drops the Getlink header. */
  hideHeader: hideHeader === 'true',
};
