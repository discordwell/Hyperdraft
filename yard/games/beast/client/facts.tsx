// Beast's facts and frames on the cage (packages/shell/src/game.ts `FactsTable`, `FrameSource`; the contract is
// shape.tsx, and this file is the T7 architect's unit "frames", round 10). Ported from round 1's (the tag beast-v0.5,
// d6710594b, yard/games/beast/client/facts.tsx): what is free of the pen is kept, and the pen's moments are played
// again on the cage (docs/yard/beast/mechanic/synthesis.md sections 2, 5, 9 and 11).
//
// The facts say what a page shows that the DOM does not: the words at rest each kind of page may hold (the fight's is
// the owner's, never the game's), every number the screen draws by the field its `data-value-of` names (shape.tsx
// `VALUE` and the shell's plate fields), where each card and thing a claim names stands, the card zones in reach, each
// figure's statuses and intent as the state holds them, who the fight's picture shows doing what, and the scenes the
// run plays now. Each is read from the observation (`BeastObs`), never from the views, so the screen checks hold the
// page to the state.
//
// The frames are states the graphics loop draws before anyone plays. Each is played through the client's engine by the
// pack's own keys from a new run (`engine.newRun`), or from a new run put into one of the pack's fights by core's
// `startEncounter`, as the client template does for every encounter. The run of Act 1 on the Site's plan is played by
// `turnBy`, a player that reads the turn's ends as the screen shows them; the worked example (synthesis 11) is played
// card by card as the text plays it. A moment the script cannot reach is left out and named in `script(...).missed`,
// and the client's test fails on any.
//
// G2 (the frames unit, 2026-12-17; run/results/G2/r1/p0/architect.md): the script opens every screen of the screen list
// (bible/screens.json). The pack's later acts (A4, 2026-12-19) are walked from their starts (acts.ts
// `atAct`): Act 1's boss room of the run on the plan offers its trophies and ends the act; Act 2 is walked to the
// Director and its end, Act 3 to the front gate and Day One; the cover's past videos and book show a device that played
// the frames' own finished runs. Every page reads content through the run's own game (acts.ts `gameOf`, `gameAt`).

import { CRISP } from "../mechanics/cage/tuning.ts";
import type { CardId, CaseDef, EnemyView, Game, GameState, Observation, PartView } from "../../../packages/core/src/index.ts";
import { LAST_STOP, createLog, dealsOf, encSim, endTurnPlan, finishEndedEncounters, legalActions, newRun, observe, observeMech, seed, startEncounter, stateUnder, step, travel } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FigureFacts, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { DEALS_TAG, FRESH_DEAL_TAG, INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import type { FightKey } from "../content/keys.ts";
import { BAG, COUNTED, FIGHT_KEYS, fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { Housed } from "../mechanics/types.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { behindCount } from "./behind.ts";
import { playsLeft } from "./fight.tsx";
import { freeNow, harderBy, hypeDrawn, letsOut, statusesShown } from "./cage.tsx";
import { CREDITS } from "./credits.ts";
import { counted, engine } from "./engine.tsx";
import { BOSSES_LATER, atAct, gameAt, gameOf, ruthHeld } from "./acts.ts";
import type { Finished } from "./history.tsx";
import { NO_HISTORY, historyOf, keepPlan } from "./history.tsx";
import { INTRO } from "./intro.tsx";
import { openRaised } from "./raised.tsx";
import { seamAt, seamPictures } from "./seam.ts";
import type { BeastObs, BeastState, CageView, Composed, DareView, GlyphName, History, KeptPlan, Msg, SceneShown, Shape } from "./shape.tsx";
import { BEHIND } from "../mechanics/cage/foes/scp_1471.ts";
import { stepsOf } from "./from-far.ts";
import { listAsked } from "./card-now.ts";
import { heldNow } from "./table.tsx";
import { barsDrawn, COMPOSED, DECK_RAISED_TAG, DRAWER, FRAME, HERO, HISTORY_TAG, RAISED_TAG, SCENES_SHOWN, SEAM_TAG, VALUE, VIDEO_TAG, WHERE, composeTag, namesAll, sceneTag, thingFigure } from "./shape.tsx";
import { endingPagesOf, paidAll } from "./views.tsx";

// ---- the facts ---------------------------------------------------------------------------------------------------------

/** A fight's encounter view, or null off a fight. */
type Fight = Extract<Observation["screen"], { view: "encounter" }>;
const fightOf = (o: Observation): Fight | null => (o.screen.view === "encounter" ? o.screen : null);

/** The cage as the fight's page shows it: the turn's while the fight waits on the player, else the observation's own. */
const cageOf = (o: BeastObs): CageView | null => o.turn?.cage ?? ((fightOf(o)?.mech?.[CAGE] as CageView | undefined) ?? null);

/** The dares as the fight's page shows them, read as the cage is. */
const dareOf = (o: BeastObs): DareView | null => o.turn?.dare ?? ((fightOf(o)?.mech?.[DARE] as DareView | undefined) ?? null);

/** A status by the glyph its chip is drawn with (`data-status`): the Counting Man's count, under the classic Grit key, is his count's. */
const statusGlyph = (key: string): GlyphName => (key === COUNTED ? "counted" : key === BAG ? "deck" : (key as GlyphName));

/** An intent chip as the state holds it (page.ts `FigureFacts`). */
type Chip = { readonly glyph: string; readonly n: number | null; readonly times: number };

/**
 * One part of a thing's intent as the chip the page draws it with: a blow, a status, a guard's Cut the Bars, Fright it
 * takes off itself, a boss's call (the cage's word, or the chassis's arrivals, by how many come). Any other part (none of beast's things has one)
 * is not drawn, and so not held.
 */
function partChips(p: PartView): Chip[] {
  switch (p.part) {
    case "hit":
      return [{ glyph: "hit", n: p.perHit, times: p.flags?.includes(BEHIND) === true ? 1 : p.hits }];
    case "status":
      return [{ glyph: statusGlyph(p.status), n: p.stacks, times: 1 }];
    case "mech":
      if (p.ev === "cut") return [{ glyph: "cut", n: p.n, times: 1 }];
      if (p.ev === "throws" && p.n > 0) return [{ glyph: "hit", n: p.n, times: 1 }];
      if (p.ev === "call" || p.ev === "lays" || p.ev === "hatches") return [{ glyph: p.ev, n: null, times: 1 }];
      return [];
    case "mend":
      return [{ glyph: "mend", n: p.amount === 0 ? null : p.amount, times: 1 }];
    case "arrives":
    case "call":
      return [{ glyph: "call", n: p.arrivals.length === 1 ? null : p.arrivals.length, times: 1 }];
    default:
      return [];
  }
}

/**
 * A thing's intent as the page draws it (synthesis 2.7): a thing in the cage that every end of the turn offered shuts in
 * shows the cage, since it never moves again; unread while it hides; a move lost to a prize (core's hesitate); else each
 * part as its chip (a thing in the cage that an end lets out keeps the intent it shows). Read from the observation,
 * apart from the fight's own drawing of it, so screen.truth holds the one to the other on every frame.
 */
function intentChips(x: EnemyView, turn: BeastObs["turn"]): FigureFacts["intent"] {
  const own = moveChips(x, turn);
  // The steps one still has to go stand beside what it hits for (from-far.ts `withSteps`).
  const it = turn?.cage.things.find((t) => t.uid === uidOf(x.uid)) ?? null, steps = own === null || own.unread ? null : stepsOf(it);
  if (steps !== null) return { unread: false, chips: [...own!.chips, { glyph: "steps", n: steps, times: 1 }] };
  // The cards SCP-173 still lets pass, or its blow in their place (its-eye.ts `withEye`).
  if (it?.foe?.lets !== undefined && it.foe.snaps !== undefined) return { unread: false, chips: [...(own?.chips ?? []), it.foe.lets > 0 ? { glyph: "lets", n: it.foe.lets, times: 1 } : { glyph: "hit", n: it.foe.snaps, times: 1 }] };
  // An antimemetic field's price of the next card stands beside its move (table.tsx `withTaken`).
  if (turn?.field?.by !== uidOf(x.uid)) return own;
  return { unread: own?.unread ?? false, chips: [...(own?.chips ?? []), turn.field.next > 0 ? { glyph: "takes", n: turn.field.next, times: 1 } : { glyph: "takesNone", n: null, times: 1 }] };
}

function moveChips(x: EnemyView, turn: BeastObs["turn"]): FigureFacts["intent"] {
  const uid = uidOf(x.uid);
  if (turn !== null && turn.ends.length > 0 && turn.cage.things.some((t) => t.uid === uid && t.sits === true)) return { unread: false, chips: [{ glyph: "cage", n: null, times: 1 }] };
  if (turn !== null && turn.ends.length > 0 && turn.ends.every((e) => e.does === "open") && turn.cage.things.some((t) => t.uid === uid && t.inCage)) return { unread: false, chips: [{ glyph: "waits", n: null, times: 1 }] };
  if (turn !== null && turn.ends.length > 0 && turn.ends.every((e) => e.caught.includes(uid))) return { unread: false, chips: [{ glyph: "cage", n: null, times: 1 }] };
  if (x.intentHidden === true) return { unread: true, chips: [] };
  // What sleeps in a room one hand long, and what a harder one hits him for (one-hand.tsx `idleSign`).
  const room = turn?.cage.oneHand;
  const still = room?.asleep.includes(uid) === true ? "asleep" : room?.behind.includes(uid) === true ? "lost" : null;
  if (still !== null) return { unread: false, chips: [{ glyph: still, n: null, times: 1 }] };
  const i = x.intent;
  if (i === null) return null;
  const comes = turn?.cage.things.find((t) => t.uid === uid)?.still;
  if (i.hesitate) return { unread: false, chips: [comes === undefined ? { glyph: "lost", n: null, times: 1 } : { glyph: "winds", n: comes.n, times: 1 }] };
  return { unread: false, chips: i.parts.flatMap(partChips) };
}

/** Statuses as the state holds them, each by its chip's glyph, a count of 0 left out. */
const heldStatuses = (s: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries(Object.entries(s).flatMap(([k, n]) => (n === 0 ? [] : [[statusGlyph(k), n]])));

/**
 * A thing's name as the screen gives it: its kind's (the plate and the staging both name a kind, never "D-Class 2"),
 * from the game the observation is of (acts.ts `gameAt`).
 */
const kindName = (o: Observation, enemy: string): string => (gameAt(o).content.enemies as Readonly<Record<string, { readonly name: string } | undefined>>)[enemy]?.name ?? enemy;

/**
 * The seam that began the act the observation is in (seam.ts `seamAt`: an act's closing and the next act's opening), as
 * one scene playing now, with every line said in it; none in Act 1 and once the act's first row is behind him. The page
 * draws it before the row's scenes (views.tsx `scenesNow`), and screen.scene-shown holds it drawn as a row's scene is.
 */
function seamScene(o: BeastObs): readonly { readonly id: string; readonly lines: readonly string[] }[] {
  const seam = seamAt(o);
  const pictures = seamPictures(seam);
  if (seam === null || pictures.length === 0) return [];
  return [{ id: `seam:${seam.ended}-${seam.began}`, lines: pictures.flatMap((p) => p.lines.map((l) => l.text)) }];
}

/** The cards played this turn that are out face up (`CageTurn.played`): the discard pile holds them until the turn ends. */
const outNow = (o: BeastObs): ReadonlySet<number> => new Set(o.turn?.played ?? []);

/** The things in the cage now, by uid. */
const inCageNow = (o: BeastObs): ReadonlySet<number> => new Set((cageOf(o)?.things ?? []).filter((x) => x.inCage).map((x) => x.uid));

const uidOf = (u: unknown): number => u as number;

export const facts: FactsTable<Shape> = {
  // The game's own budgets (an invented, advisory target: `screen.words-at-rest-other`), round 1's: the title is his
  // video's cover, the manifest's title and hook, the cover's line, its ways to begin with what Hard does, and the quiet
  // keys (64); the page of contracts (30); the ending in the parity sheet's words under the dress's six words that stand
  // on every dressed page (30), and what beat him with what the run did to his wins in a row (ran.tsx, 2026-12-22: 14
  // more, and 8 on the title). The rest are the client template's.
  budgets: { title: 72, newRun: 30, run: 40, reward: 30, service: 40, rest: 20, ending: 44 },
  truth: (o) => {
    const run = o.run;
    const t: Record<string, number> = {
      [valueField.hp(HERO)]: run.hp,
      [valueField.maxHp(HERO)]: run.maxHp,
      [VALUE.prize]: run.gold,
      [VALUE.trophies]: run.relics.length,
      [VALUE.deck]: run.deck.length,
      // What is in his cells this run: the dress's bell, on every dressed page.
      [VALUE.inCells]: o.inCells,
    };
    const behind = behindCount(gameAt(o), o);
    if (behind !== null) t[VALUE.left] = behind;
    // His block between fights (synthesis 5): each cell's heads and its days, and "cells N" on the run line.
    o.block.forEach((c, i) => Object.assign(t, { [VALUE.cellHeads(i)]: c.heads, [VALUE.cellDays(i)]: c.days }));
    if (o.screen.view === "board") Object.assign(t, { [VALUE.cells]: o.block.length, "rest-heal": o.screen.restHeals });
    if (o.paid !== undefined) t[VALUE.paid] = o.paid.pay;
    if (o.paid?.tier !== undefined) t[VALUE.paidTier] = o.paid.tier.n;
    if (o.paid !== undefined) t[VALUE.paidAll] = paidAll(o.paid);
    o.paid?.extra?.forEach((x, i) => (t[VALUE.paidExtra(i)] = Math.abs(x.n)));
    const e = fightOf(o);
    if (e === null) return t;
    // The draw pile (the cards put back on top, core's window, and the unseen ones), the cards out this turn (in the
    // observation's discard pile until the turn ends), the discard pile without them, the cards used up, and those in Wait For It's box
    // (in the observation's exhausted pile, named by `standing`). The cards out are the turn's (`CageTurn.played`), which is null while the hand
    // waits on a choice: then which of the discard pile are out cannot be told, and neither count is given.
    // Those a thing took lie there too, and its line says them (mechanics/cage/foes; 2026-12-22).
    const back = e.standing?.length ?? 0;
    const boxed = back - heldNow(o).length;
    const toPlay = playsLeft(gameAt(o), e);
    Object.assign(t, { [valueField.block(HERO)]: e.block, [VALUE.draw]: e.window.length + e.unseenCount, [VALUE.exhausted]: e.exhausted.length - back, [VALUE.box]: boxed });
    // While the game waits on a choice from the hand, no card can be played and the page counts none: a count of 0 there
    // would say that ending the choice frees four cards (a choice's DONE, 2026-12-22).
    if (e.pending === null && o.turn?.cage.next === undefined) t[VALUE.free] = freeNow(e.hand, false, toPlay)?.n ?? 0;
    if (toPlay !== null) t[VALUE.playsLeft] = toPlay.left;
    if (o.turn !== null) {
      const out = outNow(o);
      const played = e.discard.filter((c) => out.has(uidOf(c.uid))).length;
      Object.assign(t, { [VALUE.discard]: e.discard.length - played, [VALUE.played]: played });
    }
    if (e.pending !== null && e.pending.choice !== "scryPlace" && e.pending.list === undefined && !namesAll(e.pending.own?.ev)) t["choice-left"] = e.pending.remaining;
    for (const x of e.enemies) {
      const fig = thingFigure(uidOf(x.uid));
      Object.assign(t, { [valueField.hp(fig)]: x.hp, [valueField.maxHp(fig)]: x.maxHp, [valueField.block(fig)]: x.block });
    }
    const cage = cageOf(o);
    if (cage !== null) {
      Object.assign(t, { [VALUE.bars]: barsDrawn(cage), [VALUE.push]: cage.push, [VALUE.short]: cage.door.short, [VALUE.cells]: cage.cells, [VALUE.caught]: cage.caged, [VALUE.chalk]: o.turn?.chalk ?? 0 });
      cage.pays.rungs.forEach((x, i) => Object.assign(t, { [VALUE.pays(i + 1)]: x.least, ...(x.most === x.least ? {} : { [VALUE.paysMost(i + 1)]: x.most }) }));
      cage.pays.shut.forEach((n, i) => (t[VALUE.cellPays(i)] = n));
      const hype = hypeDrawn(cage, o.hype);
      if (hype !== null) t[VALUE.hype] = hype.n;
      if (cage.noise !== null) t[VALUE.noise] = cage.noise;
      if (cage.nextHand !== undefined) t[VALUE.nextHand] = cage.nextHand;
      if (cage.fewer !== undefined) t[VALUE.fewer] = cage.fewer;
      for (const x of cage.things) {
        const fig = thingFigure(x.uid);
        Object.assign(t, { [VALUE.fright(fig)]: x.fright, [VALUE.nerve(fig)]: x.nerve, [VALUE.thingPush(fig)]: x.push, [VALUE.out(fig)]: harderBy(x) });
      }
    }
    dareOf(o)?.open.forEach((d, i) => Object.assign(t, { ...(d.clean === undefined ? { [VALUE.dareBet(i)]: d.empty ?? d.bet } : {}), [VALUE.dareForfeit(i)]: d.forfeit, [VALUE.darePays(i)]: d.pays }));
    // Each end of the turn offered now: the health it takes in all, the things it lets out and the bars it breaks or leaves.
    for (const end of o.turn?.ends ?? []) Object.assign(t, { [VALUE.costs(end.payload)]: end.costs, [VALUE.lets(end.payload)]: letsOut(end), [VALUE.breaks(end.payload)]: end.hits.bars, [VALUE.stays(end.payload)]: end.barsLeft });
    return t;
  },
  // Where each thing a claim of the page's names stands (page.ts `Says`; LN116, the template's `where`): a card in the
  // hand, out this turn, in the discard pile, used up, in Wait For It's box or shown by a look; a thing loose, in the cage, or shut in a cell. From the
  // observation alone: the generated sweep holds the page's claims to where things are before and after the step.
  where: (o) => {
    const e = fightOf(o);
    if (e === null) return {};
    const out = outNow(o);
    const at: Record<string, string> = {};
    for (const c of e.hand) at[WHERE.card(uidOf(c.uid))] = "hand";
    // While the hand waits on a choice the turn is null, and which of the discard pile are out cannot be told: none is placed.
    if (o.turn !== null) for (const c of e.discard) at[WHERE.card(uidOf(c.uid))] = out.has(uidOf(c.uid)) ? "played" : "discard";
    const boxed = new Set((e.standing ?? []).map(uidOf));
    // One a thing took lies in no pile the page draws: that thing's line names it.
    const held = new Set(heldNow(o));
    for (const c of e.exhausted) if (!held.has(uidOf(c.uid))) at[WHERE.card(uidOf(c.uid))] = boxed.has(uidOf(c.uid)) ? "box" : "exhausted";
    // The cards a look shows while it waits (the shell's shared look, ui/Sort.tsx): each leaves the look on its answer.
    if (e.pending?.choice === "scryPlace") for (const c of [...e.pending.window, ...e.pending.revealed]) at[WHERE.card(uidOf(c.uid))] = "look";
    const inside = inCageNow(o);
    for (const x of e.enemies) at[WHERE.thing(uidOf(x.uid))] = inside.has(uidOf(x.uid)) ? "cage" : "loose";
    for (const c of e.caged ?? []) at[WHERE.thing(uidOf(c.uid))] = "shut";
    return at;
  },
  reach: ["hand"],
  figures: (o) => {
    const e = fightOf(o);
    if (e === null) return [];
    return [
      { figure: HERO, statuses: heldStatuses(e.statuses as unknown as Record<string, number>), intent: null },
      // A thing's statuses as its line draws them (cage.tsx `statusesShown`): Cornered as the times it got out, the
      // cage's own count, not its hit's stacks. Regression (screen.truth, T7 r10, 2026-12-14): the facts gave the stacks
      // (3 on a moth that got out once), and every frame with a Cornered thing failed.
      ...e.enemies.map((x) => ({ figure: thingFigure(uidOf(x.uid)), statuses: heldStatuses(statusesShown(x.statuses as unknown as Record<string, number>, cageOf(o)?.things.find((t) => t.uid === uidOf(x.uid)) ?? null)), intent: intentChips(x, o.turn) })),
    ];
  },
  // The cards of a page he picks from are that page's own, and the hand under it is no answer to it (pick-page.tsx).
  pending: (o) => (listAsked(o) !== null ? null : (fightOf(o)?.pending?.choice ?? null)),
  // The scenes the run plays as it comes to a row of its map (core MapView.scenes), each with every line said in it; G2:
  // after the seam that began the act, while it plays (`seamScene`).
  scenes: (o) => [...seamScene(o), ...(o.run.map?.scenes ?? []).map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) }))],
  // On his turn the Beast acts, on the things loose in the room (a thing in the cage is no card's target, 2.4), each by
  // its kind's name. Nobody stands by: the fallen lie on the floor as the room's dress, out of the fight and still.
  staging: (o) => {
    const e = fightOf(o);
    if (e === null) return null;
    const inside = inCageNow(o);
    return { actor: game.words?.hero ?? "the Beast", on: [...new Set(e.enemies.filter((x) => !inside.has(uidOf(x.uid))).map((x) => kindName(o, x.enemy)))], by: [] };
  },
};

