// Perkin Loy, the last of the run. Each of these was met by somebody who played him, on the day of December 2026 that stands above it.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, startEncounter } from "../../../packages/core/src/index.ts";
import { panelsOf } from "../../../packages/core/src/run/rewards.ts";
import { LEFT, brokeFlag } from "../content/story.ts";
import { DRAGS } from "../mechanics/beasts.ts";
import { LOYS, SHELLS, shellsOf } from "../mechanics/beasts/loy.ts";
import { FINDS } from "../mechanics/moult.ts";
import type { Setup } from "./helpers/fight.ts";
import { Play, costs, enc, end, fight, game, go, her, holding, inFight, loyIn, mark, moult, page, sum, wears } from "./helpers/fight.ts";
import { run } from "./helpers/run.ts";

/** Loy in the King's shell with so much of it left. */
const king = (left: number, hand: string, setup: Setup = {}): GameState => fight("a3_loy", hand, { foes: [left], ...setup });
const loy = (s: GameState) => enc(s).enemies[0]!;
const is = (s: GameState): string => loy(s).enemy;
/** The same with next to nothing left of him, or of what he is in. */
const weak = (s: GameState): GameState => { const now = structuredClone(s); Object.assign(loy(now), { hp: 1, block: 0 }); return now; };
/** He is in the last but one of his shells, has struck from it, and one Cut breaks it. */
const third = (hand: string, setup: Setup = {}): GameState => {
  const s = loyIn("loy_wallfish", "", setup), { shells } = her(s).beasts.loy!;
  Object.assign(her(s).beasts.loy!, { shells: [shells[0], shells[2], shells[1], shells[3]], at: 2 });
  return holding(weak(end(s)), hand);
};
const hits = (s: GameState): number => sum(page(s).enemies[0]!.intent!.parts.map((p) => (p.part === "hit" ? p.perHit * p.hits : 0)));

// 23: a player on Hard broke the last shell with the last of her energy, ended the turn, and he was gone: spared, and nobody had asked her.
it("however he fights he ends on the floor, for a whole turn of hers: a hit kills him, and with none he goes", () => {
  for (const room of LOYS) {
    const s = holding(end(fight(room, "", { foes: [1] })), "cut cut");
    // The shell she breaks is the last he has.
    if (room === "a3_loy") her(s).beasts.loy!.at = 3;
    const down = go(s, "cut"), still = end(down), gone = end(still);
    expect([is(down), is(still), still.run.hp, gone.run.hp], room).toEqual(["loy", "loy", down.run.hp, down.run.hp]);
    expect([go(down, "cut"), gone].map((x) => [inFight(x), LEFT.dead, LEFT.alive].map((f) => (typeof f === "string" ? x.run.flags.includes(f as never) : f))), room).toEqual([[false, true, false], [false, false, true]]);
  }
});

// 23: Loy got into a cast of 8 where she had shed far bigger ones; "Runs for your old shell, 66 Shell" stood there where 14 lay; and one who stood
// behind a cast of 84 on his turn in the open met nothing. 25: on Hard his boathook struck twice as he took it: 60 on the sign, and 40 in it.
it("out in the open he runs for the best old shell she has, and the sign says what he then has on", () => {
  const sheds = (s: GameState, n: number): GameState => moult(wears(s, n)), gets = (s: GameState, sign: number): void => { const then = end(s); expect([mark(s, "loy_open", "toCast"), is(then), loy(then).hp]).toEqual([sign, "loy_cast", sign]); };
  // Two shed while he was in the King's: the bigger one, though it is the older.
  const [bigger] = [sheds(end(sheds(king(300, "", { hp: 9000 }), 30)), 8)].map((s) => end(go(holding(weak(s), "cut"), "cut")));
  gets(bigger!, 30);
  for (const hard of [false, true]) {
    const open = end(go(king(1, "cut", { hard, hp: 9000 }), "cut")), lies = sheds(open, 30);
    // A claw that is broken off it since is gone from it.
    her(lies).cast = 6;
    gets(lies, 6);
    // One that stands in front of her comes before any that lies there, and his boathook goes past it.
    for (const n of [20, 60, 131, 260]) {
      const s = go(holding(sheds(open, n), "stand"), "stand");
      her(s).cast = 300;
      gets(s, n);
      expect([her(end(s)).stand, her(end(s)).cast, costs(s) > 0]).toEqual([null, 300, true]);
    }
  }
});

