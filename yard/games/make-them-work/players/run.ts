// The two players of a whole run. In a fight one looks a day ahead with one plan in mind, and the other three days with five (think.ts). Between
// fights they choose as the kit's two do (packages/run/src/players.ts); what the kit knows nothing of is here: they put on
// whatever they find, and seat whoever does most for the row.

import type { Act, Pilots, Player, RunState, Use } from "../../../packages/run/src/index.ts";
import { lookOf, pilotsOf } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { book, game } from "../content/index.ts";
import { finds, slotOf } from "../content/gear.ts";
import { CHAIRS, type ChairsAct } from "../fight/along.ts";
import { CARDS } from "../fight/cards.ts";
import { ALL, whoOf } from "../fight/joins.ts";
import type { Does } from "../fight/people.ts";
import { PEOPLE } from "../fight/people.ts";
import type { Fight } from "../fight/rules.ts";
import { POWER, SAVES, WAYS } from "./table.ts";
import { EXPERT, NEWCOMER, type Sight, think } from "./think.ts";

type S = RunState<Mine>;
const { places: _, ...plain } = book as typeof book & { readonly places?: unknown };
export const kit = pilotsOf<Mine>(plain as typeof book, { legal: (s) => game.rules.legal(s).filter((a) => a.do !== "dress" && a.do !== "chairs") });

/** What somebody is worth on a chair: whoever hands over most by what lies on the table, then whoever makes others work, then whoever fills it. */
const LIKES: Readonly<Partial<Record<Does, number>>> = { perEmail: 6, emailsPerCall: 6, perHead: 5, perCall: 4, perDay: 3, next: 4, again2: 3.5, again: 3, lift: 3, emails: 2.5, push: 2, callsToWork: 2, cans: 2.5, callsToEmails: 2, calls: 1.5, gate: 4, sends: 4, cover: 3.5, double: 4, assists: 4, replies: 3, recruits: 3, copies: 4.5, saysno: 3.5, mails: 4, counts: 3, same: 3, interim: 3, cut: 2.5, early: 2, knocks: 1.5 };
const liked = (who: string, along: readonly string[]): number => (LIKES[PEOPLE[who]!.does] ?? 1) - (along.includes(who) ? 2.6 : 0);
/** Whoever fills the table sits first, and whoever sets others off last. */
const ORDER: Readonly<Partial<Record<Does, number>>> = { emails: 0, calls: 0, push: 0, lift: 0, cans: 0, callsToEmails: 1, interns: 1, strike: 2, next: 2, perHead: 2, perEmail: 3, perCall: 3, emailsPerCall: 3, cut: 0, mails: 0, replies: 0, copies: 4, again: 4, again2: 4, callsToWork: 4 };
const place = (who: string): number => ORDER[PEOPLE[who]!.does] ?? 2;

/** How somebody chooses who is not the test player himself (players/people.ts): whom he likes, how many of his people he takes at the most where they are cards, and how he takes cards. */
export type How = { readonly likes?: (who: string) => number; readonly most?: number; readonly least?: number; readonly cards?: (offered: readonly string[], s: S) => string | null };
function joins(s: S, how: How): string {
  const [ask] = s.asks, has = s.deck.flatMap((c) => whoOf(c.id) ?? []), like = (who: string): number => (how.likes?.(who) ?? LIKES[PEOPLE[who]!.does] ?? 1) - 1.3 * has.filter((x) => x === who).length;
  if (ask?.ask !== "joins" || has.length >= (how.most ?? 8)) return "done";
  const best = [...ask.from].sort((a, b) => like(b) - like(a))[0]!;
  return like(best) >= (how.least ?? 2) ? `join:${best}` : "done";
}
function seats(s: S, never: ReadonlySet<string>, round: Round | null, how: How): string {
  const [ask] = s.asks, { along } = s.own, acts = game.rules.legal(s), like = (who: string, all: readonly string[]): number => (how.likes === undefined ? liked(who, all) : how.likes(who) - (all.includes(who) ? 2.6 : 0)) + (all.includes(who) ? 0 : who === round?.who ? 10 : round?.mates.includes(who) === true ? 5 : 0);
  if (ask?.ask !== "chairs") return "done";
  const best = ask.from.filter((who) => !never.has(who)).sort((a, b) => like(b, along) - like(a, along))[0];
  if (best !== undefined) {
    const at = along.length < CHAIRS ? along.filter((x) => place(x) <= place(best)).length : along.map((x, i) => [like(x, along.toSpliced(i, 1)), i] as const).sort((a, b) => a[0] - b[0])[0]![1];
    if (along.length < CHAIRS || like(best, along) > like(along[at]!, along.toSpliced(at, 1))) return `come:${best}@${at}`;
  }
  const wrong = along.findIndex((x, i) => i > 0 && place(x) < place(along[i - 1]!));
  const key = wrong > 0 ? `move:${wrong}@${wrong - 1}` : "done";
  return acts.some((a) => a.key === key) ? key : "done";
}

