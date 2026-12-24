import { expect, it } from "vitest";
import type { CardDef, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, cardUid, endTurnPlan, loopsIn, needsTarget, rewardCards, triggerFeedsItself } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { cocoon, costs, enc, fight, flame, hand, legal, lost, marks, nums, page, play, quiet, says } from "./table.ts";

const pool = rewardCards(game);
const words = (def: CardDef, tier: number) => cardTextAt({ game, combat: null }, def, tier);
const REST = ["soot", "fold", "beam", "wake", "dust", "wisp", "spark", "fold", "beam", "wake", "fold"];

/** A card in hand in the middle of a fight that has some of everything a card may ask for. */
function midway(name: string): GameState {
  const s = play(fight(["ripples", ...REST.slice(0, 4), name, ...REST.slice(4)], { lit: 2 }), "play:1");
  const e = enc(s);
  e.piles.hand.unshift({ uid: cardUid(6), paired: false });
  e.piles.window = e.piles.window.filter((u) => u !== 6);
  e.piles.unseen = e.piles.unseen.filter((u) => u !== 6);
  e.player.energy = 6;
  e.player.block = 24;
  if (name.startsWith("eaten")) for (const foe of e.enemies) foe.block = 5;
  return s;
}

it("plays each reward and its distinct upgrade through legal actions, including paused choices", () => {
  expect(new Set(pool.map((c) => c.name)).size).toBe(pool.length);
  for (const def of pool) {
    expect([words(def, 1), def.upgraded.cost], def.name).not.toEqual([words(def, 0), def.base.cost]);
    for (const up of ["", "+"]) {
      const face = up ? def.upgraded : def.base;
      const before = midway(def.id.slice("moth_".length) + up);
      if (face.keywords.includes("unplayable")) {
        expect(legal(before)).not.toContain("play:6");
        continue;
      }
      let s = play(before, needsTarget(face) ? "play:6:e1" : "play:6");
      while (page(s).pending) {
        const [pick] = legal(s);
        const saved = JSON.parse(JSON.stringify(s)) as GameState;
        s = play(s, pick!);
        expect(play(saved, pick!)).toEqual(s);
      }
      const { habits, exhausted, discard, hand: held } = page(s);
      const pile = def.type === "habit" ? habits : face.effect.some((op) => op.op === "mech" && op.ev === "back") ? held : face.keywords.includes("exhaust") ? exhausted : discard;
      expect(pile.some((c) => c.uid === 6), def.name + up).toBe(true);
    }
    if (def.type === "habit") for (const face of [def.base, def.upgraded]) expect(face.passives.triggers.some((t) => triggerFeedsItself(t)), def.name).toBe(false);
  }
  // Each sip of Drink the Lamp Dry costs a Flame more than the last, which this reckoning by one round does not see: below it is drunk to the end.
  expect(loopsIn(game.content).filter((l) => !l.pieces.some((id) => String(id) === "moth_drink"))).toEqual([]);
});

it("drinks no lamp for ever, with what gives Flame and cards for energy beside it and nothing else in the deck", () => {
  for (const beside of [["buoy+", "buoy+"], ["pilot+", "pilot+"], ["diver+", "diver+"], ["updraft+", "updraft+"]]) {
    let s = fight(["drink+", ...beside], { room: "1_shore", foes: [9000], relics: ["trimmer"] }), n = 0;
    for (enc(s).player.statuses.grit = 20; n < 80; n++) {
      const plays = legal(s).filter((k) => k.startsWith("play:"));
      const next = plays.find((k) => !k.startsWith("play:1")) ?? plays[0];
      if (next === undefined) break;
      s = play(s, next);
    }
    expect(n, beside[0]).toBeLessThan(60);
  }
});

