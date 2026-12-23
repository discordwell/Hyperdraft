// Act one as A4 writes it (content/act1/; the act-one author, 2026-12-18): its fights, foes, people, words and map rows,
// read on the act alone and on a pack with the act in Act 1's place (the shared files' join is the integrator's; the
// join here is the one the act's exports are written for).

import { describe, expect, it } from "vitest";
import type { CaseId, EnemyDef, EnemySlot, Game, MapRules } from "../../../packages/core/src/index.ts";
import { indexById, newRun, seed } from "../../../packages/core/src/index.ts";
import { makeBot, newStats, playMeasuredRun } from "../../../packages/sim/src/index.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { story } from "../bible/story.ts";
import { ACT_ONE, IDS, SCENE_OF } from "../content/act1/index.ts";
import { ACT_ONE_ENEMIES } from "../content/act1/foes.ts";
import { ENEMIES, foeId } from "../content/foes.ts";
import { game as base } from "../content/index.ts";

/** The pack with act one in Act 1's place: its cases, leads, act, people and new foes, and its map's rows. */
function joined(follows: boolean): Game {
  const c = base.content;
  const notOne = <T extends { readonly act: number }>(t: Readonly<Record<string, T>>) => Object.fromEntries(Object.entries(t).filter(([, v]) => v.act !== 1));
  const map = c.map!;
  const others = (ids: readonly CaseId[] = []) => ids.filter((id) => c.cases[id]?.act !== 1);
  const kinds = { ...map.kinds } as Record<string, MapRules["kinds"][string]>;
  const fight = (k: string, cases: readonly CaseId[]) => {
    const d = kinds[k]!;
    if (d.does.does !== "fight") throw new Error(k);
    kinds[k] = { ...d, does: { ...d.does, cases } };
  };
  fight("open", [...ACT_ONE.coldOpens, ...others(map.kinds["open"]!.does.does === "fight" ? map.kinds["open"]!.does.cases : [])]);
  fight("middle", [...ACT_ONE.middles, ...others(map.kinds["middle"]!.does.does === "fight" ? map.kinds["middle"]!.does.cases : [])]);
  if (follows) kinds["hollow"] = { ...kinds["hollow"]!, dealt: "entered" };
  return {
    ...base,
    content: {
      ...c,
      enemies: { ...c.enemies, ...indexById(ACT_ONE.enemies) },
      cases: { ...(notOne(c.cases) as typeof c.cases), ...indexById(ACT_ONE.cases) },
      leads: { ...(notOne(c.leads) as typeof c.leads), ...indexById(ACT_ONE.leads) },
      people: { ...c.people, ...indexById(ACT_ONE.people) },
      acts: [ACT_ONE.act, c.acts[1]!, c.acts[2]!],
      map: { ...map, kinds, caseRows: { ...map.caseRows, ...ACT_ONE.caseRows }, ...(follows ? { follows: { ...map.follows, ...ACT_ONE.follows } } : {}) },
    },
  };
}

const FOES: ReadonlyMap<string, EnemyDef> = new Map([...ENEMIES, ...ACT_ONE_ENEMIES].map((e) => [e.id, e]));
const scene = (id: CaseId) => story.scenes.find((s) => s.key === SCENE_OF[id])!;
const words = (s: string) => s.trim().split(/\s+/).length;

