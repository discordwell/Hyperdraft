// Delve's facts and frames (packages/shell/src/game.ts `FactsTable`, `FrameSource`; the contract is shape.tsx).
//
// The facts say what a page shows that the DOM does not: the words at rest each kind of page may hold (the fight's is
// the owner's, never the game's), every number the screen draws by the field its `data-value-of` names, the card zones
// in reach, and who the fight's picture shows doing what.
//
// The frames are states the graphics loop draws before anyone plays. Each is played through the client's engine by its
// own keys: a lay, a lift, a Work, a reward taken, a stop of the map gone to. A moment starts from a new run (its first
// choice, then its first fight), or from a new run put into one of the pack's fights by core's `startEncounter`, as the
// client template does for every encounter. Since
// round 9 (2026-12-11, ask T5-frames-starter) the run is LN109's starter, plain hits and guards: a moment that needs a
// card the starter lacks enters its fight with a deck of its own, small enough that the first hand deals every card of
// it. A moment the script cannot reach is left out and named in `script(...).missed`; the client's test fails on any.

import type { CardId, CaseDef, Game, GameState } from "../../../packages/core/src/index.ts";
import { createLog, gameForRun, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FrameRecord, FrameSource, Log } from "../../../packages/shell/src/game.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { engine } from "./engine.tsx";
import { INTRO } from "./intro.ts";
import { COURSE_SPAN, figuresOf } from "./table.tsx";
import { rewardKind } from "./views.tsx";
import type { CourseView, DelveEvent, DelveObs, DelveState, Shape } from "./shape.tsx";
import { FRAME, HERO, KEY, VALUE, composeTag, foeFigure, toldFigure } from "./shape.tsx";

/** A frame's tag that takes a legal action as the frame is placed (`press:<key>`). */
export const PRESS_TAG = "press";
/** A frame's tag that goes on from `n` pictures of what the run plays over the page (`scene:<n>`), as CONTINUE does. */
export const SCENE_TAG = "scene";
/** A frame's tag that says a rest just mended `n` health (`rested:<n>`): the rest's page, as the step to it opens it. */
export const RESTED_TAG = "rested";

/**
 * A state as it stands once the player has gone on from the scenes it plays: the page under them. The core keeps a row's
 * scene until the next action; a frame of the page itself is drawn without it, and the scene has a frame of its own.
 */
function pastScenes(s: DelveState): DelveState {
  if (s.inner.run.map?.scenes === undefined) return s;
  const inner = structuredClone(s.inner);
  delete inner.run.map!.scenes;
  return { ...s, inner };
}

// ---- the facts ---------------------------------------------------------------------------------------------------------

/** The metals ore is kept in: each place's seam metal, as a tier (course tuning `seamMetal`). */
const METALS: readonly number[] = [...new Set(courseTuning(game).seamMetal)];

/** The course's view on a fight's screen (the course module's `observe`), whether or not the fight waits on the row. */
const courseOn = (o: DelveObs): CourseView | null => (o.turn?.course ?? (o.inner.screen.view === "encounter" ? ((o.inner.screen.mech?.["course"] ?? null) as CourseView | null) : null));