// 25: "Loy gets into it as this turn ends, with 304 Shell in it", and the Shell Soup Pot had boiled that shell before Loy moved.
it("the sign for the shell Loy runs to reckons with what her own relics do to it as her turns end", () => {
  for (const relic of ["kettle", "lodger"]) {
    const falls = go(king(1, "cut wait", { relics: [relic], hp: 9000 }), "cut");
    for (const [open, turns] of [[end(falls), 1], [falls, 2], [go(falls, "wait"), 3]] as const) for (const n of [8, 30, 500]) for (const stands of [false, true]) {
      const lies = moult(wears(open, n)), s = stands ? go(holding(lies, "stand"), "stand") : lies;
      let then = s;
      for (let k = 0; k < turns; k++) then = end(then);
      const has = is(then) === "loy_cast" ? loy(then).hp : undefined, what = `${relic}, ${n} Shell, ${stands ? "standing" : "lying"}, ${turns} turns`;
      expect(mark(s, "loy_open", "toCast"), what).toBe(has);
      if (turns === 1) expect(JSON.stringify(page(s).enemies[0]!.intent).includes("your old shell"), what).toBe(has !== undefined);
    }
  }
});

// 24: five of five players beat him unhurt behind a miss, a limb or a cast. 24: and shut in a cast he hit her out of it. 25: on Hard three of his hits
// come through, where one left misses to live by.
it.each([[false, FINDS.regular], [true, FINDS.hard]] as const)("his first hits each turn come to her past a miss, a limb and a cast, and the page counts and says them; shut in, he hits nobody: Hard %s, %i", (hard, n) => {
  const start = holding(loyIn("loy_robber", "", { hard, hp: 9000 }), ""), bare = costs(start), [hit] = page(start).enemies[0]!.intent!.parts, one = hit?.part === "hit" ? hit.perHit : 0, all = bare / one;
  expect(all > n && one > 0).toBe(true);
  // She has three limbs to spare.
  for (const [has, come] of [[{ slip: 9 }, n], [{ better: 9 }, Math.max(n, all - 3)], [{ stand: { hp: 500, of: 500 } }, n]] as const) {
    const s = structuredClone(start);
    Object.assign(her(s), has);
    expect([costs(s), page(s).incoming!.lost], JSON.stringify(has)).toEqual([come * one, come * one]);
  }
  expect(page(start).enemies[0]!.traits!.filter((t) => t.id === "knows").map((t) => t.says.includes(n === 1 ? "first hit each" : `first ${n} hits each`))).toEqual([true]);
  const shut = structuredClone(start);
  Object.assign(her(shut), { shut: [{ foe: loy(shut).uid, hp: 200, of: 200, open: false }] });
  expect(costs(shut)).toBe(0);
});

// 23: what she had put off till tomorrow broke the King's shell, and the Crusher after it did nothing; so it was with a Cut after Quicklime.
it("only the blow that broke a shell is lost on him, not the next card's", () => {
  const late = king(20, "cut", { shell: 12 });
  Object.assign(her(late), { due: 50, dueHurts: true });
  for (const broken of [go(late, "moult"), go(king(10, "cut", { jars: ["lime"] }), "jar:lime")]) {
    expect([is(broken), loy(broken).hp]).toEqual(["loy_open", loy(broken).maxHp]);
    expect(new Play(broken).took("cut")).toBeGreaterThan(0);
  }
});

