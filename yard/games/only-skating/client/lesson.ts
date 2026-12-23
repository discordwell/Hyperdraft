// The lessons before a new player's first run (the shell's wiki/Lessons.tsx): the choice every turn ends on, landing the
// line or riding on, and what makes it. Six positions of a fight, each with one thing to do, played by the game's own
// rules on Regular. Everything legal in a position is open, so a wrong act does what it does. Scuff says what is asked and
// then what came of it, and every number she says is read from the position.
//
// A position has one answer. test/lesson.test.tsx plays every way through each of them, so a card, a foe or a rule that
// changes and spoils a lesson is noticed there.

import type { EnemyState, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, actionId, cardId, cloneState, createLog, legalAction, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Lesson, LessonSeen } from "../../../packages/shell/src/game.ts";
import { ACT1_ROOMS } from "../content/act1.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { NEWCOMER, fight, foe } from "../content/keys.ts";
import { engine } from "./engine.tsx";
import { LAND as LAND_WORD, RIDE_ON } from "./line.tsx";
import type { Shape } from "./shape.tsx";
import { CONTROL, SEL, ZONE, mechOf } from "./shape.tsx";
import { encounterOf } from "./table.tsx";

type Seen = LessonSeen<Shape>;

// ---- the positions -------------------------------------------------------------------------------------------------------

/** A foe as he stands: which of his moves he shows, and his health where he has been hit already. */
type Stands = { readonly foe: FoeKey; readonly shows: number; readonly hp?: number };

type Position = {
  /** The fight whose place it is; its own foes where `foes` names none. */
  readonly at?: string;
  readonly foes?: readonly Stands[];
  /** The cards on the line, played by the rules, and those in her hand. They are her whole deck. */
  readonly line: readonly CardKey[];
  readonly hand?: readonly CardKey[];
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
  const deck = [...p.line, ...(p.hand ?? [])];
  let s = newRun(game, { seed: seed(SEED), difficulty: "regular", profile: NEW_PROFILE, deck: deck.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })) });
  s.screen = { screen: "encounter", enc: fightAt(s, p.at ?? NEWCOMER) };
  const foes = p.foes?.map((f) => ({ f, is: foeIn(s, f.foe) }));
  const start = fightIn(s);
  if (foes !== undefined) start.enemies = foes.map(({ f, is }, i) => ({ ...is, uid: start.enemies[i]!.uid, origin: start.arrived[i]!, hp: f.hp ?? is.hp, intent: { action: actionId(`${f.foe}_${f.shows}`), hesitate: false }, cursor: { ...is.cursor, taken: f.shows + 1 } }));
  for (const e of start.enemies) e.justIn = false;
  start.turn = 2;
  const uids = deck.map((_, i) => i + 1);
  Object.assign(start.piles, { window: [], unseen: [], discard: [], hand: inHand(uids.slice(0, p.line.length)) });
  start.player.energy = 9;
  for (const uid of uids.slice(0, p.line.length)) s = press(s, `play:${uid}`);
  const now = fightIn(s);
  now.player.energy = p.energy;
  now.player.block = 0;
  now.piles.hand = inHand(uids.slice(p.line.length));
  return s;
}

// ---- reading them --------------------------------------------------------------------------------------------------------

const enc = (o: Seen["obs"]) => encounterOf(o)!;
/** How many turns she has ended in it. */
const ended = (s: Seen): number => enc(s.obs).turn - enc(s.from).turn;
const down = (s: Seen): number => enc(s.from).enemies.length - enc(s.obs).enemies.length;
const lost = (s: Seen): number => s.from.run.hp - s.obs.run.hp;
const onLine = (s: Seen): number => mechOf(s.obs)!.line.cards.length;
/** What landing the line now would do to a foe, by his place, and whether anybody falls. */
const landing = (o: Seen["obs"], at = 0) => mechOf(o)!.line.lands[at]!.landing;
const lands = (s: GameState, at = 0): number => landing(engine.observe(s), at).deals;
const drops = (o: Seen["obs"]): boolean => mechOf(o)!.line.lands.some((l) => l.landing.fells.length > 0);

const good = (says: string) => ({ good: true, says });
const wrong = (says: string) => ({ good: false, says });

// ---- where the words point -------------------------------------------------------------------------------------------------

const HAND = `[data-zone="${ZONE.hand}"]`;
const RIDE = SEL.control(CONTROL.endTurn);
const LAND = "[data-land]";
const BOARD = '[data-region="spot-board"]';
/** The foes' numbers and intents, the line's, and what the fight says, which the words never stand on. */
const NUMBERS = `[data-plate-of], [data-region="captions"], [data-intent-of], [data-land], ${SEL.control(CONTROL.line)}, ${BOARD}`;

const by = game.words?.hero ?? "Scuff";
const LANDS = LAND_WORD.toUpperCase();
const RIDES = RIDE_ON.toUpperCase();
const clicks = (s: Seen): string => ({ mouse: "Click", touch: "Tap", keys: "Pick" })[s.input];

