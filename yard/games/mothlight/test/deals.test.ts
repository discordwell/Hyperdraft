// Mothlight's deals (deals/): every file of the folder is listed, each applies to the pack and starts a run that names it,
// every rule that asks for a deal asks for one there is, and each does in a fight what its face says.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contentHash, dealsOf, gameForRun, newRun, observe, playsDeal, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { DEALS } from "../deals/index.ts";
import { CARRIED, FEWER, MORE, THEIRS } from "../mechanics/deals.ts";
import { carriedWords } from "../mechanics/road.ts";
import { flameOf, lanternOf } from "../mechanics/wick.ts";
import { begin, costs, enc, fight, flame, hand, legal, lost, marks, nums, page, play, quiet, says, withEnergy } from "./table.ts";

const ROOT = join(import.meta.dirname, "..");
/** Every deal a rule of the game asks for by `playsDeal(game, "<id>")`, with its file. */
const asked = ["mechanics", "content"].flatMap((dir) =>
  readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) => [...readFileSync(join(ROOT, dir, f), "utf8").matchAll(/playsDeal\([^"()]*"([^"]*)"\)/g)].map((m) => ({ file: `${dir}/${f}`, id: m[1]! }))),
);

describe("the deals", () => {
  it("every file of deals/ is listed by its own name", () => {
    const files = readdirSync(join(ROOT, "deals")).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
    expect(Object.keys(DEALS).sort()).toEqual(files.sort());
  });

  it.each(dealsOf(game))("$name plays the pack its file sets, and the run names it", (deal) => {
    const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: deal.tuning });
    expect(state.run.tuning).toBe(`deal-${deal.id}`);
    const played = gameForRun(game, state.run);
    expect(playsDeal(played, deal.id)).toBe(true);
    expect(contentHash(played.content)).toBe(state.contentHash);
    expect(state.contentHash).not.toBe(contentHash(game.content));
    expect(observe(played, state).run.tuning).toMatchObject({ title: deal.name, deal: deal.face });
  });

  it("every rule that asks for a deal asks for one of these", () => {
    expect(asked.filter((a) => !(a.id in DEALS))).toEqual([]);
  });
});

const FILL = ["fold", "fold", "fold", "fold", "fold"];

describe("Two Moons", () => {
  const deal = "two-moons";
  it("plays every card twice, for 1 energy more", () => {
    const once = play(fight(["pilot", ...FILL]), "play:1:e1"), twice = play(fight(["pilot", ...FILL], { deal }), "play:1:e1");
    expect(costs(fight(["pilot", ...FILL], { deal }), "Lantern Spark")).toBe(costs(fight(["pilot", ...FILL]), "Lantern Spark")! + 1);
    // Three energy less two leaves one, so its Flame comes with the first time and strikes with the second.
    expect([lost(once)[0], lost(twice)[0]]).toEqual([nums("pilot")[0], 2 * nums("pilot")[0]! + nums("pilot")[2]!]);
  });
  it("has two of a Power that is played", () => {
    const powers = page(play(fight(["spray", ...FILL], { deal }), "play:1")).habits.map((h) => h.name);
    expect(powers).toEqual(["Spray", "Spray"]);
  });
});

describe("Nothing Overboard", () => {
  const deal = "nothing-overboard";
  it("keeps the hand, and draws fewer cards from the second turn on", () => {
    const cards = ["pilot", "salt", "reef", "raft", "wave", ...FILL, ...FILL];
    const plain = fight(cards), held = fight(cards, { deal });
    expect(hand(held)).toEqual(hand(plain));
    const next = play(quiet(held), "endTurn:");
    expect(hand(next).slice(0, 5)).toEqual(hand(held));
    expect(hand(next)).toHaveLength(5 + game.content.tuning.draw - FEWER);
  });
  it("still lets a Firefly go when the turn ends", () => {
    expect(hand(play(quiet(fight(["firefly", ...FILL, ...FILL], { deal })), "endTurn:"))).not.toContain("Firefly");
  });
});

describe("Keep It Lit", () => {
  const deal = "keep-it-lit";
  it("lights the lantern by every win", () => {
    const s = fight(["firefly", ...FILL], { deal, lit: 2, room: "1_shore", foes: [1] });
    expect(page(s).energy).toBe(3);
    expect(lanternOf(play(s, "play:1:e1").run)).toMatchObject({ lit: 3, last: "lit" });
  });
  it("puts out the lantern and all Flame as a turn ends without exactly 1 energy", () => {
    const s = quiet(fight([...FILL, ...FILL], { deal, lit: 2 }));
    expect(flame(s)).toBe(flameOf(2));
    const missed = play(s, "endTurn:");
    expect([flame(missed), page(missed).mech]).toEqual([0, expect.objectContaining({ wick: expect.objectContaining({ lit: 0 }) })]);
    const held = play(s, "play:1", "play:2", "endTurn:");
    expect([flame(held), page(held).mech]).toEqual([flameOf(2) + 2, expect.objectContaining({ wick: expect.objectContaining({ lit: 2 }) })]);
  });
});

