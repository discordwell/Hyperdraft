// The lesson: six positions of the wine cellar, one thing to do in each. Real fights, dealt and played by the game's own
// rules; what is right is read from the fight once it is played, never written down beside it (test/lessons.test.ts plays
// every way of every one). The page that leads through them: packages/client/src/run/teach.

import type { Action, CardId, CaseDef, Content, EnemyId, EnemySlot, EnemyUid, Game, GameState, Mark, NonEmpty, Observation, Person } from "@yard/core";
import { actionId, buildExampleState, cardUid, spendAction } from "@yard/core";
import { GOON, SEWER_RAT } from "./act1/enemies.ts";
import { BRIDGET } from "./act1/people.ts";
import { WINE_CELLAR, wineCellar } from "./act1/wine-cellar.ts";
import { DUCK, GUMSHOE, JAB, ROUGH_UP, SWEET_TALK, starterCards } from "./cards/starter.ts";
import { rewardCards } from "./cards/index.ts";
import { inOrder, step, symbols, wave } from "./dsl.ts";

/** The case every position is dealt from. */
export const LESSON_CASE = WINE_CELLAR;

/** What came of a lesson's turn, as the player sees it. */
export type LessonEnd = {
  /** How the case ended: every step filled, or nobody left standing; null while it goes on. */
  readonly closed: "steps" | "fists" | null;
  readonly filled: number;
  readonly lost: number;
};

export type Lesson = {
  /** The one thing to do. `{lips}` in a line stands for the symbol. */
  readonly asks: string;
  /** The same on a phone, where it names a way of the hand: a tap on the card, and the press that comes up beside it. */
  readonly taps?: string;
  /** Why it came out as it did: said once the board has shown it. */
  readonly answer: string;
  readonly wrong: string;
  readonly start: () => { readonly game: Game; readonly state: GameState };
  /** What the turn has to come to. */
  readonly wants: Partial<LessonEnd>;
  /** One way there: the way the page shows after a wrong turn, and from the start where the hand has yet to learn how (`shows`). */
  readonly way: readonly Action[];
  readonly shows?: true;
};

const cardOf = (id: CardId) => [...starterCards, ...rewardCards].find((c) => c.id === id)!;
const name = (id: CardId): string => cardOf(id).name;

type Spot = {
  /** The steps, the first so many of them filled already. */
  readonly steps: CaseDef["beats"];
  readonly filled?: number;
  readonly people?: readonly Person[];
  /** Who stands there, and with how much health where it is not all of it. */
  readonly foes: NonEmpty<{ readonly enemy: EnemyId; readonly hp?: number }>;
  /** They have only just come in, so they sit this turn out. */
  readonly justIn?: true;
  /** Who waits at the door, and comes in as the turn ends. */
  readonly next?: EnemyId;
  /** All the cards there are: nothing lies in the draw pile, so a card that draws would say "Draw 0 cards" here. */
  readonly hand: readonly CardId[];
};

/** A Goon grabs or punches as it falls out: in a lesson he punches. */
const PUNCH = actionId("punch");
const who = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const maid = (at: Mark): Person => ({ who: BRIDGET, at });
const AMONG_THE_BARRELS = maid(0.07);
const THE_DOOR: Mark = { x: 0.53, lift: 0.34 };

const calmHer = step("calm_her", "Calm her", [symbols(1, "lips")], { at: 0.15, pose: "lips", faces: "left", subject: { person: BRIDGET } });
const theBottle = (n: number) => step("find_the_bottle", "Find the bottle", [symbols(n, "book")], { at: 0.15, pose: "lens", subject: { thing: "the wine rack", at: 0.33 } });
const theDoor = (n: number) => step("the_locked_door", "The locked door", [symbols(n, "key")], { at: 0.15, pose: "key", subject: { thing: "the cellar door", at: { x: 0.58, lift: 0.34 } } });
const getHerOut = (n: number) => step("get_her_out", "Get her out", [symbols(n, "boot")], { at: 0.15, pose: "boot" });

/** A fight in the wine cellar as `s` has it: the case is the cellar's own but for who and what is in it. */
function spot(game: Game, s: Spot): { readonly game: Game; readonly state: GameState } {
  const { mech: _candle, grows: _day, ...cellar } = wineCellar;
  const kase: CaseDef = {
    ...cellar,
    people: s.people ?? [AMONG_THE_BARRELS],
    enemies: s.foes.map((f) => who(f.enemy)),
    waves: s.next === undefined ? [] : [wave([who(s.next)], 2, undefined, { waits: THE_DOOR })],
    scene: { name: cellar.scene.name, pattern: null },
    beats: s.steps,
    followUps: [],
  };
  const { tunings: _none, ...plain } = game;
  const content: Content = { ...game.content, cases: { ...game.content.cases, [WINE_CELLAR]: kase } };
  const own: Game = { ...plain, content };
  const deck = s.hand.map((card, i) => ({ label: `${i}`, card, upgraded: false }));
  const dealt = buildExampleState(own, {
    case: WINE_CELLAR, difficulty: "regular", hp: 70, gold: 0, deck, relics: [], flags: [],
    shuffles: [deck.map((d) => d.label)],
    enemies: Object.fromEntries(s.foes.map((_, i) => [`${i + 1}`, i + 1])),
    picks: s.foes.flatMap((f, i) => (f.enemy === GOON ? [{ actor: `${i + 1}`, turn: 1, action: PUNCH }] : [])),
    ...(s.justIn === true ? {} : { acting: true as const }),
  });
  // What is stated of the deal is over with it: from here the fight rolls as any other.
  const state: GameState = { ...dealt, run: { ...dealt.run, forced: {} } };
  if (state.screen.screen !== "encounter") throw new Error("a lesson's fight was over before it began");
  const { enc } = state.screen;
  s.foes.forEach((f, i) => { if (f.hp !== undefined) enc.enemies[i]!.hp = f.hp; });
  for (const beat of enc.progress.beats.slice(0, s.filled ?? 0)) for (const at of beat.steps) Object.assign(at, { placed: at.def.goals.reduce((n, g) => n + ("count" in g ? g.count : 0), 0), filled: true });
  return { game: own, state };
}

