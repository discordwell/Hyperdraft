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
// hand deals every card of it; a moment that needs a bar of one kind plants each turn's hand from the pack's own tricks
// of that kind (`kindHand`), as the game's own tests plant theirs. A moment the script cannot reach is left out and named
// in `script(...).missed`; the client's test fails on any. (T4 r4 unit client, 2026-12-20: the line of four kinds, Grip,
// the closing-in hit, Dead Hang, a Bailiff in every fight while she owes, a feat that lets a debt go.)

import type { CaseDef, EncounterView, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { cardId, caseId, createLog, dealsOf, gameForRun, needsTarget, newRun, observe, relicId, seed, startEncounter, stateUnder } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { cuesOf, introScreens } from "../../../packages/shell/src/game.ts";
import { DEALS_TAG, INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { CARD_KEYS, fight as fightId, foe } from "../content/keys.ts";
import { PARK } from "../content/park.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { BlessingId, DebtRun, Kind, LineState } from "../mechanics/types.ts";
import { BLESSINGS, DEBT, KINDS, LINE } from "../mechanics/types.ts";
import { behindCount } from "./behind.ts";
import { CREDITS } from "./credits.ts";
import { engine } from "./engine.tsx";
import { INTRO } from "./intro.ts";
import type { Shape, SkateObs } from "./shape.tsx";
import { CONTROL, END, FIG, HUB, VALUE, ZONE, composeTag, godGlyph, mechOf, offerOf, partyOfMark, readEnd, readHub } from "./shape.tsx";
import { bibleScene, seamFromContent } from "./slice.tsx";
import { bailiffGod, intentOf, markChips } from "./table.tsx";

/** `rest:<n>`: the rest page a rest of n health opens (views.tsx's own page, which the step to it opens). */
export const RESTED_TAG = "rest";
/** `scene:<n>`: a frame of a scene the run plays, with n of its pictures gone on from (views.tsx `over`). */
export const SCENE_TAG = "scene";
/** `seam:<act>`: a frame of the seam after act n, its pictures over the page the step came to (slice.tsx `seamFromContent`). */
export const SEAM_TAG = "seam";
/** `aim:<uid>`: a hand card picked up by a click, waiting for its foe (Pressure Flip, Carve). */
export const AIM_TAG = "aim";
/** `ending:<key>`: the story's ending a Last Park win plays over the ending page (slice.tsx `endingOf`), its step not replayed. */
export const ENDING_TAG = "ending";
/**
 * `ending-seen:<n>`: the won page with all n of its ending's pictures gone on from. Not `scene:<n>`: a frame so tagged is
 * a scene's picture to the composed screens (art/screens.ts), and this one draws nothing over itself.
 */
export const ENDING_SEEN_TAG = "ending-seen";

// ---- the facts ---------------------------------------------------------------------------------------------------------

/** The run bar's count of what the route left behind (grid.tsx `BehindItem`'s `data-value-of`). */
const LEFT_BEHIND = "left-behind";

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
  // shows as cracks, the blessings in the gods' eight places, what the route left behind); a fight's plates (her health and Block, each foe's health
  // and Block) and counters (Energy, the piles); the line under her feet (its points, each kind on the bar, Grip, the
  // closing-in hit, what Dead Hang holds, the sand) and what it lands for on each foe it can land on (the line's own
  // `lands`, promise 3); the rest's heal.
  truth: (o) => {
    const run = o.run;
    const t: Record<string, number> = {
      [valueField.hp(FIG.hero)]: run.hp,
      [valueField.maxHp(FIG.hero)]: run.maxHp,
      [VALUE.gold]: run.gold,
      [VALUE.deck]: run.deck.length,
      [VALUE.debts]: o.gods.owed.length,
      [VALUE.blessings]: o.gods.places.filter((p) => p.blessing !== null).length,
    };
    // Each god's count beside its mark (bar.tsx `GodMark`): one count a god, never the four read as one number.
    for (const k of KINDS) t[VALUE.blessingsOf(k)] = o.gods.places.filter((p) => p.blessing?.god === k).length;
    // What the route left behind, which the run bar counts once there is any (behind.ts, grid.tsx `BehindItem`).
    const behind = behindCount(game, o);
    if (behind !== null) t[LEFT_BEHIND] = behind;
    if (o.screen.view === "board") t[VALUE.restHeal] = o.screen.restHeals;
    if (o.screen.view !== "encounter") return t;
    const e = o.screen;
    Object.assign(t, { [valueField.block(FIG.hero)]: e.block, [VALUE.energy]: e.energy, [VALUE.draw]: e.unseenCount, [VALUE.discard]: e.discard.length });
    if (e.pending !== null && e.pending.choice !== "scryPlace") t["choice-left"] = e.pending.remaining;
    for (const x of e.enemies) Object.assign(t, { [valueField.hp(FIG.foe(x.uid))]: x.hp, [valueField.maxHp(FIG.foe(x.uid))]: x.maxHp, [valueField.block(FIG.foe(x.uid))]: x.block });
    const mech = mechOf(o);
    if (mech === null) return t;
    const l = mech.line;
    Object.assign(t, { [VALUE.line]: l.points.tricks + l.points.plain, [VALUE.grip]: l.grip, [VALUE.closing]: l.closing.next, [VALUE.held]: l.held, [VALUE.sand]: l.marks.sand });
    // Where a multiplier raises the tricks' points, the plain cards' are written after it, on their own.
    if (l.points.plain > 0 && l.times.n !== 1) Object.assign(t, { [VALUE.line]: l.points.tricks, [VALUE.linePlain]: l.points.plain });
    for (const k of KINDS) t[VALUE.bar(k)] = l.bar[k];
    for (const land of l.lands) t[VALUE.lands(land.foe)] = land.landing.deals;
    if (l.thing !== null) t[VALUE.landsThing] = l.thing.each;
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
  // Each figure as the observation holds it, by the chips its plate draws under it: her statuses, her marks (the line's
  // Grabbed, Roped, Whistled and the Bought's mark) and the debts she owes, a crack with their count; a foe's statuses,
  // the tricks it has seized from her discard pile or framed off her line, and a Bailiff's god's mark. Its intent is the chips the fight draws it
  // with (table.tsx `intentOf`: a glyph by the party's want or its act, and a number), or unread while hidden.
  figures: (o) => {
    if (o.screen.view !== "encounter") return [];
    const e = o.screen;
    const mech = mechOf(o);
    const marks: Record<string, number> = Object.fromEntries(markChips(mech, e).map((c) => [c.glyph, c.n]));
    if (o.gods.owed.length > 0) marks["debt"] = o.gods.owed.length;
    const holds = (uid: number, enemy: string): Record<string, number> => {
      const out: Record<string, number> = {};
      const seized = o.seized.filter((x) => x.by === uid).length;
      if (seized > 0) out["seized"] = seized;
      const lifted = mech?.line.marks.lifted.filter((by) => by === uid).length ?? 0;
      if (lifted > 0) out["shorthanded"] = lifted;
      const framed = (mech?.line.cards ?? []).filter((c) => c.framed === uid).length;
      if (framed > 0) out["framed"] = framed;
      const god = bailiffGod(enemy);
      if (god !== null) out[godGlyph(god)] = 1;
      return out;
    };
    return [
      { figure: FIG.hero, statuses: { ...held(e.statuses), ...marks }, intent: null },
      ...e.enemies.map((x) => {
        const intent = intentOf(x, e);
        return {
          figure: FIG.foe(x.uid),
          statuses: { ...held(x.statuses), ...holds(x.uid as number, x.enemy as string) },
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
 * A new run's seed. For a player who has started a run before, it opens on the Levy's cold open, Boots on the Stair (three troopers on
 * the stair), with tricks and plain cards in the first hand, so a line of three is the first turn's (`compose:fight`).
 * Its first row of the map offers a Rest, a fight, a Stash and the Shop side by side, and its Act 1 offers a hard fight
 * beside a plain one further on.
 */
export const RUN_SEED = 40;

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

/** The act's last fight of Act 2, whose pots a walk has to tip. */
const SUET = "a2_boss";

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

/**
 * The turn's end a plain player takes: the line landed where it fells a foe, else on a Bailiff (his hit doubles each turn
 * he stands), else on the foe with the least health, or the ride with an empty line.
 */
function endOf(s: S): string {
  const lands = (skateObs(s).turn?.ends ?? []).filter((e) => e.kind === "land");
  const foe = (uid: number | null) => encOf(s)?.enemies.find((e) => (e.uid as number) === uid);
  const hp = (uid: number | null): number => foe(uid)?.hp ?? Number.POSITIVE_INFINITY;
  const bailiff = lands.find((e) => bailiffGod(String(foe(e.foe)?.enemy ?? "")) !== null);
  // Suet stands behind his pots, and only a landing on the pot tips one.
  const pot = s.screen.screen === "encounter" && String(s.screen.enc.caseId) === SUET ? skateObs(s).turn?.ends.find((e) => e.kind === "thing") : undefined;
  const best = pot ?? lands.find((e) => e.took.some((t) => t.falls)) ?? bailiff ?? [...lands].sort((a, b) => hp(a.foe) - hp(b.foe))[0];
  return best?.key ?? must(s, (k) => k === END.ride, "end of the turn");
}

/**
 * The fight as it goes on once she has answered what it asks: until then neither end of a turn is offered. The crowd at
 * the Last Park asks which kind of trick she came to do; a plain player says the first.
 */
function answered(s: S): S {
  while (inFight(s) && keyOf(s, (k) => k === END.ride || readEnd(k) !== null) === null) s = press(s, must(s, (k) => k.startsWith("mech:"), "answer to what the fight asks"));
  return s;
}

/** One turn as a plain player takes it: what the fight asks answered, every card that needs no foe, then the landing. */
const turn = (s: S): S => {
  const b = build(answered(s));
  return inFight(b) ? press(b, endOf(b)) : b;
};

/** The last fight `fightOut` fought: its case and the turns it took (a missed moment names it). */
let lastFight = { case: "", turns: 0 };

/** Turns until the fight is over, at most `turns`; `tough`, each turn fought with her health raised (`turn` is no player). */
function fightOut(s: S, turns: number, tough = false): S {
  lastFight = { case: s.screen.screen === "encounter" ? String(s.screen.enc.caseId) : "", turns: 0 };
  for (let i = 0; i < turns && inFight(s); i++) {
    s = turn(!tough ? s : i < WALK_TIRES ? withHealth(s, TOUGH) : worn(withHealth(s, TOUGH)));
    lastFight = { ...lastFight, turns: i + 1 };
  }
  if (inFight(s)) throw new Missed(`${lastFight.case} still stands after ${turns} turns: ${encOf(s)?.enemies.map((e) => `${e.enemy} ${e.hp}`).join(", ")}, the hero at ${s.run.hp}`);
  return s;
}

/** A run's health as given: a walk is fought with Scuff's health raised, as `turn` is no player, and each frame drawn with her own. */
type Health = { readonly hp: number; readonly maxHp: number };
const withHealth = (s: S, h: Health): S => ({ ...s, run: { ...s.run, ...h } });
const TOUGH: Health = { hp: 999, maxHp: 999 };
/**
 * Turns a walk fights before its foes are worn to 1 health: `turn` is no player, a swarm that calls more outlasts its
 * starter deck, and the park's Bailiffs, whose hook doubles each turn, are past any health by their ninth. Suet takes
 * four turns however little is left, one for each pot, and he has to be through by then.
 */
const WALK_TIRES = 4;
/** A fight's foes at 1 health, and Suet's pot as cold, for a walk that has gone on too long. */
function worn(s: S): S {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  for (const e of out.screen.enc.enemies) if (e.hp > 1) e.hp = 1;
  const pot = String(out.screen.enc.caseId) === SUET ? (out.screen.enc.mech?.[LINE] as unknown as LineState | undefined)?.spot.trick : null;
  if (pot != null && pot.n > 1) pot.n = 1;
  return out;
}
/**
 * A frame of a walk fought tough, drawn with a run's own health: the most a run starts with. Regression (T7 r5, the
 * verifier's finding 10): the feat at the boss was drawn at 999 of 999, which no run ever holds, on the composed boss
 * screen and its frames.
 */
const OWN: Health = { hp: game.content.economy.maxHp, maxHp: game.content.economy.maxHp };
export const asDrawn = (s: S): S => withHealth(s, OWN);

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
  if (s.screen.screen !== "encounter") throw new Missed("no fight to plant a hand in");
  const deck = Object.values(s.run.deck) as unknown as readonly { readonly uid: number; readonly card: string }[];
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
  return plantUids(s, uids);
}

/** A copy of a fight whose hand holds exactly these cards of the deck, by uid, wherever they were; the rest of its hand put back on the draw pile. */
function plantUids(s: S, uids: readonly number[]): S {
  const c = structuredClone(s);
  if (c.screen.screen !== "encounter") throw new Missed("no fight to plant a hand in");
  const taken = new Set(uids);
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

/** A copy of a fight with her Energy at the turn's (the economy's): a planted hand's turn begun again. */
function withEnergy(s: S): S {
  const c = structuredClone(s);
  if (c.screen.screen === "encounter") c.screen.enc.player.energy = Math.max(c.screen.enc.player.energy, game.content.economy.energy);
  return c;
}

/**
 * What a fight a moment enters is set up with: its deck (the starter when none), its board parts, the blessings she took
 * whose debts are still owed (`owes`), and those whose debts a feat let go (`paid`).
 */
type Setup = { readonly variant: string | null; readonly deck?: readonly CardKey[]; readonly parts?: readonly PartKey[]; readonly owes?: readonly BlessingId[]; readonly paid?: readonly BlessingId[] };

/**
 * The debt's run state as a run's stops leave it (types.ts `DebtRun`): the blessings `paid` first, each debt let go by a
 * feat; then those she `owes`, each a debt still owed. Each is taken in the act its place in that order
 * gives, as many an act as the act's cap (`perAct`), so the run bar's places by act fill as a run fills them.
 */
function owing(g: Game, owes: readonly BlessingId[], paid: readonly BlessingId[] = []): DebtRun {
  const perAct = Math.max(1, debtTuning(g).perAct);
  const blessings = [...paid, ...owes].map((id, i) => ({ id, god: blessingDef(id).god, act: 1 + Math.floor(i / perAct), debt: i + 1 }));
  return {
    blessings,
    owed: blessings.slice(paid.length).map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: b.act, from: "stash" as const })),
    letGo: blessings.slice(0, paid.length).map((b) => b.debt),
    seen: [],
    nextId: blessings.length + 1,
    offer: null,
    offers: [],
  };
}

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
  if (setup.owes !== undefined || setup.paid !== undefined) state.run.mech = { ...state.run.mech, [DEBT]: owing(played(state), setup.owes ?? [], setup.paid) as never };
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

/** The client's own observation of a state: the pack's, with the turn priced, the gods and the seized tricks (engine.tsx). */
const skateObs = (s: S): SkateObs => engine.observe(s);

/** A card's line data in the pack, or null (line/data.ts; null too while the line cannot read it). */
function lineData(k: CardKey): ReturnType<typeof cardLineOf> {
  const def = game.content.cards[cardId(k)];
  if (def === undefined) return null;
  try {
    return cardLineOf(game, def);
  } catch {
    return null;
  }
}

/** A card's cost at tier 0 in the pack. */
const costOf = (k: CardKey): number => {
  const def = game.content.cards[cardId(k)];
  return def === undefined || def.type === "junk" ? 99 : def.base.cost;
};

/** The pack's tricks of a kind, the most of that kind's symbols for their energy first (line/data.ts `CardLine.symbols`). */
function tricksOf(kind: Kind): CardKey[] {
  const worth = (k: CardKey): number => (lineData(k)?.symbols[0][kind] ?? 0) / Math.max(1, costOf(k));
  return CARD_KEYS.filter((k) => lineData(k)?.kind === kind && (lineData(k)?.symbols[0][kind] ?? 0) > 0).sort((a, b) => worth(b) - worth(a) || costOf(a) - costOf(b));
}

/** A deck for a moment that builds a bar of a kind: the kind's best three tricks, three of each, and two Ollies. */
const kindDeck = (kind: Kind): CardKey[] => [...tricksOf(kind).slice(0, 3).flatMap((k) => [k, k, k]), "ollie", "ollie"];

/** Plays a card of the hand by its uid: with no foe, or at the first foe it can be played on. */
function playUid(s: S, uid: number): S {
  return press(s, must(s, (k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`), `a play of card ${uid}`));
}

/**
 * Builds the bar to `n` of a kind over as many turns as it takes, at most four: each turn plants a hand of the kind's best
 * tricks the deck holds (`plant`), plays them while the energy lasts, and rides on until the bar holds `n`. The deck must
 * hold them (`kindDeck`). The ride's price is paid as a player pays it.
 */
function kindLine(s: S, kind: Kind, n: number, seen?: (s: S) => void): S {
  for (let turn = 0; turn < 4; turn++) {
    const best = tricksOf(kind);
    const deck = Object.values(s.run.deck) as unknown as readonly { readonly card: string }[];
    const have = best.flatMap((k) => deck.filter((c) => c.card === cardId(k)).map(() => k)).slice(0, 5);
    if (have.length === 0) throw new Missed(`the deck holds no ${kind} trick`);
    s = plant(s, have);
    for (const k of have) {
      if (mechIn(s).line.bar[kind] >= n) return s;
      const h = encOf(s)?.hand.find((x) => x.card === cardId(k));
      if (h === undefined || !h.playable) continue;
      s = playUid(s, h.uid as number);
      seen?.(s);
      if (!inFight(s)) throw new Missed(`the fight ended while the ${kind}s were built`);
    }
    if (mechIn(s).line.bar[kind] >= n) return s;
    s = press(s, must(s, (k) => k === END.ride, "ride"));
    if (!inFight(s)) throw new Missed(`the fight ended while the ${kind}s rode`);
  }
  throw new Missed(`four turns never held ${n} ${kind}s on the bar`);
}

/** The line's tuning in a state's game. */
const lineTuningOf = (s: S) => lineTuning(played(s));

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

/** Whether a run opens on the Levy's three on the stair, and how many runs may go by before one does. */
const opensOnTheLevy = (s: S): boolean => s.screen.screen === "encounter" && partyOfMark(game.content.cases[s.screen.enc.caseId]?.marks?.[0]) === "conscripts";
const LONGEST = 12;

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
  /** A new run of a player who has started some before, the first of theirs to open on the Levy's three; `fresh`: a player's very first. */
  const run = (difficulty: "regular" | "hard" = "regular", fresh = false): S => {
    const start = (profile: typeof engine.profiles.fresh): S => engine.newRun({ seed: runSeed, difficulty, variant }, profile);
    let profile = engine.profiles.fresh, s = start(profile);
    for (let i = 0; !fresh && i < LONGEST && (i === 0 || !opensOnTheLevy(s)); i++) s = start((profile = engine.profiles.started(profile, s)));
    return s;
  };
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

  // The cold open: the Levy's three troopers on the stair, as every run after a player's first may open; its deck, its map
  // and a hand of ten (the hand's cap) drawn over it; a line of three tricks open, a landing marked on each trooper and
  // the sticker saying "Ride on" (`compose:fight`); and the landing held where it lands, at each motion level.
  moment("the cold open", () => {
    const s = run();
    if (!opensOnTheLevy(s)) throw new Missed("no new run opens on the Levy's cold open");
    push("fight", s);
    push("fight-deck", s, [`drawer:${CONTROL.deck}`]);
    push("fight-map", s, [`drawer:${CONTROL.map}`]);
    push("fight-hand-10", withHand(s, game.content.economy.handCap));
    const lined = build(s, 3);
    if (mechIn(lined).line.cards.length !== 3) throw new Missed(`the first hand builds a line of ${mechIn(lined).line.cards.length}, not three`);
    push("fight-line", lined, [composeTag("fight")]);
    const land = must(lined, (k) => readEnd(k)?.t === "land", "landing");
    for (const level of ["off", "light", "lively"] as const) blow(`fight-land-${level}`, lined, land, level);
  });

  // A player's very first fight, which comes after the lessons (lesson.ts).
  moment("a player's first fight", () => push("fight-first-run", run("regular", true)));

  // Hard: a new run's first hand with the Pebble in it, where the player first meets it.
  moment("the cold open on Hard", () => {
    const s = run("hard");
    if (!(encOf(s)?.hand.some((h) => h.card === game.content.hardJunk) ?? false)) throw new Missed("Hard's Pebble is not in the first hand");
    push("fight-hard", s);
  });

  // A run walked: the cold open fought out; its reward (the gods' offer beside the cards, as the probe pack stands it);
  // the opening stash, two parts and the wrapped gift (`compose:home`), where she takes the gift, a debt she then carries
  // on the run bar, and the first part; the map with the offer still open, had she left it; the board under the stash's
  // scene (a1-home); and from there each stop of the first row that is no fight, the page it opens (a Rest with the gods'
  // offer of two, `compose:offer`, the rest and the fix it gives; the Stash's three things; the Shop). Then the act is walked toward the nearest
  // hard fight, each fight fought with her health raised (`turn` is no player) and drawn with her own: the map with a
  // hard fight beside a plain one (`compose:run`), which the run takes, and the part it pays; then plain fights: Act 1's
  // boss with what she owes standing beside it; every scene the map plays; each act's first board; the run won.
  moment("the run walked", () => {
    let s = fightOut(run(), 30);
    if (s.screen.screen !== "reward") throw new Missed(`the cold open ended on ${s.screen.screen}, not its reward`);
    // The cold open's reward: three cards, with the gods' offer beside them where the pack stands it there.
    push("reward", s);
    s = press(s, must(s, (k) => k.startsWith("takeCard:"), "card"));
    // Velvet's scene plays over the stash, before anything of hers is taken (content/map.ts).
    pushScenes(s);
    s = pastScenes(s);
    const stash = obsOf(s);
    const wrapped = offerOf(stash)
      .map((h) => readHub(h.key as string))
      .find((x) => x?.t === "take");
    if (stash.screen.view !== "reward" || stash.screen.choice.choice === "card" || wrapped?.t !== "take") throw new Missed("the opening stash is not its parts beside the gods' offer");
    push("stash", s, [composeTag("home")]);
    // Where the pack keeps the offer open on the map until she walks on, the map with the stash's part taken and the
    // wrapped gift left.
    const left = s;
    moment("the map with the offer open", () => {
      const on = pastScenes(press(left, must(left, (k) => k.startsWith("takeRelic:"), "part")));
      if (on.screen.screen === "board" && offerOf(obsOf(on)).length > 0) push("run-offer", on);
    });
    // A blessing taken at the stash, and the map after it: the debt on the run bar and the blessing in Act 1's place.
    // The walk goes on without it: a plain player who owes meets a Bailiff in every fight, whose hit doubles while a
    // Greedygut holds her (`turn` is no player).
    moment("the map owing", () => {
      let o = press(left, HUB.take(wrapped.id));
      while (keyOf(o, (k) => k.startsWith("takeRelic:")) === null && o.screen.screen === "reward") o = onward(o);
      o = pastScenes(press(o, must(o, (k) => k.startsWith("takeRelic:"), "part")));
      if (o.screen.screen !== "board" || skateObs(o).gods.owed.length === 0) throw new Missed("the blessing taken left no debt on the map");
      push("run-owing", o);
    });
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
          const shown = offerOf(obsOf(rest)).filter((h) => readHub(h.key as string)?.t === "take");
          // The gods' offer at a Rest (`compose:offer`; LN577, LN597): as many blessings as an offer shows, and Walk on.
          if (shown.length !== debtTuning(played(rest)).shown || keyOf(rest, (k) => k === HUB.walk) === null) throw new Missed(`the Rest offers ${shown.length} blessings${keyOf(rest, (k) => k === HUB.walk) === null ? " and no Walk on" : ""}`);
          push("rest-offer", rest, [composeTag("offer")]);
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
        s = fightOut(s, 80, true);
        continue;
      }
      const stops = stopsOn(s);
      if (stops.length === 0) {
        // The hard fight's reward: one part of three, drawn once, before it is taken.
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
    if (end.view !== "over" || end.result !== "won") throw new Missed(`the walked run ended ${end.view === "over" ? end.result : `on ${end.view}`} in act ${s.run.act} at ${s.run.hp} of ${s.run.maxHp} health, in ${lastFight.case} on its turn ${lastFight.turns}`);
    if (s.run.act !== last) throw new Missed(`the walked run ended in act ${s.run.act}`);
    push("ending-won", shown(s));
  });

  // The lost ending: the cold open, its turns ended with nothing played (an empty line stays on, and they close in) until
  // Scuff falls.
  moment("the ending, lost", () => {
    let s = run();
    for (let i = 0; i < 40 && inFight(s); i++) s = press(s, must(s, (k) => k === END.ride, "end of the turn"));
    if (s.screen.screen !== "over") throw new Missed("Scuff never fell");
    push("ending-lost", s);
  });

  // A debt at Act 1's boss (synthesis 7.1): a blessing of the Carver taken, so his Bailiff walks in on
  // the first turn beside the Pay Wagon; spins built to four over the turns it takes, the counter under the bar saying
  // how many more as it comes within reach; the 720 on the bar to land (`compose:boss`); landed, the feat lets the debt
  // go (LN263, LN498) and the gods say the owner's line.
  moment("a feat at the boss", () => {
    let s = withHealth(at("a1_boss", { deck: kindDeck("spin"), owes: ["frenzy"] }), TOUGH);
    if (!mechIn(s).debt.owed.some((d) => d.stands !== null)) throw new Missed("the boss opens with no Bailiff standing for the debt");
    push("boss-bailiff", asDrawn(s));
    let counted = false;
    s = kindLine(s, "spin", lineTuningOf(s).seven20, (x) => {
      if (!counted && mechIn(x).line.counter !== null) {
        counted = true;
        push("line-counter", asDrawn(x));
      }
    });
    if (!counted) missed.push("the counter never showed under the bar while the spins were built");
    push("boss-720", asDrawn(s), [composeTag("boss")]);
    // On whoever stands before the Wagon, and through him into it.
    const land = END.land(foeOf(s, "unpaid"));
    blow("boss-720-land", asDrawn(s), land);
    const after = press(s, land);
    if (skateObs(after).gods.letGo === 0) throw new Missed("the 720 let no debt go");
    push("boss-let-go", asDrawn(after));
  });

  // The bar of four kinds: a trick of each kind the deck of five deals, played while the energy lasts.
  moment("the bar", () => {
    const deck = KINDS.flatMap((k) => tricksOf(k).slice(0, 1));
    if (deck.length < 4) throw new Missed(`the pack has tricks of ${deck.length} kinds`);
    let s = at("a1_first_boots", { deck: [...deck, "ollie"] });
    for (const k of deck) {
      const h = encOf(s)?.hand.find((x) => x.card === cardId(k));
      if (h !== undefined && h.playable) s = playUid(s, h.uid as number);
    }
    if (KINDS.filter((k) => mechIn(s).line.bar[k] > 0).length < 2) throw new Missed("the bar holds fewer than two kinds");
    push("line-bar", s);
  });

  // A ride with Grip (LN600, LN609): Hands tricks played, the line ridden into the troopers' turn; a Grip covers the turn
  // that takes her health, the closing-in hit counts up, and the line is kept.
  moment("a ride, and Grip spent", () => {
    let s = at("a1_first_boots", { deck: kindDeck("hands") });
    s = kindLine(s, "hands", 1);
    if (mechIn(s).line.grip === 0) throw new Missed("the Hands gave no Grip");
    push("line-open", s);
    const before = mechIn(s).line;
    s = press(s, must(s, (k) => k === END.ride, "ride"));
    const rode = mechIn(s).line;
    if (rode.closing.turns === 0 || rode.cards.length < before.cards.length) throw new Missed("the line did not ride, or lost a card");
    push("line-ridden", s);
  });

  // Dead Hang (2.5): four Hands leading the line, ridden: the closing-in hit is held, not taken. At a spot of no Hands
  // (the Levy's ledges), where her Grip takes nothing off the hit.
  moment("Dead Hang", () => {
    let s = withHealth(at("a1_sacks", { deck: kindDeck("hands") }), TOUGH);
    s = kindLine(s, "hands", 4);
    s = press(s, must(s, (k) => k === END.ride, "ride"));
    if (mechIn(s).line.held === 0) throw new Missed("Dead Hang held nothing");
    push("line-held", asDrawn(s));
  });

  // A Bailiff in a plain fight while she owes (every fight until the debt is paid).
  moment("a Bailiff comes in", () => {
    const s = at("a1_first_boots", { owes: ["callus"] });
    if (!mechIn(s).debt.owed.some((d) => d.stands !== null)) throw new Missed("no Bailiff stands for the debt");
    push("bailiff-in", s);
  });

  // Her marks, each reached by the foes' own acts, with a line built after: the Provost's man whistles (she cannot ride),
  // an Attendant ropes the spot off (no grinds), a Greedygut grabs her (she lands only on him).
  moment("Whistled", () => {
    const s = build(turn(at("a1_poster")), 3);
    if (!mechIn(s).line.marks.whistled) throw new Missed("no whistle after the first turn");
    push("whistled", s);
  });
  moment("Roped", () => {
    const s = build(turn(turn(at("a1_marble"))), 3);
    if (!mechIn(s).line.marks.roped) throw new Missed("no rope after two turns");
    push("roped", s);
  });
  moment("Grabbed", () => {
    const s = build(turn(at("a2_larder")), 3);
    if (mechIn(s).line.marks.grabbedBy === null) throw new Missed("no grab after the first turn");
    push("grabbed", s);
  });

  // A trick a Wright seized from her discard pile, held until he falls.
  moment("Seized", () => {
    // A Wright seizes a trick, so the deck holds two small ones for her discard pile, and a landing that fells no Wright.
    const small = tricksOf("grind")[0] ?? tricksOf("flip")[0]!;
    const s = build(turn(at("a1_first_shrine", { deck: [small, small, "brace", "brace", "brace"] })), 2);
    if (skateObs(s).seized.length === 0) throw new Missed("no trick seized after the first turn");
    push("seized", s);
  });
  // A card that takes a foe (LN503: Pressure Flip did in the build of 2026-12-16), picked up by a click and waiting for
  // its foe; then played on one. The T4 r4 pool has none (its Pressure Flip takes no foe): then there is no such moment,
  // and the line dragged onto a foe is the gesture that takes one.
  const aiming = CARD_KEYS.find((k) => {
    const def = game.content.cards[cardId(k)];
    return def !== undefined && def.type !== "junk" && needsTarget(def.base);
  });
  if (aiming !== undefined)
    moment("a card aimed", () => {
      // An Ollie in the line first: a card that lands the line on its foe wants one.
      const s = play(at("a1_first_boots", { deck: [aiming, "ollie", "ollie", "brace", "brace"] }), "ollie");
      const uid = inHand(s, aiming);
      const foes = encOf(s)!.enemies.map((e) => e.uid as number);
      push("fight-aim", s, [`${AIM_TAG}:${uid}`]);
      push("fight-aimed", playAt(s, aiming, foes[0]!));
    });

  // The Unbending Captain on the stair, his knights at full size (LN281), with a line of three kinds open (`compose:hard`).
  moment("the Unbending Captain", () => {
    const three = (["flip", "spin", "grind"] as const).flatMap((k) => tricksOf(k).filter((c) => costOf(c) <= 1).slice(0, 1));
    if (three.length < 3) throw new Missed("the pack has no cheap trick of each of three kinds");
    push("hard-captain", play(at("a1_orders", { deck: [...three, "ollie", "brace"] }), ...three), [composeTag("hard")]);
  });

  // The Last Park (LN613, LN614, LN620, LN621; synthesis 2.10), entered on the park's case. She holds the run's eight blessings, as many of each god as the run allows, the last still owed,
  // so its Bailiff stands beside Velvet and the rails' two. The line is built to the 8x4 in one turn, a hand at a time:
  // each hand planted from the deck's tricks of the kinds the bar holds fewest of, and the turn's Energy given again, as
  // the game's own tests plant a line (test/velvet.test.ts). Landed on Velvet, she hangs at 1, and Skate with her is
  // listed beside the kicktail (`compose:last`; promise 32); taken it is the secret ending. Hit again instead, the Receiver
  // stands up out of her.
  moment("the Last Park", () => {
    const g = gameForRun(game, variant === null ? {} : { tuning: variant });
    const perRun = debtTuning(g).perRun;
    const each = Math.ceil(perRun / KINDS.length);
    const eight = KINDS.flatMap((k) => BLESSINGS.filter((id) => blessingDef(id).god === k).slice(0, each)).slice(0, perRun);
    if (eight.length < perRun) throw new Missed(`there are ${eight.length} blessings to hold, not ${perRun}`);
    const deck = KINDS.flatMap((k) => tricksOf(k).slice(0, 3).flatMap((c) => [c, c, c]));
    const asked = at(String(fightId(PARK)), { deck, paid: eight.slice(0, -1), owes: eight.slice(-1) });
    push("last-ask", asked);
    let s = press(asked, must(asked, (k) => k === "mech:line:call:spin", "her answer to the crowd"));
    if (!mechIn(s).debt.owed.some((d) => d.stands !== null)) throw new Missed("the park opens with no Bailiff standing for her debt");
    const kindOfUid = (uid: number): Kind | null => {
      const card = (s.run.deck as unknown as Record<number, { readonly card: string }>)[uid]?.card;
      const key = CARD_KEYS.find((k) => cardId(k) === card);
      return key === undefined ? null : (lineData(key)?.kind ?? null);
    };
    const used = new Set<number>();
    const doubled = (x: S): boolean => KINDS.every((k) => mechIn(x).line.bar[k] >= 8);
    for (let hand = 0; hand < 16 && !doubled(s); hand++) {
      const bar = mechIn(s).line.bar;
      const fewest = [...KINDS].sort((a, b) => bar[a] - bar[b]);
      const free = (Object.values(s.run.deck) as unknown as readonly { readonly uid: number }[]).map((c) => c.uid).filter((u) => !used.has(u));
      const pick = fewest.flatMap((k) => free.filter((u) => kindOfUid(u) === k).slice(0, 2)).slice(0, played(s).content.tuning.draw);
      if (pick.length === 0) throw new Missed(`the deck ran out of tricks with the bar at ${KINDS.map((k) => `${bar[k]} ${k}`).join(", ")}`);
      s = withEnergy(plantUids(s, pick));
      for (const uid of pick) {
        used.add(uid);
        if (encOf(s)?.hand.find((h) => (h.uid as number) === uid)?.playable !== true) continue;
        s = playUid(s, uid);
        if (!inFight(s)) throw new Missed("the park's fight ended while the line was built");
      }
    }
    if (!doubled(s)) throw new Missed(`sixteen hands never made the 8x4 (the bar at ${KINDS.map((k) => `${mechIn(s).line.bar[k]} ${k}`).join(", ")})`);
    const velvet = foeOf(s, foe("velvet"));
    const hung = press(s, END.land(velvet));
    const v = encOf(hung)?.enemies.find((e) => (e.uid as number) === velvet);
    if (v === undefined || v.hp !== lineTuningOf(hung).velvetFloor) throw new Missed(`the 8x4 landed on Velvet leaves her at ${v?.hp ?? "nothing"}, not her floor`);
    push("last-velvet", hung);
    // The turn as the screen is composed: a line begun, a hand held, the turn's Energy, and the skate beside the landings.
    s = withEnergy(build(hung, 2));
    const skate = must(s, (k) => readEnd(k)?.t === "skate", "Skate with her, Velvet at 1 and the 8x4 landed");
    push("last", s, [composeTag("last")]);
    blow("last-skate", s, skate);
    // The secret ending's pictures over the won page, one frame a picture, then the page (T7 r5 p1, looker-rules 4:
    // "YOU WON" alone). Down at Last is drawn over the same won page: the Receiver's fight is not walked to its end.
    moment("the secret ending", () => {
      const won = press(s, skate);
      for (const [key, id] of [["a4-free", "ending-secret"], ["a4-down", "ending-down"]] as const) {
        const n = bibleScene(key).length + bibleScene("a4-page").length;
        for (let k = 0; k <= n; k++) push(k === 0 ? id : `${id}-${k + 1}`, won, [`${ENDING_TAG}:${key}`, k < n ? `${SCENE_TAG}:${k}` : `${ENDING_SEEN_TAG}:${k}`]);
      }
    });
    moment("Velvet at 1, then the Receiver", () => {
      const out = press(s, must(s, (k) => k === END.land(velvet), "landing on Velvet at 1"));
      if (encOf(out)?.enemies.some((e) => e.enemy === foe("receiver")) !== true) throw new Missed("Velvet hit at 1 brought no Receiver");
      push("last-receiver", out);
    });
  });

  // The boards (deals/), as a player who has won on Hard meets them: on the new-run page and on a won run's, each one's
  // first fight with a trick in the line, and a run lost on the one of the longest name.
  moment("the boards", () => {
    out.push({ id: "new-run-boards", tags: ["page:newRun", DEALS_TAG], save: null });
    const won = out.find((f) => f.id === "ending-down-4");
    const lost = out.find((f) => f.id === "ending-lost");
    if (won === undefined || lost === undefined) throw new Missed("no ending to stand the boards on");
    push("ending-boards", stateUnder(game, won.save as S, null, "hard"), [`${ENDING_TAG}:a4-down`, `${ENDING_SEEN_TAG}:3`, DEALS_TAG]);
    const boards = dealsOf(game);
    for (const b of boards) push(`board-${b.id}`, build(engine.newRun({ seed: runSeed, difficulty: "hard", variant: b.tuning }, engine.profiles.fresh), 1));
    push("ending-lost-board", stateUnder(game, lost.save as S, boards.reduce((a, b) => (b.name.length > a.name.length ? b : a)).tuning, "hard"));
  });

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
    const ending = tags.find((t) => t.startsWith(`${ENDING_TAG}:`))?.slice(ENDING_TAG.length + 1);
    if (ending === "a4-free" || ending === "a4-down") {
      send({ kind: "local", msg: { t: "ending", key: ending } });
      const seen = tags.find((t) => t.startsWith(`${ENDING_SEEN_TAG}:`))?.slice(ENDING_SEEN_TAG.length + 1);
      for (let k = Number(seen ?? scene?.slice(SCENE_TAG.length + 1) ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "scene" } });
    }
  },
};
