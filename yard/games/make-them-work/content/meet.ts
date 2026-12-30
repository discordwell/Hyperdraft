// What can come of a random encounter beside what the run's own verbs do: a gamble with its odds, somebody who signs or goes
// home, money that comes or goes later, a street of his own choice. The stories are events.ts.

import type { Doing, Look, Sold, Use } from "../../../packages/run/src/index.ts";
import { pick, some, verb, whole } from "../../../packages/run/src/index.ts";
import { canCome } from "../fight/door.ts";
import { cardOfWho, hisPeople, whoOf } from "../fight/joins.ts";
import { PEOPLE, inSentence } from "../fight/people.ts";
import { findAny } from "./gear.ts";
import type { Mine } from "./index.ts";

/** Money that is still to come or to go. `by`: the encounter it was agreed in; `left`: after so many fights more; absent, once this city's boss has signed. */
export type Later = { readonly by: string; readonly n: number; readonly left?: number };

/** What a number of the fight's rules is that an encounter can bend for his next fight alone. */
export type Soon = "early" | "ready" | "cans" | "energy";
/** Somebody of his who is away for so many fights more, and comes back better. */
export type Away = { readonly id: string; readonly level: number; readonly left: number };

/** What still comes after each of his next fights, so much after each: cards drawn by lot, or lines of his list that get better. `by`: the encounter it was agreed in. */
export type Due = { readonly by: string; readonly gives: "card" | "better"; readonly each: readonly number[] };
/** What of it came with the last fight, by the cards' ids. */
export type Got = { readonly gives: Due["gives"]; readonly ids: readonly string[] };

/** What these verbs act with. */
export type MeetHands = {
  /** Whether a chance of so many in a hundred comes true. */
  falls(percent: number): boolean;
  /** Something to wear he does not have. */
  find(): void;
  any(rarity: Sold): void;
  better(n: number): void;
  signs(who: string): void;
  quits(who: string): void;
  strip(id: string): void;
  later(what: Later): void;
  purse(from: number, to: number): void;
  roam(): void;
  office(group: string): void;
  /** Bends his next fight. */
  soon(rule: Soon, n: number): void;
  lends(who: string, fights: number): void;
  /** That office stays shut, and there is a bed in it. */
  shuts(stop: string): void;
  /** A line he has crossed off is on his list again, a step better. */
  back(uid: string): void;
  due(what: Due): void;
};

type N = { readonly n: number };
/** What a gamble holds, either way: any of the run's verbs. */
type Uses = readonly Use[];
const RUNGS: Readonly<Record<Sold, string>> = { common: "a White collar card", uncommon: "an Executive card", rare: "an Owner card" };
const SOON: Readonly<Record<Soon, (n: number) => string>> = {
  early: (n) => `Draw ${n} more ${n === 1 ? "card" : "cards"} on the first day of your next fight`, ready: (n) => `Begin your next fight shrugging off ${n}`,
  cans: (n) => `In your next fight everybody has ${n === 1 ? "one more can" : `${n} more cans`} on the first day`, energy: (n) => `In your next fight you have ${n} more energy every day`,
};
const SOON_WORTH: Readonly<Record<Soon, number>> = { early: 3, ready: 0.6, cans: 10, energy: 14 };
const NUMBERS: Readonly<Record<number, string>> = { 2: "Two", 3: "Three" };
const VALUE: Readonly<Record<Sold, number>> = { common: 7, uncommon: 12, rare: 20 };

/** How a list of numbers is said: "a line, then 2, then 3". */
export const dueSays = ({ gives, each }: Pick<Due, "gives" | "each">): string =>
  gives === "card" ? `After ${each.length === 1 ? "your next fight" : `each of your next ${each.length} fights`} you get a White collar card, already underlined, drawn by lot`
    : each.length === 1 ? `After your next fight ${each[0] === 1 ? "a line of your list gets" : `${each[0]} lines of your list get`} better, drawn by lot`
    : `After each of your next ${each.length} fights lines of your list get better, drawn by lot: ${each.slice(0, -1).join(", ")} and then ${each.at(-1)}`;

