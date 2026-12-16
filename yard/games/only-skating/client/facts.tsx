// Only Skating's facts and frames (packages/shell/src/game.ts `FactsTable`, `FrameSource`; the contract is shape.tsx, the
// plan run/results/T7/r1/p0/architect.md, unit "frames").
//
// The facts say what a page shows that the DOM does not: the words at rest each kind of page may hold (the fight's is
// the owner's, never the game's), every number the screen draws by the field its `data-value-of` names (shape.tsx
// `VALUE`, and the shell's `valueField` for a figure's plate), where each card a claim can name is, who the fight's
// picture shows doing what, and the scenes the run plays now.
//
// The frames are states the graphics loop draws before anyone plays. Each is played through the client's engine by its
// own keys from a new run, or from a new run put into one of the pack's fights by core's `startEncounter`, as the run's
// map enters a fight. A moment that needs cards the starter lacks enters its fight with a deck of five, so the first
// hand deals every card of it; section 9's fight alone plants each turn's hand, as the game's own test of it does
// (test/example.test.ts). A moment the script cannot reach is left out and named in `script(...).missed`; the client's
// test fails on any.

import type { CaseDef, EncounterView, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { cardId, caseId, createLog, gameForRun, newRun, observe, relicId, seed, startEncounter } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { cuesOf, introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import type { Debt, DebtRun } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { CREDITS } from "./credits.ts";
import { engine } from "./engine.tsx";
import { INTRO } from "./intro.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, END, FIG, HUB, VALUE, composeTag, mechOf, offerOf, partyOfMark, readEnd, readHub } from "./shape.tsx";
import { seamFromContent } from "./slice.tsx";
import { intentOf } from "./table.tsx";

/** `rest:<n>`: the rest page a rest of n health opens (views.tsx's own page, which the step to it opens). */
export const RESTED_TAG = "rest";
/** `scene:<n>`: a frame of a scene the run plays, with n of its pictures gone on from (views.tsx `over`). */
export const SCENE_TAG = "scene";
/** `seam:<act>`: a frame of the seam after act n, its pictures over the page the step came to (slice.tsx `seamFromContent`). */
export const SEAM_TAG = "seam";
/** `aim:<uid>`: a hand card picked up by a click, waiting for its foe (Pressure Flip, Carve). */
export const AIM_TAG = "aim";

// ---- the facts ---------------------------------------------------------------------------------------------------------

/** A status map with its zeros left out: a count of 0 is not held. */
const held = (s: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries(Object.entries(s).filter(([, n]) => n !== 0));

export const facts: FactsTable<Shape> = {
  // The title holds the manifest's title and its hook (54 words as game.json has it on 2026-12-14) and the title's
  // controls; the new-run page the shell's words and its notice about recording (delve measured 28 to 29 on the same
  // page). The rest are the pages as built on 2026-12-14, counted on their markup at 1440 by 900 (cards, tooltips and
  // words for a screen reader left out), with about a tenth over: the map 12, and 44 with the gods' offer open beside it;
  // a reward 38, the opening stash 58 and a hard fight's part 29; a Rest with its offer 56 and its page once rested 61;
  // the Shop 21 and the fix 6; an ending 2. The gods' offer is most of each heavy page: its caption (the gods' line, about
  // 20 words) and a line for each gift. To be read again on the first `pnpm gfx` run's words at rest.
  budgets: { title: 64, newRun: 30, run: 48, reward: 64, service: 30, rest: 68, ending: 20 },
  // What a play paid in Energy, read from the step's own pay (core emits it first, and only for a cost above 0): the
  // hand's cost mark says what the play pays, and Ask Them pays 0 and then gains 2, which an Energy read before against
  // after would call a cost of -2 (the claim tests in test/pages.test.tsx and test/frame-claims.test.tsx hold it).
  paid: (field, log) => {
    if (field !== VALUE.energy) return undefined;
    for (const cue of cuesOf(log)) if (cue.t === "event" && cue.event.e === "energy") return Math.max(0, -cue.event.delta);
    return 0;
  },
  // Every number a page draws, by its field. The run bar's on every page of a run (health, coin, deck, the debts it
  // shows as cracks); a fight's plates (her health and Block, each foe's health and Block) and counters (Energy, the
  // piles); the line under her feet (its count, its spin in degrees, Ridden, Hold left, the sand) and what it lands
  // for on each foe it can land on (the line's own `lands`, promise 3); the rest's heal.
  truth: (o) => {
    const run = o.run;
    const t: Record<string, number> = {
      [valueField.hp(FIG.hero)]: run.hp,
      [valueField.maxHp(FIG.hero)]: run.maxHp,
      [VALUE.gold]: run.gold,
      [VALUE.deck]: run.deck.length,
      [VALUE.debts]: o.owed.owed.length,
    };
    if (o.screen.view === "board") t[VALUE.restHeal] = o.screen.restHeals;
    if (o.screen.view !== "encounter") return t;
    const e = o.screen;
    Object.assign(t, { [valueField.block(FIG.hero)]: e.block, [VALUE.energy]: e.energy, [VALUE.draw]: e.unseenCount, [VALUE.discard]: e.discard.length });
    if (e.pending !== null && e.pending.choice !== "scryPlace") t["choice-left"] = e.pending.remaining;
    for (const x of e.enemies) Object.assign(t, { [valueField.hp(FIG.foe(x.uid))]: x.hp, [valueField.maxHp(FIG.foe(x.uid))]: x.maxHp, [valueField.block(FIG.foe(x.uid))]: x.block });
    const mech = mechOf(o);
    if (mech === null) return t;
    const l = mech.line;
    Object.assign(t, { [VALUE.line]: l.line, [VALUE.spin]: l.degrees, [VALUE.ridden]: l.ridden, [VALUE.hold]: l.hold, [VALUE.sand]: l.sand });
    for (const [uid, n] of Object.entries(l.lands)) t[VALUE.lands(Number(uid))] = n;
    return t;
  },
  // Where each card a claim of the page's can name is (page.ts `Says`, `card:<uid>`): the engine's piles. A trick played
  // goes to the discard pile as it is played (the line keeps its number, not its card), so a card in the line is in the
  // discard pile; a card a module stands on its board is on the board.
  where: (o) => {
    if (o.screen.view !== "encounter") return {};
    const e = o.screen;
    const standing = new Set<number>((e.standing ?? []) as readonly number[]);
    const at: Record<string, string> = {};
    for (const c of e.hand) at[`card:${c.uid}`] = "hand";
    for (const c of e.discard) at[`card:${c.uid}`] = "discard";
    for (const c of e.exhausted) at[`card:${c.uid}`] = standing.has(c.uid as number) ? "board" : "exhausted";
    return at;
  },
  reach: ["hand"],
  // Each figure as the observation holds it, by the chips its plate draws under it: her statuses, her marks (Grabbed,
  // Roped, Whistled from the line, Winded from the debt) and the debts she owes, a crack with their count; a foe's
  // statuses, the tricks it has seized from her discard pile, and the gift a Bailiff stands for (its own glyph, or the
  // crack for a debt with none). Its intent is the chips the fight draws it with (table.tsx `intentOf`: a glyph by the
  // party's want or its act, and a number), or unread while hidden.
  figures: (o) => {
    if (o.screen.view !== "encounter") return [];
    const e = o.screen;
    const mech = mechOf(o);
    const marks: Record<string, number> = {};
    if (mech !== null) {
      if (mech.line.grabbedBy !== null) marks["grabbed"] = 1;
      if (mech.line.roped) marks["roped"] = 1;
      if (mech.line.whistled) marks["whistled"] = 1;
      if (mech.debt.winded) marks["winded"] = 1;
    }
    if (o.owed.owed.length > 0) marks["debt"] = o.owed.owed.length;
    const holds = (uid: number): Record<string, number> => {
      if (mech === null) return {};
      const out: Record<string, number> = {};
      const name = mech.line.foes[String(uid)];
      const seized = mech.line.seized.filter((x) => x.by === name).length;
      if (seized > 0) out["seized"] = seized;
      const owed = mech.debt.owed.find((d) => d.foe === uid);
      if (owed !== undefined) out[owed.gift ?? "debt"] = 1;
      return out;
    };
    return [
      { figure: FIG.hero, statuses: { ...held(e.statuses), ...marks }, intent: null },
      ...e.enemies.map((x) => {
        const intent = intentOf(x, e);
        return {
          figure: FIG.foe(x.uid),
          statuses: { ...held(x.statuses), ...holds(x.uid as number) },
          intent: intent === null ? null : { unread: intent.unread, chips: intent.chips.map((c) => ({ glyph: c.glyph, n: c.n, times: c.times })) },
        };
      }),
    ];
  },
  // No card of the pack opens a choice from the hand (Scout the Spot takes the best, ask T4-pick-shown).
  pending: (o) => (o.screen.view === "encounter" ? (o.screen.pending?.choice ?? null) : null),
  // The scenes the run plays as it comes to a row of its map (core MapView.scenes), each with every line said in it.
  // A seam between acts is not here: core keeps it in the step's log alone, never in the observation these are read
  // from, so the client draws it from the step (slice.tsx `seamOf`) and states none (ask T7-seam-facts).
  scenes: (o) => (o.run.map?.scenes ?? []).map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) })),
  // On her turn Scuff acts, on the foes standing, each by the name the screen gives it.
  staging: (o) => (o.screen.view !== "encounter" ? null : { actor: game.words?.hero ?? "Scuff", on: [...new Set(o.screen.enemies.map((x) => x.cast ?? x.name))], by: [] }),
};

