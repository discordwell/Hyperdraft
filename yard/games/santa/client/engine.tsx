// The engine as the browser sees it (packages/shell/src/game.ts `Engine`): the harness's chassis (packages/core) with
// the game's pack (../content/index.ts), and @yard/protocol's names and narration. The session in the shell is the only
// holder of the state; everything here is a function of it. The shell records the run itself, from the setup and the
// action keys (packages/shell/src/session/record.ts), so a game's engine carries no recorder.
//
// The client template (docs/yard/harness/X5-shell.md section 3): `pnpm yard new` copies this folder to
// yard/games/<id>/client/, where every path below reaches the same files. Every file is .tsx so the harness's own
// TypeScript project (harness/tsconfig.json, `**/*.ts`) does not compile it without the DOM.

import type { Action, EventBlock, Game, GameEvent, GameState, IntentView, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, continueRetired, createLog, economyValue, encSim, foldPlayerEvents, gameForRun, knownVariant, legalAction, mechState, modulesOf, newRun, observe, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, takesBack, variantsOf, withOpenStarted } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, ShellState, Variant } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { doors } from "../content/doors.ts";
import { opened } from "../content/tells.ts";
import { game } from "../content/index.ts";
import { lastOf } from "./last.ts";
import { binned } from "../content/green.ts";
import { HAND, ahead, away, brought, cardsMore, comes, fightOf, fullIn, leftOver, livesHere, nightOf, passedBy, sackOnMap, paying, presses, type Away, type Fight, type LeftOver, type Pays } from "../content/limit.ts";

/** What a cell of the run layer's grid holds: a fight, a find (goods or a lesson), a rest, or the way on. */
export type CellKind = "fight" | "find" | "rest" | "on";

/** A cell of the run layer's grid as it is drawn: what it holds, its glyph and number, its words, its column. */
export type Cell = {
  readonly kind: CellKind;
  readonly glyph: string;
  /** A number drawn in the cell (a rest's heal), or null. */
  readonly n: number | null;
  readonly tip: { readonly title: string; readonly line: string };
  readonly col: number;
};

/** A row of the run layer's grid already dug: the column the player dug through and what that cell held. */
export type Dug = { readonly col: number; readonly what: CellKind };

/**
 * What a view holds before an action: a card picked up, waiting for its target; the rows of the grid dug so far (kept
 * over a reload); a rest just taken, shown on its own page until the next step; how many pictures of the scenes the
 * run plays now the player has gone on from (views.tsx `sceneOver`), none again after each step; and the card in play
 * that did something last in the step replayed, for its plaque to light.
 */
export type Local = { readonly aim: number | null; readonly dug: readonly Dug[]; readonly rest: { readonly heal: number } | null; readonly scene: number; readonly fired: Fired | null; readonly paid: number | null; readonly left: Left | null; readonly came: Came | null; /** The signs of what each present brings hang on the map (gift-tags.tsx). */ readonly gifts: boolean };
/** The act that has just begun, till he goes on from its page: the health that came back on the way. */
export type Came = { readonly health: number };
/** A present just left at a desk: whose it is, and what they gave for it. */
export type Left = { readonly who: string; readonly gives: string };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "restSeen" } | { readonly t: "leftSeen" } | { readonly t: "cameSeen" } | { readonly t: "scene" } | { readonly t: "gifts" };

/** What the views draw from (Slice.model). */
export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: Observation | null;
  readonly shown: Observation | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly dug: readonly Dug[];
  readonly rest: { readonly heal: number } | null;
  /** The pictures of the scenes the run plays now that the player has gone on from. */
  readonly scene: number;
  /** The card in play that did something last in the step replayed. */
  readonly fired: Fired | null;
  /** What lies on the plate of the desk he stands at: the cookies the last fight paid. */
  readonly paid: number | null;
  readonly left: Left | null;
  readonly came: Came | null;
  readonly gifts: boolean;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: GameState;
  readonly obs: Observation;
  readonly action: Action;
  readonly event: GameEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** A cell of the run layer's grid (grid.tsx). */
  readonly place: Cell;
};

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

