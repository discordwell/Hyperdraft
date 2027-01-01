// The tutorial (the shell's lesson/play.ts): the choice every turn ends on, landing the line or riding on, and what makes
// it. Six positions of a fight, each with one thing to do, played by the game's own rules on Regular, for whoever presses
// TUTORIAL on the title or in Settings. Scuff says what is asked and then what came of it, and every number she says is read from the
// position.
//
// A position has one answer. test/lesson.test.tsx plays every way through each of them, so a card, a foe or a rule that
// changes and spoils a step is noticed there.

import type { EnemyState, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, actionId, cardId, cloneState, createLog, legalAction, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Step } from "../../../packages/shell/src/lesson/lead.ts";
import { END } from "../../../packages/shell/src/lesson/lead.ts";
import type { Lesson } from "../../../packages/shell/src/lesson/play.ts";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { ACT1_ROOMS } from "../content/act1.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { NEWCOMER, fight, foe } from "../content/keys.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { engine } from "./engine.tsx";
import { LAND as LAND_WORD, RIDE_ON } from "./line.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { END as ENDS, mechOf, readEnd } from "./shape.tsx";
import { encounterOf } from "./table.tsx";

// ---- the positions -------------------------------------------------------------------------------------------------------

/** A foe as he stands: which of his moves he shows, and his health where he has been hit already; or all the health he has, where it is another here than in the game. */
type Stands = { readonly foe: FoeKey; readonly shows: number; readonly hp?: number; readonly all?: number };

type Position = {
  /** The fight whose place it is; its own foes where `foes` names none. */
  readonly at?: string;
  readonly foes?: readonly Stands[];
  /** The cards on the line, played by the rules, and those in her hand. They are her whole deck, with `next`. */
  readonly line: readonly CardKey[];
  readonly hand?: readonly CardKey[];
  /** What she draws next turn: these and no more, for a card that is on the line already counts for half when it comes round (mechanics/line/stale.ts). */
  readonly next?: readonly CardKey[];
  readonly energy: number;
};

const SEED = 5;

/** A foe as the first fight that has him opens on him. */
function foeIn(state: GameState, k: FoeKey): EnemyState {
  const key = Object.keys(ACT1_ROOMS).find((r) => ACT1_ROOMS[r]!.includes(k));
  if (key === undefined) throw new Error(`lesson.ts: no fight of Act 1 has a ${k}`);
  return fightAt(state, key).enemies.find((e) => e.enemy === foe(k))!;
}

/** The fight of a state, which has one. */
export function fightIn(s: GameState) {
  if (s.screen.screen !== "encounter") throw new Error("lesson.ts: the fight is over");
  return s.screen.enc;
}

/** The run's state at the start of another fight. */
function fightAt(state: GameState, key: string) {
  const s = cloneState(state);
  s.screen = { screen: "board" };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: fight(key), soured: false, street: null });
  return fightIn(s);
}

/** One action by its key, as a press takes it. */
export function press(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`lesson.ts: ${key} is not legal`);
  return r.state;
}

const inHand = (uids: readonly number[]) => uids.map((uid) => ({ uid, paired: false })) as unknown as ReturnType<typeof fightIn>["piles"]["hand"];

/** A position, made from a new run's first fight: a turn already under way, everybody up and about to do what he shows. */
export function position(p: Position): GameState {
  const held = [...p.line, ...(p.hand ?? [])];
  const deck = [...held, ...(p.next ?? [])];
  let s = newRun(game, { seed: seed(SEED), difficulty: "regular", profile: NEW_PROFILE, deck: deck.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })) });
  s.screen = { screen: "encounter", enc: fightAt(s, p.at ?? NEWCOMER) };
  const foes = p.foes?.map((f) => ({ f, is: foeIn(s, f.foe) }));
  const start = fightIn(s);
  // Two men stand in a newcomer's first fight; where a step has three, they stand as the three of the lesson's other fight do.
  if ((foes?.length ?? 0) > start.enemies.length) Object.assign(start, (({ enemies, arrived }) => ({ enemies, arrived }))(fightAt(s, TRICK.at)));
  if (foes !== undefined) start.enemies = foes.map(({ f, is }, i) => ({ ...is, uid: start.enemies[i]!.uid, origin: start.arrived[i]!, hp: f.hp ?? f.all ?? is.hp, maxHp: f.all ?? is.maxHp, intent: { action: actionId(`${f.foe}_${f.shows}`), hesitate: false }, cursor: { ...is.cursor, taken: f.shows + 1 } }));
  for (const e of start.enemies) e.justIn = false;
  start.turn = 2;
  // The fight's opening line is its own, and not the lesson's.
  start.stage.line = null;
  const uids = deck.map((_, i) => i + 1);
  Object.assign(start.piles, { window: [], unseen: [], discard: [], hand: inHand(uids.slice(0, p.line.length)) });
  start.player.energy = 9;
  for (const uid of uids.slice(0, p.line.length)) s = press(s, `play:${uid}`);
  const now = fightIn(s);
  now.player.energy = p.energy;
  now.player.block = 0;
  now.piles.hand = inHand(uids.slice(p.line.length, held.length));
  if (p.next !== undefined) Object.assign(now.piles, { discard: [], unseen: uids.slice(held.length) });
  return s;
}