/** What the test player goes by between the fights. `over`: so much better than the average of the list a card has to be, for what it keeps out of the hand is as good as that. `kin`: what each other card of its kind adds, up to three. */
export const TASTE = { over: 0.5, kin: 0.4, twice: 1, way: true };
/** Whom a run is built round, who sits beside them, and the cards that go with them, by kind or by name. `way`: whoever builds it knows what cards are worth in such a list (table.ts `WAYS`), and not only in any. */
export type Round = { readonly who: string; readonly mates: readonly string[]; readonly cards: readonly string[]; readonly way?: keyof typeof WAYS };
const things = (deck: S["deck"]): S["deck"] => deck.filter((c) => whoOf(c.id) === null);
const savesIn = (round: Round | null) => (id: string, level: number): number => ((round?.way === undefined ? undefined : WAYS[round.way][id]) ?? SAVES[id])?.[level > 0 ? 1 : 0] ?? 0;
function points(id: string, level: number, deck: S["deck"], round: Round | null): number {
  const saves = savesIn(round), { build } = CARDS[id]!, kin = things(deck).filter((c) => CARDS[c.id]!.build === build).length;
  return saves(id, level) + (round !== null && (round.cards.includes(id) || round.cards.includes(build)) ? 8 : 0) + Math.min(3, kin) * TASTE.kin - (deck.filter((c) => c.id === id).length > 1 ? TASTE.twice : 0);
}
/** Takes, buys, underlines, crosses off and leaves cards by that; null where no card is in question. `most`: of how many kinds at the most, for a count of what one kind alone is worth. */
function cards(s: S, most: number, never: ReadonlySet<string>, round: Round | null): string | null {
  const kinds = new Set(s.deck.map((c) => ALL[c.id]!.build).filter((b) => b !== "starter")), fits = (id: string): boolean => !never.has(id) && (kinds.size < most || kinds.has(CARDS[id]!.build));
  const acts = game.rules.legal(s), [ask] = s.asks, saves = savesIn(round), n = things(s.deck).length, mean = things(s.deck).reduce((k, c) => k + saves(c.id, c.level), 0) / Math.max(1, n);
  if (ask?.ask === "offer" && ask.cards !== null) {
    const [best] = ask.cards.filter((c) => fits(c.id)).map((c) => [points(c.id, c.level, s.deck, round), `card:${c.id}`] as const).sort((a, b) => b[0] - a[0]);
    return best !== undefined && best[0] > mean + TASTE.over ? best[1] : "pass";
  }
  if (ask?.ask === "pick") {
    const from = acts.flatMap((a) => (a.do === "pick" ? [s.deck.find((c) => c.uid === a.uid)!] : []));
    // Somebody of his is seldom crossed off, and underlined they begin on the second step: worth about half of what they are worth.
    const of = (c: S["deck"][number]): number => ((who) => who === null ? (ask.why === "remove" ? -saves(c.id, c.level) : ask.why === "upgrade" ? saves(c.id, 1) - saves(c.id, c.level) : saves(c.id, c.level)) : ask.why === "remove" ? -50 : (POWER[who] ?? 2) * (ask.why === "upgrade" ? 0.5 : 1))(whoOf(c.id));
    return `pick:${from.reduce((x, y) => (of(y) > of(x) ? y : x)).uid}`;
  }
  if (ask === undefined && s.place.at === "shop") {
    // Each purchase by what it does to the average of the list, for a dollar.
    const { shelf } = s.place, worst = Math.min(...things(s.deck).map((c) => saves(c.id, c.level))), off = acts.find((a) => a.key === "remove");
    const buys = shelf.cards.filter((c) => fits(c.id) && acts.some((a) => a.key === `buy:${c.id}`)).map((c) => [(points(c.id, c.level, s.deck, round) - mean - TASTE.over) / (n + 1) / Math.max(1, c.price), `buy:${c.id}`] as const);
    const [best] = [...buys, ...(off === undefined || n < 6 ? [] : [[(mean - worst) / (n - 1) / Math.max(1, shelf.removal ?? 25), "remove"] as const])].sort((a, b) => b[0] - a[0]);
    return best !== undefined && best[0] > 0 ? best[1] : "leave";
  }
  return null;
}
/** Into an apartment only with somebody to lead there and patience to spare: with one person on the list it ended every seventh run on Hard in the first act. */
function way(s: S): string | null {
  if (s.place.at !== "chart" || s.asks.length > 0 || !TASTE.way) return null;
  const his = s.deck.filter((c) => whoOf(c.id) !== null).length, goes = game.rules.legal(s).flatMap((a) => (a.do === "go" ? [[a.key, s.chart.stops.find((x) => x.id === a.stop)?.kind ?? ""] as const] : []));
  const ready = his >= 3 && s.health >= 0.7 * s.healthMax, others = goes.filter(([, kind]) => kind !== "hard");
  if (ready || others.length === 0 || others.length === goes.length) return null;
  const order = s.health * 2 >= s.healthMax ? ["fight", "shop", "unknown", "rest"] : ["rest", "shop", "unknown", "fight"], at = (kind: string): number => ((i) => (i < 0 ? 2 : i))(order.indexOf(kind));
  return [...others].sort((a, b) => at(a[1]) - at(b[1]))[0]![0];
}