const HEAVY = 900;
/** All she can do to him in a turn. */
const beats = (s: GameState): GameState => go(holding(wears(s, 0, HEAVY), "cut cut"), "cut");
// 23: a good deck broke Robber and Hornet with one card each before he had had a turn in them, and met nothing but the King's; one Crusher broke the
// Wallfish and her own old shell behind it, and that one, the story is about, was met at a quarter.
it("every shell of his but the King's has its turn, whatever she does; her own is met whole", () => {
  expect(is(beats(king(400, "")))).toBe("loy_open");
  for (const id of [...shellsOf(game.content, 1), ...shellsOf(game.content, 2)]) {
    // In the open she can take three quarters of it, and no more.
    const open = beats(end(go(king(1, "cut", { hp: 9000 }), "cut")));
    expect([is(open), loy(open).hp]).toEqual(["loy_open", Math.ceil(loy(open).maxHp / 4)]);
    const s = loyIn(id), held = beats(s), then = wears(end(held), 0);
    expect([is(held), mark(s, id, "keeps"), loy(held).hp >= Math.ceil(loy(s).maxHp / 4), costs(held) > 0, is(beats(then))], id).toEqual([id, Math.ceil(loy(s).maxHp / 4), true, true, "loy_open"]);
  }
  for (const card of ["crusher+", "four+", "behind+"]) {
    const s = go(wears(third(card, { relics: ["couple"] }), 0, HEAVY), card), after = beats(end(beats(s)));
    expect([is(s), loy(s).hp, is(after), loy(after).hp], card).toEqual([SHELLS.hers, loy(s).maxHp, SHELLS.hers, Math.ceil(loy(s).maxHp / 4)]);
    expect(is(beats(end(after)))).toBe("loy");
    // A player with 834 twice in hand saw no sign of it while Loy was whole (2026-12-28).
    expect(page(s).enemies[0]!.traits!.find((t) => t.id === "strikesFirst"), card).not.toHaveProperty("rests");
  }
});

// 25: her old shell in front took every hit of a shell that came down on her with Loy out in the open, and with Loy in her old shell three went past it.
it("an old shell in front takes all of a shell that comes down, whatever Loy is in by then, and Loy is not said to know her that turn", () => {
  for (const s of [beats(end(beats(loyIn("loy_wallfish", "", { hard: true })))), go(third("cut", { hard: true }), "cut")]) {
    const now = structuredClone(wears(s, 0));
    her(now).stand = { hp: 900 } as never;
    expect(page(now).enemies[0]!.intent!.action, is(now)).toMatch(/^tumbles/);
    expect([mark(now, is(now), "knows"), costs(now)], is(now)).toEqual([undefined, 0]);
    // Nor in a turn in which she keeps Loy from moving: the shell still comes first.
    const waits = go(holding(now, "wait"), "wait");
    expect([mark(waits, is(waits), "knows"), costs(end(waits))], is(now)).toEqual([undefined, 0]);
  }
});

// 23: "Break the shell and it comes down on you", and nowhere for how much; and a shell that she made him wait with fell on her untold.
it("says how hard a shell comes down before she breaks it, and when it is put off", () => {
  for (const s of [king(1, "cut wait"), holding(weak(end(loyIn("loy_robber"))), "cut wait"), third("cut wait")]) {
    const down = go(s, "cut"), waits = go(down, "wait"), falls = mark(s, is(s), "down")!;
    expect([falls > 0, hits(down), hits(end(waits))], is(s)).toEqual([true, falls, mark(waits, is(waits), "next")]);
  }
});

// 23: Try His On broke a shell round him and gave nothing: he was still there, so nobody had been killed.
it("a shell of his that breaks is a kill to the card that broke it", () => {
  const s = go(king(1, "tryon"), "tryon");
  expect([is(s), her(s).cast]).toEqual(["loy_open", loy(king(1, "")).maxHp]);
});