// ---- reading them --------------------------------------------------------------------------------------------------------

/** A position as the page shows it; `laid`, the state a step begins on. */
export type At = { readonly turn: number; readonly obs: SkateObs; readonly laid?: GameState };

const enc = (at: At) => encounterOf(at.obs)!;
const at = (obs: SkateObs): At | null => {
  const e = encounterOf(obs);
  return e === null ? null : { turn: e.turn, obs };
};
const laid = (s: GameState): At => ({ ...at(engine.observe(s) as SkateObs)!, laid: s });
const onLine = (now: At): number => mechOf(now.obs)!.line.cards.length;
const down = (now: At, was: At): number => enc(was).enemies.length - enc(now).enemies.length;
const lost = (now: At, was: At): number => was.obs.run.hp - now.obs.run.hp;
/** What landing the line would do to the first foe. */
const lands = (now: At): number => mechOf(now.obs)!.line.lands[0]!.landing.deals;

/** What the plain cards on the line put on top. */
const plain = (now: At): number => mechOf(now.obs)!.line.points.plain;

const LAND = LAND_WORD.toUpperCase();
const RIDE = RIDE_ON.toUpperCase();
/** Any card in the hand, and either way to end the turn. */
const CARD = /^play:/;
/** With the line's landing open too, and so its numbers on the page: they say what each card would make of it. */
const CARD_OR_LAND = /^(play|land):/;
const EITHER = new RegExp(`^(land:|${END}$)`);
const LANDS = /^land:/;
const clicks = (): string => ({ mouse: "Click", touch: "Tap", keys: "Pick" })[inputKind()];

// ---- the six -------------------------------------------------------------------------------------------------------------

const by = game.words?.hero ?? "Scuff";
/**
 * Two men, a card and the energy for it. What the card's line takes of one is another number than what it leaves him: both
 * stand by his bar. Regression (2026-12-24): of 12 it took 6, and the 6 on the bar could be either.
 */
const FIRST: Position = { foes: [{ foe: "trooper", shows: 0, all: 10 }, { foe: "trooper", shows: 0, all: 10 }], line: [], hand: ["ollie_flip"], energy: 1 };
/**
 * Two Attendants with their blades drawn back, a flip on the line, and one energy for another or a spin. A flip and a spin take the
 * health of one to the last of it. Regression (2026-12-24): 1 of the 20 ran on to the next, two steps before that is told.
 */
const TWO: Position = { foes: [{ foe: "attendant", shows: 2, all: 20 }, { foe: "attendant", shows: 2, all: 20 }], line: ["ollie_flip"], hand: ["ollie_flip", "ollie_180"], energy: 1 };
/**
 * A captain of the Unbending with his hammer up, and more health than one line of two takes, or two; behind him one who
 * falls to what the line of four leaves over from him, to the last of it, so that one number is seen to run through both;
 * and one who still stands then.
 */
const CAPTAIN: Position = { foes: [{ foe: "knight_captain", shows: 1, hp: 42 }, { foe: "trooper", shows: 0, hp: 7 }, { foe: "trooper", shows: 0 }], line: ["ollie_flip", "ollie_180"], next: ["ollie_flip", "ollie_180"], energy: 0 };
/** One of this much health who falls to the right card, and a knight behind him who hits hard. */
const front = (hp: number): Position => ({ foes: [{ foe: "sergeant", shows: 1, hp }, { foe: "knight", shows: 2 }], line: ["ollie_flip", "ollie_180"], hand: ["ollie", "boneless", "brace"], energy: 1 });
/** The fight whose own foes stand there and whose place has a trick. */
const TRICK: Position & { readonly at: string } = { at: "a1-first-boots", line: ["ollie_flip"], next: ["ollie_180", "boneless", "brace"], energy: 0 };
/** The fights whose places they are, and everybody named for one of them, both in the order they come: first.ts has the places and the bodies fetched. */
export const LESSON_FIGHTS: readonly string[] = [NEWCOMER, TRICK.at];
export const LESSON_FOES: readonly string[] = [FIRST, TWO, CAPTAIN, front(1)].flatMap((p) => p.foes ?? []).map((f) => foe(f.foe));

