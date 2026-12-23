// A blow is held by both, bends whoever took it as far as it was built up to, and the one it felled goes over out of that
// lean instead of fading where he stood (2026-12-23).

import { describe, expect, it } from "vitest";
import type { Log } from "../../src/game.ts";
import { GOES_DOWN } from "../../src/stage/timing.ts";
import { blowPause } from "../../src/stage/weight.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const CAST: Cast[] = [{ id: "e1", art: "blob", x: 900 }, { id: "e2", art: "blob", x: 1150 }];

/** Her blow on `e1`: the one that fells him, or `hurt` only; then one on `e2`. */
function blow(first: FxEvent, then: readonly FxEvent[] = []): Log<FxEvent> {
  const [a] = act("hero", "e1", { amount: 12 }) as readonly [{ readonly block: string; readonly label: string; readonly children: readonly FxEvent[] }];
  return [{ ...a, children: [a.children[0]!, first, ...then] }, ...act("hero", "e2", { amount: 4 })];
}

function played(log: Log<FxEvent>, motion: "full" | "reduced" = "full") {
  const m = mount(CAST, { motion, prune: false });
  m.play(log);
  m.settle();
  const cue = (i: number) => m.cues.filter((c) => c.d.beats.some((b) => b.beat === "hit"))[i]!;
  const d = m.driver.director;
  return { m, hit: cue(0).t, next: cue(1).t, bent: (t: number) => d.bentAt(d.rigs.get("e1")!, t) };
}

const HELD = (force?: number) => blowPause({ amount: 12, by: "medium", blocked: false, ...(force === undefined ? {} : { force }) });

describe("whoever takes a blow", () => {
  it("is held at the whole of his bend as long as whoever struck him is, then comes back up once", () => {
    const { hit, bent } = played(blow({ e: "hurt", who: "e1", amount: 12 }));
    const held = HELD();
    expect([bent(hit).bend, bent(hit + held - 1).bend]).toEqual([1, 1]);
    const back = [0, 60, 120, 180, 240].map((ms) => bent(hit + held + ms).bend);
    for (let i = 1; i < back.length; i++) expect(back[i]!).toBeLessThan(back[i - 1]!);
    expect(back.at(-1)).toBe(0);
    // Its light is brightest on the frame it lands and leaves his body to be seen before the pause is over.
    expect(bent(hit).light).toBe(1);
    expect(bent(hit + held - 1).light).toBeLessThan(0.6);
  });

  it("bends further the more the blow was built up to, and hardly at all behind Block that stops it whole", () => {
    const bends = [0, 0.5, 1].map((force) => {
      const { hit, bent } = played(blow({ e: "fell", who: "e1", amount: 12, force }));
      return bent(hit + 1).bend;
    });
    expect(bends[0]).toBeGreaterThan(0);
    expect(bends[1]).toBeGreaterThan(bends[0]!);
    expect(bends[2]).toBe(1);
    const { hit, bent } = played(blow({ e: "hurt", who: "e1", amount: 12, blocked: true }));
    expect(bent(hit + 1)).toEqual({ bend: expect.closeTo(0.18, 5), light: 0 });
  });

  it("neither bends nor lights up at reduced motion", () => {
    const { hit, bent } = played(blow({ e: "hurt", who: "e1", amount: 12 }), "reduced");
    expect(bent(hit + 1)).toEqual({ bend: 0, light: 0 });
  });
});

describe("whoever ends the fight", () => {
  it("goes on past the one it struck and stays there, with nothing after its blow waiting for it to come home", () => {
    const strike = (past: boolean) => {
      const m = mount(CAST, { motion: "full", prune: false });
      m.play([{ block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: ["e1"], hits: 1, swing: "blow", ...(past ? { past: true as const } : {}) }, { e: "fell", who: "e1", amount: 12 }] }, { e: "count", ms: 100 }]);
      m.settle();
      const at = (beat: string) => m.cues.find((c) => c.d.beats.some((b) => b.beat === beat))!;
      return { hit: at("hit").t, then: at("hold").t, x: (t: number) => m.look("hero", t)!.x, foe: m.look("e1", at("hit").t - 1)!.x };
    };
    const past = strike(true), home = strike(false);
    expect(past.then - past.hit).toBeLessThan(home.then - home.hit);
    expect(past.x(past.hit + 1200)).toBeGreaterThan(past.x(past.hit) + 100);
    expect(past.x(past.hit + 1200)).toBeGreaterThan(past.foe);
    expect(home.x(home.hit + 3000)).toBeLessThan(home.x(home.hit));
  });
});

describe("the one a blow fells", () => {
  const FELL = [{ e: "fell", who: "e1", amount: 12 }, [{ e: "fall", who: "e1", how: "fall" }]] as const;

  it("stands in the blow until its pause is over, and is on his back one fall later", () => {
    const { m, hit } = played(blow(...FELL));
    const turned = (t: number) => Math.abs(m.look("e1", t)!.rotation);
    expect(turned(hit + HELD() - 1)).toBeLessThan(0.05);
    expect(turned(hit + HELD() + GOES_DOWN.fall)).toBeGreaterThan(1.2);
    expect(m.look("e1", hit + HELD() + GOES_DOWN.fall)!.alpha).toBe(1);
  });

  it("is thrown back by a blow built up to, and drops where he stood under a small one", () => {
    const flew = [0, 1].map((force) => {
      const { m, hit } = played(blow({ e: "fell", who: "e1", amount: 12, force }, FELL[1]));
      return m.look("e1", hit + HELD(force) + GOES_DOWN.fall)!.x - m.look("e1", hit - 1)!.x;
    });
    expect(flew[1]! - flew[0]!).toBeGreaterThan(100);
  });

  it("takes no time of the turn once he lies: the next blow is on its way as he meets the floor, and he fades meanwhile", () => {
    const { m, hit, next } = played(blow(...FELL));
    const lies = hit + HELD() + GOES_DOWN.fall;
    // The next act begins within a breath of his fall, and waits for nothing but its own wind-up.
    const began = m.cues.find((c) => c.t > hit && c.d.beats.some((b) => b.beat === "attack"))!.t;
    expect(began - lies).toBeGreaterThanOrEqual(0);
    expect(began - lies).toBeLessThan(200);
    expect(next).toBeGreaterThan(began);
    expect(m.look("e1", began)!.alpha).toBe(1);
    expect(m.look("e1", lies + 5000)?.alpha ?? 0).toBe(0);
  });
});