// ---- the frames: how a moment is reached ---------------------------------------------------------------------------

/** `scene-past:<k>`: a frame of a scene the run plays, with k of its pictures gone on from (views.tsx `over`). */
const SCENE_PAST_TAG = "scene-past";
/** `rest:<n>`: the rest page a Rest stop that healed n opens (slice.tsx `rested`). */
const REST_TAG = "rest";
/** `aim:<uid>`: a hand card picked up, waiting for its thing or its drop, as a click on it does. */
const AIM_TAG = "aim";
/** The tag of the worked example's frames (synthesis 11). */
const EXAMPLE_TAG = "example:11";
/** The tag of a fight frame whose room holds fallen staff (LN203 to LN208). */
const FALLEN_TAG = "fallen";
/** `removing`: his deck opened over the Shop, as a press on its take-out offer opens it (LN539, slice.tsx `removing`). */
const REMOVING_TAG = "removing";
/** The frame of his deck opened over the Shop. */
const FRAME_TAKE_OUT = "shop-take-out";

/**
 * The frames' long fight on the real module: SCP-173 and two D-Class, Regular, with synthesis 11's deck, the starter
 * and four finds (Found You!, Steel Bars, Trending, Worth the Hype). It was that document's room, Act 1's boss's, until
 * the moths left it (2026-12-22); the frames need two things that run in beside one that does not. They play it by
 * `playBy`, card by card as the pack stands, and hold no card's name or number: a tuned card changes what the frames
 * show and never whether the script reaches them (T7 r11: round 10's script named each card of each turn, the trunk's
 * tuning stopped it in its first turn, and 8 of this client's tests had no frame of the example to read).
 */
export const EXAMPLE_SEED = 4182;
/** The finds of synthesis 11's deck, on top of the starter. */
export const EXAMPLE_FINDS: readonly KindKey[] = ["found_you", "steel_bars", "turn_it_up", "unboxing"];
/** The seed of the opening's frames and of the fights entered one by one. */
export const RUN_SEED = 7;
/**
 * The run of Act 1 on the Site's plan, played by `turnBy` along `routeOf`: the seeds it is tried from, in order, until a
 * run plays every scene of the plan. The first three win the act as the pack stood at T5 r9, under each variant (the
 * frames' player won 4 seeds of 16 then, and lost seed 7, where round 10 had pinned the run, before Cell Nine's row);
 * the rest are there for the day a tuned card loses it a fight on those, so that costs the frames a seed and never a
 * scene (T7 r11).
 */
export const PLAN_SEEDS: readonly number[] = [2, 8, 13, 3, 6, 9, 10, 11, 12, 14, 1, 4, 5, 7, 15, 16];
/**
 * The seeds the acts after Act 1 are walked from (acts.ts `atAct`), in order, until a run plays every frame the act
 * asks for. The first wins both acts under each variant (2026-12-17; from seed 7 the frames' player falls at the
 * Director under the variant with no held door); the rest are there for the day a tuned card loses it a fight, so that
 * costs the frames a seed and never a screen.
 */
export const LATER_SEEDS: readonly number[] = [2, RUN_SEED, 1, 3, 4, 5, 6, 8];

/** A step the script asked for and the engine refused, or a moment the play never reached. */
class Missed extends Error {}

type S = BeastState;

/** The game a run plays: the pack under the run's variant (acts.ts `gameOf`). */
const played = (s: S): Game => gameOf(s);
const inFight = (s: S): boolean => s.screen.screen === "encounter";
/** The pack's own observation of a state, without the client's reads (which `engine.observe` adds). */
const packObs = (s: S): Observation => observe(played(s), s);

/** A key of the pack's (core's `ActionKey`) as the engine's: the engine takes the pack's keys unchanged. */
const asKey = (k: string): ActionKey => k as ActionKey;
/** The two ends of the turn, by the pack's keys (cage `endTurn.menu`). */
const PRESS = asKey("endTurn:press");
const HOLD = asKey("endTurn:hold");

/** The state after one key; a refusal is a missed moment, with the engine's words. */
function press(s: S, key: ActionKey): S {
  const r = engine.step(s, key);
  if (!r.ok) throw new Missed(`${key} refused: ${r.reason}`);
  return r.state;
}

/** The hand of a fight; empty off a fight. */
const handOf = (s: S) => fightOf(packObs(s))?.hand ?? [];

/** The names of a hand's cards. A search over many seeds reads them here: the whole page made for each was a fifth of the frames' time (2026-12-25). */
const namesOf = (s: S): readonly string[] => (s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => game.content.cards[s.run.deck[h.uid]!.card]!.name) : []);

/** The cage's view of a fight, or null: made alone, for the page round it takes as long again. */
const cageIn = (s: S): CageView | null => (s.screen.screen === "encounter" ? ((observeMech(encSim({ game: played(s), state: s, log: createLog(false) }))?.[CAGE] as unknown as CageView | undefined) ?? null) : null);

/** The things of a fight by uid, in board order. */
const thingsIn = (s: S): readonly number[] => (cageIn(s)?.things ?? []).map((x) => x.uid);