export function steps(): readonly Step<At>[] {
  const two = position(TWO);
  const [flips, mixed] = [2, 3].map((uid) => lands(laid(press(two, `play:${uid}`))));
  const captain = position(CAPTAIN);
  const once = lands(laid(captain));
  return [
    {
      over: by,
      state: laid(position(FIRST)),
      moves: CARD,
      given: (now) => onLine(now) > 0,
      asks: () => `${clicks()} Ollie Flip, then the stage.`,
      then: [],
      good: () => true,
      answer: `That's my line. Nobody gets hit till I ${LAND} it.`,
    },
    {
      over: by,
      state: laid(two),
      moves: CARD_OR_LAND,
      given: (now) => onLine(now) > 1,
      also: LANDS,
      asks: "One energy left. Play the one that drops somebody.",
      then: [`${LAND} it on one of them.`],
      good: (now, was) => down(now, was) > 0,
      answer: `A flip and a spin hit for ${mixed}. Two flips are only ${flips}.`,
      wrong: (now) => (onLine(now) > 0 ? "I rode on, and they both hit me." : `Two flips are only ${flips}. A flip and a spin hit for ${mixed}.`),
    },
    {
      over: by,
      state: laid(captain),
      moves: EITHER,
      given: () => false,
      asks: (now) => `He has ${enc(now).enemies[0]!.hp} left, and this only hits for ${once}. ${RIDE}: they hit me, and my line stays for next turn.`,
      then: [],
      good: (now) => onLine(now) > 0,
      // The sign of Grip stands by her health from here on, with a 0.
      answer: (now) => `My line's still up. The ride would have taken my spin, but a flip goes in its place. It hits for ${lands(now)}. And with no Grip they knocked me off: ${lineTuning(game).wipeOut.hp} health and an energy. Hand tricks give me Grip.`,
      wrong: "He's still up, and my line's gone.",
    },
    {
      over: by,
      state: laid(press(captain, ENDS.ride)),
      moves: CARD_OR_LAND,
      given: (now) => enc(now).hand.length === 0,
      also: LANDS,
      asks: "Same two again.",
      then: [(now) => `Now it hits for ${lands(now)}. ${LAND} it on him.`],
      good: (now, was) => enc(now).enemies.every((e) => e.uid !== enc(was).enemies[0]!.uid) && down(now, was) > 1,
      answer: `Both down: what's left over hits the next one. Landed twice, it's only ${2 * once}.`,
      wrong: `He's still up. Both tricks first, then ${LAND} it on him.`,
    },
    {
      over: by,
      // The line of the steps before, and a front man whom its hit leaves up by less than a plain card adds.
      state: laid(position(front(once + 3))),
      moves: CARD_OR_LAND,
      given: (now) => enc(now).energy === 0,
      also: LANDS,
      asks: "One energy. Drop the front one, and don't let the other one hurt me.",
      then: [(now) => `${plain(now) > 0 ? `The white ${plain(now)} isn't multiplied. ` : ""}${LAND} it on the front one.`],
      good: (now, was) => down(now, was) > 0 && lost(now, was) === 0,
      answer: "He's down, and I blocked the other one.",
      wrong: (now, was) => (down(now, was) > 0 ? `He's down, but the other one got me for ${lost(now, was)}.` : "He's still up."),
    },
    {
      over: by,
      state: laid(position(TRICK)),
      moves: EITHER,
      given: () => false,
      asks: "Every place has a trick. Read this one's, then do it.",
      then: [],
      good: (now) => mechOf(now.obs)!.line.spot.trick?.state === "done",
      // The names stand under the signs in here, and go with it.
      answer: "Only one of them hit me, and I kept my line. To keep the names under the signs, turn on Names in Settings.",
      wrong: (now, was) => `All three hit me, for ${lost(now, was)}.`,
      // The place's words stand at the page's top, where hers would lie over them.
      low: true,
    },
  ];
}

export const lesson: Lesson<Shape, At> = {
  steps,
  run: ({ laid: s }) => {
    if (s === undefined) throw new Error("lesson.ts: only a step's own position is laid");
    return s;
  },
  at,
  order: (key) => (key === ENDS.ride ? END : readEnd(key)?.t === "land" ? key.slice("endTurn:".length) : CARD.test(key) ? key : null),
};
