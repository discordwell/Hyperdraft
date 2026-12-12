// Beast's facts and frames (packages/shell/src/game.ts `FactsTable`, `FrameSource`; the contract is shape.tsx, and this
// file is the T7 architect's unit "frames").
//
// The facts say what a page shows that the DOM does not: the words at rest each kind of page may hold (the fight's is
// the owner's, never the game's), every number the screen draws by the field its `data-value-of` names (shape.tsx
// `VALUE` and the shell's plate fields), the card zones in reach, each figure's statuses and intent as the page draws
// them, who the fight's picture shows doing what, and the scenes the run plays now.
//
// The frames are states the graphics loop draws before anyone plays. Each is played through the client's engine by its
// own keys: a play, a door set, a press, a stop taken, a reward taken. A moment starts from a new run (`engine.newRun`),
// or from a new run put into one of the pack's fights by core's `startEncounter`, as the client template does for every
// encounter. Two runs carry most of them: the mechanic's worked example (synthesis 9, A Thousand Eyes, turn by turn),
// and a run of Act 1 on the Site's plan played by `turnBy`, a player that reads the press as the screen shows it. A
// moment the script cannot reach is left out and named in `script(...).missed`; the client's test fails on any.

import type { CardId, CaseDef, EnemyView, Game, GameState, MapStop, Observation, PartView } from "../../../packages/core/src/index.ts";
import { createLog, endTurnPlan, gameForRun, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FigureFacts, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import type { FightKey } from "../content/keys.ts";
import { COUNTED, FIGHT_KEYS, fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { STARTER, kindId } from "../mechanics/pen/cards.ts";
import { PEN } from "../mechanics/types.ts";
import { behindCount } from "./behind.ts";
import { engine } from "./engine.tsx";
import { INTRO } from "./intro.ts";
import { endingPages } from "./views.tsx";
import type { BeastObs, BeastState, Composed, DareView, Door, GlyphName, PenShown, SceneShown, Shape, ThingLine } from "./shape.tsx";
import { COMPOSED, HERO, KEY, SCENES_SHOWN, VALUE, WHERE, composeTag, sceneTag, thingFigure } from "./shape.tsx";

// ---- the facts ---------------------------------------------------------------------------------------------------------

/** The pen as the fight's page shows it: the turn's while the fight waits on the player, else the observation's own. */
const penOf = (o: BeastObs): PenShown | null => o.turn?.pen ?? (o.screen.view === "encounter" ? ((o.screen.mech?.[PEN] as PenShown | undefined) ?? null) : null);

/** The dares as the fight's page shows them, as the pen is read. */
const dareOf = (o: BeastObs): DareView | null => o.turn?.dare ?? (o.screen.view === "encounter" ? ((o.screen.mech?.["dare"] as DareView | undefined) ?? null) : null);

/** A status by the glyph its chip is drawn with (`data-status`): the Counting Man's count, under the classic Grit key, is his count's. */
const statusGlyph = (key: string): GlyphName => (key === COUNTED ? "counted" : (key as GlyphName));

/** An intent chip as the state holds it (page.ts `FigureFacts`). */
type Chip = { readonly glyph: string; readonly n: number | null; readonly times: number };

/** One part of a thing's intent as the chip the page draws it with: a blow, a guard's Cut the Bars, the Hall Monitor's shut, a status. */
function partChips(p: PartView): Chip[] {
  switch (p.part) {
    case "hit":
      return [{ glyph: "hit", n: p.perHit, times: p.hits }];
    case "status":
      return [{ glyph: statusGlyph(p.status), n: p.stacks, times: 1 }];
    case "mech":
      if (p.ev === "cut") return [{ glyph: "cut", n: p.n, times: 1 }];
      if (p.ev === "shut") return [{ glyph: "shuts", n: null, times: 1 }];
      if (p.ev === "open") return [{ glyph: "opens", n: null, times: 1 }];
      return [];
    default:
      return [];
  }
}

/**
 * A thing's intent as the page draws it (synthesis 2.8): unread while hidden; a thing held behind the door shows its
 * rattle where its intent was; one that loses its next move (it runs in at the press) a move lost; else each part as
 * its chip. Read from the observation, apart from the fight's own drawing of it (table.tsx `intentOf`), so screen.truth
 * holds the one to the other on every frame.
 */
function intentChips(x: EnemyView, line: ThingLine | undefined, caught: boolean): FigureFacts["intent"] {
  if (caught) return { unread: false, chips: [{ glyph: "cage", n: null, times: 1 }] };
  if (x.intentHidden === true) return { unread: true, chips: [] };
  if (line?.inside === true) return { unread: false, chips: [{ glyph: "rattle", n: line.rattle, times: 1 }] };
  const i = x.intent;
  if (i === null) return null;
  if (i.hesitate) return { unread: false, chips: [{ glyph: "lost", n: null, times: 1 }] };
  return { unread: false, chips: i.parts.flatMap(partChips) };
}

/** Statuses as the state holds them, each by its chip's glyph, a count of 0 left out. */
const heldStatuses = (s: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries(Object.entries(s).flatMap(([k, n]) => (n === 0 ? [] : [[statusGlyph(k), n]])));

/** A thing's name as the screen gives it: its kind's (the plate and the staging both name a kind, never "Hall Moth 2"). */
const kindName = (enemy: string): string => game.content.enemies[enemy as keyof typeof game.content.enemies]?.name ?? enemy;

export const facts: FactsTable<Shape> = {
  // The game's own budgets (an invented, advisory target: `screen.words-at-rest-other`). The title holds the manifest's
  // title (3 words), its hook (28) and CONTINUE, NEW RUN and SETTINGS: 35. The new-run page is the shell's, with two
  // tunings beside the difficulties, as delve's (30). The ending says what the run caged in the parity sheet's words, as
  // delve's (20), under the dress's six words that stand on every dressed page (the chapter, the bell, the Route): 30
  // (the integrator, 2026-12-11: the lost ending read 28). The rest are the client template's. The title is his video's
  // cover (cover.tsx, the fixer 2026-12-11), which adds the cover's line, "Like & shut the door" (four words): 40.
  budgets: { title: 40, newRun: 30, run: 40, reward: 30, service: 40, rest: 20, ending: 30 },
  truth: (o) => {
    const run = o.run;
    const t: Record<string, number> = {
      [valueField.hp(HERO)]: run.hp,
      [valueField.maxHp(HERO)]: run.maxHp,
      [VALUE.prize]: run.gold,
      [VALUE.trophies]: run.relics.length,
      [VALUE.deck]: run.deck.length,
    };
    const behind = behindCount(game, o);
    if (behind !== null) t[VALUE.left] = behind;
    // What is in his cells this run: the dress's bell, on every dressed page.
    t[VALUE.inCells] = o.inCells;
    const e = o.screen;
    if (e.view !== "encounter") return t;
    // The draw pile, the cards played this turn (out until it ends: `PenTurn.played`, which the observation keeps in the
    // discard pile) and the discard pile without them.
    const out = new Set(o.turn?.played ?? []);
    const played = e.discard.filter((c) => out.has(c.uid as unknown as number)).length;
    Object.assign(t, { [valueField.block(HERO)]: e.block, [VALUE.draw]: e.unseenCount, [VALUE.discard]: e.discard.length - played, [VALUE.played]: played });
    for (const x of e.enemies) {
      const fig = thingFigure(x.uid);
      Object.assign(t, { [valueField.hp(fig)]: x.hp, [valueField.maxHp(fig)]: x.maxHp, [valueField.block(fig)]: x.block });
    }
    const pen = penOf(o);
    if (pen !== null) {
      Object.assign(t, {
        [VALUE.bars]: pen.bars,
        [VALUE.holds]: pen.holds,
        [VALUE.push]: pen.push,
        [VALUE.pushAtPress]: pen.pushAtPress,
        [VALUE.days]: pen.days,
        [VALUE.pot]: pen.pot,
        [VALUE.hype]: pen.hype,
        [VALUE.cells]: pen.cells,
        [VALUE.caught]: pen.caught,
        [VALUE.bursts]: pen.burstsSoFar ?? 0,
      });
      for (const x of pen.things) {
        const fig = thingFigure(x.uid);
        Object.assign(t, { [VALUE.fright(fig)]: x.fright, [VALUE.nerve(fig)]: x.nerve, [VALUE.panic(fig)]: x.panic, [VALUE.thingPush(fig)]: x.push, [VALUE.rattle(fig)]: x.rattle });
      }
    }
    dareOf(o)?.open.forEach((d, i) => Object.assign(t, { [VALUE.dareBet(i)]: d.bet, [VALUE.dareForfeit(i)]: d.forfeit, [VALUE.darePays(i)]: d.pays }));
    // The hits after the press with the door in force: all of them, and what gets past his Block.
    const plan = o.turn?.plans[o.turn.door];
    if (plan !== undefined) Object.assign(t, { [VALUE.hits]: plan.hits.total, [VALUE.hitsPast]: plan.hits.afterBlock });
    return t;
  },
  // Where each thing a claim of the page's names stands (page.ts `Says`; LN116, the template's `where`): a card in the
  // hand, out this turn, in the discard pile or used up; a thing loose, held in the pen, or caged in a cell. From the
  // observation alone: the generated sweep holds the page's claims to where things are before and after the step.
  where: (o) => {
    if (o.screen.view !== "encounter") return {};
    const e = o.screen;
    const out = new Set(o.turn?.played ?? []);
    const at: Record<string, string> = {};
    for (const c of e.hand) at[WHERE.card(c.uid as unknown as number)] = "hand";
    for (const c of e.discard) at[WHERE.card(c.uid as unknown as number)] = out.has(c.uid as unknown as number) ? "played" : "discard";
    for (const c of e.exhausted) at[WHERE.card(c.uid as unknown as number)] = "exhausted";
    const inside = new Set((penOf(o)?.things ?? []).filter((x) => x.inside).map((x) => x.uid));
    for (const x of e.enemies) at[WHERE.thing(x.uid as unknown as number)] = inside.has(x.uid as unknown as number) ? "pen" : "loose";
    for (const c of e.caged ?? []) at[WHERE.thing(c.uid as unknown as number)] = "cell";
    return at;
  },
  reach: ["hand"],
  figures: (o) => {
    if (o.screen.view !== "encounter") return [];
    const lines = new Map((penOf(o)?.things ?? []).map((x) => [x.uid, x]));
    // The press with the door in force catches these: each shows the cage (table.tsx `intentOf`).
    const t = (o as BeastObs).turn ?? null;
    const caught = new Set(t === null ? [] : (t.plans[t.door]?.caught ?? []));
    return [
      { figure: HERO, statuses: heldStatuses(o.screen.statuses as unknown as Record<string, number>), intent: null },
      ...o.screen.enemies.map((x) => ({ figure: thingFigure(x.uid), statuses: heldStatuses(x.statuses as unknown as Record<string, number>), intent: intentChips(x, lines.get(x.uid), caught.has(x.uid as unknown as number)) })),
    ];
  },
  pending: (o) => (o.screen.view === "encounter" ? (o.screen.pending?.choice ?? null) : null),
  // The scenes the run plays as it comes to a row of its map (core MapView.scenes), each with every line said in it.
  scenes: (o) => (o.run.map?.scenes ?? []).map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) })),
  // On his turn the Beast acts, on the things loose in the room (a thing behind the door is not aimed at), each by its
  // kind's name; nobody stands by.
  staging: (o) => {
    if (o.screen.view !== "encounter") return null;
    const inside = new Set((penOf(o)?.things ?? []).filter((x) => x.inside).map((x) => x.uid));
    return { actor: game.words?.hero ?? "the Beast", on: [...new Set(o.screen.enemies.filter((x) => !inside.has(x.uid)).map((x) => kindName(x.enemy)))], by: [] };
  },
};