export const facts: FactsTable<Shape> = {
  // The title holds the manifest's title and hook and its three controls; the new-run page the shell's words and its
  // notice about recording. The title's budget is 30 since 2026-12-10 (T6 r4): the story's third round set the title and
  // a hook of 22 words in game.json, so the page holds 28 or 29 words where the old hook made 24 enough, and the graphics
  // loop failed on every title frame. A1 r2 (2026-12-12): the map's rest and trader are pages of their own; the rest's is
  // the run page with its heal said, the trader's says what she does in a line over her cards.
  budgets: { title: 30, newRun: 30, run: 24, rest: 26, service: 30, reward: 30, ending: 20 },
  truth: (o) => {
    const run = o.inner.run;
    const t: Record<string, number> = {
      [valueField.hp(HERO)]: run.hp,
      [valueField.maxHp(HERO)]: run.maxHp,
      [VALUE.gold]: run.gold,
      [VALUE.deck]: run.deck.length,
    };
    for (const metal of METALS) t[VALUE.ore(metal)] = o.ore[String(metal)] ?? 0;
    const e = o.inner.screen;
    if (e.view === "encounter") {
      Object.assign(t, { [valueField.block(HERO)]: e.block, [VALUE.draw]: e.unseenCount, [VALUE.discard]: e.discard.length });
      for (const x of e.enemies) Object.assign(t, { [valueField.hp(foeFigure(x.uid))]: x.hp, [valueField.maxHp(foeFigure(x.uid))]: x.maxHp, [valueField.block(foeFigure(x.uid))]: x.block });
    }
    const course = courseOn(o);
    if (course !== null) {
      t[VALUE.seam] = course.seam.ore;
      t[VALUE.dug] = course.dug + course.loose;
      for (const b of course.blocks) {
        if (b.stands?.wall === true) t[VALUE.wall(b.at)] = b.stands.health;
        if (b.stands?.spike === true) t[VALUE.spike(b.at)] = b.stands.n;
      }
      // Each thing beside the course, by its own number (Light the Room's grows; asks T4-beside, T5-beside-marks).
      for (const b of course.beside) t[VALUE.besideN(b.uid)] = b.n;
    }
    const turn = o.turn;
    if (turn === null) return t;
    // The blocks no laid card lies on (LN114): a lay takes its card's width of them.
    t[VALUE.free] = turn.course.len - o.row.reduce((n, l) => n + (turn.widths[l.uid] ?? 1), 0);
    // What each card that reads a count reads in the Work as laid (asks T4-drive-op, T4-road-ops, T5-fold-chip).
    for (const [uid, s] of Object.entries(turn.scales)) t[VALUE.scale(Number(uid))] = s.count;
    // A block's fires in the Work as laid: the tier of its last, and how many.
    for (const f of turn.fires) Object.assign(t, { [VALUE.fireTier(f.at)]: f.tier, [VALUE.fireTimes(f.at)]: (t[VALUE.fireTimes(f.at)] ?? 0) + 1 });
    Object.assign(t, { [VALUE.afterHp(HERO)]: turn.after.hero.hp, [VALUE.afterBlock(HERO)]: turn.after.hero.block, [VALUE.afterHit(HERO)]: turn.after.hero.struck });
    for (const f of turn.after.foes) Object.assign(t, { [VALUE.afterHp(foeFigure(f.uid))]: f.hp, [VALUE.afterBlock(foeFigure(f.uid))]: f.block, ...(f.hit === null || f.hit[0] === undefined ? {} : { [VALUE.afterHit(foeFigure(f.uid))]: f.hit[0].n }) });
    for (const w of turn.after.walls) t[VALUE.wallAfter(w.at)] = w.health;
    // An arrival told and waiting past the light, by its place in the noise's list (from 0).
    turn.noise?.told.forEach((a, k) => Object.assign(t, { [valueField.hp(toldFigure(k))]: a.hp, [valueField.maxHp(toldFigure(k))]: a.hp }));
    return t;
  },
  // Where each card a claim of the page's can name is (LN114; page.ts `Says`, `card:<uid>`): in a fight, a laid card on
  // its first block, a thing standing on the course on its block, one beside the course beside it, the rest in the pack's
  // piles.
  where: (o) => {
    const e = o.inner.screen;
    // At the trader, each card of the deck, which her removal's claim says leaves it (views.tsx `Trader`; A1 r2).
    if (e.view === "fence") return Object.fromEntries(o.inner.run.deck.map((c) => [`card:${c.uid}`, "deck"]));
    if (e.view !== "encounter") return {};
    const at: Record<string, string> = {};
    for (const c of e.hand) at[`card:${c.uid}`] = "hand";
    for (const c of e.discard) at[`card:${c.uid}`] = "discard";
    for (const c of e.exhausted) at[`card:${c.uid}`] = "exhausted";
    const course = courseOn(o);
    const placed = new Set<number>();
    for (const b of course?.blocks ?? []) {
      if (b.stands === null || placed.has(b.stands.uid)) continue;
      placed.add(b.stands.uid);
      at[`card:${b.stands.uid}`] = `block:${b.at}`;
    }
    for (const b of course?.beside ?? []) at[`card:${b.uid}`] = "beside";
    for (const l of o.row) at[`card:${l.uid}`] = `block:${l.at}`;
    return at;
  },
  reach: ["hand"],
  // Each figure as the observation holds it: its statuses, and its intent as the chips the page draws (table.tsx
  // `figuresOf`; T7 r4 fixer, 2026-12-09, LN37 (1)).
  figures: (o) => figuresOf(o.inner),
  // No card of the game opens a choice from the hand.
  pending: () => null,
  // On the player's turn Wren acts, on the foes standing, each by its name. An arrival waiting past the light is not
  // in the fight; it is named as its kind, as the foes are, so it is not listed as standing by.
  staging: (o) => (o.inner.screen.view !== "encounter" ? null : { actor: o.inner.words?.hero ?? "Wren", on: [...new Set(o.inner.screen.enemies.map((x) => x.name))], by: [] }),
  // The scenes the run plays as it comes to a row of its map (core MapView.scenes), each with every line said in it.
  scenes: (o) => (o.inner.run.map?.scenes ?? []).map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) })),
};

// ---- the frames: how a moment is reached ---------------------------------------------------------------------------

/**
 * A new run's seed (Regular, or Hard where a frame says so): the first morning's choice, then, with no card taken,
 * Wolves at the Door with LN109's starter, the front wolf in Wren's lamp and the one behind it unread in the dark. Its
 * first hand is the Drystone Wall, the Lampstone, the Mattock, two Picks and a Brace: every kind of card the starter
 * holds but the Chisel, the two built things the first hand deals first among them, and a card two blocks wide. A1 r2
 * (2026-12-12): the seed found again with that hand and those wolves, since the run opens on the choice (1000292 dealt
 * two Braces and one Pick).
 */
export const RUN_SEED = 1000009;

/**
 * The seed of every fight a moment enters (`enter`), and of the mechanic's first worked example (synthesis 9.1, run on a
 * deck of its own since the starter lost its Cairn and Drive Home, LN109). On it the second wolf bites the wall for 8,
 * as 9.1 tells.
 */
export const EXAMPLE_SEED = 1000290;

/** A step the script asked for and the engine refused, or a moment the play never reached. */
class Missed extends Error {}

type S = DelveState;

/** The state after one key; a refusal is a missed moment, with the engine's words. */
function press(s: S, key: ActionKey): S {
  const r = engine.step(s, key);
  if (!r.ok) throw new Missed(`${key} refused: ${r.reason}`);
  return r.state;
}

/** The state after one key, and its log. */
function pressed(s: S, key: ActionKey): { readonly s: S; readonly log: Log<DelveEvent> } {
  const r = engine.step(s, key);
  if (!r.ok) throw new Missed(`${key} refused: ${r.reason}`);
  return { s: r.state, log: r.log };
}

/** Whether a step's log holds the course's or the noise's event `ev`. */
function heard(log: Log<DelveEvent>, ev: string): boolean {
  return log.some((x) => ("children" in x ? heard(x.children, ev) : x.e === "mech" && (x as { readonly ev?: string }).ev === ev));
}

/** The hand of a fight waiting on its row, cards laid included; empty off a fight. */
function handOf(s: S) {
  const e = engine.observe(s).inner.screen;
  return e.view === "encounter" ? e.hand : [];
}

/** A card of the hand by its name, not laid yet. */
function cardNamed(s: S, name: string): number {
  const laid = new Set(s.row.map((l) => l.uid));
  const c = handOf(s).find((h) => h.name === name && !laid.has(h.uid));
  if (c === undefined) throw new Missed(`no ${name} in the hand`);
  return c.uid;
}

/** Lays the hand's card of that name on block `at` (from 0). */
const lay = (s: S, name: string, at: number): S => press(s, KEY.lay(cardNamed(s, name), at));

/** Lays cards of the hand one block wide, by their names, on the blocks from 0 in order. */
const layRow = (s: S, ...names: readonly string[]): S => names.reduce((x, name, at) => lay(x, name, at), s);

