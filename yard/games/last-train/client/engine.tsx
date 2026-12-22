// Last Train's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with the game's pack,
// under the cards the player marks to lay before the whistle, the way the bench fixture wraps the chassis
// (packages/shell/test/bench/engine.tsx). The contract is shape.tsx and the early slice's contract.md, section 3.
//
// A lay rides the end of the turn's payload (mechanics/train/payload.ts), and nothing of the fight changes until the
// whistle (promise 2), so the marked lays are this engine's state beside the pack's (`LtState.lays`), stepped, recorded
// and undone like any step: `lay:<uid>@<flatcar>` marks one, `lift:<uid>` takes it back. END TURN is the pack's
// `endTurn:<payload of the marked lays>`, HIGHBALL the same with `:hb` and Wide open with `:wo`. The module's own `problem`
// is the only rule for what may be laid (B5.29-page-says): the page keeps none of its own. Every other action is the
// pack's, by its key. The sight's moves are the pack's too, each foe the train can reach offered at any time in the turn,
// where the pack's own list stops at one a turn for the players that take whatever is listed.
//
// The presented view adds the train's cars and boarders and the marked lays to the pack's view, folded from the train's
// events, so a car coupled at the whistle stands on the stage before it fires. The shown log wraps each car's fire and
// its acts in a `car` block, so the cue table sets the car's pose and shot before its hits (contract.md, `shown`).