// ---- the frames: how a moment is reached -------------------------------------------------------------------------------

/**
 * A new run's seed. With a new player's profile it opens on the Levy's cold open, Boots on the Stair (three troopers on
 * the stair), with a first hand of a Boneless and four Ollies, so a line of three is the first turn's (`compose:fight`).
 * Its first row of the map offers a Rest, a fight, a Stash and the Shop side by side, and its Act 1 offers a hard fight
 * beside a plain one further on.
 */
export const RUN_SEED = 22;

/** The seed of every fight a moment enters (`enter`). A moment's deck of five is dealt whole by the first hand on any seed. */
export const ENTER_SEED = 1000;

/** A step the script asked for and the engine refused, or a moment the play never reached. */
class Missed extends Error {}

type S = GameState;

/** The game a state plays: the pack, under the run's variant. */
const played = (s: S): Game => gameForRun(game, s.run);

/** The pack's observation of a state, as the engine reads it before adding its own (the turn priced, the debts). */
const obsOf = (s: S): Observation => observe(played(s), s);

/** The fight a state stands in, as the player sees it; null off a fight. */
function encOf(s: S): EncounterView | null {
  const v = obsOf(s).screen;
  return v.view === "encounter" ? v : null;
}

const inFight = (s: S): boolean => s.screen.screen === "encounter";