describe("All to Ash", () => {
  const deal = "all-to-ash";
  const cards = ["fold", "spray", ...FILL, ...FILL, ...FILL];
  it("burns every card played but a Power, and leaves the rest of the hand", () => {
    const s = play(fight(cards, { deal }), "play:1", "play:2");
    expect(page(s).exhausted.map((c) => c.name)).toEqual(["Cocoon"]);
    expect(page(s).habits.map((h) => h.name)).toEqual(["Spray"]);
    expect(page(play(quiet(s), "endTurn:")).exhausted).toHaveLength(1);
  });
  it("draws more cards on every turn, the first with them", () => {
    const plain = fight(cards), s = fight(cards, { deal });
    expect(hand(s)).toHaveLength(hand(plain).length + MORE);
    expect(hand(play(quiet(s), "endTurn:"))).toHaveLength(hand(play(quiet(plain), "endTurn:")).length + MORE);
  });
  it("gives two of the cards a win shows", () => {
    const won = play(fight(["beam", ...FILL], { deal, room: "1_shore", foes: [1] }), "play:1:e1"), before = Object.keys(won.run.deck).length;
    const take = (s: typeof won) => play(s, legal(s).find((k) => k.startsWith("take"))!);
    const one = take(won), two = take(one);
    expect([won, one, two].map((s) => [s.screen.screen, Object.keys(s.run.deck).length - before])).toEqual([["reward", 0], ["reward", 1], ["board", 2]]);
  });
  it("costs what a card says", () => {
    expect(costs(fight(cards, { deal }), "Cocoon")).toBe(costs(fight(cards), "Cocoon"));
  });
});

describe("Stolen Light", () => {
  const deal = "stolen-light";
  it("starts every foe with Flame, and gives you all a foe has as it falls", () => {
    const s = fight(["beam", ...FILL], { deal, room: "1_nets", foes: [1, 400, 400] });
    expect(marks(s, 1)).toEqual({ grit: THEIRS });
    enc(s).enemies[0]!.statuses.grit += 4;
    expect(flame(s)).toBe(0);
    expect(flame(play(s, "play:1:e1"))).toBe(THEIRS + 4);
  });
  it("comes on top of the dark's", () => {
    const [plain, s] = [undefined, deal].map((d) => marks(fight(FILL, { room: "2_porch", ...(d === undefined ? {} : { deal: d }) })));
    expect(s!["grit"]).toBe((plain!["grit"] ?? 0) + THEIRS);
  });
  it("adds none at a beacon, and gives what a foe there has all the same", () => {
    for (const room of ["1_beacon", "1_quay", "1_fog"]) {
      const s = fight(["beam", ...FILL], { deal, room, foes: [400] });
      expect(marks(s)["grit"] ?? 0, room).toBe(marks(fight(FILL, { room }))["grit"] ?? 0);
    }
  });
  it("gives what bled out as it moved, and what answers Flame answers it", () => {
    const hurt = (cards: readonly string[]) => {
      const s = play(withEnergy(fight([...cards, ...FILL], { deal, room: "1_nets", foes: [2, 400, 400] }), 9), "play:1");
      enc(s).enemies[0]!.statuses.bleeding = 5;
      const after = play(s, "endTurn:");
      return { flame: flame(after), lost: s.run.hp - after.run.hp };
    };
    const plain = hurt(["spray", ...FILL]), anchored = hurt(["anchor", ...FILL]);
    expect(plain.flame).toBe(THEIRS);
    expect(anchored.lost).toBeLessThan(plain.lost);
  });
  // It was all the last foe had, so that one was worth leaving alive while its Flame grew (2026-12-24).
  it("carries the same Flame into the next fight whatever the last to fall had, and no further", () => {
    const s = fight(["beam", "beam", "beam", ...FILL], { deal, room: "1_nets", foes: [1, 1, 1] });
    enc(s).enemies[2]!.statuses.grit = 7;
    const won = play(s, "play:1:e1", "play:2:e2", "play:3:e3");
    expect(won.screen.screen).toBe("reward");
    const waits = (state: typeof won) => carriedWords(state.run.mech!["wick"]!, null, game);
    expect(waits(won)).toEqual([`next fight: you start with ${CARRIED + flameOf(lanternOf(won.run).lit, game)} Flame`]);
    const next = begin(won, "1_steps", [2]);
    expect(flame(next)).toBe(CARRIED + flameOf(lanternOf(next.run).lit, game));
    Object.assign(enc(next).enemies[0]!.statuses, { bleeding: 5, grit: 9 });
    const over = play(next, "endTurn:");
    expect(waits(over)).toEqual([`next fight: you start with ${CARRIED + flameOf(lanternOf(over.run).lit, game)} Flame`]);
  });
  it("carries nothing in a run under no deal", () => {
    const won = play(fight(["beam", ...FILL], { room: "1_steps", foes: [1] }), "play:1:e1");
    expect(carriedWords(won.run.mech!["wick"]!)).toEqual([]);
  });
  it("gives it once the card is done, so each hit lands for the number on the card", () => {
    const s = fight(["groundswell+", ...FILL], { deal, room: "1_nets", foes: [1, 400, 400] });
    const each = Number(/Deal (\d+)/.exec(says(s, "Groundswell"))![1]), after = play(s, "play:1");
    expect([lost(after), flame(after)]).toEqual([[2 * each, 2 * each], THEIRS]);
  });
});

describe("The Long Night", () => {
  const deal = "the-long-night";
  it("starts the run with 3 relics, and gives every foe half as much health again", () => {
    const [plain, long] = [{}, { tuning: `deal-${deal}` }].map((tuning) => newRun(game, { seed: seed(1), difficulty: "hard", ...tuning }));
    expect(long!.run.relics.length - plain!.run.relics.length).toBe(3);
    const most = (set: { readonly deal?: string }, room: string) => page(fight(FILL, { ...set, room, foes: [] })).enemies.map((e) => e.maxHp);
    for (const room of ["1_shore", "2_beacon", "3_chambers"]) most({}, room).forEach((hp, i) => expect(Math.abs(most({ deal }, room)[i]! / hp - 1.5), room).toBeLessThan(0.03));
  });
});
