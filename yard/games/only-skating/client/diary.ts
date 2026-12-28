// What a run remembers of itself for its pages: what its last fight paid and who went down in it, the act so far, the
// biggest landing, and what is said of it once it has ended. It goes with the run's state (engine.tsx `step`), so every
// moment one goes back to by UNDO has its own, over a reload too, and a page reads its own observation's.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { ActionKey, Block, Log } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { MapStopFacts } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import type { SpotDone, SpotPay } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import type { Chance } from "./chance.ts";
import type { Best, Left, Rounds } from "./counted.ts";
import { bestOf, leftOf, overHer, roundsOf } from "./counted.ts";
import type { Road } from "./hindsight.ts";
import { NEW_ROAD, hindsight, roadAfter } from "./hindsight.ts";
import type { Beaten, EndingKey, PlacePaid, SkateObs } from "./shape.tsx";
import { mechOf, placeOfFight } from "./shape.tsx";
import type { LaidIn } from "./table.tsx";
import { laidIn } from "./table.tsx";

/** An act she has been through: where she stood in it, in order, as its map had it. The map a run holds is only its act's own. */
export type Walked = { readonly act: number; readonly stops: readonly Pick<MapStopFacts, "id" | "kind" | "name" | "case">[] };
export function walkedIn(run: Pick<SkateObs["run"], "act" | "map">): Walked {
  const stops = (run.map?.stops ?? []) as readonly MapStopFacts[];
  return { act: run.act, stops: stops.filter((s) => s.been === "taken" || s.id === (run.map?.at as string | null | undefined)).sort((a, b) => (a.row ?? 0) - (b.row ?? 0)).map(({ id, kind, name, case: kase }) => ({ id, kind, ...(name === undefined ? {} : { name }), ...(kase === undefined ? {} : { case: kase }) })) };
}

/** `won`, `beaten`, `place`, `rounds`: what a fight won says on each page it pays; `rounds`, of the landing that won it with No Brakes, `most`, the most of them in one turn of the run, and `went`, whether she has ridden one in the fight she is in. `left`, `hindsight`: of a run lost. `ending`: of one won in the Last Park. `stood`: the fight either ended in. `walked`: the acts behind her. */
export type Diary = {
  readonly won: number | null;
  readonly beaten: Beaten | null;
  readonly place: PlacePaid | null;
  readonly best: Best | null;
  readonly road: Road;
  readonly left: Left | null;
  readonly hindsight: string | null;
  readonly ending: EndingKey | null;
  readonly stood: Stood | null;
  readonly walked?: readonly Walked[];
  readonly rounds?: Rounds | null;
  readonly most?: number;
  readonly went?: boolean;
};
export const NEW_DIARY: Diary = { won: null, beaten: null, place: null, best: null, road: NEW_ROAD, left: null, hindsight: null, ending: null, stood: null };

/** A step as it is written down: `chance`, what would have kept her up in one that lost the run. */
type Step = { readonly key: ActionKey; readonly before: SkateObs; readonly after: SkateObs; readonly shown: Log<GameEvent>; readonly chance: Chance | null };

export function diaryAfter(step: Step, was: Diary): Diary {
  const left = leftOf(step);
  const came = flat(step.shown).some((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.spotDone);
  const road = roadAfter({ ...step, came }, was.road);
  const won = wonOf(step, was), rounds = won === null ? null : step.before.screen.view === "encounter" ? roundsOf(step) : (was.rounds ?? null), most = Math.max(was.most ?? 0, mechOf(step.after)?.line.wheel?.rounds ?? 0);
  const evs = flat(step.shown), went = step.after.screen.view === "encounter" && ((was.went === true && !evs.some((e) => e.e === "encounterStarted")) || evs.some((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.round));
  return { won, rounds, most, went, beaten: beatenOf(step, was), place: placeOf(step, was), best: bestOf(step, was.best), road, left, hindsight: hindsight(step, left, road), ending: endingOf(step), stood: stoodOf(step), walked: step.after.run.act === step.before.run.act ? (was.walked ?? []) : [...(was.walked ?? []), walkedIn(step.before.run)] };
}

/** Every event of a step's log, depth first. */
const flat = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));

