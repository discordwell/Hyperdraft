// The two players of a whole run. In a fight one looks a day ahead with one plan in mind, and the other three days with five (think.ts). Between
// fights they choose as the kit's two do (packages/run/src/players.ts); what the kit knows nothing of is here: they put on
// whatever they find, and seat whoever does most for the row.

import type { Act, Pilots, Player, RunState } from "../../../packages/run/src/index.ts";
import { pilotsOf } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { book, game } from "../content/index.ts";
import { CHAIRS, type ChairsAct } from "../fight/along.ts";
import { CARDS } from "../fight/cards.ts";
import type { Does } from "../fight/people.ts";
import { PEOPLE } from "../fight/people.ts";
import type { Fight } from "../fight/rules.ts";
import { EXPERT, NEWCOMER, type Sight, think } from "./think.ts";

type S = RunState<Mine>;
const { places: _, ...plain } = book as typeof book & { readonly places?: unknown };
const kit = pilotsOf<Mine>(plain as typeof book, { legal: (s) => game.rules.legal(s).filter((a) => a.do !== "dress" && a.do !== "chairs") });

/** What somebody is worth on a chair: whoever hands over most by what lies on the table, then whoever makes others work, then whoever fills it. */
const LIKES: Readonly<Partial<Record<Does, number>>> = { perEmail: 6, emailsPerCall: 6, perHead: 5, perCall: 4, again2: 3.5, again: 3, lift: 3, emails: 2.5, push: 2, callsToWork: 2, cans: 2.5, callsToEmails: 2, calls: 1.5 };
const like = (who: string, along: readonly string[]): number => (LIKES[PEOPLE[who]!.does] ?? 1) - (along.includes(who) ? 2.6 : 0);
/** Whoever fills the table sits first, and whoever sets others off last. */
const ORDER: Readonly<Partial<Record<Does, number>>> = { emails: 0, calls: 0, push: 0, lift: 0, cans: 0, callsToEmails: 1, interns: 1, strike: 2, perHead: 2, perEmail: 3, perCall: 3, emailsPerCall: 3, again: 4, again2: 4, callsToWork: 4 };
const place = (who: string): number => ORDER[PEOPLE[who]!.does] ?? 2;

function seats(s: S): string {
  const [ask] = s.asks, { along } = s.own, acts = game.rules.legal(s);
  if (ask?.ask !== "chairs") return "done";
  const best = [...ask.from].sort((a, b) => like(b, along) - like(a, along))[0];
  if (best !== undefined) {
    const at = along.length < CHAIRS ? along.filter((x) => place(x) <= place(best)).length : along.map((x, i) => [like(x, along.toSpliced(i, 1)), i] as const).sort((a, b) => a[0] - b[0])[0]![1];
    if (along.length < CHAIRS || like(best, along) > like(along[at]!, along.toSpliced(at, 1))) return `come:${best}@${at}`;
  }
  const wrong = along.findIndex((x, i) => i > 0 && place(x) < place(along[i - 1]!));
  const key = wrong > 0 ? `move:${wrong}@${wrong - 1}` : "done";
  return acts.some((a) => a.key === key) ? key : "done";
}

/**
 * What a card is worth to whoever has played a while: how much more often the decks with it won (players' counts of 27 December, in points
 * of a hundred), more with others of its kind, and less the more cards there are to draw it from.
 */
