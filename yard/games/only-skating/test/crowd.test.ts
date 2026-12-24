// The Last Park's crowd (mechanics/line/crowd.ts): the last fight waits for her call, each trick of the called kind in a
// line pays more than the one before it, and the Receiver's reach takes the other kinds' tricks first.

import { beforeAll, describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { fight, part as partId } from "../content/keys.ts";
import { PARK } from "../content/park.ts";
import { crowdAdds } from "../mechanics/line/crowd.ts";
import { lineEnemyOp } from "../mechanics/line/foes.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { lineOf } from "../mechanics/state.ts";
import type { LineView } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";

let game: Game;
beforeAll(async () => {
  game = (await import("../content/index.ts")).game;
});

const DECK = ["kickflip", "kickflip", "kickflip", "three_sixty", "three_sixty"];
const asked = (deck: readonly string[] = DECK): GameState => edit(game, fightOf(game, fight(PARK), deck, { act: 4, asks: true }), (es) => void (es.enc.player.energy = 9));
const call = (s: GameState, kind: string): GameState => act(game, s, `mech:line:call:${kind}`).state;
const viewOf = (s: GameState): LineView => (observe(game, s).screen as unknown as { mech: { line: LineView } }).mech.line;
const plays = (s: GameState, keys: readonly string[]): GameState => keys.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, s);
const part = (s: GameState) => viewOf(s).times.parts.find((p) => p.what === "crowd");

describe("the crowd at the Last Park", () => {
  it("is asked before a card is played: four calls, the deck's strongest first, and then the turn", () => {
    const s = asked();
    const keysOf = (x: GameState): readonly string[] => legalActions(game, x).map((l) => String(l.key));
    expect(keysOf(s).filter((k) => k.startsWith("mech:line:"))).toEqual(["flip", "spin", "grind", "hands"].map((k) => `mech:line:call:${k}`));
    expect(keysOf(s).some((k) => k.startsWith("play:"))).toBe(false);
    expect(viewOf(s).crowd!.asks!.map((x) => [x.kind, x.tricks])).toEqual([["flip", 3], ["spin", 2], ["grind", 0], ["hands", 0]]);
    const after = call(s, "spin");
    expect(viewOf(after).crowd).toMatchObject({ asks: null, called: "spin", n: 0, adds: 0 });
    const keys = keysOf(after);
    expect(keys.some((k) => k.startsWith("play:"))).toBe(true);
    expect(keys.some((k) => k.startsWith("mech:line:"))).toBe(false);
  });

  // Regression (2026-12-23, a fresh player): under Locals Only an Ollie is a trick of the place's own kind, and the page counted none of them.
  it("counts a plain card as a trick of the park's own kind under Locals Only", () => {
    const deck = ["kickflip", "ollie", "ollie", "three_sixty"];
    const tricks = (s: GameState) => Object.fromEntries(viewOf(s).crowd!.asks!.map((x) => [x.kind, x.tricks]));
    const own = viewOf(asked(deck)).spot.kinds[0]!;
    const was = tricks(asked(deck));
    expect(tricks(edit(game, asked(deck), (es) => void es.run.relics.push(partId("locals_only"))))).toEqual({ ...was, [own]: was[own]! + 2 });
  });

  // Regression (2026-12-23, a player's film): RIDE ON was there while they asked. The foes' turn played behind the question and the crowd took flips for her.
  it("ends no turn before she has answered, and never answers for her", () => {
    const ends = (s: GameState) => legalActions(game, s).map((l) => String(l.key)).filter((k) => k.startsWith("endTurn:"));
    // A line that stands already, from a part or a debt, does not land over the question either.
    const lined = edit(game, call(asked(), "spin"), (es) => void (lineOf(es)!.called = null));
    for (const s of [asked(), lined]) {
      expect(ends(s)).toEqual([]);
      expect(() => endTurn(game, s, "ride")).toThrow();
      expect(() => endTurn(game, s, `land:${read(game, s).enc.enemies[0]!.uid}`)).toThrow();
      expect(viewOf(s).crowd).toMatchObject({ called: null });
    }
    expect(ends(call(asked(), "spin"))).toEqual(["endTurn:ride"]);
  });

  it("is in no other fight", () => {
    const s = fightOf(game, fight("a1-label"), DECK, { asks: true });
    expect([viewOf(s).crowd, legalActions(game, s).some((l) => String(l.key).startsWith("mech:line:"))]).toEqual([null, false]);
  });

  it("pays each trick of the kind she called more than the one before it, on top of what the line has, and no other kind", () => {
    const flips = call(asked(), "flip");
    const three = plays(flips, ["kickflip", "kickflip", "kickflip"]);
    const t = lineTuning(game);
    expect(part(three)).toEqual({ what: "crowd", n: 3, adds: crowdAdds(t, 3) });
    expect(crowdAdds(t, 3) - crowdAdds(t, 2)).toBeGreaterThan(crowdAdds(t, 2) - crowdAdds(t, 1));
    expect(part(plays(flips, ["three_sixty"]))).toBeUndefined();
    // The button's number is the hit: the same cards with a call for them and with another.
    const other = plays(call(asked(), "grind"), ["kickflip", "kickflip", "kickflip"]);
    const deals = (s: GameState) => viewOf(s).lands[0]!.landing;
    expect(deals(three).deals - deals(other).deals).toBe(Math.floor(deals(three).trickPoints * crowdAdds(t, 3)));
    // Played back a card at a time, the crowd grows with each.
    expect(deals(three).tally.map((x) => x.parts.find((p) => p.what === "crowd")?.n)).toEqual([1, 2, 3]);
  });

  it("starts again with the next line", () => {
    const landed = endTurn(game, plays(call(asked(), "flip"), ["kickflip", "kickflip"]), `land:${read(game, asked()).enc.enemies[0]!.uid}`).state;
    expect(viewOf(landed).crowd).toMatchObject({ called: "flip", n: 0, adds: 0 });
  });

  it("still counts a trick that stayed in the line from the last landing", () => {
    const back = call(asked(["kickflip", "kickflip", "run_it_back"]), "flip");
    const landed = endTurn(game, plays(back, ["kickflip", "kickflip", "run_it_back"]), `land:${read(game, back).enc.enemies[1]!.uid}`).state;
    expect(viewOf(landed).cards).toHaveLength(2);
    expect(viewOf(landed).crowd).toMatchObject({ called: "flip", n: 2, adds: crowdAdds(lineTuning(game), 2) });
  });

  it("loses to the Receiver's reach a trick nobody called before one they did, and nothing on a line that landed", () => {
    const reach = (s: GameState, rode: boolean): string[] =>
      lineIn(game, edit(game, s, (es) => {
        const l = lineOf(es)!;
        l.rode = rode;
        lineEnemyOp.apply(es, l, "pocket", 1, es.enc.enemies[0]!.uid);
      })).cards.map((c) => c.key);
    const mixed = plays(call(asked(), "flip"), ["kickflip", "three_sixty", "kickflip"]);
    expect(reach(mixed, true)).toEqual(["kickflip", "kickflip"]);
    expect(reach(plays(call(asked(), "flip"), ["kickflip", "kickflip"]), true)).toEqual(["kickflip"]);
    expect(reach(mixed, false)).toHaveLength(3);
  });
});
