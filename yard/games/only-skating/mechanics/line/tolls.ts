// On Hard the Receiver takes one of four things each time it has got up, and none of them twice (docs/yard/only-skating/hard-round-3.md):
// a fixed price, so much for each trick of the line that put it down, a share of the health she has, or the hit it shows, after
// which it makes no move that turn. It gets up as often as there are things, so she gives it all four in the end: what
// is hers to choose is when. It asks as her next turn starts, with her new hand in sight: until she has answered, no card is
// played and no turn ends (as with the crowd, `crowd.ts`). Block stops none of it.
//
// Whatever puts it down is met here once, as it gets up (`risen`): a landing, a card that lands in the middle of a turn,
// what a part of hers throws as she rides. The numbers are content/park-level.ts's; where a setting has none there is no question.

import type { Acts, EncSim } from "../../../../packages/core/src/index.ts";
import { emitMech, hesitate } from "../../../../packages/core/src/index.ts";
import type { LineState, Toll, TollPrice, TollView, Wants } from "../types.ts";
import { LINE, TOLLS } from "../types.ts";
import { ANSWER_FIRST, crowdAsks } from "./crowd.ts";
import { loseHealth } from "./effects.ts";
import { bailsAt } from "./fit.ts";
import { FOE_EV, foeName } from "./foes.ts";
import { atHer, growsBy, itsHit, itsParts } from "./park.ts";
import { type Terms, numberWord, ofHit, shareWord } from "./say.ts";
import { tricksOf } from "./spot-verbs.ts";

const PAYLOAD = "give:";
const tollIn = (payload: string): Toll | null => TOLLS.find((t) => payload === `${PAYLOAD}${t}`) ?? null;

/** What it hasn't had yet of the four; none where the setting asks for nothing. */
export const tollsLeft = (es: EncSim, s: LineState): readonly Toll[] => (itsParts(es)?.tolls === undefined ? [] : TOLLS.filter((t) => s.tolls?.had.includes(t) !== true));

/** What it asks for on this setting, and what its hits grow by where it is about to hit for so much; none where it asks for nothing. */
const asksOf = (es: EncSim, hit = 0): Asks | undefined => ((its) => (its?.tolls === undefined ? undefined : { ...its.tolls, grows: hit >= its.turn.most ? 0 : growsBy(es) }))(itsParts(es));

/** It has got up, out of her or from where something put it down: it will ask for that, by the tricks her line had then. */
export function risen(es: EncSim, s: LineState): void {
  if (tollsLeft(es, s).length === 0) return;
  s.tolls = { had: s.tolls?.had ?? [], due: [...(s.tolls?.due ?? []), { turn: es.enc.turn, tricks: tricksOf(s).length }] };
}

/** The time it asks for now, the first it hasn't been given anything for; null where it asks for nothing. */
const asksFor = (es: EncSim, s: LineState): { readonly tricks: number } | null => ((due) => (due !== undefined && due.turn < es.enc.turn && es.enc.outcome === null && atHer(es) !== undefined ? due : null))(s.tolls?.due[0]);
export const tollAsks = (es: EncSim, s: LineState): boolean => asksFor(es, s) !== null;

/** Why nothing else is done before one of the two who ask has been answered, or null. */
export const answerFirst = (es: EncSim, s: LineState): string | null => (crowdAsks(es, s) ? ANSWER_FIRST : tollAsks(es, s) ? GIVE_FIRST : null);
export const GIVE_FIRST = "The Receiver is up and wants something. Give it that first.";

/** What each of those it hasn't had takes with `hp` health, `maxHp` at the most, and so many tricks, and what that is a part of; where it is all she has, whether Bail Money pays. */
function prices(es: EncSim, s: LineState, tricks: number, hp: number, maxHp = es.run.maxHp): readonly TollPrice[] {
  const hit = itsHit(es, s), t = asksOf(es, hit), up = bailsAt(es, s, maxHp);
  const ends = (n: number): Pick<TollPrice, "fatal" | "stands"> => (n < hp ? { fatal: false } : up > 0 ? { fatal: false, stands: up } : { fatal: true });
  const of = (toll: Toll, { flat, trick, share, hit: part }: Terms): readonly [n: number, of: number] => (toll === "flat" ? [flat, flat] : toll === "tricks" ? [trick * tricks, tricks] : toll === "share" ? [Math.floor(hp / share), hp] : [Math.ceil(hit / part), hit]);
  return t === undefined ? [] : tollsLeft(es, s).map((toll) => ((x) => ((idle) => ({ toll, n: x[0], of: x[1], ...ends(x[0]), says: `${(idle ? IDLE : SAYS[toll])(t, x[1])}${x[0] >= hp && up > 0 ? ` ${bailWords(up)}` : ""}`, ...(idle ? { idle: true as const } : {}) }))(toll === "hit" && atHer(es)?.intent?.hesitate === true))(of(toll, t)));
}