/** The course's view of a fight waiting on its row, or null. */
const courseOf = (s: S): CourseView | null => engine.observe(s).turn?.course ?? null;

/**
 * Lays the hand on the course greedily, block by block from the left: on each block, the first card in the hand (hits
 * before the rest) the course takes there. A row a player might lay, with the forecast's every part on it.
 */
function fill(s: S): S {
  for (;;) {
    const turn = engine.observe(s).turn;
    if (turn === null) return s;
    const laid = new Set(s.row.map((l) => l.uid));
    const hand = handOf(s).filter((h) => !laid.has(h.uid));
    const order = [...hand.filter((h) => h.type === "attack"), ...hand.filter((h) => h.type !== "attack")];
    let next: ActionKey | null = null;
    for (let at = 0; at < turn.course.len && next === null; at++)
      for (const h of order) {
        const spot = turn.spots[h.uid]?.[at];
        if (spot !== undefined && "key" in spot) {
          next = spot.key;
          break;
        }
      }
    if (next === null) return s;
    s = press(s, next);
  }
}

const inFight = (s: S): boolean => s.inner.screen.screen === "encounter";

/** Whether a fight's discard pile holds a card: its drawer opens only then (fight.tsx `Pile`). */
const discardHeld = (s: S): boolean => {
  const o = engine.observe(s).inner.screen;
  return o.view === "encounter" && o.discard.length > 0;
};

/** The key of the first legal action of the pack's of that kind (`takeCard`, `skipCard`, the forge's `mech`). */
function innerKey(s: S, t: string): ActionKey {
  const l = engine.observe(s).legal.find((x) => x.action.t === "inner" && x.action.action.t === t);
  if (l === undefined) throw new Missed(`no ${t} is offered`);
  return l.key;
}

/**
 * A reward's keepsake choice, taken (a keepsake choice has no skip; A3 r1, a harder fight's and a boss's): the quietest
 * keepsake by its words, since the script's filler cannot outlast arrivals every Work (Double Hook, ringing at every
 * Work, stalled the caves' eels past 30 Works). Null when the reward's choice is no keepsake.
 */
function takeKeepsake(s: S): S | null {
  if (s.inner.screen.screen !== "reward") return null;
  const relics = engine.observe(s).legal.filter((x) => x.action.t === "inner" && x.action.action.t === "takeRelic");
  // The least noise by its words: a ring at every Work or a fight opened louder worst, any ring or noise next.
  const loudness = (x: (typeof relics)[number]): number => {
    const a = x.action.t === "inner" ? x.action.action : null;
    const says = (a !== null && a.t === "takeRelic" ? game.content.relics[a.relic as keyof typeof game.content.relics]?.says : undefined) ?? "";
    return (/every Work|level higher/i.test(says) ? 2 : 0) + (/\bring|noise/i.test(says) ? 1 : 0);
  };
  const relic = relics.reduce<(typeof relics)[number] | undefined>((best, x) => (best === undefined || loudness(x) < loudness(best) ? x : best), undefined);
  return relic === undefined ? null : press(s, relic.key);
}

/** Past a reward's choices: each keepsake choice taken (`takeKeepsake`), each card choice skipped. */
function skipReward(s: S): S {
  for (let i = 0; i < 6 && s.inner.screen.screen === "reward"; i++) {
    const kept = takeKeepsake(s);
    if (kept !== null) s = kept;
    else if (engine.observe(s).legal.some((x) => x.action.t === "inner" && x.action.action.t === "skipCard")) s = press(s, innerKey(s, "skipCard"));
    else break;
  }
  return s;
}

/** Works rows laid by `fill` until the fight is over, at most `turns` Works. */
function fightOut(s: S, turns: number): S {
  for (let i = 0; i < turns && inFight(s); i++) s = press(fill(s), KEY.work);
  if (inFight(s)) throw new Missed(`the fight still stands after ${turns} Works`);
  return s;
}

/** The game a run plays: the pack, or the pack under the run's variant. */
const played = (inner: GameState): Game => gameForRun(game, inner.run);

/** A new run's setup: the example's seed, Regular unless asked, under the variant the page plays. */
type Setup = { readonly variant: string | null; readonly difficulty?: "regular" | "hard"; readonly deck?: readonly CardId[] };

/**
 * A new run put into one of the pack's fights, its first turn: core's `newRun` (the engine's own `newRun` holds the
 * same state, with an empty row) with the run's act set to the fight's, then core's `startEncounter`, as the run layer
 * enters a fight. `deck` replaces the starter, each card at the starter's tier (core's `deck` override for examples).
 */
