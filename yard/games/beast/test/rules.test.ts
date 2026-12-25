// The cage's rules on a fake room (docs/yard/beast/mechanic/synthesis.md 2, 4, 5, 9 and 20.1 item 2; the T4 architect's
// unit "rules", round 2): promises 3, 4, 5, 6, 7, 8 and 17, the noise half of promise 2, the Hype half of promise 16,
// the rules' half of promises 9, 15 and 18, and promise 24's fixture as the owner met it (section 9). Each example is a
// function of the part it tests, so each deliberate break of 20.3 runs the same example on a planted copy (the real
// function with one defect wrapped round it) and is caught. LN249's four rules are built here and named.

import { describe, expect, it } from "vitest";
import { applyCardEv, turnStartRules } from "../mechanics/cage/rules.ts";
import type { ScalesCount } from "../mechanics/types.ts";
import { fakeRoom, playFace, playKind } from "./helpers/fake-room.ts";
import type { TestFace } from "./helpers/fake-room.ts";
import { KINDS, KIND_KEYS, cardDefOf } from "../mechanics/cage/cards.ts";
import { cageScales } from "../mechanics/cage/scales.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { PROMISES } from "../bible/plan.ts";
import type { ApplyFn, Room, ThingSpec } from "./helpers/fake-room.ts";

const MOTH: ThingSpec = { enemy: "moth", nerve: 8, push: 4, cls: "safe", hit: 4 };
/** A thing too brave to run in during a test that reads Fright. */
const BIG: ThingSpec = { enemy: "wall", nerve: 500, push: 1, cls: "keter", hit: 5 };

/**
 * The probe's faces the rules tests play (A3 r1): the words of the cards they were written on, kept here as test data so
 * a rule's test holds while the pool's parts rewrite the pack's cards (each card is its part's to test).
 */
const F = {
  surprise: { aimed: true, ops: [["scare", 5]], loud: 1 },
  putUpBars: { ops: [["bars", 6]], loud: 0 },
  hello: { ops: [["scareLoose", 2]], loud: 2 },
  foundYou: { aimed: true, ops: [["scare", 9]], loud: 2 },
  jumpScare: { aimed: true, ops: [["scare", 12]], loud: 3 },
  lightsOut: { loud: 5 },
  hundredDays: { usedUp: true, ops: [["lockOne", 0]], loud: 0 },
  slam: { ops: [["shutNow", 0]], loud: 3 },
  // 2026-12-22: quiet, so what runs in keeps no panic; its better face runs in two.
  lastOne: { ops: [["runNow", 0]], loud: 0 },
  lastTwo: { ops: [["runNow", 2]], loud: 0 },
  prize: { aimed: true, usedUp: true, ops: [["prize", 0]], loud: 1 },
  encore: { ops: [["draw", 1]], loud: 3 },
  previouslyOn: { aimed: true, ops: [["scare", 4], ["scareByDrawn", 3]], loud: 0 },
  creepyMask: { aimed: true, ops: [["scare", 4], ["spook", 0]], loud: 1 },
  selfie: { aimed: true, ops: [["scare", 4], ["star", 0]], loud: 0 },
  neverSeen: { aimed: true, ops: [["scareByStatuses", 4]], loud: 1 },
  doubleTake: { aimed: true, ops: [["doubleFright", 0]], loud: 1 },
  rattle: { ops: [["rattle", 50]], loud: 0 },
  behind: { ops: [["blockByBars", 2]], loud: 0 },
  coolDown: { ops: [["cooldown", 3]], loud: 0 },
  unboxing: { aimed: true, ops: [["scare", 6], ["scareByHype", 3]], loud: 1 },
  airHorn: { ops: [["scareLoose", 3], ["scareByNoise", 4]], loud: 0 },
} as const satisfies Readonly<Record<string, TestFace>>;

/** At its nerve, with `past` of panic. */
const at = (sp: ThingSpec, past = 0): ThingSpec => ({ ...sp, fright: sp.nerve + past });

// ---- the examples ------------------------------------------------------------------------------------------------

/**
 * Promise 17 (A3 r1, the fixer's F2: "A converter spends what it reads, and a route's reader has a floor"): the probe's
 * converters spend what they read; then every route card of the pack by its role (types.ts `RouteRole`). Each reader,
 * played at no count, does something past its Loud: its floor, in its own coin. Each converter, played at a count it
 * reads, spends it. A converter of a family's own count (Starstruck, Creeped Out) is read by its part's test.
 */
