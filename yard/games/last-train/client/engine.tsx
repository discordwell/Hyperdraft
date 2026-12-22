// Last Train's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with the game's pack, the
// way the bench fixture wraps the chassis (packages/shell/test/bench/engine.tsx). The contract is shape.tsx and the early
// slice's contract.md, section 3.
//
// Every action is the pack's, by its key, but for two the page names shortly: `lay:<uid>@<flatcar>` lays a card and
// `lift:<uid>` takes it back, the train's own acts in the turn (mechanics/train/lays.ts). The fight holds the cards laid,
// with what each cost, so END TURN is `endTurn:` and HIGHBALL `endTurn::hb`. Wide open (`endTurn::wo`) is taken by its key
// and not in the legal list: no control offers it yet. The train's own `problem`s are the only rule for what may be laid
// (B5.29-page-says): the page keeps none of its own.
//
// The presented view adds the train's cars and boarders and the cards laid to the pack's view, folded from the train's
// events, so a car coupled at the whistle stands on the stage before it fires. The shown log wraps each car's fire and
// its acts in a `car` block, so the cue table sets the car's pose and shot before its hits (contract.md, `shown`).

import type { Action, CardUid, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import {
  NEW_PROFILE,
  actionKey,
  SCHEMA,
  cardLabel,
  contentHash,
  createLog,
  encSim,
  foldEvents,
  gameForRun,
  legalAction,
  newRun,
  observe,
  payloadsOf,
  playerEvents,
  playerView,
  profileAfterRun,
  seed,
  statusTableOf,
  step,
  variantsOf,
} from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, Stepped, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { aimOf } from "../mechanics/train/aim.ts";
import { layAhead, playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { layPayload, layProblem, liftPayload, liftProblem } from "../mechanics/train/lays.ts";
import { highballCost, parsePayload, payloadOf, whistleEnds } from "../mechanics/train/payload.ts";
import { carsAimed, ctxOf, trainIn } from "../mechanics/train/port.ts";
import { boltedOf } from "../mechanics/train/bolted.ts";
import { berthCards, fightFlatcars } from "../mechanics/train/runstate.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { Lever, TrainCtx, TrainRun } from "../mechanics/types.ts";
import { ASH, LEVERS, TRAIN } from "../mechanics/types.ts";
import { keepAhead } from "./ahead.tsx";
import { lastWordsOf } from "./said.ts";
import type { AshView, FightObs, Lay, LtAction, LtEvent, LtObs, LtState, LtView, Shape, TrainView } from "./shape.tsx";
import { ACT_CARD, BLOCK, layKey, liftKey, readKey } from "./shape.tsx";
import { foeRole } from "./table.tsx";

const STATUSES = statusTableOf(game);
const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));
const REFUSED = "That is no longer possible.";
const END = "endTurn:";

const played = (s: GameState): Game => gameForRun(game, s.run);
/** The fight on `s`, read with the log off: nothing written to it reaches the state's log. */
const quiet = (g: Game, s: GameState): EncSim => encSim({ game: g, state: s, log: createLog(false) });

/** The pack's state is a fight's player turn with no choice open and no outcome: where cards are laid. */
function onTurn(s: GameState): boolean {
  if (s.screen.screen !== "encounter") return false;
  const enc = s.screen.enc;
  return enc.phase === "player" && enc.pending === null && enc.outcome === null;
}

const byFlatcar = (lays: readonly Lay[]): Lay[] => [...lays].sort((a, b) => a.flatcar - b.flatcar);
/** The cards laid this turn on `s`, front to back; none off a fight. */
const laidOn = (g: Game, s: GameState): Lay[] => (s.screen.screen === "encounter" ? byFlatcar((trainIn(quiet(g, s))?.laid ?? []).map((l) => ({ card: l.card, flatcar: l.flatcar }))) : []);

/** The end of the turn with the lever at a notch: whatever is laid is on the train already. */
const endKey = (lever: Lever): ActionKey => `${END}${payloadOf({ lays: [], lever })}` as ActionKey;

/** Whether the module takes this end of the turn on `s` now: core `legalAction` of `endTurn:<payload>`, read straight from the module's `problem`. */
const takes = (g: Game, s: GameState, lever: Lever): boolean => onTurn(s) && payloadsOf(g).problem(quiet(g, s), payloadOf({ lays: [], lever })) === null;

