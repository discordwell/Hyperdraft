// What the proofs of the wiki's answers (wiki/questions.ts) are written with: a fight of the pack through the real `step`,
// the deck dealt in its listed order unless the proof states its shuffles, and a run of it walked by core's own steps.
// test/questions/*.ts hold the proofs by a question's id, each with its own rooms, and test/wiki-questions.test.ts plays
// them all and fails for a question with none.
//
// A proof plays what makes its answer true, the contrast too: that Louder! repeats the noise alone is Found You! with it
// and without it. One that would pass were the answer wrong proves nothing.

import type { Action, ActNo, CaseId, Check, DeckEntry, Difficulty, ExampleSetup, ExampleStep, GameState, Json, MechAction, MechCheck, ModuleExample, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, cloneState, createLog, encSim, finishEncounter, legalActions, makeMap, newRun, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";

export type Step = ExampleStep<MechCheck, MechAction>;
/** An example without the title and the rules a bible's example holds: a proof has the question for its title. */
export type Play = { readonly setup: ExampleSetup; readonly script: readonly Step[] };
/**
 * One answer's proof. `says` is the way the answer goes ("Yes." and "No." open it, or it is a fact), held against the
 * answer's own first word, so an answer turned round fails until its proof is looked at again. `shows` says in a line what
 * is played. `plays` go through core's `runExample`; `run` is for what no example can show: a run, the page, every card in
 * turn.
 */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly plays?: readonly Play[]; readonly run?: () => void | Promise<void> };
export type Proofs = Readonly<Record<string, Proof>>;

/** A play as `runExample` takes it. */
export const exampleOf = (id: string, title: string, p: Play): ModuleExample => ({ id, title, teaches: [], ...p });

/** His full health. */
export const HP = 70;
/** A room of the pack, by its key. */
export const roomId = (key: string): CaseId => pieceCaseId({ key });
/** A deck card: its label, its kind, and whether it is made better; and cards of one kind, labelled "Duck1", "Duck2". */
export const card = (label: string, key: KindKey, better = false): DeckEntry => ({ label, card: kindId(key), upgraded: better });
export const many = (n: number, label: string, key: KindKey): DeckEntry[] => Array.from({ length: n }, (_, i) => card(`${label}${i + 1}`, key));

// ---- the steps ----------------------------------------------------------------------------------------------------------

export type Act = Extract<Step, { readonly act: unknown }>["act"];
export const play = (label: string, target: string | null = null): Step => ({ act: { do: "play", card: label, target } });
export const choose = (label: string): Step => ({ act: { do: "choose", card: label } });
export const end = (payload: "press" | "hold" = "press"): Step => ({ act: { do: "endTurn", payload } });
/** The checks after the last action, in one step. */
export const now = (...checks: (Check | MechCheck)[]): Step => ({ expect: checks });

// ---- the checks ---------------------------------------------------------------------------------------------------------

/** What the cage shows at a dotted path of its view, and its events of the last action, in order. */
export const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: CAGE, at, is });
export const events = (...are: string[]): MechCheck => ({ check: "events", id: CAGE, are });
/** The thing at a place in board order: its Fright, extra push and push, and whether it is in the cage. */
export const thing = (n: number, t: { readonly fright?: number; readonly panic?: number; readonly push?: number; readonly inCage?: boolean }): MechCheck[] => Object.entries(t).map(([k, v]) => seen(`things.${n}.${k}`, v as Json));
export const bars = (is: number): MechCheck => seen("bars", is);
export const push = (is: number): MechCheck => seen("push", is);
export const cells = (is: number): MechCheck => seen("cells", is);
export const hype = (is: number): MechCheck => seen("hype", is);
export const canPlay = (label: string, target: string | null, is: boolean): MechCheck => ({ check: "can", do: { do: "play", card: label, target }, is });
export const canHold = (is: boolean): MechCheck => ({ check: "can", do: { do: "endTurn", payload: "hold" }, is });
export const hp = (is: number): Check => ({ check: "hp", is });
export const gold = (is: number): Check => ({ check: "gold", is });
export const block = (is: number): Check => ({ check: "block", is });
export const turn = (is: number): Check => ({ check: "turn", is });
export const board = (...are: string[]): Check => ({ check: "enemies", are });
export const intent = (actor: string, is: string): Check => ({ check: "intent", actor, is });
export const hand = (...is: string[]): Check => ({ check: "hand", is });
export const pile = (which: "discard" | "exhausted" | "draw", ...is: string[]): Check => ({ check: "pile", pile: which, is });
export const WON: Check = { check: "ended", result: "victory" };
export const LOST: Check = { check: "ended", result: "loss" };

// ---- a run of the pack, walked by core's own steps ----------------------------------------------------------------------

/** The fight a state stands in, and its cage. */
export const inFight = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight: ${s.screen.screen}`);
  return s.screen.enc;
};
export const cageOf = (s: GameState): CageState => inFight(s).mech![CAGE] as unknown as CageState;
/** The first legal action of a kind, taken. */
export function take(s: GameState, is: (a: Action) => boolean): GameState {
  const legal = legalActions(game, s);
  const l = legal.find((x) => is(x.action));
  if (l === undefined) throw new Error(`none of ${legal.map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${l.key} was refused`);
  return r.state;
}
/** A run gone on to its act's first stop of a kind, from the stop before it: `change` alters the run before he goes. */
export function onto(kind: string, change: (run: RunState) => void = () => {}, n = 7, difficulty: Difficulty = "regular"): GameState {
  const s = cloneState(newRun(game, { seed: seed(n), difficulty }));
  const map = s.run.map!;
  const stop = map.stops.find((x) => x.kind === kind)!;
  const before = map.stops.find((x) => x.to.includes(stop.id))!;
  map.at = before.id;
  map.taken.push(before.id);
  s.run.day = stop.row + 1;
  s.run.closed.push(roomId("lockers"));
  // The Fight is one with no bonus of its own, so what it pays is a plain fight's.
  if (kind === "fight") map.dealt = { [stop.id]: roomId("pair") };
  s.screen = { screen: "board" };
  change(s.run);
  return take(s, (a) => a.t === "travel" && a.stop === stop.id);
}
/** The fight a run stands in, won with these heads in its cells: one cell of one, unless it says otherwise. */
export function won(s: GameState, heads: readonly number[] = [1]): GameState {
  const state = cloneState(s);
  const es = encSim({ game, state, log: createLog(false) });
  (es.enc.mech![CAGE] as unknown as CageState).cells = heads.map((n) => ({ heads: n, kinds: [es.enc.enemies[0]!.enemy as string], classes: ["safe"], row: 1, hundred: false }));
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}
/** An act's boss begun, at this much health. */
export function atBoss(act: ActNo, health: number, change: (run: RunState) => void = () => {}, difficulty: Difficulty = "regular"): GameState {
  const s = cloneState(newRun(game, { seed: seed(7), difficulty }));
  s.run.act = act;
  s.run.map = makeMap(game, s.run, act);
  s.run.map.at = s.run.map.stops.find((x) => x.kind === LAST_STOP)?.id ?? null;
  s.run.hp = health;
  s.run.closed.push(roomId("lockers"));
  change(s.run);
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: bossCase(game, s.run), soured: false, street: null });
  return s;
}
