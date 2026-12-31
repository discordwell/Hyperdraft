// Whoever plays a fight for the counts: a turn is some cards and then END TURN or OVERTIME, and every player weighs the same plans by
// what the row alone would make of the days after it. How many plans are kept and how many days are looked at makes one a newcomer and another an expert.

import { whoOf } from "../fight/joins.ts";
import { words } from "../content/words.ts";
import { FIGHT_VERBS, inAnyOrder } from "../fight/cards.ts";
import { type Does, ME, PEOPLE } from "../fight/people.ts";
import { type Do, type Fight, HOME, apply, cardOf, clone, freeSeats, lastWords, legal, manyOf, stoodOver, weeksAfter } from "../fight/rules.ts";

export type Sight = {
  /** How many plans go on after each card, and how many days are looked at. */
  readonly beam: number; readonly deep: number;
  /** The most cards and presses in one turn. */
  readonly long?: number;
  /** Has nobody relocated: to count what that is worth. */
  readonly still?: boolean;
  /**
   * A lost fight counts what is left up there as one that still stands does. Without it a last boss with ten thousand hours is worth more to him lost than standing (`left(x) / 4` against `left(x) / 2`), and he gives himself up
   * (30 December 2026). Whoever knows the game is still counted without it, or all counts of whole runs before that day would be of somebody else: with it he wins some 14 of 100 more on Hard.
   */
  readonly fair?: boolean;
  /** Counts what is left in days of his own row and not in hours, and so wants to live: nearest to somebody who reads what each act would do (doors.ts `reads`). */
  readonly lives?: boolean;
};
export const EXPERT: Sight = { beam: 5, deep: 3 }, NEWCOMER: Sight = { beam: 1, deep: 1 };

const left = (f: Fight): number => [...f.room, ...f.lift].reduce((n, m) => n + (m.top === true ? 1 : 0.6) * (m.free + (manyOf(m) - 1) * m.week) + weeksAfter(m), 0);
/** A plain day's worth of his own hands, for a day whose cards nobody knows. */
function hands(f: Fight): void {
  f.desk[0].shrug += 8;
  const m = f.room.find((p) => p.id === f.aim[0]);
  // The card of the day before is one more to play, and for nothing.
  if (m !== undefined) m.free = Math.max(1, m.free - 10 - 9 * (f.stands.tomorrow ?? 0));
  // Of a day's energy two go for cards that cost some.
  if ((f.stands.micro ?? 0) > 0) for (let i = 0; i < 2; i++) stoodOver(f);
}
/**
 * Looks over the wall of a Head of No for the days ahead: it is only there until the row is large enough. By what gets over it today nobody of his was worth a seat, one alone hands over
 * less than it holds, and whoever knows the game sat there for eleven days without setting anybody down (30 December 2026).
 */
function overTheWall(f: Fight): void {
  if ([...f.room, ...f.lift].some((m) => PEOPLE[m.who]!.does === "saysno")) f.desk[1].shrug = Math.max(0, f.desk[1].shrug - 100);
}
export function worth(f: Fight, deep: number, { lives = false, fair = false }: Pick<Sight, "lives" | "fair"> = {}): number {
  /** What his row hands over in a day, as the last one had it that was looked at. */
  let day = 1;
  const val = (x: Fight, off: number): number => lives ? (x.over === "won" ? 1000 - 25 * off + 4 * x.patience : x.over === "lost" ? -1000 + 40 * off : 4 * x.patience - 60 * Math.log2(1 + left(x) / day)) : (x.over === "won" ? 1000 - 25 * off + 2 * x.patience : x.over === "lost" ? -600 + 40 * off - left(x) / (fair ? 2 : 4) : 1.5 * x.patience - left(x) / 2 + 60);
  if (f.over !== null) return val(f, 0);
  let best = -Infinity, at = f;
  for (let d = 1; d <= deep; d++) {
    const x = clone(at);
    overTheWall(x);
    hands(x);
    const night = apply(clone(x), "ot"), had = left(x);
    day = Math.max(day, had - left(night));
    best = Math.max(best, val(night, d));
    if (night.over === "won") return best;
    at = apply(x, "end");
    if (at.over !== null) return Math.max(best, val(at, d));
  }
  return Math.max(best, val(at, deep));
}