// ---- the frames: how a moment is reached ---------------------------------------------------------------------------

/** `scene-past:<k>`: a frame of a scene the run plays, with k of its pictures gone on from (views.tsx `over`). */
export const SCENE_PAST_TAG = "scene-past";
/** `rest:<n>`: the rest page a Rest stop that healed n opens (slice.tsx `rested`). */
export const REST_TAG = "rest";
/** `aim:<uid>`: a hand card picked up, waiting for its thing, as a click on it does. */
export const AIM_TAG = "aim";
/** The tag of the worked example's frames (synthesis 9). */
export const EXAMPLE_TAG = "example:9";

/**
 * Synthesis 9 on the real module: A Thousand Eyes with the starter and Last to Leave, Regular, on the seed whose first
 * hand is the example's (Last to Leave, Surprise! three times, Put Up Bars, Lean on It) and whose shuffle deals turn 3's
 * (Surprise! three times, Hello, Everybody!, Lean on It twice). Found by trying seeds from 1 (the frames unit's probe).
 */
export const EXAMPLE_SEED = 2670;
/** The run of Act 1 on the Site's plan: its plan deals the Hall Moths to open it, and `turnBy` wins it along `routeOf`. */
export const RUN_SEED = 8;
/** The opening's moments (a moth held, a burst) are played from this seed's: the Hall Moths, and Surprise! twice in the first hand. */
export const OPENING_SEED = 1;
/** A run whose plan has a Rest stop with two ways on from it, on the story's row 4, where `turnBy` gets to it. */
export const REST_SEED = 4;

