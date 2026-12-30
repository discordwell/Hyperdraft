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
};

type N = { readonly n: number };
/** What a gamble holds, either way: any of the run's verbs. */
type Uses = readonly Use[];
const RUNGS: Readonly<Record<Sold, string>> = { common: "a White collar card", uncommon: "an Executive card", rare: "an Owner card" };
const VALUE: Readonly<Record<Sold, number>> = { common: 7, uncommon: 12, rare: 20 };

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
  better: verb<N, MeetHands>({ run: (c, p) => c.better(p.n), can: (look, _p, t) => look.deck.some((c) => t.more(c.id, c.level)), words: (p) => `${p.n === 2 ? "Two" : p.n} lines of your list, drawn by lot, get better`, worth: (p) => 5 * p.n }),
  signs: verb<{ readonly who: string }, MeetHands>({ run: (c, p) => c.signs(p.who), words: (p) => `${inSentence(p.who)} signs and can come along`, worth: (p) => (PEOPLE[p.who]?.rung === "white" ? 8 : 14) }),
  quits: verb<{ readonly who: string }, MeetHands>({ run: (c, p) => c.quits(p.who), can: (look, p) => hisPeople(look).includes(p.who), words: (p) => `${inSentence(p.who)} goes home`, worth: () => -9 }),
  strip: verb<{ readonly id: string }, MeetHands>({ run: (c, p) => c.strip(p.id), can: (look, p) => look.artifacts.includes(p.id), words: (p, t) => `Lose the ${t.name(p.id)}`, worth: () => -6, needs: (p) => [{ part: "artifacts", id: p.id }] }),
  owed: verb<N & { readonly by: string }, MeetHands>({ run: (c, p) => c.later({ by: p.by, n: p.n }), words: (p) => `Get $${p.n} once the boss of this city has signed`, worth: (p) => p.n * 0.2, needs: () => [{ part: "gold" }] }),
  fee: verb<N & { readonly by: string; readonly fights: number }, MeetHands>({ run: (c, p) => c.later({ by: p.by, n: -p.n, left: p.fights }), words: (p) => `Pay $${p.n} after each of your next ${p.fights} fights`, worth: (p) => -p.n * p.fights * 0.25, needs: () => [{ part: "gold" }] }),
  purse: verb<{ readonly from: number; readonly to: number }, MeetHands>({ run: (c, p) => c.purse(p.from, p.to), words: (p) => `Get $${p.from} to $${p.to}`, worth: (p) => (p.from + p.to) / 8, needs: () => [{ part: "gold" }] }),
  roam: verb<{}, MeetHands>({ run: (c) => c.roam(), words: () => "Your next stop can be on any street", worth: () => 5 }),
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
  better(n) {
    for (const c of some(w.die("encounter"), w.s.deck.filter((x) => w.book.tongue.more(x.id, x.level)), n)) {
      c.level++;
      w.s.tally.upgraded++;
      came(w)?.better.push(c.uid);
      w.tell({ e: "card", what: "upgraded", uid: c.uid, id: c.id, level: c.level });
    }
  },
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
  // The stop is from now on where that fight was: whoever signs there has a lawn on the map as after any other.
  office(group) {
    const here = w.s.path.at(-1);
    w.s.chart = { stops: w.s.chart.stops.map((x) => (x.id === here ? { ...x, group } : x)) };
    w.meet("fight", group);
  },
});

/** After a won fight what was agreed on comes or goes, and the page after the fight says so. */
export function settles(w: Doing<Mine>, boss: boolean): void {
  const { own } = w.s;
  own.settled = own.later.filter((x) => x.left !== undefined || boss).map(({ by, n }) => {
    const paid = n < 0 ? -Math.min(-n, w.s.gold) : n;
    if (paid < 0) w.spend("events", -paid);
    else w.earn(paid);
    return { by, n: paid };
  });
  own.later = own.later.flatMap((x) => (x.left === undefined ? (boss ? [] : [x]) : x.left > 1 ? [{ ...x, left: x.left - 1 }] : []));
}