function enter(c: CaseDef, setup: Setup): S {
  const tier = game.content.tuning.starterTier ?? 0;
  const inner = newRun(game, {
    seed: seed(EXAMPLE_SEED),
    difficulty: setup.difficulty ?? "regular",
    ...(setup.variant === null ? {} : { tuning: setup.variant }),
    ...(setup.deck === undefined ? {} : { deck: setup.deck.map((card) => ({ card, upgraded: false, tier })) }),
  });
  inner.run.act = c.act;
  startEncounter({ game: played(inner), state: inner, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
  if (inner.screen.screen !== "encounter" || inner.screen.enc.outcome !== null) throw new Missed(`${c.id} ends as it starts`);
  return { inner, row: [] };
}

/** One of the pack's fights by its number in the simulation (`delve_fight_<n>`, content/fights.ts). */
function fight(n: number): CaseDef {
  const c = Object.values(game.content.cases).find((x) => x.id === `delve_fight_${n}`);
  if (c === undefined) throw new Missed(`the pack has no fight ${n}`);
  return c;
}

const kinds = (...k: readonly KindKey[]): CardId[] => k.map(kindId);

/** What a stop of the map does (content/map.ts `MAP.kinds`): a fight (plain or harder), a rest, a prize, the trade. */
type StopDoes = "fight" | "harder" | "rest" | "prize" | "fence" | "boss";

/** The map's stops open now (`travel`), each with what it does. */
function stopsOn(s: S): readonly { readonly key: ActionKey; readonly does: StopDoes }[] {
  const o = engine.observe(s);
  const kinds = game.content.map?.kinds ?? {};
  return o.legal.flatMap((l) => {
    if (l.action.t !== "inner" || l.action.action.t !== "travel") return [];
    const stop = l.action.action.stop;
    const kind = o.inner.run.map?.stops.find((x) => x.id === stop)?.kind ?? "";
    const d = kinds[kind]?.does;
    const does: StopDoes = d === undefined ? "boss" : d.does === "fight" ? (d.tier === "elite" ? "harder" : "fight") : d.does === "rest" ? "rest" : d.does === "prize" ? "prize" : d.does === "fence" ? "fence" : "fight";
    return [{ key: l.key, does }];
  });
}

/** A stop of the map that is no fight, passed through as a player who wants on would: the bench's card left, the trader left. */
function passStop(s: S): S {
  if (s.inner.screen.screen === "reward" && rewardIsStop(s)) return press(s, innerKey(s, "skipCard"));
  if (s.inner.screen.screen === "fence") return press(s, innerKey(s, "leaveFence"));
  return s;
}

/** Whether a reward page is a stop's own (the bench's), not a fight's or the run's first choice (views.tsx `rewardKind`). */
const rewardIsStop = (s: S): boolean => s.inner.screen.screen === "reward" && rewardKind(engine.observe(s).inner) === "prize";

/** The forge's raises taken while the ore lasts, cheapest first as the module lists them: a reward with nothing left to raise. */
function raiseAll(s: S): S {
  for (let i = 0; i < 40; i++) {
    const raise = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "mech");
    if (raise === undefined) return s;
    s = press(s, raise.key);
  }
  return s;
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

// ---- the frames: what is drawn -------------------------------------------------------------------------------------

/** The scripted frames under a variant, and each moment the script missed, with why; `runSeed` the new runs' seed. */
export function script(variant: string | null = null, runSeed = RUN_SEED): { readonly frames: readonly FrameRecord[]; readonly missed: readonly string[] } {
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    { id: "new-run", tags: ["page:newRun"], save: null },
  ];
  const missed: string[] = [];
  /**
   * A frame of a page: the page as it stands once the player has gone on from the scenes the run plays there (the core
   * keeps a row's scene until the next action), unless `scenes` asks for them drawn over it; `page` its kind's tag.
   */
  const push = (id: string, s: S, tags: readonly string[] = [], opts: { readonly page?: string; readonly scenes?: boolean } = {}) => {
    const save = opts.scenes === true ? s : pastScenes(s);
    out.push({ id, tags: [opts.page ?? pageTag(save), ...caseTags(save), ...tags], save });
  };
  /** One moment, or its reason in `missed`: a throw never reaches the page that asks for the frames. */
  const moment = (name: string, make: () => void) => {
    try {
      make();
    } catch (e) {
      missed.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
    }
  };
  /** A new run: the first morning's choice (LN122), before the first fight. */
  const run = (difficulty: "regular" | "hard" = "regular"): S => engine.newRun({ seed: runSeed, difficulty, variant }, engine.profiles.fresh);
  /** A new run's first fight: its first choice left, so the deck is the starter, and the run goes straight into its cold open. */
  const firstFight = (difficulty: "regular" | "hard" = "regular"): S => {
    const s = press(run(difficulty), innerKey(run(difficulty), "skipCard"));
    if (!inFight(s)) throw new Missed(`the first choice led to ${s.inner.screen.screen}, not the first fight`);
    return s;
  };
  /** The run page after the first fight, where the act's map is first offered. */
  let board: S | null = null;

  // The opening: Wolves at the Door, the front wolf in Wren's lamp and the one behind it unread in the dark. The resize
  // sweep drags the first frame of each kind of page (packages/shell/gfx/resize.ts `screensOf`): this one, bare of the
  // intro, for the fight.
  moment("the opening", () => {
    const s = firstFight();
    push("fight", s);
    // A card picked up by a click, waiting for a block: the Mattock, two blocks wide.
    push("fight-aim", s, [`aim:${cardNamed(s, "Mattock")}`]);
    push("fight-deck", s, ["drawer:deck"]);
    // The draw pile's drawer, opened by a press on the pile (T7 r6 fixer, 2026-12-09, looker-first-timer F10).
    push("fight-draw", s, ["drawer:draw"]);
  });
  // Hard: the first hand that holds Hard's Rubble, where the player first meets it.
  moment("the opening on Hard", () => {
    let s = firstFight("hard");
    const rubble = (x: S) => handOf(x).some((h) => h.card === game.content.hardJunk);
    for (let i = 0; i < 4 && inFight(s) && !rubble(s); i++) s = press(s, KEY.work);
    if (!rubble(s)) throw new Missed("Rubble never reached the hand");
    push("fight-hard", s);
  });

  // The opening's hand with every block taken: the wall, the Lampstone, and a Pick on the seam's face that digs. The
  // Lampstone lights the dark and the third wolf shies as it comes in; the Lampstone goes beside the course. The next
  // Work digs the seam out with the Mattock and the noise tells of an arrival, while a Brace keeps the wall standing.
  // Later the wall breaks, and the told wolf comes in under the light and shies, so it loses its first move. The fight
  // is won, and the reward offers the forge for the ore dug: the first reward drawn, the one the resize sweep drags.
  moment("the full row", () => {
    let s = layRow(firstFight(), "Drystone Wall", "Lampstone", "Pick", "Pick");
    push("fell-row", s, [composeTag("meadow")]);
    const lit = pressed(s, KEY.work);
    if (!heard(lit.log, "shied")) throw new Missed("no night thing shied from the Lampstone");
    if ((courseOf(lit.s)?.beside.length ?? 0) === 0) throw new Missed("the Lampstone did not go beside the course");
    push("fell-lit", lit.s);
    s = press(lay(lay(lit.s, "Brace", 1), "Mattock", 2), KEY.work);
    if ((engine.observe(s).turn?.noise?.told.length ?? 0) === 0) throw new Missed("the dig told of no arrival");
    if (courseOf(s)?.blocks.some((b) => b.stands?.wall === true) !== true) throw new Missed("the wall fell before the arrival was told");
    push("fell-told", s);
    let came = false;
    for (let i = 0; i < 6 && inFight(s) && !came; i++) {
      const w = pressed(fill(s), KEY.work);
      s = w.s;
      came = heard(w.log, "arrived");
    }
    if (!came || !inFight(s)) throw new Missed("the told wolf never came in");
    if (courseOf(s)?.blocks.some((b) => b.stands?.wall === true) !== false) throw new Missed("the drystone wall never broke");
    const o = engine.observe(s).inner.screen;
    if (o.view !== "encounter" || !o.enemies.some((x) => x.intent?.hesitate === true)) throw new Missed("the told wolf did not shy from the light");
    push("fell-broken", s);
    s = fightOut(s, 12);
    if (s.inner.screen.screen !== "reward") throw new Missed(`the fight ended on ${s.inner.screen.screen}, not the reward`);
    const reward = s;
    const raise = innerKey(reward, "mech");
    push("reward", reward);
    // The raise is pressed on the page as the frame is placed, not saved past: the forge's tile of the card raised is the
    // page's own (Local.raised), which a save does not carry (T7 r2 fixer, 2026-12-09, looker-screen 8: the frame showed
    // the reward with its ore spent and no tile, so no photograph or check ever read it).
    push("reward-raised", reward, [`${PRESS_TAG}:${raise}`]);
    // A card taken and the ore kept: the run page, the act's map with the forge open on it.
    board = press(reward, innerKey(reward, "takeCard"));
    if (board.inner.screen.screen !== "board") throw new Missed(`the reward led to ${board.inner.screen.screen}, not the run page`);
    push("run", board, []);
  });

  // The run's first choice (LN122, LN123): the reward page marked opening, under the game's opening title, before the
  // first fight; and the run's introduction over it, as a new run opens it: one frame of each of its screens, in order
  // (screen.intro-pictured; the intro question reads the last).
  moment("the first choice", () => {
    const s = run();
    if (s.inner.screen.screen !== "reward" || s.inner.screen.opening !== true) throw new Missed(`a new run opens on ${s.inner.screen.screen}, not its first choice`);
    push(FRAME.opening, s);
    introScreens(INTRO).forEach((_, i) => push(i === 0 ? "intro" : `intro-${i + 1}`, s, [INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`]));
  });

  // The act's map with the harder way on offer beside plain ones (screen.harder-way: "record a frame of the run page
  // with the harder way on offer"), composed as the place it is (B5.27-run-page); and the map's stops that are no fight,
  // each the page it opens: the bench's choice, the trader, the run page after a rest. From the first run page the run
  // goes on by plain fights, each fought out with Wren's health raised (`fill` is no player) and its card left; each
  // frame is drawn with the health she had.
  moment("the harder way, and the stops that are no fight", () => {
    if (board === null) throw new Missed("the run page never opened");
    const own = { hp: board.inner.run.hp, maxHp: board.inner.run.maxHp };
    const health = (x: S, h: { readonly hp: number; readonly maxHp: number }): S => ({ ...x, inner: { ...x.inner, run: { ...x.inner.run, ...h } } });
    const tough = { hp: 999, maxHp: 999 };
    const want: readonly string[] = [FRAME.runElite, FRAME.bench, FRAME.trader, FRAME.rest];
    const got = new Set<string>();
    let s: S = health(board, tough);
    for (let i = 0; i < 60 && got.size < want.length && s.inner.screen.screen !== "over"; i++) {
      if (inFight(s)) {
        s = fightOut(s, 30);
        continue;
      }
      if (s.inner.screen.screen === "reward") {
        s = skipReward(s);
        continue;
      }
      if (s.inner.screen.screen !== "board") {
        s = passStop(s);
        continue;
      }
      const stops = stopsOn(s);
      if (!got.has(FRAME.runElite) && stops.some((x) => x.does === "harder") && stops.some((x) => x.does !== "harder")) {
        got.add(FRAME.runElite);
        push(FRAME.runElite, health(s, own), [composeTag("run")]);
      }
      // Each stop that is no fight, once: the page it opens (a rest mends and goes on: its frame is the page it came to).
      for (const x of stops) {
        const id = x.does === "prize" ? FRAME.bench : x.does === "fence" ? FRAME.trader : x.does === "rest" ? FRAME.rest : null;
        if (id === null || got.has(id)) continue;
        // A rest is taken with health to mend, so the page it comes to has a heal to say.
        const from = id === FRAME.rest ? health(s, { hp: Math.max(1, own.maxHp - 30), maxHp: own.maxHp }) : health(s, own);
        const at = press(from, x.key);
        if (id === FRAME.rest) {
          if (at.inner.screen.screen !== "board") continue;
          push(id, at, [`${RESTED_TAG}:${at.inner.run.hp - from.inner.run.hp}`], { page: "page:rest" });
        } else push(id, at);
        got.add(id);
      }
      const on = stops.find((x) => x.does === "fight") ?? stops.find((x) => x.does !== "harder") ?? stops[0];
      if (on === undefined) throw new Missed("the run page offers no stop");
      s = press(s, on.key);
    }
    const lost = want.filter((w) => !got.has(w));
    if (lost.length > 0) throw new Missed(`the run never came to ${lost.join(", ")}`);
  });

  // The discard pile's drawer after a Work, the pile's cards in it. Its drawer opens only while it holds one, and on the
  // starter's ten cards the next hand's draw shuffles the pile back in at every Work, so the frame drawn after the
  // opening's second Work opened it empty: a page no player sees (T7 r9 p1 fixer, 2026-12-11, looker-screen 8). On a
  // deck of twice the starter, the pile holds the first Work's cards.
  moment("the discard pile", () => {
    let s = enter(fight(1), { variant, deck: kinds(...STARTER, ...STARTER) });
    for (let i = 0; i < 4 && inFight(s) && !discardHeld(s); i++) s = press(fill(s), KEY.work);
    if (!inFight(s) || !discardHeld(s)) throw new Missed("the discard pile never held a card while the fight went on");
    push("fell-discard", s, ["drawer:discard"]);
  });

  // A row of the map with one way on, on Hard (the owner plays Hard first, LN42): the act's middle fight and its bunk's
  // row before the boss stand alone, so the run goes straight on from the reward before each (core run/days.ts
  // `startDay`; LN117 (2)), and the reward names the fight and what a harder one pays. The forge's raises are taken on
  // each reward first, since a raise left to take keeps the run page open (the forge is something to do). The way is
  // fought with Wren's health raised, as `fill` is no Hard player; each page is drawn with her own.
  //
  // T7 r11 fixer (2026-12-11, looker-screen 2, 3): the rewards the run meets to the act's end are frames too: the reward
  // after a harder fight, which says what it paid; the reward before the act's last fight; and the reward of that
  // fight, at the act's end. A1 r2 (2026-12-12): the harder way is taken on each row that offers it until one has paid,
  // then plain ways, and a reward is a frame for each of these it shows; the run goes on into the next act when the
  // first has not shown them all.
  moment("a row with one way on, on Hard, and the act's rewards after it", () => {
    const start = firstFight("hard");
    const own = { hp: start.inner.run.hp, maxHp: start.inner.run.maxHp };
    const health = (x: S, h: { readonly hp: number; readonly maxHp: number }): S => ({ ...x, inner: { ...x.inner, run: { ...x.inner.run, ...h } } });
    const tough = { hp: 999, maxHp: 999 };
    const shown = (x: S): S => health(x, { hp: Math.min(own.maxHp, Math.max(1, own.hp - 20)), maxHp: own.maxHp });
    const wanted: string[] = [FRAME.rewardOneWay, FRAME.rewardPaid, FRAME.rewardBoss, FRAME.rewardActEnd, FRAME.rowScene];
    const got = new Set<string>();
    let s = health(start, tough);
    let harder = false;
    for (let i = 0; i < 200 && wanted.some((w) => !got.has(w)) && s.inner.screen.screen !== "over"; i++) {
      // A row's scene, the first the run comes to, drawn over the page under it (the act's middle fight, as the story's
      // midpoint plays on its row: content/map.ts SCENES).
      if (!got.has(FRAME.rowScene) && s.inner.run.map?.scenes !== undefined) {
        push(FRAME.rowScene, shown(s), [], { scenes: true });
        got.add(FRAME.rowScene);
      }
      if (inFight(s)) {
        harder = s.inner.screen.screen === "encounter" && game.content.cases[s.inner.screen.enc.caseId]?.tier === "elite";
        s = fightOut(health(s, tough), 30);
        continue;
      }
      if (s.inner.screen.screen === "reward" && !rewardIsStop(s)) {
        // A keepsake choice first (A3 r1): the frames are of the reward's card choice, where it names what comes next.
        const kept = takeKeepsake(s);
        if (kept !== null) {
          s = kept;
          continue;
        }
        s = raiseAll(s);
        const o = engine.observe(s);
        const next = o.next ?? null;
        // A reward is a frame for each thing it shows: what a harder fight paid, and the fight its choice opens.
        const ids = [...(harder && o.paid != null ? [FRAME.rewardPaid] : []), ...(next === null ? [] : [next.act !== null ? FRAME.rewardActEnd : next.boss ? FRAME.rewardBoss : FRAME.rewardOneWay])];
        for (const id of ids) {
          if (got.has(id)) continue;
          push(id, id === FRAME.rewardOneWay ? health(s, own) : shown(s));
          got.add(id);
          // The act's seam, as the step from the act's last reward comes through it: the act's closing and the next act's
          // opening (the state keeps them, `DelveState.seam`), then the next act's first row's scene, over its first fight.
          if (id === FRAME.rewardActEnd) push(FRAME.seam, shown(skipReward(shown(s))), [], { scenes: true });
        }
        harder = false;
        s = health(skipReward(s), tough);
        continue;
      }
      if (s.inner.screen.screen !== "board") {
        s = passStop(s);
        continue;
      }
      const stops = stopsOn(s);
      const pick = !got.has(FRAME.rewardPaid) ? (stops.find((x) => x.does === "harder") ?? stops.find((x) => x.does === "fight")) : stops.find((x) => x.does === "fight");
      const on = pick ?? stops.find((x) => x.does !== "rest") ?? stops[0];
      if (on === undefined) throw new Missed("the run page offers no stop");
      s = press(s, on.key);
    }
    const lost = wanted.filter((w) => !got.has(w));
    if (lost.length > 0) throw new Missed(`the run on Hard never came to ${lost.join(", ")}`);
  });

  // A hand of the cards whose face lines run longest, with Names on, at the narrowest cards a hand deals, the Old
  // Country's eight (T7 r11 fixer, 2026-12-11, looker-screen 4): Drive Home's "Cairn" was cut to "Cai", and no frame drew
  // a hand with Names on, so no photograph or check read it. False Dawn is not in it: with Names on its five marks' names
  // need more lines than a hand's card holds at 1024 and 1280, which the shell's fit cannot make room for (ask
  // T7-names-fit-room); it is drawn whole on the reward and in the hand from 1440 up.
  moment("the longest faces, with Names on", () => push(FRAME.namesFaces, enter(fight(15), { variant, deck: kinds("drive", "temper", "fold", "sledge", "burst", "grain", "hone", "cairn") }), ["names:on"]));

  // Synthesis 9.1, turn by turn, on its own deck (the first hand the Drystone Wall, the Cairn, Drive Home, a Pick, the
  // Mattock and Swing Through): the Cairn, the wall and Drive Home; then Swing Through and Drive Home, and the fight is
  // won on turn 2 with nothing dug.
  moment("the worked example", () => {
    let s = layRow(enter(fight(1), { variant, deck: kinds("cairn", "wall", "drive", "pick", "mattock", "swing") }), "Cairn", "Drystone Wall", "Drive Home");
    push("example-1", s, ["example:9.1"]);
    s = press(s, KEY.work);
    push("example-2-start", s, ["example:9.1"]);
    s = lay(lay(s, "Swing Through", 2), "Drive Home", 3);
    push("example-2", s, ["example:9.1"]);
    s = press(s, KEY.work);
    if (s.inner.screen.screen !== "reward") throw new Missed("the example's second Work did not win the fight");
    push("example-reward", s, ["example:9.1"]);
  });

  // A wall standing on the seam's face with ore under it, and the next Work's mend of it forecast (T7 r4 fixer,
  // 2026-12-09, looker-screen 2: no frame held a thing standing on the face, so no check read its chips, and the seam's
  // chip lay over the wall's after tag).
  moment("a wall on the face", () => {
    // Walking Rocks: the wolves of the opening break a wall in its first Work; the Risen Stone leaves it standing.
    let s = enter(fight(2), { variant });
    const face = courseOf(s)?.blocks.find((b) => b.face)?.at;
    if (face === undefined) throw new Missed("the course has no face");
    s = press(lay(s, "Drystone Wall", face), KEY.work);
    const c = courseOf(s);
    if (c?.blocks.find((b) => b.at === face)?.stands?.wall !== true) throw new Missed("no wall stands on the face");
    if ((c?.seam.ore ?? 0) <= 0) throw new Missed("the seam under the wall is dry");
    const after = engine.observe(s).turn?.after.walls.find((w) => w.at === face);
    if (after === undefined) throw new Missed("the next Work leaves the wall nothing to forecast");
    push("fell-face-wall", s);
  });

  // Rime: the Risen Stone's Frost Grind freezes the last free block for Wren's next turn.
  moment("rime", () => {
    let s = enter(fight(2), { variant });
    for (let i = 0; i < 6 && inFight(s) && courseOf(s)?.blocks.some((b) => b.rime) !== true; i++) s = press(s, KEY.work);
    if (courseOf(s)?.blocks.some((b) => b.rime) !== true) throw new Missed("no block froze");
    push("fell-rime", s);
  });

  // A foe's moves in order (ask T3-moves-order; LN53, LN67): Under the Floor's second turn, the front Digger read with
  // its next move marked and the one behind it unread, its moves listed with none marked.
  moment("moves in order", () => {
    const s = press(fill(enter(fight(3), { variant })), KEY.work);
    const e = engine.observe(s).inner.screen;
    if (e.view !== "encounter") throw new Missed("Under the Floor ended in its first Work");
    if (!e.enemies.some((x) => x.intentHidden === true && x.moves !== undefined && x.moves.next === undefined)) throw new Missed("no unread foe lists its moves with none marked");
    if (!e.enemies.some((x) => x.intentHidden !== true && x.moves?.next !== undefined)) throw new Missed("no read foe marks its next move");
    push(FRAME.moves, s);
  });

  // Synthesis 9.2's deck, the starter and Temper, at the Great Tor: its first turn. (Its turns are the simulation's,
  // under rules since moved, so only the deck and the fight are the example's.)
  moment("the Great Tor", () => push("tor", enter(fight(7), { variant, deck: [...game.content.starterDeck, kindId("temper")] }), ["example:9.2"]));

  // Two spikes at the Great Tor: Temper and Raise the Fold, on a deck of six so the first hand deals both (the first
  // hand deals a counting spike first only where the deck holds what it counts; ask T5-frames-starter). The Fold is a
  // wall: the Tor knocks it flat, and at the next Work it stands again.
  moment("spikes", () => {
    let s = enter(fight(7), { variant, deck: kinds("temper", "fold", "pick", "pick", "mattock", "chisel") });
    s = press(layRow(s, "Temper", "Raise the Fold"), KEY.work);
    for (let i = 0; i < 6 && inFight(s) && courseOf(s)?.blocks.some((b) => b.stands?.flat === true) !== true; i++) s = press(s, KEY.work);
    if (courseOf(s)?.blocks.some((b) => b.stands?.flat === true) !== true) throw new Missed("Raise the Fold never lay flat");
    push("tor-flat", s);
    const w = pressed(s, KEY.work);
    if (!heard(w.log, "stood")) throw new Missed("the flat Fold did not stand again");
    push("tor-stood", w.s);
  });

  // Things beside the course (asks T4-beside, T3-lamp-beside, T5-beside-marks): Three Wolves, a Lampstone and a Glowworm
  // Jar set on the first Work, each beside the course after it; a Work with nothing laid; then the third turn with a row
  // laid, so both fire as the Work starts. A3 r1 (bold B1, B3): Temper and Light the Room keep their blocks.
  moment("beside the course", () => {
    let s = enter(fight(5), { variant, deck: kinds("lamp", "glowworm", "pick", "pick", "mattock", "brace") });
    s = press(layRow(s, "Lampstone", "Glowworm Jar"), KEY.work);
    const set = courseOf(s)?.beside ?? [];
    const names = ["Lampstone", "Glowworm Jar"];
    if (!names.every((n) => set.some((b) => b.name === n))) throw new Missed(`beside the course after the first Work: ${set.map((b) => b.name).join(", ") || "nothing"}`);
    s = press(s, KEY.work);
    push(FRAME.beside, fill(s));
  });

  // Two Folds standing with two drystone walls (ask T5-fold-chip): The Shell-Beast, on a deck of six, the walls and the
  // Folds set on the first Work; the second turn, both Folds standing, both of which the Work counts (A3 r1 cap 5), and a
  // Pick on the face.
  moment("two Folds", () => {
    let s = enter(fight(9), { variant, deck: kinds("fold", "fold", "wall", "wall", "pick", "pick") });
    s = press(layRow(s, "Drystone Wall", "Drystone Wall", "Raise the Fold", "Raise the Fold"), KEY.work);
    const stands = (courseOf(s)?.blocks ?? []).flatMap((b) => (b.stands === null || b.stands.flat || !b.stands.wall ? [] : [b.stands]));
    if (stands.filter((x) => x.spike).length !== 2) throw new Missed("two Folds do not stand after the first Work");
    if (stands.filter((x) => !x.spike).length < 2) throw new Missed("two drystone walls do not stand after the first Work");
    push(FRAME.twoFolds, fill(s));
  });

  // The King's Stair and the Old Country, each first turn with a row laid; and the Old Country widened to the course's
  // cap by Set a Prop, so the next hand is the hand's cap: the most the fight's page holds (T3-course-screen-r2), bare
  // and laid full.
  moment("the King's Stair", () => push("salt-row", fill(enter(fight(8), { variant }))));
  // The Stair composed on its built crawlers, as the style composed it (packet-voxel.md section 5): its eels are stand-ins
  // in the caves' own teal until they are built, and on them the composed screen read 3.55 hues against the accepted
  // screens' 3.83 and the eels lost their outline on their ground (T7 r9 integrator, 2026-12-11, art.screens).
  moment("the King's Stair's crawlers", () => push("salt-crawlers", fill(enter(fight(10), { variant })), [composeTag("stair")]));
  moment("the Old Country", () => push("hall-row", fill(enter(fight(15), { variant })), [composeTag("old-country")]));
  // G1 (2026-12-11): the cast of Acts 2 and 3, built; each composed on its own fight's first turn with a row laid.
  for (const [n, id, name] of [
    [11, "salt-watch", "stair-watch"],
    [12, "salt-shore", "stair-shore"],
    [13, "salt-serpent", "stair-serpent"],
    [14, "salt-mason", "stair-mason"],
    [17, "hall-eaters", "old-country-eaters"],
    [18, "hall-menders", "old-country-menders"],
    [19, "hall-elders", "old-country-elders"],
  ] as const)
    moment(`the composed fight ${name}`, () => push(id, fill(enter(fight(n), { variant })), [composeTag(name)]));
  moment("the widest course", () => {
    let s = enter(fight(16), { variant, deck: kinds("prop", "prop", "prop", "prop", "pick", "pick", "pick", "mattock", "chisel", "chisel", "swing", "grain", "cairn", "drive", "wall", "lamp") });
    const g = played(s.inner);
    // A3 r1 caps 1 and 2 (bold B8): with no top to the course (`cap` 0) or the hand, the widest the page is drawn for at
    // full size is `COURSE_SPAN` blocks with the hand a turn draws at it.
    const ct = courseTuning(g);
    const cap = ct.cap > 0 ? ct.cap : COURSE_SPAN;
    const drawn = ct.draw === "over" ? cap + ct.drawOver : ct.drawFixed;
    const full = (x: S) => courseOf(x)?.len === cap && handOf(x).length >= Math.min(g.content.economy.handCap, drawn);
    for (let i = 0; i < 4 && inFight(s) && !full(s); i++) {
      for (let n = cap - (courseOf(s)?.len ?? cap); n > 0; n--) {
        const prop = handOf(s).find((h) => h.name === "Set a Prop" && !s.row.some((l) => l.uid === h.uid));
        const at = courseOf(s)?.blocks.find((b) => b.free && !s.row.some((l) => l.at === b.at))?.at;
        if (prop === undefined || at === undefined) break;
        s = press(s, KEY.lay(prop.uid, at));
      }
      s = press(s, KEY.work);
    }
    if (!full(s)) throw new Missed(`the course never reached ${cap} blocks with a full hand`);
    push("hall-8", s);
    // The same turn with the course laid full: the most the row holds. It is the composed screen, as every other fight's
    // is the turn laid: composed bare, the widest course passed the band only because no card lay on it (T7 r7 fixer,
    // 2026-12-10, looker-screen 1).
    push("hall-8-row", fill(s), [composeTag("old-country-8")]);
  });

  // The endings. Lost: the opening, worked with nothing laid until Wren falls. Won: the King, the last fight, brought to
  // his last point of health, so that one Work ends the run.
  moment("the ending, lost", () => {
    let s = firstFight();
    for (let i = 0; i < 30 && inFight(s); i++) s = press(s, KEY.work);
    if (s.inner.screen.screen !== "over") throw new Missed("Wren never fell");
    push("ending-lost", s);
  });
  moment("the ending, won", () => {
    const s = enter(fight(20), { variant });
    if (s.inner.screen.screen !== "encounter") throw new Missed("the King's fight did not open");
    for (const e of s.inner.screen.enc.enemies) e.hp = 1;
    const hit = handOf(s).find((h) => h.type === "attack");
    if (hit === undefined) throw new Missed("no hit in the hand");
    const done = press(press(s, KEY.lay(hit.uid, 0)), KEY.work);
    if (done.inner.screen.screen !== "over") throw new Missed("the last Work did not end the run");
    // The ending's pictures, played over the ending's page (LN162): the first of them; and the page under them, gone on
    // from every picture (`scene:<n>`).
    const pictures = done.inner.screen.screen === "over" ? engine.observe(done).inner.screen : null;
    const n = pictures?.view === "over" ? pictures.ending.length : 0;
    if (n === 0) throw new Missed("the won run's ending has no pictures");
    push(FRAME.ending, done);
    push("ending-won", done, [`${SCENE_TAG}:${n}`]);
  });

  // Every fight of the pack, by act: its first turn. The wiring check holds each to a frame tagged with its id; the
  // staging question reads these.
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act);
  for (const c of cases) moment(`fight ${c.id}`, () => push(`encounter-${c.id}`, enter(c, { variant }), [STAGING_TAG]));
  return { frames: out, missed };
}

export const frames: FrameSource<Shape> = {
  scripted: (variant) => script(variant ?? null).frames,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`), the new-run page (`page:newRun`) and the intro itself; `aim:<uid>`
  // picks a hand card up, as a click on it does.
  place: (tags, send) => {
    const aim = tags.find((t) => t.startsWith("aim:"));
    if (aim !== undefined) send({ kind: "local", msg: { t: "aim", card: Number(aim.slice(4)) } });
    // `rested:<n>` opens the rest's page a rest of n opens; `scene:<n>` goes on from n pictures the run plays.
    const rested = tags.find((t) => t.startsWith(`${RESTED_TAG}:`));
    if (rested !== undefined) send({ kind: "local", msg: { t: "rested", heal: Number(rested.slice(RESTED_TAG.length + 1)) } });
    const scene = tags.find((t) => t.startsWith(`${SCENE_TAG}:`));
    for (let k = Number(scene?.slice(SCENE_TAG.length + 1) ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "scene" } });
    // `press:<key>` takes a legal action on the page, as a press on its control does.
    const pressed = tags.find((t) => t.startsWith(`${PRESS_TAG}:`));
    if (pressed !== undefined) send({ kind: "act", key: pressed.slice(PRESS_TAG.length + 1) as ActionKey });
  },
};
