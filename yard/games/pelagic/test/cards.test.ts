// Cards and keepsakes that did not do what they say, or were spent for nothing. Each was met in play on the day written by it.
// What every card does is foretold and held in test/walk.test.ts; a card has a line here where a bug was its own.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { aheadText } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { FIGHTS, STARTER } from "../content/keys.ts";
import { faceAt, cardOf, idOf } from "../mechanics/fall/data.ts";
import { endAhead, fallView } from "../mechanics/fall/observe.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import { fightOf, packWith, read } from "./helpers/fight.ts";
import type { Given } from "./helpers/water.ts";
import { Water, saidAs } from "./helpers/water.ts";

const at = (given: Given): Water => new Water(given);
/** Beside every card there is, some whose cost no tuning moves. */
const pack = packWith({ free: {}, hot: { cost: { generic: 0, pips: { heat: 2 } } }, dear: { cost: { generic: 4, pips: {} } }, riser: { body: [1, 1], cost: { generic: 3, pips: {} }, keywords: [{ kw: "rise" }] } });
const names = (w: Water): readonly string[] => w.floor.map((f) => f.split(" ")[0]!);

/** Every card that asks for something, in her hand on a floor where there is some of all. */
const asking = (): readonly (readonly [key: string, w: Water])[] => Object.keys(game.content.cards).filter((k) => cardOf(game, k) !== null && !/^(?:kit|kin)_/.test(k)).flatMap((k) =>
  ([0, 1] as const).filter((tier) => faceAt(cardOf(game, k)!, tier).ask !== undefined).map((tier) => {
    const key = `${k.replaceAll("_", "-")}${tier === 1 ? "+" : ""}`;
    return [key, at({ hand: [key, "nip"], floor: ["krill^1", "rockfish", "fry"], kin: ["kin-squid-1"], sources: ["source-glow", "source-heat"], spent: ["grouper", "scraps"], food: 3 })] as const;
  }),
);

it("a card that asks for something is refused, or does something, where nothing is named (Quake, Upwelling, 2026-12-22; Cleaner Shrimp, 2026-12-23; Carry Stones, 2026-12-24)", () => {
  const spent = asking().filter(([key, w]) => {
    try {
      return saidAs(w, () => w.cast(key)).length === 0 && w.hand.length === 1;
    } catch {
      return false;
    }
  });
  expect(spent.map(([key]) => key)).toEqual([]);
});

it("and the page is told what it can name, also where it must name two (One Body, 2026-12-22)", () => {
  const none = asking().filter(([, w]) => Object.values(fallView(w.es, w.s).hand[0]!.aims).every((ids) => ids.length === 0));
  expect(none.map(([key]) => key)).toEqual([]);
});

describe("what sank", () => {
  it("is still counted by a Barrel Shrimp that joins once more with nobody left to sink (a walk of made fights, 2026-12-25)", () => {
    const fry = (w: Water): number => w.end().floor.filter((f) => f.startsWith("fry")).length;
    const barrel = (): Water => at({ floor: ["wreckfish"], hand: ["barrel-shrimp+", "follow-the-light"] }).cast("barrel-shrimp+", { name: ["wreckfish"] });
    expect(fry(barrel().cast("follow-the-light"))).toBe(fry(barrel()));
  });
  const crab = (...sunk: readonly string[]): number => at({ floor: ["king-crab", "wreckfish", "rockfish"], hand: ["down-they-go"] }).cast("down-they-go", { name: sunk }).dealt;
  it("is heard by a King Crab though one card sinks several, the crab the last of them (2026-12-22)", () => {
    expect(crab("wreckfish", "rockfish", "king-crab")).toBeGreaterThan(crab("wreckfish", "rockfish"));
  });
  it("is found by Whale Fall once the spent pile is shuffled into the deck (2026-12-22)", () => {
    const w = at({ hand: ["wreckfish", "sinking", "whale-fall"], deck: ["nip"] }).cast("wreckfish").cast("sinking", { name: ["wreckfish"] }).end();
    expect([w.spent, names(w.cast("whale-fall")).includes("wreckfish")]).toEqual([[], true]);
  });
  it("is a source too, for a card that says anything (2026-12-24)", () => {
    const sunk = (crab: string): number => at({ floor: [crab], hand: ["quake"], sources: ["source-glow"] }).cast("quake", { name: ["source-glow"] }).dealt;
    expect(sunk("king-crab+")).toBeGreaterThan(sunk("king-crab"));
  });
});

