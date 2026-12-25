// A card laid in the turn (mechanics/train/lays.ts): what it costs, when it can be taken back, what sees it there, and how
// a player types it. What makes a lay free is test/family/play.test.ts; one over a loaded carriage is swing.test.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand } from "../../../packages/protocol/src/index.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { TRAIN } from "../mechanics/types.ts";
import { move, onCar, word } from "../content/foes/rows.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { fightWith, gameWith, seen } from "./helpers-old/own-cards.ts";
import { gameOfFoes } from "./helpers-old/own-foes.ts";
import { act, endTurn, flat, play, read, trainIn } from "./helpers-old/train-fixture.ts";

/** The fixture game with a Steam Hammer of 2. */
const game = gameWith({ steam_hammer: { cost: 2 } });
const lay = (s: GameState, uid: number, on: number, g: Game = game): GameState => act(s, `mech:train:lay:${uid}@${on}`, g).state;
const lift = (s: GameState, uid: number): GameState => act(s, `mech:train:lift:${uid}`, game).state;
const handOf = (s: GameState): number[] => read(s).enc.piles.hand.map((h) => h.uid as number);
const energy = (s: GameState): number => read(s).enc.player.energy;
const viewOf = (s: GameState): TrainView => seen(game, s).mech![TRAIN] as unknown as TrainView;
/** Why an act is refused, in the player's words; null for one that is taken. */
function refusal(s: GameState, payload: string): string | null {
  const r = step(game, s, { t: "mech", id: TRAIN, payload });
  return r.ok || r.rejected.reason !== "illegal" ? null : (r.rejected.why ?? "it says no more");
}