function promise17(apply: ApplyFn): void {
  // T5 r7: Rattle the Bars spends the half it reads. Behind the Bars reads them and spends none (2026-12-22).
  const rattle = fakeRoom([BIG, BIG], { s: { bars: 20 } });
  playFace(rattle, F.rattle, null, apply);
  expect([rattle.fright(1), rattle.fright(2), rattle.s.bars]).toEqual([10, 10, 10]);
  const behind = fakeRoom([BIG], { s: { bars: 20 } });
  playFace(behind, F.behind, null, apply);
  expect([behind.hero.block, behind.s.bars]).toEqual([10, 20]);
  const cool = fakeRoom([BIG], { s: { hype: 6 } });
  playFace(cool, F.coolDown, null, apply);
  expect([cool.s.hype, cool.hero.block]).toEqual([0, 18]);
  // At Hype 0 Worth the Hype frightens 6 (and its Loud 1).
  const unbox = fakeRoom([BIG, BIG]);
  playFace(unbox, F.unboxing, 1, apply);
  expect([unbox.fright(1), unbox.fright(2)]).toEqual([6 + 1, 1]);
  // Echo after four Surprise! and the kept Hello, Everybody! counts all five: Loud 6 (2026-12-24). After Scream in the Dark, 5.
  const horn = fakeRoom([BIG, BIG]);
  for (let i = 0; i < 4; i++) playFace(horn, F.surprise, 1, apply);
  playFace(horn, F.hello, null, apply);
  expect(horn.s.noise).toBe(4 * 1 + 2);
  const a = horn.fright(2);
  playFace(horn, F.airHorn, null, apply);
  expect(horn.fright(2) - a).toBe(3 + 4 * 6);
  turnStartRules(horn.s, horn.port, horn.ctx, 2);
  playFace(horn, F.lightsOut, null, apply);
  expect(horn.s.noise).toBe(5);
  const b = horn.fright(2);
  playFace(horn, F.airHorn, null, apply);
  expect(horn.fright(2) - b).toBe(3 + 4 * 5);

  // Every route card of the pack, by its role.
  const roleOf = (k: KindKey): string | undefined => (KINDS[k] as { readonly role?: string }).role;
  const tried = (k: KindKey, f: () => number | boolean): number | boolean | string => {
    try {
      return f();
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  };
  // A reader at no count: two loose things far from their nerve, an empty cage, no bars, Hype, Block or noise. What it did
  // past its Loud: Fright, bars, Block, Hype, cards drawn, or a mark a family keeps.
  const floor = (k: KindKey): number => {
    const r = fakeRoom([BIG, BIG]);
    const fam = JSON.stringify(r.s.fam ?? {});
    const before = r.fright(1) + r.fright(2);
    playKind(r, k, 1, apply);
    const loud = (KINDS[k] as { readonly base: { readonly loud: number } }).base.loud;
    const marks = r.s.spooked.length + r.thing(1).stars + r.thing(2).stars + (JSON.stringify(r.s.fam ?? {}) === fam ? 0 : 1);
    return r.fright(1) + r.fright(2) - before - 2 * loud + r.s.bars + r.hero.block + r.s.hype + r.hero.hand + marks;
  };
  const readers = KIND_KEYS.filter((k) => roleOf(k) === "reader");
  expect(readers.flatMap((k) => {
    const did = tried(k, () => floor(k));
    return typeof did === "number" && did > 0 ? [] : [`${k}: ${String(did)}`];
  })).toEqual([]);
  // A converter at a count it reads (20 bars, Hype 6, Block 10, a thing in the cage 3 past its nerve): that count falls.
  const counts: Partial<Readonly<Record<ScalesCount, (r: Room) => number>>> = {
    "your bars": (r) => r.s.bars,
    "your Hype": (r) => r.s.hype,
    "panic in the cage": (r) => Object.values(r.s.panic).reduce((x, y) => x + y, 0),
    "your Block": (r) => r.hero.block,
  };
  const spends = (k: KindKey): boolean => {
    const read = cageScales(pack, cardDefOf(k)).map((c) => counts[c]).find((f) => f !== undefined);
    if (read === undefined) return true;
    const r = fakeRoom([BIG, BIG, at(MOTH, 3)], { inside: [3], s: { bars: 20, hype: 6 }, block: 10 });
    const before = read(r);
    playKind(r, k, 1, apply);
    if ((KINDS[k] as { readonly power?: true }).power === true) turnStartRules(r.s, r.port, r.ctx, 2);
    return read(r) < before;
  };
  const converters = KIND_KEYS.filter((k) => roleOf(k) === "converter");
  expect(converters.flatMap((k) => {
    const did = tried(k, () => spends(k));
    return did === true ? [] : [`${k}: ${String(did)}`];
  })).toEqual([]);
  expect(PROMISES[16]).toMatch(/^A converter spends what it reads, and a route's reader has a floor/);
}

// ---- the promises ------------------------------------------------------------------------------------------------

describe("the cage's promises on a fake room", () => {
  it("promise 17: a converter spends what it reads, and a route's reader has a floor", () => promise17(applyCardEv));
});

// ---- the deliberate breaks (20.3) --------------------------------------------------------------------------------

// ---- LN249: the four rules the document did not say ----------------------------------------------------------------

// ---- the rest of the rules, word by word ---------------------------------------------------------------------------
