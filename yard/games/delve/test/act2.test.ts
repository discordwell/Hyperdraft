// Act two, the King's Stair (content/act2/): the act's own rules, as the stage's rows ask them of its foes and fights
// (A4, the act-two author, 2026-12-18). Each fight is also played to its end on the pack with act two in place of the
// probe pack's caves, so the test holds the act whether or not the pack has joined it yet. The King's people who come
// up the stair are the Old Country's kinds, which act three states (content/act3/foes.ts): until the pack holds them,
// they are taken from there.

import { describe, expect, it } from "vitest";
import type { CaseDef, Content, EnemyDef, Game, Op } from "../../../packages/core/src/index.ts";
import { indexById } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, playFight } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { RESIZE } from "../content/foes.ts";
import { KIT } from "../content/kit.ts";
import { ACT_TWO, ACT_TWO_SCENES } from "../content/act2/index.ts";
import { story } from "../bible/story.ts";
import { ACT3_ENEMIES } from "../content/act3/foes.ts";
import { FIGHTS_TWO } from "../content/act2/fights.ts";
import type { KingsFolk } from "../content/act2/foes.ts";
import { FOES_TWO, FOLK_NAMES, NEW_IN_ACT_TWO, SIZE_TWO, foeIdTwo } from "../content/act2/foes.ts";
import { MOST_BLOWS } from "../mechanics/course/foes/foreman.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

/** The pack with act two in place of the caves: what the integrator's join makes, and the same again once it has. */
function withActTwo(g: Game): Game {
  const c = g.content;
  const own = new Set<string>(ACT_TWO.enemies.map((e) => e.id));
  const folk = new Set<string>((Object.keys(FOLK_NAMES) as KingsFolk[]).map(foeIdTwo));
  const lacking = ACT3_ENEMIES.filter((e) => folk.has(e.id) && c.enemies[e.id] === undefined);
  const enemies = [...Object.values(c.enemies).filter((e) => !own.has(e.id) && !(e.acts.length === 1 && e.acts[0] === 2)), ...ACT_TWO.enemies, ...lacking];
  const cases = [...Object.values(c.cases).filter((k) => k.act !== 2), ...ACT_TWO.cases];
  const leads = [...Object.values(c.leads).filter((l) => l.act !== 2), ...ACT_TWO.leads];
  const acts = c.acts.map((a) => (a.act === 2 ? ACT_TWO.act : a)) as unknown as Content["acts"];
  return { ...g, content: { ...c, enemies: indexById(enemies), cases: indexById(cases), leads: indexById(leads), acts } };
}

const game = withActTwo(pack);
const enemy = (id: string): EnemyDef => game.content.enemies[id as keyof typeof game.content.enemies]!;
const hits = (ops: readonly Op[]): boolean => ops.some((o) => o.op === "attack");
const words = (s: string): number => s.trim().split(/\s+/).length;

/** A foe's moves on Hard in the order it makes them from its first turn: its opener, then its cycle (a picker's are unordered). */
function firstMoves(e: EnemyDef): readonly Op[][] {
  const byId = new Map(e.pattern.actions.map((a) => [a.id, (a.hardEffect ?? a.effect) as Op[]]));
  const then = e.pattern.then.kind === "cycle" ? e.pattern.then.order : [];
  return [...e.pattern.opener, ...then, ...then].map((id) => byId.get(id)!);
}

describe("act two's foes", () => {
  it("sit on the caves' scale, and name the King's people as the Old Country states them", () => {
    expect(SIZE_TWO).toEqual(RESIZE.salt);
    for (const k of Object.keys(FOLK_NAMES) as KingsFolk[]) expect([k, enemy(foeIdTwo(k)).name]).toEqual([k, FOLK_NAMES[k]]);
  });

  it("are each their own kind, by name, the four new ones among them", () => {
    const names = ACT_TWO.enemies.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    for (const k of NEW_IN_ACT_TWO) expect(names).toContain(FOES_TWO[k].name);
  });

  // 2026-12-22 (the foes' round, the design's section 9). Before it each opened on a turn that hit nobody (LN74).
  it("no boss or harder foe takes all her 70 health on its first turn on Hard, and each strikes her within its first two", () => {
    for (const e of ACT_TWO.enemies.filter((x) => x.role !== "regular")) {
      const [first, second] = firstMoves(e);
      const blows = e.id === foeIdTwo("foreman") ? MOST_BLOWS : 1;
      const ravenous = FOES_TWO[e.id.replace("delve_", "") as keyof typeof FOES_TWO].night ? 3 : 0;
      const taken = first!.reduce((n, o) => n + (o.op === "attack" ? (Number(o.amount) + ravenous) * Number(o.times) * blows : 0), 0);
      expect([e.name, taken < 70, hits(first!) || hits(second!)]).toEqual([e.name, true, true]);
    }
  });

  // B5.13-summons: no foe calls two at once.
  it("call one foe at a time", () => {
    const calls = ACT_TWO.enemies.flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.filter((o) => o.op === "summon")));
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(c.op === "summon" && c.count).toBe(1);
  });
});