describe("a card laid in the turn", () => {
  it("is paid for at once, leaves the hand, and stands on its carriage without having coupled", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "steam_hammer", "brace"], energy: 3 });
    const laid = lay(s, hand[1]!, 2);
    expect([energy(laid), handOf(laid)]).toEqual([1, [hand[0], hand[2]]]);
    const [first, second] = viewOf(laid).flatcars;
    expect([first!.laid, first!.chip]).toEqual([null, "empty"]);
    expect(second!).toMatchObject({ card: null, laid: { uid: hand[1], name: "Steam Hammer", stays: false } });
    expect(trainIn(laid).cars).toEqual({});
    // It hears and does nothing until it couples; a card laid counts for what counts lays.
    expect(trainIn(laid).turn.laid).toEqual([hand[1]]);
  });

  it("promise 2: taken back, it is in its old place in the hand with its energy, and nothing is left of it", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "steam_hammer", "brace"], energy: 3 });
    const back = lift(lay(s, hand[1]!, 2), hand[1]!);
    expect([energy(back), handOf(back)]).toEqual([3, [...hand]]);
    expect(trainIn(back)).toEqual(trainIn(s));
  });

  it("couples as the turn ends as one laid with the end does: the same fight either way", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "coal_shovel", "brace"], energy: 3 });
    const told = endTurn(lay(lay(s, hand[1]!, 1), hand[0]!, 2), "", game).state;
    const payload = endTurn(s, `${hand[1]!}@1,${hand[0]!}@2`, game).state;
    // The lay's own lines in the log aside, nothing differs: the same cards, health and draws.
    expect({ ...told.run, stats: null }).toEqual({ ...payload.run, stats: null });
    expect(read(told).enc.enemies).toEqual(read(payload).enc.enemies);
    expect(read(told).enc.piles).toEqual(read(payload).enc.piles);
    expect(trainIn(told)).toEqual(trainIn(payload));
  });

  it("the end of the turn lays more beside those laid, and couples them all front to back", () => {
    const { s, hand } = fightWith(game, { hand: ["coal_shovel", "steam_hammer", "brace"], energy: 3 });
    const { events } = endTurn(lay(s, hand[1]!, 2), `${hand[0]!}@1`, game);
    const coupled = flat(events).flatMap((e) => (e.e === "mech" && e.ev === "couple" ? [e.about?.card] : []));
    expect(coupled).toEqual([hand[0], hand[1]]);
  });

  it("is refused past the energy, on a carriage that is loaded or has one laid, and past the last carriage", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "steam_hammer", "brace"], cars: ["brace"], energy: 2 });
    expect(refusal(s, `lay:${hand[0]!}@1`)).toBe("Brace is coupled on carriage 1: couple Headbutt on an empty carriage");
    expect(refusal(s, `lay:${hand[0]!}@9`)).toBe("the train has 3 carriages, so there is no carriage 9 for Headbutt");
    const laid = lay(s, hand[0]!, 2);
    expect(refusal(laid, `lay:${hand[2]!}@2`)).toBe("Headbutt is on carriage 2: couple Brace on an empty carriage");
    expect(refusal(laid, `lay:${hand[1]!}@3`)).toBe("coupling Steam Hammer costs 2 energy: you have 1");
    expect(refusal(laid, `lift:${hand[1]!}`)).toBe("you have not coupled Steam Hammer this turn");
  });

  it("moves to another carriage by a second lay of it, one act that costs nothing more, and is refused where a card played has counted it", () => {
    const { s, hand } = fightWith(game, { hand: ["rivet_gun", "steam_hammer", "brace"], cars: ["brace"], energy: 3 });
    const laid = lay(s, hand[1]!, 2);
    const moved = lay(laid, hand[1]!, 3);
    // As if it had been laid there first.
    expect([energy(moved), handOf(moved), trainIn(moved)]).toEqual([1, handOf(laid), trainIn(lay(s, hand[1]!, 3))]);
    expect(refusal(laid, `lay:${hand[1]!}@1`)).toBe("Brace is coupled on carriage 1: couple Steam Hammer on an empty carriage");
    const shot = play(laid, hand[0]!, read(laid).enc.enemies[0]!.uid, game).state;
    expect(refusal(shot, `lay:${hand[1]!}@3`)).toBe("a card you played counted Steam Hammer, so it stays on carriage 2");
  });

  it("moves with a full hand, which it does not come back to", () => {
    const { s, hand } = fightWith(game, { hand: ["mail_car", ...Array.from({ length: 9 }, () => "headbutt" as const)], energy: 3 });
    const full = play(lay(s, hand[1]!, 1), hand[0]!, null, game).state;
    expect(handOf(full)).toHaveLength(10);
    const moved = lay(full, hand[1]!, 3);
    expect([handOf(moved), energy(moved)]).toEqual([handOf(full), energy(full)]);
    expect(viewOf(moved).flatcars[2]!.laid).toMatchObject({ uid: hand[1] });
  });

  it("does not come back to a full hand, and says so", () => {
    const { s, hand } = fightWith(game, { hand: ["mail_car", ...Array.from({ length: 9 }, () => "headbutt" as const)], energy: 3 });
    const laid = lay(s, hand[1]!, 1);
    // Playing Mail Car draws two into the nine still held, less itself: ten.
    const full = play(laid, hand[0]!, null, game).state;
    expect(handOf(full)).toHaveLength(10);
    expect(refusal(full, `lift:${hand[1]!}`)).toBe("your hand is full, so Headbutt has no place in it");
  });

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

  it("is what a foe that names a carriage goes for, as it will be when the foe acts", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "brace"], cars: ["brace"], foes: "second", energy: 3 });
    // The heeler snaps at the back carriage.
    expect(viewOf(s).named).toEqual([1]);
    const laid = lay(s, hand[0]!, 3);
    expect(viewOf(laid).named).toEqual([3]);
    expect(viewOf(lift(laid, hand[0]!)).named).toEqual([1]);
  });

  // Regression (random trains, 2026-12-22): the move of a foe that will not live to make it is read from the train as it
  // stands, where the card is only laid, and its first part hit that empty flatcar: the reading threw, and the page with it.
  it("stands coupled in the reading of a foe that goes for it and falls before it can act", () => {
    const two = gameOfFoes({ pair: { name: "Pair", role: "regular", hp: 1, data: { at: "alongside" }, cycle: [move("Both", "club", [onCar(8, "car:rear"), word("bill", 2)])] } });
    const { s, hand } = fightWith(two, { foes: "second", hand: ["headbutt"], cars: ["brace"] });
    const laid = lay(s, hand[0]!, 2, two);
    expect(seen(two, laid).enemies[0]!.intent).toMatchObject({ name: "Both", nothing: "falls" });
    expect(trainIn(laid).laid.map((l) => l.card)).toEqual([hand[0]]);
    expect(turnAhead(two, laid, "")!.foes).toEqual({ [String(read(laid).enc.enemies[0]!.uid)]: { n: 0, sure: true, falls: "before" } });
  });

  it("is activated by nothing before it couples, and is not on the train for what counts coupled carriages", () => {
    const whistles = gameWith({ salvage_crew: { cost: 0, played: [{ do: "activate", who: "all" }] }, headbutt: { coupled: [{ do: "hit", n: 5 }] } });
    const { s, hand } = fightWith(whistles, { hand: ["salvage_crew", "headbutt"], cars: ["headbutt"], energy: 3 });
    const foe = read(s, whistles).enc.enemies[0]!;
    const after = play(lay(s, hand[1]!, 2, whistles), hand[0]!, null, whistles).state;
    expect(foe.hp - read(after, whistles).enc.enemies[0]!.hp).toBe(5);
  });
});