describe("two in one body", () => {
  it("are copied whole (2026-12-22)", () => {
    const { floor } = at({ floor: ["fry", "wreckfish", "rockfish"], hand: ["one-body", "hatching"] }).cast("one-body", { name: ["wreckfish", "rockfish"] }).cast("hatching");
    expect([floor.length, floor[0]]).toEqual([2, floor[1]]);
  });
  it("grow up, both of them, on what the one body eats (2026-12-22)", () => {
    const w = at({ hand: ["ocean-sunfish", "leatherback", "one-body", "gobble"], food: 9 }).cast("ocean-sunfish", { young: true }).cast("leatherback", { young: true });
    w.cast("one-body", { name: ["ocean-sunfish", "leatherback"] }).cast("gobble", { name: ["ocean-sunfish"] });
    expect([w.follower("ocean-sunfish"), ...w.follower("ocean-sunfish").guests].map((f) => f.young)).toEqual([null, null]);
  });
  it("are made by a card that plays itself, from the biggest (2026-12-24)", () => {
    const w = at({ floor: ["krill", "wreckfish", "rockfish"], hand: ["leave-it-to-wait+", "one-body"] }).cast("leave-it-to-wait+", { name: ["one-body"] }).end();
    expect(names(w)).toEqual(["krill", "wreckfish"]);
  });
});

describe("Quick, a strike, a meal", () => {
  it("The Shoal Turns grows nobody whose strike a kin stopped, whatever else hurt the hunter (2026-12-22)", () => {
    const w = at({ floor: ["rockfish"], hand: ["the-shoal-turns+"], kin: ["kin-isopod-1"], keepsakes: ["spiny-shell"] }).cast("the-shoal-turns+");
    expect([w.dealt > 0, w.follower("rockfish").growth]).toEqual([true, 0]);
  });
  it("one that a Beaked Whale has join again under The Night Rise is Quick (2026-12-22)", () => {
    expect(at({ floor: ["rockfish"], hand: ["night-rise", "beaked-whale"] }).cast("night-rise").cast("beaked-whale").end([["rockfish", "s"]]).dealt).toBeGreaterThan(0);
  });
  it("one told to eat after a Beaked Whale that grew up on its meal still eats (2026-12-23)", () => {
    const w = at({ hand: ["beaked-whale", "rockfish"], food: 20 }).cast("beaked-whale", { young: true }).cast("rockfish").end();
    while (w.follower("beaked-whale").young !== null) w.end([["beaked-whale", "e"], ["rockfish", "e"]]);
    const { growth } = w.follower("rockfish");
    expect(growth).toBeGreaterThan(0);
  });
  it("a Giant Squid that grows up as the turn ends still has its strike made (2026-12-22)", () => {
    const w = at({ hand: ["giant-squid+", "gobble", "scraps", "bomber-worm"], kin: ["kin-squid-1"], food: 3 });
    w.cast("giant-squid+", { young: true }).cast("gobble", { name: ["giant-squid"] }).end().cast("scraps").cast("bomber-worm", { at: "kin-squid-1" }).end([["giant-squid", "e"]]);
    expect([w.dealt > 0, w.kin]).toEqual([true, []]);
  });
  it("a Siphonophore is Quick beside one that a keepsake made so (2026-12-23)", () => {
    const w = at({ hand: ["rockfish", "siphonophore"], keepsakes: ["ships-bell"] }).cast("rockfish").cast("siphonophore");
    expect(w.end([["siphonophore", "s"]]).dealt).toBeGreaterThan(0);
  });
  it("Everything She Knows frees the next trick that costs mana, not one that costs none (2026-12-22)", () => {
    const w = new Water({ hand: ["everything-she-knows+"], spent: ["free", "dear"] }, pack).cast("everything-she-knows+").cast("free");
    const paid = w.paid;
    expect(w.cast("dear").paid).toBe(paid);
  });
  it("a Leatherback takes no Sting that a Lion's Mane keeps from wearing off (2026-12-22)", () => {
    const w = at({ floor: ["lions-mane"], hand: ["leatherback"], stung: 4 }).cast("leatherback");
    expect(w.mark("hunter", "stung")).toBe(4);
  });
});

it("a source gives its mana as it is laid, or says that it gives from the next turn on (Whale Ribs, 2026-12-23)", () => {
  const wrong = Object.keys(game.content.cards).filter((k) => cardOf(game, k)?.kind === "source").filter((k) => {
    const key = k.replaceAll("_", "-");
    const w = at({ hand: [key], floor: ["krill"], food: 3 });
    w.cast(key, faceAt(cardOf(game, k)!, 0).ask?.of === "foe" ? { at: "hunter" } : {});
    const { text } = faceAt(cardOf(game, k)!, 0);
    return !text.includes("gain") && text.includes("rom next turn") === w.paid < 0;
  });
  expect(wrong).toEqual([]);
});