/** Whether HIGHBALL is offered: the module takes it, and it does something (a car to run, or Drag to clear). */
function highballs(g: Game, s: GameState): boolean {
  const es = quiet(g, s);
  const ts = trainIn(es);
  return takes(g, s, "highball") && ts !== null && whistleEnds(ctxOf(es, ts)).includes(":hb");
}

const NAMELESS = (): string => "";

/** A lay and a lift as the train's own acts (core `Mechanic.acts`). */
const actOf = (a: LtAction & { readonly t: "lay" | "lift" }): Action => ({ t: "mech", id: TRAIN, payload: a.t === "lay" ? layPayload(a) : liftPayload(a.card) });

const innerLegal = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as string as ActionKey, action: { t: "inner", action: l.action } }));

/** The lay of a card the train takes now, or null. */
function layNow(ctx: TrainCtx, card: number, flatcar: number): LtAction | null {
  if (layProblem(ctx, { card, flatcar }, NAMELESS) !== null) return null;
  return { t: "lay", card, flatcar, ...(ctx.s.cars[String(flatcar)] === undefined ? {} : { over: true as const }) };
}

/** The legal actions, in the order the page draws them: plays, END TURN, HIGHBALL, lays, lifts on a turn; the pack's anywhere else. */
function legalOf(g: Game, s: LtState, o: Observation): Legal<Shape>[] {
  if (!onTurn(s.inner)) return innerLegal(o);
  const es = quiet(g, s.inner);
  const ts = trainIn(es);
  const out: Legal<Shape>[] = innerLegal(o).filter((l) => l.action.t === "inner" && l.action.action.t === "play");
  const end = (lever: Lever) => out.push({ key: endKey(lever), action: { t: "inner", action: { t: "endTurn", payload: payloadOf({ lays: [], lever }) } } });
  if (takes(g, s.inner, "end")) end("end");
  if (highballs(g, s.inner)) end("highball");
  if (ts === null) return out;
  const ctx = ctxOf(es, ts);
  for (const h of es.enc.piles.hand)
    for (let flatcar = 1; flatcar <= ts.flatcars; flatcar++) {
      const card = h.uid as number;
      const lay = layNow(ctx, card, flatcar);
      if (lay !== null) out.push({ key: layKey({ card, flatcar }), action: lay });
    }
  for (const { card } of byFlatcar(ts.laid)) if (liftProblem(ctx, card, NAMELESS) === null) out.push({ key: liftKey(card), action: { t: "lift", card } });
  return out;
}

/** The fight as the screen reads it beside the pack's encounter view; null off a fight, and before the train is made. */
function fightOf(g: Game, s: LtState, o: Observation, legal: readonly Legal<Shape>[]): FightObs | null {
  if (o.screen.view !== "encounter" || s.inner.screen.screen !== "encounter") return null;
  const train = o.screen.mech?.[TRAIN] as unknown as TrainView | undefined;
  const es = quiet(g, s.inner);
  const ts = trainIn(es);
  if (train === undefined || ts === null) return null;
  const ctx = ctxOf(es, ts);
  const ahead = (lever: Lever) => (legal.some((l) => l.key === endKey(lever)) ? turnAhead(g, s.inner, payloadOf({ lays: [], lever })) : null);
  const fight: FightObs = {
    train,
    ash: (o.screen.mech?.[ASH] ?? null) as unknown as AshView | null,
    energy: o.screen.energy,
    highballCost: highballCost(ctx),
    end: ahead("end"),
    highball: ahead("highball"),
    aim: aimOf(ctx),
    aimed: carsAimed(es, ts),
  };
  // Any other end of the turn (a card held over a carriage, a foe or the ground) is read when the page asks for it, from
  // this state.
  keepAhead(fight, (w) => {
    const payload = payloadOf({ lays: [], lever: w.lever });
    return w.play !== undefined ? playAhead(g, s.inner, w.play, payload) : w.lay !== undefined ? layAhead(g, s.inner, w.lay, payload) : turnAhead(g, s.inner, payload);
  });
  return fight;
}

