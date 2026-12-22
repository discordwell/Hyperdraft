// The first fight's guide (the shell's wiki/Tutorial.tsx): the one choice the game is made of, landing the line or riding
// on, learnt by doing it. Scuff says a short line beside the thing to press, and it goes once it is pressed. It stands in
// the fight a new player's first run opens on (content/keys.ts `NEWCOMER`): two troopers who are still doing up their
// boots, so her first ride costs nothing; and in any fight once Settings is asked for it again.

import type { TutorialSeen, TutorialStep } from "../../../packages/shell/src/game.ts";
import { NEWCOMER, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { LAND as LAND_WORD, RIDE_ON } from "./line.tsx";
import type { Shape } from "./shape.tsx";
import { CONTROL, SEL, ZONE, mechOf, readEnd } from "./shape.tsx";
import { encounterOf } from "./table.tsx";

type Seen = TutorialSeen<Shape>;

const enc = (s: Seen) => encounterOf(s.obs);
const newBoots = (s: Seen): boolean => enc(s)?.case.id === fight(NEWCOMER);
/** Her words wait while a card is up: the stage says how it is played (fight.tsx `StageTake`), and the card is there to be read. */
const here = (s: Seen): boolean => (newBoots(s) || s.again) && s.model.aim === null;
const turn = (s: Seen): number => enc(s)?.turn ?? 1;
const energy = (s: Seen): number => enc(s)?.energy ?? 0;
const tricks = (s: Seen): number => mechOf(s.obs)?.line.cards.length ?? 0;
/** How the last step ended a turn: a landing, a ride, or neither. */
const ended = (s: Seen): "land" | "ride" | null => {
  const end = s.step === null ? null : readEnd(s.step.key as string);
  return end === null ? null : end.t === "ride" ? "ride" : "land";
};
const press = (s: Seen): string => ({ mouse: "Click", touch: "Tap", keys: "Pick" })[s.input];

/** The whole hand: the words stand over it, under her. */
const HAND = `[data-zone="${ZONE.hand}"]`;
const RIDE = SEL.control(CONTROL.endTurn);
const LAND = "[data-land]";
/** The foes' numbers and intents and the line's, which the words never stand on. */
const NUMBERS = `[data-plate-of], [data-intent-of], [data-land], ${SEL.control(CONTROL.line)}`;
const by = game.words?.hero ?? "Scuff";
const RIDE_WORD = RIDE_ON.toUpperCase();

export const tutorial: readonly TutorialStep<Shape>[] = [
  { id: "trick", by, says: (s) => `${press(s)} a trick, then the stage. It goes on my line.`, at: HAND, clear: NUMBERS, when: here, done: (s) => tricks(s) > 0 || ended(s) !== null },
  { id: "stack", by, says: () => "Now another. The whole line is one big hit.", at: HAND, clear: NUMBERS, when: here, done: (s) => energy(s) === 0 || tricks(s) > 2 || ended(s) !== null },
  {
    id: "ride",
    by,
    says: (s) => (newBoots(s) ? `They're still doing up their boots. ${RIDE_WORD}: the line stays.` : `${RIDE_WORD}: the line stays, but they get a go at me.`),
    at: RIDE,
    clear: NUMBERS,
    when: here,
    done: (s) => ended(s) !== null,
  },
  { id: "add", by, says: (s) => (newBoots(s) ? "Boots are on. They hit this turn, so make it bigger." : "Make it bigger."), at: HAND, clear: NUMBERS, when: here, done: (s) => energy(s) === 0 || (turn(s) > 2 && ended(s) !== null) },
  { id: "land", by, says: () => `Now ${LAND_WORD.toUpperCase()} it on one of them. All of it, at once.`, at: LAND, clear: NUMBERS, when: here, done: (s) => ended(s) === "land" },
  { id: "choice", by, says: () => "That's all there is to it. Ride to make it bigger, land before it hurts.", at: RIDE, clear: NUMBERS, when: here, done: (s) => tricks(s) > 0 },
];