/** The parts of an observation `wonOf` reads. */
type SkateObsLike = { readonly screen: { readonly view: string; readonly case?: { readonly id?: unknown; readonly name?: string }; readonly opening?: true; readonly paid?: boolean; readonly does?: string; readonly choice?: { readonly choice: string; readonly take?: string | null } }; readonly run: { readonly gold: number; readonly maxHp: number } };

/** What the spot's tricks done in a step paid, one after another. */
const paidIn = (evs: readonly GameEvent[]): readonly SpotPay[] => evs.flatMap((e) => (e.e === "mech" && e.by === LINE && e.ev === LINE_EV.spotDone ? ((e.about?.own as unknown as SpotDone | undefined)?.pays ?? []) : []));
const coinOf = (pays: readonly SpotPay[]): number => pays.reduce((n, p) => n + (p.pays === "coin" ? p.n : 0), 0);

/**
 * What a fight won says on its reward pages: the coin it paid (T7 r2, first-timer 12: the fight's 15 coin arrived with no
 * word). A step from one reward page to the next (a hard fight's part, then its card) keeps it (looker-screen 10,
 * first-timer 11: the part page after a hard fight had no heading and no coin line). The coin its place paid is never in
 * it: that stands beside it by the place's name (`placeOf`). Regression (2026-12-23, a fresh player): it was counted in
 * where the trick came with the last blow, and nowhere where it came before.
 */
export function wonOf(step: { readonly before: Pick<SkateObsLike, "screen" | "run">; readonly after: Pick<SkateObsLike, "screen" | "run">; readonly shown?: Log<GameEvent> }, was: Pick<Diary, "won">): number | null {
  if (step.before.screen.view === "encounter" && step.after.screen.view === "reward") return Math.max(0, step.after.run.gold - step.before.run.gold - coinOf(paidIn(flat(step.shown ?? []))));
  return paysFight(step.before.screen) && paysFight(step.after.screen) ? was.won : null;
}

/**
 * Who a fight won was, where it was a boss (`Beaten`). Regression (2026-12-22): a boss won like any trooper, "Fight won"
 * and the coin.
 */
export function beatenOf(step: { readonly before: { readonly screen: { readonly view: string; readonly case?: { readonly id: unknown } } }; readonly after: { readonly screen: { readonly view: string } } }, was: Pick<Diary, "beaten">): Beaten | null {
  if (step.after.screen.view !== "reward") return null;
  if (step.before.screen.view !== "encounter") return paysFight(step.before.screen) && paysFight(step.after.screen) ? was.beaten : null;
  const fight = game.content.cases[step.before.screen.case?.id as keyof typeof game.content.cases];
  // Most of them come in last, behind their own people's rooms.
  const bosses = fight?.tier === "boss" ? [fight, ...fight.waves].flatMap((room) => room.enemies).filter((e) => game.content.enemies[e.enemy]?.role === "boss") : [], enemy = bosses[0]?.enemy;
  return enemy === undefined ? null : { enemy: String(enemy), name: game.content.enemies[enemy]!.name, ...(bosses[1]?.enemy === enemy ? { both: true as const } : {}) };
}

/** What each work on a card of the deck is as a pay. */
const WORKS: Readonly<Record<string, SpotPay["pays"]>> = { upgrade: "fix", remove: "throw", copy: "double" };

/** Which of what a place paid a page of the fight's pay is there for, or null: its own cards come after the fight's, or on them where a hard fight's are its take; then the work on her deck. */
function hereOf(s: SkateObsLike["screen"], pays: readonly SpotPay[], cards: number): number | null {
  const at = (is: (p: SpotPay) => boolean, n = 0): number | null => pays.flatMap((p, i) => (is(p) ? [i] : []))[n] ?? null;
  if (s.view === "study") return at((p) => p.pays === WORKS[s.does ?? "upgrade"]);
  // Of the fights whose trick pays a part none is a hard one, which has parts of its own.
  if (s.choice?.choice === "eliteRelic") return at((p) => p.pays === "part");
  if (s.choice?.choice !== "card") return null;
  return s.choice.take != null ? at((p) => p.pays === "rare") : cards === 0 ? null : at((p) => p.pays === "card" || p.pays === "rare", cards - 1);
}