/** Whose job hangs on who sits beside them, or begins at the left. */
const BESIDE: ReadonlySet<Does> = new Set<Does>(["again", "again2", "callsToWork", "next", "same"]);
/** The rows worth a look: one of those anywhere, and anybody else next to one of them, or first, or last. Of two who change places one goes. */
function seats(f: Fight, a: Extract<Do, { kind: "seat" }>): boolean {
  // Nobody is sent home while there is a seat for whoever comes, but by Exit Interview, for the work.
  if (a.to === HOME) return lastWords(f) || (freeSeats(f) < 1 && lowest(f, a.at));
  const row = f.crew.some((m) => m.id === a.at) ? f.crew : f.room, i = row.findIndex((m) => m.id === a.at);
  if (a.to === i - 1 && row[a.to]!.top !== true && !((f.stands.moves ?? 0) > 0)) return false;
  if (BESIDE.has(PEOPLE[row[i]!.who]!.does)) return true;
  // With Relocation Package out it is for whom they outdo there, and the next place does.
  if (row === f.crew && (f.stands.moves ?? 0) > 0 && a.to === (i === row.length - 1 ? i - 1 : i + 1)) return true;
  const rest = row.toSpliced(i, 1);
  if (row === f.crew && (a.to === 0 || a.to === row.length - 1)) return true;
  return [rest[a.to - 1], rest[a.to], rest[a.to + 1]].some((m) => m !== undefined && BESIDE.has(PEOPLE[m.who]!.does));
}

/** Whom one would send home in a full row: one of the four on the lowest steps. */
const lowest = (f: Fight, id: number): boolean => f.crew.filter((m) => m.who !== ME).sort((a, b) => a.step - b.step).slice(0, 4).some((m) => m.id === id);
/** The places worth a look for somebody who is a card: any for one of those, and for anybody else beside one of them, or first, or last. */
const places = (f: Fight, who: string, to: number): boolean => BESIDE.has(PEOPLE[who]!.does) || to === 0 || to === f.crew.length || [f.crew[to - 1], f.crew[to], f.crew[to + 1]].some((m) => m !== undefined && BESIDE.has(PEOPLE[m.who]!.does));

/** What an energy of tomorrow's is worth to him, on the scale of `worth`: no card is played in the days he looks at. */
const ENERGY = 5;
/** What there is of tomorrow that the row alone does not tell: with Same Time Tomorrow out the last cards of today are there again, for nothing, and with Referral Bonus out there is energy for whoever has signed today, and for some two more. */
const kept = (f: Fight): number => (f.last ?? []).reduce((n, uid) => n + ((c) => words.face(c.id, c.level).does.reduce((k, u) => k + Math.max(0, (FIGHT_VERBS as unknown as Readonly<Record<string, { worth(p: unknown): number }>>)[u.v]?.worth(u) ?? 0), 0))(cardOf(f, uid)) * 0.4, 0) + ENERGY * (f.stands.referral ?? 0) * ((f.signed ?? 0) + Math.min(2, f.room.length + f.lift.length - 1));
/** Whoever is sent home is missed for longer than three days tell, but where the fight is won by it. */
const MISSED = 10, WINS = 900;
/** The keys of the best turn it finds, its end the last of them. */
export function think(now: Fight, sight: Sight): readonly string[] {
  const { beam, deep, long = 8, still = false } = sight;
  // He looks at the days after this one himself, and nobody has to look at tomorrow for him in each of his plans.
  const was: Fight = { ...now, peeks: { lot: false } };
  const judge = (x: Fight): readonly [number, string] => ["end", "ot"].map((k) => [worth(apply(clone(x), k), deep, sight), k] as const).reduce((a, b) => (b[0] > a[0] ? b : a));
  type Plan = { readonly f: Fight; readonly keys: readonly string[]; readonly v: number };
  const [v0, k0] = judge(was);
  let best = { v: v0, keys: [k0] as readonly string[] }, front: readonly Plan[] = [{ f: was, keys: [], v: v0 }];
  for (let i = 0; i < long && front.length > 0; i++) {
    const next: Plan[] = [];
    for (const p of front) {
      const seen = new Set<string>();
      for (const a of legal(p.f)) {
        if (a.kind === "end" || a.kind === "overtime" || (a.kind === "sit" && p.keys.includes("sit"))) continue;
        if (a.kind === "seat" && (still || !seats(p.f, a))) continue;
        if (a.kind === "aim" && p.keys.at(-1)?.startsWith("aim") === true) continue;
        if (a.kind === "play") {
          const c = cardOf(p.f, a.uid), who = whoOf(c.id);
          if (who !== null && (a.b === null ? !places(p.f, who, a.a!) : !lowest(p.f, a.b))) continue;
          // Two in either order are one play.
          if (who === null && a.b !== null && inAnyOrder(c.id) && a.a! > a.b) continue;
          const same = `${c.id}+${c.level}:${a.a}:${a.b}`;
          if (seen.has(same)) continue;
          seen.add(same);
        }
        const f = apply(clone(p.f), a.key), keys = [...p.keys, a.key];
        if (f.over !== null) {
          const v = worth(f, deep, sight);
          if (v > best.v) best = { v, keys };
          continue;
        }
        const [plain, k] = judge(f), home = keys.filter((x) => x.endsWith(`:${HOME}`)).length, v = plain + kept(f) - (plain > WINS ? 0 : MISSED * home);
        if (v > best.v) best = { v, keys: [...keys, k] };
        next.push({ f, keys, v });
      }
    }
    const got = new Set<string>(), all = next.sort((a, b) => b.v - a.v).filter((n) => ((same) => !got.has(same) && got.add(same).size > 0)(n.v.toFixed(2) + n.f.hand.length));
    // What stays on the table pays with what is done after it: whoever has more than one plan in mind follows one of those too, though it is behind as yet.
    const lays = beam > 1 ? all.slice(beam).find((n) => n.f.stays.length > was.stays.length) : undefined;
    front = lays === undefined ? all.slice(0, beam) : [...all.slice(0, beam), lays];
  }
  return best.keys;
}