/** The action a key names on `s`, or null: a lay and a lift by the train's rule, END TURN and HIGHBALL as offered, every other key as the pack reads it. */
function actionOf(g: Game, s: LtState, key: ActionKey): LtAction | null {
  const k = readKey(key);
  const turn = onTurn(s.inner);
  if (k !== null) {
    const es = quiet(g, s.inner);
    const ts = turn ? trainIn(es) : null;
    if (ts === null) return null;
    const ctx = ctxOf(es, ts);
    if (k.t === "lay") return layNow(ctx, k.card, k.flatcar);
    return liftProblem(ctx, k.card, NAMELESS) === null ? { t: "lift", card: k.card } : null;
  }
  if (turn && key.startsWith(END)) {
    const lever = LEVERS.find((l) => key === endKey(l));
    const taken = lever !== undefined && (lever === "highball" ? highballs(g, s.inner) : takes(g, s.inner, lever));
    return taken ? { t: "inner", action: { t: "endTurn", payload: key.slice(END.length) } } : null;
  }
  const l = legalAction(g, s.inner, key);
  return l === null ? null : { t: "inner", action: l.action };
}

// ---- the log -------------------------------------------------------------------------------------------------------

const blocksOf = (log: Log<LtEvent>): readonly EventBlock[] => log as unknown as readonly EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/** Events that empty the presented lays as they fold: a new turn, a fight's start or end. */
const clearsLays = (e: GameEvent): boolean => e.e === "turnStarted" || e.e === "encounterStarted" || e.e === "encounterEnded";

const ACT_WORD = ["One", "Two", "Three", "Four", "Five"] as const;

/**
 * The card a step that starts an act shows (core rule 186, days.ts `endDay`: the act's number and name, after the
 * heal between acts), as a panel of the seam, with the heal said under it. Regression (T7 r2 looker-rules 1): the
 * content declares no closing or opening, so Act 1's boss reward went straight into Act 2's first fight; no page said
 * the act had changed, and the heal to full happened unseen.
 */
export function actCard(act: number, name: string, healed: number): LtState["seam"][number] {
  const said = (says: string) => ({ name: "", says, narrated: true as const });
  return { panel: `${ACT_CARD}${act}`, lines: [said(`Act ${ACT_WORD[act - 1] ?? act}: ${name}.`), ...(healed > 0 ? [said(`Daisy heals ${healed} on the way.`)] : [])] };
}

/** The act seam a step played: its `actEnded` panels, then the act card and the heal before it, then its `actStarted` panels. */
export function seamOf(entries: readonly LogEntry[]): LtState["seam"] {
  const out: LtState["seam"][number][] = [];
  let healed: number | null = null;
  walk(entries, (e) => {
    if (e.e === "actEnded") {
      out.push(...e.panels);
      healed = 0;
    }
    if (e.e === "hp" && healed !== null && e.cause === "heal" && e.unit.unit === "player") healed += e.delta;
    if (e.e === "actStarted") {
      out.push(actCard(e.act, e.name, healed ?? 0), ...e.panels);
      healed = null;
    }
    return false;
  });
  return out;
}

type Train = Extract<GameEvent, { readonly e: "mech" }>;
const trainEvent = (e: LtEvent): e is Train => e.e === "mech" && (e as Train).by === TRAIN;
/** The flatcar (from 1) a train event is about, or null. */
const flatcarOf = (e: Train): number | null => (e.about?.block === undefined ? null : e.about.block + 1);

/** What a car's own acts tell of the train, as Heat and cows. */
const CAR_ACTS: ReadonlySet<string> = new Set(["heat", "cows", "cab", "light", "burned", "later", "laterEnergy"]);

/** An event a car's fire did, told before its `fire`: a hit and what follows it, Block, a status, a fall, energy gained, and what `CAR_ACTS` names. */
function isAct(x: LogEntry): boolean {
  if ("block" in x) return false;
  switch (x.e) {
    case "hit":
    case "hp":
    case "block":
    case "status":
    case "defeated":
      return true;
    case "energy":
      return x.delta > 0;
    case "mech":
      return x.by === TRAIN && CAR_ACTS.has(x.ev);
    default:
      return false;
  }
}

/**
 * Each train `fire` and the acts just before it, wrapped in a `car` block labelled with its flatcar, in every block's
 * children (contract.md `shown`; ask T7-early-firing for a train event before a car's acts, which would make this
 * unneeded). The order of every event is kept, so the fold ends where it did.
 */
function carBlocks(entries: readonly LogEntry[]): LogEntry[] {
  const out: LogEntry[] = [];
  for (const x of entries) {
    if ("block" in x) {
      out.push({ ...x, children: carBlocks(x.children) });
      continue;
    }
    const flatcar = trainEvent(x) && x.ev === "fire" ? flatcarOf(x) : null;
    if (flatcar === null) {
      out.push(x);
      continue;
    }
    let from = out.length;
    while (from > 0 && isAct(out[from - 1]!)) from--;
    const acts = out.splice(from);
    out.push({ block: BLOCK.car, label: String(flatcar), children: [...acts, x] } as unknown as EventBlock);
  }
  return out;
}

