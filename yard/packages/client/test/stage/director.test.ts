// The director's beats that the S1 fixture does not reach, fed directly: a
// killed figure turns ink and drains before the row closes up; a fled one
// walks off still facing the fight; Block that takes a whole hit rings, and cracks when emptied;
// a status lands as its stamp.

import { describe, expect, it } from "vitest";
import { Director, beat, walkMs } from "../../src/stage/director.ts";
import { SWAY, sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { DARK_EVERY } from "../../src/shared/timeline/durations.ts";

const env = { playPose: () => "book" as const, attackOf: () => ({ how: "fist" as const, hits: 1 }), playTarget: () => null, hasArt: () => false };

function scene(uids: readonly number[]): StageScene {
  const w = 800 / Math.max(1, uids.length);
  return {
    width: 1440,
    height: 424,
    act: 1,
    caseId: "c",
    plateKey: "bg/case/c",
    raining: false,
    picture: { x: 0, y: 0, w: 1440, h: 810 },
    unit: 810,
    bandTop: 654,
    mirror: false,
    floor: 344,
    augie: { feet: { x: 300, y: 344 }, height: 280, pose: "idle" },
    enemies: uids.map((uid, i) => ({ uid, id: "goon", role: "minion", feet: { x: 600 + w * (i + 0.5), y: 344 }, height: 190, slotWidth: w })),
    people: [],
    waiting: [],
    look: NO_LOOK,
    reducedMotion: false,
  };
}

const look = (d: Director, who: "augie" | number, t: number) => sample(d.rigs.get(who)!, t, { now: 0, reduced: false, drunk: 0 });

describe("the director", () => {
  it("brings Augie down on one knee to hit what is on the floor, and not to hit a man", () => {
    for (const [height, pose] of [[100, "low"], [280, "boot"]] as const) {
      const d = new Director({ ...env, playPose: () => "boot", playTarget: () => 1, painted: () => true });
      const at = scene([1]);
      d.place({ ...at, enemies: [{ ...at.enemies[0]!, height }] }, 0);
      d.blowAt = 700;
      d.playCard(3, 0);
      d.hit(1, 6, 0, "augie", 700, 200);
      expect(look(d, "augie", 701).pose).toBe(pose);
    }
  });

  // Regression (2026-12-24): how often an act strikes him was read after it had been put away, so one that ends without a blow
  // had the man step out to Augie and back all the same.
  it("steps out of the row only for an act that strikes him", () => {
    for (const hits of [0, 1]) {
      const d = new Director({ ...env, painted: () => true });
      d.place(scene([1, 2, 3]), 0);
      d.actHits = hits;
      d.actStart(3, 1000);
      expect(d.rigs.get(3)!.approach > 0).toBe(hits > 0);
    }
  });

  // Regression (2026-12-24): with motion off the row closed up at once, and Royce's patrolman stood half a second inside the
  // beaten captain.
  it("with motion off, nobody stands in one who lies beaten", () => {
    for (const x of [800, 1200]) {
      const d = new Director({ ...env, painted: () => true });
      d.reduced = true;
      const at = { ...scene([1, 2]), reducedMotion: true }, [boss, man] = at.enemies;
      d.place({ ...at, enemies: [{ ...boss!, role: "boss", feet: { x: 800, y: 344 } }, { ...man!, feet: { x: 1100, y: 344 } }] }, 0);
      d.defeat(1, "killed", 1000);
      d.place({ ...at, enemies: [{ ...man!, feet: { x, y: 344 } }] }, 1016);
      d.prune(1032);
      expect(look(d, 2, 1032).x).toBe(x);
      expect(d.rigs.has(1)).toBe(x !== 800);
    }
  });

  // Regression (2026-12-24): Throw the Book asks first which cards go, and he ran up to the man and back meanwhile.
  it("sends Augie to a man only for a play that strikes him", () => {
    for (const blow of [null, 700]) {
      const d = new Director({ ...env, playPose: () => "boot", playTarget: () => 1, painted: () => true });
      d.place(scene([1]), 0);
      const { x } = look(d, "augie", 0);
      d.blowAt = blow;
      d.playCard(3, 0);
      const far = Math.max(...Array.from({ length: 60 }, (_, i) => look(d, "augie", i * 10).x)) - x;
      expect(far > 100, String(far)).toBe(blow !== null);
    }
  });

  it("lets one with a seat reach for a card out of it, and shows nobody else's blow for that", () => {
    for (const sits of [true, false]) {
      const d = new Director({ ...env, painted: () => true });
      const at = scene([1]);
      d.place({ ...at, enemies: [{ ...at.enemies[0]!, ...(sits ? { sits } : {}) }] }, 0);
      const { x } = look(d, 1, 0);
      d.takesCard(1, 100, 200);
      expect(look(d, 1, 400).pose).toBe(sits ? "attack" : "idle");
      expect(look(d, 1, 400).x).toBeCloseTo(x, 0);
      expect(look(d, 1, 2000).pose).toBe("idle");
    }
  });

  it("turns a killed enemy to ink, drains it, and closes the row only after it is gone", () => {
    const d = new Director(env);
    d.place(scene([1, 2]), 0);
    d.defeat(1, "killed", 1000);
    // The fold removes it from the scene at once; it stays on the stage until its exit ends.
    d.place(scene([2]), 1000);
    expect(look(d, 1, 1050).pose).toBe("hit");
    expect(look(d, 1, 1050).ink).toBe(false);
    expect(look(d, 1, 1000 + beat.inkAt + 10).ink).toBe(true);
    const mid = look(d, 1, 1000 + (beat.drainAt + beat.gone) / 2).drain;
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    // The row holds until the fallen man has drained away, then walks the gap shut in strides: it never slides over his
    // ink (the join's look, defect 6: the cellar's rats slid 150 px in 400 ms across the dead man's figure).
    for (const t of [1050, 1000 + beat.gone - 100, 1000 + beat.gone - 1]) expect(look(d, 2, t).x, `${t}`).toBeCloseTo(600 + 600, 0);
    d.prune(1000 + beat.gone);
    expect(d.rigs.has(1)).toBe(false);
    const ms = walkMs(200, 1440);
    expect(look(d, 2, 1000 + beat.gone + ms).x).toBeCloseTo(1000, 0);
    // In strides: at each landing its feet are planted (it moves under 2 px in a frame either side of it, where an even
    // pace moves it about 9) and off the floor between them.
    const walk = d.rigs.get(2)!.walk!;
    expect(walk.t0).toBe(1000 + beat.gone);
    const steps = Math.round((walk.t1 - walk.t0) / walk.period);
    expect(steps).toBeGreaterThanOrEqual(2);
    for (let k = 1; k < steps; k++) {
      const land = walk.t0 + k * walk.period;
      expect(Math.abs(look(d, 2, land + 8).x - look(d, 2, land - 8).x), `landing ${k}`).toBeLessThan(2);
      expect(look(d, 2, land - walk.period / 2).y, `stride ${k}`).toBeLessThan(344 - 3);
    }
  });

  it("runs a fleeing enemy off the stage's right edge", () => {
    const d = new Director(env);
    d.place(scene([1]), 0);
    d.defeat(1, "fled", 1000);
    const mid = look(d, 1, 1200);
    expect(mid.x).toBeGreaterThan(1000);
    expect(look(d, 1, d.rigs.get(1)!.leaveAt!).x).toBeGreaterThan(1440);
  });

  // Regression (2026-12-25): when the step he guarded was done, a man who lay beaten slid out on his back, kicking his legs.
  it("leaves a man lying who is beaten already when everybody runs, and puts his light out", () => {
    const d = new Director(env);
    const at = scene([1, 2]);
    d.place({ ...at, enemies: at.enemies.map((e) => (e.uid === 1 ? { ...e, down: true } : e)) }, 0);
    const lay = look(d, 1, 900);
    for (const uid of [1, 2]) d.defeat(uid, "fled", 1000);
    for (let t = 1000; t < 2400; t += 50) expect([look(d, 1, t).x, look(d, 1, t).lie]).toEqual([lay.x, 1]);
    expect(look(d, 1, 2400).value).toBeLessThan(lay.value + 0.01);
    expect([1, 2].map((uid) => Number.isFinite(d.rigs.get(uid)!.leaveAt))).toEqual([false, true]);
  });

  it("leaves them all lying where they lie, one beaten after the other: nobody is pushed along the floor into the next one's place", () => {
    const d = new Director(env);
    const at = scene([1, 2]);
    const lying = at.enemies.map((e) => ({ ...e, down: true as const }));
    d.place({ ...at, enemies: lying }, 0);
    const lay = [1, 2].map((uid) => look(d, uid, 900).x);
    d.defeat(1, "fled", 1000);
    d.place({ ...at, enemies: [{ ...lying[1]!, feet: { x: 1000, y: 344 } }] }, 1016);
    d.defeat(2, "fled", 1090);
    d.place({ ...at, enemies: [] }, 1106);
    for (let t = 1100; t < 4000; t += 50) {
      d.prune(t);
      expect([1, 2].map((uid) => look(d, uid, t).x)).toEqual(lay);
    }
    expect([1, 2].map((uid) => look(d, uid, 4000).alpha)).toEqual([1, 1]);
  });

  // Regression (2026-12-25): the Pale Crawler slid in from the left behind Augie, stiff on his back and feet first.
  it("brings one who hauls himself out of the dark at the right, head first, pull by pull, wherever his wave comes in", () => {
    const d = new Director({ ...env, painted: () => true });
    const at = scene([1, 2]);
    const crawler = { ...at.enemies[1]!, id: "pale_crawler" };
    d.place({ ...at, enemies: [at.enemies[0]!] }, 0);
    d.arrive(2, { x: 0.05, lift: 0.3 }, 1000);
    d.place({ ...at, enemies: [at.enemies[0]!, crawler] }, 1000);
    const there = d.rigs.get(2)!.standsAt;
    const way = Array.from({ length: Math.ceil((there - 1000) / 10) }, (_, i) => look(d, 2, 1000 + 10 * i));
    expect(way[0]!.x).toBeGreaterThan(1440);
    expect(way[0]!.value).toBeLessThan(0.6);
    for (const [i, s] of way.entries()) if (i > 0) expect(s.x).toBeLessThanOrEqual(way[i - 1]!.x);
    // He lies still while his arm goes out, and comes after it: as often as he pulls.
    const reaches = way.filter((s, i) => s.pose === "attack" && way[i - 1]?.pose !== "attack").length;
    expect(reaches).toBeGreaterThanOrEqual(2);
    for (const [i, s] of way.entries()) if (i > 0 && s.pose === "attack" && way[i - 1]!.pose === "attack") expect(way[i - 1]!.x - s.x).toBeLessThan(1);
    expect(look(d, 2, there + 1).x).toBeCloseTo(crawler.feet.x, 0);
  });

  it("takes a hit Block stops whole with no hurt pose, and one that gets through with it", () => {
    const d = new Director(env);
    d.place(scene([1]), 0);
    d.hit("augie", 4, 4, 1, 1000, 300);
    d.block("augie", -4, 1000);
    expect(d.fx.some((f) => f.kind === "smear")).toBe(true);
    expect(look(d, "augie", 1000 + beat.strike + 10).pose).toBe("idle");
    d.hit("augie", 3, 2, 1, 2000, 300);
    expect(look(d, "augie", 2000 + beat.strike + 10).pose).toBe("hurt");
  });

  // Regression (2026-12-23): bent double at their blow, he stood with his hand on his chin a fifth of a second later; his
  // painting of coming out of it was never shown.
  it.each([[5, "hurt"], [20, "stagger"]] as const)("bends Augie under a blow of %i until the striker turns for home, and brings him up by way of his recover", (amount, bent) => {
    const d = new Director({ ...env, painted: (who, pose) => who === "augie" && ["recover", "stagger"].includes(pose) });
    d.place(scene([1]), 0);
    d.hit("augie", amount, 0, 1, 1000, 400);
    const shown: { readonly pose: string; readonly t: number }[] = [];
    for (let t = 1000; t < 3000; t += 10) if (look(d, "augie", t).pose !== shown.at(-1)?.pose) shown.push({ pose: look(d, "augie", t).pose, t });
    expect(shown.map((x) => x.pose)).toEqual([bent, "recover", "idle"]);
    expect(shown[1]!.t).toBe(1400);
  });

  // Regression (2026-12-25): on his way to a man a symbol came home in the step of a door; he put his shoulder to the air,
  // slid half the way back and stood before the man in the next picture, 380 px on.
  it("goes on to his man while a symbol comes home in a step, and does no work on it on the way", () => {
    const d = new Director({ ...env, painted: () => true });
    const at = scene([1]);
    d.place({ ...at, augie: { ...at.augie, pose: "force", to: { thing: { x: 60, y: 200 }, hand: true } } }, 0);
    d.placed([560]);
    const seen: { readonly x: number; readonly pose: string }[] = [];
    for (let t = 0; t < 700; t += 16) {
      d.ahead({ t: 700, on: 1, extra: true }, t);
      d.work(t);
      seen.push(look(d, "augie", t));
    }
    expect(seen.map((s) => s.pose)).not.toContain("force");
    // Forward all the way, but for what he leans back as he draws his fist.
    for (const [i, s] of seen.entries()) if (i > 0) expect(s.x - seen[i - 1]!.x).toBeGreaterThan(-12);
    expect(d.rigs.get(1)!.slot.at(0) - seen.at(-1)!.x).toBeLessThan(260);
  });

  // The game is about the symbols that go into the steps (221 a run), and nobody in the room took notice of them.
  it("has the men a step is done to give way at each symbol, more each time, and all of them under its stamp", () => {
    const d = new Director(env);
    const at = scene([1, 2]);
    d.place({ ...at, augie: { ...at.augie, to: { who: [1] } } }, 0);
    const [near, far] = [d.rigs.get(1)!, d.rigs.get(2)!];
    d.placed([1000, 1400], 2);
    d.work(940);
    expect(near.knock.at(1000 + 60)).toBeGreaterThan(3);
    const first = near.knock.at(1000 + 60);
    d.work(1340);
    expect(near.knock.at(1400 + 60)).toBeGreaterThan(first);
    expect(far.knock.at(1400 + 60)).toBe(0);
    d.stamped(1500);
    expect(near.knock.at(1560)).toBeGreaterThan(far.knock.at(1560));
    expect(far.knock.at(1560)).toBeGreaterThan(0);
    // They take their ground back, and nobody has lost his light.
    expect(near.knock.at(3000)).toBe(0);
    expect(near.value.final()).toBe(1);
  });

  // "Defeat Captain Royce" was struck in the air, four paces from him.
  it("goes to the man his step is done to and strikes him there, and strikes nobody where he cannot be there in time", () => {
    for (const [lands, strikes] of [[[600, 690, 780], true], [[200], false]] as const) {
      const d = new Director(env);
      const at = scene([1]);
      d.place({ ...at, augie: { ...at.augie, pose: "boot", to: { who: [1] } } }, 0);
      const stood = look(d, "augie", 0).x;
      d.placed(lands, lands.length);
      const seen = Array.from({ length: 300 }, (_, i) => {
        d.work(i * 10);
        return look(d, "augie", i * 10);
      });
      const blows = seen.filter((s, i) => s.pose === "boot" && seen[i - 1]?.pose !== "boot");
      expect(blows.length > 0).toBe(strikes);
      for (const b of blows) expect(d.rigs.get(1)!.slot.at(0) - b.x).toBeLessThan(260);
      expect(seen.at(-1)).toMatchObject({ pose: "look" });
      expect(seen.at(-1)!.x).toBeCloseTo(stood, 0);
    }
  });

  // Where a case closed on "Down the stairs" he beat the doorway with his fists and stood there under the folder.
  it("goes to the way out as its symbols come home, and through it as the stamp closes the case; back to his place if the turn goes on", () => {
    const sill = { x: 130, y: 330, scale: 1 };
    const walks = (): Director => {
      const d = new Director(env);
      const at = scene([1]);
      d.place({ ...at, augie: { ...at.augie, to: { out: sill, need: 2 } } }, 0);
      d.placed([500, 900], 2);
      for (let t = 0; t <= 960; t += 16) d.work(t);
      return d;
    };
    const d = walks();
    const stood = look(d, "augie", 0).x;
    expect(look(d, "augie", 450).stride).toBeTruthy();
    expect(new Set(Array.from({ length: 60 }, (_, i) => look(d, "augie", i * 16).pose))).toEqual(new Set(["idle"]));
    expect(look(d, "augie", 900)).toMatchObject({ mirrored: true, alpha: 1 });
    expect(look(d, "augie", 900).x).toBeCloseTo(sill.x, 0);
    expect(d.leaves(0).length).toBeGreaterThan(1);
    d.closes = { how: "won", goes: new Set() };
    d.stamped(1100);
    expect(look(d, "augie", 1200).alpha).toBe(1);
    expect(look(d, "augie", 1500).alpha).toBe(0);
    // He is heard on the other side of it, less and less.
    const heard = d.leaves(1100);
    expect(heard.at(-1)!.ms).toBeGreaterThan(400);
    expect(heard.map((s) => s.less)).toEqual([...heard.map((s) => s.less)].sort((x, y) => x - y));
    expect(d.leaves(1100)).toEqual([]);
    d.encounterEnded("victory", 1600);
    expect(look(d, "augie", 2500).alpha).toBe(0);

    const on = walks();
    on.stamped(1100);
    on.enemyTurn(1200);
    expect(look(on, "augie", 3000)).toMatchObject({ mirrored: false, alpha: 1, pose: "idle" });
    expect(look(on, "augie", 3000).x).toBeCloseTo(stood, 0);
  });

  // Regression (2026-12-23): where the last symbol closed the case, the men stood in full light with their clubs up for 0.7 s
  // after the stamp had fallen.
  // Regression (2026-12-25): the end of what was spent sent him home from a way out on his right, 1000 px in an eighth of a
  // second, though the stamp had just closed the case and he was going through it. From one on his left he went.
  it("goes through a way out on his right too when a turn's end spends the last symbols, and walks back from it if the turn goes on", () => {
    for (const closes of [true, false]) {
      const d = new Director(env);
      const at = scene([1]);
      d.place({ ...at, augie: { ...at.augie, to: { out: { x: 1300, y: 330, scale: 1 }, need: 2 } } }, 0);
      d.placed([500, 900], 2);
      for (let t = 0; t <= 960; t += 16) d.work(t);
      const stood = look(d, "augie", 0).x;
      if (closes) d.closes = { how: "won", goes: new Set() };
      d.stamped(1100);
      d.spendEnd(1200);
      if (closes) for (let t = 1200; t < 2000; t += 16) expect(look(d, "augie", t).x).toBeGreaterThanOrEqual(1299);
      else {
        d.enemyTurn(1250);
        let most = 0;
        for (let t = 1100; t < 4000; t += 16) most = Math.max(most, Math.abs(look(d, "augie", t + 16).x - look(d, "augie", t).x));
        expect(most).toBeLessThan(60);
        expect(look(d, "augie", 4000).x).toBeCloseTo(stood, 0);
      }
    }
  });

  it("puts out the lamps from the stamp that closes the case, one man after another, his arms down; not over one who leaves", () => {
    const d = new Director({ ...env, painted: (_, pose) => pose === "recover" });
    d.place(scene([1, 2, 3]), 0);
    d.closes = { how: "won", goes: new Set([2]) };
    d.stamped(1000);
    expect(d.rigs.get(1)!.value.at(1000 + 150)).toBeLessThan(1);
    expect(d.rigs.get(3)!.value.at(1000 + DARK_EVERY)).toBe(1);
    expect(d.rigs.get(3)!.value.at(1000 + DARK_EVERY + 150)).toBeLessThan(1);
    expect(d.rigs.get(2)!.value.final()).toBe(1);
    expect(look(d, 1, 1400).pose).toBe("recover");
    // The end itself lights nobody again.
    const dark = d.rigs.get(1)!.value.final();
    d.encounterEnded("victory", 1200);
    expect(d.rigs.get(1)!.value.final()).toBe(dark);
    expect(d.rigs.get(1)!.pool.at(1300)).toBe(0);
  });

  it("lands a status as its stamp, and only on a gain", () => {
    const d = new Director(env);
    d.place(scene([1]), 0);
    d.status(1, "shaken", -1, 1000);
    expect(d.fx).toEqual([]);
    d.status(1, "shaken", 2, 1000);
    expect(d.fx).toEqual([expect.objectContaining({ kind: "stamp", who: 1, glyph: "shaken" })]);
  });

  // Regression (a film of a whole run, 2026-12-24): the landlady slid sideways out of her own room and faded in the open.
  it("has a bystander leave on his own feet, turned the way he goes: off the nearer edge, or in at his door", () => {
    const door = { x: 0.1, lift: 0.06 };
    const by = (x: number, own: object): StageScene => ({ ...scene([1]), people: [{ key: "p:her", who: "her", drawn: "her", name: "Her", feet: { x, y: 340 }, height: 280, clip: null, face: null, ...own }] });
    for (const [x, own] of [[300, {}], [1100, {}], [300, { door }]] as const) {
      const d = new Director({ ...env, painted: () => true });
      d.place(by(x, own), 0);
      const r = d.rigs.get("p:her")!;
      d.place(scene([1]), 1000);
      const end = r.leaveAt!;
      const at = (t: number) => sample(r, t, { now: 0, reduced: false, drunk: 0 });
      expect(at((1000 + end) / 2).stride).toBeTruthy();
      expect(at((1000 + end) / 2).alpha).toBe(1);
      if ("door" in own) {
        expect(at(end).x).toBeCloseTo(144);
        expect(at(end).sy).toBeLessThan(at(1000).sy);
      } else expect(at(end - 1).x < 0 || at(end - 1).x > 1440).toBe(true);
    }
  });

  // The 4d look, finding 1: live, Dot walked to Augie's back still in her vault bars (or her pigeon loft) once the gate
  // step filled; a fresh load drew her free, so only a beat played live shows it.
  it("draws a person a beat repaints in the new painting, the old one fading where it stood", () => {
    const dot = (drawn: string, x: number): StageScene => ({ ...scene([1]), people: [{ key: "p:dot", who: "dot", drawn, name: "Dot", feet: { x, y: 300 }, height: 150, clip: null, face: null }] });
    const d = new Director(env);
    d.place(dot("dot_vault", 120), 0);
    expect(d.rigs.get("p:dot")!.id).toBe("dot_vault");
    d.place(dot("dot", 60), 1000);
    expect(d.rigs.get("p:dot")!.id).toBe("dot");
    const drawn = (t: number) => [...d.rigs.values()].filter((r) => r.kind === "person").map((r) => ({ id: r.id, alpha: sample(r, t, { now: 0, reduced: false, drunk: 0 }).alpha }));
    // She comes on in the new painting where the old stood and walks on; the bars fade where they stood.
    expect(sample(d.rigs.get("p:dot")!, 1000, { now: 0, reduced: false, drunk: 0 }).x).toBeCloseTo(120, 0);
    const mid = drawn(1000 + beat.enter);
    expect(mid.find((f) => f.id === "dot")!.alpha).toBeCloseTo(1, 3);
    expect(mid.find((f) => f.id === "dot_vault")!.alpha).toBeLessThan(1);
    d.prune(1000 + beat.exit);
    expect(drawn(1000 + beat.exit).map((f) => f.id)).toEqual(["dot"]);
    // Placed again in the same painting, nothing changes.
    d.place(dot("dot", 60), 3000);
    expect([...d.rigs.values()].filter((r) => r.kind === "person").map((r) => r.id)).toEqual(["dot"]);
    // With reduced motion the new painting is simply there.
    const calm = new Director(env);
    calm.reduced = true;
    calm.place(dot("dot_loft", 700), 0);
    calm.place(dot("dot", 60), 1000);
    expect([...calm.rigs.values()].filter((r) => r.kind === "person").map((r) => r.id)).toEqual(["dot"]);
  });

  it("sways Augie's idle at Drunk 3 or more (SPEC §8.2), and never under reduced motion", () => {
    const d = new Director(env);
    d.place(scene([]), 0);
    const r = d.rigs.get("augie")!;
    const quarter = SWAY.period / 4;
    expect(sample(r, 0, { now: quarter, reduced: false, drunk: 2 }).rotation).toBe(0);
    expect(sample(r, 0, { now: quarter, reduced: false, drunk: 3 }).rotation).toBeCloseTo(SWAY.radians, 6);
    expect(sample(r, 0, { now: quarter, reduced: true, drunk: 3 }).rotation).toBe(0);
  });
});