describe("act one's fights", () => {
  it("holds three cold opens, three middles, its boss, two harder fights and a plain pool of at least ten, each case once", () => {
    expect(ACT_ONE.coldOpens).toHaveLength(3);
    expect(ACT_ONE.middles).toHaveLength(3);
    expect(ACT_ONE.elites).toHaveLength(2);
    expect(ACT_ONE.pool.length).toBeGreaterThanOrEqual(10);
    const ids = ACT_ONE.cases.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ACT_ONE.cases.every((c) => c.act === 1)).toBe(true);
    expect([...ACT_ONE.coldOpens, ...ACT_ONE.middles, ACT_ONE.boss, ...ACT_ONE.elites, ...ACT_ONE.pool].sort()).toEqual([...ids].sort());
  });

  it("names a foe that exists in every slot and wave, kept or new", () => {
    for (const c of ACT_ONE.cases) for (const s of [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]) expect(FOES.has(s.enemy), `${c.id} ${s.enemy}`).toBe(true);
  });

  it("keeps the probe pack's seven fights on their ids and their foes, so every frame and measure that plays one still does", () => {
    const kept = (id: CaseId) => ACT_ONE.cases.find((c) => c.id === id)!.enemies.map((s) => s.enemy);
    expect(kept(IDS.wolves)).toEqual([foeId("wolf"), foeId("wolf")]);
    expect(kept(IDS.tunnel)).toEqual([foeId("stone")]);
    expect(kept(IDS.burrow)).toEqual([foeId("noonman"), foeId("noonman")]);
    expect(kept(IDS.bear)).toEqual([foeId("bear")]);
    expect(kept(IDS.flock)).toEqual([foeId("wolf"), foeId("wolf"), foeId("wolf")]);
    expect(kept(IDS.ice)).toEqual([foeId("thaw")]);
    expect(kept(IDS.tor)).toEqual([foeId("tor")]);
  });

  // Regression (A4 r1, the act-one author): Under the Floor as a cold open with its two Diggers at once struck 20 on the
  // first turn, past the other two cold opens; its second comes in on turn 2 or when the first falls.
  it("strikes no harder together on a cold open's first turn than two of the first night's wolves can", () => {
    const most = (s: EnemySlot) => {
      const e = FOES.get(s.enemy)!;
      const first = s.opensOn ?? e.pattern.opener[0] ?? (e.pattern.then.kind === "cycle" ? e.pattern.then.order[0] : undefined);
      const ids = first === undefined && e.pattern.then.kind === "pick" ? e.pattern.then.options.map((o) => o.action) : [first!];
      return Math.max(...ids.map((id) => e.pattern.actions.find((a) => a.id === id)!.effect.reduce((n, op) => n + (op.op === "attack" && typeof op.amount === "number" && typeof op.times === "number" ? op.amount * op.times : 0), 0)));
    };
    const wolves = 2 * most({ enemy: foeId("wolf"), cast: null, ownStep: null });
    for (const id of ACT_ONE.coldOpens) {
      const c = ACT_ONE.cases.find((x) => x.id === id)!;
      expect(c.enemies.reduce((n, s) => n + most(s), 0), c.name).toBeLessThanOrEqual(wolves);
    }
  });
});

describe("act one's new foes", () => {
  it("each makes its moves in a fixed order but the Risen Stone and the Thaw, which pick as they always have, every move it names is its own, and each hit says how it is done", () => {
    for (const e of ACT_ONE_ENEMIES) {
      expect(e.pattern.then.kind, e.name).toBe([foeId("stone"), foeId("thaw")].includes(e.id) ? "pick" : "cycle");
      const ids = new Set(e.pattern.actions.map((a) => a.id));
      for (const id of [...e.pattern.opener, ...(e.pattern.then.kind === "cycle" ? e.pattern.then.order : [])]) expect(ids.has(id), `${e.name} ${id}`).toBe(true);
      for (const a of e.pattern.actions) expect(a.effect.some((op) => op.op === "attack"), `${e.name} ${a.name}`).toBe(a.how !== undefined);
    }
  });

  it("the Stone Ring's set-up lands within the turns a set-up may wait (boss.due-within), and it holds no wall for good", () => {
    const ring = ACT_ONE_ENEMIES.find((e) => e.name === "Standing Stone")!;
    const cycle = ring.pattern.then.kind === "cycle" ? ring.pattern.then.order : [];
    // Its turns in order, the cycle three times round, so a set-up at the cycle's end is read with the turns after it.
    const order = [...ring.pattern.opener, ...cycle, ...cycle, ...cycle];
    const hits = order.map((id) => ring.pattern.actions.find((a) => a.id === id)!.effect.some((op) => op.op === "attack"));
    const within = LIMITS["boss.due-within"].value;
    hits.slice(0, ring.pattern.opener.length + cycle.length).forEach((h, i) => {
      if (!h) expect(hits.slice(i + 1, i + 1 + within).some(Boolean), `turn ${i + 1}`).toBe(true);
    });
    expect(ring.pattern.actions.some((a) => a.effect.some((op) => op.op === "attack" && (op.flags ?? []).includes("batter")))).toBe(true);
  });
});