/** Daisy's own Block or health moving. */
const onDaisy = (x: LogEntry): boolean => !("block" in x) && (x.e === "block" || x.e === "hp") && x.unit.unit === "player";

/**
 * A foe's hit on a carriage in the order it is taken: her Block spent first, then what the carriage takes of it (a
 * `soak`), the carriage knocked loose, and what is left for Daisy (a `through`). Core tells the carriage's leaving before
 * the hit. Regression (two players' looks, 2026-12-21): the carriage was gone, one number stood over Daisy, and nothing
 * showed that Block had been spent or that the carriage had taken anything. Where the carriage's leaving sets others off
 * and they change her Block, the leaving stays first, as it was, its `soak` before it. Of a hit that goes on from one
 * carriage into the next, the first of them soaks it all. Of a hit that was softened, or that a carriage took and stayed,
 * no carriage leaves: her Block and what is left for her are told.
 */
function soaks(entries: readonly LogEntry[]): LogEntry[] {
  const out: LogEntry[] = [];
  // Where the first carriage a hit destroys begins to leave: its card's move, then the train's `loose` or `saved`.
  let leaving: { readonly at: number; readonly flatcar: number } | null = null;
  for (let i = 0; i < entries.length; i++) {
    const x = entries[i]!;
    if ("block" in x) {
      out.push({ ...x, children: soaks(x.children) });
      continue;
    }
    if (leaving === null && trainEvent(x) && (x.ev === "loose" || x.ev === "saved")) {
      const prev = out.at(-1);
      const flatcar = flatcarOf(x);
      const moved = prev !== undefined && !("block" in prev) && prev.e === "cardMoved" && prev.card === x.about?.card;
      if (flatcar !== null) leaving = { at: out.length - (moved ? 1 : 0), flatcar };
    }
    if (x.e !== "hit" || x.target.unit !== "player") {
      out.push(x);
      continue;
    }
    const took = x.taken ?? 0;
    if (took === 0) {
      out.push(x);
      leaving = null;
      continue;
    }
    const left = leaving === null ? [] : out.splice(leaving.at);
    const soak = leaving === null ? [] : [{ e: "soak", flatcar: leaving.flatcar, n: took } as unknown as GameEvent];
    const next = entries[i + 1];
    const spent = next !== undefined && !("block" in next) && next.e === "block" && next.unit.unit === "player" ? [next] : [];
    out.push(...(left.some(onDaisy) ? [...soak, ...left, x, ...spent] : [x, ...spent, ...soak, ...left]));
    i += spent.length;
    const through = x.amount - x.absorbed - took;
    if (through > 0) out.push({ e: "through", n: through } as unknown as GameEvent);
    leaving = null;
  }
  return out;
}

/**
 * What the last boss says as he falls, told just before his fall (shape.tsx `WordsEvent`), wherever in the step it comes.
 * Regression (a player's look, 2026-12-21): he smiled, tipped his hat and was gone, and the end page stood there within
 * two seconds.
 */
function withLastWords(entries: readonly LogEntry[], before: Observation): LogEntry[] {
  const enc = before.screen.view === "encounter" ? before.screen : null;
  const said = enc === null ? null : lastWordsOf(enc.case.id as string);
  if (enc === null || said === null) return [...entries];
  const his = new Set(enc.enemies.filter((e) => foeRole(String(e.enemy)) === "devil").map((e) => e.uid));
  const walked = (xs: readonly LogEntry[]): LogEntry[] =>
    xs.flatMap((x): LogEntry[] => {
      if ("block" in x) return [{ ...x, children: walked(x.children) }];
      return x.e === "defeated" && his.has(x.enemy) ? [{ e: "words", enemy: x.enemy as number, ...said } as unknown as GameEvent, x] : [x];
    });
  return walked(entries);
}

/** A step's log with the lines of the scenes it plays left out. */
const sceneless = (blocks: readonly EventBlock[]): EventBlock[] => blocks.map((b) => ({ ...b, children: b.children.map((x) => ("block" in x ? sceneless([x])[0]! : x.e === "actEnded" || x.e === "actStarted" ? { ...x, panels: [] } : x)) }));

