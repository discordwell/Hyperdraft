// Audio's cue table (SPEC §8.5, §8.7): the table's special cases make the sounds the spec names, what strikes and how
// hard is heard, and the table reads content and the page, never game state.

import { describe, expect, it } from "vitest";
import type { HowDone } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Sound, SoundCtx } from "../../src/audio/cues.ts";
import { busOf, plainCtx, rankOf, soundsFor } from "../../src/audio/cues.ts";
import { FALL_LANDS_MS } from "../../src/shared/theme/weight.ts";

const ctx = (more: Partial<SoundCtx> = {}): SoundCtx => ({ ...plainCtx(noir.content), ...more });
const ids = (sounds: readonly Sound[]) => sounds.map((s) => s.id);
const HIM = { unit: "player" } as const;
const foe = (how: HowDone) => ctx({ within: ["enemyTurn", "enemyAct"], actor: 1 as never, how: () => how });
const hit = (amount: number, absorbed: number, c: SoundCtx) => soundsFor({ e: "hit", target: HIM, amount, attack: true, absorbed }, c);
/** How loud a sound is beside the same one at 0 dB. */
const loud = (s: readonly Sound[], at = 0) => s[at]!.db ?? 0;

describe("blows", () => {
  it("one Block takes whole is heard on the Block and leaves the tune alone", () => {
    const s = hit(6, 6, foe("fist"));
    expect(ids(s)).toEqual(["guard.blunt.1"]);
    expect(s[0]!.duck).toBeUndefined();
  });

  it("one that gets through is heard on the Block, on him and from him, and the tune gives way", () => {
    const s = hit(12, 5, foe("club"));
    expect(ids(s)).toEqual(["guard.blunt.1", "blow.club.1", "hurt.1"]);
    expect(s[1]!.duck!.db).toBeLessThan(0);
  });

  it("is told by what strikes, whoever does", () => {
    for (const how of ["fist", "club", "knife", "hook", "gun", "bite", "bottle"] as const) expect(ids(hit(9, 0, foe(how)))[0], how).toBe(`blow.${how}.2`);
    const struck = (card: string) => ids(soundsFor({ e: "hit", target: { unit: "enemy", uid: 1 as never }, amount: 9, attack: true, absorbed: 0 }, ctx({ within: ["play"], card: card as never })))[0];
    expect(struck("smoking_gun")).toBe("blow.gun.2");
    expect(struck("throw_the_book")).toBe("blow.book.2");
    expect(struck("jab")).toBe("blow.fist.2");
  });

  it("is louder and lower the more it deals, with no number at which it stops", () => {
    const by = [4, 8, 16, 24, 40, 70].map((n) => hit(n, 0, foe("club")));
    for (let i = 1; i < by.length; i++) {
      expect(loud(by[i]!)).toBeGreaterThan(loud(by[i - 1]!));
      expect(by[i]![0]!.detune!).toBeLessThanOrEqual(by[i - 1]![0]!.detune!);
    }
    expect(ids(by[0]!)[0]).toBe("blow.club.1");
    expect(ids(by[3]!)[0]).toBe("blow.club.3");
  });
});

describe("the blow that ends it", () => {
  it("takes the tune with it on its own frame, theirs or his", () => {
    const at = (fells: "foe" | "last" | "augie", unit: "enemy" | "player") => soundsFor({ e: "hit", target: unit === "player" ? { unit } : { unit, uid: 1 as never }, amount: 6, attack: true, absorbed: 0 }, ctx({ blow: { fells, by: "you", nth: 0, of: 1 } }));
    expect(at("last", "enemy")[0]!.duck!.db).toBeLessThan(-30);
    expect(at("foe", "enemy")[0]!.duck).toBeUndefined();
    expect(at("augie", "player").some((x) => x.stopMusic === true)).toBe(true);
  });
});

describe("a fall", () => {
  const down = (c: Partial<SoundCtx>) => soundsFor({ e: "defeated", enemy: 1 as never, how: "defeated" } as never, ctx({ kind: () => "tough", ...c }));

  // Regression (2026-12-23, a watcher): the thud came as the blow did, a third of a second before he lay there.
  it("is heard as he lands", () => {
    const s = down({ standing: 2, floor: "wood" });
    expect(ids(s)).toEqual(["fall.go", "fall.wood"]);
    expect(s[1]!.delay).toBe(FALL_LANDS_MS);
  });

  it("of the last of them is not like another's, and the tune is gone with the blow", () => {
    const s = down({ standing: 0 });
    expect(ids(s)).toEqual(["fall.go", "fall.last"]);
    expect(s[0]!.duck!.db).toBeLessThan(-30);
  });

  it("of a boss is his own", () => {
    const boss = Object.values(noir.content.enemies).find((e) => e.role === "boss")!;
    expect(ids(down({ kind: () => boss.id, standing: 0 }))).toContain("boss.end");
  });
});

