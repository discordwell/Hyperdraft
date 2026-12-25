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
      for (const [i, x] of said.entries()) if (x.winds !== null) expect([p.key, second[i]!.hits, second[i]!.winds]).toEqual([p.key, x.winds, null]);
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

// 2026-12-22: both hands of Cell Nine wound up on turn one and struck together on turn two, for 26, or 38 after a burst
// cage, and took 28 of a hurt man's 34.
describe.each(["regular", "hard"] as const)("Cell Nine on %s", (difficulty) => {
  it("has its two hands strike one after the other, each when its sign says", () => {
    const texts: string[][] = [];
    const coming: number[] = [];
    let s = enter("cell_nine", difficulty);
    for (let t = 0; t < 3; t++) {
      texts.push(view(s).enemies.map((e) => e.intent!.text));
      coming.push(view(s).incoming.total);
      s = endTurn(s);
    }
    const blow = signs(enter("cell_nine", difficulty))[0]!.winds!;
    expect(texts[0]).toEqual([`Brace the Shield: winds up, and hits for ${blow} next turn`, `Brace the Shield: winds up, and hits for ${blow} the turn after next`]);
    expect(texts[1]).toEqual([`Bash and Shoot ${blow}`, `Brace the Shield: winds up, and hits for ${blow} next turn`]);
    expect(texts[2]![1]).toBe(`Bash and Shoot ${blow}`);
    expect(coming.slice(0, 2)).toEqual([0, blow]);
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

// 2026-12-22: two rooms where a run lost most of its health on turn two, as everything in them struck together.
describe.each(["regular", "hard"] as const)("one after the other on %s", (difficulty) => {
  it.each([
    ["barricade", [0, 15, 21]],
    ["a3_storm_drains", [6, 17, 20]],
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

// 2026-12-22: a moth and a walker hit for 15 there on turn one. Now the crawler alone does, for what a Duck stops, and the
// SCP-4975 says its blow two turns ahead, so both are for the wall that has to stand by the third.
describe.each(["regular", "hard"] as const)("The Old Watchtower on %s", (difficulty) => {
  it("has the crawler hit for 5 on turn one, and the old one say from then on the blow it lands on turn three", () => {
    const first = enter("a3_watchtower", difficulty);
    const second = endTurn(first);
    const third = endTurn(second);
    expect(signs(first).map((x) => x.hits).slice(0, 2)).toEqual([0, 5]);
    const blow = signs(third)[0]!.hits;
    expect(blow).toBeGreaterThan(10);
    expect([first, second, third].map((s) => view(s).enemies[0]!.intent!.text)).toEqual([
      `Click, Click: winds up, and hits for ${blow} the turn after next`,
      `Click, Click: winds up, and hits for ${blow} next turn`,
      `The Clicking Stops ${blow}`,
    ]);
  });
});

// Regression (the players' runs, 2026-12-22): on First One Out's second turn the big one rolled over as the moth dived, 25
// at once with no more warning than any move has. The room cost 18 health and ended 12 of the 113 runs that met it.
describe.each(["regular", "hard"] as const)("First One Out on %s", (difficulty) => {
  it("has SCP-2662 say its roll a whole turn before it, in a turn only the moth hits in", () => {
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
    const s = enter("guards", "regular");
    const said = flat(act(s, "endTurn:press", game).events).flatMap((e) => signIn(e) ?? []);
    expect(said.map((x) => [x.foe, x.kind, x.n])).toEqual(view(s).enemies.map((e, i) => [e.uid, i === 0 ? "winds" : "windsLong", 15]));
  });

  it("goes round its own order from the start once the blow is done, and says the wind-up on the screen", () => {
    let s = enter("guards", "regular");
    expect(view(s).enemies.map((e) => e.intent!.text)).toEqual(["next turn", "the turn after next"].map((when) => `Shake Out the Net: winds up, and hits for 15 ${when}`));
    expect(view(s).incoming).toMatchObject({ total: 0 });
    const names: string[] = [];
    for (let t = 0; t < 4; t++) {
      s = endTurn(s);
      if (s.screen.screen === "encounter") names.push(view(s).enemies[0]!.intent!.name);
    }
    expect(names).toEqual(["Baton and Net", "Baton", "Throw the Net", "Baton"]);
  });
});

// 2026-12-22: all three dogs, and all three crawlers, hit on the act's first turn, for 15 and 21, and test players' Hard runs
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
  it("has Law's Left Hand alone hit on turn one, and both swarms next turn for just what their signs said", () => {
    const first = enter("a2_department", difficulty);
    expect(signs(first, true).map((x) => [x.hits, x.winds])).toEqual([[0, 9], [4, null], [0, 9]]);
    expect(signs(endTurn(first), true).slice(0, 3).map((x) => x.hits)).toEqual([9, 4, 9]);
  });
});

// 2026-12-22: the second pair both bit the turn they came in, on top of the last bites of the first.
describe.each(["regular", "hard"] as const)("The Kennels on %s", (difficulty) => {
  it("has one of the second pair bite as it comes in, and the other growl for just what it then snaps for", () => {
    const s = edit(noDoor(enter("a3_kennels", difficulty)), (es, cage) => {
      for (const e of es.enc.enemies) putIn(es, cage, e.uid);
      cage.bars = 40;
    }, game);
    const second = endTurn(s);
    expect(signs(second, true)).toEqual([{ name: "Show Its Teeth", hits: 5, winds: null }, { name: "Growl Low", hits: 0, winds: 12 }]);
    expect(signs(endTurn(second), true).map((x) => x.hits)).toEqual([12, 12]);
  });
});

// 2026-12-22: SCP-079 and SCP-682 each opened on 20 with their two crawlers, in the rooms that ended eleven of the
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
