// The order of what is heard (the owner, 2026-12-23: "A blow has a wind-up, a contact and a consequence, in picture and in
// sound."): a blow on Maren is the loudest thing of a turn, then one on a hunter, then what sinks, joins, eats and grows,
// mana, cards, and her own touches last. Whoever adds a sound finds here where it belongs.

import { describe, expect, test } from "vitest";
import { renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import { RATE } from "../../../packages/shell/src/audio/level.ts";
import type { Heft } from "../client/blow.ts";
import { LANDS_AT, force, heardComing, heardGoing, heardLanding, heardOnGuard, heardOnHer, heardUnder, heft, weighs } from "../client/blow.ts";
import { comingOf, loomsHeard } from "../client/looms.ts";
import { WORKS, heardOf } from "../client/works.ts";
import { conductor } from "./chain.ts";
import type { PelagicSound } from "./cues.ts";
import { BLOWS, HANDS, busOf } from "./cues.ts";
import { MIX } from "./mix.ts";
import { PATCHES } from "./patches.ts";

/** What a blow takes, up to nearly all of one who had this much. */
const HAD = 56;
const EVERY = [...Array.from({ length: 20 }, (_, i) => i + 1), 28, 40, 54];
const blow = (n: number): Heft => heft(n, weighs(n, HAD));
const drawn = new Map<string, Promise<Float32Array>>();
const take = (id: PelagicSound, v = 0): Promise<Float32Array> => {
  const key = `${id}.${v}`;
  if (!drawn.has(key)) drawn.set(key, renderPatch(id, PATCHES[id], v, MIX.busPeak[busOf(id)]));
  return drawn.get(key)!;
};

type Filter = readonly [b0: number, b1: number, b2: number, a1: number, a2: number];
/** How the ear weighs it (ITU-R BS.1770, at 48 kHz). */
const EAR: readonly Filter[] = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1, -2, 1, -1.99004745483398, 0.99007225036621]];
/** All of it under `hz`, or all over it, 12 dB an octave. */
function half(hz: number, side: "under" | "over"): Filter {
  const w = (2 * Math.PI * hz) / RATE;
  const c = Math.cos(w);
  const k = 1 + Math.sin(w) / Math.SQRT2;
  const b = side === "under" ? 1 - c : 1 + c;
  return [b / 2 / k, (side === "under" ? b : -b) / k, b / 2 / k, (-2 * c) / k, (2 - k) / k];
}
function through(x: Float32Array, ...filters: readonly Filter[]): Float32Array {
  return filters.reduce((from, [b0, b1, b2, a1, a2]) => {
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    return from.map((v) => {
      const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      [x2, x1, y2, y1] = [x1, v, y1, y];
      return y;
    });
  }, x);
}
/** The most of its strength over `ms`, dB, and when that is over, ms. */
function strongest(x: Float32Array, ms: number): { readonly db: number; readonly at: number } {
  const n = Math.round((ms / 1000) * RATE);
  let sum = 0;
  let most = 0;
  let at = 0;
  for (let i = 0; i < x.length + n; i++) {
    sum += (x[i] ?? 0) ** 2 - (x[i - n] ?? 0) ** 2;
    if (sum > most) [most, at] = [sum, i];
  }
  return { db: 10 * Math.log10(most / n), at: (at / RATE) * 1000 };
}
const strengths = new Map<PelagicSound, Promise<number>>();
/** How loud it is over 125 ms, LUFS as it goes into the page's limiter: the mean of its takes. */
const strength = (id: PelagicSound): Promise<number> => {
  if (!strengths.has(id)) strengths.set(id, (async () => {
    const all = await Promise.all(Array.from({ length: PATCHES[id].variants }, async (_, v) => strongest(through(await take(id, v), ...EAR), 125).db));
    return all.reduce((a, b) => a + b, 0) / all.length - 0.691 + 3.01 + MIX.gain.master;
  })());
  return strengths.get(id)!;
};
const asked = async (a: SoundAsk): Promise<number> => (await strength(a.sound as PelagicSound)) + (a.gain ?? 0);