describe("what a player is offered and types", () => {
  it("lists a lay in the turn only beside a card that counts them, and any other with the end of the turn", () => {
    const listed = (s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "mech" ? [l.key] : []));
    const plain = fightWith(game, { hand: ["headbutt", "brace"], energy: 3 });
    expect(listed(plain.s)).toEqual([]);
    const counted = fightWith(game, { hand: ["rivet_gun", "headbutt", "headbutt", "brace"], energy: 3 });
    const [, butt, , brace] = counted.hand;
    // One copy of each kind, on the first free carriage and the last.
    expect(listed(counted.s)).toEqual([`mech:train:lay:${butt}@1`, `mech:train:lay:${butt}@3`, `mech:train:lay:${brace}@1`, `mech:train:lay:${brace}@3`]);
  });

  it("types a lay and its taking back in the game's words, on any carriage, listed or not", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "headbutt", "brace"], energy: 3 });
    const typed = (from: GameState, text: string) => {
      const obs = observe(game, from);
      return parseCommand(text, actionNames(obs), obs, game);
    };
    // The word the game says it with, and the one players type.
    for (const verb of ["couple", "lay"]) expect(typed(s, `${verb} Headbutt on carriage 2`)).toMatchObject({ ok: true, legal: { key: `mech:train:lay:${hand[0]!}@2` } });
    expect(typed(s, `couple Headbutt #${hand[1]!} on carriage 3`)).toMatchObject({ ok: true, legal: { key: `mech:train:lay:${hand[1]!}@3` } });
    expect(typed(s, `mech:train:lay:${hand[1]!}@3`)).toMatchObject({ ok: true, legal: { key: `mech:train:lay:${hand[1]!}@3` } });
    expect(typed(s, "couple Coal Shovel on carriage 1")).toEqual({ ok: false, error: '"couple Coal Shovel on carriage 1" cannot be done now: Coal Shovel is not a card in your hand' });
    const laid = lay(s, hand[0]!, 2);
    expect(typed(laid, "take Headbutt back")).toMatchObject({ ok: true, legal: { key: `mech:train:lift:${hand[0]!}` } });
    expect(typed(laid, "take Headbutt back from carriage 2")).toMatchObject({ ok: true, legal: { key: `mech:train:lift:${hand[0]!}` } });
    expect(typed(laid, "take Brace back")).toEqual({ ok: false, error: '"take Brace back" cannot be done now: you have not coupled Brace on a carriage this turn' });
  });

  it("is told what was laid, for how much, and what came back", () => {
    const { s, hand } = fightWith(game, { hand: ["steam_hammer", "brace"], energy: 3 });
    const said = (from: GameState, key: string): string => {
      const l = legalAction(game, from, key)!;
      const r = step(game, from, l.action, { events: true });
      if (!r.ok) throw new Error(r.rejected.reason);
      return narrate(r.events, observe(game, from), observe(game, r.state)).join("\n");
    };
    expect(said(s, `mech:train:lay:${hand[0]!}@2`)).toMatch(/Steam Hammer/);
    expect(said(lay(s, hand[0]!, 2), `mech:train:lift:${hand[0]!}`)).toMatch(/Steam Hammer/);
  });
});