// 23: his own blow broke the King's shell, through Get It Over With: he fell out, and was in the next one in the same breath.
it("a shell that his own blow broke comes down before he is in the next", () => {
  let s = king(12, "over", { hp: 9000 });
  Object.assign(loy(s), { intent: { action: "drags", hesitate: false } });
  her(s).turned.push({ foe: loy(s).uid, might: false } as never);
  const did = [0, 1, 2].map((k) => { s = k === 0 ? go(s, "over") : end(s); return [is(s), her(s).beasts.loy!.falls ?? null]; });
  expect([did, loy(s).intent!.action]).toEqual([[["loy_open", "loy_king"], ["loy_open", "loy_king"], ["loy_open", null]], "runs"]);
});

// 25: each shell he got into began with no Might, however long the fight had gone on, and to sit behind Shell for twenty turns of it was free.
it("on Hard he brings the Might of a long fight into the next shell, and the sign that says how hard the old one comes down counts it", () => {
  for (const hard of [true, false]) {
    let s = king(9000, "", { hard, hp: 9000 });
    for (let k = 1; k < DRAGS.boss + 1; k++) s = end(s);
    const now = holding(weak(s), "cut"), falls = mark(now, is(now), "down")!, down = go(now, "cut"), brings = hard ? (DRAGS.boss + 1 - DRAGS.loy + 1) * DRAGS.might[2] : 0;
    expect([is(down), loy(down).statuses.grit, hits(down)]).toEqual(["loy_open", brings, falls]);
    // Out in the open he gains none; the next shell he gets into has what he brought, and what that turn gives.
    const into = end(end(down));
    expect([is(into).startsWith("loy_") && is(into) !== "loy_open", loy(into).statuses.grit]).toEqual([true, brings + DRAGS.might[2]]);
  }
});

// 24: seen on a film of a run: she met the claw of Your Squire a second time, the turn after the first.
it("the claw of Your Squire comes once", () => {
  let s = fight("a3_loy_squire", "", { hp: 9000 });
  const all = Array.from({ length: 9 }, () => { const e = page(s).enemies[0]!; s = end(s); return e.enemy === "loy_dressed" && e.intent!.name === "Your old claw"; });
  expect(all.filter(Boolean)).toHaveLength(1);
});

// 24: of a boss that he had no shell of he took another's, by chance; and the story showed the first boss's pictures for one it did not know.
it("he wears the shells of the bosses she broke and of no others, and the story shows no others", () => {
  const broke = (...bosses: readonly string[]): GameState => { const s = run("hard"); s.run.flags.push(...bosses.map(brokeFlag)); return s; };
  const wore = (without: string): readonly string[] => {
    const state = broke("robber", "hornet"), enemies = Object.fromEntries(Object.entries(game.content.enemies).filter(([id]) => id !== without));
    startEncounter({ game: { ...game, content: { ...game.content, enemies } }, state, log: createLog(false) }, { caseId: "a3_loy" as never, soured: false, street: null });
    return her(state).beasts.loy!.shells;
  };
  expect([wore(""), wore("loy_hornet")]).toEqual([["loy_king", "loy_robber", "loy_hornet", "loy_her"], ["loy_king", "loy_robber", "loy_her"]]);
  const told = (boss: string, way: string) => panelsOf(game, broke(boss).run, game.content.map!.scenes!.find((s) => s.id === way)!.panels).map((p) => p.panel);
  const shown = (boss: string) => told(boss, "to-hasp").filter((p) => Object.keys(game.content.enemies).some((id) => p.endsWith(`-${id}`)));
  expect([shown("hornet").every((p) => p.endsWith("-hornet")), shown("hornet").length > 0, shown("somebody_new")]).toEqual([true, true, []]);
  // 27: after four of the ten bosses nothing told that he has its shell, and a stranger never learned it.
  const silent = ([[1, "to-hasp"], [2, "to-king"]] as const).flatMap(([act, way]) => Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "boss" && told(c.enemies[0]!.enemy, way).length === told("somebody_new", way).length));
  expect(silent.map((c) => c.name)).toEqual([]);
});