describe("the cue table's cases (SPEC §8.5)", () => {
  it("a hand that goes together is one card after another", () => {
    const go = (nth: number) => soundsFor({ e: "cardMoved", card: 1 as never, from: "hand", to: "discard", index: 0 }, ctx({ nth }))[0]!;
    expect([0, 1, 2].map((n) => go(n).id)).toEqual(["card.gather", "card.gather", "card.gather"]);
    expect(go(1).delay!).toBeGreaterThan(30);
    expect(go(2).delay!).toBe(2 * go(1).delay!);
  });

  it("a calendar's leaf, a new pin and an upgrade are heard as their picture lands, not as the day is counted", () => {
    const at = (e: unknown) => ids(soundsFor(e as never, ctx({ screen: "board" })));
    expect(at({ e: "day", day: 2 })).toEqual([]);
    expect(at({ e: "leadArrived", lead: "a" })).toEqual([]);
    expect(at({ e: "cardUpgraded", card: 1 })).toEqual([]);
  });

  it("the rival's meter scratches once per box, 200 ms apart", () => {
    expect(soundsFor({ e: "meter", delta: 2, after: 3 }, ctx()).map((x) => x.delay)).toEqual([0, 200]);
  });

  it("draws rise with the hand index", () => {
    const at = (index: number) => soundsFor({ e: "cardMoved", card: 1 as never, from: "unseen", to: "hand", index }, ctx())[0]!;
    expect(at(0).id).toBe("card.draw");
    expect(at(4).detune!).toBeGreaterThan(at(1).detune!);
  });

  it("Junk an enemy creates is slapped in; other created cards are drawn", () => {
    const junk = soundsFor({ e: "cardMoved", card: 1 as never, from: "deck", to: "discard", index: 0 }, ctx({ within: ["enemyTurn", "enemyAct"] }));
    const made = soundsFor({ e: "cardMoved", card: 1 as never, from: "deck", to: "hand", index: 0 }, ctx({ within: ["play"] }));
    expect(ids(junk)).toEqual(["card.slap"]);
    expect(ids(made)).toEqual(["card.draw"]);
  });

  it("a swarm scurries in, a boss's arrival ducks the music, others step in", () => {
    const enemies = Object.values(noir.content.enemies);
    const swarm = enemies.find((e) => e.role === "swarm")!;
    const boss = enemies.find((e) => e.role === "boss")!;
    const other = enemies.find((e) => e.role === "bruiser")!;
    const arrive = (def: string) => soundsFor({ e: "arrived", enemy: 1 as never, def: def as never, hp: 5, cast: null, from: null }, ctx());
    expect(ids(arrive(swarm.id))).toEqual(["step.scurry"]);
    expect(ids(arrive(boss.id))).toEqual(["boss.step"]);
    expect(arrive(boss.id)[0]!.duck!.db).toBeLessThan(-6);
    expect(ids(arrive(other.id))).toEqual(["step.stone", "step.stone"]);
  });

  it("a loss stops the music; the closing of the case is what the tune gives way to the furthest", () => {
    const lost = (knelt: boolean) => soundsFor({ e: "encounterEnded", result: "loss", way: null, turn: 4 }, ctx({ knelt }));
    for (const knelt of [false, true]) expect(lost(knelt)[0]!.stopMusic, `${knelt}`).toBe(true);
    // Regression (measured 2026-12-24): the rest of it began before his knee was down, with a fall of its own, and his knee was heard nowhere.
    expect(ids(lost(false))).toEqual(["fall.knee.stone", "run.lost"]);
    expect(lost(false)[1]!.delay!).toBeGreaterThan(lost(false)[0]!.delay! + 150);
    expect(ids(lost(true)), "the blow had put him down already").toEqual(["run.lost"]);
    const closed = soundsFor({ e: "encounterEnded", result: "victory", way: "cracked", turn: 4 }, ctx())[0]!;
    expect(closed.id).toBe("case.closed");
    expect(closed.duck!.db).toBeLessThan(hit(40, 0, foe("gun"))[0]!.duck!.db);
  });

  it("a consequence burns the lead and types its cold text", () => {
    const s = soundsFor({ e: "leadGone", lead: "x" as never, title: "x", why: "consequence" }, ctx({ screen: "board" }));
    expect(s).toEqual([{ id: "card.exhaust" }, { id: "pencil.scratch", delay: 300 }]);
    expect(soundsFor({ e: "leadGone", lead: "x" as never, title: "x", why: "followed" }, ctx())).toEqual([]);
  });

  it("energy that comes back with the turn is quieter than energy won, and spent energy is silent", () => {
    const [back] = soundsFor({ e: "energy", delta: 3, after: 3 }, ctx({ within: ["turnStart"] })), [won] = soundsFor({ e: "energy", delta: 1, after: 2 }, ctx({ within: ["play"] }));
    expect([back?.id, won?.id]).toEqual(["energy.gain", "energy.gain"]);
    expect(back!.db ?? 0).toBeLessThan(won!.db ?? 0);
    expect(soundsFor({ e: "energy", delta: -1, after: 2 }, ctx({ within: ["play"] }))).toEqual([]);
  });

  it("puts the interface's sounds on their own bus, and ranks what a fight turns on over a blow, a blow over paper, paper over a touch", () => {
    expect(busOf("ui.thud")).toBe("ui");
    expect(busOf("card.draw")).toBe("effects");
    const ranks = (["case.closed", "blow.gun.2", "card.draw", "card.over"] as const).map(rankOf);
    expect(ranks).toEqual([...ranks].sort((a, b) => b - a));
    expect(new Set(ranks).size).toBe(4);
  });
});