import type { Action, CardUid, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import {
  NEW_PROFILE,
  actionKey,
  SCHEMA,
  cardLabel,
  contentHash,
  continueRetired,
  createLog,
  encSim,
  foldEvents,
  gameForRun,
  legalAction,
  mechActProblem,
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
import { fight } from "../content/keys.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS, openFight, startRun } from "../content/starts.ts";
import { aimOf, aimPayload, aimedAt } from "../mechanics/train/aim.ts";
import { aimAhead, playAhead, swingAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { layCost, leverCost, parsePayload, payloadOf, swingPayload, whistleEnds, whistlePrice } from "../mechanics/train/payload.ts";
import { carsAimed, ctxOf, trainIn } from "../mechanics/train/port.ts";
import { berthCards, fightFlatcars } from "../mechanics/train/runstate.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { Lever, TrainCtx, TrainRun } from "../mechanics/types.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import { keepAhead } from "./ahead.tsx";
import type { Riding } from "./rail/parts.ts";
import { NO_RIDING, ridingAfter, ridingNext } from "./rail/parts.ts";
import { lastWordsOf } from "./said.ts";
import type { AshView, FightObs, Lay, LayEvent, LtAction, LtEvent, LtObs, LtState, LtView, Pull, PullPrice, Shape, Started, TrainView } from "./shape.tsx";
import { ACT_CARD, BLOCK, layKey, liftKey, openKey, readKey } from "./shape.tsx";
import { foeRole } from "./table.tsx";
import { ALIGHT_ALREADY } from "./words.tsx";

const STATUSES = statusTableOf(game);
const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));
const REFUSED = "That is no longer possible.";
const END = "endTurn:";

const played = (s: GameState): Game => gameForRun(game, s.run);
/** The fight on `s`, read with the log off: nothing written to it reaches the state's log. */
const quiet = (g: Game, s: GameState): EncSim => encSim({ game: g, state: s, log: createLog(false) });

/** The pack's state is a fight's player turn with no choice open and no outcome: where cards are marked to lay. */
function onTurn(s: GameState): boolean {
  if (s.screen.screen !== "encounter") return false;
  const enc = s.screen.enc;
  return enc.phase === "player" && enc.pending === null && enc.outcome === null;
}

/** The lays in flatcar order, as the payload writes them and the state keeps them. */
const byFlatcar = (lays: readonly Lay[]): Lay[] => [...lays].sort((a, b) => a.flatcar - b.flatcar);
const endKey = (lays: readonly Lay[], lever: Lever): ActionKey => `${END}${payloadOf({ lays, lever })}` as ActionKey;

/** Whether the module takes this end of the turn on `s` now: core `legalAction` of `endTurn:<payload>`, read straight from the module's `problem`. */
function takes(g: Game, s: GameState, payload: string): boolean {
  return onTurn(s) && payloadsOf(g).problem(quiet(g, s), payload) === null;
}

/** The lever's notches past End turn: HIGHBALL and Wide open. */
const PULLS: readonly Pull[] = ["highball", "wide"];

/** Whether the lever's notch is offered with these lays: the module takes it, and it does something (a laid car, or the module's own rule: a car to run or Drag to clear; a car not alight yet). */
function pulls(g: Game, s: GameState, lays: readonly Lay[], lever: Pull): boolean {
  if (!takes(g, s, payloadOf({ lays, lever }))) return false;
  if (lays.length > 0) return true;
  const es = quiet(g, s);
  const ts = trainIn(es);
  return ts !== null && whistleEnds(ctxOf(es, ts)).includes(payloadOf({ lays: [], lever }));
}

const sentence = (x: string): string => `${x.charAt(0).toUpperCase()}${x.slice(1)}.`;

/**
 * A pull too dear once the cards laid are paid for, against the energy the page counts. Regression (a player's look,
 * 2026-12-22): "Laying Powder Car and Headbutt costs 2 energy and Wide open 3 more: you have 2.", beside a gauge at 0.
 */
function dearAfter(es: EncSim, lays: readonly Lay[], lever: Pull): string | null {
  const ts = trainIn(es);
  if (ts === null) return null;
  const ctx = ctxOf(es, ts);
  const [cost, left] = [leverCost(ctx, lever), ctx.port.energy() - whistlePrice(ctx, { lays, lever: "end" }).energy];
  if (cost <= left) return null;
  return `${lever === "wide" ? "Wide open" : "Highball"} costs ${cost} energy, and the ${lays.length === 1 ? "card you laid leaves" : "cards you laid leave"} you ${left <= 0 ? "none" : left}.`;
}

/** Why the lever can't be pulled to a notch now, in the module's own words, or null where it can. */
function pullRefused(g: Game, s: GameState, lays: readonly Lay[], lever: Pull): string | null {
  if (!onTurn(s) || pulls(g, s, lays, lever)) return null;
  const why = payloadsOf(g).problem(quiet(g, s), payloadOf({ lays, lever }));
  if (why !== null) return (lays.length > 0 ? dearAfter(quiet(g, s), lays, lever) : null) ?? sentence(why);
  return lever === "wide" ? ALIGHT_ALREADY : "No carriage holds a card yet, so there is nothing to run again.";
}

/** A pull's price as the module reckons it (payload.ts `whistlePrice`), and why it can't be made. */
const pullPrice = (g: Game, s: GameState, lays: readonly Lay[], ctx: TrainCtx, lever: Pull): PullPrice => ({ energy: leverCost(ctx, lever), cinders: whistlePrice(ctx, { lays, lever }).cinders ?? 0, why: pullRefused(g, s, lays, lever) });

/** The sight set on a foe, as the pack's own act. */
const aimAct = (foe: number): Action => ({ t: "mech", id: TRAIN, payload: aimPayload(foe) });
/** The foe an action of the pack's sets the sight on, or null. */
const aimed = (a: Action): number | null => (a.t === "mech" && a.id === TRAIN ? aimedAt(a.payload) : null);
/** Each foe standing but the one in the sight, and why the sight can't be set on it: null where it can. */
function sights(g: Game, s: GameState): readonly { readonly foe: number; readonly why: string | null }[] {
  if (!onTurn(s)) return [];
  const es = quiet(g, s);
  const ts = trainIn(es);
  if (ts === null) return [];
  const now = aimOf(ctxOf(es, ts));
  return es.enc.enemies.map((e) => e.uid as number).filter((foe) => foe !== now).map((foe) => ({ foe, why: mechActProblem(es, TRAIN, aimPayload(foe)) }));
}

const inHand = (s: GameState, card: number): boolean => s.screen.screen === "encounter" && s.screen.enc.piles.hand.some((h) => (h.uid as number) === card);

/**
 * Whether the marked lays stand on `after`, a state an inner step from `before` made: the same fight's same player
 * turn, every marked card still in the hand, and the payload still one the module takes (while a choice is open, only
 * the cards are read: the choice's answer is read again after it).
 */
function laysStand(g: Game, before: GameState, after: GameState, lays: readonly Lay[]): boolean {
  if (lays.length === 0 || before.screen.screen !== "encounter" || after.screen.screen !== "encounter") return false;
  const a = after.screen.enc;
  const b = before.screen.enc;
  if (a.key !== b.key || a.turn !== b.turn || a.phase !== "player" || a.outcome !== null) return false;
  if (!lays.every((l) => inHand(after, l.card))) return false;
  return a.pending !== null || takes(g, after, payloadOf({ lays, lever: "end" }));
}

/** A card laid over a loaded carriage as the pack's own act (core `Mechanic.acts`): the old card is back in the hand at once. */
const swingAct = (l: Lay): Action => ({ t: "mech", id: TRAIN, payload: swingPayload(l) });

/** Whether a card can be laid over a loaded carriage now, every card marked still standing after it. */
const swings = (g: Game, s: GameState, l: Lay, lays: readonly Lay[]): boolean => legalAction(g, s, actionKey(swingAct(l))) !== null && keepsLays(g, s, swingAct(l), lays);

/** Rule 1 of the legal actions: a play while lays are marked is offered only where they still stand after it (or it ends the fight). */
function keepsLays(g: Game, s: GameState, play: Action, lays: readonly Lay[]): boolean {
  if (lays.length === 0) return true;
  const r = step(g, s, play, { events: false });
  if (!r.ok) return false;
  const after = r.state;
  if (after.screen.screen !== "encounter" || after.screen.enc.outcome !== null) return true;
  return laysStand(g, s, after, lays);
}

const innerLegal = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as string as ActionKey, action: { t: "inner", action: l.action } }));