/**
 * What the place of a fight has paid for its trick, as the fight goes and on every page it pays after it: who paid, in the
 * place's own name, and what. Null for a fight whose trick paid nothing. Regressions (2026-12-23, fresh players): the
 * trick a run was proudest of was never seen to pay at all; the Crater's part was on her board without a word.
 */
export function placeOf(step: { readonly before: { readonly screen: SkateObsLike["screen"] }; readonly after: { readonly screen: SkateObsLike["screen"] }; readonly shown: Log<GameEvent> }, kept: Pick<Diary, "place">): PlacePaid | null {
  const [b, a] = [step.before.screen, step.after.screen];
  const paysOn = paysFight(a) || (a.view === "study" && a.paid === true);
  if (b.view !== "encounter" && a.view !== "encounter") {
    const was = paysOn ? kept.place : null;
    if (was === null) return null;
    const cards = was.cards + (b.choice?.choice === "card" ? 1 : 0);
    return { ...was, cards, here: hereOf(a, was.pays, cards) };
  }
  if (a.view !== "encounter" && !paysOn) return null;
  const evs = flat(step.shown), begun = evs.findLastIndex((e) => e.e === "encounterStarted");
  const was = begun >= 0 || b.view !== "encounter" ? null : kept.place;
  const pays = [...(was?.pays ?? []), ...paidIn(evs.slice(begun + 1))];
  const place = (b.view === "encounter" && begun < 0 ? b : a).case?.name;
  if (pays.length === 0 || place === undefined) return null;
  const coin = coinOf(pays), rest = pays.filter((p) => p.pays !== "coin");
  const all: readonly SpotPay[] = coin === 0 ? rest : [...rest, { pays: "coin", n: coin }];
  return { place, pays: all, here: hereOf(a, all, 0), cards: 0 };
}

/**
 * Whether a page is a fight's pay: a reward page of cards or of a hard fight's or a boss's part. A Stash's things and the
 * run's first pick are no fight's pay, though they are reward pages too. T7 r6 (looker-screen 6): a run that went from
 * a fight's cards straight into a Stash headed the Stash "Fight won +15", the fight's coin said again over parts it did
 * not pay.
 */
const paysFight = (s: SkateObsLike["screen"]): boolean => s.view === "reward" && s.opening !== true && s.choice?.choice !== "prizeRelic" && s.choice?.choice !== "thing";

/**
 * The story's ending a step that won the run in the Last Park plays: the secret one (`a4-free`) where the line skated
 * with Velvet (LN622: the line's `skated`), else Down at Last (`a4-down`); null for any other step. T7 r5 p1 (looker-rules
 * 4, looker-screen 2): a run won by Skate with her ended on a bare "You won" over Act 3's dome, as a plain win did.
 */
export function endingOf(step: { readonly before: SkateObs; readonly after: SkateObs; readonly shown: Log<GameEvent> }): EndingKey | null {
  const b = step.before.screen;
  const a = step.after.screen;
  if (b.view !== "encounter" || a.view !== "over" || a.result !== "won") return null;
  if (placeOfFight(step.before.run.act, String(b.case.id)) !== "last-park") return null;
  return flat(step.shown).some((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.skated) ? "a4-free" : "a4-down";
}

/** The fight a run ended in, whose place its last page stands in (stood.ts): everyone who has a place in its layout, and on a lost run who stands over her. */
export type Stood = LaidIn & { readonly by: number | null };

function stoodOf(step: Pick<Step, "before" | "after" | "shown">): Stood | null {
  const b = step.before.screen, a = step.after.screen;
  if (b.view !== "encounter" || a.view !== "over") return null;
  const { place, foes, more } = laidIn(b);
  return { place, foes, more, by: a.result === "won" ? null : ((overHer(step)?.uid as number | undefined) ?? null) };
}
