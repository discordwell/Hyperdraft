// Beast's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with beast's pack, as the
// client template's, with one thing of its own: the pen's door (shape.tsx). In a fight's turn the player plays cards by
// the pack's own keys, sets the door on the pen (`door:<door>`, the client's staging, never the pack's state), and
// presses the play disc: the pack's own end of the turn with the door as set (`endTurn:<door>`). Every other action is
// the pack's own, by the pack's own key. The session in the shell is the only holder of the state, and it records the
// run from the setup and the keys, so `newRun` and `step` are deterministic.

import type { Action, EventBlock, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, cloneState, contentHash, foldEvents, gameForRun, legalAction, legalActions, newRun, observe, passRowScenes, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, Stepped, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { blockOf } from "../mechanics/pen/index.ts";
import type { PenView } from "../mechanics/pen/words.ts";
import type { DareRun } from "../mechanics/types.ts";
import { DARE, DOORS, PEN } from "../mechanics/types.ts";
import { DOOR_BLOCK, KEY } from "./shape.tsx";
import type { BeastEvent, BeastObs, BeastState, Door, DoorEvent, Shape } from "./shape.tsx";
import { inForce, menuOf, pressTitle, turnFrom, waits } from "./turn.tsx";

const played = (s: GameState) => gameForRun(game, s.run);

/** Beast's statuses: a fight's start and a thing coming in fold with every one of them at 0, as the pack holds them (X4c). */
const STATUSES = statusTableOf(game);

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

const REFUSED = "That is no longer possible.";

// ---- the log ---------------------------------------------------------------------------------------------------------

const blocksOf = (log: Log<BeastEvent>): readonly EventBlock[] => log as unknown as readonly EventBlock[];
const isDoor = (b: EventBlock): boolean => (b.block as string) === DOOR_BLOCK;
/** The pack's blocks of a step's log: every block but the door's. */
const packBlocks = (log: Log<BeastEvent>): EventBlock[] => blocksOf(log).filter((b) => !isDoor(b));
const doorBlock = (door: Door): EventBlock => ({ block: DOOR_BLOCK, label: "", children: [{ e: "door", door } satisfies DoorEvent as unknown as GameEvent] }) as unknown as EventBlock;
const doorEvents = (log: Log<BeastEvent>): DoorEvent[] => blocksOf(log).flatMap((b) => (isDoor(b) ? (b.children as unknown as DoorEvent[]) : []));

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/**
 * Undo (SPEC §6.9): a play or a hand choice is undoable when its events revealed nothing: no card out of the unseen
 * pile or into `revealed`, no shuffle, no intent, no arrival, no new turn, no end of the fight or the run. A door step
 * reveals nothing.
 */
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

// ---- the door ----------------------------------------------------------------------------------------------------------

/** A door step's key (`KEY.door`). */
const DOOR_KEY = /^door:(hold|shut)$/;

/**
 * The door after a step that is not a door step. The press sets it back to "hold", the pen's own (pen `endTurn.none`),
 * and so does every step that leaves the fight's turn. Within the turn a play keeps the player's setting while the pen
 * still offers it: a door set before the last card is played is the door the press uses, so playing a card never undoes
 * the player's choice behind his back. A setting the pen stops offering goes back to "hold", so the switch moves only
 * when it is touched or its setting is no longer possible. A choice from the hand keeps it.
 */
function doorAfter(prev: Door, action: Action, after: GameState): Door {
  if (action.t === "endTurn") return "hold";
  const s = after.screen;
  if (s.screen !== "encounter" || s.enc.outcome !== null || s.enc.phase !== "player") return "hold";
  if (s.enc.pending !== null) return prev;
  return menuOf(legalActions(played(after), after)).includes(prev) ? prev : "hold";
}

/** A door step: the player's setting, and the row's scenes passed, since setting the door is his action (core step.ts `passRowScenes`). */
function setDoor(s: BeastState, door: Door): BeastState {
  if (s.inner.run.map?.scenes === undefined) return { inner: s.inner, door };
  const inner = cloneState(s.inner);
  passRowScenes(inner);
  return { inner, door };
}

// ---- the legal actions and the steps -------------------------------------------------------------------------------------

/**
 * In a fight's turn: the pack's plays, a door setting for each door the pen offers other than the one in force, and the
 * press with the door in force. Anywhere else, the pack's legal actions as they are.
 */
function legalOf(o: BeastObs): Legal<Shape>[] {
  const pack = o.legal.map((l): Legal<Shape> => ({ key: l.key as string as ActionKey, action: l.action }));
  const t = o.turn;
  if (t === null) return pack;
  const press = pack.find((l) => l.key === KEY.press(t.door))?.action ?? { t: "endTurn", payload: t.door };
  return [
    ...pack.filter((l) => l.action.t !== "endTurn"),
    ...t.menu.filter((d) => d !== t.door).map((d): Legal<Shape> => ({ key: KEY.door(d), action: { t: "door", door: d } })),
    { key: KEY.press(t.door), action: press },
  ];
}

/** One action by its key, read again against the state, as `legalOf` offers it. */
function stepOf(s: BeastState, key: ActionKey): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  const g = played(s.inner);
  const set = DOOR_KEY.exec(key);
  if (set !== null) {
    const door = set[1] as Door;
    const menu = waits(s.inner) ? menuOf(legalActions(g, s.inner)) : [];
    if (!menu.includes(door) || inForce(menu, s.door) === door) return { ok: false, reason: REFUSED };
    return { ok: true, state: setDoor(s, door), action: { t: "door", door }, log: [doorBlock(door)] as unknown as Log<BeastEvent> };
  }
  const l = legalAction(g, s.inner, key);
  if (l === null) return { ok: false, reason: REFUSED };
  // In a fight's turn the press is the door in force alone: the pack takes "hold" under a door a thing has shut too.
  if (l.action.t === "endTurn" && waits(s.inner) && l.action.payload !== inForce(menuOf(legalActions(g, s.inner)), s.door)) return { ok: false, reason: REFUSED };
  const r = step(g, s.inner, l.action);
  if (!r.ok) return { ok: false, reason: REFUSED };
  return { ok: true, state: { inner: r.state, door: doorAfter(s.door, l.action, r.state) }, action: l.action, log: r.events as unknown as Log<BeastEvent> };
}