export const MEET_VERBS = {
  chance: verb<{ readonly of: number; readonly win: Uses; readonly lose: Uses }, MeetHands>({
    run: (c, p, t) => t.run(c, c.falls(p.of) ? p.win : p.lose),
    can: (look, p, t) => t.can([...p.win, ...p.lose], look),
    words: (p, t) => `${p.of}%: ${t.words(p.win)} ${100 - p.of}%: ${p.lose.length === 0 ? "Nothing" : t.words(p.lose).replace(/\.$/, "")}`,
    worth: (p, look, t) => (p.of * t.worth(p.win, look) + (100 - p.of) * t.worth(p.lose, look)) / 100,
    inner: (p) => [...p.win, ...p.lose],
  }),
  find: verb<{}, MeetHands>({ run: (c) => c.find(), words: () => "Get something to wear", worth: () => 8, needs: () => [{ part: "artifacts" }] }),
  any: verb<{ readonly rarity: Sold }, MeetHands>({ run: (c, p) => c.any(p.rarity), words: (p) => `Get ${RUNGS[p.rarity]}, drawn by lot`, worth: (p) => VALUE[p.rarity] }),
  better: verb<N, MeetHands>({ run: (c, p) => c.better(p.n), can: (look, _p, t) => look.deck.some((c) => t.more(c.id, c.level)), words: (p) => `${NUMBERS[p.n] ?? p.n} lines of your list, drawn by lot, get better`, worth: (p) => 5 * p.n }),
  signs: verb<{ readonly who: string; /** So many alike. */ readonly n?: number }, MeetHands>({
    run(c, p) {
      for (let i = 0; i < (p.n ?? 1); i++) c.signs(p.who);
    },
    words: (p) => ((p.n ?? 1) > 1 ? `${p.n} ${PEOPLE[p.who]?.name ?? ""}s sign and go onto your list` : `${inSentence(p.who)} signs and goes onto your list`), worth: (p) => (PEOPLE[p.who]?.rung === "white" ? 8 : 14),
  }),
  back: verb<{ readonly uid: string; readonly id: string; readonly level: number }, MeetHands>({ run: (c, p) => c.back(p.uid), words: (p, t) => `${t.name(p.id)} comes back onto your list, and better`, worth: () => 12 }),
  due: verb<Due, MeetHands>({ run: (c, { by, gives, each }) => c.due({ by, gives, each }), words: (p) => dueSays(p), worth: (p) => p.each.reduce((n, x) => n + x, 0) * (p.gives === "card" ? 6 : 4) }),
  quits: verb<{ readonly who: string }, MeetHands>({ run: (c, p) => c.quits(p.who), can: (look, p) => hisPeople(look).includes(p.who), words: (p) => `${inSentence(p.who)} goes home`, worth: () => -9 }),
  strip: verb<{ readonly id: string }, MeetHands>({ run: (c, p) => c.strip(p.id), can: (look, p) => look.artifacts.includes(p.id), words: (p, t) => `Lose the ${t.name(p.id)}`, worth: () => -6, needs: (p) => [{ part: "artifacts", id: p.id }] }),
  owed: verb<N & { readonly by: string }, MeetHands>({ run: (c, p) => c.later({ by: p.by, n: p.n }), words: (p) => `Get $${p.n} once the boss of this city has signed`, worth: (p) => p.n * 0.2, needs: () => [{ part: "gold" }] }),
  fee: verb<N & { readonly by: string; readonly fights: number }, MeetHands>({ run: (c, p) => c.later({ by: p.by, n: -p.n, left: p.fights }), words: (p) => `Pay $${p.n} after each of your next ${p.fights} fights`, worth: (p) => -p.n * p.fights * 0.25, needs: () => [{ part: "gold" }] }),
  purse: verb<{ readonly from: number; readonly to: number }, MeetHands>({ run: (c, p) => c.purse(p.from, p.to), words: (p) => `Get $${p.from} to $${p.to}`, worth: (p) => (p.from + p.to) / 8, needs: () => [{ part: "gold" }] }),
  roam: verb<{}, MeetHands>({ run: (c) => c.roam(), words: () => "Your next stop can be on any street", worth: () => 5 }),
  soon: verb<{ readonly rule: Soon; readonly n: number }, MeetHands>({ run: (c, p) => c.soon(p.rule, p.n), words: (p) => SOON[p.rule](p.n), worth: (p) => p.n * SOON_WORTH[p.rule] }),
  lends: verb<{ readonly who: string; readonly fights: number }, MeetHands>({ run: (c, p) => c.lends(p.who, p.fights), can: (look, p) => hisPeople(look).includes(p.who), words: (p) => `${inSentence(p.who)} is away for ${p.fights} fights, and comes back better`, worth: () => 4 }),
  shuts: verb<{ readonly stop: string }, MeetHands>({ run: (c, p) => c.shuts(p.stop), words: () => "That office stays shut, and there is a bed in it", worth: () => 5 }),
  /** What a share would bring if he got out now: nothing happens by it. */
  paper: verb<N, MeetHands>({ run: () => undefined, words: (p) => `It is worth $${p.n}`, worth: (p) => p.n * 0.17 }),
  office: verb<{ readonly group: string }, MeetHands>({ run: (c, p) => c.office(p.group), words: () => "A fight, now", worth: () => -5, needs: () => [{ rank: "fight" }] }),
};