/** A card came off the unseen pile, or the pile was shuffled. */
const drew = (e: GameEvent): boolean => e.e === "shuffled" || (e.e === "cardMoved" && (e.from === "unseen" || e.to === "revealed"));

/** A count one of the game's modules keeps (core `CountDef`: its `counts`), as it stands: one number, or one on each foe by uid. */
export type Count = { readonly id: string; readonly name: string; readonly says: string; readonly of: number | null; readonly n: number | Readonly<Record<number, number>> };

/** What the rule of this fight has laid out, for what is drawn on a foe: the doors of the fireplace, the squares of the big window, who is out of reach until the next turn; what a push of the shutter uses and what lies in the bank's flap; and the card that stays in the hand. */
export type Rule = { readonly doors: Fight["doors"]; readonly squares: { readonly of: number; readonly marked: number; readonly open: boolean } | undefined; readonly hidden: readonly number[]; readonly presses: ReturnType<typeof presses>; readonly holds: number | null; /** So many red lamps are on the house front. */ readonly lamps: number | undefined; /** What the cards keep (content/deeds.ts `Deeds`), as far as it has a sign. */ readonly deeds: Pick<Fight["deeds"], "alarm" | "lights" | "skip" | "shift" | "stake" | "halves" | "parts" | "push" | "grown" | "taught"> };

/** What pays for so many cards of a turn and no more: how many it still does, of how many. */
export type Mark = { readonly by: Pays; readonly n: number; readonly of: number };
/**
 * The tokens as the page tells them. `full`: the whole bar; `back`: what the clock's next reset gives; `sack`: what a present would. `costs`: what a card in the hand costs by itself,
 * and what would pay for it now; `marks`: all that pays. `present`: what one opened now gives, the cards it deals, and whether the hand stays; null where none can be opened.
 */
export type Told = { readonly full: number; readonly back: number; readonly sack: ReturnType<typeof opened>; readonly over: LeftOver; readonly costs: ReturnType<typeof paying>["cards"]; readonly marks: readonly Mark[]; readonly present: { readonly gives: number; readonly cards: number; readonly stays: boolean } | null; /** What the card in Fable's place costs in the next turn; null with none there, or where nobody knows. */ readonly next: number | null; /** The cards a Garbage Collector takes as the turn ends, as the hand is now. */ readonly binned: readonly number[] };

/**
 * What the page adds to the observation. `tries`: what each card played now would leave each foe with, played on a copy:
 * the health of every foe, by action key and foe. `counts`: every count the game's modules declare.
 */
export type Tried = Observation & { readonly told?: Told; readonly tries?: Readonly<Record<string, Readonly<Record<number, number>>>>; /** How many things each play that can reach his basket knocks out of it. */ readonly knocks?: Readonly<Record<string, number>>; readonly counts?: readonly Count[]; /** What every foe does this turn and in each one after it till the clock resets, by foe. */ readonly ahead?: readonly { readonly turn: string; readonly foes: Readonly<Record<number, IntentView | null>>; /** What one that was put off does after that in the same turn. */ readonly also: Readonly<Record<number, IntentView>> }[]; /** Who comes back by himself, when, and with what. */ readonly away?: readonly Away[]; /** The night so far (people.ts): who sleeps at the desk of the fight just won, who in which house, who got a reset, and the presents he carries. */ readonly rule?: Rule; readonly desk?: string; readonly sack?: number; /** The same as the map shows it (content/night.ts `sackOnMap`). */ readonly onMap?: number; readonly lives?: Readonly<Record<string, string>>; /** What whoever sleeps there is called, by stop, and those he has met, by id, where it is not the first name of theirs. */ readonly called?: Readonly<Record<string, string>>; readonly names?: Readonly<Record<string, string>>; readonly gave?: readonly string[]; /** At how many desks he left nothing, and what Krampus has with him in the last fight. */ readonly left?: number; readonly brings?: readonly ("list" | "basket" | "chain")[]; /** How many cards an office makes better. */ readonly improves?: number };

