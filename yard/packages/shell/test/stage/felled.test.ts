// A blow is held by both, bends whoever took it as far as it was built up to, and the one it felled goes over out of that
// lean instead of fading where he stood (2026-12-23).

import { describe, expect, it } from "vitest";
import type { Log } from "../../src/game.ts";
import { GETS_UP_MS, GOES_DOWN } from "../../src/stage/timing.ts";
import { blowPause } from "../../src/stage/weight.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act, sceneOf, view } from "./fixture.ts";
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

// Regression (filmed in one game, 2026-12-23): she came down off him and rolled out as high as she had set out from, with
// the ground he lay on far under her.
describe("whoever ends the fight on one who stands on lower ground", () => {
  it("comes down to that ground as it goes on past him, and stays there", () => {
    const m = mount([{ ...CAST[0]!, y: 680 }], { motion: "full", prune: false });
    m.play([{ block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: ["e1"], hits: 1, swing: "blow", past: true }, { e: "fell", who: "e1", amount: 12 }] }, { e: "count", ms: 100 }]);
    m.settle();
    const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t, ground = (who: string, t: number) => m.look(who, t)!.ground;
    expect(ground("e1", hit - 1) - ground("hero", hit - 1)).toBeCloseTo(90, 0);
    expect(ground("hero", hit + 1200)).toBeCloseTo(ground("e1", hit - 1), 0);
  });
});

// Regression (filmed in one game, 2026-12-24): one who goes over slowly, all in one piece, hung upright in the air for most of
// a second, thrown up by the blow that felled him, with what he had let go of standing in the air beside him.
describe("one who goes over from where his feet are", () => {
  it("is not thrown off the ground or along it by the heaviest blow, as another is", () => {
    const thrown = [true, false].map((stays) => {
      const m = mount(CAST, { motion: "full", prune: false, env: { falls: (who) => (who === "hero" ? null : [{ at: 860, hard: 1 }]), stays: () => stays } });
      m.play(blow({ e: "fell", who: "e1", amount: 12, force: 1 }));
      m.settle();
      const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t, from = hit + HELD(1), { lift, knock } = m.driver.director.rigs.get("e1")!;
      const falling = [100, 200, 300, 450, 600, 800].map((ms) => from + ms);
      return { up: Math.max(...falling.map((t) => -lift.at(t))), along: Math.abs(knock.at(from + 860) - knock.at(from)) };
    });
    expect(thrown[0]!.up).toBeLessThan(1);
    expect(thrown[0]!.along).toBeLessThan(1);
    expect(thrown[1]!.up).toBeGreaterThan(10);
    expect(thrown[1]!.along).toBeGreaterThan(10);
  });
});

// Regression (a boss who sits down as he falls, filmed 2026-12-24): a big blow had him in the air for the whole of his fall, so he sat down
// a head's height over the floor and slid along it sitting.
it("has one who takes longer to go down than a blow throws him do the rest of it on the ground, where he came down", () => {
  const DOWN = 600, m = mount(CAST, { motion: "full", prune: false, env: { falls: (who) => (who === "hero" ? null : [{ at: 540, hard: 0.5 }, { at: 930, hard: 1.9 }, { at: 1140, hard: 0.35 }]) } });
  m.play(blow({ e: "fell", who: "e1", amount: 12, force: 1 }));
  m.settle();
  const r = m.driver.director.rigs.get("e1")!, begins = r.fellAt!, up = (ms: number): number => -r.lift.at(begins + ms);
  expect(up(DOWN * 0.4)).toBeGreaterThan(0.1 * r.height);
  for (const ms of [DOWN, 700, 930, 1140]) expect([up(ms), r.knock.at(begins + ms)], `${ms}`).toEqual([expect.closeTo(0, 5), r.knock.final()]);
});