/** A step the script asked for and the engine refused, or a moment the play never reached. */
class Missed extends Error {}

type S = BeastState;

/** The game a run plays: the pack, or the pack under the run's variant. */
const played = (inner: GameState): Game => gameForRun(game, inner.run);
const inFight = (s: S): boolean => s.inner.screen.screen === "encounter";
/** The pack's own observation of a state, without the turn's plans and previews (which the client's `observe` adds). */
const packObs = (s: S): Observation => observe(played(s.inner), s.inner);

/** A key of the pack's (core's `ActionKey`) as the engine's: the engine takes the pack's keys unchanged. */
const asKey = (k: string): ActionKey => k as ActionKey;

/** The state after one key; a refusal is a missed moment, with the engine's words. */
function press(s: S, key: ActionKey): S {
  const r = engine.step(s, key);
  if (!r.ok) throw new Missed(`${key} refused: ${r.reason}`);
  return r.state;
}

/** Ends the turn with the door set: the door step first when another door is in force, then the press. */
function endTurn(s: S, door: Door): S {
  const set = engine.step(s, KEY.door(door));
  return press(set.ok ? set.state : s, KEY.press(door));
}

/** The hand of a fight; empty off a fight. */
function handOf(s: S) {
  const e = packObs(s).screen;
  return e.view === "encounter" ? e.hand : [];
}

/** The pen's view of a fight, or null. */
function penIn(s: S): PenShown | null {
  const e = packObs(s).screen;
  return e.view === "encounter" ? ((e.mech?.[PEN] as PenShown | undefined) ?? null) : null;
}

/** Plays the hand's first card of that name, on the thing `at` (by uid) when it is aimed. */
function play(s: S, name: string, at: number | null = null): S {
  const o = packObs(s);
  const e = o.screen;
  if (e.view !== "encounter") throw new Missed(`no fight to play ${name} in`);
  const named = new Set(e.hand.filter((h) => h.name === name).map((h) => h.uid as number));
  const l = o.legal.find((x) => {
    const a = x.action;
    return a.t === "play" && named.has(a.card) && (a.target ?? null) === at;
  });
  if (l === undefined) throw new Missed(`no ${name}${at === null ? "" : ` on thing ${at}`} in the hand`);
  return press(s, asKey(l.key));
}

// ---- a player for the frames: `turnBy` ---------------------------------------------------------------------------------

/**
 * What a press with `door` would leave, as `turnBy` scores it, or null when the pen does not take that door now: the
 * room cleared is worth most; each thing caught much, each held less; a burst costs more than any catch; each point of
 * hit past his Block costs; and each loose thing's Fright toward its nerve is a little progress.
 */
function pressWorth(g: Game, inner: GameState, o: Observation, door: Door): number | null {
  if (!o.legal.some((l) => l.key === `endTurn:${door}`)) return null;
  const e = o.screen;
  const pen = e.view === "encounter" ? (e.mech?.[PEN] as PenShown | undefined) : undefined;
  const plan = endTurnPlan(g, inner, door);
  if (pen === undefined || plan === null) return null;
  const going = pen.things.filter((t) => t.inside || t.runs !== null).length;
  let v = -20 * plan.afterBlock;
  if (pen.bursts) v -= 5000;
  if (pen.locks) v += 600 * going;
  if (!pen.bursts && door === "shut") v += 1000 * going + (going === pen.things.length ? 100_000 : 0);
  if (!pen.bursts && door === "hold") v += 300 * going;
  for (const t of pen.things) if (!t.inside && t.runs === null) v += (100 * Math.min(t.fright, t.nerve)) / t.nerve;
  return v;
}

/** The best press of a state among `doors`: its door and worth. */
function bestPress(inner: GameState, doors: readonly Door[]): { readonly door: Door; readonly worth: number } {
  const g = played(inner);
  const o = observe(g, inner);
  let best: { door: Door; worth: number } = { door: doors[0] ?? "hold", worth: -Infinity };
  for (const d of doors) {
    const w = pressWorth(g, inner, o, d);
    if (w !== null && w > best.worth) best = { door: d, worth: w };
  }
  return best;
}

/**
 * Cards played one at a time, each the one that raises the best press's worth among `doors` the most, until none does
 * or `enough` says the moment is reached. Each card is tried on the pack's state; the moves are the engine's keys.
 */
function playBy(s: S, doors: readonly Door[], enough: (s: S) => boolean = () => false): S {
  for (let i = 0; i < 60 && inFight(s) && !enough(s); i++) {
    const g = played(s.inner);
    let pick: string | null = null;
    let best = bestPress(s.inner, doors).worth;
    for (const l of observe(g, s.inner).legal) {
      if (l.action.t !== "play") continue;
      const r = step(g, s.inner, l.action, { events: false });
      if (!r.ok) continue;
      if (r.state.screen.screen !== "encounter") {
        pick = l.key;
        break;
      }
      const w = bestPress(r.state, doors).worth;
      if (w > best) {
        best = w;
        pick = l.key;
      }
    }
    if (pick === null) break;
    s = press(s, asKey(pick));
  }
  return s;
}