/** Who goes first where a whole row is sent home: whoever fills the table, then whoever has others work, then whoever hands over. */
const HOMEWARD: Readonly<Partial<Record<Does, number>>> = { calls: 0, emails: 0, push: 0, lift: 0, shrug: 0, callsToEmails: 0.5, callsToWork: 1, again: 1, again2: 1, fullboat: 1, crunch: 1 };
/** A win that costs no more than this is not looked for any further, and one that costs more than an evening does is none. */
const CHEAP = 2, DEAR = 8;
/** So many states at the most, and one in which a thousand jobs were done counts for many: a full row that sets itself off takes the hundredfold of a small one. */
const MOST_LOOKED = 6000;
const free = (f: Fight): number => left(f) - f.patience / 100;
/** What is left up there of the room as it stands, and after everybody of his has gone home where Exit Interview is out, in the better of two orders. */
function couldBe(f: Fight): number {
  if (f.over !== null || !lastWords(f)) return free(f);
  let least = free(f);
  for (const order of [(m: Fight["crew"][number]) => HOMEWARD[PEOPLE[m.who]!.does] ?? 2, () => 0]) {
    let x = clone(f);
    for (const m of x.crew.filter((q) => q.who !== ME).sort((a, b) => order(a) - order(b))) {
      if (x.over !== null) return x.over === "won" ? -1 : least;
      if (x.crew.some((q) => q.id === m.id)) x = apply(x, `seat:${m.id}:${HOME}`);
    }
    if (x.over === "won") return -1;
    least = Math.min(least, free(x));
  }
  return least;
}
/**
 * The keys that win the fight today before either button is pressed, or null where it finds none: what somebody who reads looks for once their row stands. `think` weighs days to come and never found that a row
 * sent home one after the other wins a room before its first evening, as three of six players did all run long (31 December 2026).
 */
export function byDay(now: Fight, beam = 6, long = 22): readonly string[] | null {
  type Way = { readonly f: Fight; readonly keys: readonly string[]; readonly v: number };
  const was: Fight = { ...now, peeks: { lot: false } };
  // With Doug on his feet and with Doug sitting: what he does himself costs patience, and nobody who reads pays it for a win that is there without him.
  let front: readonly Way[] = [{ f: was, keys: [], v: couldBe(was) }, { f: apply(clone(was), "sit"), keys: ["sit"], v: couldBe(was) }];
  let looked = 0, won: Way | undefined;
  for (let i = 0; i < long && front.length > 0 && looked < MOST_LOOKED; i++) {
    const next: Way[] = [];
    for (const p of front) {
      const seen = new Set<string>();
      for (const a of legal(p.f)) {
        if (a.kind === "end" || a.kind === "overtime" || a.kind === "sit" || (a.kind === "aim" && p.keys.at(-1)?.startsWith("aim") === true)) continue;
        if (a.kind === "seat" && !seats(p.f, a)) continue;
        if (a.kind === "play") {
          const c = cardOf(p.f, a.uid), who = whoOf(c.id), same = `${c.id}+${c.level}:${a.a}:${a.b}`;
          if (seen.has(same) || (who !== null && (a.b === null ? !places(p.f, who, a.a!) : !lowest(p.f, a.b)))) continue;
          seen.add(same);
        }
        const f = apply(clone(p.f), a.key), keys = [...p.keys, a.key];
        looked += 1 + f.works / 40;
        if (looked > MOST_LOOKED) break;
        if (f.over === "won" && f.patience > (won?.f.patience ?? now.patience - DEAR - 1)) won = { f, keys, v: 0 };
        // What a day of the row would make of it tells a step, a call or a seat apart that hands nothing over by itself.
        if (f.over === null) next.push({ f, keys, v: couldBe(f) + 0.3 * ((x) => (x.over === "won" ? 0 : left(x)))(apply(clone(f), "end")) });
      }
    }
    if (won !== undefined && won.f.patience >= now.patience - CHEAP) break;
    const got = new Set<string>();
    front = next.sort((a, b) => a.v - b.v).filter(({ f, v }) => ((same) => !got.has(same) && got.add(same).size > 0)(`${v.toFixed(1)}:${f.hand.length}:${f.energy}`)).slice(0, beam);
  }
  return won?.keys ?? null;
}