describe("the order of what is heard", () => {
  test("a blow on Maren is louder than the same blow on a hunter, and both than all else of a turn", async () => {
    const her = await Promise.all(EVERY.map((n) => asked(heardOnHer(blow(n).w, 0))));
    const theirs = await Promise.all(EVERY.map((n) => asked(heardLanding([blow(n)])[0]![0]!)));
    for (const [i, n] of EVERY.entries()) {
      expect(her[i]! - theirs[i]!, `a blow of ${n}`).toBeGreaterThan(1);
      expect(her[i]! - (await asked(heardOnGuard(force(n), 0))), `a blow of ${n} on a guard`).toBeGreaterThan(1);
    }
    const rest = await Promise.all((["guard.dies", "sink.0", "leave", "join.big.0", "eat.big", "grown", "mana.0", "card.play", "turn.start", "turn.hunt"] as const).map(async (id) => [id, await strength(id)] as const));
    for (const [id, db] of rest) expect(Math.min(...theirs) - db, id).toBeGreaterThan(1);
  });

  test("then what sinks, joins, eats, grows, mana, cards, and her touches", async () => {
    const CLASSES = {
      sinks: ["sink.0", "guard.dies", "leave"],
      joins: ["join.small.0", "join.mid.0", "join.big.0"],
      eats: ["eat.0", "gulp.0", "eat.big"],
      grows: ["grow.0", "pump.0", "grown"],
      mana: ["mana.0"],
      cards: ["draw.0", "card.play", "lay", "unlay", "spend", "aside"],
      touches: HANDS,
    } as const satisfies Readonly<Record<string, readonly PelagicSound[]>>;
    const mean = await Promise.all(Object.entries(CLASSES).map(async ([name, ids]) => {
      const all = await Promise.all(ids.map(strength));
      return { name, db: all.reduce((a, b) => a + b, 0) / all.length };
    }));
    for (const [i, c] of mean.slice(1).entries()) expect(mean[i]!.db - c.db, `${mean[i]!.name} over ${c.name}`).toBeGreaterThan(0.2);
  });

  test("a row of hers is told as loud as each was drawn", async () => {
    for (const by of ["light", "mid", "heavy"] as const) expect(Math.abs((await strength(`strike.${by}`)) - LANDS_AT[by]), by).toBeLessThan(1);
  });
});

describe("a blow", () => {
  // What moves in the water under a blow has none of its own.
  const CONTACTS = [...BLOWS.filter((id) => !["hunt.winds", "hunt.comes", "strike.goes", "blow.deep"].includes(id)), "hit.0", "hit.heavy", "stung", "works.snap", "works.slap", "works.hiss", "end.blow"] as const satisfies readonly PelagicSound[];

  // The shell starts a sound 25 ms after its cue at the latest, and the picture's contact is held for longer than that.
  test("begins with its contact", async () => {
    for (const id of CONTACTS) for (let v = 0; v < PATCHES[id].variants; v++) {
      const x = through(await take(id, v), half(180, "over"));
      expect(strongest(x.subarray(0, Math.round(0.012 * RATE)), 3).db - strongest(x, 3).db, `${id}.${v}`).toBeGreaterThan(-4.5);
    }
  });

  test("is louder than its own wind-up, whatever it takes", async () => {
    for (const n of EVERY) {
      for (const [on, w] of [[heardOnHer, blow(n).w], [heardOnGuard, force(n)]] as const) for (const nth of ["first", "next"] as const) expect(await asked(on(w, 1)) - await asked(heardComing(w, nth, 400)), `${nth} of theirs, ${n}`).toBeGreaterThan(3);
      expect(await asked(heardLanding([blow(n)])[0]![0]!) - await asked(heardGoing(blow(n).w, 330)), `hers, ${n}`).toBeGreaterThan(3);
      for (const how of WORKS) {
        const lands = heardOf(how, n, true);
        // Food that is Vented is heard as it goes up: 3 of health for each.
        const comes = how === "vents" ? { sound: n >= 9 ? "vent.big" : "vent.small" } : heardOf(how, n, false);
        // What tears the bed open has its contact in it.
        if (comes === null || how === "quake") continue;
        const hit = await strength(n >= 7 ? "hit.heavy" : "hit.0");
        const both = 10 * Math.log10(10 ** (hit / 10) + (lands === null ? 0 : 10 ** ((await asked(lands)) / 10)));
        expect(both - (await asked(comes)), `${how}, ${n}`).toBeGreaterThan(2);
      }
    }
  });

  test("that is bigger is heavier: more of it below 200 Hz, and longer", async () => {
    const low = async (id: PelagicSound): Promise<number> => strongest(through(await take(id), half(200, "under"), half(200, "under")), 125).db - strongest(await take(id), 125).db;
    const lasts = async (id: PelagicSound): Promise<number> => {
      const x = await take(id);
      const most = strongest(x, 20).db;
      let at = x.length;
      while (at > 0 && strongest(x.subarray(Math.max(0, at - RATE / 50), at), 20).db < most - 30) at -= RATE / 50;
      return at / RATE;
    };
    for (const [less, more] of [["strike.light", "strike.mid"], ["strike.mid", "strike.heavy"], ["maren.light", "maren.heavy"], ["hit.0", "hit.heavy"], ["blow.light", "blow.heavy"], ["guard.holds", "guard.heavy"], ["vent.small", "vent.big"]] as const) {
      expect(await low(more), `${more} is deeper than ${less}`).toBeGreaterThan(await low(less));
      expect(await lasts(more), `${more} lasts longer than ${less}`).toBeGreaterThan(1.2 * (await lasts(less)));
    }
    for (const on of [heardOnHer, heardOnGuard]) {
      expect(on(force(6), 0).rate!).toBeLessThan(on(force(1), 0).rate!);
      expect(on(force(14), 0).rate!).toBeLessThan(on(force(7), 0).rate!);
    }
    // Regression (the judge's film, 2026-12-23): 17 of her 60 and 32 of her 43 were one sound.
    const [some, most] = [weighs(17, 60), weighs(32, 43)];
    expect(heardOnHer(most, 0).rate!).toBeLessThan(0.85 * heardOnHer(some, 0).rate!);
    expect(heardUnder(most)[0]!.rate!).toBeLessThan(0.85 * heardUnder(some)[0]!.rate!);
    expect(heardUnder(0.9)).toEqual([]);
  });

  test("is no copy of the one before it", () => {
    for (const n of EVERY) {
      const row = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => heardOnHer(blow(n).w, i));
      for (const [i, x] of row.slice(1).entries()) {
        expect(Math.abs(Math.log2(x.rate! / row[i]!.rate!)) * 12, `${n}, the ${i + 2}.`).toBeGreaterThan(0.4);
        expect(x.gain).not.toBe(row[i]!.gain);
      }
      const hers = heardLanding([n, n, n, n].map(blow)).map((x) => x[0]!);
      for (const [i, x] of hers.slice(1).entries()) expect(x.rate!).toBeGreaterThan(hers[i]!.rate! * 1.03);
    }
  });
});