/** The key of the hand's first card of that name, on the thing `at` (by uid) when it is aimed. */
function playKey(s: S, name: string, at: number | null = null): ActionKey {
  const o = packObs(s);
  const e = fightOf(o);
  if (e === null) throw new Missed(`no fight to play ${name} in`);
  const named = new Set(e.hand.filter((h) => h.name === name).map((h) => uidOf(h.uid)));
  const l = o.legal.find((x) => {
    const a = x.action;
    return a.t === "play" && named.has(uidOf(a.card)) && (a.target ?? null) === at;
  });
  if (l === undefined) throw new Missed(`no ${name}${at === null ? "" : ` on thing ${at}`} in the hand (${e.hand.map((h) => h.name).join(", ")})`);
  return asKey(l.key);
}

/** Plays the hand's first card of that name, on the thing `at` when it is aimed. */
const play = (s: S, name: string, at: number | null = null): S => press(s, playKey(s, name, at));

/** The uid of the hand's first card of that name. */
function cardIn(s: S, name: string): number {
  const c = handOf(s).find((h) => h.name === name);
  if (c === undefined) throw new Missed(`no ${name} in the hand`);
  return uidOf(c.uid);
}

/** The key that picks the hand's first card of that name for the choice the engine waits on. */
const chooseKey = (s: S, name: string): ActionKey => `chooseCard:${cardIn(s, name)}` as ActionKey;

// ---- a player for the frames: `turnBy` ---------------------------------------------------------------------------------

/**
 * What an end of the turn the pack offers would leave, as `turnBy` scores it, or null where nothing is planned (synthesis
 * 2.5, 2.6): a door that clears the room is worth most; each thing shut in much; a burst costs more than any shut; each
 * point of health a held door takes, and each point of hit past his Block, costs; each loose thing's Fright toward its
 * nerve is a little progress, and bars up in an empty cage, to the push that will need them, a little more.
 */
function endWorth(g: Game, s: GameState, cage: CageView | null, payload: "press" | "hold"): number | null {
  const plan = endTurnPlan(g, s, payload);
  if (cage === null || plan === null) return null;
  const loose = cage.things.filter((x) => !x.inCage);
  const heads = cage.door.heads;
  const clears = loose.length === 0 ? 100_000 : 0;
  let v = -20 * plan.afterBlock;
  if (payload === "hold") v += 1000 * heads - 40 * (cage.door.hold ?? 0) + clears;
  else if (cage.door.press === "burst") v -= 5000;
  else if (cage.door.press === "shut") v += 1000 * heads + clears;
  for (const x of loose) v += (100 * Math.min(x.fright, x.nerve)) / x.nerve;
  if (heads === 0) v += 3 * Math.min(cage.bars, Math.max(0, ...loose.map((x) => x.push)) + 4);
  return v;
}

/**
 * The best end of a state's turn: its payload and worth. Of the page it reads the cage and the ends offered: the whole page,
 * made for every card tried, was half of the frames' time (2026-12-23). Worked out once a state.
 */
type BestEnd = { readonly payload: "press" | "hold"; readonly worth: number };
const ENDS = new WeakMap<GameState, BestEnd>();
function bestEnd(s: GameState): BestEnd {
  const known = ENDS.get(s);
  if (known !== undefined) return known;
  const g = played(s);
  const cage = cageIn(s as S);
  let best: { payload: "press" | "hold"; worth: number } = { payload: "press", worth: -Infinity };
  const offered = new Set(legalActions(g, s).map((l) => l.key as string));
  for (const p of ["press", "hold"] as const) {
    const w = offered.has(`endTurn:${p}`) ? endWorth(g, s, cage, p) : null;
    if (w !== null && w > best.worth) best = { payload: p, worth: w };
  }
  ENDS.set(s, best);
  return best;
}

/**
 * Cards played one at a time, each the one that raises the best end's worth the most, until none does or `enough`
 * says the moment is reached. A card that ends the fight is played at once; one that opens a choice from the hand is
 * passed over. Each card is tried on the pack's state, and the fight goes on from the one tried.
 */
function playBy(s: S, enough: (s: S) => boolean = () => false): S {
  for (let i = 0; i < 40 && inFight(s) && !enough(s); i++) {
    const g = played(s);
    let pick: GameState | null = null;
    let best = bestEnd(s).worth;
    // One of each card at each thing: two of a kind in the hand do the same.
    const tried = new Set<string>();
    for (const l of legalActions(g, s)) {
      if (l.action.t !== "play") continue;
      const { card, tier } = s.run.deck[l.action.card]!, does = `${card} ${tier} ${l.action.target}`;
      if (tried.has(does)) continue;
      tried.add(does);
      const r = step(g, s, l.action, { events: false });
      if (!r.ok) continue;
      if (r.state.screen.screen === "over") continue;
      if (r.state.screen.screen !== "encounter") {
        pick = r.state;
        break;
      }
      if (r.state.screen.enc.pending !== null) continue;
      // What the card itself brings down on him (SCP-173) is dearer than a hit at the turn's end.
      const w = bestEnd(r.state).worth - 40 * Math.max(0, s.run.hp - r.state.run.hp);
      if (w > best) {
        best = w;
        pick = r.state;
      }
    }
    if (pick === null) break;
    s = pick as S;
  }
  return s;
}

/** One turn of a fight by `playBy`, then its best end. */
function turnBy(s: S): S {
  s = playBy(s);
  if (!inFight(s)) return s;
  return press(s, bestEnd(s).payload === "hold" ? HOLD : PRESS);
}

/** The fight's case id, or null off a fight. */
const caseOf = (s: S): string | null => (s.screen.screen === "encounter" ? s.screen.enc.caseId : null);

/**
 * `s` with his health at its most: the frames' walks through Acts 1 to 3 go into each fight so (A4, 2026-12-19). The frames
 * show the pages, and the draft acts' fights are tuned by A6, not for the frames' player.
 */
function rested(s: S): S {
  const out = structuredClone(s);
  out.run.hp = out.run.maxHp;
  return out;
}

/**
 * The front gate won as the core closes a won fight (its outcome set, then core's `finishEndedEncounters`): the run's end
 * and Day One, as a player who wins it comes to them. The frames' player does not win the draft gate (A4 r1, 2026-12-19:
 * SCP-3125 and the yard's things outlast it at full health), and the pages after it are framed all the same; A6 tunes the
 * gate.
 */
function gateWon(s: S): S {
  if (caseOf(s) !== BOSSES_LATER.cases.gate) throw new Missed(`not at the front gate: ${caseOf(s) ?? s.screen.screen}`);
  return won(s);
}

/** A fight won as the core closes a won fight: its outcome set, then core's `finishEndedEncounters`. */
function won(s: S): S {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") throw new Missed(`not in a fight: ${out.screen.screen}`);
  out.screen.enc.outcome = "victory";
  finishEndedEncounters({ game: played(out), state: out, log: createLog(false) });
  return out;
}

/**
 * Whether a fight is one of the rooms sized past a drawing deck's big turn (A4 r3, the fixer, 2026-12-21; LN746): the
 * boss and Hard rooms of Acts 2 and 3. The frames' player lost O5's room on every one of `LATER_SEEDS` at her new size,
 * and SCP-682's Hard room on the Act 3 walk, so the walks win those rooms as `won` wins them and frame the pages after;
 * A6 tunes them.
 */
function sizedPast(s: S): boolean {
  const id = caseOf(s);
  const c = id === null ? undefined : played(s).content.cases[id as CaseDef["id"]];
  return c !== undefined && c.act >= 2 && (c.tier === "boss" || c.tier === "elite");
}

/** Plays a fight to its end by `turnBy`, at most `turns` turns. */
function fightOut(s: S, turns = 30): S {
  const id = caseOf(s);
  for (let i = 0; i < turns && id !== null && caseOf(s) === id; i++) s = turnBy(s);
  if (id !== null && caseOf(s) === id) throw new Missed(`${id} still stands after ${turns} turns`);
  return s;
}

// ---- runs and fights ---------------------------------------------------------------------------------------------------

/** A new run's setup for a moment: its seed, Regular unless asked, under the variant the page plays, a deck in place of the starter. */
type Setup = { readonly variant: string | null; readonly seed: number; readonly difficulty?: "regular" | "hard"; readonly deck?: readonly KindKey[]; /** Who moved out of the fight before (You Won a House!). */ readonly housed?: readonly Housed[] };

/**
 * A new run put into one of the pack's fights, its first turn, as the run layer enters it: core's `newRun` (the engine's
 * own `newRun` holds the same state), then core's `startEncounter` unless the run opens on that case; the row's scenes
 * the run opens with are gone on from. `deck` replaces the starter.
 */