/** The state after one key, through the client's engine; a refusal is a missed moment, with the engine's words. */
function press(s: S, key: string): S {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Missed(`${key} refused: ${r.reason}`);
  return r.state;
}

/** The key of the first legal action whose key passes `test`, or null. */
const keyOf = (s: S, test: (key: string) => boolean): string | null => obsOf(s).legal.find((l) => test(l.key))?.key ?? null;

/** The key of the first legal action whose key passes `test`; none is a missed moment. */
function must(s: S, test: (key: string) => boolean, what: string): string {
  const k = keyOf(s, test);
  if (k === null) throw new Missed(`no ${what} is offered (${obsOf(s).legal.map((l) => l.key).join(", ")})`);
  return k;
}

/** The uid of the hand's first card of a key. */
function inHand(s: S, k: CardKey): number {
  const c = encOf(s)?.hand.find((h) => h.card === cardId(k));
  if (c === undefined) throw new Missed(`no ${k} in the hand`);
  return c.uid as number;
}

/** Plays cards of the hand by their keys, in order, each needing no foe. */
const play = (s: S, ...keys: readonly CardKey[]): S => keys.reduce((x, k) => press(x, `play:${inHand(x, k)}`), s);

/** Plays a card of the hand at a foe (Pressure Flip, Carve). */
const playAt = (s: S, k: CardKey, foe: number): S => press(s, `play:${inHand(s, k)}:e${foe}`);

/**
 * Plays the hand's cards that need no foe, at most `n`, tricks first (a trick is a card whose words begin "+N to the
 * line", synthesis 2.2): a line a plain player builds.
 */
function build(s: S, n = Number.POSITIVE_INFINITY): S {
  for (let i = 0; i < n; i++) {
    const o = obsOf(s);
    if (o.screen.view !== "encounter") return s;
    const hand = o.screen.hand;
    const plays = o.legal.flatMap((l) => (l.action.t === "play" && l.action.target === null ? [{ key: l.key as string, card: l.action.card }] : []));
    const trick = plays.find((p) => hand.find((h) => h.uid === p.card)?.text.startsWith("+") === true);
    const next = trick ?? plays[0];
    if (next === undefined) return s;
    s = press(s, next.key);
  }
  return s;
}

/** The turn's end a plain player takes: the line landed on the first foe it can land on, or the turn ended with an empty line. */
const endOf = (s: S): string => keyOf(s, (k) => readEnd(k)?.t === "land") ?? must(s, (k) => k === END.empty, "end of the turn");

/** One turn as a plain player takes it: every card that needs no foe, then the landing. */
const turn = (s: S): S => {
  const b = build(s);
  return inFight(b) ? press(b, endOf(b)) : b;
};

/** Turns until the fight is over, at most `turns`. */
function fightOut(s: S, turns: number): S {
  for (let i = 0; i < turns && inFight(s); i++) s = turn(s);
  if (inFight(s)) throw new Missed(`the fight still stands after ${turns} turns`);
  return s;
}

/** A run's health as given: a walk is fought with Scuff's health raised, as `turn` is no player, and each frame drawn with her own. */
type Health = { readonly hp: number; readonly maxHp: number };
const withHealth = (s: S, h: Health): S => ({ ...s, run: { ...s.run, ...h } });
const TOUGH: Health = { hp: 999, maxHp: 999 };

/**
 * A state as it stands once the player has gone on from the scenes it plays: the page under them. The core keeps a scene
 * until the next action; a frame of the page itself is drawn without it, and the scene has frames of its own.
 */
function pastScenes(s: S): S {
  if (s.run.map?.scenes === undefined) return s;
  const out = structuredClone(s);
  delete out.run.map!.scenes;
  return out;
}

/**
 * A state whose fight's hand holds `n` cards: the deck's, then copies of them past its size, every other pile empty (the
 * client template's). A frame of the most the hand holds.
 */
export function withHand(s: S, n: number): S {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = out.run.deck as unknown as Record<number, { readonly uid: number }>;
  const all = Object.values(deck);
  const top = Math.max(...all.map((c) => c.uid));
  for (let i = 1; all.length + i <= n; i++) deck[top + i] = { ...all[i % all.length]!, uid: top + i };
  const piles = out.screen.enc.piles;
  piles.hand = Object.values(deck)
    .slice(0, n)
    .map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = [];
  piles.window = [];
  piles.discard = [];
  return out;
}

/**
 * A copy of a fight whose hand holds exactly these cards (each the first of its key not already taken, wherever it was),
 * the rest of its hand put back on the draw pile: section 9's hands, as test/example.test.ts plants them.
 */
function plant(s: S, keys: readonly CardKey[]): S {
  const c = structuredClone(s);
  if (c.screen.screen !== "encounter") throw new Missed("no fight to plant a hand in");
  const deck = Object.values(c.run.deck) as unknown as readonly { readonly uid: number; readonly card: string }[];
  const taken = new Set<number>();
  const uids = keys.map((k) => {
    const uid = deck
      .filter((x) => x.card === cardId(k) && !taken.has(x.uid))
      .map((x) => x.uid)
      .sort((a, b) => a - b)[0];
    if (uid === undefined) throw new Missed(`the deck holds no more ${k}`);
    taken.add(uid);
    return uid;
  });
  const piles = c.screen.enc.piles as unknown as { hand: { uid: number; paired: boolean }[]; window: number[]; unseen: number[]; discard: number[]; exhausted: number[] };
  const out = (u: number) => !taken.has(u);
  const back = piles.hand.map((h) => h.uid).filter(out);
  piles.window = piles.window.filter(out);
  piles.unseen = [...back, ...piles.unseen.filter(out)];
  piles.discard = piles.discard.filter(out);
  piles.exhausted = piles.exhausted.filter(out);
  piles.hand = uids.map((uid) => ({ uid, paired: false }));
  return c;
}