// ---- the names and lines -------------------------------------------------------------------------------------------

/** An action's name: a door setting by what it sets, the press by what it does with the door in force (its plan's name). */
function nameOf(o: BeastObs, key: ActionKey): string {
  const set = DOOR_KEY.exec(key);
  if (set !== null) return set[1] === "shut" ? "Shut the door" : "Hold the door";
  if (key.startsWith("endTurn:")) {
    const door = key.slice("endTurn:".length);
    const plan = (DOORS as readonly string[]).includes(door) ? o.turn?.plans[door as Door] : undefined;
    if (plan !== undefined) return o.turn !== null && o.turn !== undefined && o.turn.door === door ? pressTitle(o.turn) : plan.name;
  }
  return spokenName(o, key);
}

/** A door step's line for the log and the live region. */
const doorLine = (e: DoorEvent): string => (e.door === "shut" ? "You'll shut the door when you end the turn." : "You'll hold the door when you end the turn.");

/** The pack's blocks as a player may see them (judged together: `playerEvents` reads the whole step), then the door's. */
const shownOf = (log: Log<BeastEvent>, before: BeastObs, after: BeastObs): Log<BeastEvent> =>
  [...(playerEvents(packBlocks(log), before, after) as readonly EventBlock[]), ...blocksOf(log).filter(isDoor)] as unknown as Log<BeastEvent>;

/**
 * What is in his cells this run (`BeastObs.inCells`): the heads of every cell in the pen's block (the fights won), and
 * this fight's caught, which the block takes as the fight closes.
 */
function inCellsOf(inner: GameState, o: { readonly screen: { readonly view: string; readonly mech?: Readonly<Record<string, unknown>> } }): number {
  const block = inner.run.mech?.[PEN];
  const kept = block === undefined ? 0 : blockOf(block).cells.reduce((a, c) => a + c.heads, 0);
  const pen = o.screen.view === "encounter" ? (o.screen.mech?.[PEN] as PenView | undefined) : undefined;
  return kept + (pen?.caught ?? 0);
}

