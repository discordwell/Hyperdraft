// What rides the train (rail/parts.ts, fire.ts, cows.ts): a fire and a herd belong to their card, so they go where it goes
// and leave when it does. How they look is looked at (rail/look), not tested here.

import { Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Block } from "../../../../packages/shell/src/game.ts";
import { cueTiming } from "../../../../packages/shell/src/stage/timing.ts";
import { cues } from "../beats.tsx";
import { Cows } from "../rail/cows.ts";
import { Fires } from "../rail/fire.ts";
import type { Kit } from "../rail/flames.ts";
import { Outlines } from "../rail/outline.ts";
import type { Aboard, Riding } from "../rail/parts.ts";
import { aboardOf, ridingAfter, ridingNext } from "../rail/parts.ts";
import type { Scene } from "../../test/helpers/scene.ts";
import { bites, scene } from "../../test/helpers/scene.ts";
import { flat, trainIn } from "../../test/helpers/train-fixture.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { FIG } from "../shape.tsx";
import type { LtEvent } from "../shape.tsx";

const art = { figure: () => null, picture: () => null, standIn: () => () => "<svg/>" } as never;
const CARS = { "1": 11, "2": 12, "3": 13 };
const none: Riding = { alight: {}, cows: {}, cab: 0 };

describe("what rides each carriage", () => {
  it("goes by its card: one that leaves takes its fire and its cows, and one that moves keeps them", () => {
    let r = ridingAfter(ridingAfter(ridingAfter(none, "light", 12, 2), "light", 13, 1), "cows", 12, 3);
    expect(aboardOf({ "1": 12, "2": 11 }, r).loads, "swapped to the front").toEqual([{ card: 12, who: FIG.car(1), alight: 2, cows: 3 }]);
    for (const left of ["burnUp", "loose", "saved", "tip", "cut", "kick", "uncouple", "hook", "pull"]) expect(ridingAfter(r, left, 12, 0), left).toEqual({ alight: { "13": 1 }, cows: {}, cab: 0 });
    r = ridingAfter(ridingAfter(r, "burnUp", 12, 0), "cab", undefined, 3);
    expect(ridingAfter(ridingAfter(r, "couple", 14, 0), "cows", 14, 3)).toEqual({ alight: { "13": 1 }, cows: { "14": 3 }, cab: 0 });
    expect(ridingNext(ridingAfter(none, "light", 12, 2)).alight).toEqual({ "12": 1 });
  });

  // Regression: Round Up's cows stood on the carriage they had left as well, and a carriage a foe tipped or a hit destroyed left
  // its cows and its fire on the page.
  it("ends each step as the rules do: cows gathered on a carriage or sent to the cab, and a loaded carriage destroyed by a hit", () => {
    const herd = { cars: ["buckshot", "headbutt", "headbutt"], cows: { 1: 2, 3: 4 }, alight: { 1: 2 } } as const;
    const steps: readonly (readonly [Scene, string])[] = [
      [scene({ ...herd, cars: ["buckshot", "headbutt", "round_up"] }), "endTurn:"],
      [scene({ ...herd, hand: ["round_up"] }), "play:"],
      [scene({ ...herd, hand: ["stampede"] }), "play:"],
      [scene({ cars: ["headbutt", "straw_cow"], cows: { 2: 3 }, foes: [bites(30)] }), "endTurn:"],
    ];
    for (const [{ s, game }, does] of steps) {
      const { action } = legalActions(game, s).find((l) => l.key.startsWith(does))!;
      const r = step(game, s, action, { events: true });
      if (!r.ok) throw new Error(does);
      const at = (x: typeof s): Riding => (({ alight, cows, cab }) => ({ alight, cows, cab }))(trainIn(x, game));
      const told = flat(r.events).reduce((v, e) => (e.e === "turnStarted" ? ridingNext(v) : e.e === "mech" && e.by === TRAIN ? ridingAfter(v, e.ev, e.about?.card as number | undefined, e.n) : v), at(s));
      expect(told, does).toEqual(at(r.state));
    }
  });

  it("is on the stage while its card is, and none of it once the fight is over", () => {
    const outlines = new Outlines(art);
    const fires = new Fires(outlines, { soot: Texture.EMPTY, spark: Texture.EMPTY } as never, { noise: Texture.EMPTY } as unknown as Kit);
    const cows = new Cows(art, outlines);
    const place = (a: Aboard): void => {
      fires.place(a.loads, 1000, false);
      cows.place(a, 1000, false);
    };
    place(aboardOf(CARS, { alight: { "11": 2, "12": 1, "13": 2 }, cows: { "11": 2, "13": 40 }, cab: 0 }));
    expect([fires.count, cows.count(11), cows.count(13)]).toEqual([3, 2, 9]);
    place(aboardOf({ "1": 11, "3": 13 }, { alight: { "11": 2, "13": 2 }, cows: { "11": 2, "13": 40 }, cab: 0 }));
    expect([fires.count, fires.back.children.at(-1)!.children.length], "the second carriage's fire went with it").toEqual([2, 2]);
    // Thrown up as theirs goes, they are the ones that land in the cab: none is made and none is lost.
    place(aboardOf({ "3": 13 }, { alight: {}, cows: { "13": 40 }, cab: 0 }));
    expect([fires.count, cows.count(11), cows.count()]).toEqual([0, 0, 11]);
    place(aboardOf({ "3": 13 }, { alight: {}, cows: { "13": 40 }, cab: 2 }));
    expect(cows.count()).toBe(11);
    fires.clear();
    cows.clear();
    expect([fires.count, cows.count(), fires.back.children.at(-1)!.children.length]).toEqual([0, 0, 0]);
    fires.destroy();
    cows.destroy();
  });
});

