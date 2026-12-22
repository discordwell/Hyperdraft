// Act 2's fights with a rule of their own (docs/yard/four-dollars/fights.md, section 4; mechanics case/rooms/act2/): what
// each rule does to a hit, a step or a symbol, played through the case that has it.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { observe } from "@yard/core";
import { accepted, caseShape, edit, enc, end, noir, play, start } from "./verify/helpers.ts";

const view = (s: GameState) => {
  const v = observe(noir, s).screen;
  if (v.view !== "encounter") throw new Error("not in a fight");
  return v;
};
const man = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy);
const hpOf = (s: GameState, enemy: string): number => man(s, enemy)?.hp ?? 0;
const traits = (s: GameState, enemy: string): string[] => (view(s).enemies.find((e) => e.enemy === enemy)!.traits ?? []).map((t) => t.id as string);
const here = (s: GameState): string[] => view(s).enemies.map((e) => e.enemy as string);
/** A turn's end that pitches the cards at these places in your hand. */
const pitch = (s: GameState, ...cards: string[]): GameState => {
  const hand = view(s).hand.map((h) => ({ card: h.card as string, uid: h.uid as number }));
  return end(noir, s, cards.map((c) => { const at = hand.findIndex((h) => h.card === c); return hand.splice(at, 1)[0]!.uid; }));
};
const weak = (s: GameState, enemy: string, hp = 1): GameState => edit(s, (x) => { enc(x).enemies.find((e) => e.enemy === enemy)!.hp = hp; });
/** One symbol from full, by the step's place. */
const nearly = (s: GameState, step: number): GameState =>
  edit(s, (x) => { const st = enc(x).progress.beats[0]!.steps[step]!; const g = st.def.goals[0]!; if (g.goal === "symbols") (st as { placed: number }).placed = g.count - 1; });

describe("Election Night", () => {
  const JABS = Array<string>(12).fill("jab");
  const s = start(noir, { case: "election_night", deck: JABS });

  it("halves your hits on the one after a man you beat by hand", () => {
    expect(here(s)).toEqual(["hale_1889"]);
    const t = play(noir, weak(s, "hale_1889"), 1, 1);
    expect(caseShape(t)).toEqual(["done", "0/7", "0/7"]);
    expect(traits(t, "hale_1909")).toEqual(["takes_half"]);
    const him = man(t, "hale_1909")!;
    expect(hpOf(play(noir, t, 2, him.uid as number), "hale_1909")).toBe(him.hp - 3);
    // Beaten by hand too, the third has learned the same; and beaten by hand, the first is what ends it.
    const u = play(noir, weak(t, "hale_1909"), 2, him.uid as number);
    expect(traits(u, "hale_1929")).toEqual(["takes_half"]);
  });

  it("asks 4 more of the next one's step after a step was filled, and his health is as it was", () => {
    const deck = Array<string>(12).fill("snoop");
    const t = pitch(nearly(start(noir, { case: "election_night", deck }), 0), "snoop");
    expect(caseShape(t)).toEqual(["done", "0/11", "0/7"]);
    expect([here(t), traits(t, "hale_1909")]).toEqual([["hale_1909"], []]);
  });

  it("passes over a man whose step is full before he steps down", () => {
    const t = pitch(nearly(s, 1), "jab");
    expect(caseShape(t)).toEqual(["0/7", "done", "0/11"]);
    expect(here(t)).toEqual(["hale_1889"]);
    // The second had learned from nobody, so the third takes whole hits.
    const hand = view(t).hand[0]!.uid as number;
    const u = play(noir, weak(t, "hale_1889"), hand, 1);
    expect([here(u), traits(u, "hale_1929")]).toEqual([["hale_1929"], []]);
  });

  it("brings the next one down with a man he swore in still in the room", () => {
    let t = s;
    while (man(t, "special_deputy") === undefined) t = end(noir, edit(t, (x) => void (x.run.hp = 70)));
    const jab = view(t).hand[0]!.uid as number;
    const u = play(noir, weak(t, "hale_1889"), jab, 1);
    expect(here(u).sort()).toEqual(["hale_1909", "special_deputy"]);
  });
});

describe("Soldier Dace", () => {
  const JABS = Array<string>(12).fill("jab");
  const s = start(noir, { case: "soldier_dace", deck: JABS });

  it("feels your first hit in a turn, and 1 from every other, until he is told", () => {
    expect(traits(s, "soldier_dace")).toEqual(["first_blow"]);
    const t = play(noir, s, 1, 1);
    expect(hpOf(t, "soldier_dace")).toBe(74);
    expect(traits(t, "soldier_dace")).toEqual(["numb"]);
    expect(hpOf(play(noir, t, 2, 1), "soldier_dace")).toBe(73);
    // A new turn, a new first hit.
    const next = end(noir, t);
    const at = hpOf(next, "soldier_dace");
    expect(hpOf(play(noir, next, view(next).hand[0]!.uid as number, 1), "soldier_dace")).toBe(at - 6);
  });

  it("feels every hit once the second step is full", () => {
    const told = edit(s, (x) => { for (const b of enc(x).progress.beats.slice(0, 2)) for (const st of b.steps) (st as { filled: boolean }).filled = true; });
    expect(traits(told, "soldier_dace")).toEqual([]);
    expect(hpOf(play(noir, play(noir, told, 1, 1), 2, 1), "soldier_dace")).toBe(68);
  });

  it("closes the case when he goes down, whatever anybody has found out", () => {
    const t = play(noir, weak(s, "soldier_dace"), 1, 1);
    expect(t.run.lastEncounter?.result).toBe("victory");
  });
});