/** One turn of a fight by `playBy`, then the press with the best door among `doors`, ties to the shut. */
function turnBy(s: S, doors: readonly Door[] = ["shut", "hold"]): S {
  s = playBy(s, doors);
  if (!inFight(s)) return s;
  // The doors are scored in this order, and a later one wins only by more. Where the pen takes none of `doors` (a door a
  // thing has shut), the door it takes.
  const order: readonly Door[] = ["shut", "hold"];
  const wanted = bestPress(s.inner, order.filter((d) => doors.includes(d)));
  return endTurn(s, wanted.worth > -Infinity ? wanted.door : bestPress(s.inner, order).door);
}

/**
 * Every card of the hand that aims at nothing and leaves the pen as it was but for its bars and his Block: no thing set
 * to run in that was not, and no burst. A turn that keeps the room as it stands.
 */
function quietly(s: S): S {
  for (let i = 0; i < 40; i++) {
    const g = played(s.inner);
    const runners = (x: PenShown | null) => (x?.things ?? []).filter((t) => t.inside || t.runs !== null).length;
    const now = runners(penIn(s));
    const next = observe(g, s.inner).legal.find((l) => {
      if (l.action.t !== "play" || l.action.target !== null) return false;
      const r = step(g, s.inner, l.action, { events: false });
      if (!r.ok || r.state.screen.screen !== "encounter") return false;
      const pen = (observe(g, r.state).screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[PEN] as PenShown | undefined;
      return pen !== undefined && !pen.bursts && runners(pen) === now;
    });
    if (next === undefined) return s;
    s = press(s, asKey(next.key));
  }
  return s;
}

/** Plays a fight to its end by `turnBy`, at most `turns` presses. */
function fightOut(s: S, turns = 30): S {
  const caseOf = (x: S) => (x.inner.screen.screen === "encounter" ? x.inner.screen.enc.caseId : null);
  const id = caseOf(s);
  for (let i = 0; i < turns && id !== null && caseOf(s) === id; i++) s = turnBy(s);
  if (id !== null && caseOf(s) === id) throw new Missed(`${id} still stands after ${turns} turns`);
  return s;
}

// ---- runs and fights ---------------------------------------------------------------------------------------------------

/** A new run's setup for a moment: its seed, Regular unless asked, under the variant the page plays, a deck in place of the starter. */
type Setup = { readonly variant: string | null; readonly seed: number; readonly difficulty?: "regular" | "hard"; readonly deck?: readonly KindKey[] };

/**
 * A new run put into one of the pack's fights, its first turn, as the run layer enters it: core's `newRun` (the engine's
 * own `newRun` holds the same state, the door held), then core's `startEncounter` unless the run opens on that case; the
 * row's scene the run opens with is gone on from. `deck` replaces the starter. A run on the plan opens on the cold open
 * its plan deals on the seed, whatever `run.coldOpen` names (ask T7-cold-open-plan), so the case is started here.
 */
function enter(c: CaseDef, setup: Setup): S {
  const inner = newRun(game, {
    seed: seed(setup.seed),
    difficulty: setup.difficulty ?? "regular",
    ...(setup.variant === null ? {} : { tuning: setup.variant }),
    ...(setup.deck === undefined ? {} : { deck: setup.deck.map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) }),
  });
  if (inner.run.map !== undefined) delete inner.run.map.scenes;
  if (inner.screen.screen !== "encounter" || inner.screen.enc.caseId !== c.id) startEncounter({ game: played(inner), state: inner, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
  if (inner.screen.screen !== "encounter" || inner.screen.enc.caseId !== c.id || inner.screen.enc.outcome !== null) throw new Missed(`${c.id} does not open`);
  return { inner, door: "hold" };
}

/** A fight of the pack by its key (content/keys.ts `FIGHT_KEYS`). */
function fight(k: FightKey): CaseDef {
  const c = game.content.cases[fightId(k)];
  if (c === undefined) throw new Missed(`the pack has no fight ${k}`);
  return c;
}

/** A state with the row's scenes gone on from: the page under them (the scenes have frames of their own). */
function pastScenes(s: S): S {
  if (s.inner.run.map?.scenes === undefined) return s;
  const inner = structuredClone(s.inner);
  delete inner.run.map!.scenes;
  return { inner, door: s.door };
}

/** The page kind a state opens on (page.ts PageKind), as a tag. */
function pageTag(s: S): string {
  switch (s.inner.screen.screen) {
    case "encounter":
      return "page:fight";
    case "board":
      return "page:run";
    case "reward":
      return "page:reward";
    case "over":
      return "page:ending";
    default:
      return "page:service";
  }
}

/** A fight's encounter and its act (`case:<id>`, `act:<n>`); none off a fight. */
function caseTags(s: S): readonly string[] {
  if (s.inner.screen.screen !== "encounter") return [];
  const id = s.inner.screen.enc.caseId;
  return [encounterTag(id), `act:${game.content.cases[id]?.act ?? s.inner.run.act}`];
}

/** The scenes a state plays now, by id, and how many pictures they have between them. */
function scenesOf(s: S): { readonly id: string; readonly pictures: number } | null {
  const scenes = packObs(s).run.map?.scenes ?? [];
  if (scenes.length === 0) return null;
  return { id: scenes.map((x) => x.id).join("+"), pictures: scenes.reduce((n, x) => n + x.panels.length, 0) };
}

/** The keys a state's legal actions of a kind take (the pack's `t`). */
const keysOf = (s: S, t: string): ActionKey[] => engine.legal(engine.observe(s)).flatMap((l) => (l.action.t === t ? [l.key] : []));

// ---- the frames: what is drawn -------------------------------------------------------------------------------------

/** The scripted frames under a variant, and each moment the script missed, with why. */
export function script(variant: string | null = null): { readonly frames: readonly FrameRecord[]; readonly missed: readonly string[] } {
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    { id: "new-run", tags: ["page:newRun"], save: null },
  ];
  const missed: string[] = [];
  const push = (id: string, s: S, tags: readonly string[] = [], page: string = pageTag(s)) => out.push({ id, tags: [page, ...caseTags(s), ...tags], save: s });
  /** One moment, or its reason in `missed`: a throw never reaches the page that asks for the frames. */
  const moment = (name: string, make: () => void) => {
    try {
      make();
    } catch (e) {
      if (!(e instanceof Missed)) throw e;
      missed.push(`${name}: ${e.message}`);
    }
  };
  /** A frame of each picture of the scenes a state plays, the first time they play. */
  const scenesSeen = new Set<string>();
  const sceneFrames = (s: S) => {
    const sc = scenesOf(s);
    if (sc === null || scenesSeen.has(sc.id)) return;
    scenesSeen.add(sc.id);
    for (let k = 0; k < sc.pictures; k++) push(`scene-${sc.id}${k === 0 ? "" : `-${k + 1}`}`, s, [`${SCENE_PAST_TAG}:${k}`]);
  };
  /**
   * An ending's frames, a page each (views.tsx `endingPages`): the won ending stands over Act 1's close, painted, its
   * first page a picture shown whole, composed into the art run's scenes; its later pages placed past the first.
   */
  const pushEnding = (s: S): void => {
    const won = s.inner.screen.screen === "over" && s.inner.screen.result === "won";
    const id = won ? "ending-won" : "ending-lost";
    endingPages(won).forEach((_, k) => push(k === 0 ? id : `${id}-${k + 1}`, s, k === 0 ? (won ? [sceneTag("act1-close")] : []) : [`${SCENE_PAST_TAG}:${k}`]));
  };
  const newRunOf = (seedN: number): S => engine.newRun({ seed: seedN, difficulty: "regular", variant }, engine.profiles.fresh);

  // The opening, as a new run opens it: the Hall Moths, with the call playing over it. The resize sweep drags the first
  // frame of each kind of page (packages/shell/gfx/resize.ts `screensOf`): the fight bare of the intro and the scene.
  moment("the opening", () => {
    const first = newRunOf(RUN_SEED);
    const bare = pastScenes(first);
    push("fight", bare);
    // The run's introduction over its first page, one frame of each of its screens in order (page.ts INTRO_TAG and
    // INTRO_SCREEN_TAG); each is a picture shown whole, composed into the art run's scenes (shape.tsx `SCENES_SHOWN`).
    introScreens(INTRO).forEach((_, i) => {
      const name = `intro-${i + 1}`;
      const shown = (SCENES_SHOWN as readonly string[]).includes(name) ? [sceneTag(name as SceneShown)] : [];
      out.push({ id: i === 0 ? "intro" : name, tags: [pageTag(first), INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`, ...shown], save: first });
    });
    sceneFrames(first);
    push("fight-deck", bare, ["drawer:deck"]);
    push("fight-map", bare, ["drawer:map"]);
    // A Surprise! picked up, waiting for its thing: each plate and the pen show what it would do (M1).
    const surprise = handOf(bare).find((h) => h.name === "Surprise!");
    if (surprise === undefined) throw new Missed("no Surprise! in the opening hand");
    push("fight-aim", bare, [`${AIM_TAG}:${surprise.uid}`]);
  });

  // Act 1 on the Site's plan, played by `turnBy` from the opening, along the route that meets the most kinds of room:
  // the plan from every stop, each row's scene, each page between fights, and the ending.
  const boards: { readonly frame: FrameRecord; readonly row: number }[] = [];
  const seen = new Set<string>();
  const once = (id: string, make: () => void) => {
    if (seen.has(id)) return;
    seen.add(id);
    make();
  };
  moment("the run on the plan", () => {
    let s = newRunOf(RUN_SEED);
    let route: readonly string[] = [];
    for (let i = 0; i < 400 && s.inner.screen.screen !== "over"; i++) {
      const o = packObs(s);
      // The plan from the stop he stands on, before the scene its row plays over it: the run page's first frame is the
      // plan bare.
      const map = o.run.map;
      if (o.screen.view === "board" && map !== undefined) {
        const id = `run-${map.at ?? "start"}`;
        const row = map.stops.find((x) => x.id === map.at)?.row ?? 0;
        once(id, () => {
          push(id, pastScenes(s));
          boards.push({ frame: out[out.length - 1]!, row });
        });
        if (route.length === 0) route = routeOf(s.inner);
        const rested = restAside(s);
        if (rested !== null) once("rest", () => pushRest(rested, s));
      }
      sceneFrames(s);
      if (s.inner.screen.screen === "encounter") {
        s = fightOut(s);
        continue;
      }
      if (o.screen.view === "reward") {
        // A card offered; or a trophy: a store room's, with its leave, or a Hard fight's, among its reward.
        const id = o.screen.choice.choice === "card" ? "reward" : stopKind(s) === "stores" ? "stores" : "reward-trophy";
        once(id, () => push(id, pastScenes(s)));
      } else if (o.screen.view === "fence") once("shop", () => push("shop", pastScenes(s)));
      else if (o.screen.view === "study") once("read", () => push("read", pastScenes(s)));
      s = press(s, choiceOf(o, route));
    }
    if (s.inner.screen.screen !== "over") throw new Missed("the run did not end");
    pushEnding(s);
  });
  /** The rest page over the plan, with what the Rest stop healed (slice.tsx `rested`, views.tsx `route`). */
  const pushRest = (rested: S, before: S) => out.push({ id: "rest", tags: ["page:rest", `${REST_TAG}:${rested.inner.run.hp - before.inner.run.hp}`], save: pastScenes(rested) });
  // A Rest stop with more than one way on, where the run on the plan passes none (most lead one way, straight into the
  // next room): a run of its own, to the first.
  moment("a rest on the plan", () => {
    if (seen.has("rest")) return;
    let s = newRunOf(REST_SEED);
    for (let i = 0; i < 200 && s.inner.screen.screen !== "over"; i++) {
      if (s.inner.screen.screen === "encounter") {
        s = fightOut(s);
        continue;
      }
      const rested = restAside(s);
      if (rested !== null) return void once("rest", () => pushRest(rested, s));
      s = press(s, choiceOf(packObs(s), routeTo(s.inner, (x) => x.kind === "rest" && x.to.length > 1)));
    }
    throw new Missed(`seed ${REST_SEED}'s run met no Rest stop with more than one way on`);
  });
  // The plan from the middle room on: the way taken across half the floor, the ways open and the rooms ahead.
  const plan = boards.find((b) => b.row >= MIDDLE_ROW) ?? boards[boards.length - 1];
  if (plan === undefined) missed.push("the plan: the run reached no stop of the plan");
  else (plan.frame.tags as string[]).push(composeTag("run"));

  // The endings the run did not reach.
  moment("the ending, lost", () => void (out.some((f) => f.id === "ending-lost") || pushEnding(endingLost(variant))));
  moment("the ending, won", () => void (out.some((f) => f.id === "ending-won") || pushEnding(endingWon(variant))));

  // Synthesis 9, turn by turn, on the real module.
  moment("the worked example", () => {
    let s = enter(fight("eyes"), { variant, seed: EXAMPLE_SEED, deck: [...STARTER, "last_to_leave"] });
    const hand = (x: S) => handOf(x).map((h) => h.name).sort().join(", ");
    if (hand(s) !== "Last to Leave, Lean on It, Put Up Bars, Surprise!, Surprise!, Surprise!") throw new Missed(`the first hand is ${hand(s)}, not the example's`);
    const [eyes, moth] = handlesOf(s);
    push("example-1", s, [EXAMPLE_TAG]);
    // "Surprise! on the moth (6 of 8, with its own noise), two Surprise! on the eyes (their noise takes the moth to 8, its
    // nerve), Last to Leave (ten quiet bars, and a dare ...)": the moth set to run, the dare open, two cards to go.
    s = play(play(play(play(s, "Surprise!", moth), "Surprise!", eyes), "Surprise!", eyes), "Last to Leave");
    push("example-1-scared", s, [EXAMPLE_TAG, composeTag("eyes")]);
    // "Lean on It (Block 5, bars 12), Put Up Bars (bars 18)... The door: held."
    s = play(play(s, "Lean on It"), "Put Up Bars");
    push("example-1-laid", s, [EXAMPLE_TAG]);
    s = endTurn(s, "hold");
    // Turn 2: the moth held, a day on the door, the dare due this turn.
    push("example-2", s, [EXAMPLE_TAG]);
    s = play(play(play(play(s, "Surprise!", eyes), "Lean on It"), "Hello, Everybody!"), "Put Up Bars");
    s = press(s, KEY.door("shut"));
    push("example-2-laid", s, [EXAMPLE_TAG]);
    s = press(s, KEY.press("shut"));
    // Turn 3: the moth caged in its cell, staying where it stood, beside the eyes.
    push("example-3", s, [EXAMPLE_TAG, composeTag("caged")]);
    s = play(play(s, "Lean on It"), "Lean on It");
    push("example-3-laid", s, [EXAMPLE_TAG]);
    s = endTurn(s, "hold");
    push("example-4", s, [EXAMPLE_TAG]);
    // "Put Up Bars twice first ... Then Last to Leave, which is quiet ... Only then Surprise! on the eyes: 34 of 29."
    s = play(play(play(play(s, "Put Up Bars"), "Put Up Bars"), "Last to Leave"), "Surprise!", eyes);
    s = press(s, KEY.door("shut"));
    push("example-4-laid", s, [EXAMPLE_TAG]);
    s = press(s, KEY.press("shut"));
    if (s.inner.screen.screen !== "reward") throw new Missed(`the example's last press led to ${s.inner.screen.screen}, not the reward`);
    // A Hard room pays a trophy among its reward; then the card, once the trophy is taken.
    push("example-reward", s, [EXAMPLE_TAG]);
    const take = keysOf(s, "takeRelic")[0];
    if (take === undefined) throw new Missed("the example's reward offers no trophy");
    push("trophy-taken", press(s, take), [EXAMPLE_TAG]);
  });

  // The opening's hand of seed 1 played to hold a moth behind the door, then the next turn: the moth held, the rattle and
  // the day it will chalk forecast on the pen, and a second thing set to run where a card sets one.
  moment("a moth held", () => {
    let s = pastScenes(newRunOf(OPENING_SEED));
    for (let i = 0; i < 3 && inFight(s) && !(penIn(s)?.things.some((t) => t.inside) ?? false); i++) {
      s = turnBy(s, ["hold"]);
      if (i === 0) push("cells-1", s);
    }
    if (!(penIn(s)?.things.some((t) => t.inside) ?? false)) throw new Missed("no moth was held");
    // One card at a time by `turnBy`'s choice, until a loose moth is set to run.
    s = playBy(s, ["hold"], (x) => penIn(x)?.things.some((t) => !t.inside && t.runs !== null) ?? false);
    push("cells", s, [composeTag("cells")]);
  });

  // A burst: one moth scared past its nerve by every Surprise! in the hand, no bars, the door held. Its forecast, the
  // press held at the moment the things let out hit him (Riled), and the next turn with their Fright kept.
  moment("a burst", () => {
    let s = pastScenes(newRunOf(OPENING_SEED));
    const target = penIn(s)?.things[0]?.uid;
    if (target === undefined) throw new Missed("the opening has no thing");
    while (handOf(s).some((h) => h.name === "Surprise!")) s = play(s, "Surprise!", target);
    if (penIn(s)?.bursts !== true) throw new Missed("the pen is not set to burst");
    push("burst-forecast", s);
    push("burst", s, [`${MOMENT_TAG}:${KEY.press("hold")}`]);
    push("burst-after", press(s, KEY.press("hold")));
  });

  // The Hall Monitor: the turn its intent is Shut the Door, and the press it shuts the door at, whatever the player sets.
  moment("the Hall Monitor's shut", () => {
    let s = enter(fight("monitor"), { variant, seed: RUN_SEED });
    const shuts = (x: S) => {
      const e = packObs(x).screen;
      return e.view === "encounter" && e.enemies.some((t) => t.intent?.parts.some((p) => p.part === "mech" && p.ev === "shut") === true);
    };
    for (let i = 0; i < 8 && inFight(s) && !shuts(s); i++) s = turnBy(s, ["hold"]);
    if (!shuts(s)) throw new Missed("the Hall Monitor never showed Shut the Door");
    push("monitor-shuts", s);
    // The shut it forces catches whoever is in the pen at the press, if the pen holds (a pen set to burst, or an empty one,
    // offers the hold alone): this turn, only the cards that put bars or Block up and send nobody running in, then the
    // hold; the next press is the forced shut, offered alone.
    s = endTurn(quietly(s), "hold");
    const doors = packObs(s).legal.flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
    if (penIn(s)?.forcedShut !== true || doors.join() !== "shut") throw new Missed(`the Hall Monitor's shut came with ${doors.join(" and ")} offered`);
    push("monitor-shut", s);
  });

  // The Counting Man's room, his first turn (his line is the dress's caption), and his second, his count on.
  moment("the boss", () => {
    let s = enter(fight("boss"), { variant, seed: RUN_SEED });
    push("boss", s, [composeTag("boss")]);
    s = turnBy(s, ["hold"]);
    if (!inFight(s)) throw new Missed("the Counting Man's room ended in a turn");
    push("boss-2", s);
  });

  // Hard: the first hand that holds Dead Air, Hard's junk, which nothing plays, where the player first meets it.
  moment("the opening on Hard", () => {
    let s = pastScenes(engine.newRun({ seed: RUN_SEED, difficulty: "hard", variant }, engine.profiles.fresh));
    const junk = (x: S) => handOf(x).some((h) => h.card === game.content.hardJunk);
    for (let i = 0; i < 4 && inFight(s) && !junk(s); i++) s = turnBy(s);
    if (!junk(s)) throw new Missed("Dead Air never reached the hand");
    push("fight-hard", s);
  });

  // Nine cards in hand among three things: a deck of seventeen draws half (ask T3-hand-fan).
  moment("a hand of nine", () => {
    const s = enter(fight("moths"), { variant, seed: RUN_SEED, deck: [...STARTER, ...HAND_NINE] });
    if (handOf(s).length !== 9) throw new Missed(`a deck of ${STARTER.length + HAND_NINE.length} drew ${handOf(s).length}`);
    push("fight-hand-9", s);
  });

  // Seven cards in hand, long names among them: a deck of fourteen draws half. At 1024 by 768 the fan names its spines
  // (table.tsx `spinesNamed`). Regression (the lookers, T7 r6, 2026-12-12): there "SURPRISE!" was cut to "SURPRI" and
  // "ROOM FOR ONE MORE" at its foot, and no frame held such a hand.
  moment("a hand of seven", () => {
    const s = enter(fight("moths"), { variant, seed: RUN_SEED, deck: [...STARTER, ...HAND_SEVEN] });
    if (handOf(s).length !== 7) throw new Missed(`a deck of ${STARTER.length + HAND_SEVEN.length} drew ${handOf(s).length}`);
    push("fight-hand-7", s);
  });

  // Every fight of the pack, by act: its first turn, entered from a new run. The wiring check holds each to a frame
  // tagged with its id. The eight the simulation measures, which hold every kind of thing between them, also with his
  // first scare held where it lands (page.ts MOMENT_TAG) at each motion level: the frames the staging question reads.
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const c of cases)
    moment(`fight ${c.id}`, () => {
      const s = enter(c, { variant, seed: RUN_SEED });
      push(`encounter-${c.id}`, s);
      if (!(FIGHT_KEYS as readonly string[]).some((k) => fightId(k as FightKey) === c.id)) return;
      const scare = engine.legal(engine.observe(s)).find((l) => l.action.t === "play" && l.action.target !== null);
      if (scare === undefined) throw new Missed(`no card aims at a thing on ${c.id}'s first turn`);
      for (const level of ["light", "off", "lively"]) push(`encounter-${c.id}-scare-${level}`, s, [STAGING_TAG, `${MOMENT_TAG}:${scare.key}`, `${MOTION_TAG}:${level}`]);
    });

  for (const name of COMPOSED) if (!out.some((f) => f.tags.includes(composeTag(name as Composed)))) missed.push(`compose:${name}: no frame`);
  return { frames: out, missed };
}

/** The frames' choice off a fight: the next stop of `route`, a trophy before a card, the shop left, the first card read. */
function choiceOf(o: Observation, route: readonly string[]): ActionKey {
  const by = (t: string) => o.legal.find((l) => l.action.t === t);
  const travel = o.legal.find((l) => l.action.t === "travel" && route.includes(l.action.stop)) ?? by("travel");
  const pick = { board: travel, reward: by("takeRelic") ?? by("takeCard"), fence: by("leaveFence"), study: by("upgrade") ?? by("finishStudy") }[o.screen.view as string] ?? o.legal[0];
  if (pick === undefined) throw new Missed(`nothing to do on ${o.screen.view}`);
  return asKey(pick.key);
}

/**
 * A Rest stop taken aside from the plan, where one is the next stop and more than one way leads on from it: the plan
 * after it, healed. From a Rest stop with one way on the run goes straight into the next room (core days.ts: no page
 * with one choice), and the rest page is not drawn. Null where none is next.
 */
function restAside(s: S): S | null {
  const map = s.inner.run.map;
  if (s.inner.screen.screen !== "board" || map === undefined) return null;
  for (const l of packObs(s).legal) {
    if (l.action.t !== "travel") continue;
    const to = l.action.stop;
    const stop = map.stops.find((x) => x.id === to);
    if (stop?.kind !== "rest" || stop.to.length < 2) continue;
    const rested = press(s, asKey(l.key));
    if (rested.inner.screen.screen === "board") return rested;
  }
  return null;
}

/** Lost: the opening, every turn ended with nothing played until he falls. */
export function endingLost(variant: string | null): S {
  let s = pastScenes(engine.newRun({ seed: RUN_SEED, difficulty: "regular", variant }, engine.profiles.fresh));
  for (let i = 0; i < 40 && inFight(s); i++) s = endTurn(s, "hold");
  if (s.inner.screen.screen !== "over" || s.inner.screen.result !== "lost") throw new Missed("he never fell");
  return s;
}

/** Won: the Counting Man's room, the last of Act 1, played by `turnBy` with a deck of plain finds that put bars up and scare. */
export function endingWon(variant: string | null): S {
  const s = fightOut(enter(fight("boss"), { variant, seed: RUN_SEED, deck: WINNING_DECK }));
  if (s.inner.screen.screen !== "over" || s.inner.screen.result !== "won") throw new Missed(`the Counting Man's room ended on ${s.inner.screen.screen}`);
  return s;
}

/** The core's row of the middle room (synthesis 10.6: `through` 5), from which the plan is composed. */
const MIDDLE_ROW = 5;

/** The things of the worked example by uid, in board order: the eyes, then the moth. */
function handlesOf(s: S): readonly [number, number] {
  const things = penIn(s)?.things ?? [];
  if (things.length !== 2) throw new Missed(`the example's room holds ${things.length} things`);
  return [things[0]!.uid, things[1]!.uid];
}

/** Four finds with long names on top of the starter: a deck of fourteen. */
const HAND_SEVEN: readonly KindKey[] = ["room_for_one", "mixed_company", "hold_door", "never_seen"];

/** Seven plain finds, one of each, on top of the starter: a deck of seventeen. */
const HAND_NINE: readonly KindKey[] = ["found_you", "steel_bars", "take_cover", "read_rules", "lights_out", "hold_door", "last_to_leave"];

/**
 * A deck that beats the Counting Man by `turnBy` (in three turns at full health on seeds 1, 2 and 8; with four Steel
 * Bars, two Found You! and two Take Cover it lost on seed 8): bars a cycle past his strain, and Block for his count.
 */
const WINNING_DECK: readonly KindKey[] = [...STARTER, "steel_bars", "steel_bars", "steel_bars", "steel_bars", "steel_bars", "steel_bars", "take_cover", "take_cover", "take_cover", "found_you"];

/** The kind of the stop the run stands on. */
const stopKind = (s: S): string | null => {
  const map = s.inner.run.map;
  return map?.stops.find((x) => x.id === map.at)?.kind ?? null;
};

/** What each kind of room is worth to the frames' route: the pages between fights first, one Hard room, and no Hall Monitor. */
const ROUTE_WORTH: Readonly<Record<string, number>> = { shop: 40, stores: 30, hard: 25, page: 20, rest: 20, odd: 5 };

/**
 * The route from where the run stands to the act's last fight that meets the most kinds of room (each kind counted
 * once), with one Hard room at most and never the Hall Monitor's, whose forced shut has frames of its own.
 */
function routeOf(inner: GameState): readonly string[] {
  const map = inner.run.map;
  if (map === undefined || map.at === null) return [];
  const stops = new Map(map.stops.map((x) => [x.id, x]));
  let best: { path: string[]; worth: number } = { path: [], worth: -Infinity };
  const walk = (id: string, path: readonly string[], kinds: ReadonlySet<string>, worth: number) => {
    const st = stops.get(id);
    if (st === undefined) return;
    const k = st.kind;
    // A Rest stop counts where more than one way leads on from it: from one with one way on the run goes straight into
    // the next room, and the rest page is never drawn.
    const add = k === "hard" && (kinds.has("hard") || st.case === fightId("monitor")) ? -50 : kinds.has(k) || (k === "rest" && st.to.length < 2) ? 0 : (ROUTE_WORTH[k] ?? 0);
    const next = [...path, id];
    if (st.to.length === 0) {
      if (worth + add > best.worth) best = { path: next, worth: worth + add };
      return;
    }
    for (const t of st.to) walk(t, next, new Set([...kinds, k]), worth + add);
  };
  walk(map.at, [], new Set(), 0);
  return best.path;
}

/** The way from where the run stands to the nearest stop that `goal` takes, or none. */
function routeTo(inner: GameState, goal: (stop: MapStop) => boolean): readonly string[] {
  const map = inner.run.map;
  if (map === undefined || map.at === null) return [];
  const stops = new Map(map.stops.map((x) => [x.id, x]));
  const from = new Map<string, string | null>([[map.at, null]]);
  for (const queue = [map.at]; queue.length > 0; ) {
    const id = queue.shift()!;
    const st = stops.get(id);
    if (st === undefined) continue;
    if (id !== map.at && goal(st)) {
      const path: string[] = [];
      for (let at: string | null = id; at !== null; at = from.get(at) ?? null) path.unshift(at);
      return path;
    }
    for (const t of st.to)
      if (!from.has(t)) {
        from.set(t, id);
        queue.push(t);
      }
  }
  return [];
}

/** The scripted frames by variant, made once a page: every reader of `__yard.frames()` gets the same list. */
const made = new Map<string | null, readonly FrameRecord[]>();

export const frames: FrameSource<Shape> = {
  scripted: (variant) => {
    const v = variant ?? null;
    const have = made.get(v);
    if (have !== undefined) return have;
    const f = script(v).frames;
    made.set(v, f);
    return f;
  },
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`), the new-run page (`page:newRun`), the intro and a moment itself;
  // `rest:<n>` opens the rest page a Rest stop that healed n opens; `scene-past:<k>` goes on from k pictures of the scenes
  // the run plays; `aim:<uid>` picks a hand card up, as a click on it does.
  place: (tags, send) => {
    const rest = tags.find((t) => t.startsWith(`${REST_TAG}:`));
    if (rest !== undefined) send({ kind: "local", msg: { t: "rested", heal: Number(rest.slice(REST_TAG.length + 1)) } });
    const past = tags.find((t) => t.startsWith(`${SCENE_PAST_TAG}:`));
    for (let k = Number(past?.slice(SCENE_PAST_TAG.length + 1) ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "scene" } });
    const aim = tags.find((t) => t.startsWith(`${AIM_TAG}:`));
    if (aim !== undefined) send({ kind: "local", msg: { t: "aim", card: Number(aim.slice(AIM_TAG.length + 1)) } });
  },
};
