// What a position, a card and a keepsake are worth to the players that search and draft (mechanics/fall/value.ts), held to
// what anyone who plays well would say of two positions side by side; and what a card does, learned by doing it once.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { deedsOf, keepsakeYield, priceOf } from "../mechanics/fall/middling.ts";
import { fallCardWorth, fallProgress, fallValue } from "../mechanics/fall/value.ts";
import { DECKS } from "../players/decks.ts";
import { playFight } from "../players/record.ts";
import { flagsOf, searcher } from "../players/search.ts";
import { packWith } from "./helpers/fight.ts";
import { tuned } from "./helpers/run.ts";
import type { Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";
import type { CardId, RelicId } from "../../../packages/core/src/index.ts";

const every = packWith();
/** A middling position; each case changes one thing of it. */
const BASE: Given = { floor: ["grouper", "rockfish"], hand: ["wreckfish"], sources: ["source-glow", "source-drift", "source-heat"], food: 2, health: 40, hunt: "eater" };
const worth = (given: Given, change: (w: Water) => void = () => {}): number => {
  const w = new Water({ ...BASE, ...given }, every);
  change(w);
  return fallValue(w.es, w.s, 1) - 0.6 * w.es.enc.enemies.reduce((n, e) => n + e.hp, 0) - 4 * w.es.enc.enemies.length;
};

describe("a position's worth", () => {
  const better: readonly (readonly [string, Given, Given])[] = [
    ["a body that has grown is worth more than one that has not", { floor: ["grouper^3", "rockfish"] }, {}],
    ["one more body is worth something", { floor: ["grouper", "rockfish", "grouper"] }, {}],
    ["a hunter nearer its end is worth more", { health: 25 }, {}],
    ["Sting on the hunter is worth something", { stung: 4 }, {}],
    ["a kin beside the hunter costs her", {}, { kin: ["kin-squid-1"] }],
    ["a laid source is worth more than none", { sources: ["source-glow", "source-drift", "source-heat", "source-glow"] }, { sources: ["source-glow", "source-drift"] }],
    ["a card in the hand is worth something", { hand: ["rockfish"] }, { hand: [] }],
    // Regression (2026-12-23): the turns to come were played out without it, so the bot woke the Hooded Seal early for the strike of that turn.
    ["Sword Tip is worth something for the strikes it will add to", { keepsakes: ["bill-chip"] }, {}],
    ["Torn Sail is worth something for those it will bring back", { keepsakes: ["torn-sail"] }, {}],
    ["Glim's Rod is worth something for the kin it will Dazzle", { kin: ["kin-squid-1"], keepsakes: ["glims-rod"] }, { kin: ["kin-squid-1"] }],
    // Regression (2026-12-23): nothing that waits for an ink was seen in the turns to come, so the bot inked Shape in the Ink and the Vampire Squid themselves away.
    ["a trick that waits for her inks is worth keeping", { hand: ["wreckfish", "shape-in-the-ink+"] }, { hand: ["wreckfish"] }],
    ["a follower whose inks happen twice is worth more than its body", { floor: ["vampire-squid+", "rockfish"], hand: ["source-glow", "source-glow"], keepsakes: ["inkwell"] }, { floor: ["grouper", "rockfish"], hand: ["source-glow", "source-glow"], keepsakes: ["inkwell"] }],
    ["Inkwell is worth something for the inks to come", { hand: ["source-glow", "source-glow"], keepsakes: ["inkwell"] }, { hand: ["source-glow", "source-glow"] }],
    ["food is worth more to one who eats well than none", { floor: ["sea-cucumber", "rockfish"], food: 6 }, { floor: ["sea-cucumber", "rockfish"], food: 0 }],
  ];
  it.each(better)("%s", (_, more, less) => {
    expect(worth(more)).toBeGreaterThan(worth(less));
  });

  it("a card her sources cannot pay for soon is worth less in her hand than one they can", () => {
    expect(worth({ hand: ["wreckfish"], sources: ["source-glow", "source-drift", "source-heat", "source-glow"] }) - worth({ hand: [], sources: ["source-glow", "source-drift", "source-heat", "source-glow"] })).toBeGreaterThan(
      worth({ hand: ["wreckfish"], sources: ["source-glow"] }) - worth({ hand: [], sources: ["source-glow"] }),
    );
  });

  it("a trick held in an arm that pays each turn is worth something", () => {
    const held = (w: Water): void => void w.s.kept.push({ card: 1, key: idOf("false-bottom"), tier: 0, num: 0 });
    expect(worth({ hand: ["little-fry", "krill"] }, held)).toBeGreaterThan(worth({ hand: ["little-fry", "krill"] }));
  });

  // Regression (2026-12-22): a body with no card of its own to look up, yet one that lies in the hand once it is up, ended the bot's run.
  it("reads a position where a Mimic Octopus that joined as a fry may rise, as The Night Rise lets it", () => {
    const w = new Water({ ...BASE, floor: ["fry"], hand: ["mimic-octopus", "night-rise"], sources: ["source-glow", "source-drift", "source-drift", "source-drift", "source-drift", "source-drift", "source-drift", "source-drift"] }, every);
    w.cast("mimic-octopus", { name: ["fry"] }).cast("night-rise").end([]);
    expect(Number.isFinite(fallValue(w.es, w.s, 1))).toBe(true);
  });

  it("one that rises is worth more by just what a measure says the bot is to like it, and by nothing in the game itself", () => {
    const after = (likes: number, rises: boolean): number => {
      const w = new Water({ ...BASE, floor: ["snipe-eel", "rockfish"] }, tuned({ likes: { rise: likes } }, every));
      if (rises) w.rise("snipe-eel");
      return fallValue(w.es, w.s, 1);
    };
    expect(after(3, true) - after(0, true)).toBeCloseTo(3);
    expect(after(3, false)).toBeCloseTo(after(0, false));
  });

  it("a hunter that will rise again is not nearly dead at 1 health: its second body is still to be felled", () => {
    const alone = (risen: boolean) => (w: Water): void => {
      w.es.enc.enemies.splice(1);
      w.s.risen = risen;
    };
    const carmine = (health: number): Given => ({ hunt: "boss-3", health, floor: ["grouper^6", "rockfish^6", "grouper^4"] });
    expect(worth(carmine(1), alone(true)) - worth(carmine(1), alone(false))).toBeGreaterThan(10);
    expect(worth(carmine(1), alone(false))).toBeLessThan(worth(carmine(60), alone(true)));
  });

  it("one that takes only so much in a turn has a turn more of its own for each time that is spent, however strong she is", () => {
    const far = (hunt: string): number => {
      const at = (health: number): number => worth({ hunt, health, floor: ["grouper^40", "rockfish^40", "grouper^40"] }, (w) => {
        w.es.enc.enemies.splice(1);
        w.s.risen = hunt === "boss-3";
      });
      return at(44) - at(92);
    };
    expect(Math.min(far("boss-3"), far("a2-giant"))).toBeGreaterThan(far("boss-1") + 10);
  });

  it("the fight's progress does not fall as a hunter rises again", () => {
    const at = (health: number, risen: boolean): number => {
      const w = new Water({ ...BASE, hunt: "boss-3", health }, every);
      Object.assign(w.es.enc.enemies[0]!, { maxHp: 90 });
      w.s.risen = risen;
      return fallProgress(w.es, w.s);
    };
    expect(at(1, false)).toBeLessThan(at(90, true));
    expect(at(90, true)).toBeLessThan(at(10, true));
  });

  it("reads and never changes the fight", () => {
    const w = new Water(BASE, every);
    const before = JSON.stringify(w.state);
    const v = fallValue(w.es, w.s, 1);
    expect(fallValue(w.es, w.s, 1)).toBe(v);
    expect(JSON.stringify(w.state)).toBe(before);
  });
});

describe("what a card does, learned by doing it", () => {
  it("every card there is, plain and practised, can be learned, and prices to a number", () => {
    for (const key of Object.keys(NAMED_CARDS))
      for (const tier of [0, 1]) {
        const d = deedsOf(every, idOf(key), tier, "beside");
        for (const y of [d.played, d.strikes, d.guards, d.sinks]) expect(Number.isFinite(priceOf(y)), `${key}${tier === 1 ? "+" : ""}`).toBe(true);
        expect(Number.isFinite(fallCardWorth(every, idOf(key) as CardId, tier === 1)), key).toBe(true);
      }
  });

  it("reads a card's own words: a burn, a draw, a body that comes with it, one that answers a blow", () => {
    expect(deedsOf(every, "boil_up", 0, "alone").played.hunter).toBeGreaterThanOrEqual(6);
    expect(deedsOf(every, "little_fry", 0, "alone").played).toMatchObject({ cards: 1, bodies: 1 });
    expect(deedsOf(every, "rockfish", 0, "alone").guards.hunter).toBe(1);
    expect(deedsOf(every, "grenadier", 0, "beside").strikes.power).toBeGreaterThan(0);
  });

  it("a hit goes to a kin where there is one, and to the hunter where there is none; it is no growth of hers", () => {
    expect(deedsOf(every, "nip", 0, "beside").played).toMatchObject({ kills: 1, bodies: 0, power: 0 });
    expect(deedsOf(every, "nip", 0, "alone").played).toMatchObject({ hunter: 2, kills: 0, bodies: 0, power: 0 });
  });

  it("a practised card is worth no less than the plain one, over all the pack", () => {
    const offered = Object.keys(game.content.cards).filter((k) => cardOf(game, k) !== null && cardOf(game, k)!.kind !== "source");
    const worse = offered.filter((k) => fallCardWorth(game, k as CardId, true) < fallCardWorth(game, k as CardId, false) - 2);
    expect(worse).toEqual([]);
  });

  it("every keepsake prices to a number", () => {
    for (const r of Object.keys(every.content.relics)) expect(Number.isFinite(priceOf(keepsakeYield(every, r as RelicId, "beside"))), r).toBe(true);
  });
});

describe("the searching bot", () => {
  it("plays a first fight with the starter to its end and wins it", { timeout: 120_000 }, () => {
    const r = playFight(game, searcher(game, flagsOf(["--beam", "4", "--nodes", "30"])), { fight: "a1-first-fangs", deck: DECKS["starter"]!, seed: 11 });
    expect(r.won).toBe(true);
    expect(r.hpEnd).toBeGreaterThan(60);
  });
});