describe("act two's fights", () => {
  const cases: readonly CaseDef[] = ACT_TWO.cases;

  it("hold three cold opens, one middle fight, two harder fights and the Mason, each fight of the act", () => {
    const tiers = (t: CaseDef["tier"]) => cases.filter((k) => k.tier === t).map((k) => k.name);
    expect(ACT_TWO.act.coldOpens).toHaveLength(3);
    expect(game.content.cases[ACT_TWO.middle as keyof typeof game.content.cases]!.name).toBe("Marl's Lamp");
    expect(tiers("elite")).toEqual(["The Thing in the Lake", "The Foreman"]);
    expect(tiers("boss")).toEqual(["The Mason"]);
    expect(cases.every((k) => k.act === 2)).toBe(true);
    // Every lead of the act brings one of its fights.
    for (const l of ACT_TWO.leads) expect(cases.some((k) => l.target.kind === "case" && k.id === l.target.case)).toBe(true);
  });

  // L111: every encounter has a way in and a way out; lint 20: a stage's line is at most twelve words.
  it("each open on a line of at most twelve words and close on one", () => {
    for (const k of cases) {
      expect([k.name, k.opening !== null && words(k.opening.says) <= 12]).toEqual([k.name, true]);
      expect([k.name, (k.told ?? "").length > 0]).toEqual([k.name, true]);
    }
  });

  // A second wave comes in order, as the room is cleared; the Eel comes by turn three all the same (as asked, 2026-12-22).
  it("bring a second wave only as the room is cleared, but for the Eel of Shell and Eel, who is there by turn three", () => {
    // A hard room's second foe on Hard is hard-rooms.test.ts's.
    for (const k of cases) for (const w of k.waves.filter((x) => x.hardOnly !== true)) expect([k.name, w.turn]).toEqual([k.name, k.name === "Shell and Eel" ? 3 : null]);
    expect(FIGHTS_TWO.filter((f) => f.then !== undefined).length).toBeGreaterThan(0);
  });

  it("hold only foes the content states", () => {
    for (const k of cases) for (const s of [...k.enemies, ...k.waves.flatMap((w) => w.enemies)]) expect([k.name, enemy(s.enemy)?.id]).toEqual([k.name, s.enemy]);
  });

  // Story 7.4: the horn taken on the stair is carried into the King's fight.
  it("give the King's horn as the Horn-blower's fight closes", () => {
    const horn = cases.find((k) => k.name === "The Horn-blower")!;
    expect(horn.onClose).toEqual([{ op: "setFlag", flag: KIT.song }]);
    // Its stop on the map says so before it is chosen, so a route can be dug toward it.
    expect(horn.marks).toEqual(["The King's horn"]);
    expect(cases.filter((k) => k.onClose.length > 0).map((k) => k.name)).toEqual(["The Horn-blower"]);
  });

  // B5.29-fights-end: every fight ends. Each is played from the starter at stone at full health, by the greedy player,
  // to a win or a loss: none runs to the fight cap.
  it("each end, played from the starter", () => {
    const deck = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));
    const bot = makeBot(game, { bot: "greedy" });
    for (const k of cases) {
      const start = encounterState(game, { caseId: k.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 11);
      const r = playFight(game, start, bot);
      expect([k.name, r.actions < 5000]).toEqual([k.name, true]);
    }
  });

  // scenes.ts is a drop-in for the bible's act two: it keeps every piece the bible has, so the swap loses none.
  it("keep every story piece of the bible's act two, and read their words from it", () => {
    const keys = new Set(ACT_TWO_SCENES.map((x) => x.key));
    for (const s of story.scenes.filter((x) => x.act === 2)) expect([s.key, keys.has(s.key)]).toEqual([s.key, true]);
    for (const f of FIGHTS_TWO) expect([f.key, keys.has(f.key)]).toEqual([f.key, true]);
  });

  it("are named after the story's pieces, each once", () => {
    const names = cases.map((k) => k.name);
    expect(new Set(names).size).toBe(names.length);
    expect(Object.keys(FOES_TWO)).toHaveLength(ACT_TWO.enemies.length);
  });
});