/** A price that is all she has, where Bail Money pays. */
const bailWords = (up: number): string => `That takes all your health: Bail Money pays all your coin, and you stand up at ${up}.`;
/** Its terms, and what each of its hits grows by a turn: it decides when to give it that hit. None once it hits as hard as it ever does. */
type Asks = Terms & { readonly grows: number };
const grow = (t: Asks, wait = ""): string => (t.grows === 0 ? "It never hits harder than that." : `Each of its hits grows by ${t.grows} every turn${wait}.`);
const first = (says: string): string => says.replace(/^./, (c) => c.toUpperCase());
/** Each of the four in a sentence or two, for `n` tricks, so much health, such a hit. */
const SAYS: Readonly<Record<Toll, (t: Asks, n: number) => string>> = {
  flat: (t) => `${t.flat} health, whatever you do.`,
  tricks: (t, n) => `${t.trick} health for each trick of the line that put it down: ${n === 0 ? "there was none" : n === 1 ? "one" : numberWord(n)}.`,
  share: (t, n) => `${first(shareWord(1 / t.share))} of the ${n} health you have. It never takes the last of it.`,
  hit: (t, n) => `${first(ofHit(t, `the ${n} it's about to hit you for`))}, and then it makes no move this turn. ${grow(t, " you wait")}`,
};
/** Its hit where it has lost this turn already (Provost's Whistle, a ride with Chicken in it): it takes as much, and spares her nothing. */
const IDLE = (t: Asks, n: number): string => `${first(ofHit(t, `the ${n} it shows`))}. It has lost this turn already, so that spares you nothing. ${grow(t, " you wait")}`;
/** The same before it asks: by the line as it stands, and the health she has now. Its hit is the one it shows by then, which nobody knows yet. */
const TELLS: Readonly<Record<Toll, (t: Asks, tricks: number, hp: number) => string>> = {
  flat: SAYS.flat,
  tricks: (t, tricks) => `${t.trick} health for each trick of the line that puts it down${tricks === 0 ? "" : `: ${numberWord(tricks)} so far`}.`,
  share: (t, _, hp) => `${first(shareWord(1 / t.share))} of the health you have then, and you have ${hp}.`,
  hit: (t) => `${first(ofHit(t, "its next hit"))}, and then it makes no move that turn. ${grow(t)}`,
};
/** Its name on the slip she presses. */
export const TOLL_NAME: Readonly<Record<Toll, string>> = { flat: "A fixed price", tricks: "By the trick", share: "A share of you", hit: "Its own hit" };

/** What it will ask for as the turn that has just begun starts, on a copy with `lent` health too many: the least of it, and whether she has that much, or Bail Money pays. */
export const tollLeast = (es: EncSim, s: LineState, lent: number): Wants | null => {
  const due = asksFor(es, s), hp = es.run.hp - lent;
  if (due === null || hp <= 0) return null;
  const { n, fatal, stands } = prices(es, s, due.tricks, hp, es.run.maxHp - lent).reduce((a, b) => (b.n < a.n ? b : a));
  return { n, fatal, ...(stands === undefined ? {} : { stands }) };
};
/** That in a sentence, on LAND and on RIDE ON. */
export const wantsWords = ({ n, fatal, stands }: Wants): string => `The Receiver wants ${n === 0 ? "something" : `${n} health or more`} as your next turn starts${stands !== undefined ? `, and you won't have more: Bail Money pays, and you stand up at ${stands}` : fatal ? ", and you won't have more" : ""}.`;

export const tollActs: Acts<LineState> = {
  menu: (es, s) => (tollAsks(es, s) ? tollsLeft(es, s).map((t) => `${PAYLOAD}${t}`) : []),
  problem: (es, s, payload) => ((toll) => (toll === null ? "It wants none of that." : !tollAsks(es, s) ? "It isn't asking for anything." : tollsLeft(es, s).includes(toll) ? null : "It has had that already."))(tollIn(payload)),
  name: (_es, _s, payload) => `Give it ${TOLL_NAME[tollIn(payload) ?? "flat"].replace(/^./, (c) => c.toLowerCase())}`,
  read: (typed) => {
    const named = /^give (\w+)$/i.exec(typed.trim())?.[1]?.toLowerCase();
    return named === undefined ? null : ((toll) => (toll === undefined ? { refused: `it takes no ${named}` } : `${PAYLOAD}${toll}`))(TOLLS.find((t) => t === named));
  },
  apply: (es, s, payload) => {
    const toll = tollIn(payload)!, who = atHer(es)!, [due, ...rest] = s.tolls!.due, { n } = prices(es, s, due!.tricks, es.run.hp).find((p) => p.toll === toll)!;
    s.tolls = { had: [...s.tolls!.had, toll], due: rest };
    emitMech(es, LINE, FOE_EV.given, n, () => `You give ${foeName(es, who.uid)} ${n} health.${toll === "hit" ? " It makes no move this turn." : ""}`, { foe: who.uid });
    if (toll === "hit") hesitate(es, who.uid);
    if (n > 0) loseHealth(es, s, n);
  },
  play: true,
};

/** What a screen shows of it: what it asks for now, and what each of those it hasn't had would take if this line put it down. */
export function tollView(es: EncSim, s: LineState): TollView | null {
  const t = asksOf(es);
  if (t === undefined) return null;
  const due = asksFor(es, s), tricks = tricksOf(s).length;
  return { asks: due === null ? null : prices(es, s, due.tricks, es.run.hp).map((p) => ({ ...p, key: `mech:${LINE}:${PAYLOAD}${p.toll}` })), left: prices(es, s, tricks, es.run.hp).map(({ toll, n }) => ({ toll, n: toll === "hit" ? null : n, says: TELLS[toll](t, tricks, es.run.hp) })) };
}