// ---- the six -------------------------------------------------------------------------------------------------------------

/** Two attendants with their brooms up, and a flip on the line. */
const TWO: Position = { foes: [{ foe: "attendant", shows: 2 }, { foe: "attendant", shows: 2 }], line: ["ollie_flip"], hand: ["ollie_flip", "ollie_180"], energy: 1 };
const [FLIP, SPIN] = [2, 3];
/** The Provost with his pistol out, and what one landing leaves him. */
const PROVOST: Position = { foes: [{ foe: "marshal", shows: 1, hp: 45 }, { foe: "sister", shows: 1 }], line: ["ollie_flip", "ollie_180"], energy: 0 };

export const lessons: readonly Lesson<Shape>[] = [
  {
    id: "line",
    by,
    state: () => position({ foes: [{ foe: "trooper", shows: 0 }, { foe: "trooper", shows: 0 }], line: [], hand: ["ollie_flip"], energy: 1 }),
    asks: (s) => ({ says: `${clicks(s)} Ollie Flip, then the stage.`, at: HAND, clear: NUMBERS }),
    came: (s) => (onLine(s) > 0 ? good(`That's my line. Nobody gets hit till I ${LANDS} it.`) : ended(s) > 0 ? wrong("I rode on with nothing. Play the card first.") : null),
  },
  {
    id: "mix",
    by,
    state: () => position(TWO),
    asks: () => ({ says: "One energy left. Play the one that drops somebody.", at: HAND, clear: NUMBERS }),
    came: (s) => {
      if (onLine(s) < 2 && ended(s) === 0) return null;
      const from = position(TWO);
      const [same, mixed] = [lands(press(from, `play:${FLIP}`)), lands(press(from, `play:${SPIN}`))];
      return ended(s) === 0 && drops(s.obs) ? good(`A flip and a spin hit for ${mixed}. Two flips are only ${same}.`) : wrong(`Two flips are only ${same}. A flip and a spin hit for ${mixed}.`);
    },
  },
  {
    id: "land",
    by,
    state: () => press(position(TWO), `play:${SPIN}`),
    asks: () => ({ says: `That's enough to drop one. ${LANDS} it on him.`, at: LAND, clear: NUMBERS }),
    came: (s) => (ended(s) === 0 ? null : down(s) > 0 ? good("He's down before he could hit me.") : wrong("I could have dropped one. They both hit me instead.")),
  },
  {
    id: "ride",
    by,
    state: () => position(PROVOST),
    asks: (s) =>
      ended(s) === 0
        ? { says: `He has ${enc(s.obs).enemies[0]!.hp} left, and this only hits for ${landing(s.obs).deals}. ${RIDES}: the line stays.`, at: RIDE, clear: NUMBERS }
        : { says: `He knocked me off, but the line's still up. Same two again, then ${LANDS} it on him.`, at: HAND, clear: NUMBERS },
    came: (s) => {
      if (enc(s.obs).enemies.every((e) => e.uid !== enc(s.from).enemies[0]!.uid)) {
        const once = lands(position(PROVOST));
        let on = press(position(PROVOST), "endTurn:ride");
        for (const c of [...fightIn(on).piles.hand]) on = press(on, `play:${c.uid}`);
        return good(`${lands(on)} in one line. Landed twice, it's only ${2 * once}.`);
      }
      if (ended(s) === 0 || (ended(s) === 1 && onLine(s) > 0)) return null;
      return ended(s) === 1 ? wrong("He's still up, and my line's gone.") : wrong(`He's still up. Play both, then ${LANDS} it on him.`);
    },
  },
  {
    id: "block",
    by,
    state: () => position({ foes: [{ foe: "trooper", shows: 0, hp: 9 }, { foe: "wright", shows: 2 }], line: ["ollie_flip"], hand: ["ollie", "boneless", "brace"], energy: 1 }),
    asks: () => ({ says: "One energy. Drop the front one, and don't let the other one hurt me.", at: HAND, clear: NUMBERS }),
    came: (s) => {
      if (ended(s) === 0) return null;
      if (down(s) > 0) return lost(s) === 0 ? good("He's down, and I blocked the other one.") : wrong(`He's down, but the other one got me for ${lost(s)}.`);
      return wrong("He's still up.");
    },
  },
  {
    id: "spot",
    by,
    state: () => position({ at: "a1-first-boots", line: ["ollie_flip"], energy: 0 }),
    asks: () => ({ says: "This place has a trick of its own. It's up on the board. Do that.", at: BOARD, clear: NUMBERS }),
    came: (s) => (ended(s) === 0 ? null : mechOf(s.obs)!.line.spot.trick?.state === "done" ? good("Only one of them hit me, and I kept my line.") : wrong(`All three hit me, for ${lost(s)}.`)),
  },
];