/** How often somebody who does not reckon presses their luck: as long as it is this likely to go well. */
const LIKELY = 60;
/**
 * At a random encounter. Whoever knows takes what is worth most by the verbs, as long as it is worth something, and whoever sees it for the
 * first time the first thing there is.
 */
function encounter(s: S, knows: boolean): string {
  const o = game.rules.observe(s), page = "at" in o.page && o.page.at === "encounter" ? o.page : null, look = lookOf(book, s);
  if (page === null || page.done !== null) return "leave";
  const open = page.options.filter((x) => x.shut === null), luck = (uses: readonly Use[]): number => Math.min(100, ...uses.flatMap((u) => (u.v === "chance" ? [Number(u["of"])] : [])));
  if (!knows) return ((x) => (x === undefined ? "leave" : `choose:${x.id}`))(open.find((x) => page.id !== "voice" || luck(x.gives) >= LIKELY));
  // Whoever has three along already would send one of them home.
  const worth = (u: Use): number => (u.v === "signs" && s.own.along.length >= CHAIRS ? 3 : book.tongue.worth([u], look));
  const best = open.map((x) => [[...x.pays, ...x.gives].reduce((n, u) => n + worth(u), 0), x.id] as const).sort((a, b) => b[0] - a[0])[0];
  return best === undefined || best[0] <= page.leaves.reduce((n, u) => n + worth(u), 0) ? "leave" : `choose:${best[1]}`;
}

/** Whom he likes and how many of them he takes, by the counts of table.ts: whoever asks for a player without saying how gets this one. */
export const HOW: How = { likes: (who) => POWER[who] ?? 1, most: 8, least: 2 };
export const whole = (player: Player<Mine>, sight: Sight, kinds: number | null, never: ReadonlySet<string> = new Set(), round: Round | null = null, how: How = HOW): Player<Mine> => {
  // The plan of the turn, and the state it goes on from: a card that draws makes it look anew.
  let plan: readonly string[] = [], hand = "";
  return (s: S) => {
    const [ask] = s.asks;
    // Of two finds for one place the first stays on.
    if (ask?.ask === "gear") return ((on) => ((id) => (id === undefined ? "done" : `wear:${id}`))(finds(ask, s.own.bag).find((id) => !on.some((x) => slotOf(x) === slotOf(id)))))(s.artifacts.map((x) => x.id).filter((id) => id === ask.found || ask.more?.includes(id) === true));
    if (ask?.ask === "chairs") return seats(s, never, round, how);
    if (ask?.ask === "joins") return joins(s, how);
    if (ask?.ask === "offer" && ask.cards !== null && how.cards !== undefined) return how.cards(ask.cards.map((c) => c.id), s) ?? "pass";
    if (s.place.at === "encounter" && ask === undefined) return encounter(s, kinds !== null);
    if (s.place.at !== "fight" || ask !== undefined) return (kinds === null ? null : (cards(s, kinds, never, round) ?? way(s))) ?? player(s);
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
/** The one who knows, who never takes these cards and never takes these people along: what one of them is worth is how much less is won without. */
export const without = (never: ReadonlySet<string>) => (seed: number): Player<Mine> => whole(kit.knows(seed), EXPERT, Infinity, never);
/** Either of them, who has nobody relocated: what that is worth is how much less is won so. */
export const still: Pilots<Mine> = { looks: (seed) => whole(kit.looks(seed), { ...NEWCOMER, still: true }, null), knows: (seed) => whole(kit.knows(seed), { ...EXPERT, still: true }, Infinity) };
/** The one who knows, whose run is built round one person, who is never sent home, and who does without these others. */
export const builtOn = (round: Round, never: ReadonlySet<string>) => (seed: number): Player<Mine> => whole(kit.knows(seed), EXPERT, Infinity, never, round);
export type { ChairsAct };
