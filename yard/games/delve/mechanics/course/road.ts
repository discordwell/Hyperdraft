// What the page says between fights where something is pointed at, in words: the cards a turn draws and what adds one, the
// act's noise, who sleeps in a dig and what one that wakes does, who waits ahead, and what the things taken for The King do.
// The page draws each at its place (client/found.tsx, client/dig.tsx, client/waits.tsx), and the text has them under the
// map (`roadLines`) and in the run's line (`handClause`).

import type { Game, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { Hears } from "../../content/digs.ts";
import { KIT_DOES, KIT_FLAGS, pieceOf } from "../../content/kit.ts";
import type { ActCount } from "../noise/act.ts";
import { actCount } from "../noise/act.ts";
import type { ArrivalView } from "../noise/index.ts";
import { THE_BOSS, waitsView } from "../noise/index.ts";
import type { NoiseTuning } from "../types.ts";
import { noiseTuning } from "../noise/tuning.ts";
import { stepsInWords } from "../noise/waits.ts";
import { getWord, hpOf } from "./changes.ts";
import type { Dig, Shown } from "./digsite.ts";
import { awake, blockWords, eyes, nextRoom, openAt, reach, shows } from "./digsite.ts";
import { calledOf } from "./foes/called.ts";
import { kingAhead } from "./hard-rooms.ts";
import { numberWord } from "./words.ts";

/** The page's words of a thing: its name and what is said of it. */
export type Titled = { readonly title: string; readonly line: string };
const inOne = ({ title, line }: Titled): string => `${title}: ${line}`;

/** The hand, and what it is made of. */
export const foundWords = (f: { readonly found: number; readonly per: number; readonly hand: number }): Titled => ({
  title: `You draw ${f.hand} cards a turn`,
  line: `You draw one more for every ${numberWord(f.per)} different cards you find. You've found ${f.found}.`,
});

/** The act of the next fight, once this one is won: after the act's last it is the next act's. */
export const actNext = (run: { readonly act: number; readonly map?: { readonly at: string | null; readonly stops: readonly { readonly id: string; readonly kind: string }[] } | null }): number => (run.map?.stops.find((s) => s.id === run.map!.at)?.kind === LAST_STOP ? run.act + 1 : run.act);
/** The same in the run's line between fights. */
export const handClause = (f: Parameters<typeof foundWords>[0]): string => `you draw ${f.hand} cards a turn (one more for every ${numberWord(f.per)} different cards you find: ${f.found} so far, the next at ${(Math.floor(f.found / f.per) + 1) * f.per})`;

export const noiseLine = ({ heard, of, now, then }: ActCount): string => `This act has heard ${heard} of ${of} noise. At ${of}, the first thing each later fight wakes has ${then.hp} health, not ${now.hp}.`;

/** What one that wakes in a dig does: he goes ahead (`who`: he who waits in the next room once one more has woken), or bites for so much. */
export type Woken = { readonly k: "waits"; readonly who: ArrivalView } | { readonly k: "bites"; readonly hp: number };
export function wokenIn(game: Game, run: RunState, d: Dig): Woken {
  const who = nextRoom(game, run, d), { woken } = d.def;
  return woken.k === "bites" || who === null ? { k: "bites", hp: woken.k === "bites" ? woken.hp[run.act - 1]! : 0 } : { k: "waits", who };
}

/** Who goes on to the next fight, and how heavy he is there. `next`: who waits there now. */
export const goesWords = (who: ArrivalView, next: ArrivalView | null): string => (next === null ? `stands in your next fight from its first turn, with ${who.hp} health` : `makes the ${next.name} in your next fight heavier: ${who.hp} health, not ${next.hp}`);

/** One in the rock, awake or not: `heard` of the `of` swings that wake him. */
export function sleeperWords(v: { readonly woken: Woken; readonly hears: Hears }, s: { readonly heard: number; readonly of: number; readonly awake: boolean }): Titled {
  const left = s.of - s.heard;
  const more = left === 1 ? "one more swing" : `${left} more swings`;
  if (v.woken.k === "waits") {
    const { name, kind } = v.woken.who, { He, him } = calledOf(kind);
    return { title: name, line: `${He} sleeps. ${He} wakes after ${more}${v.hears === "touching" ? ` beside ${him}` : ""}, and goes on to your next fight.` };
  }
  return s.awake ? { title: "Awake", line: `It bites for ${v.woken.hp} as you climb past.` } : { title: "Asleep", line: `It wakes after ${more} below it, and bites for ${v.woken.hp} as you climb past.` };
}

const weight = (who: ArrivalView): string => `${who.hp} health${who.rise > 0 ? `, each hit ${who.rise} harder` : ""}`;
/** He who waits with a boss: the turn he comes in, and how heavy. */
export function waitWords(boss: string, who: ArrivalView, t: Pick<NoiseTuning, "waitTurn" | "waitPart">): Titled {
  const { He } = calledOf(who.kind);
  return { title: `${who.name} joins ${boss}`, line: `${He} steps in front of the boss ${stepsInWords(t)}. ${He} has ${weight(who)}.` };
}
/** Before anybody waits with a boss: whom the noise of her digging on would wake, how heavy, and when he comes in. */
export function wakesWords(boss: string, who: ArrivalView, t: Pick<NoiseTuning, "waitTurn" | "waitPart">): Titled {
  const { He } = calledOf(who.kind);
  return { title: who.name, line: `${He} sleeps. Dig on, and the noise wakes ${calledOf(who.kind).him}: ${weight(who)}. ${He} steps in front of ${boss} ${stepsInWords(t)}.` };
}
/** He who waits in the next fight. */
export const nextWords = (who: ArrivalView): Titled => ({ title: `${who.name} in your next fight`, line: `${calledOf(who.kind).He} stands there from the first turn, with ${weight(who)}.` });

/** Each thing she took for The King, and what it does as he comes at the end of this run. */
export function kingsThings(game: Game, run: Pick<RunState, "deal" | "flags">): readonly string[] {
  const king = kingAhead(game, run);
  return king === null ? [] : KIT_FLAGS.flatMap((f) => (run.flags.includes(f.id) ? [`${f.name}: ${KIT_DOES[pieceOf(f.id)!][king.way]}`] : []));
}

/** What a stone near an arrow may tell. */
export const MARK_LINE = "It may hide a mark that says who drew the arrow.";

/** A dig's own lines: the act's noise, each who sleeps there by his block, what one that wakes does or who lives in a den, and what a stone may tell of an arrow. */
/** What a block holds as she can tell, in words ("11 gold", "a Lampstone"); null for plain stone. */
export const shownWords = (game: Game, run: RunState, d: Dig, x: Shown): string | null =>
  x === null ? null : x.k === "between" ? `${x.from} to ${x.to} gold` : getWord(game, run, x, { stop: d.stop, k: { n: 0 } });

/** Of a find past her reach. */
export const DIG_TO_IT = "Dig to the block beside it first.";

/** The finds she sees and cannot reach yet, each with its block; null with none. */
function farFinds(game: Game, run: RunState, d: Dig): string | null {
  const near = new Set(reach(d));
  const far = d.site.kinds.flatMap((_kind, at) => {
    const x = near.has(at) || openAt(d, at, d.dug) ? null : shows(game, run, d, at);
    const words = shownWords(game, run, d, x?.k === "hp" ? { ...x, n: hpOf(run, x.n) } : x);
    return words === null ? [] : [`${words} at ${blockWords(d.site, at)}`];
  });
  return far.length === 0 ? null : `Further in: ${far.join("; ")}. ${DIG_TO_IT}`;
}

function digLines(game: Game, run: RunState, d: Dig): readonly string[] {
  const woken = wokenIn(game, run, d), up = awake(d);
  const asleep = d.site.sleepers.flatMap((s, i) => (up.includes(i) ? [] : [((x) => `${x.title}, ${blockWords(d.site, s.at)}: ${x.line}`)(sleeperWords({ woken, hears: d.def.hears }, { heard: eyes(s, d.dug), of: s.wakes, awake: false }))]));
  const far = farFinds(game, run, d);
  const goes = woken.k !== "waits" ? null : `${goesWords(woken.who, waitsView(game, run, "next"))}.`, asks = d.def.arrow !== undefined && d.drew === undefined;
  return [
    noiseLine(actCount(game, run)),
    ...(far === null ? [] : [far]),
    ...asleep,
    ...(goes === null ? [] : asleep.length > 0 ? [`One that wakes ${goes}`] : asks || d.drew?.is === "den" ? [`What lives in a den ${goes}`] : []),
    ...(asks && d.site.kinds.includes("mark") ? [`A stone to look in: ${MARK_LINE}`] : []),
  ];
}

/** The lines under the map: how The King comes and what she has against him, who waits with this act's boss, and at a dig what holds there. */
export function roadLines(game: Game, run: RunState, dig: Dig | null): readonly string[] {
  const king = kingAhead(game, run), boss = waitsView(game, run);
  return [
    ...(king === null ? [] : [`The King: ${king.says}`]),
    ...kingsThings(game, run),
    ...(boss === null ? [] : [inOne(waitWords(THE_BOSS, boss, noiseTuning(game)))]),
    ...(dig === null ? [] : digLines(game, run, dig)),
  ];
}