/** Where a start stands, or null in a run. */
function startAt(s: LtState): Started | null {
  if (s.start === undefined) return null;
  const { screen } = s.inner;
  const at = !s.start.opened ? "door" : screen.screen === "encounter" ? "fight" : screen.screen === "over" ? "lost" : "won";
  return { id: s.start.id, at };
}

/** The legal actions, in the order the page draws them: plays, END TURN, HIGHBALL, Wide open, the sight's moves, lays, lifts on a turn; the pack's anywhere else. A start is its one fight: it opens, and past it nothing is legal. */
function legalOf(g: Game, s: LtState, o: Observation): Legal<Shape>[] {
  const start = startAt(s);
  if (start !== null && start.at !== "fight") return start.at === "door" ? [{ key: openKey(start.id), action: { t: "open" } }] : [];
  if (!onTurn(s.inner)) return innerLegal(o);
  const es = quiet(g, s.inner);
  const ts = trainIn(es);
  const marked = new Set(s.lays.map((l) => l.card));
  const out: Legal<Shape>[] = [];
  for (const l of o.legal) if (l.action.t === "play" && !marked.has(l.action.card) && keepsLays(g, s.inner, l.action, s.lays)) out.push({ key: l.key as string as ActionKey, action: { t: "inner", action: l.action } });
  const end = payloadOf({ lays: s.lays, lever: "end" });
  if (takes(g, s.inner, end)) out.push({ key: endKey(s.lays, "end"), action: { t: "inner", action: { t: "endTurn", payload: end } } });
  for (const lever of PULLS) if (pulls(g, s.inner, s.lays, lever)) out.push({ key: endKey(s.lays, lever), action: { t: "inner", action: { t: "endTurn", payload: payloadOf({ lays: s.lays, lever }) } } });
  for (const x of sights(g, s.inner)) if (x.why === null) out.push({ key: actionKey(aimAct(x.foe)) as string as ActionKey, action: { t: "inner", action: aimAct(x.foe) } });
  if (ts !== null) {
    const taken = new Set(s.lays.map((l) => l.flatcar));
    for (const h of es.enc.piles.hand) {
      const card = h.uid as number;
      if (marked.has(card)) continue;
      for (let flatcar = 1; flatcar <= ts.flatcars; flatcar++) {
        if (taken.has(flatcar)) continue;
        if (ts.cars[String(flatcar)] !== undefined) {
          if (swings(g, s.inner, { card, flatcar }, s.lays)) out.push({ key: layKey({ card, flatcar }), action: { t: "lay", card, flatcar, swing: true } });
          continue;
        }
        if (takes(g, s.inner, payloadOf({ lays: [...s.lays, { card, flatcar }], lever: "end" }))) out.push({ key: layKey({ card, flatcar }), action: { t: "lay", card, flatcar } });
      }
    }
  }
  for (const l of s.lays) out.push({ key: liftKey(l.card), action: { t: "lift", card: l.card } });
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
  const reserved = s.lays.reduce((n, l, nth) => n + layCost(ctx, l.card, nth), 0);
  const ahead = (lever: Lever) => (legal.some((l) => l.key === endKey(s.lays, lever)) ? turnAhead(g, s.inner, payloadOf({ lays: s.lays, lever })) : null);
  const fight: FightObs = {
    train,
    ash: (o.screen.mech?.[ASH] ?? null) as unknown as AshView | null,
    energy: o.screen.energy - reserved,
    reserved,
    highballCost: leverCost(ctx, "highball"),
    end: ahead("end"),
    highball: ahead("highball"),
    wide: ahead("wide"),
    pulls: { highball: pullPrice(g, s.inner, s.lays, ctx, "highball"), wide: pullPrice(g, s.inner, s.lays, ctx, "wide") },
    unreached: Object.fromEntries(sights(g, s.inner).flatMap((x) => (x.why === null ? [] : [[String(x.foe), sentence(x.why)]]))),
    aim: aimOf(ctx),
    aimed: carsAimed(es, { ...ts, cars: { ...ts.cars, ...Object.fromEntries(s.lays.map((l) => [String(l.flatcar), l.card])) } }),
  };
  // Any other end of the turn (a card held over a carriage, a foe or the ground) is read when the page asks for it, from
  // this state.
  keepAhead(fight, (w) => {
    if (w.play !== undefined) return playAhead(g, s.inner, w.play, payloadOf(w));
    if (w.swing !== undefined) return swingAhead(g, s.inner, swingPayload(w.swing), payloadOf(w));
    return w.sight === undefined ? turnAhead(g, s.inner, payloadOf(w)) : aimAhead(g, s.inner, w.sight, payloadOf(w));
  });
  return fight;
}

