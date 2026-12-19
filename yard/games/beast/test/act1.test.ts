// Act one (A4 r1, the act-one author, 2026-12-19): content/act1 holds every encounter of the Deep Cells, staged. This
// reads the act alone and joined into the pack in memory, as the stage's integrator joins it (content/index.ts): its
// cases deal only things the pack has, each room's words name what it deals and claim nothing a fight may not show
// (asks T7-room-lines, T7-close-true), Gus is met before any line names him (ask T5-gus-early), a Hard room's stop and
// its flag name the same thing (ask T5-walked-hard), every optional step pays and is not free (ask A1-optional-steps,
// LN325), and whole runs on the joined pack end.

import { describe, expect, it } from "vitest";
import type { EndingSays, Game, Line, MapRules } from "../../../packages/core/src/index.ts";
import { HERO, indexById } from "../../../packages/core/src/index.ts";
import { greedyPolicy, playRun, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import type { Foe, Piece } from "../content/act1/index.ts";
import { ACT_ONE, ACT_ONE_CAST, ACT_ONE_PIECES, foeId, foeName, pieceCaseId, sceneOf } from "../content/act1/index.ts";
import { ACT_ONE_STEPS } from "../content/act1/steps.ts";
import { ACT_ONE_THING_KEYS } from "../content/act1/things.ts";
import { game } from "../content/index.ts";
import { PLAN } from "../content/map.ts";
import { cageCheck } from "../mechanics/cage/data.ts";

/** The plan with Act 1's pools, rows, scenes and flags in place of the probe's. */
const plan = (p: MapRules): MapRules => {
  const pool = (kind: keyof typeof ACT_ONE.kinds) => {
    const k = p.kinds[kind]!;
    if (k.does.does !== "fight") throw new Error(`the plan's ${kind} is not a fight`);
    return { ...k, does: { ...k.does, cases: [...ACT_ONE.kinds[kind]] } };
  };
  return {
    ...p,
    kinds: { ...p.kinds, open: pool("open"), odd: pool("odd"), hard: pool("hard"), middle: pool("middle"), post: pool("post") },
    passed: ACT_ONE.passed,
    scenes: ACT_ONE.scenes,
    caseRows: ACT_ONE.caseRows,
    follows: ACT_ONE.follows,
  };
};

/** The pack with Act 1 joined in. */
const joined: Game = {
  ...game,
  content: {
    ...game.content,
    enemies: indexById([...Object.values(game.content.enemies), ...ACT_ONE.enemies]),
    cases: indexById(ACT_ONE.cases),
    people: indexById(ACT_ONE.people),
    leads: indexById(ACT_ONE.leads),
    flags: indexById(ACT_ONE.flags),
    acts: [ACT_ONE.act],
    map: plan(PLAN),
  },
};

const all = (p: Piece): readonly Foe[] => [...p.things, ...(p.then?.things ?? [])];
/** A picture's lines as a list: core's `EndingSays` is a list, one line, or null. */
const saysOf = (says: EndingSays): readonly Line[] => (says === null ? [] : Array.isArray(says) ? (says as readonly Line[]) : [says as Line]);

describe("act one's encounters", () => {
  it("deal only things the joined pack has, and the cage's data on them holds", () => {
    const missing = ACT_ONE.cases.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].filter((e) => joined.content.enemies[e.enemy] === undefined).map((e) => `${c.id}: ${e.enemy}`));
    expect(missing).toEqual([]);
    expect(cageCheck(joined)).toEqual([]);
  });

  it("hold ordinary rooms, Hard rooms and the boss, in more than one shape", () => {
    const tiers = new Set(ACT_ONE.cases.map((c) => c.tier));
    expect([...tiers].sort()).toEqual(["boss", "elite", "normal"]);
    // Together (every thing on the board from the first turn) and in order (a second wave by a named way).
    expect(ACT_ONE.cases.some((c) => c.waves.length === 0 && c.enemies.length > 1)).toBe(true);
    expect(ACT_ONE.cases.filter((c) => c.waves.length > 0).every((c) => c.waves.every((w) => w.turn === null && w.via !== undefined && c.place.ways.some((x) => x.id === w.via)))).toBe(true);
    expect(ACT_ONE.cases.some((c) => c.waves.length > 0)).toBe(true);
  });

  it("use each of the act's own kinds, and list every thing and person for the art plan", () => {
    const used = new Set(ACT_ONE_PIECES.flatMap(all));
    expect(ACT_ONE_THING_KEYS.filter((k) => !used.has(k))).toEqual([]);
    const listed = new Set(ACT_ONE_CAST.map((c) => c.id));
    expect([...used].map(foeId).filter((id) => !listed.has(id))).toEqual([]);
    expect(ACT_ONE.people.map((p) => p.id).filter((id) => !listed.has(id))).toEqual([]);
  });

  it("place nobody in a room the act does not name, and give every row scene's and the closing's speakers a name", () => {
    const people = new Set(ACT_ONE.people.map((p) => p.id as string));
    expect(ACT_ONE.cases.flatMap((c) => c.people.filter((p) => !people.has(p.who)).map((p) => `${c.id}: ${p.who}`))).toEqual([]);
    const lines = [...ACT_ONE.scenes.flatMap((s) => s.panels.flat().flatMap((p) => saysOf(p.says))), ...(ACT_ONE.act.closing ?? []).flat().flatMap((p) => saysOf(p.says))];
    const unnamed = lines.filter((l) => l.who !== HERO && !(l.who.by === "person" ? people.has(l.who.person) : l.who.by === "enemy" && joined.content.enemies[l.who.enemy] !== undefined));
    expect(unnamed.map((l) => l.says)).toEqual([]);
  });

  it("close the act on its own closing scene", () => {
    expect((ACT_ONE.act.closing ?? []).length).toBeGreaterThan(0);
  });
});

