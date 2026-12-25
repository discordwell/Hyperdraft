// Turn one in Act 1's rooms (content/act1 `slotsOf`, 2026-12-22), in No Such Department (content/act2 `Piece.waits`), in Act 3's two first ones, First One Out, The Old
// Watchtower and Over the Fence (content/act3 `Piece.hitFirst`, `Piece.waits`, `Piece.twoOnTwo`): how much may hit on it, and that what a thing winds up for is what it then does.

import { describe, expect, it } from "vitest";
import type { Difficulty, EncounterView, GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ACT_ONE, ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { ACT_THREE_PIECES } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { signIn } from "../mechanics/cage/foes/forecast.ts";
import { hardBlowIn } from "../mechanics/cage/port.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { CAGE } from "../mechanics/types.ts";
import { act, cageIn, edit, flat, putIn } from "./helpers/cage-fixture.ts";

// What stands in a room one hand long is asleep, and hits nobody (test/one-hand.test.ts).
const DEALT = ACT_ONE_PIECES.filter((p) => p.kind !== "probe" && p.oneHand === undefined);

const enter = (key: string, difficulty: Difficulty, hp = 70): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty, soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp }, 1);
const view = (s: GameState): EncounterView => {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
/** The game's own order for a kind, by its moves' names, and the moves a slot has it open with. */
const kindOf = (id: string) => game.content.enemies[id as keyof typeof game.content.enemies]!;
/**
 * What each thing's sign says: what it hits for this turn, and what it winds up for. A hider's is read off its move, as a
 * card aimed at it would show it. `own`: without what Hard adds from turn two on (test/hard.test.ts). One whose move is for
 * the one in front of it hits him for nothing, whatever it shows (SCP-3198).
 */
function signs(s: GameState, own = false): readonly { readonly name: string; readonly hits: number; readonly winds: number | null }[] {
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
  const others = (view(s).mech![CAGE] as unknown as CageView).things.flatMap((x) => (x.foe?.shoots === undefined ? [] : [x.uid]));
  return enc!.enemies.map((e, i) => {
    if (others.includes(e.uid)) return { name: "", hits: 0, winds: null };
    const move = kindOf(e.enemy).pattern.actions.find((a) => a.id === e.intent!.action)!;
    const more = (times: number): number => (s.run.difficulty === "hard" && !own ? hardBlowIn(game, game.content.cases[enc!.caseId]!, e.enemy, times, enc!.turn) : 0);
    const told = own ? undefined : / hits for (\d+) next turn/.exec(view(s).enemies[i]!.intent?.text ?? "")?.[1];
    const hit = move.effect.find((o) => o.op === "attack");
    const wind = move.effect.find((o) => o.op === "mech" && o.id === CAGE && o.ev === "winds");
    return { name: move.name, hits: hit?.op === "attack" ? ((hit.amount as number) + more(hit.times as number)) * (hit.times as number) : 0, winds: wind?.op === "mech" ? (told === undefined ? (wind.n as number) : Number(told)) : null };
  });
}
/** What a sign says is wound up for, however far ahead. */
const windsFor = (text: string): number => Number(/ hits for (\d+) /.exec(text)![1]);
function endTurn(s: GameState): GameState {
  const r = step(game, s, { t: "endTurn", payload: "press" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}

/** The room with nobody at its door on Hard (test/hard.test.ts), for what its own things do. */
const noDoor = (s: GameState): GameState =>
  edit(s, (es) => es.enc.waves.forEach((w, i) => void (i >= game.content.cases[es.enc.caseId]!.waves.length && (w.came = 1))), game);

describe.each(["regular", "hard"] as const)("turn one in Act 1 on %s", (difficulty) => {
  it("has one thing hit at most, for what a Duck stops, and in a Hard fight or the boss's two, for twice that", () => {
    const over = DEALT.filter((p) => {
      const big = p.kind === "hard" || p.kind === "boss";
      const hits = signs(enter(p.key, difficulty)).map((x) => x.hits).filter((n) => n > 0);
      return hits.length > (big ? 2 : 1) || hits.reduce((a, b) => a + b, 0) > (big ? 10 : 5);
    });
    expect(over.map((p) => p.key)).toEqual([]);
  });

  it("has a thing that winds up hit nobody, and next turn hit for just what its sign said", () => {
    const wound = DEALT.filter((p) => signs(enter(p.key, difficulty)).some((x) => x.winds !== null));
    expect(wound.length).toBeGreaterThan(DEALT.length / 2);
    for (const p of wound) {
      const first = enter(p.key, difficulty);
      const said = signs(first);
      expect(first.run.hp - endTurn(first).run.hp, p.key).toBe(said.reduce((n, x) => n + x.hits, 0));
      const second = signs(endTurn(first));
      // SCP-650 is in the cage and out of it again by then, for no card made a sound, and hits harder (test/got-out.test.ts).
      for (const [i, x] of said.entries()) if (x.winds !== null && p.things[i] !== "tapper") expect([p.key, second[i]!.hits, second[i]!.winds]).toEqual([p.key, x.winds, null]);
    }
  });
});

// Regression (a new player on Hard, 2026-12-24): both guards of Two Guards, a run's third fight, wound up on turn one and
// struck together on turn two, for 30. He had each one point short of running in, and lost 25 health.
describe.each(["regular", "hard"] as const)("a plain room of Act 1's first four rows on %s", (difficulty) => {
  it("brings no more than 26 on any one turn, with nothing shut in", () => {
    const early = DEALT.filter((p) => ["open", "fight", "odd"].includes(p.kind) && (ACT_ONE.caseRows[pieceCaseId(p)] ?? 0) < 4);
    expect(early.map((p) => p.key)).toEqual(expect.arrayContaining(["guards", "drain", "chairs", "moths", "showers"]));
    for (const p of early) {
      let s = enter(p.key, difficulty, 400);
      // One that walks into the cage by itself (SCP-3092) is out of a burst cage again, and hits harder for it.
      for (let t = 1; t <= 4 && s.screen.screen === "encounter" && cageIn(s, game).inCage.length === 0; t++) {
        const hp = s.run.hp;
        s = endTurn(s);
        expect(hp - s.run.hp, `${p.key}, turn ${t}`).toBeLessThanOrEqual(26);
      }
    }
  });
});

// 2026-12-22: the first two of a last guard post wound up on turn one and struck together on turn two, for 26, or 38 after a burst
// cage, and took 28 of a hurt man's 34. It was Cell Nine's; the two at the ends of the block in Knock, Knock wind up so now.
describe.each(["regular", "hard"] as const)("Knock, Knock on %s", (difficulty) => {
  it("has the two of them strike one after the other, each when its sign says", () => {
    const texts: string[][] = [];
    const coming: number[] = [];
    let s = enter("third_chair", difficulty);
    for (let t = 0; t < 3; t++) {
      texts.push(view(s).enemies.map((e) => e.intent!.text));
      coming.push(view(s).incoming.total);
      s = endTurn(s);
    }
    const [first, second] = texts[0]!.map(windsFor);
    expect(texts[0]!.map((t) => t.replace(/^.*: /, ""))).toEqual([`winds up, and hits for ${first} next turn`, `winds up, and hits for ${second} the turn after next`]);
    expect(texts[1]).toEqual([expect.stringMatching(new RegExp(` ${first}$`)), expect.stringMatching(new RegExp(`hits for ${second} next turn$`))]);
    expect(texts[2]![1]).toMatch(new RegExp(` ${second}$`));
    expect(coming.slice(0, 2)).toEqual([0, first]);
    expect(coming[2]).toBeLessThanOrEqual(20);
  });
});

// Regression (the players' runs, 2026-12-22): SCP-106's Pocket Dimension hit for 14 with no more warning than any move has,
// and in 18 of the 40 turns it came no play kept its loss to 5. He ended 8 of the 33 runs that met him.
describe.each(["regular", "hard"] as const)("Through the Walls on %s", (difficulty) => {
  it("has SCP-106 say his big blow a whole turn before it, in a turn that hits nobody", () => {
    const turns: ReturnType<typeof signs>[number][] = [];
    let s = enter("a2_rot", difficulty);
    for (let t = 0; t < 6; t++) {
      turns.push(signs(s)[0]!);
      s = endTurn(s);
    }
    const blows = turns.flatMap((x, i) => (x.hits > 16 ? [[turns[i - 1]?.hits, turns[i - 1]?.winds, x.hits]] : []));
    expect(blows).toEqual([[0, 21, 21]]);
  });
});

// 2026-12-22: rooms where a run lost most of its health on turn two, as everything in them struck together.
describe.each(["regular", "hard"] as const)("one after the other on %s", (difficulty) => {
  it.each([
    ["showers", [4, 21, 20]],
    ["chairs", [3, 20, 17]],
  ] as const)("%s has one more thing strike each turn", (key, hits) => {
    const came: number[] = [];
    let s = noDoor(enter(key, difficulty));
    for (let t = 0; t < 3; t++) {
      came.push(signs(s, true).reduce((n, x) => n + x.hits, 0));
      s = endTurn(s);
    }
    expect(came).toEqual(hits);
  });
});

// 2026-12-22: a moth and a walker hit for 15 there on turn one, and all at once in the drains. Since 2026-12-24 one of SCP-1568 and the
// door at the tower's foot does, for what a Duck stops, one of the three out of the puddle, and Nine-Tailed Fox one after the other.
describe.each(["regular", "hard"] as const)("what hits on turn one in Act 3's other rooms on %s", (difficulty) => {
  it.each([
    ["a3_watchtower", [[0, 8], [5, null]]],
    // The third is up a turn after the second, and its hover alone says so yet.
    ["a3_storm_drains", [[7, null], [0, 7], [0, null]]],
    ["a3_floodlights", [[6, null], [0, 6], [0, 6]]],
    ["a3_pole", [[8, null], [0, 12]]],
    ["a3_gatehouse", [[8, null], [0, 10], [0, 8]]],
    ["a3_kennels", [[5, null], [0, 10], [5, null]]],
  ] as const)("%s", (key, want) => {
    const first = enter(key, difficulty);
    expect(signs(first, true).map((x) => [x.hits, x.winds])).toEqual(want);
    // And what a sign said a turn ahead is what comes.
    for (const [i, x] of signs(first).entries()) if (x.winds !== null) expect(signs(endTurn(first))[i]!.hits).toBe(x.winds);
  });
});

// Regression (the players' runs, 2026-12-22): on First One Out's second turn the big one rolled over as the one beside it hit, 25
// at once with no more warning than any move has. The room cost 18 health and ended 12 of the 113 runs that met it.
describe.each(["regular", "hard"] as const)("First One Out on %s", (difficulty) => {
  it("has SCP-2662 say its roll a whole turn before it, in a turn only the truck hits in", () => {
    const seen: (readonly [string, number, number | null])[] = [];
    let s = enter("a3_first_out", difficulty);
    for (let t = 0; t < 3; t++) {
      const big = signs(s, true)[0]!;
      seen.push([big.name, big.hits, big.winds]);
      s = endTurn(s);
    }
    expect(seen).toEqual([["Squeeze Past", 8, null], ["Stretch", 0, 15], ["Arms Everywhere", 15, null]]);
  });
});

describe("a thing that winds up", () => {
  it("says so as it does it, once each, for what it will hit for", () => {
    const s = enter("third_chair", "regular");
    const said = flat(act(s, "endTurn:press", game).events).flatMap((e) => signIn(e) ?? []);
    expect(said.map((x) => [x.foe, x.kind, x.n])).toEqual(view(s).enemies.map((e, i) => [e.uid, i === 0 ? "winds" : "windsLong", windsFor(e.intent!.text)]));
  });

  it("goes round its own order from the start once the blow is done, and says the wind-up on the screen", () => {
    let s = enter("third_chair", "regular");
    const own = kindOf(view(s).enemies[0]!.enemy).pattern;
    const name = (id: string): string => own.actions.find((a) => a.id === id)!.name;
    const [, blow] = game.content.cases[pieceCaseId({ key: "third_chair" })]!.enemies[0]!.opensWith!;
    expect(view(s).incoming).toMatchObject({ total: 0 });
    const names: string[] = [];
    for (let t = 0; t < 4; t++) {
      s = endTurn(s);
      if (s.screen.screen === "encounter") names.push(view(s).enemies[0]!.intent!.name);
    }
    const round = own.then.kind === "cycle" ? own.then.order.map(name) : [];
    expect(names).toEqual([name(blow!), ...round, ...round].slice(0, 4));
  });
});

// 2026-12-22: all three that stood in each hit on the act's first turn, for 15 and 21, and test players' Hard runs
// lost 20 and 24 health in those rooms.
describe.each(["regular", "hard"] as const)("Act 3's first room on %s", (difficulty) => {
  it("has one thing hit on turn one, for what a Duck stops, and the others hit next turn for just what their signs said", () => {
    const opens = ACT_THREE_PIECES.filter((p) => p.kind === "open");
    expect(opens.map((p) => p.key)).toEqual(["a3_dogs", "a3_dock"]);
    for (const p of opens) {
      const first = enter(p.key, difficulty);
      const said = signs(first);
      expect([p.key, said.filter((x) => x.hits > 0).length, said.reduce((n, x) => n + x.hits, 0)]).toEqual([p.key, 1, 5]);
      expect(first.run.hp - endTurn(first).run.hp, p.key).toBe(5);
      const second = signs(endTurn(first));
      for (const [i, x] of said.entries()) if (x.hits === 0) expect([p.key, second[i]!.hits, second[i]!.winds]).toEqual([p.key, x.winds, null]);
    }
  });
});

// 2026-12-23: Law's Left Hand was the only thing in it, and no deck lost more than a health or two to him.
describe.each(["regular", "hard"] as const)("No Such Department on %s", (difficulty) => {
  it("has the Researcher alone hit on turn one, and both swarms next turn for just what their signs said", () => {
    const first = enter("a2_department", difficulty);
    expect(signs(first, true).map((x) => [x.hits, x.winds])).toEqual([[0, 9], [6, null], [0, 9]]);
    expect(signs(endTurn(first), true).slice(0, 3).map((x) => x.hits)).toEqual([9, 7, 9]);
  });
});

// 2026-12-22: SCP-079 and SCP-682 each opened on 20 with the two beside them, in the rooms that ended eleven of the
// twenty-five test runs that entered them.
describe.each(["regular", "hard"] as const)("SCP-079's room and SCP-682's on %s", (difficulty) => {
  it("have two things hit on turn one, for 10 together, and the third hit next turn for just what its sign said", () => {
    for (const key of ["a3_machine_room", "a3_reptile"]) {
      const first = enter(key, difficulty);
      const said = signs(first, true);
      expect([key, said.map((x) => [x.hits, x.winds])]).toEqual([key, [[5, null], [5, null], [0, 5]]]);
      expect(signs(endTurn(first), true)[2]!.hits, key).toBe(5);
    }
  });
});

// 2026-12-22: both walkers hit every turn, for 18 and 28 in turn, and the room took 15 health in hits from test players' Hard runs.
describe.each(["regular", "hard"] as const)("Over the Fence on %s", (difficulty) => {
  it("hits with one on turn one and with both on turn two, the bigger blow said a turn ahead", () => {
    const hits: number[][] = [];
    // Health for four turns with no Block, the guard at the door on Hard hitting too.
    let s = enter("a3_fence", difficulty, 240);
    for (let t = 0; t < 4; t++) {
      const said = signs(s);
      const hp = s.run.hp;
      // Who comes in on Hard stands behind the two walkers (test/hard.test.ts).
      hits.push(signs(s, true).slice(0, 2).map((x) => x.hits));
      s = endTurn(s);
      expect(hp - s.run.hp).toBe(said.reduce((n, x) => n + x.hits, 0));
      for (const [i, x] of said.entries()) if (x.winds !== null) expect(signs(s)[i]!.hits).toBe(x.winds);
    }
    expect(hits).toEqual([[9, 0], [9, 14], [0, 9], [14, 0]]);
  });
});