// Regression (filmed in one game, 2026-12-23): the felled hung over the floor's front edge, and she came to rest in the air
// over the one she had struck, or on his belly.
describe("the ground a fight ends on", () => {
  const GROUND = { floor: 650, raised: [{ from: 100, to: 600, top: 590 }, { from: 950, to: 1250, top: 560 }] };
  /** Her last blow, on `at`, where each lies from so far left of his place to so far right of it. */
  function ends(cast: readonly Cast[], at: string, lies: readonly [number, number]) {
    const m = mount(cast, { motion: "full", prune: false, env: { falls: (who) => (who === "hero" ? null : [{ at: 500, hard: 1 }]), lain: (who) => (who === "hero" ? null : lies) } }), d = m.driver.director;
    d.ground = GROUND;
    m.play([{ block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: [at], hits: 1, swing: "blow", past: true }, { e: "fell", who: at, amount: 12 }] }, { e: "count", ms: 100 }]);
    m.settle();
    const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t, rig = (who: string) => d.rigs.get(who)!;
    return { m, d, hit, rig, over: hit + 1200, wide: rig("hero").height };
  }

  it("has whoever goes down lie on what he stood on, from the first of his fall to the last, and nobody on his feet", () => {
    const { d, hit, rig, over } = ends([{ ...CAST[0]!, x: 800, y: 660 }, { ...CAST[1]!, y: 570 }], "e2", [-60, 60]);
    expect(d.liesOn(rig("e2"), hit)).toBeNull();
    const down = [100, 200, 300, 400, 500].map((ms) => d.liesOn(rig("e2"), hit + 90 + ms)?.down ?? 0);
    expect(down).toEqual([...down].sort((a, b) => a - b));
    expect(d.liesOn(rig("e2"), over)).toEqual({ down: 1, y: 560, narrow: true });
    for (const who of ["e1", "hero"]) expect(d.liesOn(rig(who), over), who).toBeNull();
  });

  // Regression (filmed in one game, 2026-12-24): one who fell before a low bench lay as far up the ground as on an open floor, which
  // is up the front of it: his boots hung in the air beside it, and his shadow stood on it.
  it("has one who comes to lie before a thing raised on the floor lie close before it, and one with nothing behind him further up the floor", () => {
    for (const [lies, narrow] of [[[-60, 60], false], [[-60, 400], true]] as const) {
      const { d, rig, over } = ends([{ ...CAST[0]!, x: 800, y: 660 }], "e1", lies);
      expect(d.liesOn(rig("e1"), over), `${lies}`).toEqual({ down: 1, y: 650, narrow });
    }
  });

  it("has her come to rest on the floor, beside the one who lies there where there is room and before him where there is none", () => {
    for (const lies of [[-60, 60], [-200, 90], [-40, 260]] as const) {
      const { m, rig, over, wide } = ends([{ ...CAST[0]!, y: 660 }], "e1", lies), x = m.look("hero", over)!.x, place = rig("e1").slot.final();
      expect(Math.min(Math.abs(x - place - lies[0]), Math.abs(x - place - lies[1])) > 0.25 * wide && (x < place + lies[0] || x > place + lies[1]), `${lies}: ${x - place}`).toBe(true);
    }
    const { m, d, rig, hit, over } = ends([{ ...CAST[0]!, y: 660 }], "e1", [-900, 2000]);
    expect(m.look("hero", over)!.x).toBeGreaterThan(m.look("hero", hit)!.x);
    expect(d.lane(rig("hero"), over)).toBe(0);
    // Her wheels at the floor, whatever she had set out from.
    const { feetY } = rig("hero");
    expect(m.look("hero", over)!.ground - feetY).toBeCloseTo(GROUND.floor - feetY, 0);
  });

  it("has one who stood on a thing raised on the floor lie all on that, and over its middle where it is too narrow for him", () => {
    for (const [lies, from] of [[[-30, 170], 1080], [[-238, 60], 1188], [[-250, 250], 1100]] as const) {
      const { m, over } = ends([{ ...CAST[1]!, y: 570 }], "e2", lies);
      expect(m.look("e2", over)!.x, `${lies}`).toBeCloseTo(from, 0);
    }
  });
});