/** The action a key names on `s`, or null: a lay and a lift by this engine's rule, the lever's notches as offered, every other key as the pack reads it. */
function actionOf(g: Game, s: LtState, key: ActionKey): LtAction | null {
  const start = startAt(s);
  if (start !== null && start.at !== "fight") return start.at === "door" && key === openKey(start.id) ? { t: "open" } : null;
  const k = readKey(key);
  const turn = onTurn(s.inner);
  if (k !== null && k.t === "lay") {
    if (!turn || s.lays.some((l) => l.card === k.card || l.flatcar === k.flatcar)) return null;
    const lay = { card: k.card, flatcar: k.flatcar };
    if (trainIn(quiet(g, s.inner))?.cars[String(k.flatcar)] !== undefined) return swings(g, s.inner, lay, s.lays) ? { t: "lay", ...lay, swing: true } : null;
    return takes(g, s.inner, payloadOf({ lays: [...s.lays, { card: k.card, flatcar: k.flatcar }], lever: "end" })) ? { t: "lay", card: k.card, flatcar: k.flatcar } : null;
  }
  if (k !== null) return turn && s.lays.some((l) => l.card === k.card) ? { t: "lift", card: k.card } : null;
  if (turn && key.startsWith(END)) {
    const end = key === endKey(s.lays, "end") && takes(g, s.inner, payloadOf({ lays: s.lays, lever: "end" }));
    const hb = key === endKey(s.lays, "highball") && pulls(g, s.inner, s.lays, "highball");
    const wide = key === endKey(s.lays, "wide") && takes(g, s.inner, payloadOf({ lays: s.lays, lever: "wide" }));
    return end || hb || wide ? { t: "inner", action: { t: "endTurn", payload: key.slice(END.length) } } : null;
  }
  const l = legalAction(g, s.inner, key);
  if (l === null) return null;
  if (turn && l.action.t === "play" && (s.lays.some((x) => x.card === (l.action as { card: number }).card) || !keepsLays(g, s.inner, l.action, s.lays))) return null;
  return { t: "inner", action: l.action };
}

