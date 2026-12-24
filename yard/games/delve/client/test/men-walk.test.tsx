// Men come in on their legs (2026-12-24, as asked: "The wolves' walk for two legs, boots for the sound, one heavy and one
// light"): they slid in on still ones, all with one sound.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Beat, Log, MotionLevel, Settings } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { moments, type Session } from "../../../../tools/audio/session.ts";
import { BEDS } from "../../audio/beds.ts";
import { FIGHTS_TWO } from "../../content/act2/fights.ts";
import { ACT3_FIGHTS } from "../../content/act3/fights.ts";
import { game } from "../../content/index.ts";
import { audioOf } from "../audio.ts";
import { cues } from "../beats.tsx";
import { haulsHome, heard, type Heard } from "../blow-sounds.ts";
import { GAITS, HAULS, goesOf, landings, stepsAt, walksAs, type Goes } from "../gaits.ts";
import type { DelveEvent, DelveObs, DelveView, Shape } from "../shape.tsx";
import { foeFigure } from "../shape.tsx";
import { modelOf, onTwo } from "../skin/cast.ts";
import { STILL } from "../skin/foes.ts";
import { Walks, onItsWay } from "../skin/walks.ts";

const PLAYED = JSON.parse(readFileSync(join(import.meta.dirname, "../../audio/session.json"), "utf8")) as Session & { readonly settings: Settings };
const VIEW = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [] } }, row: [], fired: 0 } as unknown as DelveView;
const BOSSES = new Set(Object.entries(game.content.enemies).filter(([, e]) => e.role === "boss").map(([id]) => id));
/** The men of the game who are no boss. */
const MEN = Object.keys(game.content.enemies).filter((id) => onTwo(id) && !BOSSES.has(id));

/** The beats of a fight's start with these in it, in their order, one list for each as he comes; `was`: who stood there before it. */
function comes(defs: readonly string[], level: MotionLevel = "light", was: readonly string[] = []) {
  const events = defs.map((def, i) => ({ e: "arrived", enemy: was.length + i + 1, def, name: "", hp: 100, cast: null, from: null }) as unknown as DelveEvent);
  const seen = (ids: readonly string[], from: number) => ({ inner: { screen: { view: "encounter", enemies: ids.map((enemy, i) => ({ uid: from + i, enemy })) } } });
  const obs = seen(defs, was.length + 1) as unknown as DelveObs, before = seen(was, 1) as unknown as DelveObs;
  const shown: Log<DelveEvent> = [{ block: "encounterStart", label: "", children: events }];
  const laid = layoutReplay<Shape>(VIEW, { shown, panels: [] }, { engine: { fold: (v) => v }, cues, obs, before, timing: { level, reach: () => 0 } }, "normal").cues;
  return events.map((e) => laid.find((c) => c.cue.t === "event" && c.cue.event === e)!);
}
const goes = (beats: readonly Beat[]): Goes | "hauls" | null => goesOf(beats.flatMap((b) => (b.beat === "arrive" ? [b.by?.pose] : []))[0]);