/** Asks who of these comes along. `asked` counts the pages, so that whoever asks him has words of their own. */
export function asks(w: Doing<Mine>, from: readonly string[]): void {
  w.s.own.asked++;
  w.ask(w.s.own.people === "cards" ? { ask: "joins", from } : { ask: "chairs", from, came: null });
}
/** What the encounter he is in keeps of what came of it, for its page. */
const came = (w: Doing<Mine>): { lost: boolean; readonly better: string[]; got?: number } | null => (w.s.place.at === "encounter" ? w.s.place.done : null);

export const meetHands = (w: Doing<Mine>): MeetHands => ({
  falls(percent) {
    const true_ = w.die("encounter")() * 100 < percent, done = came(w);
    if (done !== null) done.lost = !true_;
    return true_;
  },
  find: () => findAny(w),
  any: (rarity) => w.addCard(pick(w.die("rewards"), Object.keys(w.book.cards).filter((id) => w.book.cards[id]!.rarity === rarity)), 0, false),
  better: (n) => void betters(w, n),
  signs(who) {
    w.s.own.signed.push(who);
    // He has chosen them already: where his people are cards no page asks a second time (a player by hand, 2026-12-29).
    if (w.s.own.people === "cards") return void (canCome(who) && w.addCard(cardOfWho(who), 0, false));
    if (canCome(who)) asks(w, [who]);
  },
  quits(who) {
    const card = w.s.deck.find((c) => whoOf(c.id) === who);
    if (card !== undefined) w.part(card);
    else w.s.own.along = w.s.own.along.toSpliced(w.s.own.along.indexOf(who), 1);
  },
  strip: (id) => void (w.s.artifacts = w.s.artifacts.filter((x) => x.id !== id)),
  later: (what) => void w.s.own.later.push(what),
  purse(from, to) {
    const n = whole(w.die("encounter"), from, to), done = came(w);
    if (done !== null) done.got = n;
    w.earn(n);
  },
  roam: () => void (w.s.own.roams = true),
  soon: (rule, n) => void (w.s.own.soon = { ...w.s.own.soon, [rule]: (w.s.own.soon[rule] ?? 0) + n }),
  lends(who, fights) {
    const card = w.s.deck.find((c) => whoOf(c.id) === who && c.level === 0) ?? w.s.deck.find((c) => whoOf(c.id) === who);
    if (card === undefined) return;
    // They are away and not got rid of: no line of the list is crossed out for it.
    w.s.deck = w.s.deck.filter((c) => c.uid !== card.uid);
    w.tell({ e: "card", what: "removed", ...card });
    w.s.own.away.push({ id: card.id, level: card.level, left: fights });
  },
  back(uid) {
    const line = w.s.own.crossed.find((c) => c.uid === uid);
    if (line === undefined) return;
    w.s.own.crossed = w.s.own.crossed.filter((c) => c !== line);
    w.addCard(line.id, w.book.tongue.more(line.id, line.level) ? line.level + 1 : line.level, false);
  },
  due: (what) => void w.s.own.due.push(what),
  shuts: (stop) => void (w.s.chart = { stops: w.s.chart.stops.map(({ group, ...x }) => (x.id === stop ? { ...x, kind: "rest" as const } : { ...x, ...(group === undefined ? {} : { group }) })) }),
  // The stop is from now on where that fight was: whoever signs there has a lawn on the map as after any other.
  office(group) {
    const here = w.s.path.at(-1);
    w.s.chart = { stops: w.s.chart.stops.map((x) => (x.id === here ? { ...x, group } : x)) };
    w.meet("fight", group);
  },
});

