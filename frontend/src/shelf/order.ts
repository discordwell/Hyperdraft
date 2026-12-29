/**
 * How the roguelikes stand on the front page: the best and most polished large, in this order, and after them a tail of
 * small ones, the newest at its end. A game that is in neither list is new: small, and last.
 *
 * owner 2026-12-24: "I think that you should sort of figure out which games are really good, which ones are the most
 * polished, and those should sort of be at the top and then a bit of a long tail"; and of three that came that day: "They
 * should be smaller near the end because I haven't had as much chance to play them."
 */
// Santa Claude stands first over Christmas: his link goes around, and who comes from it looks for him (2026-12-25).
const LARGE = ['santa', 'last-train', 'four-dollars', 'mothlight', 'beast', 'viviston', 'only-skating'];
const SMALL = ['delve', 'pelagic', 'moult', 'broadside', 'put-it-down', 'make-them-work'];

const place = (list: readonly string[], id: string): number => list.indexOf(id) + 1 || Infinity;

/** The games as the page lays them. While none of the large ones is there, all of them are large. */
export function ranked<G extends { readonly id: string }>(games: readonly G[]): { large: readonly G[]; small: readonly G[] } {
  const by = (list: readonly string[], of: readonly G[]) => [...of].sort((a, b) => place(list, a.id) - place(list, b.id));
  const large = by(LARGE, games.filter((g) => LARGE.includes(g.id)));
  return large.length === 0 ? { large: games, small: [] } : { large, small: by(SMALL, games.filter((g) => !LARGE.includes(g.id))) };
}