describe("a man on his way in", () => {
  it("comes on his legs, whoever he is, and the replay goes on as soon as it did", () => {
    for (const id of MEN.filter((x) => x !== "delve_foreman")) {
      const [man, next] = comes([id, "delve_crawler"]);
      expect(goes(man!.beats), id).toBe("tramps");
      expect(next!.at - man!.at, id).toBeLessThanOrEqual(350);
      expect(goes(comes([id], "off")[0]!.beats), id).toBeNull();
    }
  });

  it("is one heavy and one light wherever two of them are in one fight, also where one follows a fallen one", () => {
    const fights = [...FIGHTS_TWO, ...ACT3_FIGHTS].map((f) => f.foes.map((k) => `delve_${k}`)).filter((ids) => !ids.some((id) => BOSSES.has(id)) && ids.filter((id) => onTwo(id) && id !== "delve_foreman").length > 1);
    expect(fights.length).toBeGreaterThan(3);
    for (const ids of fights) expect(comes(ids).map((c) => goes(c.beats)).filter((g) => g === "tramps"), ids.join(" ")).toHaveLength(1);
    expect(comes(["delve_watch", "delve_hod"]).map((c) => goes(c.beats))).toEqual(["trips", "tramps"]);
    expect(goes(comes(["delve_watch"], "light", ["delve_watch"])[0]!.beats)).toBe("trips");
  });

  it("is heard on his boots as each comes down, the light one higher and oftener, and by no sound that everybody has", () => {
    const at: Heard = { event: null, foe: () => "delve_watch", lands: "edge", after: 0, run: null, walled: false, off: false };
    const steps = (g: "tramps" | "trips") => heard([{ beat: "arrive", who: foeFigure(1), from: "right", by: { pose: walksAs(g), ms: GAITS[g].ms, waits: 350, behind: true } }], at);
    for (const g of ["tramps", "trips"] as const) {
      expect(steps(g).map((s) => s.sound)).toEqual(landings(GAITS[g]).map(() => "foe.boot"));
      expect(steps(g).map((s) => s.after)).toEqual(landings(GAITS[g]).map((l) => l.ms));
    }
    expect(steps("trips").length).toBeGreaterThan(steps("tramps").length);
    expect(steps("trips")[0]!.rate!).toBeGreaterThan(steps("tramps")[0]!.rate! * 1.3);
  });

  it("has one foot on the ground at every moment, and it goes back under him as he goes on over it", () => {
    for (const g of [GAITS.tramps, GAITS.trips, GAITS.steals]) for (let at = 0; at < 2; at += 0.01) {
      const [near, far] = [stepsAt(g, at).near!, stepsAt(g, at).far!];
      expect(Math.min(near.up, far.up), `${at}`).toBe(0);
      const later = stepsAt(g, at + 0.005);
      for (const leg of ["near", "far"] as const) if (stepsAt(g, at)[leg]!.up === 0 && later[leg]!.up === 0) expect(later[leg]!.turn, `${leg} ${at}`).toBeLessThan(stepsAt(g, at)[leg]!.turn);
    }
  });

  it("stands in his place at the end, on both feet, and goes there one way", () => {
    for (const g of ["tramps", "trips", "steals"] as const) {
      const w = new Walks();
      w.comes("a", g, 0, GAITS[g].ms);
      let last = Infinity;
      for (let t = 0; t < GAITS[g].ms; t += 10) {
        const now = w.at("a", t, 1000, 1700, 1)!;
        expect(now.x).toBeLessThanOrEqual(last);
        last = now.x;
      }
      const end = w.at("a", GAITS[g].ms - 0.01, 1000, 1700, 1)!;
      expect(end.x).toBeCloseTo(0, 0);
      for (const [k, v] of Object.entries(end.body)) if (typeof v === "number") expect(v, k).toBeCloseTo(STILL[k as keyof typeof STILL], 0);
      expect(w.at("a", GAITS[g].ms, 1000, 1700, 1)).toBeNull();
    }
  });

  // What draws a man reads his legs one by one: a body that knows nothing of them would slide again.
  it("is drawn with his feet apart on his way, whoever he is, and to another place as well", () => {
    for (const id of MEN) {
      const drawn = (body: Parameters<typeof modelOf>[2]) => modelOf(`enemy/${id}`, "idle", body).stand(false, 1).raster.pixels.join();
      const step = onItsWay(60, 300, "tramps"), feet = { ...STILL, legs: step.legs! };
      expect(drawn(feet), id).not.toBe(drawn(STILL));
    }
  });
});