function countsOf(state: GameState): readonly Count[] {
  if (state.screen.screen !== "encounter") return [];
  const es = encSim({ game: played(state), state, log: createLog(false) });
  return modulesOf(es.game).flatMap((m) => (m.counts ?? []).map((c) => ({ id: c.id, name: c.name, says: c.says, of: c.of ?? null, n: c.read(es, mechState(es, m)) })));
}

/** What the card in Fable's place costs in the next turn: read off a copy in which this one is over. */
function nextCost(g: Game, state: GameState): number | null {
  const uid = fightOf(state)?.holds ?? null, end = uid === null ? undefined : observe(g, state).legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")?.action;
  const r = end === undefined ? null : step(g, state, end);
  return r?.ok !== true || r.state.screen.screen !== "encounter" ? null : (paying(encSim({ game: g, state: r.state, log: createLog(false) })).cards[uid!]?.own ?? null);
}

function toldOf(state: GameState): Pick<Tried, "told"> {
  if (state.screen.screen !== "encounter") return {};
  const g = played(state), es = encSim({ game: g, state, log: createLog(false) }), { cards, marks } = paying(es), open = observe(g, state).legal.find((l) => l.action.t === "mech" && l.action.payload === "open");
  const r = open === undefined ? null : step(g, state, open.action), then = r?.ok === true && r.state.screen.screen === "encounter" ? r.state.screen.enc : null, held = state.screen.enc.piles.hand;
  return { told: { next: nextCost(g, state), binned: binned(es).map((b) => b.card), full: fullIn(es), back: comes(es), sack: opened(es), over: leftOver(es), costs: cards, marks, present: open === undefined ? null : { gives: then?.player.energy ?? fullIn(es), cards: HAND + cardsMore(es, true), stays: then !== null && held.length > 0 && held.every((h) => then.piles.hand.some((x) => x.uid === h.uid)) } } };
}

function carriedOf(state: GameState): Pick<Tried, "desk" | "sack" | "onMap" | "lives" | "gave" | "left" | "brings" | "improves" | "called" | "names"> {
  const r = nightOf(state.run);
  if (r === null) return {};
  return { sack: r.sack, onMap: sackOnMap(state.run, r), gave: r.gave, left: passedBy(r).length, improves: economyValue(game, state.run, "studyUpgrades"), brings: brought(game, state.run), lives: Object.fromEntries([...livesHere(state.run)].map(([stop, d]) => [stop, d.id])), called: Object.fromEntries([...livesHere(state.run)].map(([stop, d]) => [stop, d.name])), ...(r.names === undefined ? {} : { names: r.names }), ...(r.desk === null ? {} : { desk: r.desk }) };
}

function ruleOf(state: GameState): Pick<Tried, "rule"> {
  const s = fightOf(state);
  if (s === null || state.screen.screen !== "encounter") return {};
  const { turn, enemies } = state.screen.enc, { squares } = s;
  return { rule: { doors: s.doors, squares: squares === undefined ? undefined : { of: squares.of, marked: squares.marked, open: squares.open === turn }, hidden: enemies.filter((e) => e.enemy === "heisenbug" && s.kept[e.uid]?.looked === true).map((e) => e.uid), presses: presses(s), holds: s.holds ?? null, lamps: s.lamps, deeds: s.deeds } };
}

function triesOf(state: GameState): Tried["tries"] {
  if (state.screen.screen !== "encounter") return {};
  const g = played(state);
  const before = observe(g, state);
  const out: Record<string, Record<number, number>> = {};
  for (const l of before.legal) {
    if (l.action.t !== "play") continue;
    const r = step(g, state, l.action);
    // A play that draws is not told: what comes off the pile is not hers to know yet.
    if (!r.ok || walk(r.events, drew)) continue;
    const after = observe(g, r.state).screen;
    out[l.key as string] = Object.fromEntries((before.screen as Extract<Observation["screen"], { view: "encounter" }>).enemies.map((e) => [e.uid, after.view === "encounter" ? (after.enemies.find((x) => x.uid === e.uid)?.hp ?? 0) : 0]));
  }
  return out;
}