describe("a train burning up", () => {
  it("goes in under two and a half seconds, eight carriages before three foes, every foe hit in each blow", () => {
    const told = (ev: string, card: number, block: number, n = 0): LtEvent => ({ e: "mech", by: "train", ev, n, about: { card, block } }) as unknown as LtEvent;
    const hits = [1, 2, 3].flatMap((uid): LtEvent[] => [{ e: "hit", target: { unit: "enemy", uid }, amount: 3, attack: false, absorbed: 0 }, { e: "hp", unit: { unit: "enemy", uid }, delta: -3, after: 20, cause: "damage" }] as unknown as LtEvent[]);
    const children = Array.from({ length: 8 }, (_, i): LtEvent[] => [{ e: "cardMoved", card: i, from: "exhausted", to: "discard" } as unknown as LtEvent, told("burnUp", i, i), ...(i < 7 ? [told("cows", i + 1, i + 1, 2)] : [{ e: "mech", by: "train", ev: "cab", n: 2 } as unknown as LtEvent]), ...hits]).flat();
    const turn = { block: "endTurn", label: "", children } as unknown as Block<LtEvent>;
    let ms = 0;
    for (const event of children) {
      const beats = cues.beats({ t: "event", event, within: [turn] } as never, { view: null, before: null, obs: null } as never);
      const { gap } = cueTiming(beats, { level: "full" as never, reach: () => 0 });
      ms += gap;
      const e = event as { readonly e: string; readonly ev?: string };
      if (e.ev === "burnUp") expect(beats.filter((b) => b.beat === "hit").length).toBe(3);
      else expect(gap, e.ev ?? e.e).toBe(0);
    }
    expect(ms).toBeLessThan(2500);
  });

  // A Powder Car's own blast and its burning up are two hits of the rules and one blow on the page.
  it("shows each foe one number for a carriage's going, all that it took", () => {
    const hit = (uid: number, amount: number): LtEvent => ({ e: "hit", target: { unit: "enemy", uid }, amount, attack: false, absorbed: 0 }) as unknown as LtEvent;
    const event = { e: "mech", by: "train", ev: "burnUp", n: 0, about: { card: 1, block: 1 } } as unknown as LtEvent;
    const turn = { block: "endTurn", label: "", children: [event, hit(1, 15), hit(2, 15), hit(1, 3), hit(2, 3)] } as unknown as Block<LtEvent>;
    const beats = cues.beats({ t: "event", event, within: [turn] } as never, { view: null, before: null, obs: null } as never);
    expect(beats.flatMap((b) => (b.beat === "hit" ? [[b.who, b.amount]] : []))).toEqual([[FIG.foe(1), 18], [FIG.foe(2), 18]]);
  });
});