describe("keepsakes", () => {
  it("the Kettle leaves the food that lies there as Carmine's fight begins (2026-12-23)", () => {
    const w = at({ hunt: "boss-3", first: "dealt", keepsakes: ["kettle"] });
    const { food } = w;
    expect([food > 0, w.end().food]).toEqual([true, food]);
  });
  it("the Cuttlebone brings back no card that went into the same ink (2026-12-23)", () => {
    expect(at({ hand: ["the-bloom"], spent: ["nip"], keepsakes: ["cuttlebone"] }).ink("the-bloom").hand).toEqual(["nip"]);
  });
  it("the Blot keeps Carmine from eating, and his pack as he falls (2026-12-23)", () => {
    const left = (keepsakes: readonly string[]): number => {
      const w = at({ hunt: "boss-3", health: 1, hand: ["grouper"], floor: ["rockfish^9", "fry", "fry"], keepsakes });
      w.ink("grouper").end([["fry", "s"], ["fry", "s"], ["rockfish", "s"]]);
      return w.es.enc.enemies.length;
    };
    expect(left(["blot"])).toBeGreaterThan(left([]));
  });
  it("the Sword Tip pays on the first strike of a turn alone, and is seen as spent after it (2026-12-23)", () => {
    const w = at({ floor: ["pup^3"], hand: ["punch", "punch"], keepsakes: ["bill-chip"] });
    const spent = (): boolean => fallView(w.es, w.s).keepsakes[0]!.spent;
    expect([spent(), w.cast("punch", { name: ["pup"] }) && spent()]).toEqual([false, true]);
    const first = w.dealt;
    expect(w.cast("punch", { name: ["pup"] }).dealt - first).toBeLessThan(first);
  });
  it("fry of The Bloom that the White Glove grew sink none of the cards that stand there (2026-12-24)", () => {
    expect(names(at({ hand: ["the-bloom"], floor: ["krill", "krill", "nautilus"], keepsakes: ["white-glove"] }).cast("the-bloom")).slice(0, 3)).toEqual(["krill", "krill", "nautilus"]);
  });
  it("an Isopod that comes over by the Scrap of Glim's Light keeps its shell (2026-12-23)", () => {
    const w = at({ hand: ["bomber-worm"], kin: ["kin-isopod-1"], keepsakes: ["scrap-of-glims-light"] }).cast("bomber-worm", { at: "kin-isopod-1" });
    expect([names(w), w.end([["kin-isopod-1", "g>h"]]).hurt]).toEqual([["bomber-worm", "kin-isopod-1"], 0]);
  });
  it("the Squid Pen counts the mana that is off a card (2026-12-23)", () => {
    expect(names(new Water({ floor: ["riser"], hand: ["free"], keepsakes: ["squid-pen"] }, pack).rise("riser").ink("free:g"))).toEqual(["riser"]);
  });
  it("the Jawbone passes over a ghost, which eats nothing, and gives its Gulp to the biggest that does (2026-12-23, 2026-12-25)", () => {
    const w = at({ floor: ["ghost^2", "krill"], food: 5, keepsakes: ["jawbone"] });
    expect(fallView(w.es, w.s).followers.map((f) => f.gulp > 0)).toEqual([false, true]);
  });
  it("a Young one that has grown up is one more that joined, for the Mermaid's Purse too (2026-12-25)", () => {
    const grown = (...keepsakes: string[]): number => {
      const w = at({ hand: ["wreckfish", "rockfish"], food: 20, keepsakes }).cast("wreckfish", { young: true }).cast("rockfish").end();
      while (w.follower("wreckfish").young !== null) w.end([["wreckfish", "e"]]);
      return w.follower("wreckfish").growth;
    };
    expect(grown("mermaids-purse")).toBeGreaterThan(grown());
  });

  // The six out of the whale: each changes a rule for the whole run, so each is held to its sentence, and to what END TURN foretells of it (2026-12-28).
  it("with the Abalone any mana pays for any colour", () => {
    const w = new Water({ hand: ["hot"], mana: { drift: 1, glow: 1 }, keepsakes: ["abalone"] }, pack);
    expect([w.cast("hot").hand, w.s.mana]).toEqual([[], { glow: 0, drift: 0, heat: 0, any: 0 }]);
  });
  it("the Crab Pot draws whenever her hand is empty, and stops with the deck", () => {
    const w = new Water({ hand: ["free"], deck: ["free"], keepsakes: ["crab-pot"] }, pack);
    expect([w.cast("free").hand, w.cast("free").hand]).toEqual([["free"], []]);
  });
  const nextMana = (w: Water): readonly [foretold: number, comes: number] => {
    const { more } = endAhead(w.es, "")!.mana;
    w.take({ t: "endTurn", payload: "" });
    return [more, w.s.mana.any];
  };
  it("the Harpoon Head gives one mana next turn for each strike that reached her", () => {
    const w = at({ hunt: "twice", keepsakes: ["harpoon-head"] });
    expect([nextMana(w), nextMana(w)]).toEqual([[1, 1], [2, 2]]);
  });
  it("the Oil Flask turns the food that is left into mana before any more drops", () => {
    const w = at({ food: 3, keepsakes: ["ash-tray", "oil-flask"] });
    expect([nextMana(w), w.food]).toEqual([[3, 3], 2]);
  });
  it("the Glass Eye lets the first to strike guard too, and nobody after it", () => {
    const w = (): Water => at({ floor: ["wreckfish^9", "krill"], keepsakes: ["glass-eye"] });
    expect(() => w().end([["krill", "s"], ["wreckfish", "s>h"]])).toThrow("refused");
    const first = w().end([["wreckfish", "s>h"], ["krill", "s"]]);
    expect([first.dealt > 0, first.hurt]).toEqual([true, 0]);
  });
  it("the Pocket Watch gives all that one had grown to the smallest that is left", () => {
    const w = at({ floor: ["wreckfish^5", "krill", "rockfish"], hand: ["down-they-go"], keepsakes: ["pocket-watch"] }).cast("down-they-go", { name: ["wreckfish"] });
    expect(["krill", "rockfish"].map((k) => w.follower(k).growth)).toEqual([5, 0]);
  });

  // The owner, 2026-12-23: "they generally shouldn't be one-trick-combo-ponies". With the cards she starts with alone, in fights
  // played at random, something comes out otherwise for each. (The Mussel Shell's health is given as she gets it, and the
  // Whale Rib asks for followers left at home.)
  it("each does something with the cards she starts with", () => {
    const deck = STARTER.map(idOf);
    const board = (s: GameState): string => {
      if (s.screen.screen !== "encounter") return `over ${s.run.hp}`;
      const es = read(game, s);
      const f = fallOf(es)!;
      return JSON.stringify([s.run.hp, f.followers, f.sources, f.fall, f.mana, f.foes, es.enc.enemies.map((e) => e.hp), es.enc.piles.hand.map((h) => h.uid)]);
    };
    const differs = (keepsake: string, n: number): boolean => {
      const fight = FIGHTS[(n * 7) % FIGHTS.length]!;
      const [a, b] = [[idOf(keepsake)], []].map((keepsakes) => fightOf(game, idOf(fight.key), deck, { seed: n, act: fight.act, keepsakes })) as [GameState, GameState];
      let [has, not] = [a, b];
      for (let i = 0; i < 60 && has.screen.screen === "encounter"; i++) {
        if (board(has) !== board(not)) return true;
        // Food and mana for all of it, so that much is played and grows.
        if (i % 4 === 0) for (const s of [has, not]) Object.assign(fallOf(read(game, s))!, { fall: 9, mana: { glow: 0, drift: 0, heat: 0, any: 9 } });
        const plays = legalActions(game, has).map((l) => l.action).filter((x) => x.t !== "endTurn");
        const turns = plays.length === 0 || i % 4 === 3;
        const menu = turns && fallOf(read(game, has))!.stones.colours !== null ? fallEndTurn.menu(read(game, has)) : [];
        const action: Action = menu.length > 0 ? { t: "endTurn", payload: menu[(n + i) % menu.length]! } : plays[(n * 31 + i * 17) % plays.length]!;
        const [x, y] = [step(game, has, action), step(game, not, action)];
        if (!x.ok) return false;
        if (!y.ok) return true;
        [has, not] = [x.state, y.state];
      }
      return board(has) !== board(not);
    };
    const idle = Object.keys(SLICE_KEEPSAKES).filter((k) => k !== "mussel-shell" && k !== "whale-rib" && !Array.from({ length: 200 }, (_, n) => n + 1).some((n) => differs(k, n)));
    expect(idle).toEqual([]);
  });
});

it("nothing foretold of a card let go on the water is of a card nobody has seen", () => {
  const w = at({ hand: ["sinking"], floor: ["rockfish"], deck: ["moray", "grouper", "goatfish"] });
  expect(aheadText(w.game, w.state, "play Sinking on Rockfish 100").join("\n")).not.toMatch(/Moray|Grouper|Bosun|Goatfish/);
});