/** What `tries` cannot say of the basket, which loses no health. */
function knocksOf(state: GameState): Pick<Tried, "knocks"> {
  const g = played(state), had = lastOf(state).last;
  if (had === undefined || !had.has.includes("basket")) return {};
  return { knocks: Object.fromEntries(observe(g, state).legal.flatMap((l) => {
    const r = l.action.t === "play" ? step(g, state, l.action) : null;
    return r?.ok === true ? [[l.key as string, (lastOf(r.state).last?.out ?? had.out) - had.out]] : [];
  })) };
}

const played = (state: GameState) => gameForRun(game, state.run);

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

export const engine: Engine<Shape> = {
  // Not raised as the game grows: a run saved under another number is refused before `migrateSave` is asked.
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : knownVariant(game, variant) === null ? null : contentHash(gameForRun(game, { tuning: variant }).content)),
  // A run saved by an earlier build goes on where this one can still show it and play it (the game says `anyBuild`): a
  // game changes several times a day while somebody is in the middle of a run.
  migrateSave: (state) => continueRetired(game, state as GameState),
  variants: VARIANTS,
  newRun: (setup, profile) => newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }),
  // Doors into the night, by address: `?start=krampus-list` (../content/doors.ts).
  starts: doors(game),
  variantOf: (state) => state.run.tuning ?? null,
  observe: (state) => ({ ...observe(played(state), state), ...toldOf(state), tries: triesOf(state), ...knocksOf(state), counts: countsOf(state), ahead: ahead(played(state), state).map((t) => ({ turn: t.turn, foes: Object.fromEntries(t.foes), also: Object.fromEntries(t.also) })), away: away(played(state), state), ...carriedOf(state), ...ruleOf(state), ...lastOf(state) }) as Observation,
  // END TURN is offered with nothing spent. Spending cards as a turn ends is a mechanic of the chassis's first game, for
  // cards with symbols; the scaffold's cards have none, so a spend changes nothing, and the template draws no control
  // for it (every action offered has its control: packages/shell/gfx/run.ts). A game whose cards spend draws it.
  legal: (obs) => obs.legal.flatMap((l) => (l.action.t === "endTurn" && l.action.payload !== "" ? [] : [{ key: l.key as string as ActionKey, action: l.action }])),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: r.state, action: l.action, log: r.events };
  },
  present: (state) => playerView(state),
  // The game's own statuses: a fight's start and a foe coming in hold each of them at 0, as the engine gives them (X4c).
  fold: (view, event) => foldPlayerEvents(view, [{ block: "play", label: "", children: [event] }], statusTableOf(game)),
  differ: (a, b) => {
    const keys = (Object.keys(a) as (keyof View)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(asBlocks(log), before, after),
  // A control's words are a player's, never the typed command's ids and arrows (protocol `spokenName`; WORDS.md rule 7).
  name: (obs, key) => spokenName(obs, key as string),
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => narrate(asBlocks(log), before, after, { turns: "rule" }),
  own: (action) => OWN.has(action.t) || (action.t === "mech" && action.payload.startsWith("hold:")),
  // In a fight a play that showed nothing; at a stop whatever was chosen there, till the next one (core `takesBack`).
  undoable: (action, log, before) => takesBack(played(before), before, action, asBlocks(log)),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(asBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(asBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  // Each fight, each card played in it and the hero's health, for `pnpm yard runs`: the chassis's events say them. A game
  // with its own fight says them from its own events.
  marks: (log, before) => coreMarks(game, asBlocks(log), before),
  // A run that opens on a fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first),
  seedIfOver: (state) => (state.screen.screen === "over" ? state.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (profile, state) => withOpenStarted(profile, state.run.coldOpen),
    afterRun: (profile, state) => profileAfterRun(profile, state),
  },
  // No `pack`: the state is the pack's and every key is the pack's, so a player of the sim plays this engine as it is
  // (`pnpm full`). An engine that keeps a state or keys of its own (cards placed before they are played) names how the
  // pack's state sits in its own and the keys that make a turn of the pack's (packages/shell/test/bench/engine.tsx).
};