/** So many lines of his list, drawn by lot, get better: which. */
function betters(w: Doing<Mine>, n: number): readonly string[] {
  const which = some(w.die("encounter"), w.s.deck.filter((x) => w.book.tongue.more(x.id, x.level)), n);
  for (const c of which) {
    c.level++;
    w.s.tally.upgraded++;
    came(w)?.better.push(c.uid);
    w.tell({ e: "card", what: "upgraded", uid: c.uid, id: c.id, level: c.level });
  }
  return which.map((c) => c.id);
}
/** A White collar card he does not have, drawn by lot and already better: which. */
function another(w: Doing<Mine>): string {
  const all = Object.keys(w.book.cards).filter((x) => w.book.cards[x]!.rarity === "common" && whoOf(x) === null), anew = all.filter((x) => !w.s.deck.some((c) => c.id === x)), id = pick(w.die("rewards"), anew.length > 0 ? anew : all);
  w.addCard(id, w.book.tongue.more(id, 0) ? 1 : 0, false);
  return id;
}

/** After a won fight what was agreed on comes or goes, and the page after the fight says so. `more`: so many lines get better besides, for this fight. */
export function settles(w: Doing<Mine>, boss: boolean, more = 0): void {
  const { own } = w.s;
  // What was meant for one fight is over with it, and whoever was away for so many is back.
  own.soon = {};
  own.back = own.away.filter((x) => x.left <= 1).map((x) => x.id);
  for (const x of own.away) if (x.left <= 1) w.addCard(x.id, w.book.tongue.more(x.id, x.level) ? x.level + 1 : x.level, false);
  own.away = own.away.flatMap((x) => (x.left <= 1 ? [] : [{ ...x, left: x.left - 1 }]));
  own.got = own.due.map(({ gives, each: [n = 0] }) => ({ gives, ids: gives === "better" ? betters(w, n) : Array.from({ length: n }, () => another(w)) }));
  if (more > 0) own.got.push({ gives: "better", ids: betters(w, more) });
  own.due = own.due.flatMap((x) => (x.each.length > 1 ? [{ ...x, each: x.each.slice(1) }] : []));
  own.settled = own.later.filter((x) => x.left !== undefined || boss).map(({ by, n }) => {
    const paid = n < 0 ? -Math.min(-n, w.s.gold) : n;
    if (paid < 0) w.spend("events", -paid);
    else w.earn(paid);
    return { by, n: paid };
  });
  own.later = own.later.flatMap((x) => (x.left === undefined ? (boss ? [] : [x]) : x.left > 1 ? [{ ...x, left: x.left - 1 }] : []));
}