// 2026-12-24, as asked: "He should set the block down before him and step up on his stones, once, heavily", and home "the same way after his blows".
describe("the Foreman on his way", () => {
  const ART = "enemy/delve_foreman+calls-3";
  const ways = {
    in: (t: number) => { const w = new Walks(); w.comes("a", "hauls", 0, HAULS.in.ms); return w.at("a", t, 1000, 1700, 1); },
    home: (t: number) => { const w = new Walks(); w.goesHome("a", 0, -120); return w.homeward("a", t, 1, STILL); },
  };

  it("comes in by it at every start, and the replay goes on as soon as it did", () => {
    const [he, next] = comes(["delve_foreman", "delve_crawler"]);
    expect(goes(he!.beats)).toBe("hauls");
    expect(next!.at - he!.at).toBeLessThanOrEqual(350);
    expect(goes(comes(["delve_foreman"], "off")[0]!.beats)).toBeNull();
  });

  it("has his block on the ground before he leaves it, where it then stays, and comes up to it with both stones at once, one time", () => {
    for (const k of ["in", "home"] as const) {
      const h = HAULS[k], way = ways[k], off = k === "in" ? 700 : -120;
      expect(way(0)!.x).toBeCloseTo(off, 0);
      expect(way(h.ms)).toBeNull();
      let hops = 0, was = false, last = Infinity;
      for (let t = 0; t < h.ms; t += 5) {
        const { x, body } = way(t)!, { near, far } = body.legs!, both = near!.up > 0 && far!.up > 0;
        expect(Math.abs(x), `${k} ${t}`).toBeLessThanOrEqual(last + 1e-9);
        last = Math.abs(x);
        if (t >= h.down) {
          expect(body.sets!.up, `${k} ${t}`).toBe(0);
          expect(x - body.sets!.ahead, `${k} ${t}`).toBeCloseTo(0, 6);
        } else expect(both, `${k} ${t}`).toBe(false);
        if (both && !was) hops++;
        was = both;
      }
      expect(hops, k).toBe(1);
      expect(way(h.lands)!.x).toBeCloseTo(0, 6);
      for (const [f, v] of Object.entries(way(h.ms - 0.01)!.body)) if (typeof v === "number") expect(v, `${k} ${f}`).toBeCloseTo(STILL[f as keyof typeof STILL], 0);
    }
  });

  it("holds his hammer as ever once he stands by it", () => {
    const drawn = (body: Parameters<typeof modelOf>[2]) => modelOf(ART, "idle", body).stand(false, 1).raster;
    const rests = drawn(STILL), sets = drawn({ ...STILL, sets: { ahead: 0, up: 0, much: 1 } });
    expect([sets.w, sets.h]).toEqual([rests.w, rests.h]);
    expect(sets.pixels.filter((c, i) => c !== rests.pixels[i]).length).toBeLessThan(rests.pixels.filter(Boolean).length * 0.06);
  });

  it("is heard as the block is down, and then as he is, the loudest last", () => {
    for (const [k, asks] of [["in", hauled], ["home", haulsHome()]] as const) {
      const after = (sound: string) => asks.filter((a) => a.sound === sound).map((a) => a.after);
      expect(after("course.stood"), k).toEqual([HAULS[k].down]);
      expect(after("foe.lands"), k).toEqual([HAULS[k].lands]);
      expect(after("foe.boot").every((t) => t! < HAULS[k].stops), k).toBe(true);
    }
  });
});
const hauled = heard([{ beat: "arrive", who: foeFigure(1), from: "right", by: { pose: walksAs("hauls"), ms: HAULS.in.ms, waits: HAULS.in.waits, behind: true } }], { event: null, foe: () => "delve_foreman", lands: "edge", after: 0, run: null, walled: false, off: false });

it("hears no man's boots over a plain blow, nor over -12", async () => {
  const at: Heard = { event: null, foe: () => "delve_watch", lands: "edge", after: 0, run: null, walled: false, off: false };
  const steps = (g: "tramps" | "trips") => heard([{ beat: "arrive", who: foeFigure(1), from: "right", by: { pose: walksAs(g), ms: GAITS[g].ms, waits: 350, behind: true } }], at);
  const both = [...steps("trips"), ...steps("tramps").map((s) => ({ ...s, after: (s.after ?? 0) + 350 }))];
  const loud = await moments(audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }]))), { heavy: steps("tramps"), light: steps("trips"), both, foreman: hauled, home: haulsHome(), chalk: [{ sound: "foe.chalk" }], blow: heard([{ beat: "hit", who: "hero", amount: 9, blocked: false, by: "medium" }], at) }, PLAYED.settings);
  for (const k of ["heavy", "light", "both", "foreman", "home", "chalk"] as const) {
    expect(loud[k], k).toBeLessThan(-12);
    expect(loud.blow - loud[k], k).toBeGreaterThan(0);
  }
  expect(loud.heavy).toBeGreaterThan(loud.light);
  expect(loud.foreman).toBeGreaterThan(loud.home);
});