const POINTS: Readonly<Record<string, number>> = {
  everybody: 8, copier: 9, archive: 5, conference: 4, readout: 3, ooo: -3, team: 7, carpool: 4, meeting: 4, gossip: 4, openplan: 5, quick: 7, nightshift: 5, everyone: 5, noclocks: 4, alarm: 0,
  agency: 5, firstday: 6, welcome: 3, offer: 3, allhands: 0, titles: 5, fasttrack: 3, month: 4, sametitle: 2, demotion: 1,
  hedge: 4, recycling: 4, sowhat: 4, sleepin: 4, headcount: 5, wedding: 5, friends: 4, letgo: 3, party: 5, treadmill: 4, sleepwalk: 4, snooze: 3, dayoff: 4, openbar: 5, attic: 3, bookcase: 4, passwords: 5, overqualified: 4, cake: 5, options: 5,
  groupchat: 4, parking: 4, olympics: 4, seating: 5, trophy: 5, urgent: 4, voicemail: 3, unsubscribe: 4, thread: 5, inboxzero: 4, receipts: 4,
};
const LEAST = 4, THIN = 14;
function points(id: string, level: number, deck: S["deck"]): number {
  const { build } = CARDS[id]!, kin = deck.filter((c) => CARDS[c.id]!.build === build).length;
  return (POINTS[id] ?? -5) + 2 * level + Math.min(3, kin) * 0.8 - Math.max(0, deck.length - THIN) * 0.35 - (deck.filter((c) => c.id === id).length > 1 ? 2 : 0);
}
/** Takes, buys and leaves cards by that; null where no card is in question. `most`: of how many kinds at the most, for a count of what one kind alone is worth. */
function cards(s: S, most: number): string | null {
  const kinds = new Set(s.deck.map((c) => CARDS[c.id]!.build).filter((b) => b !== "starter")), fits = (id: string): boolean => kinds.size < most || kinds.has(CARDS[id]!.build);
  const acts = game.rules.legal(s), [ask] = s.asks;
  const best = (of: readonly { readonly key: string; readonly id: string; readonly level: number }[]): string | null => of.filter((c) => fits(c.id)).map((c) => [points(c.id, c.level, s.deck), c.key] as const).filter(([n]) => n >= LEAST).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
  if (ask?.ask === "offer" && ask.cards !== null) return best(ask.cards.map((c) => ({ key: `card:${c.id}`, ...c }))) ?? "pass";
  if (ask === undefined && s.place.at === "shop") {
    const { shelf } = s.place, buys = best(shelf.cards.filter((c) => acts.some((a) => a.key === `buy:${c.id}`)).map((c) => ({ key: `buy:${c.id}`, ...c })));
    return buys ?? (acts.some((a) => a.key === "remove") && s.deck.some((c) => CARDS[c.id]!.rarity === "starter") ? "remove" : "leave");
  }
  return null;
}

const whole = (player: Player<Mine>, sight: Sight, kinds: number | null): Player<Mine> => {
  // The plan of the turn, and the state it goes on from: a card that draws makes it look anew.
  let plan: readonly string[] = [], hand = "";
  return (s: S) => {
    const [ask] = s.asks;
    if (ask?.ask === "gear") return (game.rules.legal(s).find((a: Act<Mine>) => a.do === "wear" && a.id === ask.found) ?? { key: "done" }).key;
    if (ask?.ask === "chairs") return seats(s);
    if (s.place.at !== "fight" || ask !== undefined) return (kinds === null ? null : cards(s, kinds)) ?? player(s);
    const f = s.place.fight as Fight, now = `${s.path.at(-1)}:${f.day}:${f.hand.join(" ")}`;
    if (plan.length === 0 || now !== hand) plan = think(f, sight);
    const [key, ...rest] = plan;
    plan = rest;
    hand = key!.startsWith("play:") ? `${s.path.at(-1)}:${f.day}:${f.hand.filter((uid) => uid !== key!.split(":")[1]).join(" ")}` : now;
    return `f:${key}`;
  };
};

export const pilots: Pilots<Mine> = { looks: (seed) => whole(kit.looks(seed), NEWCOMER, null), knows: (seed) => whole(kit.knows(seed), EXPERT, Infinity) };
/** The one who knows, with cards of no more than so many kinds. */
export const keepsTo = (kinds: number) => (seed: number): Player<Mine> => whole(kit.knows(seed), EXPERT, kinds);
export type { ChairsAct };
