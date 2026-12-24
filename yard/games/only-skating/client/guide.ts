// The first fight's guide (the shell's wiki/Tutorial.tsx): the one choice the game is made of, landing the line or riding
// on, learnt by doing it. Scuff says a short line beside the thing to press, and it goes once it is pressed. It stands in
// the fight a new player's first run opens on (content/keys.ts `NEWCOMER`): two troopers who are still doing up their
// boots, so riding on the first turn costs no health; and in any fight once Settings is asked for it again.
//
// She never says to do what costs the player: on the first turn the line is landed where that drops one of them, and
// ridden only where it does not; and what a ride costs is said, the hits and the symbols. Regression (2026-12-22): she
// said to ride on with 33 on the line and two troopers of 18, "the line stays", and it was worth 17 a turn later.

import type { TutorialSeen, TutorialStep } from "../../../packages/shell/src/game.ts";
import { NEWCOMER, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { LAND as LAND_WORD, RIDE_ON } from "./line.tsx";
import type { Shape } from "./shape.tsx";
import { CONTROL, SEL, ZONE, mechOf, readEnd } from "./shape.tsx";
import { encounterOf } from "./table.tsx";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { barSize } from "../mechanics/types.ts";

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
/** Whether landing the line now drops one of them. */
const drops = (s: Seen): boolean => (s.obs?.turn?.ends ?? []).some((e) => e.kind === "land" && e.took.some((t) => t.falls));
/** The card she names: one in the hand that is a trick, or one that adds to the line at all. */
const named = (s: Seen): string => {
  const hand = (enc(s)?.hand ?? []).flatMap((c) => {
    const def = game.content.cards[c.card];
    const line = def === undefined || def.type === "junk" ? null : cardLineOf(game, def);
    return line === null || !c.playable ? [] : [{ name: c.name, trick: barSize(symbolsAt(line, c.tier)) > 0, points: (line.points[c.tier] ?? 0) > 0 }];
  });
  return (hand.find((c) => c.trick) ?? hand.find((c) => c.points))?.name ?? "a card";
};
const press = (s: Seen): string => ({ mouse: "Click", touch: "Tap", keys: "Pick" })[s.input];

/** The whole hand: the words stand over it, under her. */
const HAND = `[data-zone="${ZONE.hand}"]`;
const RIDE = SEL.control(CONTROL.endTurn);
const LAND = "[data-land]";
/** The foes' numbers and intents, the line's, and what the fight says, which the words never stand on. */
const NUMBERS = `[data-plate-of], [data-region="captions"], [data-intent-of], [data-land], ${SEL.control(CONTROL.line)}`;
const by = game.words?.hero ?? "Scuff";
const RIDE_WORD = RIDE_ON.toUpperCase();

export const tutorial: readonly TutorialStep<Shape>[] = [
  { id: "trick", by, says: (s) => `${press(s)} ${named(s)}, then the stage. It goes on my line.`, at: HAND, clear: NUMBERS, when: here, done: (s) => energy(s) === 0 || tricks(s) > 0 || ended(s) !== null },
  { id: "stack", by, says: () => "Now another. The whole line is one big hit, and mixed tricks hit harder.", at: HAND, clear: NUMBERS, when: here, done: (s) => energy(s) === 0 || tricks(s) > 2 || ended(s) !== null },
  { id: "land", by, says: () => `That drops one. ${LAND_WORD.toUpperCase()} it: the whole line, at once.`, at: LAND, clear: NUMBERS, when: here, done: (s) => ended(s) !== null || !drops(s) },
  {
    id: "ride",
    by,
    says: (s) => (newBoots(s) ? `That won't drop one, and they're still doing up their boots. ${RIDE_WORD}: the line stays.` : `That won't drop one. ${RIDE_WORD}: the line stays, but they get a go at me.`),
    at: RIDE,
    clear: NUMBERS,
    when: here,
    done: (s) => ended(s) !== null,
  },
  { id: "add", by, says: (s) => (tricks(s) > 0 ? "They hit this turn. Make it bigger, then land it." : "They hit back this turn. Same again."), at: HAND, clear: NUMBERS, when: here, done: (s) => energy(s) === 0 || (turn(s) > 2 && ended(s) !== null) },
  { id: "choice", by, says: () => `${LAND_WORD.toUpperCase()} it, or ${RIDE_WORD}: the line stays, its symbols wear off, and they hit me.`, at: RIDE, clear: NUMBERS, when: here, done: (s) => turn(s) > 2 || ended(s) !== null },
];