describe("a Hard room walked past", () => {
  // Ask T5-walked-hard: "The Hall Monitor, loose ahead" named a room the map called only "Hard fight".
  it("names on its stop the thing its flag later says is loose", () => {
    const hard = ACT_ONE.cases.filter((c) => c.tier === "elite");
    expect(hard.length).toBeGreaterThan(0);
    for (const c of hard) {
      const flag = ACT_ONE.flags.find((f) => f.id === ACT_ONE.passed[c.id])!;
      expect([c.id, (c.marks ?? []).some((m) => m.startsWith((flag.name ?? "").replace(/, loose ahead$/, "")))]).toEqual([c.id, true]);
    }
  });
});

// The rooms' words, each kind named by its own word and every close true however the fight is won, are
// test/story.test.ts's ("a room's lines", "a way out"), which read these pieces.
describe("act one's words", () => {
  // Regression (ask T5-gus-early; T5 r3, the first-timer): the Lockers' win line said "Gus is back in his locker" before
  // any screen had met Gus, for his lines were the room's after-fight lines, which no screen plays.
  it("meet Gus before any line of the act's names him", () => {
    const gus = story.cast.find((c) => c.id === "guard")!.name;
    const met = ACT_ONE.scenes.find((s) => s.panels.flat().some((p) => saysOf(p.says).some((l) => l.who !== HERO && l.who.by === "person" && l.who.person === "beast_guard")));
    expect(met?.id).toBe("a1-locker");
    const middle = Math.max(...ACT_ONE.scenes.filter((s) => s.id === "a1-mid").map((s) => s.row));
    expect(met!.row).toBeGreaterThan(middle);
    const early = [
      ...ACT_ONE.cases.flatMap((c) => [c.opening?.says ?? "", c.told ?? ""]),
      ...ACT_ONE.scenes.filter((s) => s.row < met!.row).flatMap((s) => s.panels.flat().flatMap((p) => saysOf(p.says).map((l) => l.says))),
    ].filter((t) => new RegExp(`\\b${gus}\\b`).test(t));
    expect(early).toEqual([]);
  });

  it("give every way out that is not his own line a scene of its own, so no room's close goes unsaid", () => {
    const unsaid = ACT_ONE_PIECES.map((p) => sceneOf(p.scene)).filter((s) => s.close !== undefined && s.close.by !== "player");
    expect(unsaid.map((s) => s.key)).toEqual([]);
  });
});

describe("act one's optional steps", () => {
  const bible = story.scenes.filter((s) => s.act === 1 && s.optional !== undefined);

  it("are one a room for every step the bible names, under its name, paying what it says", () => {
    for (const s of bible) {
      const piece = ACT_ONE_PIECES.find((p) => p.scene === s.key);
      const step = ACT_ONE_STEPS.find((x) => x.piece === piece?.key);
      expect([s.key, step?.name, s.optional!.pays.some((p) => p.kind === step?.pays.kind)]).toEqual([s.key, s.optional!.name, true]);
    }
    expect(ACT_ONE_STEPS.length).toBe(bible.length);
  });

  // LN325: a step that is mostly upside is not handed over as take-or-leave.
  it("each ask a harder fight or a choice of two, and can be met", () => {
    for (const step of ACT_ONE_STEPS) {
      const p = ACT_ONE_PIECES.find((x) => x.key === step.piece)!;
      const j = step.judge;
      if (j.judge === "first" || j.judge === "last") expect([step.piece, all(p).includes(j.thing) && all(p).length > 1]).toEqual([step.piece, true]);
      // Behind one door: the second wave comes in only once the first is shut in, so a room with one has two doors at least.
      if (j.judge === "one-cell") expect([step.piece, p.then === undefined && p.things.length > 1]).toEqual([step.piece, true]);
    }
  });
});

describe("whole runs on the pack with act one joined", () => {
  const SEEDS = seedsOf("dev", 6);
  for (const difficulty of ["regular", "hard"] as const)
    it(`end on ${difficulty}, the greedy player's, and reach past the first rows`, () => {
      const rows: number[] = [];
      for (const s of SEEDS) {
        const r = playRun(joined, s, difficulty, rand(s), { cap: 40_000, deep: false, policy: greedyPolicy });
        expect([s, r.result]).not.toEqual([s, "capped"]);
        rows.push(r.cases.length);
        for (const c of r.cases) expect(ACT_ONE.cases.some((x) => x.id === c)).toBe(true);
      }
      expect(Math.max(...rows)).toBeGreaterThan(2);
    }, 120_000);
});

// The names the art plan reads for the act's own kinds (ACT_ONE_CAST), one line each, for the report.
describe("the art plan's list", () => {
  it("names each of the act's own kinds by its own name", () => {
    expect(ACT_ONE_THING_KEYS.map((k) => foeName(k)).every((n) => n.length > 0)).toBe(true);
    expect(new Set(ACT_ONE_THING_KEYS.map((k) => foeName(k))).size).toBe(ACT_ONE_THING_KEYS.length);
    expect(ACT_ONE_PIECES.map(pieceCaseId)).toEqual(ACT_ONE.cases.map((c) => c.id));
  });
});
