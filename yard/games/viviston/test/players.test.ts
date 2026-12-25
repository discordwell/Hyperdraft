// The players that measure the game: a number they give is worth nothing where they do not see what there is to do.

import { describe, expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import { NUMBERS } from "../content/numbers.ts";
import { start, step } from "../fight/engine.ts";
import { player, playOut, PLAYERS, value, WORTH } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import { run } from "../content/index.ts";
import { PARTS } from "../content/cards.ts";
import { SAVES } from "../content/worths.ts";
import { bestFurther, HABITS, partWorth, worst } from "../players/captain.ts";
import { pilot } from "../players/run.ts";
import { groupOn } from "../rules/reckon.ts";
import type { CardInDeck, Difficulty, Way } from "../rules/types.ts";
import { ask, board, K, press } from "./board.ts";

const DECK = ["palm", "palm", "palm", "palm", "palm", "seam", "seam", "sling", "sling", "greatArm", "whip", "coatHooks", "hug"];
const against = (group: string, seed: number, difficulty: Difficulty = "regular"): State => {
  const g = groupOn(GROUPS[group] as (typeof GROUPS)[string], difficulty);
  return start(K, {
    hard: difficulty === "hard", seed, group, act: g.act, rank: g.rank, foes: g.foes, ...(g.arrives === undefined ? {} : { arrives: g.arrives }), ...(g.back === undefined ? {} : { back: g.back.map((kind) => ({ kind, blood: 0 })) }), deck: DECK.map((id) => ({ uid: null, id, way: null })), people: [], places: Array.from({ length: NUMBERS.start.arms + g.act - 1 }, () => "plain"),
    blood: 70, max: 70, containers: 9, lights: 30, city: 0, hits: 1, begins: [], carry: {},
  });
};

describe("the quick player", () => {
  // 2026-12-22: it ended its turns against The Usual Channels, farmed the pigeon loft for wrecks, and never hauled in Proper Distance's cable.
  it.each(Object.entries(GROUPS).flatMap(([group, { hard }]) => [[group, "regular"] as const, ...(hard === undefined ? [] : [[group, "hard"] as const])]))("fights %s to an end on %s, and does something about it on the first turn", (group, difficulty) => {
    for (const seed of [1, 2]) {
      const s = against(group, seed, difficulty);
      expect(player(K, PLAYERS.QUICK, seed)(s)).not.toBe("end");
      expect(playOut(K, s, PLAYERS.QUICK, seed, 40).over).not.toBeNull();
    }
  });
  // 2026-12-22: a hand of 5 kept Least Said caught, which shrugs off all over 3, and with two hands free the turn was ended 55 times.
  it("does something when what it holds does no harm", () => {
    const s = board({ hand: ["coldHands:5", "sling", "sling"], deck: ["palm", "seam", "palm"], foes: [{ kind: "leastSaid", hull: 9, pull: 4 }], on: { a0: "f1" }, blood: 40, crates: 3, turn: 8 });
    expect(playOut(K, s, PLAYERS.QUICK, 1, 20).over).toBe("won");
  });
  // 2026-12-22: no player ever let go of a hand that had acted, though for a dozen parts that is the attack.
  it("lets go where the letting go is the attack", () => {
    let s = press(board({ hand: ["whip"], foes: [{ hull: 1, pull: 9, acts: [{ t: "shot", rib: 2, n: 20 }] }] }), "grab:a0:f1");
    const next = player(K, PLAYERS.QUICK, 1);
    s = press(s, next(s));
    expect(s.foes).toEqual([]);
  });
});

// 2026-12-24: whoever played a run left its price of a container behind, and the quick player, with that price, ended its first turn against Capstan: it hung on which test file came before this one.
it("weighs as before when a run has been played in the same process", () => {
  const was = { ...WORTH }, choice = pilot({ ...HABITS, crate: was.crate + 5 }); let s = run.newRun({ seed: 1, difficulty: "regular" });
  for (let i = 0; i < 200 && s.place.at !== "fight"; i++) { const r = run.step(s, choice(s)); if (!r.ok) throw new Error(r.why); s = r.state; }
  expect(s.place.at).toBe("fight"); choice(s);
  expect(WORTH).toEqual(was);
});

// 2026-12-23: it did not see that fewer hands would come, thought less of a rested hand than of a fresh one, and three times too much of one that was out for a turn.
it("thinks as much of a hand that stays with 3 grip as of a new one, and of one that is out or does not come as one hand less for that turn", () => {
  const s = board({ hand: ["palm:3", "palm:3"], places: ["plain", "plain"], foes: [{ hull: 30, acts: [] }] }), [a, b] = s.arms as [(typeof s.arms)[number], (typeof s.arms)[number]], all = value(K, s);
  expect(value(K, { ...s, arms: [a] })).toBeCloseTo(all);
  expect(value(K, { ...s, places: [...s.places, "plain", "plain"], more: -1 })).toBeCloseTo(all + WORTH.free);
  for (const out of [1, 2]) expect(value(K, { ...s, arms: [a, { ...b, out }] }), `${out}`).toBeCloseTo(all - out * WORTH.free);
});

it("sees that a ship can be caught and thrown at another in one turn, whichever hand is the strongest", () => {
  let s = board({ hand: ["greatArm", "sling+metal", "palm", "palm", "seam"], deck: ["palm", "palm", "sling"], crates: 9, foes: ["picket", "picket"], turn: 1 });
  const play = player(K, PLAYERS.TWO, 1), did: string[] = [];
  while (s.turn === 1 && s.over === null) { const key = play(s); did.push(key); s = press(s, key); }
  expect(did.some((key) => /^throw:f\d:f\d$/.test(key))).toBe(true);
  expect(s.over).toBe("won");
});

// 2026-12-24: to take a ship and to set it down were two moves, each worth little by itself, and a hand that asks where a ship stands had it there one turn in four.
it("sees that a ship set down where a hand asks for it is caught there by hands that could not catch it otherwise", () => {
  for (const [hand, there] of [["breastbone:3", true], ["palm:3", false]] as const) {
    let s = board({ hand: [hand, "palm:3"], crates: 4, deck: ["palm", "palm", "palm"], foes: [{ hull: 60, pull: 7, acts: [{ t: "shot", rib: 2, n: 6 }] }, { hull: 40, pull: 9, acts: [{ t: "shot", rib: 0, n: 8 }] }], turn: 1 });
    const play = player(K, PLAYERS.QUICK, 1), did: string[] = [];
    for (let key = play(s); key !== "end"; key = play(s)) { did.push(key); s = press(s, key); }
    expect([did.includes("put:f2:2"), s.foes.some((f) => ask(s).caught(f))]).toEqual([there, there]);
  }
});

it("sees that somebody aboard gives what she lets go of to another hand, which throws it in the turn it was taken", () => {
  for (const [people, throws] of [[["junho"], true], [[], false]] as const) {
    let s = board({ hand: ["palm", "palm"], deck: ["palm", "palm"], crates: 2, foes: [{ hull: 6, pull: 99, acts: [{ t: "shot", rib: 2, n: 12 }] }], people: [...people], turn: 1 });
    const play = player(K, PLAYERS.QUICK, 1);
    while (s.turn === 1 && s.over === null) s = press(s, play(s));
    expect(s.foes.length === 0).toBe(throws);
  }
});

// 2026-12-23: it sent a Suture home, which she misses more than one Palm of five.
it.each(["known", "looks"] as const)("sends a Palm home before a Suture, unless a Paired one has a grip by it (%s)", (taste) => {
  const card = (id: string, way: Way | null = null): CardInDeck => ({ uid: `${id}-${way}`, id, level: way ? 1 : 0, way, from: "start" });
  const goes = (...deck: CardInDeck[]): string => worst({ deck }, { ...HABITS, taste }).uid;
  expect(goes(card("greatArm"), card("seam"), card("palm"))).toBe("palm-null");
  expect(goes(card("greatArm"), card("palm"), card("seam"), card("palm", "own"))).toBe("seam-null");
});

describe("the player who knows what every part saves", () => {
  // 2026-12-23: it grew every Sling to Double Cast, whose number said several times what it saves in the fights of a run.
  it.each([
    ["sling", "metal"], ["bigLoudOne", "metal"], ["letterbox", "own"], ["politeCough", "own"], ["oneWithButtons", "metal"], ["sorryGun", "metal"], ["palm", "own"],
  ] as const)("grows %s the way that was measured to save more: %s", (id, way) => {
    const s = { ...run.newRun({ seed: 1, difficulty: "hard" }), deck: ["a", ...(id === "palm" ? ["b"] : [])].map((uid): CardInDeck => ({ uid, id, level: 0, way: null, from: "start" })) };
    expect(bestFurther(s, HABITS)).toMatchObject({ uid: "a", way });
  });
  it("pairs two Palms and no third: five have two pairs in them", () => {
    const palms = (...ways: (Way | null)[]) => ({ ...run.newRun({ seed: 1, difficulty: "hard" }), deck: ways.map((way, i): CardInDeck => ({ uid: `p${i}`, id: "palm", level: way ? 1 : 0, way, from: "start" })) });
    expect(bestFurther(palms("own", null, null, null, null), HABITS)?.way).toBe("own");
    expect(bestFurther(palms("own", "own", null, null, null), HABITS)?.way).toBe("metal");
  });
  // 2026-12-24: it took a fourth and a fifth Parting Blow, of which the second already saves next to nothing, so every deck ended alike.
  it("wants one Parting Blow or one Twin Lance, and after either of them another part sooner", () => {
    const wants = (id: string, ...has: string[]): number =>
      partWorth({ ...run.newRun({ seed: 1, difficulty: "hard" }), deck: has.map((x, i): CardInDeck => ({ uid: `u${i}`, id: x, level: 0, way: null, from: "won" })) }, { id, level: 0, way: null }, HABITS);
    for (const one of ["sorryGun", "looseOne"]) for (const other of ["sorryGun", "looseOne"]) {
      expect(wants(one)).toBeGreaterThan(wants("coldHands"));
      expect(wants(one, other)).toBeLessThan(wants("coldHands", other));
      expect(wants(one, other, "sorryGun")).toBeCloseTo(wants(one, other, "palm"));
    }
    expect(wants("goodRiddance", "goodRiddance")).toBeGreaterThan(wants("looseOne", "looseOne"));
  });
  it("has a number for every part that can be found, and none thinks less of a part grown further", () => {
    for (const { id } of Object.values(PARTS).filter((p) => p.rarity !== "burden")) {
      const [plain, own, metal] = SAVES[id] ?? expect.fail(`${id} was never measured`);
      expect(Math.min(own, metal), id).toBeGreaterThanOrEqual(plain);
    }
    expect(Object.keys(SAVES).filter((id) => !(id in PARTS))).toEqual([]);
  });
});

// 2026-12-24: a container that a hand's words make more of by the turn was worth to it what any other is, so it threw at once, and what the parts that wait are worth could not be counted.
it("waits with a throw that is worth more next turn, and throws at once with a hand that gains nothing by it", () => {
  const s = (id: string): State => board({ hand: [`${id}:2`], deck: ["palm", "palm", "palm", "palm"], foes: [{ hull: 16, acts: [] }], things: [{ kind: "crate", in: "a0", n: 10, rib: 4 }], turn: 2 });
  const first = (id: string): string => player(K, PLAYERS.TWO, 1)(s(id)).split(":")[0] as string;
  expect([first("stillTicking"), first("palm")]).toEqual(["end", "throw"]);
});

// 2026-12-24: it put a turn together act by act, each of which had to help by itself, so Good Riddance was the first to act, before any hand had let go.
it("lets hands go first where another then grips harder for it", () => {
  let s = board({ hand: ["goodRiddance", "palm:3", "palm:3", "palm:3", "palm:3"], deck: ["palm", "palm", "palm", "palm"], foes: [{ hull: 60, pull: 14, acts: [{ t: "shot", rib: 0, n: 8 }] }], crates: 4, turn: 2 });
  const next = player(K, PLAYERS.TWO, 1);
  for (let i = 0; i < 20 && s.arms[0]?.on === null; i++) s = step(K, s, next(s)).state;
  expect([s.arms[0]?.on, s.turn]).toEqual(["f1", 2]);
  expect(s.now.let).toBeGreaterThan(1);
});

// 2026-12-24: it hit before the last of its hands had taken hold, and a Ram Head hits for the grip of all that hold by then.
it("hits with a Ram Head only when its other hands have taken hold", () => {
  let s = board({ hand: ["bootScraper", "palm:3", "palm:3", "palm:3", "seam"], deck: ["palm", "palm", "palm", "palm"], crates: 2, foes: [{ hull: 40, pull: 6, acts: [{ t: "shot", rib: 0, n: 20 }] }], turn: 2 });
  const next = player(K, PLAYERS.TWO, 1), did: string[] = [];
  for (let key = next(s); key !== "end"; key = next(s)) { did.push(key); s = step(K, s, key).state; }
  expect(did.filter((key) => key.startsWith("grab:")).length).toBeGreaterThan(2);
  expect(did.at(-1)).toBe("strike:a0:f1");
});