// ---- the presented view --------------------------------------------------------------------------------------------

/** The cars, boarders and laid cards of the fight on `s` (none off a fight); a boarder felled stands nowhere (run.ts `sitsOut`). */
function trainOn(s: GameState): Pick<LtView, "cars" | "boarders" | "lays"> {
  const g = played(s);
  const ts = s.screen.screen === "encounter" ? trainIn(quiet(g, s)) : null;
  if (ts === null || s.screen.screen !== "encounter") return { cars: {}, boarders: {}, lays: [] };
  const standing = new Set(s.screen.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
  const boarders = Object.fromEntries(Object.entries(ts.boarders).filter(([, foe]) => standing.has(foe)));
  return { cars: { ...ts.cars }, boarders, lays: laidOn(g, s) };
}

const without = (r: Readonly<Record<string, number>>, drop: (k: string, v: number) => boolean): Record<string, number> => Object.fromEntries(Object.entries(r).filter(([k, v]) => !drop(k, v)));

/** `r` with what stands at keys a and b exchanged, either one empty. */
function swapped(r: Readonly<Record<string, number>>, a: string, b: string): Record<string, number> {
  const out: Record<string, number> = { ...r };
  delete out[a];
  delete out[b];
  if (r[b] !== undefined) out[a] = r[b];
  if (r[a] !== undefined) out[b] = r[a];
  return out;
}

function foldTrain(v: LtView, e: GameEvent): Pick<LtView, "cars" | "boarders" | "lays"> {
  const { cars, boarders, lays } = v;
  if (clearsLays(e)) return e.e === "turnStarted" ? { cars, boarders, lays: [] } : { cars: {}, boarders: {}, lays: [] };
  if (e.e === "defeated") return { cars, boarders: without(boarders, (_, foe) => foe === e.enemy), lays };
  if (!trainEvent(e)) return { cars, boarders, lays };
  const n = flatcarOf(e);
  if (n === null) return { cars, boarders, lays };
  const at = String(n);
  switch (e.ev) {
    case "lay":
      return { cars, boarders, lays: byFlatcar([...lays, { card: e.about!.card as number, flatcar: n }]) };
    case "lift":
      return { cars, boarders, lays: lays.filter((l) => l.flatcar !== n) };
    case "couple": {
      const card = e.about?.card as number | undefined;
      if (card === undefined) return { cars, boarders, lays };
      return { cars: { ...cars, [at]: card }, boarders, lays: lays.filter((l) => l.card !== card) };
    }
    case "loose":
    case "saved":
    case "burnUp":
    case "uncouple":
    case "hook":
    case "pull":
      return { cars: without(cars, (k) => k === at), boarders: without(boarders, (k) => k === at), lays };
    case "board": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined) return { cars, boarders, lays };
      return { cars, boarders: { ...without(boarders, (_, f) => f === foe), [at]: foe }, lays };
    }
    // A Coupling Rod's swap (acts.ts `swapCars`): the two cars, and a boarder riding either, change flatcars. Regression
    // (A1 r1 integrator): with no swap told the fold kept each car on its old flatcar, and the replay ended on a mismatch.
    case "swap":
      return { cars: swapped(cars, at, String(e.n)), boarders: swapped(boarders, at, String(e.n)), lays };
    default:
      return { cars, boarders, lays };
  }
}

// ---- names ---------------------------------------------------------------------------------------------------------

/** A card by its name as the screen shows it, its tier marked. */
function cardName(o: Observation, uid: number): string {
  const c = o.run.deck.find((x) => (x.uid as number) === uid);
  return c === undefined ? "a card" : cardLabel(c);
}

function nameOf(o: LtObs, key: ActionKey): string {
  const k = readKey(key);
  if (k !== null && k.t === "lay") return `Lay ${cardName(o.inner, k.card)} on carriage ${k.flatcar}`;
  if (k !== null) return `Take ${cardName(o.inner, k.card)} back`;
  if (key.startsWith(END) && parsePayload(key.slice(END.length)) !== null) return payloadsOf(game).name(key.slice(END.length), (uid: CardUid) => cardName(o.inner, uid as number));
  return spokenName(o.inner, key);
}

// ---- the engine ----------------------------------------------------------------------------------------------------

/** Undo (SPEC §6.9): a play or a hand choice is undoable when its events revealed nothing (the template's rule). */
const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    case "shuffled":
    case "intent":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

