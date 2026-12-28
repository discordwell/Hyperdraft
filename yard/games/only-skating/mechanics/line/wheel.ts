// No Brakes, the wheel under her board that never stops (docs/yard/only-skating/round.md): the kind of trick she starts a turn with
// doesn't go stale that turn. The second of that kind counts twice, the third three times, and so on, whichever card it is; so a
// small deck of tricks that draw goes round, each time for more, until she lands it. Every other kind goes stale as it always
// does (`stale.ts`), and so does what outlasts the fight.
//
// The owner, 2026-12-27: "It's fun to hit big combos and chunk through enemies but you have to earn it."
//
// All of it is reckoned from one list, the tricks of this turn in the order she played them (`LineState.turnTricks`). A trick
// that happens again is the one play it repeats, and one that counts for nothing (hushed, heckled, refused) is no play: it
// goes stale as any trick does, or two free ones would go round on a heckled turn for ever.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../packages/core/src/index.ts";
import type { Kind, LineCard, LineState, WheelView } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { holds } from "./bar.ts";
import { trickKind } from "./cardop.ts";
import { partDid } from "./parts.ts";
import { KIND_WORD, NTH, numberWord } from "./say.ts";

const tricksOf = (s: Pick<LineState, "turnTricks">): NonNullable<LineState["turnTricks"]> => s.turnTricks ?? [];
/** How often a trick of this kind counts, played now. */
const nextOf = (s: LineState, kind: Kind | null): number => 1 + tricksOf(s).filter((x) => x.kind === kind).length;

/**
 * How often a card counts if she plays it now, or null for one that goes stale as ever. Before her first trick of the turn
 * any trick could be the one, so none of them is stale.
 */
export function upTo(es: EncSim, s: LineState, uid: CardUid): number | null {
  if (!holds(es, "no_brakes")) return null;
  const kind = trickKind(es, s, uid), first = tricksOf(s)[0];
  return kind === null || (first !== undefined && first.kind !== kind) ? null : nextOf(s, kind);
}

/** She plays a card: a trick of the turn is noted, and where it is of the turn's kind and she has done it since the last round began, it closes one. Which round of the turn that was, or null. */
export function rollsOn(es: EncSim, s: LineState, uid: CardUid): number | null {
  const kind = holds(es, "no_brakes") ? trickKind(es, s, uid) : null;
  if (kind === null) return null;
  const { rounds } = roundsOf(s);
  s.turnTricks = [...tricksOf(s), { uid: uid as number, kind }];
  const now = roundsOf(s).rounds;
  if (now > rounds) emitMech(es, LINE, LINE_EV.round, now, undefined, { card: uid });
  const n = s.turnTricks[0]!.kind === kind ? nextOf(s, kind) - 1 : 1;
  if (n > 1) partDid(es, "no_brakes", n);
  return now > rounds ? now : null;
}

/** The rounds she has closed this turn, and the cards of the last: a round is every trick since a card's last time, and the next begins with the card that closed it. */
function roundsOf(s: Pick<LineState, "turnTricks">): Pick<WheelView, "rounds" | "round"> {
  const all = tricksOf(s), at = new Map<number, number>();
  let rounds = 0, round: readonly number[] = [];
  all.forEach(({ uid, kind }, i) => {
    const was = kind === all[0]!.kind ? at.get(uid) : undefined;
    if (was !== undefined) {
      rounds += 1;
      round = all.slice(was, i).map((x) => x.uid);
      at.clear();
    }
    at.set(uid, i);
  });
  return { rounds, round };
}

/** The rounds that lie in a line, for its landing: those of her other turns on it too, and not those of a card that stayed from a landing. */
export const roundsIn = (cards: readonly LineCard[]): number => cards.filter((c) => c.round !== undefined && c.kept !== true).length;

/** The wheel as the page has it, or null without the part. */
export function wheelNow(es: EncSim, s: LineState): WheelView | null {
  if (!holds(es, "no_brakes")) return null;
  const kind = tricksOf(s)[0]?.kind ?? null;
  return { kind, next: kind === null ? 1 : nextOf(s, kind), ...roundsOf(s) };
}

// ---- what it says ----------------------------------------------------------------------------------------------------------

/** "Once", "twice", "three times". */
const timesSaid = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${numberWord(n)} times`);
/** "Third", "12th": which of them it is. */
const nthSaid = (n: number): string => NTH[n] ?? `${n}${/1[1-3]$/.test(String(n)) ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

/** What stands under the pointer over the wheel. */
export function wheelSays({ kind, next, rounds }: Omit<WheelView, "round">): string {
  if (kind === null) return "Your first trick this turn says which kind.";
  return `This turn it's ${KIND_WORD[kind].many}. The next one counts ${timesSaid(next)}.${rounds === 0 ? "" : ` It has gone round ${timesSaid(rounds)}.`}`;
}
/** What stands under the pointer over a card of her hand that counts more than once. */
export const upSays = (wheel: Pick<WheelView, "kind"> | null, n: number): string => (wheel?.kind == null ? "" : `The ${nthSaid(n)} ${KIND_WORD[wheel.kind].one} this turn. It counts ${timesSaid(n)}.`);
/** A round closes. */
export const roundTold = (n: number): string => (n === 1 ? "No Brakes: it goes round." : `No Brakes: it goes round for the ${nthSaid(n)} time.`);
