import { tx } from "../types";
import type { Text, Visual } from "../types";

export const alt: Record<Visual, Text> = {
  fr: tx("Trois bandes verticales : bleu, blanc, rouge.", "Three vertical stripes: blue, white, red."),
  gb: tx("Fond bleu, avec des croix rouges et blanches, certaines en diagonale.", "Blue field with red and white crosses, including diagonal crosses."),
  jp: tx("Grand disque rouge au centre d’un fond blanc.", "A large red disc in the centre of a white field."),
  ca: tx("Une feuille d’érable rouge au centre, encadrée de deux bandes rouges.", "A red maple leaf in the centre with red bands on either side."),
  ie: tx("Trois bandes verticales : vert, blanc, orange.", "Three vertical stripes: green, white, orange."),
  it: tx("Trois bandes verticales : vert, blanc, rouge.", "Three vertical stripes: green, white, red."),
  de: tx("Trois bandes horizontales : noire, rouge et or.", "Three horizontal stripes: black, red and gold."),
  se: tx("Une croix nordique jaune sur fond bleu.", "A yellow Nordic cross on a blue field."),
  eiffel: tx("Une haute tour métallique triangulaire à quatre pieds, avec plusieurs étages.", "A tall triangular iron tower on four legs, with several platforms."),
  westminster: tx("Une tour carrée, avec un cadran d’horloge et une pointe, dépasse d’un palais.", "A square clock tower with a pointed roof rises out of a palace."),
  arc: tx("Un arc monumental de pierre avec une grande ouverture centrale et une façade rectangulaire.", "A monumental stone arch with one large opening and a rectangular façade."),
  stones: tx("De grandes pierres dressées forment une structure. Certaines portent un linteau.", "Standing stones form a structure. Some support a horizontal lintel."),
  pisa: tx("Un clocher cylindrique à arcades penche sur le côté.", "A cylindrical bell tower with arcades leans to the side."),
  pyramid: tx("Un très grand monument à base carrée et à quatre faces triangulaires.", "A very large structure with a square base and four triangular sides."),
};