// The critic, 2026-12-23: six games had one silence before a boss. Here something goes by over her, and is heard from the first of it.
test("nothing is empty while a boss comes: the water it pushes, till it is there itself", async () => {
  for (const foe of ["hunter_boss_1", "hunter_boss_1b", "hunter_boss_2", "hunter_boss_2b", "hunter_boss_3"]) {
    const how = comingOf(foe);
    const all = new Float32Array(Math.ceil(RATE * (how.comes + how.secs + 3)));
    for (const { at, sound } of loomsHeard(how)) {
      if (sound.endsWith("@ready")) continue;
      const x = through(await take(sound as PelagicSound), ...EAR);
      const from = Math.round(at * RATE);
      for (let i = 0; i < x.length && from + i < all.length; i++) all[from + i]! += x[i]!;
    }
    for (let t = 0.1; t < how.comes + how.secs; t += 0.1) {
      const now = strongest(all.subarray(Math.round(t * RATE), Math.round((t + 0.1) * RATE)), 100).db - 0.691 + 3.01 + MIX.gain.master;
      expect(now, `${foe}, ${t.toFixed(1)} s`).toBeGreaterThan(-32);
    }
  }
});

test("twelve of anything small in one moment stay under one heavy blow", async () => {
  for (const cue of ["join.small", "eat", "grow", "mana", "sink", "hit", "draw"] as const) {
    let clock = 0;
    const conduct = conductor(() => clock, (id) => PATCHES[id].ms);
    const all = new Float32Array(3 * RATE);
    for (let i = 0; i < 12; i++) {
      clock = 1000 + i * 16;
      const id = conduct(cue);
      if (id === null) continue;
      const from = Math.round(((clock - 1000) / 1000) * RATE);
      (await take(id)).forEach((v, k) => { if (from + k < all.length) all[from + k]! += v; });
    }
    const wall = strongest(all, 125).db;
    expect(strongest(await take("maren.heavy"), 125).db - wall, cue).toBeGreaterThan(3);
  }
});
