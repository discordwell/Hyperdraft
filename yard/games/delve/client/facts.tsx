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

import type { CardId, CaseDef, CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardsForSale, createLog, dealsOf, gameForRun, newRun, seed, startEncounter, stateUnder } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FrameRecord, FrameSource, Log } from "../../../packages/shell/src/game.ts";
import { DEALS_TAG, FRESH_DEAL_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import { forgePrice, oreOf } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { oreWonOf } from "../mechanics/course/ops/dig.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import type { OreByMetal, Wait } from "../mechanics/types.ts";
import { NOISE } from "../mechanics/types.ts";
import { engine } from "./engine.tsx";
import { runCounts } from "./stats.tsx";
import { COURSE_SPAN, dealtHealth, figuresOf, waveFigure, wavesCameIn, wavesComing } from "./table.tsx";
import { GO_ON } from "../mechanics/course/events.ts";
import { atBunk, nightsAt } from "./bunk.tsx";
import type { CourseView, DelveEvent, DelveObs, DelveState, Shape } from "./shape.tsx";
import { COUNTS, DRAWER, PANEL_COUNTS, FRAME, HERO, KEY, VALUE, composeTag, foeFigure, scaleNumber, toldFigure } from "./shape.tsx";

/** A frame's tag that takes a legal action as the frame is placed (`press:<key>`). */
export const PRESS_TAG = "press";
/** A frame's tag that says a night asleep just mended `n` health (`rested:<n>`): the rest's page, as the step to it opens it. */
export const RESTED_TAG = "rested";
/** A frame's tag that opens one of the bunk's lists (`night:sit`, `night:burn`), as a press on its choice does. */
export const NIGHT_TAG = "night";
/** A frame's tag that opens the deck at the trader's to take a card out, as a press on the take-out tile does. */
export const REMOVING_TAG = "removing";
/** G2: a frame's tag that opens a card's peek (`peek:<uid>`, the uid the page draws the card under), as a right-click does. */
export const PEEK_TAG = "peek";
/** G2: a frame's tag that goes on from a won run's summary to its credits, as a press on CONTROL.credits does. */
export const CREDITS_TAG = "credits";

/** The fight `FRAME.piece` shows as it opens, under its room's name and with nothing said (content/told.ts). */
export const PIECE: CaseId = fightId(4);

// ---- the facts ---------------------------------------------------------------------------------------------------------

/** The metals ore is kept in: each place's seam metal, as a tier (course tuning `seamMetal`). */
const METALS: readonly number[] = [...new Set(courseTuning(game).seamMetal)];
/** The places' metals by name, the meadow's, the Stair's and the Old Country's (course tuning `seamMetal`), for the forge's frames. */
const [BLUESILVER, LAKE_IRON, ROOTS_METAL] = courseTuning(game).seamMetal as readonly [number, number, number];
/**
 * The uid the reward page draws its first offered card under (views.tsx `Reward`: an offer has no uid of the deck's, so
 * the page numbers its cards from 1000), which a frame's `peek:<uid>` names to open that card's peek.
 */
const OFFERED_UID = 1000;

/** The course's view on a fight's screen (the course module's `observe`), whether or not the fight waits on the row. */
const courseOn = (o: DelveObs): CourseView | null => (o.turn?.course ?? (o.inner.screen.view === "encounter" ? ((o.inner.screen.mech?.["course"] ?? null) as CourseView | null) : null));

export const facts: FactsTable<Shape> = {
  // The title holds the manifest's title and hook and its three controls; the new-run page the shell's words and its
  // notice about recording. The title's budget is 30 since 2026-12-10 (T6 r4): the story's third round set the title and
  // a hook of 22 words in game.json, so the page holds 28 or 29 words where the old hook made 24 enough, and the graphics
  // loop failed on every title frame. A1 r2 (2026-12-12): the map's rest and trader are pages of their own; the rest's is
  // the run page with its heal said, the trader's says what she does in a line over her cards. A4 r3 (2026-12-19,
  // LN490): the trunk's hook (ce99a7eac) is 24 words and stands as it is, so the title holds 31 words and its budget is 31.
  // The wins in a row (2026-12-22) are 8 words more on the title and at most 14 on an ending, with what beat her.
  // The new-run page says what Hard does in a line of its own (2026-12-23, as asked), 17 words.
  budgets: { title: 39, newRun: 47, run: 24, rest: 26, service: 30, reward: 30, ending: 34 },
  truth: (o) => {
    const run = o.inner.run;
    const t: Record<string, number> = {
      [valueField.hp(HERO)]: run.hp,
      [valueField.maxHp(HERO)]: run.maxHp,
      [VALUE.gold]: run.gold,
      [VALUE.deck]: run.deck.length,
    };
    for (const metal of METALS) t[VALUE.ore(metal)] = o.ore[String(metal)] ?? 0;
    // G2 (2026-12-12): the run bar's act and the row of the act's map the run stands on, from 1 (0 before its first row),
    // read off the map here; and each count of the run's the statistics drawer draws, those the observation holds.
    const map = run.map;
    Object.assign(t, { [VALUE.act]: run.act, [VALUE.row]: map === undefined || map.at === null ? 0 : (map.stops.find((x) => x.id === map.at)?.row ?? -1) + 1 });
    const counts = runCounts(o);
    for (const k of [...COUNTS, ...PANEL_COUNTS]) {
      const n = counts[k];
      if (n !== null) t[VALUE.count(k)] = n;
    }
    if (o.dig != null && o.dig.best !== null) t[VALUE.bestWork] = o.dig.best;
    const e = o.inner.screen;
    // At the bunk, Wren's health after a night asleep, as its choice draws it (bunk.tsx `HealthAfter`).
    if (e.view === "board" && atBunk(o)) t[VALUE.afterHp(HERO)] = run.hp + e.restHeals;
    if (e.view === "encounter") {
      Object.assign(t, { [valueField.block(HERO)]: e.block, [VALUE.draw]: e.unseenCount, [VALUE.discard]: e.discard.length });
      for (const x of e.enemies) Object.assign(t, { [valueField.hp(foeFigure(x.uid))]: x.hp, [valueField.maxHp(foeFigure(x.uid))]: x.maxHp, [valueField.block(foeFigure(x.uid))]: x.block });
    }
    const course = courseOn(o);
    if (course !== null) {
      t[VALUE.seam] = course.seam.ore;
      t[VALUE.dug] = oreWonOf(course);
      for (const b of course.blocks) {
        if (b.stands?.wall === true) t[VALUE.wall(b.at)] = b.stands.health;
        if (b.stands?.spike === true) t[VALUE.spike(b.at)] = b.stands.n;
      }
      // Each thing beside the course, by its own number (Light the Room's grows; asks T4-beside, T5-beside-marks).
      for (const b of course.beside) t[VALUE.besideN(b.uid)] = b.lights ?? b.n;
    }
    const turn = o.turn;
    if (turn === null) return t;
    // The blocks no laid card lies on (LN114): a lay takes its card's width of them.
    t[VALUE.free] = turn.course.len - o.row.reduce((n, l) => n + (turn.widths[l.uid] ?? 1), 0);
    // What each card that reads a count reads in the Work as laid (asks T4-drive-op, T4-road-ops, T5-fold-chip).
    for (const [uid, s] of Object.entries(turn.scales)) t[VALUE.scale(Number(uid))] = scaleNumber(s);
    // A block's fires in the Work as laid: the tier of its last, and how many.
    for (const f of turn.fires) if (f.after !== true) Object.assign(t, { [VALUE.fireTier(f.at)]: f.tier, [VALUE.fireTimes(f.at)]: (t[VALUE.fireTimes(f.at)] ?? 0) + 1 });
    // Wren's tag draws her health as her next turn starts (ADDENDUM-13 item 1).
    Object.assign(t, { [VALUE.afterHp(HERO)]: turn.after.hero.next, [VALUE.afterBlock(HERO)]: turn.after.hero.block, [VALUE.afterHit(HERO)]: turn.after.hero.struck });
    for (const f of turn.after.foes) Object.assign(t, { [VALUE.afterHp(foeFigure(f.uid))]: f.hp, [VALUE.afterBlock(foeFigure(f.uid))]: f.block, ...(f.hit === null || f.hit[0] === undefined ? {} : { [VALUE.afterHit(foeFigure(f.uid))]: f.hit[0].n }) });
    // Each foe of a wave waiting past the light, by the health it comes in with.
    if (e.view === "encounter") wavesComing(o.inner, e).forEach(({ enemy }, k) => Object.assign(t, { [valueField.hp(waveFigure(k))]: dealtHealth(o.inner, enemy) }));
    // Each wave foe the Work as laid brings in and strikes, on its waiting figure (A4 carry, ADDENDUM 10 item 4).
    if (e.view === "encounter") for (const [fig, c] of wavesCameIn(o.inner, e, turn.after)) if (c.struck > 0) Object.assign(t, { [VALUE.afterHp(fig)]: c.hp, [VALUE.afterBlock(fig)]: c.block });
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
    // At the trader, and between fights, each card of the deck, which her removal's claim says leaves it (A1 r2), and
    // a card burned at the bunk's (both takeout.tsx).
    if (e.view === "fence" || e.view === "board") return Object.fromEntries(o.inner.run.deck.map((c) => [`card:${c.uid}`, "deck"]));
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

/** What the page shows of a state, read once: a moment asks a state many things, and no state is ever changed (2026-12-22). */
const looked = new WeakMap<S, DelveObs>();
function look(s: S): DelveObs {
  const o = looked.get(s) ?? engine.observe(s);
  looked.set(s, o);
  return o;
}

/** The hand of a fight waiting on its row, cards laid included; empty off a fight. */
function handOf(s: S) {
  const e = look(s).inner.screen;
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
const courseOf = (s: S): CourseView | null => look(s).turn?.course ?? null;

/**
 * Lays the hand on the course greedily, block by block from the left: on each block, the first card in the hand (hits
 * before the rest) the course takes there and nothing laid goes back for. A row a player might lay, with the forecast's
 * every part on it. Regression (2026-12-22): a laid card gives way to another since beef0e8cc, and this laid the two in
 * each other's place for ever: the frames never came, nor any test, browser check or picture that asks for them.
 */
function fill(s: S): S {
  for (;;) {
    const turn = look(s).turn;
    if (turn === null) return s;
    const laid = new Set(s.row.map((l) => l.uid));
    const hand = handOf(s).filter((h) => !laid.has(h.uid));
    const order = [...hand.filter((h) => h.type === "attack"), ...hand.filter((h) => h.type !== "attack")];
    let next: ActionKey | null = null;
    for (let at = 0; at < turn.course.len && next === null; at++)
      for (const h of order) {
        const spot = turn.spots[h.uid]?.[at];
        if (spot !== undefined && "key" in spot && spot.back === undefined) {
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
  const o = look(s).inner.screen;
  return o.view === "encounter" && o.discard.length > 0;
};

/** The key of the first legal action of the pack's of that kind (`takeCard`, `skipCard`, the forge's `mech`). */
function innerKey(s: S, t: string): ActionKey {
  const l = look(s).legal.find((x) => x.action.t === "inner" && x.action.action.t === t);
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
  const relics = look(s).legal.filter((x) => x.action.t === "inner" && x.action.action.t === "takeRelic");
  // The least noise by its words: a ring at every Work or a fight opened louder worst, any ring or noise next.
  const loudness = (x: (typeof relics)[number]): number => {
    const a = x.action.t === "inner" ? x.action.action : null;
    const says = (a !== null && a.t === "takeRelic" ? game.content.relics[a.relic as keyof typeof game.content.relics]?.says : undefined) ?? "";
    return (/noise each turn|each turn makes|sizes? bigger/i.test(says) ? 2 : 0) + (/\bring|noise/i.test(says) ? 1 : 0);
  };
  const relic = relics.reduce<(typeof relics)[number] | undefined>((best, x) => (best === undefined || loudness(x) < loudness(best) ? x : best), undefined);
  return relic === undefined ? null : press(s, relic.key);
}

/** Past a reward's choices: each keepsake choice taken (`takeKeepsake`), each card choice skipped. */
function skipReward(s: S): S {
  for (let i = 0; i < 6 && s.inner.screen.screen === "reward"; i++) {
    const kept = takeKeepsake(s);
    if (kept !== null) s = kept;
    else if (look(s).legal.some((x) => x.action.t === "inner" && x.action.action.t === "skipCard")) s = press(s, innerKey(s, "skipCard"));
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

/** The turns a walk's fight is fought at its foes' own health; from the next on, the first hit fells each. */
const FOUGHT = 2;

/**
 * A walk's fight fought out with Wren's health raised, as `fill` is no player, and past its first turns every foe at its
 * last point of health: no foe's strength ends a walk, and none makes it long (2026-12-22; client/test/deep-run.ts, the same).
 */
function walkOut(s: S, turns: number): S {
  for (let i = 0; i < turns && inFight(s); i++) s = press(fill(i < FOUGHT ? withHealth(s, TOUGH) : worn(withHealth(s, TOUGH))), KEY.work);
  if (inFight(s)) throw new Missed(`the fight still stands after ${turns} Works`);
  return s;
}

/** A fight with each foe at its last point of health. */
function worn(s: S): S {
  const inner = structuredClone(s.inner);
  if (inner.screen.screen === "encounter") for (const e of inner.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
  return { ...s, inner };
}

/** The game a run plays: the pack, under the run's variant. */
const played = (inner: GameState): Game => gameForRun(game, inner.run);

/** A new run's setup: the example's seed, Regular unless asked, under the variant the page plays. */
type Setup = { readonly variant: string | null; readonly difficulty?: "regular" | "hard"; readonly deck?: readonly CardId[] };

/** A run's health as given: a walk is fought with Wren's health raised, as `fill` is no player, and each frame drawn with her own. */
const withHealth = (x: S, h: { readonly hp: number; readonly maxHp: number }): S => ({ ...x, inner: { ...x.inner, run: { ...x.inner.run, ...h } } });
const TOUGH = { hp: 999, maxHp: 999 } as const;

/** A run's gold as given, set as `withHealth` sets health. */
const withGold = (x: S, gold: number): S => ({ ...x, inner: { ...x.inner, run: { ...x.inner.run, gold } } });

/** How many keepsakes the full run bar holds past those its run took: more in all than the bar draws (bar.tsx `KEEPSAKES_SHOWN`). */
const MORE_KEEPSAKES = 5;

/** A run holding `MORE_KEEPSAKES` more of the pack's keepsakes, the first it does not hold. */
function withMoreKeepsakes(x: S): S {
  const held = x.inner.run.relics;
  const more = Object.values(game.content.relics).map((r) => r.id).filter((r) => !held.includes(r)).slice(0, MORE_KEEPSAKES);
  return { ...x, inner: { ...x.inner, run: { ...x.inner.run, relics: [...held, ...more] } } };
}

/**
 * The gold at the trader that pays for her removal and still reaches the cheaper of her own cards after it, the ones for
 * gold (core `cardsForSale`; her first shelf's are for a card of the pack: 2026-12-22).
 */
function staysAfterRemoval(s: S): number {
  const o = look(s).inner.screen;
  if (o.view !== "fence") throw new Missed(`the trader's stop opened ${o.view}`);
  const unsold = cardsForSale(o).filter((c) => c.shelf === "second" && !c.slot.sold).map((c) => c.slot.price);
  if (unsold.length === 0) throw new Missed("the trader sells no card for gold");
  return o.removalPrice + Math.min(...unsold);
}

/**
 * G2: the pack's ore as given, set as `withHealth` sets health: the course's run state (course/forge.ts `oreOf`), for a
 * moment the forge's ladder needs (the architect: "roots-metal in Act 3 with the ore set as health() sets health").
 */
function withOre(x: S, ore: OreByMetal): S {
  const inner = structuredClone(x.inner);
  inner.run.mech = { ...inner.run.mech, course: { ore: { ...ore } } };
  return { ...x, inner };
}

/** The run with `waits` waiting with its act's boss (mechanics/noise/waits.ts), and nothing on the act's count. */
function withWaits(x: S, waits: Wait): S {
  const inner = structuredClone(x.inner);
  inner.run.mech = { ...inner.run.mech, [NOISE]: { act: inner.run.act, count: 0, waits } };
  return { ...x, inner };
}

/** A wolf that two more have gone to join. */
const WOLF_WAITS: Wait = { kind: "delve_wolf", level: 3 };

/** G2: the forge's raises legal now, each with the deck's card it raises (the course's payload `raise:<uid>`). */
function raisesOn(s: S): readonly { readonly key: ActionKey; readonly uid: number }[] {
  return look(s).legal.flatMap((l) => {
    const uid = l.action.t === "inner" && l.action.action.t === "mech" ? /raise:(\d+)$/.exec(l.key)?.[1] : undefined;
    return uid === undefined ? [] : [{ key: l.key, uid: Number(uid) }];
  });
}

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

/** A run on Hard lost in Act 3: its first fight there, worked with nothing laid until Wren falls. */
export function lostInAct3(variant: string | null = null): S {
  let s = enter(Object.values(game.content.cases).find((c) => c.act === 3)!, { variant, difficulty: "hard" });
  for (let i = 0; i < 30 && inFight(s); i++) s = press(s, KEY.work);
  if (s.inner.screen.screen !== "over") throw new Missed("Wren never fell in Act 3");
  return s;
}

/** One of the pack's fights by its id. */
function named(id: string): CaseDef {
  const c = Object.values(game.content.cases).find((x) => x.id === id);
  if (c === undefined) throw new Missed(`the pack has no ${id}`);
  return c;
}
/** One of them by its number in the simulation (`delve_fight_<n>`, content/fights.ts). */
const fight = (n: number): CaseDef => named(`delve_fight_${n}`);

const kinds = (...k: readonly KindKey[]): CardId[] => k.map(kindId);

/** What a stop of the map does (content/map.ts `MAP.kinds`): a fight (plain or harder), a night at the bunk (`rest`), an event, the trade. */
type StopDoes = "fight" | "harder" | "rest" | "event" | "fence" | "boss";

/** The map's stops open now (`travel`), each with what it does. */
function stopsOn(s: S): readonly { readonly key: ActionKey; readonly does: StopDoes }[] {
  const o = look(s);
  const kinds = game.content.map?.kinds ?? {};
  return o.legal.flatMap((l) => {
    if (l.action.t !== "inner" || l.action.action.t !== "travel") return [];
    const stop = l.action.action.stop;
    const kind = o.inner.run.map?.stops.find((x) => x.id === stop)?.kind ?? "";
    const d = kinds[kind]?.does;
    const does: StopDoes = d === undefined ? "boss" : d.does === "fight" ? (d.tier === "elite" ? "harder" : "fight") : d.does === "either" ? "rest" : d.does === "event" ? "event" : d.does === "fence" ? "fence" : "fight";
    return [{ key: l.key, does }];
  });
}

/** A stop of the map that is no fight, passed through as a player who wants on would: an event walked on, the trader left, the bunk slept in. */
function passStop(s: S): S {
  const ev = look(s).event;
  if (ev !== undefined) return press(s, eventKey(s, ev.chose === null ? ev.choices.find((c) => c.walk)!.payload : GO_ON));
  if (s.inner.screen.screen === "fence") return press(s, innerKey(s, "leaveFence"));
  const night = nightsAt(look(s));
  return night === null ? s : press(s, night.sleep);
}

/** Whether the run stands on the board at a stop that is no fight's: an event waiting on its choice or its Go on, or the bunk on its night. */
function atStop(s: S): boolean {
  const o = look(s);
  return s.inner.screen.screen !== "board" || o.event !== undefined || atBunk(o);
}

/** The legal key of an event's act by its payload (mechanics/course/events.ts), or a miss. */
function eventKey(s: S, payload: string): ActionKey {
  const l = look(s).legal.find((x) => x.action.t === "inner" && x.action.action.t === "mech" && x.action.action.payload === payload);
  if (l === undefined) throw new Missed(`the event offers no ${payload} here`);
  return l.key;
}

/** The forge's raises taken while the ore lasts, cheapest first as the module lists them: a reward with nothing left to raise. */
function raiseAll(s: S): S {
  for (let i = 0; i < 40; i++) {
    const raise = raisesOn(s)[0];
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
      // An event the run stands at is a service's page (views.tsx `route`; A4 r3).
      if (look(s).event !== undefined) return "page:service";
      return atBunk(look(s)) ? "page:rest" : "page:run";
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
  const push = (id: string, save: S, tags: readonly string[] = [], opts: { readonly page?: string } = {}) => {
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

  moment("the opening", () => {
    const s = firstFight();
    push("fight", s);
    // A card picked up by a click, waiting for a block: the Mattock, two blocks wide.
    push("fight-aim", s, [`aim:${cardNamed(s, "Mattock")}`]);
    push("fight-deck", s, ["drawer:deck"]);
    // The draw pile's drawer, opened by a press on the pile (T7 r6 fixer, 2026-12-09, looker-first-timer F10).
    push("fight-draw", s, ["drawer:draw"]);
    // G2 (2026-12-12): a hand card's next tier on its peek, with a card laid on the course first, so the frame shows the
    // peek leaving the laid card where it is (L143).
    const laid = lay(s, "Drystone Wall", 0);
    push(FRAME.fightPeek, laid, [`${PEEK_TAG}:${cardNamed(laid, "Pick")}`]);
    // G2: the first-time hints as a player meets them: the first fight with a card laid, where the one to press Work
    // stands; and the turn after that Work, with nothing dug yet, where the one to dig the face stands. Each frame's save
    // is the page drawn (hints.tsx `hintNow` reads the hints to lay and to press Work from the row and the turn). Pressed
    // on the page from the first turn's save, the dig's page drew the new hand's lays, which its save did not hold, and
    // page.says-true read 16 claims as no legal action (the G2 gate; G2 integrator, 2026-12-12).
    const walled = press(s, KEY.lay(cardNamed(s, "Drystone Wall"), 0));
    push(FRAME.hintFight, walled);
    const worked = press(walled, KEY.work);
    const c = courseOf(worked);
    if (!inFight(worked) || c === null || c.dug !== 0) throw new Missed("the first Work with a wall alone ended the fight or dug");
    if (c.seam.ore <= 0 || !c.reach.some((r) => (r.after ?? []).length === 0)) throw new Missed("after the first Work no card in the hand digs the face alone");
    push(FRAME.hintDig, worked);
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
  // Work digs the seam out with the Mattock and wakes the wolf that sleeps beside it, while a Brace keeps the wall
  // standing: it stands in front, under the light. Later the wall breaks. The fight is won, and the reward offers the
  // forge for the ore dug: the first reward drawn, the one the resize sweep drags.
  moment("the full row", () => {
    let s = layRow(firstFight(), "Drystone Wall", "Lampstone", "Pick", "Pick");
    push("fell-row", s, [composeTag("meadow")]);
    const lit = pressed(s, KEY.work);
    if (!heard(lit.log, "shied")) throw new Missed("no night thing shied from the Lampstone");
    if ((courseOf(lit.s)?.beside.length ?? 0) === 0) throw new Missed("the Lampstone did not go beside the course");
    push("fell-lit", lit.s);
    const woke = pressed(lay(lay(lit.s, "Brace", 1), "Mattock", 2), KEY.work);
    s = woke.s;
    if (!heard(woke.log, "arrived")) throw new Missed("the dig woke nothing");
    if (courseOf(s)?.blocks.some((b) => b.stands?.wall === true) !== true) throw new Missed("the wall fell in the Work that woke the wolf");
    push("fell-woken", s);
    for (let i = 0; i < 6 && inFight(s) && courseOf(s)?.blocks.some((b) => b.stands?.wall === true) === true; i++) s = press(fill(s), KEY.work);
    if (!inFight(s) || courseOf(s)?.blocks.some((b) => b.stands?.wall === true) !== false) throw new Missed("the drystone wall never broke");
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
    // G2 (2026-12-12): a card offered and a raise offered, each read on its peek before it is taken (L118, L119): the
    // first card the reward offers, under the uid the reward page draws it under (views.tsx `Reward`: 1000 on), and the
    // card of the forge's first raise, under its own.
    push(FRAME.rewardPeek, reward, [`${PEEK_TAG}:${OFFERED_UID}`]);
    const first = raisesOn(reward)[0];
    if (first === undefined) throw new Missed("the reward's forge offers no raise");
    push(FRAME.forgePeek, reward, [`${PEEK_TAG}:${first.uid}`]);
    // A card taken and the ore kept: the run page, the act's map with the forge open on it.
    const on = press(reward, innerKey(reward, "takeCard"));
    board = on;
    if (on.inner.screen.screen !== "board") throw new Missed(`the reward led to ${on.inner.screen.screen}, not the run page`);
    push("run", on, []);
    // G2: the run page's drawers: the deck read at a glance between fights, a card of it on its peek, the run's counts
    // (`DRAWER.stats`) and the shell's settings, the pause.
    push(FRAME.deckRun, on, [`drawer:${DRAWER.deck}`]);
    const deck = raisesOn(on)[0];
    if (deck === undefined) throw new Missed("the run page's forge offers no raise");
    push(FRAME.deckPeek, on, [`drawer:${DRAWER.deck}`, `${PEEK_TAG}:${deck.uid}`]);
    push(FRAME.stats, on, [`drawer:${DRAWER.stats}`]);
    push(FRAME.pause, on, ["drawer:settings"]);
    // G2: every raise the deck could take, some short of ore (screens.json, Crafting table): on the run page, a card the
    // forge raised a tier, which now wants lake-iron, and the ore set to one bluesilver raise, so the plain raises are
    // in reach and the raised card's is not.
    const forged = press(on, deck.key);
    const short = withOre(forged, { [String(BLUESILVER)]: forgePrice(courseTuning(game), BLUESILVER) });
    const offered = raisesOn(short);
    if (offered.length === 0 || offered.some((x) => x.uid === deck.uid)) throw new Missed("the forge on one bluesilver raise offers none, or the raised card's");
    push(FRAME.forgeAll, short);
  });

  moment("the first choice", () => {
    const s = run();
    if (s.inner.screen.screen !== "reward" || s.inner.screen.opening !== true) throw new Missed(`a new run opens on ${s.inner.screen.screen}, not its first choice`);
    push(FRAME.opening, s);
  });

  // The act's map with the harder way on offer beside plain ones (screen.harder-way: "record a frame of the run page
  // with the harder way on offer"), composed as the place it is (B5.27-run-page); and the map's stops that are no fight,
  // each the page it opens: an event's choices, the trader, the run page after a rest. From the first run page the run
  // goes on by plain fights, each by `walkOut` and its card left; each
  // frame is drawn with the health she had.
  moment("the harder way, and the stops that are no fight", () => {
    if (board === null) throw new Missed("the run page never opened");
    const own = { hp: board.inner.run.hp, maxHp: board.inner.run.maxHp };
    const want: readonly string[] = [FRAME.runElite, FRAME.bench, FRAME.trader, FRAME.rest];
    const got = new Set<string>();
    let s: S = withHealth(board, TOUGH);
    for (let i = 0; i < 60 && got.size < want.length && s.inner.screen.screen !== "over"; i++) {
      if (inFight(s)) {
        s = walkOut(s, 30);
        continue;
      }
      if (s.inner.screen.screen === "reward") {
        s = skipReward(s);
        continue;
      }
      if (atStop(s)) {
        s = passStop(s);
        continue;
      }
      const stops = stopsOn(s);
      if (!got.has(FRAME.runElite) && stops.some((x) => x.does === "harder") && stops.some((x) => x.does !== "harder")) {
        got.add(FRAME.runElite);
        push(FRAME.runElite, withHealth(s, own), [composeTag("run")]);
      }
      // Each stop that is no fight, once: the page it opens.
      for (const x of stops) {
        const id = x.does === "event" ? FRAME.bench : x.does === "fence" ? FRAME.trader : x.does === "rest" ? FRAME.rest : null;
        if (id === null || got.has(id)) continue;
        // The bunk is come to with health to mend, so its sleep has a heal to say.
        const from = id === FRAME.rest ? withHealth(s, { hp: Math.max(1, own.maxHp - 30), maxHp: own.maxHp }) : withHealth(s, own);
        const at = press(from, x.key);
        push(id, at);
        // The bunk's two lists open over its page, and the page after a night asleep (a save keeps none of the three).
        if (id === FRAME.rest) {
          push(FRAME.restSit, at, [`${NIGHT_TAG}:sit`]);
          push(FRAME.restBurn, at, [`${NIGHT_TAG}:burn`]);
          moment("the page after a night asleep", () => {
            const slept = press(at, nightsAt(look(at))!.sleep);
            if (slept.inner.screen.screen !== "board") throw new Missed("the night led straight on into a fight");
            push(FRAME.restSlept, slept, [`${RESTED_TAG}:${slept.inner.run.hp - at.inner.run.hp}`], { page: "page:rest" });
          });
        }
        // G2 r1 p1 (looker-first-timer F2): the trader once a card is taken out, pressed on the page as the frame is
        // placed, so the page shows the card taken out (Local.removed), which a save does not carry. The frame holds the
        // gold for her removal and her cheapest card, so her page after it still offers a card (her page stays after
        // any removal: ADDENDUM-15 item 3, content `FenceDef.stays`).
        if (id === FRAME.trader) moment("the trader after her removal", () => push(FRAME.traderRemoved, withGold(at, staysAfterRemoval(at)), [`${PRESS_TAG}:${innerKey(at, "removeCard")}`]));
        // 2026-12-22: the first trade the pack can make, taken on the page, hers in the pack and marked as new.
        if (id === FRAME.trader) moment("the trader after a trade", () => push(FRAME.traderTraded, at, [`${PRESS_TAG}:${innerKey(at, "tradeCard")}`]));
        if (id === FRAME.trader) moment("the deck opened at the trader's", () => push(FRAME.traderRemoving, at, [REMOVING_TAG]));
        // A4 r3 (2026-12-19; LN469, LN480): an event once its choice is taken (screens.json Treasure: what was found, or
        // what it cost), the first it lists that is not Walk on, then Go on. The bench's prize stop is
        // gone with it.
        if (id === FRAME.bench)
          moment("an event once its choice is taken", () => {
            const ev = look(at).event;
            const c = ev?.choices.find((x) => !x.walk && x.short === null);
            if (c === undefined) throw new Missed("the event offers no choice to take");
            push(FRAME.cache, press(at, eventKey(at, c.payload)));
          });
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

  // A row of the map with one way on, on Hard (LN42): the act's middle fight and its bunk's
  // row before the boss stand alone, so the run goes straight on from the reward before the fight (core run/days.ts
  // `startDay`; LN117 (2)), and the reward names the fight and what it pays. The forge's raises are taken on
  // each reward first, since a raise left to take keeps the run page open (the forge is something to do). The way is
  // fought by `walkOut`; each page is drawn with her own health.
  //
  // T7 r11 fixer (2026-12-11, looker-screen 2, 3): the rewards the run meets to the act's end are frames too: the reward
  // after a plain fight chosen on the map, which says what it paid; and the reward of the act's last fight, at the act's end. A1 r2
  // (2026-12-12): the harder way is taken on each row that offers it until one has shown its keepsakes, then plain ways, and a reward
  // is a frame for each of these it shows; the run goes on into the next act when the first has not shown them all.
  // ADDENDUM 10 item 7 (2026-12-19): the boss waits on the map, its one stop (content/map.ts `waits`), so the run page
  // before it is a frame in place of the reward whose choice went straight into it.
  moment("a row with one way on, on Hard, and the act's rewards after it", () => {
    const start = firstFight("hard");
    const own = { hp: start.inner.run.hp, maxHp: start.inner.run.maxHp };
    const shown = (x: S): S => withHealth(x, { hp: Math.min(own.maxHp, Math.max(1, own.hp - 20)), maxHp: own.maxHp });
    const wanted: string[] = [FRAME.rewardOneWay, FRAME.rewardKeepsake, FRAME.rewardPaid, FRAME.bossWay, FRAME.bossKeepsakes, FRAME.rewardActEnd];
    const got = new Set<string>();
    let s = withHealth(start, TOUGH);
    for (let i = 0; i < 200 && wanted.some((w) => !got.has(w)) && s.inner.screen.screen !== "over"; i++) {
      if (inFight(s)) {
        s = walkOut(s, 30);
        continue;
      }
      if (s.inner.screen.screen === "reward") {
        // A keepsake choice comes first (A3 r1): a harder fight's and the boss's, each a frame as
        // the run opens it. The frames after it are of the reward's card choice, where it names what comes next.
        const offer = s.inner.screen.queue[0]?.choice;
        const offers = offer === "eliteRelic" ? FRAME.rewardKeepsake : offer === "bossRelic" ? FRAME.bossKeepsakes : null;
        if (offers !== null && !got.has(offers)) {
          push(offers, shown(s));
          got.add(offers);
        }
        const kept = takeKeepsake(s);
        if (kept !== null) {
          s = kept;
          continue;
        }
        s = raiseAll(s);
        const o = look(s);
        const next = o.next ?? null;
        // A reward is a frame for each thing it shows: what the fight paid, and the fight its choice opens.
        const ids = [...(o.paid != null ? [FRAME.rewardPaid] : []), ...(next === null ? [] : [next.act !== null ? FRAME.rewardActEnd : FRAME.rewardOneWay])];
        for (const id of ids) {
          if (got.has(id)) continue;
          push(id, id === FRAME.rewardOneWay ? withHealth(s, own) : shown(s));
          got.add(id);
          if (id === FRAME.rewardPaid) push(FRAME.rewardWaits, withWaits(shown(s), WOLF_WAITS));
          // The act's seam: the step from the act's last reward goes on into the next act, with nothing played over it.
          if (id === FRAME.rewardActEnd) push(FRAME.seam, shown(skipReward(shown(s))));
        }
        s = withHealth(skipReward(s), TOUGH);
        continue;
      }
      if (atStop(s)) {
        s = passStop(s);
        continue;
      }
      const stops = stopsOn(s);
      if (stops.length === 1 && stops[0]!.does === "boss" && !got.has(FRAME.bossWay)) {
        push(FRAME.bossWay, shown(s));
        got.add(FRAME.bossWay);
        const waited = withWaits(shown(s), WOLF_WAITS);
        push(FRAME.bossWaits, waited);
        push(FRAME.fightWaits, press(waited, stops[0]!.key));
      }
      const pick = !got.has(FRAME.rewardKeepsake) ? (stops.find((x) => x.does === "harder") ?? stops.find((x) => x.does === "fight")) : stops.find((x) => x.does === "fight");
      const on = pick ?? stops.find((x) => x.does !== "rest") ?? stops[0];
      if (on === undefined) throw new Missed("the run page offers no stop");
      s = press(s, on.key);
    }
    const lost = wanted.filter((w) => !got.has(w));
    if (lost.length > 0) throw new Missed(`the run on Hard never came to ${lost.join(", ")}`);
  });

  // G2 (2026-12-12): a whole run on Regular, walked to its won end through all three acts (each fight by
  // `walkOut`, each reward's raises taken and its card left, the plain way taken where there is one), for what only a
  // run that far shows: Act 3's run bar with the kit's pieces the keepers gave (its run page that holds the most of them), the run
  // bar holding everything it can (that page with every metal of ore and gold where it held none, as `withHealth` sets
  // health, and `MORE_KEEPSAKES` of the pack's on those it took), the forge raising a forged card to roots-metal in Act 3 (screens.json
  // Smithing: its first run page with the deck forged to lake-iron by the forge's own raises and a raise's roots-metal
  // set), and the run's summary past the ending's pictures, then the credits.
  moment("a whole run, walked to its won end", () => {
    const start = firstFight();
    const own = { hp: start.inner.run.hp, maxHp: start.inner.run.maxHp };
    const shown = (x: S): S => withHealth(x, own);
    const pieces = (x: S): number => Object.values(KIT).filter((f) => x.inner.run.flags.includes(f)).length;
    const last = Math.max(...game.content.acts.map((a) => a.act));
    let kit: S | null = null;
    let roots = false;
    let s = withHealth(start, TOUGH);
    for (let i = 0; i < 400 && s.inner.screen.screen !== "over"; i++) {
      if (s.inner.screen.screen === "encounter") {
        s = walkOut(s, 40);
        continue;
      }
      if (s.inner.screen.screen === "reward") {
        // A keepsake choice first (A3 r1: a harder fight's and a boss's, with no skip), then the raises and the card left.
        s = takeKeepsake(s) ?? withHealth(skipReward(raiseAll(s)), TOUGH);
        continue;
      }
      if (atStop(s)) {
        s = passStop(s);
        continue;
      }
      if (s.inner.run.act === last) {
        if (pieces(s) > 0 && (kit === null || pieces(s) >= pieces(kit))) kit = s;
        if (!roots) {
          roots = true;
          // Forged to lake-iron and no further: with Keld's Old Apron held (A3 r1's keepsake, which the walk may take), ore
          // raises a card past its own metal, and every raise the lake-iron paid for left no card below roots-metal.
          const tierIn = (x: S, uid: number) => Object.values(x.inner.run.deck).find((c) => (c.uid as unknown as number) === uid)?.tier;
          let forged = withOre(shown(s), { [String(LAKE_IRON)]: 999 });
          for (let n = 0; n < 40; n++) {
            const raise = raisesOn(forged).find((x) => (tierIn(forged, x.uid) ?? LAKE_IRON) < LAKE_IRON);
            if (raise === undefined) break;
            forged = press(forged, raise.key);
          }
          const top = withOre(forged, { [String(ROOTS_METAL)]: forgePrice(courseTuning(game), ROOTS_METAL) });
          const tierOf = (uid: number) => tierIn(top, uid);
          if (!raisesOn(top).some((x) => tierOf(x.uid) === ROOTS_METAL - 1)) throw new Missed("Act 3's forge offers no raise to roots-metal");
          push(FRAME.forgeRoots, top);
        }
      }
      const stops = stopsOn(s);
      const on = stops.find((x) => x.does === "fight") ?? stops.find((x) => x.does !== "rest") ?? stops[0];
      if (on === undefined) throw new Missed("the run page offers no stop");
      s = press(s, on.key);
    }
    if (kit === null) throw new Missed("no run page of the last act held a piece of the kit");
    push(FRAME.barKit, shown(kit));
    const ore = oreOf(kit.inner.run.mech?.["course"] ?? null);
    const rich = withOre(shown(kit), Object.fromEntries(METALS.map((m) => [String(m), Math.max(1, ore[String(m)] ?? 0)])));
    push(FRAME.barFull, withMoreKeepsakes(withGold(rich, Math.max(1, rich.inner.run.gold))));
    const end = look(s).inner.screen;
    if (end.view !== "over" || end.result !== "won") throw new Missed(`the walked run ended ${end.view === "over" ? end.result : `on ${end.view}`}`);
    push(FRAME.summary, shown(s));
    push(FRAME.credits, shown(s), [CREDITS_TAG]);
  });

  // G2 (2026-12-12): a pool piece's fight on its first turn, as it opens; since 2026-12-23 with nothing said over it.
  moment("a pool piece's opening", () => {
    const c = game.content.cases[PIECE];
    if (c === undefined) throw new Missed(`the piece's fight ${PIECE} is not the pack's`);
    push(FRAME.piece, enter(c, { variant }));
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
    // An Old Tunnel (fight 2): two Braces take what the Risen Stone would break the wall with.
    let s = enter(fight(2), { variant, deck: kinds("brace", "brace", "wall", "cairn", "pick", "mattock") });
    const face = courseOf(s)?.blocks.find((b) => b.face)?.at;
    if (face === undefined) throw new Missed("the course has no face");
    s = press(lay(layRow(s, "Brace", "Brace"), "Drystone Wall", face), KEY.work);
    const c = courseOf(s);
    if (c?.blocks.find((b) => b.at === face)?.stands?.wall !== true) throw new Missed("no wall stands on the face");
    if ((c?.seam.ore ?? 0) <= 0) throw new Missed("the seam under the wall is dry");
    const after = look(s).turn?.after.walls.find((w) => w.at === face);
    if (after === undefined) throw new Missed("the next Work leaves the wall nothing to forecast");
    push("fell-face-wall", s);
  });

  // Rime: the Thaw freezes the blocks that struck it for Wren's next turn.
  moment("rime", () => {
    let s = enter(fight(6), { variant });
    for (let i = 0; i < 8 && inFight(s) && courseOf(s)?.blocks.some((b) => b.rime) !== true; i++) s = press(fill(s), KEY.work);
    if (courseOf(s)?.blocks.some((b) => b.rime) !== true) throw new Missed("no block froze");
    push("fell-rime", s);
  });

  // A foe's moves in order (ask T3-moves-order; LN53, LN67): The Burrow's (fight 3) second turn, the front Digger read with
  // its next move marked and the one behind it unread, its moves listed with none marked.
  moment("moves in order", () => {
    const s = press(fill(enter(fight(3), { variant })), KEY.work);
    const e = look(s).inner.screen;
    if (e.view !== "encounter") throw new Missed("The Burrow ended in its first Work");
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

  // Two Folds standing with two drystone walls (ask T5-fold-chip): the Lamp-eater, who reaches past every wall
  // (2026-12-22: the Shell-Beast's first blow brought a wall down), on a deck of six, the walls and the Folds set on
  // the first Work; the second turn, both Folds standing, both of which the Work counts (A3 r1 cap 5), and a
  // Pick on the face.
  moment("two Folds", () => {
    let s = enter(fight(17), { variant, deck: kinds("fold", "fold", "wall", "wall", "pick", "pick") });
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

  // The lost ending: the opening, worked with nothing laid until Wren falls. A won run's ending is the walked run's
  // (FRAME.summary, FRAME.credits): a run put straight into the King's fight would show a summary no won run shows
  // (G2 r1 p1, looker-screen 8), and with no pictures played over it there is no other page to draw.
  moment("the ending, lost", () => {
    let s = firstFight();
    for (let i = 0; i < 30 && inFight(s); i++) s = press(s, KEY.work);
    if (s.inner.screen.screen !== "over") throw new Missed("Wren never fell");
    push("ending-lost", s);
  });

  // The King's wagers (deals.tsx; 2026-12-22), as a player who has won on Hard meets them: the slabs on the new-run page,
  // a run that plays one, its lost ending, and the summary of a run won on Hard under another; and the lost ending of a run
  // that came as far as Act 3, with the first wager it laid out.
  moment("the wagers", () => {
    const [first, second, third] = dealsOf(game);
    if (first === undefined) return;
    out.push({ id: "new-run-deals", tags: ["page:newRun", DEALS_TAG], save: null });
    const opened = engine.newRun({ seed: runSeed, difficulty: "hard", variant: first.tuning }, engine.profiles.fresh);
    const s = press(opened, innerKey(opened, "skipCard"));
    push("fight-deal", s);
    push("fight-deal-deck", s, ["drawer:deck"]);
    push("fight-deal-stats", s, [`drawer:${DRAWER.stats}`]);
    // The longest course a wager gives, Act 3's; and two cards on loan, one laid before a Pick, which gains a tier for good.
    push("fight-deal-long", enter(Object.values(game.content.cases).find((c) => c.act === 3)!, { variant: first.tuning, difficulty: "hard" }));
    if (second !== undefined) push("fight-deal-lent", layRow(enter(fight(1), { variant: second.tuning, difficulty: "hard", deck: kinds("doubleshift", "guide", "pick", "pick", "brace") }), "Guide Stone", "Pick"));
    // The first wolf felled, on the block it fell to, with Topple laid after it.
    if (third !== undefined) {
      const wolves = enter(fight(1), { variant: third.tuning, difficulty: "hard", deck: kinds("mattock", "pick", "brace", "wall", "topple") });
      const felled = press(lay(lay(wolves, "Mattock", 0), "Pick", 2), KEY.work);
      push("fight-deal-felled", lay(felled, "Topple", (courseOf(felled)?.blocks.findIndex((b) => b.stands !== null) ?? 0) + 1));
      push("fight-deal-felled-deck", felled, ["drawer:deck"]);
    }
    push("ending-lost-wager", lostInAct3(variant), [FRESH_DEAL_TAG]);
    // The deal with the longest name, which the lost page's one button says.
    const longest = dealsOf(game).reduce((a, b) => (b.name.length > a.name.length ? b : a));
    for (const [from, id, deal, tags] of [["ending-lost", "ending-lost-deal", longest, []], [FRAME.summary, "ending-won-deals", second ?? first, [DEALS_TAG]]] as const) {
      const f = out.find((x) => x.id === from)?.save as S | undefined;
      if (f === undefined) throw new Missed(`no frame ${from} to draw under a deal`);
      push(id, { ...f, inner: stateUnder(game, f.inner, deal.tuning, "hard") }, tags);
    }
  });

  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act);
  // On Hard: the one more foe waits past the light, with his name and his turn over him, alone in a hard room and beside an
  // ordinary room's own second wave.
  moment("a hard room's one more foe", () => push("fight-second", enter(cases.find((c) => c.hardWaves !== undefined && c.tier === "elite")!, { variant, difficulty: "hard" })));
  moment("an ordinary room's one more foe", () => push("fight-one-more", enter(cases.find((c) => c.hardWaves !== undefined && c.waves.length > 0)!, { variant, difficulty: "hard" })));

  // Every fight of the pack, by act: its first turn. The wiring check holds each to a frame tagged with its id; the
  // staging question reads these.
  for (const c of cases) moment(`fight ${c.id}`, () => push(`encounter-${c.id}`, enter(c, { variant }), [STAGING_TAG]));
  return { frames: out, missed };
}

export const frames: FrameSource<Shape> = {
  scripted: (variant) => script(variant ?? null).frames,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`: the game's, `stats` among them, and its own `settings`, the pause) and the
  // new-run page (`page:newRun`); `aim:<uid>` picks a hand card up, as a click on it does.
  place: (tags, send) => {
    const aim = tags.find((t) => t.startsWith("aim:"));
    if (aim !== undefined) send({ kind: "local", msg: { t: "aim", card: Number(aim.slice(4)) } });
    const rested = tags.find((t) => t.startsWith(`${RESTED_TAG}:`));
    if (rested !== undefined) send({ kind: "local", msg: { t: "rested", heal: Number(rested.slice(RESTED_TAG.length + 1)) } });
    const night = tags.find((t) => t.startsWith(`${NIGHT_TAG}:`))?.slice(NIGHT_TAG.length + 1);
    if (night === "sit" || night === "burn") send({ kind: "local", msg: { t: "night", open: night } });
    // Each `press:<key>` takes a legal action on the page, in the tags' order, as a press on its control does.
    for (const t of tags) if (t.startsWith(`${PRESS_TAG}:`)) send({ kind: "act", key: t.slice(PRESS_TAG.length + 1) as ActionKey });
    // G2: `credits` goes on from a won run's summary to its credits; `peek:<uid>` opens that card's peek, after every
    // press, since a step closes it.
    if (tags.includes(CREDITS_TAG)) send({ kind: "local", msg: { t: "credits" } });
    // After every press, since a step shuts it.
    if (tags.includes(REMOVING_TAG)) send({ kind: "local", msg: { t: "removing", open: true } });
    const peek = tags.find((t) => t.startsWith(`${PEEK_TAG}:`));
    if (peek !== undefined) send({ kind: "local", msg: { t: "peek", card: Number(peek.slice(PEEK_TAG.length + 1)) } });
  },
};