/** What a fight a moment enters is set up with: its deck (the starter when none), its board parts, the debts she owes. */
type Setup = { readonly variant: string | null; readonly deck?: readonly CardKey[]; readonly parts?: readonly PartKey[]; readonly owed?: readonly Debt[] };

/**
 * A new run put into one of the pack's fights, its first turn: core's `newRun` with the setup's deck and parts, the
 * debt's run state as a run's stops would leave it, the run's act set to the fight's, then core's `startEncounter`, as
 * the run's map enters a fight.
 */
function enter(id: string, setup: Setup): S {
  const c = game.content.cases[caseId(id)];
  if (c === undefined) throw new Missed(`the pack has no fight ${id}`);
  const state = newRun(game, {
    seed: seed(ENTER_SEED),
    difficulty: "regular",
    ...(setup.variant === null ? {} : { tuning: setup.variant }),
    ...(setup.deck === undefined ? {} : { deck: setup.deck.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })) }),
    ...(setup.parts === undefined ? {} : { relics: setup.parts.map((k) => relicId(k)) }),
  });
  state.run.act = c.act;
  if (setup.owed !== undefined) {
    const debt: DebtRun = { owed: [...setup.owed], free: [], letOff: 0, nextId: setup.owed.length + 1, offer: null, offers: [] };
    state.run.mech = { ...state.run.mech, [DEBT]: debt as never };
  }
  state.screen = { screen: "board" };
  startEncounter({ game: played(state), state, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
  const now = state.screen as GameState["screen"];
  if (now.screen !== "encounter" || now.enc.outcome !== null) throw new Missed(`${id} ends as it starts`);
  return state;
}

/** The uid of the first foe standing of a kind (content/keys.ts `FOES`). */
function foeOf(s: S, kind: string): number {
  const e = encOf(s)?.enemies.find((x) => x.enemy === kind);
  if (e === undefined) throw new Missed(`no ${kind} stands`);
  return e.uid as number;
}

/** The line's and the debt's views of a fight's state; a state off a fight is a missed moment. */
function mechIn(s: S) {
  const m = mechOf(obsOf(s));
  if (m === null) throw new Missed("the state is not a fight");
  return m;
}

/** The page kind a state opens on (page.ts PageKind), as a tag: a stop of the map where she may rest is the Rest's page. */
function pageTag(s: S): string {
  switch (s.screen.screen) {
    case "encounter":
      return "page:fight";
    case "board":
      return obsOf(s).legal.some((l) => l.action.t === "offDuty") ? "page:rest" : "page:run";
    case "reward":
      return "page:reward";
    case "over":
      return "page:ending";
    default:
      return "page:service";
  }
}

/** A fight's encounter and its act (`case:<id>`, `act:<n>`), so the wiring check and a reader find it; none off a fight. */
const caseTags = (s: S): readonly string[] => (s.screen.screen === "encounter" ? [encounterTag(s.screen.enc.caseId), `act:${s.run.act}`] : []);

/**
 * A stop of the map open now (`travel`): its key, its kind (content/map.ts: first, fight, again, hard, stash, rest, shop;
 * core's `last`), and how many rows on the nearest hard fight its paths reach is (0: it is one; null: none).
 */
function stopsOn(s: S): readonly { readonly key: string; readonly kind: string; readonly toHard: number | null }[] {
  const o = obsOf(s);
  const map = o.run.map;
  if (map === undefined) return [];
  const kind = (id: string) => map.stops.find((x) => x.id === id)?.kind ?? "";
  const toHard = (from: string): number | null => {
    let ring = [from];
    for (let d = 0; ring.length > 0; d++) {
      if (ring.some((id) => kind(id) === "hard")) return d;
      ring = [...new Set(map.paths.filter(([a]) => ring.includes(a)).map(([, b]) => b))];
    }
    return null;
  };
  return o.legal.flatMap((l) => (l.action.t === "travel" ? [{ key: l.key, kind: kind(l.action.stop), toHard: toHard(l.action.stop) }] : []));
}

const PLAIN = new Set(["first", "fight", "again"]);

/**
 * One step past a page between fights as a player who wants on would take it: the gods' offer walked past, a part taken,
 * a card left, the Shop left, a Rest taken.
 */
function onward(s: S): S {
  const keys = obsOf(s).legal.map((l) => l.key as string);
  if (keys.includes(HUB.walk)) return press(s, HUB.walk);
  const k = keys.find((x) => x.startsWith("takeRelic:")) ?? keys.find((x) => x === "skipCard") ?? keys.find((x) => x === "leaveFence") ?? keys.find((x) => x === "offDuty:rest") ?? keys[0];
  if (k === undefined) throw new Missed(`the ${s.screen.screen} page offers nothing`);
  return press(s, k);
}

// ---- the frames: what is drawn -------------------------------------------------------------------------------------------

/** The scripted frames under a variant, and each moment the script missed, with why; `runSeed` the new runs' seed. */
export function script(variant: string | null = null, runSeed = RUN_SEED): { readonly frames: readonly FrameRecord[]; readonly missed: readonly string[] } {
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    { id: "new-run", tags: ["page:newRun"], save: null },
    // The credits page, for a game that credits what it takes (credits.ts).
    ...(CREDITS.length > 0 ? [{ id: "title-credits", tags: ["drawer:credits"], save: null }] : []),
  ];
  const missed: string[] = [];
  const push = (id: string, save: S, tags: readonly string[] = []) => out.push({ id, tags: [pageTag(save), ...caseTags(save), ...tags], save });
  /** One moment, or its reason in `missed`: a throw never reaches the page that asks for the frames. */
  const moment = (name: string, make: () => void) => {
    try {
      make();
    } catch (e) {
      // An error of the engine's or of this file's own (not a Missed) names where it was thrown.
      const at = e instanceof Error && !(e instanceof Missed) ? ` (${(e.stack ?? "").split("\n")[1]?.trim() ?? ""})` : "";
      missed.push(`${name}: ${e instanceof Error ? e.message : String(e)}${at}`);
    }
  };
  /** A new run, as a new player starts one. */
  const run = (difficulty: "regular" | "hard" = "regular"): S => engine.newRun({ seed: runSeed, difficulty, variant }, engine.profiles.fresh);
  /** A fight a moment enters, with the deck and debts it needs. */
  const at = (id: string, setup: Omit<Setup, "variant"> = {}): S => enter(id, { variant, ...setup });
  /** A frame held at a step's moment of action: the step taken on the frame's save, held where its first blow lands. */
  const blow = (id: string, s: S, key: string, level: "off" | "light" | "lively" = "light") => push(id, s, [STAGING_TAG, `${MOMENT_TAG}:${key}`, `${MOTION_TAG}:${level}`]);
  /** The scenes a state plays, the first time they play: a frame of each of their pictures (`scene:<n>`, those gone on from). */
  const scenesPlayed = new Set<string>();
  const pushScenes = (s: S) => {
    const scenes = obsOf(s).run.map?.scenes ?? [];
    const id = scenes.map((x) => x.id).join("+");
    if (scenes.length === 0 || scenesPlayed.has(id)) return;
    scenesPlayed.add(id);
    const pictures = scenes.reduce((n, x) => n + x.panels.length, 0);
    for (let k = 0; k < pictures; k++) push(`scene-${id}${k === 0 ? "" : `-${k + 1}`}`, s, [`${SCENE_TAG}:${k}`]);
  };

  // The run's introduction over its first page, as a new run opens it, one frame of each of its screens in order (page.ts
  // INTRO_TAG and INTRO_SCREEN_TAG; the intro question reads the last).
  moment("the introduction", () => {
    const first = run();
    introScreens(INTRO).forEach((_, i) => push(i === 0 ? "intro" : `intro-${i + 1}`, first, [INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`]));
  });

  // The cold open: the Levy's three troopers on the stair, as a new player's first run opens on them; its deck, its map
  // and a hand of ten (the hand's cap) drawn over it; a line of three tricks open, a landing marked on each trooper and
  // the sticker saying "Ride on" (`compose:fight`); and the landing held where it lands, at each motion level.
  moment("the cold open", () => {
    const s = run();
    const c = s.screen.screen === "encounter" ? game.content.cases[s.screen.enc.caseId] : undefined;
    if (c === undefined || partyOfMark(c.marks?.[0]) !== "conscripts") throw new Missed(`a new run opens on ${c?.id ?? s.screen.screen}, not the Levy's cold open`);
    push("fight", s);
    push("fight-deck", s, [`drawer:${CONTROL.deck}`]);
    push("fight-map", s, [`drawer:${CONTROL.map}`]);
    push("fight-hand-10", withHand(s, game.content.economy.handCap));
    const lined = build(s, 3);
    if (mechIn(lined).line.tricks.length !== 3) throw new Missed(`the first hand builds a line of ${mechIn(lined).line.tricks.length}, not three`);
    push("fight-line", lined, [composeTag("fight")]);
    const land = must(lined, (k) => readEnd(k)?.t === "land", "landing");
    for (const level of ["off", "light", "lively"] as const) blow(`fight-land-${level}`, lined, land, level);
  });

  // Hard: a new run's first hand with the Pebble in it, where the player first meets it.
  moment("the cold open on Hard", () => {
    const s = run("hard");
    if (!(encOf(s)?.hand.some((h) => h.card === game.content.hardJunk) ?? false)) throw new Missed("Hard's Pebble is not in the first hand");
    push("fight-hard", s);
  });

  // A run walked: the cold open fought out; its reward (the gods' offer beside the cards, as the probe pack stands it);
  // the opening stash, two parts and the wrapped gift (`compose:home`), where she takes the gift, a debt she then carries
  // on the run bar, and the first part; the map with the offer still open, had she left it; the board under the stash's
  // scene (a1-home); and from there each stop of the first row that is no fight, the page it opens (a Rest with two
  // gifts, the rest and the fix it gives; the Stash's two parts; the Shop). Then the act is walked toward the nearest
  // hard fight, each fight fought with her health raised (`turn` is no player) and drawn with her own: the map with a
  // hard fight beside a plain one (`compose:run`), which the run takes, and the part it pays; then plain fights: Act 1's
  // boss with what she owes standing beside it; every scene the map plays; each act's first board; the run won.
  moment("the run walked", () => {
    let s = fightOut(run(), 30);
    if (s.screen.screen !== "reward") throw new Missed(`the cold open ended on ${s.screen.screen}, not its reward`);
    // The cold open's reward: three cards, with the gods' offer beside them where the pack stands it there.
    push("reward", s);
    s = press(s, must(s, (k) => k.startsWith("takeCard:"), "card"));
    const stash = obsOf(s);
    const wrapped = offerOf(stash)
      .map((h) => readHub(h.key as string))
      .find((x) => x?.t === "take");
    if (stash.screen.view !== "reward" || stash.screen.choice.choice === "card" || wrapped?.t !== "take") throw new Missed("the opening stash is not two parts beside the wrapped gift");
    push("stash", s, [composeTag("home")]);
    // Where the pack keeps the offer open on the map until she walks on, the map with the stash's part taken and the
    // wrapped gift left.
    const left = s;
    moment("the map with the offer open", () => {
      const on = pastScenes(press(left, must(left, (k) => k.startsWith("takeRelic:"), "part")));
      if (on.screen.screen === "board" && offerOf(obsOf(on)).length > 0) push("run-offer", on);
    });
    s = press(s, HUB.take(wrapped.gift));
    while (keyOf(s, (k) => k.startsWith("takeRelic:")) === null && s.screen.screen === "reward") s = onward(s);
    s = press(s, must(s, (k) => k.startsWith("takeRelic:"), "part"));
    if (s.screen.screen !== "board") throw new Missed(`the stash led to ${s.screen.screen}, not the map`);
    pushScenes(s);
    const board = pastScenes(s);
    const own: Health = { hp: board.run.hp, maxHp: board.run.maxHp };
    const shown = (x: S): S => withHealth(x, own);
    push("run", board);
    push("run-deck", board, [`drawer:${CONTROL.deck}`]);
    const got = new Set<string>();
    for (const stop of stopsOn(board)) {
      if (stop.kind === "rest" && !got.has("rest")) {
        got.add("rest");
        moment("a Rest", () => {
          const from = withHealth(board, { hp: Math.max(1, own.maxHp - 30), maxHp: own.maxHp });
          const rest = press(from, stop.key);
          const gifts = offerOf(obsOf(rest)).filter((h) => readHub(h.key as string)?.t === "take");
          if (gifts.length < 2 || keyOf(rest, (k) => k === HUB.walk) === null) throw new Missed(`the Rest offers ${gifts.length} gifts`);
          push("rest-offer", rest);
          const rested = press(rest, must(rest, (k) => k === "offDuty:rest", "rest"));
          push("rest", rested, [`${RESTED_TAG}:${rested.run.hp - rest.run.hp}`]);
          push("fix", press(rest, must(rest, (k) => k === "offDuty:study", "fix")));
        });
      }
      if (stop.kind === "shop" && !got.has("shop")) {
        got.add("shop");
        moment("the Shop", () => push("shop", press(board, stop.key)));
      }
      if (stop.kind === "stash" && !got.has("stash")) {
        got.add("stash");
        moment("a Stash", () => push("stash-stop", press(board, stop.key)));
      }
    }
    for (const kind of ["rest", "shop", "stash"]) if (!got.has(kind)) missed.push(`the first row of the map offers no ${kind}`);

    const last = Math.max(...game.content.acts.map((a) => a.act));
    let harder = false;
    let fromHard = false;
    let part = false;
    let boss = false;
    const firstBoard = new Set<number>([board.run.act]);
    s = withHealth(board, TOUGH);
    for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) {
      pushScenes(shown(s));
      s = pastScenes(s);
      if (s.screen.screen === "encounter") {
        if (!boss && game.content.cases[s.screen.enc.caseId]?.tier === "boss") {
          boss = true;
          push(`boss-act-${s.run.act}`, shown(s));
        }
        s = fightOut(withHealth(s, TOUGH), 80);
        continue;
      }
      const stops = stopsOn(s);
      if (stops.length === 0) {
        // The hard fight's reward: one part of two, drawn once, before it is taken.
        if (fromHard && !part && keyOf(s, (k) => k.startsWith("takeRelic:")) !== null) {
          part = true;
          push("reward-part", shown(s));
        }
        const was = s.run.act;
        s = onward(s);
        // The step that ends an act: a frame of each picture of its seam over the page it comes to (T7 r2, looker-rules 1).
        if (s.run.act !== was) {
          const n = seamFromContent(was)?.length ?? 0;
          for (let k = 0; k < n; k++) push(`seam-${was}${k === 0 ? "" : `-${k + 1}`}`, shown(s), [`${SEAM_TAG}:${was}`, `${SCENE_TAG}:${k}`]);
        }
        continue;
      }
      fromHard = false;
      if (!firstBoard.has(s.run.act)) {
        firstBoard.add(s.run.act);
        push(`run-act-${s.run.act}`, shown(s));
      }
      if (!harder && stops.some((x) => x.kind === "hard") && stops.some((x) => PLAIN.has(x.kind))) {
        harder = true;
        fromHard = true;
        push("run-harder", shown(s), [composeTag("run")]);
        s = press(s, stops.find((x) => x.kind === "hard")!.key);
        continue;
      }
      // Until the harder way is met, the way toward the nearest hard fight; then plain fights.
      const ahead = harder ? [] : stops.filter((x) => x.toHard !== null).sort((a, b) => a.toHard! - b.toHard! || Number(PLAIN.has(b.kind)) - Number(PLAIN.has(a.kind)));
      const next = ahead[0] ?? stops.find((x) => PLAIN.has(x.kind)) ?? stops.find((x) => x.kind !== "hard") ?? stops[0]!;
      s = press(s, next.key);
    }
    if (!harder) missed.push("the walked run never met a hard fight beside a plain one");
    if (!part) missed.push("the walked run's hard fight paid no part of two");
    const end = obsOf(s).screen;
    if (end.view !== "over" || end.result !== "won") throw new Missed(`the walked run ended ${end.view === "over" ? end.result : `on ${end.view}`}`);
    if (s.run.act !== last) throw new Missed(`the walked run ended in act ${s.run.act}`);
    push("ending-won", shown(s));
  });

  // The lost ending: the cold open, its turns ended with nothing played until Scuff falls.
  moment("the ending, lost", () => {
    let s = run();
    for (let i = 0; i < 40 && inFight(s); i++) s = press(s, must(s, (k) => k === END.empty, "end of the turn"));
    if (s.screen.screen !== "over") throw new Missed("Scuff never fell");
    push("ending-lost", s);
  });

  // Synthesis 9, turn by turn, as test/example.test.ts plants each hand: the deck of seed 3038, Slate Grip Tape, a debt
  // for Speed, at Act 1's boss. The fight opens with the Bailiff for Speed beside the wagon and Scuff Winded; turn 3's
  // line of Wind Up, Kick Turn and 360 holds four half turns, a 720 to land on the wagon (`compose:boss`); landed, it
  // lets her debt go, and the Bailiff walks off.
  moment("section 9's 720", () => {
    const deck: readonly CardKey[] = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless", "three_sixty", "frontside_180", "kick_turn", "wind_up", "pop_out", "fifty_fifty", "boardslide", "stalefish"];
    let s = at("a1_boss", { deck, parts: ["slate_grip_tape"], owed: [{ id: 1, gift: "speed", from: "stash" }] });
    const debt = mechIn(s).debt;
    if (!debt.owed.some((d) => d.bailiff === "standing") || !debt.winded) throw new Missed("the boss opens with no Bailiff standing for Speed, or Scuff not Winded");
    push("boss-bailiff", s);
    s = press(play(plant(s, ["ollie", "ollie", "ollie", "pop_out"]), "ollie", "ollie", "ollie"), END.land(foeOf(s, "pay_wagon")));
    s = press(play(plant(s, ["brace", "brace", "boardslide", "stalefish"]), "boardslide", "brace", "brace"), END.land(foeOf(s, "bailiff")));
    s = play(plant(s, ["three_sixty", "kick_turn", "wind_up", "boneless"]), "wind_up", "kick_turn", "three_sixty");
    if (!mechIn(s).line.seven20) throw new Missed("turn 3's line is not a 720");
    push("boss-720", s, [composeTag("boss")]);
    const land = END.land(foeOf(s, "pay_wagon"));
    blow("boss-720-land", s, land);
    const after = press(s, land);
    const freed = mechIn(after).debt;
    if (freed.owed.length > 0 || !freed.free.includes("speed")) throw new Missed("the 720 did not let the debt for Speed go");
    push("boss-let-off", after);
  });

  // The line's counts, each on a fight a deck of five enters. A spinning line: Kick Turn, Frontside 180 and an Ollie, a
  // 360 on the stair.
  moment("a spinning line", () => {
    const s = play(at("a1_first_boots", { deck: ["kick_turn", "frontside_180", "ollie", "brace", "brace"] }), "kick_turn", "frontside_180", "ollie");
    if (mechIn(s).line.half !== 2) throw new Missed("the line does not spin two half turns");
    push("line-spin", s);
  });

  // A ride, Ridden and Hold: the Unbending Sentry raises his plate first, and a line of Stalefish and two Ollies rides
  // over it; the next turn shows Ridden on the line and on his hammer. She adds two Ollies and rides into the hammer with
  // no Block: a Hold keeps the line, a spent pip.
  moment("a ride, and Hold spent", () => {
    let s = play(at("a1_bridge", { deck: ["stalefish", "ollie", "ollie", "brace", "brace"] }), "stalefish", "ollie", "ollie");
    push("line-open", s);
    s = press(s, must(s, (k) => k === END.ride, "ride"));
    const ridden = mechIn(s).line;
    if (ridden.ridden !== 1) throw new Missed("the line did not ride");
    push("line-ridden", s);
    s = press(play(s, "ollie", "ollie"), END.ride);
    // Hold left, not Hold spent: the line's view after T5's merge keeps no count of the spent pips (the architect's order 3).
    const l = mechIn(s).line;
    if (l.hold >= ridden.hold || l.tricks.length <= ridden.tricks.length) throw new Missed("no Hold was spent to keep the line through the hammer");
    push("line-held", s);
  });

  // A bail while she owes: three Ollies ridden into the troopers with no Block (the sticker's ride meets the first hit);
  // the bail held where it lands; and her next turn, the Bailiff come in for the debt and Scuff Winded.
  moment("a bail and the Bailiff", () => {
    const s = play(at("a1_first_boots", { deck: ["ollie", "ollie", "ollie", "brace", "brace"], owed: [{ id: 1, gift: null, from: "card" }] }), "ollie", "ollie", "ollie");
    push("ride-bail", s);
    blow("ride-bail-moment", s, END.ride);
    const after = press(s, END.ride);
    const d = mechIn(after).debt;
    if (!d.owed.some((x) => x.bailiff === "standing") || !d.winded) throw new Missed("the bail brought no Bailiff, or left Scuff with her breath");
    push("bailiff-winded", after);
  });

  // Her marks, each reached by the foes' own acts, with a line built after: the Provost's man whistles (she cannot ride),
  // an Attendant ropes the spot off (no grinds; the spot shut), a Greedygut grabs her (she lands only on him).
  moment("Whistled", () => {
    const s = build(turn(at("a1_poster")), 3);
    if (!mechIn(s).line.whistled) throw new Missed("no whistle after the first turn");
    push("whistled", s);
  });
  moment("Roped", () => {
    const s = build(turn(turn(at("a1_marble"))), 3);
    if (!mechIn(s).line.roped) throw new Missed("no rope after two turns");
    push("roped", s);
  });
  moment("Grabbed", () => {
    const s = build(turn(at("a2_larder")), 3);
    if (mechIn(s).line.grabbedBy === null) throw new Missed("no grab after the first turn");
    push("grabbed", s);
  });

  // A trick a Wright seized from her discard pile, held until he falls; and Lord Alabaster's sand on her next landing.
  moment("Seized", () => {
    const s = build(turn(at("a1_first_shrine")), 2);
    if (mechIn(s).line.seized.length === 0) throw new Missed("no trick seized after the first turn");
    push("seized", s);
  });
  moment("Sand", () => {
    let s = withHealth(at("a3_boss"), TOUGH);
    for (let i = 0; i < 4 && inFight(s) && mechIn(s).line.sand === 0; i++) s = turn(s);
    if (!inFight(s) || mechIn(s).line.sand === 0) throw new Missed("no sand thrown in four turns");
    push("sand", withHealth(build(s, 2), { hp: game.content.economy.maxHp, maxHp: game.content.economy.maxHp }));
  });

  // Statuses on the foes (Pressure Flip's Rattled, Carve's Slowed), and a card picked up by a click, waiting for its foe.
  moment("statuses, and a card aimed", () => {
    const s = at("a1_first_boots", { deck: ["pressure_flip", "carve", "ollie", "brace", "brace"] });
    push("fight-aim", s, [`${AIM_TAG}:${inHand(s, "pressure_flip")}`]);
    const foes = encOf(s)!.enemies.map((e) => e.uid as number);
    push("fight-statuses", playAt(playAt(s, "pressure_flip", foes[0]!), "carve", foes[1] ?? foes[0]!));
  });

  // The Unbending Captain on the stair, his knights at full size (LN281), with a line of three kinds open (`compose:hard`).
  moment("the Unbending Captain", () => push("hard-captain", play(at("a1_orders", { deck: ["kickflip", "kick_turn", "fifty_fifty", "ollie", "brace"] }), "kickflip", "kick_turn", "fifty_fifty"), [composeTag("hard")]));

  // Every fight of the pack, by act: its first turn, entered from a new run. The wiring check holds each to a frame tagged
  // with its id. The first fight of each party and each boss also has its landing held where it lands, with the hand's
  // cards played first (the staging question reads these, and the stage's beats are read on them).
  const parties = new Set<string>();
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) as CaseDef[];
  for (const c of cases)
    moment(`fight ${c.id}`, () => {
      const s = at(c.id);
      push(`encounter-${c.id}`, s);
      const party = partyOfMark(c.marks?.[0]) ?? c.id;
      if (parties.has(party) && c.tier !== "boss") return;
      parties.add(party);
      const lined = build(s, 3);
      const land = keyOf(lined, (k) => readEnd(k)?.t === "land");
      if (land !== null) blow(`encounter-${c.id}-land`, lined, land);
    });
  return { frames: out, missed };
}

/** The scripted frames by variant: a pure function of the pack, made once (every test and both loops ask for them). */
const made = new Map<string, ReturnType<typeof script>>();
export function scriptOnce(variant: string | null = null): ReturnType<typeof script> {
  const key = variant ?? "";
  const hit = made.get(key);
  if (hit !== undefined) return hit;
  const got = script(variant);
  made.set(key, got);
  return got;
}

export const frames: FrameSource<Shape> = {
  scripted: (variant) => scriptOnce(variant ?? null).frames,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`) and the new-run page (`page:newRun`) itself; `rest:<n>` opens the rest
  // page a rest of n opens; `scene:<n>` goes on from n pictures of the scenes the run plays; `aim:<uid>` picks a hand
  // card up, as a click on it does.
  place: (tags, send) => {
    const seam = tags.find((t) => t.startsWith(`${SEAM_TAG}:`));
    if (seam !== undefined) send({ kind: "local", msg: { t: "seamOf", act: Number(seam.slice(SEAM_TAG.length + 1)) } });
    const rest = tags.find((t) => t.startsWith(`${RESTED_TAG}:`));
    if (rest !== undefined) send({ kind: "local", msg: { t: "rested", heal: Number(rest.slice(RESTED_TAG.length + 1)) } });
    const scene = tags.find((t) => t.startsWith(`${SCENE_TAG}:`));
    for (let k = Number(scene?.slice(SCENE_TAG.length + 1) ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "scene" } });
    const aim = tags.find((t) => t.startsWith(`${AIM_TAG}:`));
    if (aim !== undefined) send({ kind: "local", msg: { t: "aim", card: Number(aim.slice(AIM_TAG.length + 1)) } });
  },
};