describe("act one's words", () => {
  it("opens every fight on its story piece's opening, narrated, in 12 words or fewer; the boss on Wren's own line", () => {
    for (const c of ACT_ONE.cases) {
      expect(c.opening, c.name).not.toBeNull();
      expect(words(c.opening!.says), c.name).toBeLessThanOrEqual(12);
      expect(c.name).toBe(scene(c.id).title);
      if (c.id === ACT_ONE.boss) expect(c.opening!.narrated).toBeUndefined();
      else expect([c.opening!.says, c.opening!.narrated]).toEqual([scene(c.id).opening!.text, true]);
    }
  });

  it("stages a piece that names Marl below the middle, where he is met", () => {
    const names = (id: CaseId) => (scene(id).names?.people ?? []).includes("surveyor") || /\bMarl\b/.test(scene(id).opening?.text ?? "");
    for (const c of ACT_ONE.cases.filter((x) => !ACT_ONE.middles.includes(x.id) && names(x.id))) expect(ACT_ONE.caseRows[c.id], c.name).toBeGreaterThan(3);
  });

  it("stages each bystander as a person of the act, on the picture", () => {
    const people = new Set(ACT_ONE.people.map((p) => p.id));
    for (const c of ACT_ONE.cases)
      for (const p of c.people) {
        expect(people.has(p.who), `${c.name} ${p.who}`).toBe(true);
        const x = typeof p.at === "number" ? p.at : p.at.x;
        expect(x >= 0 && x <= 1, `${c.name} ${p.who}`).toBe(true);
      }
  });

  it("deals a follow-up no higher on the map than the piece it follows", () => {
    for (const [after, first] of Object.entries(ACT_ONE.follows)) expect(ACT_ONE.caseRows[after as CaseId] ?? 0).toBeGreaterThanOrEqual(ACT_ONE.caseRows[first] ?? 0);
  });
});

describe("act one on the run's map", () => {
  for (const follows of [false, true]) {
    it(`makes a map of act one on many seeds with no fault, its first row one of its cold opens${follows ? ", its follow-ups dealt as entered" : ""}`, async () => {
      const { makeMap, mapFaults } = await import("../../../packages/core/src/run/map.ts");
      const g = joined(follows);
      for (let s = 0; s < 60; s++) {
        const run = newRun(g, { seed: seed(1 + s), difficulty: s % 2 === 0 ? "regular" : "hard" });
        const m = makeMap(g, run.run, 1);
        expect(mapFaults(g, m), `seed ${1 + s}`).toEqual([]);
        expect(ACT_ONE.coldOpens).toContain(m.stops.find((x) => x.row === 0)!.case);
      }
    });
  }

  it("ends every whole run for random and greedy play on both difficulties", () => {
    const g = joined(true);
    for (const bot of ["random", "greedy"] as const)
      for (const difficulty of ["regular", "hard"] as const)
        for (let i = 0; i < 4; i++) {
          const row = playMeasuredRun(g, 1_000_000 + i, makeBot(g, { bot }), newStats(), { difficulty, cap: 20_000, tier0: "off" });
          expect(["won", "lost"], `${bot} ${difficulty} seed ${1_000_000 + i}`).toContain(row.result);
        }
  }, 240_000);
});
