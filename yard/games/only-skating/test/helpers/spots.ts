// A spot's trick under test (mechanics/line/spots.ts): the pack's own fight on Hard, by its key, with a line planted for
// what it is to land for, stepped through the engine. `spotFight("a2-gap")`, `lineFor(s, 118)`, `trickNow(s)`; ends of the
// turn by their payload with `endTurn` (helpers/fight.ts): `land:<uid>`, `thing`, `ride`.

import type { EncSim, Game, GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STARTER, fight } from "../../content/keys.ts";
import type { Kind, LineView, SpotNow } from "../../mechanics/types.ts";
import { lineObserve } from "../../mechanics/line/observe.ts";
import type { FightOpts } from "./fight.ts";
import { edit, fightOf, lineIn, read } from "./fight.ts";

/** The fight by its key ("a2-gap") on Hard, in its own act, at its first turn. */
export const spotFight = (key: string, opts: FightOpts = {}, deck: readonly string[] = STARTER): GameState => fightOf(game, fight(key), deck, { difficulty: "hard", act: FIGHTS[key]!.act, hp: 60, ...opts });

/** The fight with a line up that lands for exactly `points`: one plain card's, so nothing multiplies it. With `points` 0, an empty line. */
export const lineFor = (s: GameState, points: number): GameState =>
  edit(game, s, (es) => {
    const line = lineIn(game, es.state);
    const uid = Number(Object.keys(es.run.deck)[0]);
    line.cards = points === 0 ? [] : [{ uid, key: "ollie", tier: 0, points, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } }];
    line.plainPoints = points;
    line.trickPoints = 0;
    line.bar = { spin: 0, grind: 0, hands: 0, flip: 0 };
  });

/** The fight with a line of these tricks up, each of its kind and worth so many points. */
export const tricksFor = (s: GameState, tricks: readonly (readonly [points: number, kind: Kind])[]): GameState =>
  edit(game, s, (es) => {
    const line = lineIn(game, es.state);
    const uids = Object.keys(es.run.deck).map(Number);
    line.cards = tricks.map(([points, kind], i) => ({ uid: uids[i]!, key: "ollie", tier: 0, points, plain: false, put: { ...NONE, [kind]: 1 } }));
    line.plainPoints = 0;
    line.trickPoints = tricks.reduce((n, [points]) => n + points, 0);
    line.bar = { ...NONE };
    for (const [, kind] of tricks) line.bar[kind] += 1;
  });
const NONE = { spin: 0, grind: 0, hands: 0, flip: 0 } as const;

/** More health than any turn takes, so that a turn in the open ends no fight. */
export const unhurt = (s: GameState): GameState => edit(game, s, (es) => void (es.run.hp = es.run.maxHp = 999));

/** Where the trick stands. */
export const trickNow = (s: GameState): SpotNow | null => lineIn(game, s).spot.trick;

/** What a screen reads of the line: the sentence, and each end of the turn with what it would do. */
export const viewOf = (s: GameState, g: Game = game): LineView => {
  const es: EncSim = read(g, s);
  return lineObserve(es, lineIn(g, s)) as unknown as LineView;
};

/** The foes standing, by name and health, left to right, and the kinds of foe still to come. */
export const standing = (s: GameState): readonly { readonly uid: number; readonly enemy: string; readonly hp: number }[] => read(game, s).enc.enemies.map((e) => ({ uid: e.uid as number, enemy: e.enemy as string, hp: e.hp }));
export const toCome = (s: GameState): number => read(game, s).enc.waves.filter((w) => w.came === 0).length;