describe("one contact with several foes", () => {
  const at = { view: null, before: null, obs: null } as never;
  const hit = (uid: number, amount: number): LtEvent => ({ e: "hit", target: { unit: "enemy", uid }, amount, attack: false, absorbed: 0 }) as unknown as LtEvent;

  it("folds distinct target hits into one contact and keeps each number", () => {
    const first = hit(1, 6);
    const second = hit(2, 14);
    const parent = { block: "play", label: "", children: [first, second] } as unknown as Block<LtEvent>;
    const firstBeats = cues.beats({ t: "event", event: first, within: [parent] } as never, at);
    const secondBeats = cues.beats({ t: "event", event: second, within: [parent] } as never, at);
    expect(firstBeats.filter((b) => b.beat === "hit").map((b) => [b.who, b.amount])).toEqual([[FIG.foe(1), 6], [FIG.foe(2), 14]]);
    expect(secondBeats.filter((b) => b.beat === "hit")).toEqual([]);
  });

  it("does not group hits separated by an unrelated event", () => {
    const first = hit(1, 6);
    const second = hit(2, 14);
    const unrelated = { e: "cardMoved", card: 8, from: "hand", to: "discard" } as unknown as LtEvent;
    const parent = { block: "play", label: "", children: [first, unrelated, second] } as unknown as Block<LtEvent>;
    const firstBeats = cues.beats({ t: "event", event: first, within: [parent] } as never, at);
    const secondBeats = cues.beats({ t: "event", event: second, within: [parent] } as never, at);
    expect(firstBeats.filter((b) => b.beat === "hit").map((b) => [b.who, b.amount])).toEqual([[FIG.foe(1), 6]]);
    expect(secondBeats.filter((b) => b.beat === "hit").map((b) => [b.who, b.amount])).toEqual([[FIG.foe(2), 14]]);
  });

  it("shows no number for a hook, which takes no health", () => {
    const hook = { e: "mech", by: TRAIN, ev: "hook", n: 0, about: { block: 0, card: 1 } } as unknown as LtEvent;
    const parent = { block: "enemyAct", label: "Hook Car", children: [hook] } as unknown as Block<LtEvent>;
    expect(cues.beats({ t: "event", event: hook, within: [parent] } as never, at).every((b) => b.beat !== "hit" || (b.amount === 0 && b.visual?.numberHold === 0))).toBe(true);
  });

  it("lets plates leave before a partial Block wound", () => {
    const partial = { e: "hit", target: { unit: "player" }, amount: 10, attack: true, absorbed: 4 } as unknown as LtEvent;
    const parent = { block: "enemyAct", label: "", children: [partial] } as unknown as Block<LtEvent>;
    const beats = cues.beats({ t: "event", event: partial, within: [parent] } as never, at).filter((b) => b.beat === "hit");
    expect(beats).toMatchObject([{ amount: 4, blocked: true, partial: true }, { amount: 6, blocked: false, after: 100 }]);
  });

  it("starts a torn carriage at the soak contact without extending the old loss window", () => {
    const soak = { e: "soak", flatcar: 1, n: 8 } as unknown as LtEvent;
    const loose = { e: "mech", by: TRAIN, ev: "loose", n: 0, about: { block: 0, card: 1 } } as unknown as LtEvent;
    const parent = { block: "enemyAct", label: "", children: [soak, loose] } as unknown as Block<LtEvent>;
    const beats = cues.beats({ t: "event", event: soak, within: [parent] } as never, { view: null, before: null, obs: null } as never);
    expect(beats).toContainEqual({ beat: "scenery", cue: "loose", who: FIG.car(1), n: 1, ms: 90 });
    expect(beats.some((b) => b.beat === "hold" && b.ms === 260)).toBe(false);
  });

  it("raises a killing scratch by one visible blow step", () => {
    const hit = { e: "hit", target: { unit: "enemy", uid: 1 }, amount: 2, attack: false, absorbed: 0 } as unknown as LtEvent;
    const fell = { e: "defeated", enemy: 1, how: "fall" } as unknown as LtEvent;
    const parent = { block: "play", label: "", children: [hit, fell] } as unknown as Block<LtEvent>;
    const [beat] = cues.beats({ t: "event", event: hit, within: [parent] } as never, at).filter((b) => b.beat === "hit");
    expect(beat).toMatchObject({ amount: 2, force: 0.1 });
    expect((beat as Extract<Beat, { beat: "hit" }>).reaction).toBeUndefined();
  });

  it("puts a foe's strengthening sign over its head", () => {
    const event = { e: "status", unit: { unit: "enemy", uid: 1 }, status: "grit", delta: 1 } as unknown as LtEvent;
    expect(cues.beats({ t: "event", event, within: [] } as never, at)).toEqual([{ beat: "status", who: FIG.foe(1), glyph: "grit", delta: 1, where: "head" }]);
  });
});