const rat = { enemy: SEWER_RAT };
const goon = { enemy: GOON };
/** The cards of a `way` are named by their places in the hand, from 1: a deck dealt whole is numbered so. */
const play = (place: number, target: number | null = null): Action => ({ t: "play", card: cardUid(place), target: target as EnemyUid | null });
const spend = (...places: number[]): Action => spendAction(places.map(cardUid));

const SHAKE_HIM_DOWN = rewardCards.find((c) => c.name === "Shake the Truth Out")!.id;

export const lessonsOf = (game: Game): readonly Lesson[] => [
  {
    // a card for its deed
    asks: `The rat bites when your turn ends. Drag ${name(JAB)} onto it.`,
    taps: `The rat bites when your turn ends. Tap ${name(JAB)}, then PLAY.`,
    answer: "Nobody left standing is one way to end a fight.",
    wrong: `It's still there. ${name(JAB)} is the card that hits.`,
    start: () => spot(game, { steps: inOrder(calmHer), foes: [rat], hand: [JAB, DUCK] }),
    wants: { closed: "fists", lost: 0 },
    way: [play(1, 1)],
    shows: true,
  },
  {
    // a card for its symbol
    asks: `Calming her takes {lips}. Drag ${name(SWEET_TALK)} into a slot, which is free, and end your turn.`,
    taps: `Calming her takes {lips}. Tap ${name(SWEET_TALK)}, then SPEND, which is free, and end your turn.`,
    answer: "A card gives you what it does or its symbol. Never both.",
    wrong: "Her step got no {lips}. The card has to lie in a slot when you end your turn.",
    start: () => spot(game, { steps: inOrder(calmHer, theDoor(2)), foes: [rat], justIn: true, hand: [DUCK, SWEET_TALK] }),
    wants: { filled: 1 },
    way: [spend(2)],
    shows: true,
  },
  {
    // the case closed, and nobody shot
    asks: "Too many to fight. Fill the last two steps instead.",
    answer: "The last step closed the case, so nobody got to swing.",
    wrong: "The case was still open, so they all swung.",
    start: () => spot(game, { steps: inOrder(calmHer, theDoor(1), getHerOut(1)), filled: 1, foes: [goon, rat, rat], hand: [ROUGH_UP, SWEET_TALK, DUCK, JAB] }),
    wants: { closed: "steps" },
    way: [spend(3, 4)],
  },
  {
    // who comes in when, and Block
    asks: `The number at the heart is the health this turn will cost you. Play ${name(DUCK)} until it's gone.`,
    answer: "Block stopped him. His friend came in, as the door's sign said.",
    wrong: "Not enough Block: he hit you for the rest.",
    start: () => spot(game, { steps: inOrder(theBottle(3)), foes: [goon], next: GOON, hand: [DUCK, JAB, DUCK, JAB] }),
    wants: { closed: null, lost: 0 },
    way: [play(1), play(3), spend()],
  },
  {
    // the Hunch
    asks: "You're one {book} short. Spend four different symbols in one turn and you get a wild, which counts as any symbol.",
    answer: "The wild was your second {book}. Two cards that fit nothing would have given you one too.",
    wrong: "It takes four different symbols in the same turn. Count them along the bottom of the cards.",
    start: () => spot(game, { steps: inOrder(calmHer, theBottle(2)), filled: 1, foes: [goon], hand: [SWEET_TALK, GUMSHOE, JAB, SHAKE_HIM_DOWN] }),
    wants: { closed: "steps" },
    way: [spend(2, 4)],
  },
  {
    // when to stop hitting
    asks: "You could put him down, but his friend comes in next turn. Close the case now instead.",
    answer: "You could hit people all night. Look at what the case still needs first.",
    wrong: "The next one's already in. All the case wanted was {boot} {boot}.",
    start: () => spot(game, { steps: inOrder(calmHer, theDoor(1), getHerOut(2)), filled: 2, foes: [{ enemy: GOON, hp: 8 }, rat, rat], next: GOON, hand: [DUCK, ROUGH_UP, SWEET_TALK, JAB] }),
    wants: { closed: "steps" },
    way: [spend(2, 4)],
  },
];

/** What came of it between two looks at the fight. */
export function lessonEnd(was: Observation, now: Observation): LessonEnd {
  const lost = was.run.hp - now.run.hp;
  if (now.screen.view !== "encounter") return { closed: (now.run.byFists ?? 0) > (was.run.byFists ?? 0) ? "fists" : "steps", filled: 0, lost };
  return { closed: null, filled: now.screen.beats.flatMap((b) => b.steps).filter((s) => s.filled).length, lost };
}

/** Whether a turn came to what its lesson wants. */
export const learnt = (l: Lesson, end: LessonEnd): boolean => (Object.keys(l.wants) as (keyof LessonEnd)[]).every((k) => l.wants[k] === end[k]);

/** Whether a lesson's turn is over: the fight has ended, or the turn after it has begun. */
export const lessonOver = (was: Observation, now: Observation): boolean => now.screen.view !== "encounter" || (was.screen.view === "encounter" && now.screen.turn > was.screen.turn);