// ---- the log -------------------------------------------------------------------------------------------------------

const layBlock = (events: readonly LayEvent[]): EventBlock => ({ block: BLOCK.lay, label: "", children: events }) as unknown as EventBlock;
const blocksOf = (log: Log<LtEvent>): readonly EventBlock[] => log as unknown as readonly EventBlock[];
const isLay = (b: EventBlock): boolean => (b.block as string) === BLOCK.lay;
/** The pack's blocks of a step's log: every block but the client's own. */
const packBlocks = (log: Log<LtEvent>): EventBlock[] => blocksOf(log).filter((b) => !isLay(b));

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
 * and they change her Block, the leaving stays first, as it was, its `soak` before it.
 */
function soaks(entries: readonly LogEntry[]): LogEntry[] {
  const out: LogEntry[] = [];
  // Where the carriage a hit knocks loose begins to leave: its card's move, then the train's `loose`.
  let leaving: { readonly at: number; readonly flatcar: number } | null = null;
  for (let i = 0; i < entries.length; i++) {
    const x = entries[i]!;
    if ("block" in x) {
      out.push({ ...x, children: soaks(x.children) });
      continue;
    }
    if (trainEvent(x) && x.ev === "loose") {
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
    if (took === 0 || leaving === null) {
      out.push(x);
      leaving = null;
      continue;
    }
    const left = out.splice(leaving.at);
    const soak = { e: "soak", flatcar: leaving.flatcar, n: took } as unknown as GameEvent;
    const next = entries[i + 1];
    const spent = next !== undefined && !("block" in next) && next.e === "block" && next.unit.unit === "player" ? [next] : [];
    out.push(...(left.some(onDaisy) ? [soak, ...left, x, ...spent] : [x, ...spent, soak, ...left]));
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

/** The cars and boarders of the fight on `s` (empty off a fight); a boarder felled stands nowhere (run.ts `sitsOut`). */
function trainOn(s: GameState): Pick<LtView, "cars" | "boarders" | "riding"> {
  if (s.screen.screen !== "encounter") return { cars: {}, boarders: {}, riding: NO_RIDING };
  const ts = trainIn(quiet(played(s), s));
  if (ts === null) return { cars: {}, boarders: {}, riding: NO_RIDING };
  const standing = new Set(s.screen.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
  const boarders = Object.fromEntries(Object.entries(ts.boarders).filter(([, foe]) => standing.has(foe)));
  return { cars: { ...ts.cars }, boarders, riding: { alight: ts.alight, cows: ts.cows, cab: ts.cab } };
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
    case "couple": {
      const card = e.about?.card as number | undefined;
      if (card === undefined) return { cars, boarders, lays };
      return { cars: { ...cars, [at]: card }, boarders, lays: lays.filter((l) => l.card !== card) };
    }
    case "loose":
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

/** What rides the train after an event (rail/parts.ts): nothing where a fight starts or ends. */
function foldRiding(v: LtView, e: GameEvent): Riding {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return NO_RIDING;
  if (e.e === "turnStarted") return ridingNext(v.riding);
  return trainEvent(e) ? ridingAfter(v.riding, e.ev, e.about?.card as number | undefined, e.n) : v.riding;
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
  if (o.start?.at === "door") return `Open ${game.content.cases[fight(STARTS[o.start.id].fight)]!.name}`;
  if (key.startsWith(END) && parsePayload(key.slice(END.length)) !== null) return payloadsOf(game).name(key.slice(END.length), (uid: CardUid) => cardName(o.inner, uid as number));
  return spokenName(o.inner, key);
}

// ---- the engine ----------------------------------------------------------------------------------------------------

/** Undo (SPEC §6.9): a play, a hand choice or a move of the sight is undoable when its events revealed nothing (the template's rule). */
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

/**
 * The pack's state with the scenes of the row it came to seen, as core's own step sees them at the player's next action
 * (run/map.ts `passRowScenes`): a lay and a lift are the player's actions too, so a scene drawn over a fight is not drawn
 * again once one is made. The state itself where no scene shows.
 */
export function scenesSeen(inner: GameState): GameState {
  if (inner.run.map?.scenes === undefined) return inner;
  const out = structuredClone(inner);
  delete out.run.map!.scenes;
  return out;
}

function stepOf(g: Game, s: LtState, a: LtAction): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  switch (a.t) {
    case "open": {
      const r = openFight(g, s.start!.id, s.inner);
      return { ok: true, state: { inner: r.state, lays: [], seam: [], start: { ...s.start!, opened: true } }, action: a, log: r.events as unknown as Log<LtEvent> };
    }
    case "lay": {
      if (a.swing === true) {
        const r = step(g, s.inner, swingAct(a));
        if (!r.ok) return { ok: false, reason: REFUSED };
        return { ok: true, state: { inner: r.state, lays: s.lays, seam: [] }, action: a, log: r.events as unknown as Log<LtEvent> };
      }
      const lays = byFlatcar([...s.lays, { card: a.card, flatcar: a.flatcar }]);
      return { ok: true, state: { inner: scenesSeen(s.inner), lays, seam: [] }, action: a, log: [layBlock([{ e: "laid", card: a.card, flatcar: a.flatcar }])] as unknown as Log<LtEvent> };
    }
    case "lift": {
      const flatcar = s.lays.find((l) => l.card === a.card)!.flatcar;
      return { ok: true, state: { inner: scenesSeen(s.inner), lays: s.lays.filter((l) => l.card !== a.card), seam: [] }, action: a, log: [layBlock([{ e: "lifted", card: a.card, flatcar }])] as unknown as Log<LtEvent> };
    }
    case "inner": {
      const r = step(g, s.inner, a.action);
      if (!r.ok) return { ok: false, reason: REFUSED };
      const lays = laysStand(g, s.inner, r.state, s.lays) ? s.lays : [];
      // Lays a step lets go of with nothing that empties them as the log folds (a choice that took a marked card) go back
      // to the hand by events, so the presented lays end where the state's do.
      const dropped = lays.length === 0 && s.lays.length > 0 && !walk(r.events, clearsLays) ? [layBlock(s.lays.map((l) => ({ e: "lifted", card: l.card, flatcar: l.flatcar })))] : [];
      return { ok: true, state: { inner: r.state, lays, seam: seamOf(r.events) }, action: a, log: [...r.events, ...dropped] as unknown as Log<LtEvent> };
    }
  }
}

/** Each start as it waits at its fight. */
const starts = Object.fromEntries((Object.keys(STARTS) as StartId[]).map((id) => [id, (n: number): LtState => ({ inner: startRun(game, id, n), lays: [], seam: [], start: { id, opened: false } })]));

/**
 * A run another build saved, as this one goes on with it: the pack's state moved onto the content as it is (core
 * `continueRetired`), or null where that content, or this page, can't show it. The game changes several times a day while
 * its player is in the middle of a run (2026-12-22: every new build refused the run of the last).
 */
function goesOn(saved: LtState): LtState | null {
  const inner = continueRetired(game, saved.inner);
  if (inner === null) return null;
  const s: LtState = { ...saved, inner };
  try {
    engine.observe(s);
    engine.present(s);
  } catch {
    return null;
  }
  return s;
}

export const engine: Engine<Shape> = {
  // The bench's is SCHEMA * 100 + 1: a save of the chassis's own state, or of the bench's, is not this game's.
  // The train's turn keeps which carriages have activated and which were swapped in (2026-12-21): a fight saved before
  // that is not this one's. Nor is one saved before it kept its fires, its cows and what waits for the next turn (2026-12-22).
  schema: SCHEMA * 100 + 4,
  migrateSave: (state) => goesOn(state as LtState),
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), lays: [], seam: [] }),
  starts,
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => {
    const g = played(s.inner);
    const inner = observe(g, s.inner);
    const legal = legalOf(g, s, inner);
    const train = (s.inner.run.mech?.[TRAIN] ?? null) as TrainRun | null;
    const berths = berthCards(s.inner.run, train);
    const flatcars = train === null ? 0 : fightFlatcars(trainTuning(g), train, new Set(s.inner.run.relics.map(String)));
    const start = startAt(s);
    return { inner, lays: s.lays, seam: s.seam, fight: fightOf(g, s, inner, legal), legal, flatcars, ...(start === null ? {} : { start }), ...(train === null ? {} : { carriages: train.flatcars }), ...(berths.length === 0 ? {} : { berths }) };
  },
  legal: (o) => o.legal,
  step: (s, key) => {
    const g = played(s.inner);
    const a = actionOf(g, s, key);
    const r = a === null ? ({ ok: false, reason: REFUSED } as const) : stepOf(g, s, a);
    return r.ok && s.start !== undefined && r.state.start === undefined ? { ...r, state: { ...r.state, start: s.start } } : r;
  },
  present: (s) => ({ inner: playerView(s.inner), ...trainOn(s.inner), lays: s.lays }),
  fold: (v, e) => {
    if (e.e === "laid") return { ...v, lays: byFlatcar([...v.lays.filter((l) => l.card !== e.card), { card: e.card, flatcar: e.flatcar }]) };
    if (e.e === "lifted") return { ...v, lays: v.lays.filter((l) => l.card !== e.card) };
    if (e.e === "words" || e.e === "soak" || e.e === "through") return v;
    const g = e as GameEvent;
    return { inner: foldEvents(v.inner, [{ block: "play", label: "", children: [g] }], STATUSES), ...foldTrain(v, g), riding: foldRiding(v, g) };
  },
  differ: (a, b) => {
    const keys: string[] = (Object.keys(a.inner) as (keyof View)[]).filter((k) => JSON.stringify(a.inner[k]) !== JSON.stringify(b.inner[k]));
    for (const k of ["cars", "boarders", "lays", "riding"] as const) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) keys.push(k);
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => withLastWords(soaks(carBlocks([...(playerEvents(packBlocks(log), before.inner, after.inner) as readonly EventBlock[]), ...blocksOf(log).filter(isLay)])), before.inner) as unknown as Log<LtEvent>,
  name: nameOf,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  // A scene between acts is said by its own pages as they come (pages.tsx `over`), not all at once with the step.
  narrate: (log, before, after) => narrate(sceneless(packBlocks(log)), before.inner, after.inner, { turns: "rule" }),
  own: (a) => a.t === "lay" || a.t === "lift" || (a.t === "inner" && (OWN.has(a.action.t) || aimed(a.action) !== null)),
  // A lay is taken back like any step; one over a loaded carriage is done at once, and may draw as the old card leaves.
  undoable: (a, log) => a.t !== "open" && (a.t === "lift" || (a.t === "lay" ? a.swing !== true || !walk(packBlocks(log), reveals) : (UNDOABLE.has(a.action.t) || aimed(a.action) !== null) && !walk(packBlocks(log), reveals))),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(packBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(packBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  marks: (log, before) => coreMarks(game, packBlocks(log), before.inner),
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
  // marked on its flatcar, in flatcar order, then the whistle. Lays marked before the turn are lifted first, so the
  // pack's plays meet the hand as the player reads it. Every other key is the pack's own.
  pack: {
    state: (s) => s.inner,
    route: (s, keys) => {
      const lifts = onTurn(s.inner) ? s.lays.map((l) => liftKey(l.card)) : [];
      return [
        ...lifts,
        ...keys.flatMap((k): ActionKey[] => {
          const w = k.startsWith(END) ? parsePayload(k.slice(END.length)) : null;
          if (w === null) return [k as ActionKey];
          // A lay over a loaded carriage couples as it is made here, so the whistle blows the rest.
          const cars = trainIn(quiet(played(s.inner), s.inner))?.cars ?? {};
          return [...w.lays.map(layKey), endKey(w.lays.filter((l) => cars[String(l.flatcar)] === undefined), w.lever)];
        }),
      ];
    },
    // A state of the pack's as this engine holds it, nothing marked (the generated sweep starts each page here).
    enter: (pack) => ({ inner: pack as GameState, lays: [], seam: [] }),
  },
};