it("says in the hand what a card then does: its damage, its Block, its cost", () => {
  for (const def of pool) for (const up of ["", "+"]) {
    const s = midway(def.id.slice("moth_".length) + up);
    if (!legal(s).some((k) => k.startsWith("play:6"))) continue;
    const text = says(s, def.name);
    const now = text.split(/Next turn|Each of your|When this|Whenever|When your/)[0]!;
    if (/double|burn|it bleeds|bleed at once|Lose all|Dawn|Spend|After 4|hit again/i.test(now) || def.type === "habit") continue;
    const aimed = needsTarget(up ? def.upgraded : def.base);
    const after = play(s, aimed ? "play:6:e1" : "play:6");
    const blows = [...now.matchAll(/deal (\d+) damage(?: to every foe)?(?: (twice|\d+ times))?/gi)]
      .reduce((n, [, d, t]) => n + Number(d) * (t === undefined ? 1 : t === "twice" ? 2 : parseInt(t, 10)), 0);
    if (!/for each|plus|equal/.test(now)) expect(lost(after)[0]! - lost(s)[0]!, `${def.name}${up}: ${text}`).toBe(blows);
    const block = [...now.matchAll(/gain (\d+) Block/gi)].reduce((n, [, b]) => n + Number(b), 0);
    if (block > 0) expect(page(after).block - page(s).block, `${def.name}${up}: ${text}`).toBe(block);
    if (!/energy/.test(/burns, .*Burns\.$/.test(text) ? text : now) && !page(after).pending) expect(page(s).energy - page(after).energy, def.name + up).toBe(costs(s, def.name));
  }
});

// Sootfall said 21 and took 11 from the foe behind a shell; Low Flight never said how often it hits (two guests, 2026-12-23).
it("says each number a card for every foe deals, and how often Low Flight lands", () => {
  const s = fight(["sootfall", "fold", ...["fold", "fold", "fold"]], { room: "1_pier" });
  expect(says(s, "Sootfall")).toMatch(/Deal \d+ damage to every foe/);
  enc(s).enemies[1]!.statuses.exposed = 2;
  const [one, two] = lost(play(s, "play:1")) as [number, number];
  expect(two).toBeGreaterThan(one);
  expect(says(s, "Sootfall")).toContain(`Deal ${one} or ${two} damage to every foe`);
  const low = play(fight(["swoop+", "fold", "fold", "fold", "fold"], { room: "1_beacon" }), "play:2", "play:3");
  const [blow] = nums("swoop+") as [number];
  expect(says(low, "Low Flight")).toBe(`Deal ${blow} damage. With 0 energy left, hit 2 more times, once for each card you play first.`);
  expect(lost(play(low, "play:1:e1"))).toEqual([3 * blow]);
  expect(says(fight(["swoop+", "fold", "fold", "fold", "fold"]), "Low Flight")).toBe(`Deal ${blow} damage. With 0 energy left, hit again for each card you play first.`);
});

it("reads energy after payment and applies the wick's Flame through Anchor Light before the enemy strikes", () => {
  const open = fight(["anchor", "pilot", "fold"], { relics: ["jar", "star"] });
  expect(flame(play(open, "play:2:e1"))).toBe(0);
  const lit = play(open, "play:1", "play:2:e1");
  expect(page(lit)).toMatchObject({ energy: 1, block: 2 * nums("anchor")[0]!, statuses: { grit: nums("anchor")[1]! + nums("pilot")[2]! } });
  const banked = play(open, "play:1", "play:3", "endTurn:");
  expect(page(banked)).toMatchObject({ energy: 5, statuses: { grit: nums("anchor")[1]! + 2 } });
  // The Block of Cocoon and of the light cover the ten damage.
  expect(banked.run.hp).toBe(open.run.hp);
});

it("a lit Night Watch pays on the following turn only, in addition to Oil Jar", () => {
  const open = fight(["vigil", "fold", "wake", "beam", "beam", "fold", "beam", "fold", "wake", "fold"], { relics: ["jar"] });
  for (const [plays, energy, cards] of [[0, 5, 5], [1, 5, 7], [2, 3, 5]] as const) {
    const next = page(play(open, "play:1", ...["play:2", "play:3:e1"].slice(0, plays), "endTurn:"));
    expect([next.energy, next.hand.length]).toEqual([energy, cards]);
    expect(next.nextTurn).toEqual([]);
  }
});

it("uses Block already built and the Block on Breakwater itself, without consuming either", () => {
  const defended = play(fight(["fold", "jetty"]), "play:1");
  const [more] = nums("jetty") as [number];
  expect(says(defended, "Breakwater")).toBe(`Gain ${more} Block. Deal ${cocoon() + more} damage: your Block.`);
  const struck = play(defended, "play:2:e1");
  expect([page(struck).block, lost(struck)]).toEqual([cocoon() + more, [cocoon() + more]]);
});

