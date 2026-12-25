// A card laid in the turn (mechanics/train/lays.ts): what it costs, when it can be taken back, what sees it there, and how
// a player types it. What makes a lay free is test/family/play.test.ts; one over a loaded carriage is swing.test.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { step } from "../../../packages/core/src/index.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightWith, gameWith, seen } from "./helpers/own-cards.ts";
import { act, play, read, trainIn } from "./helpers/train-fixture.ts";

/** The fixture game with a Steam Hammer of 2. */
const game = gameWith({ steam_hammer: { cost: 2 } });
const lay = (s: GameState, uid: number, on: number, g: Game = game): GameState => act(s, `mech:train:lay:${uid}@${on}`, g).state;
const energy = (s: GameState): number => read(s).enc.player.energy;
const viewOf = (s: GameState): TrainView => seen(game, s).mech![TRAIN] as unknown as TrainView;
/** Why an act is refused, in the player's words; null for one that is taken. */
function refusal(s: GameState, payload: string): string | null {
  const r = step(game, s, { t: "mech", id: TRAIN, payload });
  return r.ok || r.rejected.reason !== "illegal" ? null : (r.rejected.why ?? "it says no more");
}

describe("a card laid in the turn", () => {

  it("promise 2: it stays once a card played has counted the cards laid, and says why; one laid after it is still free to come back", () => {
    const { s, hand } = fightWith(game, { hand: ["rivet_gun", "headbutt", "brace"], energy: 3 });
    const shot = play(lay(s, hand[1]!, 1), hand[0]!, read(s).enc.enemies[0]!.uid, game).state;
    expect(refusal(shot, `lift:${hand[1]!}`)).toBe("a card you played counted Headbutt, so it stays on carriage 1");
    expect(viewOf(shot).flatcars[0]!.laid).toMatchObject({ stays: true });
    const more = lay(shot, hand[2]!, 2);
    expect(viewOf(more).flatcars[1]!.laid).toMatchObject({ stays: false });
    expect(refusal(more, `lift:${hand[2]!}`)).toBeNull();
  });

  // Regression (2026-12-22): a card laid on an empty train drew the foe, an Armour Plate was played for the carriage it
  // went for, and the card came back to the hand with its energy.
  it("promise 2: it stays once a card played has counted the carriages the foes go for", () => {
    const { s, hand } = fightWith(game, { hand: ["armour_plate", "headbutt"], energy: 3, foes: "second" });
    const armoured = play(lay(s, hand[1]!, 1), hand[0]!, null, game).state;
    expect(read(armoured).enc.player.block).toBe(12);
    expect(refusal(armoured, `lift:${hand[1]!}`)).toBe("a card you played counted Headbutt, so it stays on carriage 1");
  });

  // Regression (2026-12-24): a card laid behind the train took the Devil on as he climbed aboard, and was then taken back
  // with its energy, so he stood on an empty carriage and nothing sat out.
  it("promise 2: it stays once a foe has climbed onto it", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "brace"], energy: 3 });
    const laid = lay(s, hand[0]!, 1);
    trainIn(laid).boarders["1"] = read(s).enc.enemies[0]!.uid;
    expect(refusal(laid, `lift:${hand[0]!}`)).toBe("a foe stands on Headbutt, so it stays on carriage 1");
    expect(refusal(laid, `lay:${hand[0]!}@2`)).toBe("a foe stands on Headbutt, so it stays on carriage 1");
    expect(viewOf(laid).flatcars[0]!.laid).toMatchObject({ stays: true });
  });
});
