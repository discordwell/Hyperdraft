/** What a move would do, drawn over the board, may show a drawing something it does not know (Jadelight Ranger, whose strength hangs on
 * hidden cards, emptied the draft's page for as long as it was held; the critic, 2026-12-24). The move that a drawing tripped over
 * is not shown ahead again. It can still be made. */
let drawn: string | null = null;
const never = new Set<string>();

/** The move whose picture lies over the board now, or none. */
export const foreseen = (move: string | null): void => { drawn = move; };
export const isShown = (move: string): boolean => !never.has(move);
/** A drawing tripped. Whether it was over what a move would do: then the board as it is can be drawn. */
export function tripped(): boolean {
  if (drawn === null) return false;
  never.add(drawn);
  drawn = null;
  return true;
}