function enter(c: CaseDef, setup: Setup): S {
  const s = newRun(game, {
    seed: seed(setup.seed),
    difficulty: setup.difficulty ?? "regular",
    profile: engine.profiles.fresh,
    ...(setup.variant === null ? {} : { tuning: setup.variant }),
    ...(setup.deck === undefined ? {} : { deck: setup.deck.map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) }),
  });
  if (s.run.map !== undefined) delete s.run.map.scenes;
  if (setup.housed !== undefined) s.run.mech = { ...s.run.mech, [CAGE]: { cells: [], ...(s.run.mech?.[CAGE] as object | undefined), housed: setup.housed } as never };
  if (s.screen.screen !== "encounter" || s.screen.enc.caseId !== c.id) startEncounter({ game: played(s), state: s, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
  if (s.screen.screen !== "encounter" || s.screen.enc.caseId !== c.id || s.screen.enc.outcome !== null) throw new Missed(`${c.id} does not open`);
  return s;
}

/**
 * A fight of a later act entered on a state moved there (acts.ts `atAct`) as `enter` enters one of Act 1's: core's
 * `startEncounter` from the page it stands on, the row's scenes gone on from.
 */
function enterOn(from: S, caseId: string): S {
  const s = structuredClone(pastScenes(from));
  const id = caseId as CaseDef["id"];
  if (s.screen.screen !== "encounter" || s.screen.enc.caseId !== id) startEncounter({ game: played(s), state: s, log: createLog(false) }, { caseId: id, soured: false, street: null });
  if (s.screen.screen !== "encounter" || s.screen.enc.caseId !== id || s.screen.enc.outcome !== null) throw new Missed(`${caseId} does not open`);
  return s;
}

/**
 * A fight of a later act entered as `enterOn` enters one: the run moved to the act (acts.ts `atAct`) and on to the day of
 * the case's own row (the plan's `caseRows`; a boss's, its last row), past the act's seam (seam.ts `seamAt`).
 */
function enterLater(c: CaseDef, variant: string | null): S {
  const s = pastScenes(atAct(enter(fight("moths"), { variant, seed: RUN_SEED }), c.act as 2 | 3));
  const plan = game.content.map!;
  // A cold open stands on the first row, whose day the seam plays over; it is framed a day on, the seam behind it.
  s.run.day = Math.max(2, (c.tier === "boss" ? plan.rows : (plan.caseRows?.[c.id] ?? 0)) + 1);
  return enterOn(s, c.id);
}

/**
 * A fight entered as `enter` does, on the first seed from `from` whose first hand holds every card `want` names (a
 * card twice, twice): a moment that needs given cards in hand is played from a hand that holds them, never from a hand
 * changed by hand.
 */
function enterHolding(c: CaseDef, setup: Omit<Setup, "seed">, want: readonly string[], from = 1): S {
  for (let n = from; n < from + 400; n++) {
    const s = enter(c, { ...setup, seed: n });
    const hand = namesOf(s);
    if (want.every((w) => hand.filter((h) => h === w).length >= want.filter((x) => x === w).length)) return s;
  }
  throw new Missed(`no seed from ${from} deals ${want.join(", ")} in ${c.id}'s first hand`);
}

/** A fight of the pack by its key (content/keys.ts `FIGHT_KEYS`), or by its case's own key. */
function fight(k: FightKey | string): CaseDef {
  const c = game.content.cases[(FIGHT_KEYS as readonly string[]).includes(k) ? fightId(k as FightKey) : (`beast_${k}` as keyof typeof game.content.cases)];
  if (c === undefined) throw new Missed(`the pack has no fight ${k}`);
  return c;
}

/** A state with the row's scenes gone on from: the page under them (the scenes have frames of their own). */
function pastScenes(s: S): S {
  if (s.run.map?.scenes === undefined) return s;
  const out = structuredClone(s);
  delete out.run.map!.scenes;
  return out;
}

/** The page kind a state opens on (page.ts PageKind), as a tag. */
function pageTag(s: S): string {
  switch (s.screen.screen) {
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
  if (s.screen.screen !== "encounter") return [];
  const id = s.screen.enc.caseId;
  return [encounterTag(id), `act:${(played(s).content.cases as Readonly<Record<string, CaseDef | undefined>>)[id]?.act ?? s.run.act}`];
}

/** The scenes a state plays now, by id, and how many pictures they have between them. */
function scenesOf(s: S): { readonly id: string; readonly pictures: number } | null {
  const scenes = packObs(s).run.map?.scenes ?? [];
  if (scenes.length === 0) return null;
  return { id: scenes.map((x) => x.id).join("+"), pictures: scenes.reduce((n, x) => n + x.panels.length, 0) };
}

/** The keys a state's legal actions of a kind take (the pack's `t`). */
const keysOf = (s: S, t: string): ActionKey[] => packObs(s).legal.flatMap((l) => (l.action.t === t ? [asKey(l.key)] : []));

// ---- the frames: what is drawn -------------------------------------------------------------------------------------

/** The scripted frames under a variant, and each moment the script missed, with why. */
export function script(variant: string | null = null): { readonly frames: readonly FrameRecord[]; readonly missed: readonly string[]; readonly history: History } {
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    // The credits page (credits.ts; LN230, LN356).
    ...(CREDITS.length > 0 ? [{ id: "title-credits", tags: ["drawer:credits"], save: null }] : []),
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
  const seen = new Set<string>();
  const once = (id: string, make: () => void) => {
    if (seen.has(id)) return;
    seen.add(id);
    make();
  };
  /**
   * The Shop, and his deck opened over it for its take-out where his prize money covers it (LN539: the deck is drawn
   * only once her offer is pressed), so the looks see both.
   */
  const shopFrames = (s: S) => {
    once("shop", () => push("shop", pastScenes(s)));
    const f = s.screen.screen === "fence" ? s.screen.stock : null;
    if (f !== null && !f.removalUsed && s.run.gold >= f.removalPrice) once(FRAME_TAKE_OUT, () => push(FRAME_TAKE_OUT, pastScenes(s), [REMOVING_TAG]));
  };
  /** A frame of each picture of the scenes a state plays, the first time they play. */
  const sceneFrames = (s: S) => {
    const sc = scenesOf(s);
    if (sc === null) return;
    once(`scene:${sc.id}`, () => {
      for (let k = 0; k < sc.pictures; k++) push(`scene-${sc.id}${k === 0 ? "" : `-${k + 1}`}`, s, [`${SCENE_PAST_TAG}:${k}`]);
    });
  };
  /** An ending's frame: the won ending is the step that wins the front gate, Day One's pictures after it. */
  const pushEnding = (s: S): void => {
    const won = s.screen.screen === "over" && s.screen.result === "won";
    once(won ? "ending-won" : "ending-lost", () => push(won ? "ending-won" : "ending-lost", s));
  };
  const newRunOf = (seedN: number, difficulty: "regular" | "hard" = "regular"): S => engine.newRun({ seed: seedN, difficulty, variant }, engine.profiles.fresh);

  // The opening, as a new run opens it: the cold open, with the intro over it. The resize sweep drags the first frame of
  // each kind of page (packages/shell/gfx/resize.ts `screensOf`): the fight bare of the intro.
  moment("the opening", () => {
    const first = newRunOf(RUN_SEED);
    const bare = pastScenes(first);
    push("fight", bare);
    // The run's introduction over its first page, one frame of each of its screens in order (page.ts INTRO_TAG and
    // INTRO_SCREEN_TAG); each is a picture shown whole, composed into the art run's scenes (shape.tsx `SCENES_SHOWN`).
    introScreens(INTRO).forEach((_, i) => {
      const name = `intro-${i + 1}`;
      const shown = (SCENES_SHOWN as readonly string[]).includes(name) ? [sceneTag(name as SceneShown)] : [];
      out.push({ id: i === 0 ? "intro" : name, tags: [pageTag(first), ...caseTags(first), INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`, ...shown], save: first });
    });
    sceneFrames(first);
    push("fight-deck", bare, ["drawer:deck"]);
    push("fight-map", bare, ["drawer:map"]);
    // The draw pile opened from its count (G2 r1 p1, the looker-rules: the piles never opened).
    push("fight-draw", bare, [`drawer:${DRAWER.draw}`]);
    // A Surprise! picked up, waiting for its thing: each line and the cage's plate show what it would do (the previews).
    push("fight-aim", bare, [`${AIM_TAG}:${cardIn(bare, "Surprise!")}`]);
  });

  // Act 1 on the Site's plan, played by `turnBy` from the opening along the route that meets the most kinds of room: the
  // plan from every stop, each row's scene, each page between fights, and the ending. A store room, a shop or a Rest
  // stop next to the way taken and not met yet is taken aside, its page framed, and the run goes on as it was.
  const boards: { readonly frame: FrameRecord; readonly row: number }[] = [];
  const reward = (s: S) => {
    const o = packObs(s);
    if (o.screen.view !== "reward") return;
    if (o.screen.opening === true) once("opening", () => push("opening", pastScenes(s)));
    else if (o.screen.choice.choice === "card") once("reward", () => push("reward", pastScenes(s)));
    else if (o.screen.choice.choice === "prizeRelic") once("stores", () => push("stores", pastScenes(s)));
    else if (o.screen.choice.choice === "eliteRelic")
      once("reward-trophy", () => {
        push("reward-trophy", pastScenes(s));
        const take = keysOf(s, "takeRelic")[0];
        if (take !== undefined) push("trophy-taken", pastScenes(press(s, take)));
      });
  };
  /**
   * A Rest stop's two ends (story 6.4: he sleeps, or Ruth reads a card its page), each framed once, the rest only when
   * it heals. From a stop with more than one way on, the rest page stands over the plan (`rest`); from one with one way
   * on the run goes straight into the next room (core days.ts: no page with one choice), and the rest is drawn over the
   * page it came to until it is pressed (`rested`; slice.tsx `healedBefore`, ask beast T7-rest-seen).
   */
  const restStop = (s: S) => {
    const rest = keysOf(s, "offDuty").find((k) => k.endsWith(":rest"));
    const study = keysOf(s, "offDuty").find((k) => k.endsWith(":study"));
    if (rest !== undefined && s.run.hp < s.run.maxHp) {
      const t = press(s, rest);
      const healed = `${REST_TAG}:${t.run.hp - s.run.hp}`;
      if (t.screen.screen === "board") once("rest", () => out.push({ id: "rest", tags: ["page:rest", healed], save: pastScenes(t) }));
      else once("rested", () => push("rested", pastScenes(t), [healed]));
    }
    if (study !== undefined) once("study", () => push("study", pastScenes(press(s, study))));
  };
  /** A store room, a shop or a Rest stop the run could go to next and has not met: its page, aside from the run. */
  const asides = (s: S) => {
    const map = s.run.map;
    if (map === undefined) return;
    for (const key of keysOf(s, "travel")) {
      const to = key.slice("travel:".length);
      const kind = map.stops.find((x) => x.id === to)?.kind;
      // A Rest stop while the study is not framed, or the rest is not and he is hurt (a rest that heals nothing shows nothing).
      const restWanted = !seen.has("study") || (!seen.has("rest") && s.run.hp < s.run.maxHp);
      const want = kind === "stores" || kind === "shop" ? kind : kind === "rest" && restWanted ? "rest" : null;
      if (want === null || (want !== "rest" && seen.has(want))) continue;
      const t = engine.step(s, key);
      if (!t.ok) continue;
      if (want === "stores") reward(t.state);
      else if (want === "shop" && t.state.screen.screen === "fence") shopFrames(t.state);
      else if (want === "rest") restStop(t.state);
    }
  };
  /**
   * One run of Act 1 from a seed, framed as it goes: the scenes its rows played, by id, and the state Act 1's boss room
   * opened on (its last stop's fight), which G2's acts after Act 1 are played on from.
   */
  const planRun = (seedN: number): { readonly played: ReadonlySet<string>; readonly boss: S | null } => {
    const played = new Set<string>();
    let boss: S | null = null;
    let s = newRunOf(seedN);
    let route: readonly string[] = [];
    // Act 1 alone: the acts after it are walked from their starts (`laterRuns`).
    for (let i = 0; i < 400 && s.screen.screen !== "over" && s.run.act === 1; i++) {
      const o = packObs(s);
      const map = s.run.map;
      for (const x of o.run.map?.scenes ?? []) played.add(x.id);
      if (o.screen.view === "board" && map !== undefined && keysOf(s, "offDuty").length === 0) {
        // The plan from the stop he stands on, before the scene its row plays over it: the run page's first frame is the
        // plan bare.
        const id = `run-${map.at ?? "start"}`;
        const row = map.stops.find((x) => x.id === map.at)?.row ?? 0;
        once(id, () => {
          push(id, pastScenes(s));
          boards.push({ frame: out[out.length - 1]!, row });
        });
        asides(s);
        if (route.length === 0 || !keysOf(s, "travel").some((k) => route.includes(k.slice("travel:".length)))) route = routeOf(s);
      }
      sceneFrames(s);
      if (s.screen.screen === "encounter") {
        if (boss === null && map !== undefined && map.stops.find((x) => x.id === map.at)?.kind === LAST_STOP) boss = s;
        s = fightOut(s);
        continue;
      }
      if (o.screen.view === "board" && keysOf(s, "offDuty").length > 0) {
        // A Rest stop: its page of two ends, then the rest when he is hurt, else the study.
        once(`run-${map?.at ?? "rest"}`, () => push(`run-${map?.at ?? "rest"}`, pastScenes(s)));
        restStop(s);
        const ends = keysOf(s, "offDuty");
        const hurt = s.run.hp * 10 < s.run.maxHp * 6;
        s = press(s, ends.find((k) => k.endsWith(hurt ? ":rest" : ":study")) ?? ends[0]!);
        continue;
      }
      reward(s);
      if (o.screen.view === "fence") shopFrames(s);
      // Ruth's page, which goes back to the Rest room's choice; a "?" room's prize opens a page of the same view that does not.
      else if (o.screen.view === "study" && o.screen.back === true) once("study", () => push("study", pastScenes(s)));
      s = press(s, choiceOf(o, route));
    }
    if (s.screen.screen !== "over" && s.run.act === 1) throw new Missed("the run did not end Act 1");
    // A run lost here has cells of its own: the lost ending's frame is the one with none (`endingLost`).
    return { played, boss };
  };
  // Framed from the first of `PLAN_SEEDS` whose run plays every scene of the plan. A run that falls short, or stops on a
  // room it cannot end, leaves no frame: what it pushed is taken back, and the next seed is tried. If none plays them
  // all, the last seed's run stands and the scene it lacks is a test's to name.
  let atBoss: S | null = null;
  /** The plans of Acts 1 and 2 as the frames' walks left them (history.tsx `keepPlan`): the three-act video's first two. */
  const plans: { [act: number]: KeptPlan | null } = {};
  moment("the run on the plan", () => {
    const want = (game.content.map?.scenes ?? []).filter((x) => x.act === 1).map((x) => x.id);
    for (const [k, seedN] of PLAN_SEEDS.entries()) {
      const last = k === PLAN_SEEDS.length - 1;
      const mark = { out: out.length, boards: boards.length, seen: [...seen] };
      try {
        const { played, boss } = planRun(seedN);
        atBoss = boss;
        if (last || (boss !== null && want.every((id) => played.has(id)))) return;
      } catch (e) {
        if (last || !(e instanceof Missed)) throw e;
      }
      out.length = mark.out;
      boards.length = mark.boards;
      seen.clear();
      for (const x of mark.seen) seen.add(x);
    }
  });
  // The plan from the middle room on: the way taken across half the floor, the ways open and the rooms ahead.
  const plan = boards.find((b) => b.row >= MIDDLE_ROW) ?? boards[boards.length - 1];
  if (plan === undefined) missed.push("the plan: the run reached no stop of the plan");
  else (plan.frame.tags as string[]).push(composeTag("run"));

  // The pages between fights the run did not reach, each from a run of its own to the first stop of its kind: the rest
  // page over the plan from a Rest stop with more than one way on.
  for (const [id, goal] of [
    ["stores", (x: Stop) => x.kind === "stores"],
    ["shop", (x: Stop) => x.kind === "shop"],
    ["rest", (x: Stop) => x.kind === "rest" && x.to.length > 1],
    ["study", (x: Stop) => x.kind === "rest"],
  ] as const)
    moment(`the ${id} page`, () => {
      if (seen.has(id)) return;
      for (const n of [1, 2, 3, 4, 5, 6]) {
        let s = newRunOf(n);
        for (let i = 0; i < 200 && s.screen.screen !== "over" && !seen.has(id); i++) {
          if (inFight(s)) {
            s = fightOut(s);
            continue;
          }
          if (s.screen.screen === "board") asides(s);
          if (seen.has(id)) return;
          s = press(s, choiceOf(packObs(s), routeTo(s, goal)));
        }
        if (seen.has(id)) return;
      }
      throw new Missed(`no run of seeds 1 to 6 met a stop it could take for the ${id} page`);
    });

  // A Hard room's trophy among its reward, the run on the plan aside: A Thousand Eyes won with plain finds.
  moment("a Hard room's trophy", () => {
    if (seen.has("reward-trophy")) return;
    reward(fightOut(enter(fight("eyes"), { variant, seed: RUN_SEED, deck: WINNING_DECK })));
    if (!seen.has("reward-trophy")) throw new Missed("A Thousand Eyes won paid no trophy");
  });

  // The endings the run did not reach.
  moment("the ending, lost", () => pushEnding(endingLost(variant)));
  moment("the ending, won", () => pushEnding(endingWon(variant)));

  // ---- G2: the acts after Act 1 ---------------------------------------------------------------------------------------
  //
  // The run on the plan wins Act 1's boss room: the act is not the last, so the room offers three trophies or none
  // (`boss-trophies`), and the step that takes one ends the act (`seam-1-2`). Acts 2 and 3 are walked from their starts
  // (acts.ts `atAct`) on a run that has walked past no Hard room (`laterRuns`): Act 2 to its
  // end (its plan, the Shop, a Rest room with Ruth held, the Director, `seam-2-3`), Act 3 to the front gate, whose
  // fight then gives Day One and the end card. Each act is played once (the G2 architect: "Never play a whole act
  // twice").

  /**
   * The frames of a step that ended an act, on the state it came to: one frame a picture of the seam (`seam`: the slice
   * keeps the seam the step told, Msg `seamAt`), then of the scenes of the row it came to, which play after it
   * (views.tsx `scenesNow`).
   */
  const seamFrames = (id: string, s: S) => {
    const seam = seamPictures(seamAt(counted(s))).length;
    if (seam === 0) throw new Missed(`${id}: the step that ends act ${s.run.act - 1} tells no seam`);
    const sc = scenesOf(s);
    if (sc !== null) seen.add(`scene:${sc.id}`);
    // Act 1's close is the seam's first picture, shown whole (`scene:act1-close`; A4: no longer the won ending's).
    const shown = (k: number): string[] => (k === 0 && s.run.act === 2 ? [sceneTag("act1-close")] : []);
    for (let k = 0; k < seam + (sc?.pictures ?? 0); k++) push(k === 0 ? id : `${id}-${k + 1}`, s, [SEAM_TAG, `${SCENE_PAST_TAG}:${k}`, ...shown(k)]);
  };
  /** A page of the plan that no seam plays over: the act's first row behind him (seam.ts `seamAt`). */
  const planPage = (s: S): boolean => packObs(s).screen.view === "board" && keysOf(s, "offDuty").length === 0 && seamAt(counted(s)) === null;
  /**
   * The act a state is in, walked by `turnBy` along the best way `worth` reads (`routeBy`, read again at every stop, as
   * his health changes), sleeping at a Rest room while he is hurt, the rooms `sizedPast` names won as `won` wins them;
   * `see` frames what it wants of each state as it comes,
   * and every row's scenes are framed as `sceneFrames` frames them. Ends with the state the run left the act on, or
   * ended on, or that `until` stops at.
   */
  const walkAct = (s: S, see: (s: S) => void, worth: (s: S) => StopWorth, until: (s: S) => boolean = () => false): S => {
    const act = s.run.act;
    for (let i = 0; i < 400 && s.screen.screen !== "over" && s.run.act === act && !until(s); i++) {
      see(s);
      sceneFrames(s);
      if (inFight(s)) {
        // The frames' player answers no thing's question and may lose any room to one (2026-12-22): the walk goes on as if
        // it had won, for what it frames is the pages, not its play.
        const fought = sizedPast(s) ? null : fightOut(rested(s));
        s = fought === null || (fought.screen.screen === "over" && fought.screen.result === "lost") ? won(s) : fought;
        continue;
      }
      const o = packObs(s);
      const ends = o.screen.view === "board" ? keysOf(s, "offDuty") : [];
      if (ends.length > 0) {
        s = press(s, ends.find((k) => k.endsWith(hurtBy(s, 85) ? ":rest" : ":study")) ?? ends[0]!);
        continue;
      }
      s = press(s, choiceOf(o, o.screen.view === "board" ? routeBy(s, worth(s)) : [], true));
    }
    return s;
  };
  /** Whether his health is under that share of its most, in percent. */
  const hurtBy = (s: S, percent: number): boolean => s.run.hp * 100 < s.run.maxHp * percent;
  /** Whether a reward page offers a choice of that kind now. */
  const offers = (s: S, choice: string): boolean => {
    const o = packObs(s);
    return o.screen.view === "reward" && o.screen.choice.choice === choice;
  };

  moment("Act 1's boss", () => {
    if (atBoss === null) throw new Missed("the run on the plan never stood in Act 1's boss room");
    // The frames' player may lose him where no door can be held (2026-12-22): the page after him is framed all the same.
    const fought = fightOut(rested(atBoss));
    let s = fought.screen.screen === "over" ? won(atBoss) : fought;
    for (let i = 0; i < 6 && s.screen.screen === "reward" && !offers(s, "bossRelic"); i++) s = press(s, choiceOf(packObs(s), []));
    if (!offers(s, "bossRelic")) throw new Missed(`Act 1's boss won offers no trophies (${s.screen.screen})`);
    push(FRAME.bossTrophies, pastScenes(s));
    plans[1] = keepPlan(counted(s));
    const take = keysOf(s, "takeRelic")[0];
    if (take === undefined) throw new Missed("no trophy of Act 1's boss can be taken");
    // The rest of the room's rewards after the trophy, the last of them the step that ends the act.
    let t = press(s, take);
    for (let i = 0; i < 6 && t.screen.screen === "reward" && t.run.act === 1; i++) t = press(t, choiceOf(packObs(t), []));
    if (t.run.act !== 2) throw new Missed(`Act 1's boss room left the run in act ${t.run.act} (${t.screen.screen})`);
    seamFrames(FRAME.seam12, t);
  });
  /**
   * The runs the acts after Act 1 are walked on: Act 1's boss room entered with the plain finds
   * (`WINNING_DECK`), which has walked past no Hard room, from each of `LATER_SEEDS` in turn until
   * one plays every frame the moment asks for. A run that falls short leaves no frame: what it pushed is taken back, as
   * the run on the plan's are. The run on the plan's own deck falls in Act 2 under the variant with no held door, and it
   * walks past every Hard room of an act, whose things wait at the gate.
   */
  const laterRuns = (name: string, make: (base: S) => void) =>
    moment(name, () => {
      for (const [k, seedN] of LATER_SEEDS.entries()) {
        const mark = { out: out.length, missed: missed.length, seen: [...seen] };
        try {
          return make(enter(fight("boss"), { variant, seed: seedN, deck: WINNING_DECK }));
        } catch (e) {
          if (k === LATER_SEEDS.length - 1 || !(e instanceof Missed)) throw e;
        }
        out.length = mark.out;
        missed.length = mark.missed;
        seen.clear();
        for (const x of mark.seen) seen.add(x);
      }
    });
  // Act 2 from its start (acts.ts `atAct`), walked to its end: its plan, the Shop in Act 2, a Rest room while
  // Ruth is held, the Director's room, and the step that ends the act (`seam-2-3`).
  laterRuns("Act 2", (base) => {
    const director = BOSSES_LATER.cases.director as string;
    const t = walkAct(
      atAct(base, 2),
      (s) => {
        const o = counted(s);
        plans[2] = keepPlan(o);
        if (caseOf(s) === director) once(`encounter-${director}`, () => push(`encounter-${director}`, s));
        if (planPage(s)) once(FRAME.runAct2, () => push(FRAME.runAct2, pastScenes(s)));
        if (o.screen.view === "fence") once(FRAME.shopAct2, () => push(FRAME.shopAct2, pastScenes(s)));
        // A Rest room while Ruth is held (story 6.4): his own reading, the page the study opens, aside from the walk.
        const study = keysOf(s, "offDuty").find((k) => k.endsWith(":study"));
        if (study !== undefined && ruthHeld(o)) once(FRAME.studyHeld, () => push(FRAME.studyHeld, pastScenes(press(s, study))));
      },
      // The Shop until it is framed, a Rest room while he is hurt, and no Hard room: an act is a long walk for the
      // frames' player.
      (x) => {
        const hurt = hurtBy(x, 70);
        return (st) => ({ hard: -300, rest: hurt ? 200 : 20, shop: seen.has(FRAME.shopAct2) ? 10 : 100, stores: 30, odd: 5 })[st.kind] ?? 0;
      },
    );
    if (t.run.act !== 3) throw new Missed(`Act 2 ended on ${t.screen.screen === "over" ? `a run ${t.screen.result}` : t.screen.screen} in act ${t.run.act}`);
    for (const id of [FRAME.runAct2, FRAME.shopAct2, FRAME.studyHeld, `encounter-${director}`]) if (!seen.has(id)) throw new Missed(`Act 2 walked with no frame ${id}`);
    seamFrames(FRAME.seam23, t);
  });
  // Act 3 from its start with two Hard rooms of Act 1 walked past, their things waiting at the gate (story 6.2): its plan
  // and its rows' scenes, walked to the front gate by the way past the fewest Hard rooms of Act 3, the scene of the gate's
  // row over its fight; then the gate's fight entered from the plan as the act's first room left it, as every fight of
  // the pack is entered (`enter`), and won (`gateWon`): Day One and the end card. Entered there, the gate holds the
  // Doorman alone (A4 r3, LN696), the two things walked past waiting in its queue.
  laterRuns("Act 3", (base) => {
    const gate = BOSSES_LATER.cases.gate as string;
    let plan: S | null = null;
    const end = walkAct(
      atAct(base, 3, 2),
      (x) => {
        if (planPage(x))
          once(FRAME.runAct3, () => {
            plan = pastScenes(x);
            push(FRAME.runAct3, plan);
          });
      },
      // The way past the fewest Hard rooms (core run/map.ts `travel`: the rest of a row taken is walked past), then a
      // Rest room while he is hurt, then the rooms with no fight.
      (x) => {
        const hurt = hurtBy(x, 70);
        return (st, row) => -1000 * row.filter((y) => y.kind === "hard" && y !== st).length + (hurt && st.kind === "rest" ? 100 : 0) + (["rest", "shop", "stores"].includes(st.kind) ? 10 : 0);
      },
      (x) => caseOf(x) === gate,
    );
    if (caseOf(end) === gate) sceneFrames(end);
    if (plan === null) throw new Missed(`Act 3 walked with no frame ${FRAME.runAct3}`);
    const at = enterOn(plan, gate);
    push(FRAME.gate, at);
    const s = gateWon(at);
    if (s.screen.screen !== "over" || s.screen.result !== "won") throw new Missed(`the front gate's fight ended on ${s.screen.screen === "over" ? `a run ${s.screen.result}` : s.screen.screen}`);
    // The won run's ending (unit rooms, views.tsx `Ending`): Day One's pictures, then the video's end card, each a page
    // gone on to as a scene's pictures are (the slice's `scene`).
    push(FRAME.dayOne, s, [`${SCENE_PAST_TAG}:0`]);
    push(FRAME.endCard, s, [`${SCENE_PAST_TAG}:${endCardAt(counted(s))}`]);
  });

  // A card's raised face (shape.tsx RAISED_TAG; screens.json "Card reward": "the raised face shows wherever a card is
  // inspected"): a hand card's on the cold open, and an offered card's on the first card reward, by its drawing's uid.
  moment("a raised face", () => {
    const bare = pastScenes(newRunOf(RUN_SEED));
    const card = handOf(bare).find((h) => h.upgrade !== null);
    if (card === undefined) throw new Missed("no card of the cold open's hand can be raised");
    push(FRAME.handRaised, bare, [`${RAISED_TAG}:${uidOf(card.uid)}`]);
    const reward = out.find((f) => f.id === "reward");
    if (reward === undefined) throw new Missed("no card reward to read a raised face on");
    push(FRAME.rewardRaised, reward.save as S, [`${RAISED_TAG}:${OFFERED_UID}`]);
  });
  // The deck from the plan (screens.json "Deck view": "Every card, its raised face on a toggle, sorted"), and with the
  // toggle on.
  moment("the deck from the plan", () => {
    const run = out.find((f) => f.tags.includes(composeTag("run")));
    if (run === undefined) throw new Missed("no frame of the plan");
    push(FRAME.deckRun, run.save as S, [`drawer:${DRAWER.deck}`]);
    push(FRAME.deckRaised, run.save as S, [`drawer:${DRAWER.deck}`, DECK_RAISED_TAG]);
  });

  // Every trophy the run's game holds, on the plan, the reward and a fight (FRAME.shelfRun, shelfReward, shelfFight): the
  // bar folds what it has no room for into one chip. Regression (G2 r1 p1, the looker-screen, 2026-12-17): no frame held
  // more than six, and at 1024 by 768 a seventh pushed Settings off the window's edge.
  moment("a full shelf of trophies", () => {
    const shelf = (id: string): S => {
      const f = out.find((x) => x.id === id);
      if (f === undefined || f.save === null) throw new Missed(`no ${id} frame to fill the shelf on`);
      const x = structuredClone(f.save as S);
      x.run.relics = Object.keys(gameOf(x).content.relics) as typeof x.run.relics;
      return x;
    };
    push(FRAME.shelfRun, shelf(FRAME.runAct3));
    push(FRAME.shelfReward, shelf("reward"));
    push(FRAME.shelfFight, shelf("fight"));
  });

  // A room of four against synthesis 11's deck, turn by turn, on the real module: each of the first three turns as it opens
  // (`example-<n>`) and with its cards laid (`example-<n>-laid`), the first thing run into the open cage as it stands
  // there (`example-1-in`, whichever turn it comes in), turn 4 as it opens, then by `turnBy` to the room's end.
  moment("the worked example", () => {
    let s = enter(fight("room_173"), { variant, seed: EXAMPLE_SEED, deck: [...STARTER, ...EXAMPLE_FINDS] });
    if (thingsIn(s).length !== 4) throw new Missed(`the example's room holds ${thingsIn(s).length} things`);
    const heads = (x: S): number => cageIn(x)?.door.heads ?? 0;
    let ranIn = false;
    for (let turn = 1; turn <= 3 && inFight(s); turn++) {
      push(`example-${turn}`, s, [EXAMPLE_TAG]);
      if (!ranIn) {
        s = playBy(s, (x) => heads(x) > 0);
        if (inFight(s) && heads(s) > 0) {
          ranIn = true;
          push("example-1-in", s, [EXAMPLE_TAG]);
        }
      }
      s = playBy(s);
      if (!inFight(s)) break;
      push(`example-${turn}-laid`, s, [EXAMPLE_TAG]);
      s = press(s, bestEnd(s).payload === "hold" ? HOLD : PRESS);
    }
    if (!ranIn) throw new Missed("nothing ran into the cage in the example's first three turns");
    if (inFight(s)) push("example-4", s, [EXAMPLE_TAG]);
    s = fightOut(s);
    if (s.screen.screen === "over" && s.screen.result === "won") pushEnding(s);
  });

  // The discard pile opened from its count, on the worked example's second turn, where it holds the first turn's cards.
  moment("the discard pile opened", () => {
    const f = out.find((x) => x.id === "example-2");
    if (f === undefined || f.save === null) throw new Missed("no second turn of the worked example");
    const e = fightOf(counted(f.save as S));
    if (e === null || e.discard.length === 0) throw new Missed("the worked example's second turn has an empty discard pile");
    push("fight-discard", f.save as S, [`drawer:${DRAWER.discard}`]);
  });

  // A first cage: Surprise! twice, Put Up Bars twice and Duck in his hand, with one moth out.
  const opening = () => enterHolding(fight("catcher"), { variant, deck: STARTER }, ["Surprise!", "Surprise!", "Put Up Bars", "Put Up Bars", "Duck"]);
  // A moth run into the cage in the middle of the turn, its push over the bars: both ends offered (2.6).
  moment("a moth in the cage", () => {
    let s = opening();
    const moth = thingsIn(s)[0]!;
    s = play(play(s, "Put Up Bars"), "Surprise!", moth);
    // The Surprise! that runs it in, held where it lands: the stage walks it into the cage.
    push("run-in", s, [`${MOMENT_TAG}:${playKey(s, "Surprise!", moth)}`]);
    s = play(s, "Surprise!", moth);
    const door = cageIn(s)?.door;
    if (door === undefined || door.short === 0) throw new Missed("the cage is not short with the moth in it");
    push("cells", s, [composeTag("cells")]);
    // He holds the door: the press held where it hits him, then the next turn with the moth shut in a cell of one. Under
    // a variant with no held door (variants/no-held-door.ts, T5 r8) the pack offers no hold, and the moment is not its.
    if (door.hold === null) return;
    push("held", s, [`${MOMENT_TAG}:${HOLD}`]);
    push("held-after", press(s, HOLD));
  });
  // The bars cover the push: the door shuts on the moth, and it stays down in its own cell (2.5).
  moment("a door shut", () => {
    let s = opening();
    const moth = thingsIn(s)[0]!;
    s = play(play(play(play(s, "Put Up Bars"), "Put Up Bars"), "Surprise!", moth), "Surprise!", moth);
    if (cageIn(s)?.door.press !== "shut") throw new Missed("the bars do not cover the moth's push");
    push("shut-ready", s);
    // Held where a blow lands, in a room where one is still loose: a door shut on all there is strikes nobody, and the frame waited for good.
    const room = enterHolding(fight("drain"), { variant, deck: STARTER }, ["Put Up Bars", "Put Up Bars", "Surprise!", "Surprise!"]);
    const hands = thingsIn(room)[0]!;
    const ready = play(play(play(play(room, "Put Up Bars"), "Put Up Bars"), "Surprise!", hands), "Surprise!", hands);
    if (cageIn(ready)?.door.press !== "shut") throw new Missed("the bars do not cover the push of the hands");
    push("shut", ready, [`${MOMENT_TAG}:${PRESS}`]);
    const shut = press(s, PRESS);
    push("caged", shut, [composeTag("caged")]);
    // The same run lost from there, every turn ended with nothing played: the lost ending of a run that caged something,
    // whose report is one page and what it locked up the next (views.tsx `endingPagesOf`).
    let lost = shut;
    for (let i = 0; i < 60 && inFight(lost); i++) lost = press(lost, PRESS);
    if (lost.screen.screen === "over" && lost.screen.result === "lost") push("ending-lost-caged", lost);
  });
  // A burst: the moth run in with no bars up. Its forecast, the press held where the cage bursts, and the next turn,
  // the moth loose at half its nerve and Cornered (2.6).
  moment("a burst", () => {
    let s = opening();
    const moth = thingsIn(s)[0]!;
    s = play(play(s, "Surprise!", moth), "Surprise!", moth);
    if (cageIn(s)?.door.press !== "burst") throw new Missed("the cage is not set to burst");
    push("burst-forecast", s);
    push("burst", s, [`${MOMENT_TAG}:${PRESS}`]);
    push("burst-after", press(s, PRESS));
  });

  // Triple Dog Dare: three drawn, then a card of the hand back on top (2.2): the choice the engine waits
  // on, which keeps the hand drawn (L100).
  moment("a card back on top", () => {
    const s = enterHolding(fight("moths"), { variant, deck: [...STARTER, "triple_dog"] }, ["Triple Dog Dare", "Put Up Bars", "Duck"]);
    // Put Up Bars first: a card out this turn while the hand waits on the choice.
    const asked = play(play(s, "Put Up Bars"), "Triple Dog Dare");
    const t = press(asked, chooseKey(asked, "Duck"));
    if (fightOf(packObs(t))?.pending?.choice !== "topdeck") throw new Missed("Triple Dog Dare opened no choice");
    push("fight-choice", t);
  });
  // Clear the Shelves (2026-12-24): the cage's own choice from the hand, each card with what its name uses up.
  moment("a name to use up", () => {
    const s = enterHolding(fight("moths"), { variant, deck: [...STARTER, "clear_shelves"] }, ["Clear the Shelves", "Duck"]);
    const asked = play(s, "Clear the Shelves");
    push("fight-name", asked);
    const t = press(asked, chooseKey(asked, "Duck"));
    if ((fightOf(packObs(t))?.exhausted.length ?? 0) < 2) throw new Missed("no name was used up");
    push("fight-named", t);
  });

  // Sneak Peek: a look at the top of the draw pile, the shared look the shell draws (ui/Sort.tsx) over the fight while
  // the engine waits on it, the hand left in sight. Regression (the owner, 2026-12-20): no page drew this choice, and the
  // run waited on it for good.
  moment("a look at the pile", () => {
    const s = enterHolding(fight("moths"), { variant, deck: [...STARTER, "sneak_peek"] }, ["Sneak Peek"]);
    const t = play(s, "Sneak Peek");
    if (fightOf(packObs(t))?.pending?.choice !== "scryPlace") throw new Missed("Sneak Peek opened no look");
    push("fight-look", t);
  });

  // What two cards that draw take (as asked, 2026-12-27): the draw pile says the next turn deals fewer, and whoever is
  // loose wears the sign of a harder hit.
  moment("what a card drawn costs", () => {
    const s = enterHolding(fight("moths"), { variant, deck: [...STARTER, "sneak_peek", "musical_chairs"] }, ["Sneak Peek", "Nowhere to Hide"]);
    let t = play(play(s, "Nowhere to Hide"), "Sneak Peek");
    if (fightOf(packObs(t))?.pending?.choice === "scryPlace") t = press(t, asKey(packObs(t).legal[0]!.key));
    if (cageIn(t)?.fewer === undefined || cageIn(t)?.things.every((x) => x.riled === undefined) !== false) throw new Missed("neither card took anything");
    push("fight-owes", t);
  });

  // A dare open (6): Last to Leave's ten bars and its bet, with its forfeit and its pay by his plate.
  moment("a dare", () => {
    const s = enterHolding(fight("moths"), { variant, deck: [...STARTER, "last_to_leave"] }, ["Last to Leave"]);
    push("dare", play(s, "Last to Leave"));
  });

  // Hype and the turn's Loud (2.9, 3.2, 8.2): Trending's Hype, then Hype Man's big Loud on the speaker, in a deck that
  // holds Worth the Hype, which reads the one, and Echo, which reads the other. The cage shows each count only in a deck with a
  // card that reads it (words.ts `hypeShown`, `noiseUsable`), and Hello, Everybody! is under the big line since T5 r9.
  moment("Hype and the turn's Loud", () => {
    const s = enterHolding(fight("moths"), { variant, deck: [...STARTER, "turn_it_up", "hype_man", "air_horn", "unboxing"] }, ["Trending", "Hype Man", "Echo"]);
    const t = play(play(s, "Trending"), "Hype Man");
    const cage = cageIn(t);
    if (cage?.hype === null || cage?.noise === null || (cage?.noise ?? 0) === 0) throw new Missed("Hype or the turn's Loud is not shown");
    push("hype-noise", t);
  });

  // The cage's marks and Starstruck (8.5; ask T4-cage-marks): two that hide in the Quiet Room, a thing
  // Jumpy by Creepy Mask, one holding Prize Nobody Asked For, one Starstruck by Selfie. Each card by its name as the
  // pool gives it (ask A3-card-renames: A Prize Nobody Asked For is Prize Nobody Asked For since A3 r1).
  moment("the marks", () => {
    const deck: KindKey[] = ["creepy_mask", "prize", "selfie", "duck", "put_up_bars", "surprise"];
    const [mask, prize, selfie] = (["creepy_mask", "prize", "selfie"] as const).map((k) => KINDS[k].name);
    let s = enterHolding(fight("a2_quiet_room"), { variant, deck }, [mask!, prize!, selfie!]);
    const shown = (cageIn(s)?.things ?? []).filter((x) => !x.marks.some((m) => m.id === "hiding")).map((x) => x.uid);
    const [a, b, c] = [shown[0], shown[1] ?? shown[0], shown[2] ?? shown[1] ?? shown[0]];
    if (a === undefined) throw new Missed("every thing in the Quiet Room hides");
    // The prize first: a thing Jumpy hears its noise twice, and the first in may bring another.
    s = play(play(play(s, prize!, b!), mask!, a), selfie!, c!);
    const marks = new Set((cageIn(s)?.things ?? []).flatMap((x) => x.marks.map((m) => m.id)));
    if (!["spooked", "prize", "hiding"].every((m) => marks.has(m as "spooked"))) throw new Missed(`the marks shown are ${[...marks].join(", ")}`);
    push("marks", s);
  });

  // A pick (T3-noise-count (3)): A Hundred Days held with a moth in the cage, its pick on the thing it would shut; Last One
  // In held with a moth at half its nerve, its pick on the thing it would run in.
  moment("A Hundred Days' pick", () => {
    let s = enterHolding(fight("catcher"), { variant, deck: ["hundred_days", "surprise", "surprise", "surprise", "put_up_bars", "duck"] }, ["A Hundred Days", "Surprise!", "Surprise!"]);
    const moth = thingsIn(s)[0]!;
    s = play(play(s, "Surprise!", moth), "Surprise!", moth);
    if (cageIn(s)?.picks.lockOne !== moth) throw new Missed("A Hundred Days picks no moth in the cage");
    push("pick-hundred", s, [`${AIM_TAG}:${cardIn(s, "A Hundred Days")}`]);
  });
  moment("Last One In's pick", () => {
    let s = enterHolding(fight("catcher"), { variant, deck: ["last_one", "surprise", "surprise", "put_up_bars", "duck"] }, ["Last One In", "Surprise!"]);
    const moth = thingsIn(s)[0]!;
    s = play(s, "Surprise!", moth);
    if (cageIn(s)?.picks.runNow !== moth) throw new Missed("Last One In picks no moth halfway to breaking");
    push("pick-last-one", s, [`${AIM_TAG}:${cardIn(s, "Last One In")}`]);
  });

  // The three cards of 2026-12-24, each in a hand where it has something to do, in a deck that holds all three (asked for so,
  // the same day): one thing left to break by just what Got Your Nose! does; one in the cage with no bars up and a large one
  // loose, for Tug of War; and one in the cage, a large one loose and bars to come, for Switcheroo.
  const threeNew: KindKey[] = [...STARTER, "got_your_nose", "tug_of_war", "switcheroo"];
  const [nose, tug, switcheroo] = (["got_your_nose", "tug_of_war", "switcheroo"] as const).map((k) => KINDS[k].name) as [string, string, string];
  moment(nose, () => {
    // Three lizards that break at 10: the noise of two cards leaves the first just the 5 that this one has.
    const hello = KINDS["hello"].name;
    let s = enterHolding(fight("change"), { variant, deck: threeNew }, [nose, hello, "Surprise!"], 4);
    const [at, other] = thingsIn(s) as [number, number];
    s = play(play(s, hello), "Surprise!", other);
    if (engine.observe(s).turn?.previews[playKey(s, nose, at)]?.back !== true) throw new Missed(`${nose} would not come back`);
    push("card-got-your-nose", s);
  });
  for (const [name, id, other] of [[tug, "card-tug-of-war", "Surprise!"], [switcheroo, "card-switcheroo", "Put Up Bars"]] as const)
    moment(name, () => {
      let s = enterHolding(fight("room_1048"), { variant, deck: threeNew }, [name, "Surprise!", "Surprise!", other]);
      const [large, small] = thingsIn(s) as [number, number];
      for (let i = 0; i < 2 && cageIn(s)?.things.find((x) => x.uid === small)?.inCage === false; i++) s = play(s, "Surprise!", small);
      if (name === tug ? cageIn(s)?.door.short === 0 : engine.observe(s).turn?.previews[playKey(s, name, large)]?.swaps?.out !== small) throw new Missed(`${name} has nothing to do`);
      push(id, s);
    });
  // And Switcheroo at a boss alone, with nobody in the cage: his bars are up and he is in there himself, so the cage stands over him.
  moment("he hides in the cage", () => {
    let s = enterHolding(fight("boss_2006"), { variant, deck: threeNew }, [switcheroo, "Put Up Bars", "Duck"]);
    for (const name of ["Put Up Bars", switcheroo]) s = play(s, name);
    if (cageIn(s)?.heHides !== true) throw new Missed("he is not in the cage");
    push("card-switcheroo-hides", s);
  });

  // The three of the door (2026-12-24), as those above: his bars go up in the first turn, and in the second small scares run the
  // little ones in, with the card in his hand. One waits behind bars that hold, for Foot in the Door; two push harder together
  // than his bars, and each alone does not, for Traffic Jam; and one pushes harder than his bars with others loose, for Stampede.
  const doorThree: KindKey[] = [...STARTER, "foot_in_the_door", "traffic_jam", "stampede"];
  const DOORS = [["foot_in_the_door", "card-foot-in-the-door", 1, 2], ["traffic_jam", "card-traffic-jam", 2, 1], ["stampede", "card-stampede", 1, 0]] as const;
  for (const [key, id, inside, walls] of DOORS)
    moment(KINDS[key].name, () => {
      const name = KINDS[key].name, hello = KINDS["hello"].name, holds = (s: S, n: string) => namesOf(s).filter((h) => h === n).length;
      for (let n = 1; n < 400; n++) {
        let s = enter(fight("room_1048"), { variant, seed: n, deck: doorThree });
        if (holds(s, name) > 0 || holds(s, "Put Up Bars") < walls) continue;
        for (let i = 0; i < walls; i++) s = play(s, "Put Up Bars");
        s = press(s, PRESS);
        const caged = () => cageIn(s)!.things.filter((x) => x.inCage).length;
        const little = () => cageIn(s)!.things.filter((x) => !x.inCage && x.nerve < 20).sort((x, y) => y.fright - x.fright)[0];
        if (!inFight(s) || holds(s, name) === 0) continue;
        if (inside > 1 && holds(s, hello) > 0) s = play(s, hello);
        while (caged() < inside && little() !== undefined && holds(s, "Surprise!") > 0) s = play(s, "Surprise!", little()!.uid);
        const [loose, short, then] = [little() !== undefined, cageIn(s)!.door.short, engine.observe(s).turn?.previews[playKey(s, name)]];
        const does = key === "foot_in_the_door" ? short === 0 && loose : key === "traffic_jam" ? short > 0 && (then?.push ?? short) <= cageIn(s)!.bars : short > 0 && loose;
        if (caged() === inside && does) return push(id, s);
      }
      throw new Missed(`${name} has nothing to do`);
    });

  // The two large ones (2026-12-24): Group Photo once two doors have shut and somebody is loose still, You Won a House! in a
  // first hand, and the fight after it: who moved out stands in the row, and of the better card one is in the cage already.
  const [photo, house] = [KINDS["group_photo"].name, KINDS["house"].name];
  moment(photo, () => {
    const deck: KindKey[] = [...STARTER, "group_photo", "surprise", "surprise", "put_up_bars"];
    for (let n = 1; n < 200; n++) {
      let s = enter(fight("showers"), { variant, seed: n, deck });
      for (let t = 0; t < 6 && inFight(s); t++) {
        // Where nobody has the door in his hand: they are in the cage once it is down, and push.
        const then = namesOf(s).includes(photo) ? engine.observe(s).turn?.previews[`play:${cardIn(s, photo)}`] : undefined;
        if ((then?.returns?.length ?? 0) > 1 && then!.push > 0 && (cageIn(s)?.pays.shut.length ?? 0) > 1 && cageIn(s)!.things.some((x) => !x.inCage)) return push("card-group-photo", s);
        s = turnBy(s);
      }
    }
    throw new Missed(`${photo} has nobody to bring back`);
  });
  moment(house, () => push("card-house", enterHolding(fight("third_chair"), { variant, deck: [...STARTER, "house"] }, [house])));
  moment(`the fight after ${house}`, () => push("moved-in", enter(fight("chairs"), { variant, seed: RUN_SEED, housed: [{ enemy: "beast_captain" }, { enemy: "beast_hands", caged: true }] })));

  // His block between fights with a cell of a hundred days (synthesis 5): The Tenant run in and shut by A Hundred Days,
  // the room cleared, its card taken, and the plan with his block on it.
  moment("a hundred days on his block", () => {
    let s = enterHolding(fight("tenant"), { variant, deck: ["hundred_days", "surprise", "surprise", "found_you", "put_up_bars", "duck"] }, ["A Hundred Days", "Surprise!", "Found You!"]);
    const thing = thingsIn(s)[0]!;
    s = playBy(s, (x) => (cageIn(x)?.things.some((t) => t.inCage) ?? false) || !inFight(x));
    // What `playBy` left of the hand's scares, one at a time, until the thing is in the cage.
    const caught = (x: S): boolean => cageIn(x)?.things.some((t) => t.uid === thing && t.inCage) ?? false;
    for (const name of ["Surprise!", "Surprise!", "Found You!"]) if (!caught(s) && handOf(s).some((h) => h.name === name)) s = play(s, name, thing);
    s = play(s, "A Hundred Days");
    for (let i = 0; i < 4 && s.screen.screen === "reward"; i++) s = press(s, choiceOf(packObs(s), []));
    if (s.screen.screen !== "board" || !(s.run.mech?.[CAGE] as { cells?: { hundred: boolean }[] } | undefined)?.cells?.some((c) => c.hundred)) throw new Missed(`A Hundred Days' cell is not on his block (${s.screen.screen})`);
    push("block-hundred", pastScenes(s));
  });

  // A move that cuts the bars (2.7, 13.1 `cut`): SCP-106's first, shown over bars put up in an empty cage. (The night
  // guard's second until 2026-12-22, when his cut came to answer a run-in.)
  moment("a cut of the bars", () => {
    const s = enterLater(fight("a2_rot"), variant);
    if (!cuts(s)) throw new Missed("SCP-106 showed no cut");
    push("bars-cut", playBy(s, (x) => (cageIn(x)?.bars ?? 0) > 0 || (cageIn(x)?.things.some((t) => t.inCage) ?? false)));
  });

  // The Grey Man's room, his first turn (his line is the dress's caption), and his second, his count on.
  moment("the boss", () => {
    let s = enter(fight("boss"), { variant, seed: RUN_SEED });
    push("boss", s, [composeTag("boss")]);
    s = turnBy(s);
    if (!inFight(s)) throw new Missed("the Grey Man's room ended in a turn");
    push("boss-2", s);
  });

  // A Thousand Eyes, the Hard fight of the composed screens, its first turn laid: the moth run in beside the eyes.
  moment("the eyes", () => {
    const s = playBy(enter(fight("eyes"), { variant, seed: RUN_SEED }));
    push("eyes-laid", s, [composeTag("eyes")]);
  });

  // Hard: the first hand that holds Dead Air, Hard's junk, which does nothing, where the player first meets it.
  moment("the opening on Hard", () => {
    let s = pastScenes(newRunOf(RUN_SEED, "hard"));
    const junk = (x: S) => handOf(x).some((h) => h.card === game.content.hardJunk);
    for (let i = 0; i < 4 && inFight(s) && !junk(s); i++) s = turnBy(s);
    if (!junk(s)) throw new Missed("Dead Air never reached the hand");
    push("fight-hard", s);
  });

  // A hand of nine, and a hand of seven with long names (ask T3-hand-fan; table.tsx's spines): the hand is five a turn
  // and grows by cards that draw (2.2), so each is the first hand with the rest of a larger deck put in it, as the
  // client template's fan frame is made.
  moment("a hand of nine", () => push("fight-hand-9", withHand(enter(fight("moths"), { variant, seed: RUN_SEED, deck: [...STARTER, ...HAND_NINE] }), 9)));
  moment("a hand of seven", () => push("fight-hand-7", withHand(enter(fight("moths"), { variant, seed: RUN_SEED, deck: [...HAND_SEVEN, ...STARTER] }), 7)));

  // Every fight of the pack, by act: its first turn, entered from a new run. The wiring check holds each to a frame
  // tagged with its id. The eight the simulation measures, which hold every kind of thing between them, also with his
  // first scare held where it lands (page.ts MOMENT_TAG) at each motion level: the frames the staging question reads.
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const c of cases)
    moment(`fight ${c.id}`, () => {
      // A later act's fight in that act (acts.ts `atAct`), on the day of its own row, so its page reads its act and no
      // seam; one frame a fight, the Act 2 walk's of the Director's room where it made one.
      if (!out.some((f) => f.id === `encounter-${c.id}`)) push(`encounter-${c.id}`, c.act === 1 ? enter(c, { variant, seed: RUN_SEED }) : enterLater(c, variant));
      if (!(FIGHT_KEYS as readonly string[]).some((k) => fightId(k as FightKey) === c.id)) return;
      // The first hand from the run's seed on that holds a Surprise!, the starter's scare.
      const s = enterHolding(c, { variant }, ["Surprise!"], RUN_SEED);
      const scare = packObs(s).legal.find((l) => l.action.t === "play" && l.action.target !== null);
      if (scare === undefined) throw new Missed(`no card aims at a thing on ${c.id}'s first turn`);
      for (const level of ["light", "off", "lively"]) push(`encounter-${c.id}-scare-${level}`, s, [STAGING_TAG, `${MOMENT_TAG}:${scare.key}`, `${MOTION_TAG}:${level}`]);
    });

  // A room with the fallen on its floor (LN203 to LN208): the first fight frame at rest whose room holds some, so a frame
  // shows them and their tooltips. The data is the client's (games/beast/art/fallen.ts), read through the observation.
  moment("the fallen", () => {
    const at = out.find((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|aim|staging)/.test(t)) && (counted(f.save as S).fallen?.length ?? 0) > 0);
    if (at === undefined) throw new Missed("no fight frame's room holds fallen staff");
    (at.tags as string[]).push(FALLEN_TAG);
  });

  // G2: the cover's past videos and the Site's book (history.tsx), on a device that has played the frames' own finished
  // runs, oldest first (history.tsx `historyOf`; Msg `history`): one video a run, the one of three acts opened, with the
  // plans of Acts 1 and 2 as the walks left them (on seed 2, both, so its first act's plan is the run on the plan's).
  const kept = [plans[1], plans[2]].filter((p): p is KeptPlan => p !== null && p !== undefined);
  const ended: Finished[] = ["ending-lost", "ending-lost-caged", "ending-won", FRAME.dayOne].flatMap((id) => out.filter((f) => f.id === id).map((f) => (id === FRAME.dayOne ? { state: f.save as S, plans: kept } : (f.save as S))));
  let history: History = NO_HISTORY;
  moment("the past videos and the Site's book", () => {
    try {
      history = historyOf(ended);
    } catch (e) {
      throw new Missed(e instanceof Error ? e.message : String(e));
    }
    if (history.videos.length === 0) throw new Missed(`a device that played ${ended.length} runs keeps no video`);
    if (history.book.length === 0) throw new Missed("a device whose runs shut things in keeps no page of the Site's book");
    out.push(
      { id: FRAME.videos, tags: [`drawer:${DRAWER.videos}`, HISTORY_TAG], save: null },
      { id: FRAME.video, tags: [`drawer:${DRAWER.videos}`, HISTORY_TAG, `${VIDEO_TAG}:${history.videos.length - 1}`], save: null },
      { id: FRAME.book, tags: [`drawer:${DRAWER.book}`, HISTORY_TAG], save: null },
    );
  });

  // His sponsors (deals.tsx; 2026-12-22), as a player who has won on Hard meets them: the contracts before a run,
  // a run that plays one, its lost ending, and the end card of a run won on Hard under another; and the lost ending of a
  // run that came as far as the front gate, with the first contract it brought him.
  moment("the sponsors", () => {
    const named = (id: string) => dealsOf(game).find((d) => d.id === id);
    const [first, second] = [named("enormous-trousers"), named("same-again-porridge")];
    if (first === undefined) return;
    push("ending-lost-contract", stateUnder(game, lostAtGate(variant), variant, "hard"), [FRESH_DEAL_TAG]);
    out.push({ id: "new-run-deals", tags: ["page:newRun", DEALS_TAG], save: null });
    const opened = pastScenes(engine.newRun({ seed: RUN_SEED, difficulty: "hard", variant: first.tuning }, engine.profiles.fresh));
    push("fight-deal", opened);
    push("fight-deal-deck", opened, ["drawer:deck"]);
    // Two of a hand of a whole deck played, so its places and its count are read part full; and under the deal that loses
    // a found card, the hand after one is gone, its starters marked.
    push("fight-deal-played", play(play(enter(fight("moths"), { variant: first.tuning, seed: RUN_SEED, difficulty: "hard" }), "Put Up Bars"), "Put Up Bars"));
    if (second !== undefined) push("fight-deal-better", play(enterHolding(fight("moths"), { variant: second.tuning, difficulty: "hard", deck: [...STARTER, "bump"] }, ["Bump in the Night", "Duck"]), "Bump in the Night"));
    // The deal that holds one card, as far in as Buffering may be the next: its odds stand where the free cards are counted.
    const holds = named("one-more-crisp");
    if (holds !== undefined) {
      const next = (s: S): S => {
        const l = packObs(s).legal.find((x) => x.action.t === "play");
        return l === undefined ? s : press(s, asKey(l.key));
      };
      let s = enter(fight("moths"), { variant: holds.tuning, seed: RUN_SEED, difficulty: "hard" });
      for (let i = 0; i < CRISP.safe && (cageIn(s)?.next?.stops ?? 0) === 0; i++) s = next(s);
      push("fight-deal-one", s);
    }
    // The deal with the longest name, which the lost page's one button says.
    const longest = dealsOf(game).reduce((a, b) => (b.name.length > a.name.length ? b : a));
    for (const [from, id, deal, tags] of [["ending-lost", "ending-lost-deal", longest, []], [FRAME.endCard, "ending-won-deals", second ?? first, [DEALS_TAG]]] as const) {
      const f = out.find((x) => x.id === from);
      if (f === undefined) throw new Missed(`no frame ${from} to draw under a deal`);
      out.push({ id, tags: [...f.tags, ...tags], save: stateUnder(game, f.save as S, deal.tuning, "hard") });
    }
  });

  for (const name of COMPOSED) if (!out.some((f) => f.tags.includes(composeTag(name as Composed)))) missed.push(`compose:${name}: no frame`);
  return { frames: out, missed, history };
}

/** Whether a thing of the room shows a cut of the bars now. */
function cuts(s: S): boolean {
  return (fightOf(packObs(s))?.enemies ?? []).some((x) => x.intent?.parts.some((p) => p.part === "mech" && p.ev === "cut") === true);
}

/**
 * The frames' choice off a fight: the next stop of `route`, a trophy before a card (the best card of `PICKS`, or with
 * `picky` only a card of `PICKS`, the deck kept lean), the shop left, the first card studied.
 */
function choiceOf(o: Observation, route: readonly string[], picky = false): ActionKey {
  const by = (t: string) => o.legal.find((l) => l.action.t === t);
  const travel = o.legal.find((l) => l.action.t === "travel" && route.includes(l.action.stop)) ?? by("travel");
  const cards = o.legal.filter((l) => l.action.t === "takeCard" && (!picky || PICKS.includes(l.action.card as CardId)));
  const rank = (l: (typeof cards)[number]) => {
    const i = PICKS.indexOf(String(l.action.t === "takeCard" ? l.action.card : "") as CardId);
    return i < 0 ? PICKS.length : i;
  };
  const card = [...cards].sort((a, b) => rank(a) - rank(b))[0];
  const pick = { board: travel, reward: by("takeRelic") ?? card ?? by("leaveRelic") ?? by("skipCard"), fence: by("leaveFence"), study: by("upgrade") ?? by("finishStudy") }[o.screen.view as string] ?? o.legal[0];
  if (pick === undefined) throw new Missed(`nothing to do on ${o.screen.view}`);
  return asKey(pick.key);
}

/** The cards the frames' player takes from a reward, best first: bars, Block, then the hardest scares. */
const PICKS: readonly CardId[] = (["take_cover", "found_you", "jump_scare", "lean_on_it", "hold_still"] as const).map((k) => kindId(k));

/** Lost: the opening, every turn ended with nothing played until he falls. */
export function endingLost(variant: string | null): S {
  let s = pastScenes(engine.newRun({ seed: RUN_SEED, difficulty: "regular", variant }, engine.profiles.fresh));
  for (let i = 0; i < 40 && inFight(s); i++) s = press(s, PRESS);
  if (s.screen.screen !== "over" || s.screen.result !== "lost") throw new Missed("he never fell");
  return s;
}

/**
 * `s` (on its act's plan) stood on a stop of the row before the act's last fight and gone on to it as the core travels,
 * so the run's day is the last row's, past the act's seam.
 */
function atLastStop(s: S): S {
  const out = structuredClone(pastScenes(s));
  const map = out.run.map;
  const to = map?.stops.find((x) => x.kind === LAST_STOP);
  const from = to === undefined ? undefined : map!.stops.find((x) => x.to.includes(to.id));
  if (to === undefined || from === undefined) throw new Missed(`act ${out.run.act}'s plan has no way to its last fight`);
  delete map!.scenes;
  map!.at = from.id;
  map!.taken.push(from.id);
  out.run.day = to.row + 1;
  out.screen = { screen: "board" };
  travel({ game: played(out), state: out, log: createLog(false) }, to.id);
  return out;
}

/**
 * The front gate: SCP-173's room, with its three moths, played out by `turnBy` with a deck of plain finds that put bars up
 * and give Block, its cells kept; then the run moved to Act 3 (acts.ts `atAct`) and on to the gate from the row before it.
 */
function atGate(variant: string | null): S {
  const room = fightOut(enter(fight("room_173"), { variant, seed: RUN_SEED, deck: WINNING_DECK }));
  if (room.screen.screen !== "reward") throw new Missed(`SCP-173's room ended on ${room.screen.screen}`);
  return atLastStop(atAct(room, 3));
}

/** Lost in Act 3: the front gate, every turn ended with nothing played until he falls. */
export function lostAtGate(variant: string | null): S {
  let s = pastScenes(atGate(variant));
  for (let i = 0; i < 40 && inFight(s); i++) s = press(s, PRESS);
  if (s.screen.screen !== "over" || s.screen.result !== "lost") throw new Missed("he never fell at the front gate");
  return s;
}

/** Won: the front gate, won as the core closes a won fight (`gateWon`). */
export function endingWon(variant: string | null): S {
  const s = gateWon(atGate(variant));
  if (s.screen.screen !== "over" || s.screen.result !== "won") throw new Missed(`the front gate ended on ${s.screen.screen}`);
  return s;
}

/** The core's row of the middle room (synthesis 12.6: `through` 5), from which the plan is composed. */
const MIDDLE_ROW = 5;

/** The uid the reward page draws its first offered card under (views.tsx `RewardPage`: an offer's cards from 1000). */
const OFFERED_UID = 1000;

/**
 * The page of a won ending that is the video's end card, counted from 0 as the slice's `scene` goes on through them
 * (views.tsx `endingPagesOf`: Day One's pictures, each its captions, then the card).
 */
function endCardAt(o: BeastObs): number {
  const at = endingPagesOf(o).findIndex((p) => p.card === true);
  if (at < 0) throw new Missed("the won ending has no end card");
  return at;
}

/**
 * Long names on top of the starter: the hand's first seven are these four and three of the starter. The longest names
 * the fight's word rule allows, four words (the walker's `wordsProblems`: no block of five words at rest). The pool's two
 * names of five words, Never Seen Anything Like It and A Prize Nobody Asked For, stood here through round 10 and failed
 * this frame at 1440 by 900 in every drawing loop, the stage's end among them; the names are the gameplay lane's (ask
 * T7-name-five, open; LN402), so the frame holds the hand's fit and the ask holds the names (T7 r11, 2026-12-15).
 */
const HAND_SEVEN: readonly KindKey[] = ["crowd_wild", "mixed_company", "bump", "crowd_barrier"];

/** Seven plain finds, one of each, on top of the starter: a deck of seventeen. */
const HAND_NINE: readonly KindKey[] = ["found_you", "steel_bars", "take_cover", "read_rules", "lights_out", "lean_on_it", "last_to_leave"];

/** A deck that wins the rooms the frames need won by `turnBy`: bars a cycle past the push, Block, and hard scares. */
const WINNING_DECK: readonly KindKey[] = [...STARTER, "steel_bars", "steel_bars", "steel_bars", "steel_bars", "take_cover", "take_cover", "take_cover", "found_you", "found_you", "jump_scare"];

/**
 * A state whose fight's hand holds `n` cards: the deck's, in its order, every other pile empty (the client template's
 * `withHand`). A frame of a hand larger than a turn deals.
 */
function withHand(s: S, n: number): S {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = Object.values(out.run.deck as unknown as Record<number, { readonly uid: number }>);
  if (deck.length < n) throw new Missed(`a deck of ${deck.length} cannot fill a hand of ${n}`);
  const piles = out.screen.enc.piles;
  piles.hand = deck.slice(0, n).map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = deck.slice(n).map((c) => c.uid as never);
  piles.window = [];
  piles.discard = [];
  return out;
}

/** What each kind of room is worth to the frames' route: the pages between fights first, one Hard room, the unknown a little. */
const ROUTE_WORTH: Readonly<Record<string, number>> = { shop: 40, stores: 30, hard: 25, rest: 20, odd: 5 };

/** The route from where the run stands to the act's last fight that meets the most kinds of room, each counted once, with one Hard room at most. */
function routeOf(s: S): readonly string[] {
  const map = s.run.map;
  if (map === undefined || map.at === null) return [];
  const stops = new Map(map.stops.map((x) => [x.id, x]));
  let best: { path: string[]; worth: number } = { path: [], worth: -Infinity };
  const walk = (id: string, path: readonly string[], kinds: ReadonlySet<string>, worth: number) => {
    const st = stops.get(id);
    if (st === undefined) return;
    const k = st.kind;
    const add = k === "hard" && kinds.has("hard") ? -50 : kinds.has(k) ? 0 : (ROUTE_WORTH[k] ?? 0);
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

/** What a stop on a way is worth to a walk of the frames' (`routeBy`), beside the other stops of its row. */
type StopWorth = (stop: { readonly kind: string }, row: readonly { readonly kind: string }[]) => number;

/** The way from where the run stands to the act's last fight whose stops are worth most together, by `worth`. */
function routeBy(s: S, worth: StopWorth): readonly string[] {
  const map = s.run.map;
  if (map === undefined || map.at === null) return [];
  const stops = new Map(map.stops.map((x) => [x.id, x]));
  let best: { path: string[]; worth: number } = { path: [], worth: -Infinity };
  const walk = (id: string, path: readonly string[], sum: number) => {
    const st = stops.get(id);
    if (st === undefined) return;
    const here = path.length === 0 ? 0 : worth(st, map.stops.filter((x) => x.row === st.row));
    const next = [...path, id];
    if (st.to.length === 0) {
      if (sum + here > best.worth) best = { path: next, worth: sum + here };
      return;
    }
    for (const t of st.to) walk(t, next, sum + here);
  };
  walk(map.at, [], 0);
  return best.path;
}

/** A stop of the plan as a route reads it: its kind and the stops of the next row it leads to. */
type Stop = { readonly kind: string; readonly to: readonly string[] };

/** The way from where the run stands to the nearest stop that `goal` takes, or none. */
function routeTo(s: S, goal: (stop: Stop) => boolean): readonly string[] {
  const map = s.run.map;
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

/**
 * The scripted frames by variant, made once a page: every reader of `__yard.frames()` gets the same list. Beside them,
 * the history a device that played their finished runs keeps, which `place` puts on the cover's frames (`history`).
 */
const made = new Map<string | null, ReturnType<typeof script>>();
/** The variant whose frames the page asked for last: the frames it places are of it (the page plays one variant). */
let asked: string | null = null;

function madeFor(variant: string | null): ReturnType<typeof script> {
  const have = made.get(variant);
  if (have !== undefined) return have;
  const s = script(variant);
  made.set(variant, s);
  return s;
}

/** Hands the page frames made elsewhere: a page test's, made once in a run of the tests (test/scripted.ts). */
export const handFrames = (variant: string | null, s: ReturnType<typeof script>): void => void made.set(variant, s);

/** A tag's value (`name:<value>`), or undefined where no tag names it. */
const tagOf = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

export const frames: FrameSource<Shape> = {
  scripted: (variant) => {
    asked = variant ?? null;
    return madeFor(asked).frames;
  },
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`), the page of contracts (`page:newRun`), the intro and a moment itself;
  // `rest:<n>` opens the rest page a Rest stop that healed n opens; `scene-past:<k>` goes on from k pictures of the scenes
  // the run plays; `aim:<uid>` picks a hand card up, as a click on it does. G2 (shape.tsx): `seam` keeps the seam that
  // began the act, before the pictures are gone on from; `deck-raised` turns the deck drawer's toggle on; `history` puts
  // on the page the history a device that played the frames' finished runs keeps, and `video:<n>` opens one of its
  // videos; `raised:<uid>` opens the raised face of the card drawn under that uid (raised.tsx `openRaised`, the page's
  // own and no slice's), and a frame without it shuts any left open; `removing` opens his deck over the Shop (LN539).
  place: (tags, send) => {
    const raised = tagOf(tags, RAISED_TAG);
    openRaised(raised === undefined ? null : Number(raised));
    const local = (msg: Msg) => send({ kind: "local", msg });
    if (tags.includes(SEAM_TAG)) local({ t: "seamAt" });
    const rest = tagOf(tags, REST_TAG);
    if (rest !== undefined) local({ t: "rested", heal: Number(rest) });
    for (let k = Number(tagOf(tags, SCENE_PAST_TAG) ?? 0); k > 0; k--) local({ t: "scene" });
    const aim = tagOf(tags, AIM_TAG);
    if (aim !== undefined) local({ t: "aim", card: Number(aim) });
    if (tags.includes(DECK_RAISED_TAG)) local({ t: "raised" });
    if (tags.includes(REMOVING_TAG)) local({ t: "removing", open: true });
    if (tags.includes(HISTORY_TAG)) local({ t: "history", history: madeFor(asked).history });
    const video = tagOf(tags, VIDEO_TAG);
    if (video !== undefined) local({ t: "video", n: Number(video) });
  },
};