// ---- the engine ------------------------------------------------------------------------------------------------------

export const engine: Engine<Shape> = {
  // The chassis's own state is SCHEMA: a save of it, which holds no door, is not beast's.
  schema: SCHEMA * 100 + 1,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), door: "hold" }),
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => {
    const g = played(s.inner);
    const o = observe(g, s.inner);
    const last = s.inner.run.lastEncounter;
    const wonLast = o.screen.view === "reward" && last !== null && last.result === "victory" ? (last.case as string) : null;
    const owed = ((s.inner.run.mech?.[DARE] as DareRun | undefined)?.owed ?? []).slice();
    return { ...o, door: s.door, turn: turnFrom(g, s.inner, s.door, o), inCells: inCellsOf(s.inner, o), wonLast, owed };
  },
  legal: legalOf,
  step: stepOf,
  present: (s) => playerView(s.inner),
  // A door step changes nothing the presented view holds.
  fold: (view, event) => (event.e === "door" ? view : foldEvents(view, [{ block: "play", label: "", children: [event as GameEvent] }], STATUSES)),
  differ: (a, b) => {
    const keys = (Object.keys(a) as (keyof typeof a)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: shownOf,
  // A control's words are a player's, never the typed command's ids and arrows (protocol `spokenName`; WORDS.md rule 7).
  name: nameOf,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => [...narrate(packBlocks(log), before, after, { turns: "rule" }), ...doorEvents(log).map(doorLine)],
  own: (a) => a.t === "door" || OWN.has(a.t),
  undoable: (a, log) => a.t === "door" || (UNDOABLE.has(a.t) && !walk(packBlocks(log), reveals)),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(packBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(packBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  // Each fight, each card played in it and the hero's health, for `pnpm yard runs`: the pack's events say them.
  marks: (log, before) => coreMarks(game, packBlocks(log), before),
  // A run opens on a cold open fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first),
  seedIfOver: (s) => (s.inner.screen.screen === "over" ? s.inner.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<typeof NEW_PROFILE>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (p, s) => (p.coldOpensSeen.includes(s.inner.run.coldOpen) ? p : { ...p, coldOpensSeen: [...p.coldOpensSeen, s.inner.run.coldOpen] }),
    afterRun: (p, s) => profileAfterRun(p, s.inner),
  },
  // A player of the pack reads `inner`. Its keys are this engine's, but for the press: a press of a door not in force is
  // made by setting the door first. Each key is read against the state the keys before it leave (a play can open or
  // close the shut), and a door the pen does not offer is pressed as the door in force, which is what the pack does with
  // it (a hold under a door a thing has shut, or at the lock, is that shut). Past a key this engine refuses, the rest go
  // as they are: the player is asked again from where they lead.
  pack: {
    state: (s) => s.inner,
    // A state of the pack's as this engine holds it, the door as the pen's own: what the generated sweep starts each page
    // from (LN116; harness/checks/page/sweep.tsx).
    enter: (inner) => ({ inner: inner as GameState, door: "hold" }),
    route: (s, keys) => {
      const out: ActionKey[] = [];
      let at: BeastState | null = s;
      const take = (key: ActionKey) => {
        out.push(key);
        if (at === null) return;
        const r = stepOf(at, key);
        at = r.ok ? r.state : null;
      };
      for (const k of keys) {
        const want = k.startsWith("endTurn:") ? k.slice("endTurn:".length) : null;
        if (at === null || want === null || !waits(at.inner)) {
          take(k as ActionKey);
          continue;
        }
        const menu = menuOf(legalActions(played(at.inner), at.inner));
        const now = inForce(menu, at.door);
        if (want === now) take(k as ActionKey);
        else if ((menu as readonly string[]).includes(want)) {
          take(KEY.door(want as Door));
          take(k as ActionKey);
        } else take(KEY.press(now));
      }
      return out;
    },
  },
};
