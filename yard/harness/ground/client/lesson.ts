// The first lesson: one thing the fight turns on in each step, on a floor with nothing else on it, played by the
// player's own hand before the first fight. The foes plan here as they do in a run. A stand-in as the fight is: a fight
// of this game's own is taught by its own three to six steps.

import type { Lesson } from "../../../packages/shell/src/lesson/play.ts";
import type { Step } from "../../../packages/shell/src/lesson/lead.ts";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import type { Fight } from "../fight/door.ts";
import { door, plan } from "../fight/door.ts";
import type { Square } from "../fight/floor.ts";
import type { Shape } from "./engine.ts";
import { FIGHT } from "./engine.ts";

const fresh = () => game.rules.newRun({ seed: 1, difficulty: "regular" });

/** The floor with you and these foes standing so, and these cards in your hand: `c1` is the first of them. */
function floor(you: Square, foes: Readonly<Record<Square, string>>, hand: readonly string[], holes: readonly Square[] = []): Fight {
  const { health, healthMax, difficulty, artifacts } = fresh();
  const deck = hand.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 }));
  const f = door.start({ seed: 1, act: 1, rank: "fight", group: "pair", foes: Object.values(foes), deck, health, healthMax, artifacts, rules: rulesOf(book, { difficulty, artifacts }) });
  Object.keys(foes).forEach((at, i) => (f.foes[i]!.at = Number(at)));
  Object.assign(f, { you: { ...f.you, at: you }, holes: [...holes] });
  plan(f);
  return f;
}
const unhurt = (now: Fight, was: Fight): boolean => now.you.health === was.you.health;

const steps = (): readonly Step<Fight>[] => [
  {
    over: "Step aside",
    state: floor(17, { 20: "rat" }, ["feet"]),
    moves: /^play:c1@/,
    given: (now) => now.you.at !== 17,
    asks: "The rat runs along the arrow and hits the red square, which is yours. Play Quick Feet on another one.",
    then: ["Press END TURN. It says the health you will have."],
    good: unhurt,
    answer: "It hit an empty square. What a foe will do is settled before you move.",
  },
  {
    over: "Push it",
    state: floor(16, { 17: "rat" }, ["broom"]),
    moves: /^play:c1@/,
    given: (now) => now.foes[0]?.at !== 17,
    asks: "The Broom hits for 4 and pushes one square. Play it on the rat.",
    then: ["The red square went with the rat. Press END TURN."],
    good: unhurt,
    answer: "Push a foe, and it hits somewhere else.",
  },
  {
    over: "The hole",
    state: floor(19, { 20: "rat", 39: "rat" }, ["broom"], [21]),
    moves: /^play:c1@/,
    given: (now) => now.foes.length === 1,
    asks: "There is a hole behind this rat. Play the Broom on it.",
    then: [],
    good: () => true,
    answer: "Whoever is pushed into a hole is gone, whatever health it had.",
  },
];

export const lesson: Lesson<Shape, Fight> = {
  steps,
  run: (fight) => ({ ...fresh(), asks: [], place: { at: "fight", rank: "fight", group: "pair", then: [], fight } }),
  at: ({ page }) => ("at" in page && page.at === "fight" ? (page.fight as Fight) : null),
  order: (key) => (key.startsWith(FIGHT) ? key.slice(FIGHT.length) : null),
};