// Regression (filmed in one game, 2026-12-24): two of three who fell one after another lay in one heap, and she stopped before the last one's body.
describe("whoever falls among others who lie there", () => {
  const THREE: Cast[] = [{ id: "e1", art: "blob", x: 700 }, { id: "e2", art: "blob", x: 860 }, { id: "e3", art: "blob", x: 1020 }];
  /** Her one blow after another on all three, the last of them built up to and the last of the fight; from where to where each lies, as wide as `lies` says, and where she stops. */
  function ends(lies: readonly [number, number], force: number, travels: { readonly foot: number; readonly after: number } | null = null, motion: "full" | "reduced" = "full") {
    const m = mount(THREE, { motion, prune: false, env: { falls: (who) => (who === "hero" ? null : [{ at: 320, hard: 1 }]), lain: (who) => (who === "hero" ? null : lies) } }), d = m.driver.director;
    d.ground = { floor: 650, raised: [] };
    d.travels = travels;
    m.play(THREE.map(({ id }, i) => {
      const last = i === THREE.length - 1;
      return { block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: [id], hits: 1, swing: "blow", ...(last ? { past: true as const } : {}) }, { e: "fell", who: id, amount: 12, force: last ? force : 0 }] };
    }));
    m.settle();
    const t = m.cues.filter((c) => c.d.beats.some((b) => b.beat === "hit")).at(-1)!.t + 1300, half = d.rigs.get("hero")!.height * 0.42;
    const at = THREE.map(({ id }) => m.look(id, t)!.x), she = m.look("hero", t)!.x;
    return { lie: at.map((x) => [x + lies[0], x + lies[1]] as const), she: [she - half, she + half] as const, seen: 1440 * 1.28 };
  }

  it("comes to lie clear of them, however hard he is thrown, so that one can count them", () => {
    for (const lies of [[-70, 70], [-20, 150]] as const) for (const force of [0, 0.5, 1]) {
      const { lie } = ends(lies, force);
      for (const [one, next] of [[lie[0]!, lie[1]!], [lie[1]!, lie[2]!]] as const) expect(next[0] - one[1], `${lies} thrown ${force}: ${JSON.stringify(lie)}`).toBeGreaterThan(0);
    }
  });

  // Regression (filmed, 2026-12-24): with motion off the second and the third lay in one heap, and the first was gone before the page was.
  it("comes to lie clear of them with motion off too, where nobody is thrown", () => {
    const { lie } = ends([-20, 150], 1, null, "reduced");
    for (const [one, next] of [[lie[0]!, lie[1]!], [lie[1]!, lie[2]!]] as const) expect(next[0] - one[1], JSON.stringify(lie)).toBeGreaterThan(0);
  });

  it("leaves her the ground past him, with room between, and both of them in the picture", () => {
    for (const lies of [[-70, 70], [-20, 150]] as const) for (const force of [0, 0.5, 1]) {
      const { lie, she, seen } = ends(lies, force, { foot: 700, after: 100 });
      expect(she[0] - lie[2]![1], `${lies} thrown ${force}`).toBeGreaterThan(10);
      expect(she[1], `${lies} thrown ${force}`).toBeLessThan(seen);
    }
  });
});

describe("the one a thing of the place takes the ground from", () => {
  const stage = (motion: "full" | "reduced" = "full") => {
    const m = mount(CAST, { motion, prune: true, env: { falls: (who) => (who === "hero" ? null : [{ at: 500, hard: 1 }]) } }), d = m.driver.director, t0 = m.driver.time.now();
    d.ground = { floor: 650, raised: [] };
    const lying = (who: string, ms: number) => { d.prune(t0 + ms); return d.liesOn(d.rigs.get(who)!, t0 + ms)?.down ?? 0; };
    return { d, t0, lying };
  };

  it("goes over, lies there and is up again by himself, and nobody waits for him", () => {
    const { d, t0, lying } = stage();
    d.beat({ beat: "trips", who: "e1", lies: 300 }, t0, 0);
    expect(lying("e1", 0)).toBe(0);
    expect(lying("e1", 600)).toBe(1);
    expect(lying("e2", 600)).toBe(0);
    expect(lying("e1", 800 + GETS_UP_MS)).toBe(0);
    expect(d.rigs.get("e1")!.leaveAt).toBeNull();
    expect(d.moving(t0 + 5000)).toBe(false);
  });

  it("doesn't get up to go, where that is his end", () => {
    const { d, t0, lying } = stage();
    d.beat({ beat: "trips", who: "e1", lies: 2000 }, t0, 0);
    expect(lying("e1", 700)).toBe(1);
    d.beat({ beat: "defeat", who: "e1", how: "flee", weight: "medium" }, t0 + 700, 0);
    expect(lying("e1", 800)).toBe(1);
    d.prune(t0 + 3000);
    expect(d.rigs.has("e1")).toBe(false);
  });

  it("keeps his feet where he is only thrown back, with no light of a blow on him, and at reduced motion", () => {
    const { d, t0 } = stage(), one = d.rigs.get("e1")!;
    d.beat({ beat: "trips", who: "e1" }, t0, 0);
    expect(d.bentAt(one, t0 + 50).bend).toBeGreaterThan(0.5);
    expect(d.bentAt(one, t0 + 50).light).toBe(0);
    expect(d.liesOn(one, t0 + 400)).toBeNull();
    const still = stage("reduced");
    still.d.beat({ beat: "trips", who: "e1", lies: 300 }, still.t0, 0);
    expect(still.lying("e1", 200)).toBe(0);
  });
});