function stepOf(g: Game, s: LtState, a: LtAction): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  const r = step(g, s.inner, a.t === "inner" ? a.action : actOf(a));
  return r.ok ? { ok: true, state: { inner: r.state, seam: seamOf(r.events) }, action: a, log: r.events as unknown as Log<LtEvent> } : { ok: false, reason: REFUSED };
}

export const engine: Engine<Shape> = {
  // The bench's is SCHEMA * 100 + 1: a save of the chassis's own state, or of the bench's, is not this game's.
  // The train's turn keeps which carriages have activated and which were swapped in (2026-12-21): a fight saved before
  // that is not this one's. Nor is one saved before it kept its fires, its cows and what waits for the next turn, or before
  // the fight held the cards laid (2026-12-22).
  schema: SCHEMA * 100 + 5,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), seam: [] }),
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => {
    const g = played(s.inner);
    const inner = observe(g, s.inner);
    const legal = legalOf(g, s, inner);
    const train = (s.inner.run.mech?.[TRAIN] ?? null) as TrainRun | null;
    const berths = berthCards(s.inner.run, train);
    const flatcars = train === null ? 0 : fightFlatcars(trainTuning(g), train, boltedOf(g, s.inner.run));
    return { inner, lays: laidOn(g, s.inner), seam: s.seam, fight: fightOf(g, s, inner, legal), legal, flatcars, ...(train === null ? {} : { carriages: train.flatcars }), ...(berths.length === 0 ? {} : { berths }) };
  },
  legal: (o) => o.legal,
  step: (s, key) => {
    const g = played(s.inner);
    const a = actionOf(g, s, key);
    return a === null ? { ok: false, reason: REFUSED } : stepOf(g, s, a);
  },
  present: (s) => ({ inner: playerView(s.inner), ...trainOn(s.inner) }),
  fold: (v, e) => {
    if (e.e === "words" || e.e === "soak" || e.e === "through") return v;
    const g = e as GameEvent;
    return { inner: foldEvents(v.inner, [{ block: "play", label: "", children: [g] }], STATUSES), ...foldTrain(v, g) };
  },
  differ: (a, b) => {
    const keys: string[] = (Object.keys(a.inner) as (keyof View)[]).filter((k) => JSON.stringify(a.inner[k]) !== JSON.stringify(b.inner[k]));
    for (const k of ["cars", "boarders", "lays"] as const) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) keys.push(k);
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => withLastWords(soaks(carBlocks(playerEvents(blocksOf(log), before.inner, after.inner) as readonly EventBlock[])), before.inner) as unknown as Log<LtEvent>,
  name: nameOf,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  // A scene between acts is said by its own pages as they come (pages.tsx `over`), not all at once with the step.
  narrate: (log, before, after) => narrate(sceneless(blocksOf(log)), before.inner, after.inner, { turns: "rule" }),
  own: (a) => a.t === "lay" || a.t === "lift" || OWN.has(a.action.t),
  // A lay is taken back like any step; one over a loaded carriage may draw as the old card leaves.
  undoable: (a, log) => (a.t !== "inner" || UNDOABLE.has(a.action.t)) && !walk(blocksOf(log), reveals),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(blocksOf(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(blocksOf(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  marks: (log, before) => coreMarks(game, blocksOf(log), before.inner),
  // A run that opens on a fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first.inner),
  seedIfOver: (s) => (s.inner.screen.screen === "over" ? s.inner.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (p, s) => (p.coldOpensSeen.includes(s.inner.run.coldOpen) ? p : { ...p, coldOpensSeen: [...p.coldOpensSeen, s.inner.run.coldOpen] }),
    afterRun: (p, s) => profileAfterRun(p, s.inner),
  },
  // A player of the pack reads `inner`. A turn it plays in a fight ends on a payload: here, each card the payload lays is
  // laid on its flatcar, in flatcar order, then the whistle. Every other key is the pack's own.
  pack: {
    state: (s) => s.inner,
    route: (_s, keys) =>
      keys.flatMap((k): ActionKey[] => {
        const w = k.startsWith(END) ? parsePayload(k.slice(END.length)) : null;
        return w === null ? [k as ActionKey] : [...w.lays.map(layKey), endKey(w.lever)];
      }),
    // A state of the pack's as this engine holds it (the generated sweep starts each page here).
    enter: (pack) => ({ inner: pack as GameState, seam: [] }),
  },
};