describe("The Women at the Gate", () => {
  // The three men on the car are enemies 1 to 3, a Precinct Dick is 4.
  const s = start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("sweet_talk") });
  const alone = edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => e.enemy === "ore_car_man"); for (const w of enc(x).waves) w.came = 1; });
  const meter = (x: GameState): number => enc(x).progress.meter!.filled;

  it("has nobody on the car a card of yours can touch", () => {
    const jab = start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("jab") });
    expect(accepted(noir, jab, { t: "play", card: 1 as never, target: 1 as never })).toBe(false);
    expect(accepted(noir, jab, { t: "play", card: 1 as never, target: 4 as never })).toBe(true);
  });

  it("sends one man home every 2 symbols, and each man less is a box less a turn", () => {
    const t = end(noir, alone);
    expect([here(t).length, meter(t)]).toEqual([3, 3]);
    const talk = view(t).hand.slice(0, 2).map((h) => h.uid as number);
    const u = end(noir, t, talk);
    expect([here(u).length, meter(u)]).toEqual([2, 5]);
  });

  it("asks 2 more of the crate once the car is through the gate, and a stopped car goes nowhere", () => {
    const near = edit(alone, (x) => void (enc(x).progress.meter!.filled = 8));
    const asks = (x: GameState): number => Number(caseShape(x)[2]!.split("/")[1]);
    expect(asks(end(noir, near))).toBe(asks(near) + 2);
    // One boot more, and it stands where it is with three men on it.
    const boots = start(noir, { case: "the_women_at_the_gate", deck: Array<string>(12).fill("jab") });
    const stopped = pitch(nearly(boots, 1), "jab");
    expect([caseShape(stopped)[1], here(stopped).filter((e) => e === "ore_car_man").length]).toEqual(["done", 3]);
    const at = meter(stopped);
    expect(meter(end(noir, stopped))).toBe(at);
  });
});

describe("The Breakwater Light", () => {
  // Left to right: a Bootlegger, a Torpedo, Captain Nye, a Bootlegger, enemies 1 to 4.
  const s = start(noir, { case: "the_breakwater_light", deck: Array<string>(14).fill("jab") });
  const lit = (x: GameState): number[] => view(x).enemies.flatMap((e) => ((e.traits ?? []).some((t) => t.id === "in_the_light") ? [e.uid as number] : []));
  // What each man's swing comes to.
  const [BOTTLE, HOOK] = [7, 7];
  const can = (x: GameState, foe: number): boolean => accepted(noir, x, { t: "play", card: view(x).hand[0]!.uid, target: foe as never });

  it("lets you hit only the man in the light, who does not swing, and moves on one a turn", () => {
    expect([1, 2, 3, 4].map((foe) => can(s, foe))).toEqual([true, false, false, false]);
    const two = end(noir, s);
    expect(lit(two)).toEqual([2]);
    expect(view(two).incoming.total).toBe(BOTTLE + HOOK + BOTTLE);
    const three = end(noir, two);
    expect(two.run.hp - three.run.hp).toBe(BOTTLE + HOOK + BOTTLE);
    expect(lit(three)).toEqual([3]);
    expect(lit(end(noir, end(noir, edit(three, (x) => void (x.run.hp = 70)))))).toEqual([1]);
  });

  it("hits the one in the light with a card that hits everybody", () => {
    const t = start(noir, { case: "the_breakwater_light", deck: ["bar_brawl", ...Array<string>(12).fill("jab")] });
    const u = play(noir, t, 1);
    expect(view(u).enemies.map((e) => e.hp === e.maxHp)).toEqual([false, true, true, true]);
  });

  it("stays where it is for a turn when a lens goes on the lamp, and can be held again", () => {
    const t = start(noir, { case: "the_breakwater_light", deck: Array<string>(14).fill("snoop") });
    const hold = (x: GameState): GameState => end(noir, x, [view(x).hand[0]!.uid as number], true);
    expect(lit(hold(t))).toEqual([1]);
    expect(lit(hold(hold(t)))).toEqual([1]);
    expect(lit(end(noir, hold(t)))).toEqual([2]);
  });

  it("goes on to the next man when the one it was on goes down, and he loses his swing", () => {
    const two = end(noir, s);
    const t = play(noir, weak(two, "breakwater_torpedo"), view(two).hand[0]!.uid as number, 2);
    expect(lit(t)).toEqual([3]);
    expect(view(t).incoming.total).toBe(BOTTLE + BOTTLE);
  });
});
