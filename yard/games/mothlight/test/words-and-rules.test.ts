// Where a card, a relic or a plate said one thing and the fight did another (played by somebody who asked this game what
// players ask, 2026-12-24). Each is played here as it was found.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import type { FoesView } from "../mechanics/foes.ts";
import { costs, enc, fight, flame, hand, lost, marks, nums, page, play, says, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold", "fold"];
const plate = (s: ReturnType<typeof fight>) => (page(s).mech!["foes"] as unknown as FoesView).foes[page(s).enemies[0]!.uid]!.map((m) => `${m.title}: ${m.says}`).join(" ");

describe("the Penny Clam takes half from the first cards you play, and from nothing else", () => {
  it("takes the whole of a blow set for this turn, as the list said", () => {
    const set = play(fight(["fold", "fold", "ripples", ...FILL, ...FILL], { room: "1_slip" }), "play:3"), now = lost(set)[0]!;
    const [line] = page(set).nextTurn, whole = nums("ripples").at(-1)!;
    expect(line).toContain(`deal ${whole} damage`);
    expect(lost(play(set, "endTurn:"))[0]! - now).toBe(whole);
  });
  it("and the whole of a relic's", () => {
    expect(lost(fight(FILL, { room: "1_slip", relics: ["tide"] }))[0]).toBe(lost(fight(FILL, { room: "1_shoal", relics: ["tide"] }))[0]);
  });
});

it("First Light says what it is made of also where what is left of it equals what it starts from", () => {
  const s = play(fight(["beam", "fold", ...FILL], { room: "1_slip" }), "play:2"), [base, each] = nums("beam");
  expect(page(s).energy).toBe(2);
  expect(says(withEnergy(s, 2), "First Light")).toBe(`Deal ${Math.ceil((base! + each!) / 2)} damage (halved): ${base}, ${each} more for each energy left.`);
});

it("the Bread Thief takes what costs most in your hand now, and not by what is printed on it", () => {
  const s = play(fight(["dust", "dust", "dust", "stream", "jetty", ...FILL, ...FILL], { room: "1_mast" }), "endTurn:");
  enc(s).piles.hand = enc(fight(["dust", "dust", "dust", "stream", "jetty", "fold", "fold"], { room: "1_mast" })).piles.hand;
  const played = play(withEnergy(s, 3), "play:1", "play:2", "play:3");
  expect(costs(played, "Slipstream")).toBeLessThan(costs(played, "Breakwater")!);
  const after = play(played, "endTurn:");
  expect(hand(after)).not.toContain("Breakwater");
  const took = Object.values((enc(after).mech!["foes"] as unknown as { took: Record<string, CardUid[]> }).took).flat();
  expect(took.map((uid) => after.run.deck[uid]!.card)).toEqual(["moth_jetty"]);
});

describe("Feeding Frenzy answers each kind of mark a card puts on a foe, by the card", () => {
  const frenzied = (cards: string[], ...keys: string[]) => play(withEnergy(play(withEnergy(fight(["shoal", ...cards, ...FILL], { room: "1_pool" }), 9), "play:1"), 9), ...keys);
  const each = nums("shoal").at(-1)!;
  it("two that burn are two", () => {
    const s = frenzied(["kiln", "rocksalt", "rocksalt"], "play:2"), burnt = play(s, "chooseCard:3", "chooseCard:4");
    expect(marks(burnt)["bleeding"]).toBe(nums("shoal")[0]! + 2 * 9);
    expect(lost(burnt)[0]).toBe(2 * each);
  });
  it("and one that marks a foe as it is played and again as it burns is one", () => {
    const s = frenzied(["boats", "rocksalt"], "play:2"), hit = play(s, "play:3:e1");
    expect(lost(hit)[0]! - lost(hit)[1]!).toBe(nums("rocksalt")[0]!);
  });
});

it("Burn the Boats says when your energy goes, for what a card gives stays", () => {
  const s = play(withEnergy(fight(["boats", "wisp", ...FILL, ...FILL]), 5), "play:1");
  expect(says(fight(["boats", ...FILL]), "Burn the Boats")).toContain("You start each turn with no energy.");
  const next = play(s, "endTurn:");
  expect(page(next).energy).toBe(0);
});

describe("a move that is lost stays lost", () => {
  it("nobody who comes in under Dead Calm moves that turn", () => {
    const s = withEnergy(fight(["still", "firefly", ...FILL], { room: "2_beacon", foes: [1] }), 9), calm = play(s, "play:1", "play:2:e1");
    expect(page(calm).enemies.length).toBeGreaterThan(0);
    expect(page(calm).enemies.every((e) => e.intent?.hesitate === true)).toBe(true);
    expect(play(calm, "endTurn:").run.hp).toBe(calm.run.hp);
    // The turn after, they do.
    const next = play(calm, "endTurn:");
    expect(page(next).enemies.some((e) => e.intent?.hesitate === true)).toBe(false);
  });
  it("nor does the Buoy King, hushed, once he is up again", () => {
    const s = withEnergy(fight(["hush", "firefly", ...FILL], { room: "1_beacon", foes: [1] }), 3), up = play(s, "play:1:e1", "play:2:e1");
    expect([page(up).energy, page(up).enemies[0]!.hp]).toEqual([1, 60]);
    expect(play(up, "endTurn:").run.hp).toBe(up.run.hp);
  });
});

it("nothing hurts the Albatross in the air until your next turn: no blow of its own that your Block turns, and no Bleeding", () => {
  const s = withEnergy(fight(["wave", "beam", "barb", ...FILL, ...FILL], { room: "3_rookery", foes: [] }), 9), bird = enc(s).enemies[0]!;
  bird.hp -= 110;
  bird.statuses.bleeding = 7;
  expect(plate(s)).toContain("In the air: Nothing hurts it until your next turn.");
  const turned = play(s, "play:1", "play:2:e1", "play:3:e1", "endTurn:");
  expect(page(turned).enemies[0]!.hp).toBe(bird.maxHp - 110);
  expect(plate(turned)).not.toContain("In the air");
});

describe("Lamplighter's Fee", () => {
  const at = (cards: string[], lit: number, gold = 9) => { const s = fight([...cards, ...FILL], { relics: ["fee"], lit }); s.run.gold = gold; return withEnergy(s, 5); };
  const lights = (s: ReturnType<typeof fight>) => (enc(s).mech!["wick"] as unknown as { lit: number }).lit;
  it("keeps the last light a card would put out, for a button, and the card gives all it says", () => {
    const s = at(["furnace"], 2), burnt = play(s, "play:1"), without = play(withEnergy(fight(["furnace", ...FILL], { lit: 2 }), 5), "play:1");
    expect([lights(burnt), burnt.run.gold]).toEqual([1, 8]);
    expect(flame(burnt)).toBe(flame(without));
    expect([lights(play(at(["ends"], 1), "play:1")), lights(play(at(["ends"], 2), "play:1"))]).toEqual([1, 1]);
    expect(play(at(["ends"], 2), "play:1").run.gold).toBe(9);
  });
  it("and lets it go out where you can't pay", () => {
    expect(lights(play(at(["ends"], 1, 0), "play:1"))).toBe(0);
  });
});