// Regression (filmed, 2026-12-24): she was struck as she rode back, and the number of it stood at her place, ahead of her.
describe("what lies on a body", () => {
  it("is as far from his place as he is, on his way to a blow and home from it, on a stage with a ground", () => {
    for (const ground of [null, { floor: 650, raised: [] }]) {
      const m = mount(CAST, { motion: "full", prune: false }), d = m.driver.director, home = d.rigs.get("hero")!.slot.final();
      d.ground = ground;
      m.play(act("hero", "e1", { amount: 4 }));
      m.settle();
      const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t, away = m.look("hero", hit)!.x - home;
      expect(away).toBeGreaterThan(40);
      expect(d.strays("hero", hit)).toBeCloseTo(ground === null ? 0 : away, -1);
      expect(d.strays("hero", hit + 3000)).toBe(0);
    }
  });
});

describe("a blow from afar", () => {
  it("sends something over that is with her on the frame of its number, and takes no longer for it", () => {
    const lands = [undefined, "stone"].map((sends) => {
      const m = mount(CAST, { motion: "full", prune: false }), d = m.driver.director, t0 = m.driver.time.now();
      d.beat({ beat: "attack", who: "e1", at: ["hero"], hits: 1, swing: "sweep", weight: "medium", ...(sends === undefined ? {} : { sends }) }, t0, 250);
      return d.fx.flatMap((f) => (f.kind === "sent" ? [{ to: f.to, what: f.what, lands: f.lands - t0, left: f.t0 - t0 }] : []));
    });
    expect(lands[0]).toEqual([]);
    expect(lands[1]).toHaveLength(1);
    expect(lands[1]![0]).toMatchObject({ to: "hero", what: "stone", lands: 250 });
    expect(lands[1]![0]!.left).toBeGreaterThanOrEqual(0);
    expect(250 - lands[1]![0]!.left).toBeGreaterThan(100);
  });
});

/** The last blow of a fight, struck at the last in the row, on a stage whose picture travels, down to `foot` of its height, or stands: read as it runs. */
function ends(travels: { readonly foot: number; readonly after: number } | null) {
  const m = mount([CAST[0]!, { ...CAST[1]!, x: 1330 }], { motion: "full", prune: false });
  const d = m.driver.director, { w: width, h: height } = sceneOf(CAST, view(CAST)).rect;
  d.travels = travels && { ...travels, foot: travels.foot * height };
  m.play([{ block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: ["e2"], hits: 1, swing: "blow", past: true }, { e: "fell", who: "e2", amount: 12, force: 1 }] }, { e: "count", ms: 2000 }]);
  const landed = () => m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"));
  while (landed() === undefined) m.run(16);
  const hit = landed()!.t;
  m.run(1500);
  /** Where one stands on the page's stage: in the picture as it has travelled and come nearer. */
  const shown = (who: string, t: number) => {
    const p = d.travelledAt(t) ?? { x: 0, nearer: 1 };
    return (m.look(who, t)!.x - p.x) * p.nearer;
  };
  return { d, hit, shown, width };
}

// Regression (2026-12-23): she and the last one she struck stood half out of the picture's edge as every fight ended.
describe("the picture that travels with whoever ends the fight", () => {
  it("holds the blow, then has her and the one she felled well inside its edge, and reaches down to the page's foot", () => {
    const { d, hit, shown, width } = ends({ foot: 1.25, after: 100 });
    expect(d.travelledAt(hit + 99)).toBeNull();
    const over = hit + 1400;
    expect(d.travelledAt(over)!.nearer).toBe(1.25);
    for (const who of ["hero", "e2"]) expect(shown(who, over), who).toBeLessThan(width * 0.95);
    expect(shown("hero", over)).toBeGreaterThan(width / 2);
  });

  it("stands where the game does not ask", () => {
    const { d, hit, shown, width } = ends(null);
    expect(shown("hero", hit + 1400)).toBeGreaterThan(width * 0.95);
    for (const t of [hit, hit + 300, hit + 1400]) expect(d.travelledAt(t)).toBeNull();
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