it("Sea Wall throws the Block a Wick trigger granted too, once it has absorbed the hit", () => {
  const open = fight(["anchor", "wall", "fold"], { relics: ["clock", "star"], room: "1_steps", foes: [400] });
  enc(open).player.energy -= 1;
  const set = play(open, "play:1", "play:2", "play:3");
  const next = play(set, "endTurn:");
  // From two cards, and from Flame twice, the second as the turn ends.
  const has = cocoon() + nums("wall")[0]! + 2 * nums("anchor")[0]!;
  expect(lost(next)).toEqual([has - endTurnPlan(game, set, "")!.total]);
  expect(next.run.hp).toBe(open.run.hp);
});

it("counts the cards chosen for Moult before resolving, including Soot, and allows stopping early", () => {
  const pending = play(fight(["moult+", "soot", "beam", "fold", "ember"], { relics: ["coal"] }), "play:1");
  const [, bare, each] = nums("moult+") as [number, number, number];
  expect(page(play(pending, "doneChoosing")).block).toBe(0);
  const one = play(pending, "chooseCard:2", "doneChoosing");
  expect(page(one).block).toBe(bare + each);
  expect(page(play(pending, "doneChoosing", "endTurn:")).energy).toBe(3);
  expect(page(play(one, "endTurn:")).energy).toBe(4);
  const two = play(pending, "chooseCard:2", "chooseCard:3", "doneChoosing");
  expect(page(two)).toMatchObject({ block: bare + 2 * each, exhausted: [{ name: "Soot" }, { name: "First Light" }] });
  expect(says(two, "Live Ember")).toBe(`Deal ${nums("ember")[0]! + 2 * nums("ember")[1]!} damage: ${nums("ember")[0]}, ${nums("ember")[1]} more for each card burned this fight.`);
  expect(page(play(two, "endTurn:")).energy).toBe(4);
});

it("only fires Feeding Frenzy on the foe a card marked, and tells stacks from kinds", () => {
  const marked = play(fight(["shoal", "squid", "beam", "fold", "fold"], { room: "1_pier" }), "play:1", "play:2:e1");
  // Shaken and Bleeding: two kinds.
  expect(lost(marked)).toEqual([2 * nums("shoal")[1]!, 0]);
  expect(marks(marked)).toEqual({ shaken: 1, bleeding: nums("shoal")[0]! + nums("squid")[1]! + 3 });
});

it("refunds a killing hit on the first foe, and nothing on one that lives", () => {
  const set = { room: "1_pool", foes: [90, 9] };
  const deck = ["diver", "fold", "beam", "fold", "fold", "fold", "beam"];
  expect(page(play(fight(deck, set), "play:1:e1")).energy).toBe(2);
  const won = page(play(fight(deck, set), "play:1:e2"));
  expect(won.enemies).toHaveLength(1);
  expect([won.energy, won.hand.length]).toEqual([3, 6]);
});

it("keeps what stays through a redraw, and draws the card put on top first", () => {
  const start = fight(["soundings", "swell", "beam", "fold", "beam", "wake", "fold", "jetty", "dust", "foam", "fold"]);
  const picked = play(start, "play:1", "chooseCard:8");
  expect(page(picked).window[0]?.name).toBe("Breakwater");
  expect(hand(play(picked, "endTurn:")).slice(0, 2)).toEqual(["Long Swell", "Breakwater"]);
});

it("Hush stops one attack while Dusk Oil comes due, then both are spent", () => {
  const open = fight(["dusk", "hush"], { relics: ["clock"] });
  const before = play(open, "play:1", "play:2:e1");
  expect(page(before)).toMatchObject({ energy: 3, nextTurn: ["Next turn, gain 2 energy."] });
  expect(page(before).enemies[0]!.intent?.hesitate).toBe(true);
  const next = play(before, "endTurn:");
  expect(next.run.hp).toBe(open.run.hp);
  expect(page(next)).toMatchObject({ energy: 7, nextTurn: [], enemies: [{ intent: { hesitate: false } }] });
  expect(page(play(next, "endTurn:")).energy).toBe(5);
});

it("makes Act 2's Chime protect the foe on its left", () => {
  const next = play(fight(["fold", "fold", "fold", "fold", "fold"], { room: "2_pier" }), "endTurn:");
  expect(page(next).enemies.map((e) => [e.name, e.block > 0])).toEqual([["Barnacle", true], ["Blue Chime", false]]);
});

it("puts Act 3's Shadow at the front of the next draw", () => {
  const next = play(fight(["beam", "fold", "wake", "beam", "fold"], { room: "3_mast" }), "play:2", "endTurn:");
  expect(page(next).hand[0]).toMatchObject({ name: "Shadow", text: expect.stringContaining("Leaves your deck") });
});
