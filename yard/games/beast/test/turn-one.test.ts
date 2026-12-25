// The first turns of every room (content/act1 `slotsOf`, content/act2 and act3 `Piece.waits`): how much may hit on them, and that what a thing winds up for is what it then does.

import { describe, expect, it } from "vitest";
import type { Difficulty, EncounterView, GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ACT_ONE, ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { ACT_TWO_PIECES } from "../content/act2/index.ts";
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
function signs(s: GameState, own = false): readonly { readonly name: string; readonly hits: number; readonly winds: number | null; /** How many turns from now it does it. */ readonly ahead: 1 | 2 }[] {
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
  const others = (view(s).mech![CAGE] as unknown as CageView).things.flatMap((x) => (x.foe?.shoots === undefined ? [] : [x.uid]));
  return enc!.enemies.map((e, i) => {
    if (others.includes(e.uid)) return { name: "", hits: 0, winds: null, ahead: 1 };
    const move = kindOf(e.enemy).pattern.actions.find((a) => a.id === e.intent!.action)!;
    const more = (times: number): number => (s.run.difficulty === "hard" && !own ? hardBlowIn(game, game.content.cases[enc!.caseId]!, e.enemy, times, enc!.turn) : 0);
    const text = view(s).enemies[i]!.intent?.text ?? "", told = own ? undefined : / hits for (\d+) (?:next turn|the turn after next)/.exec(text)?.[1];
    const hit = move.effect.find((o) => o.op === "attack");
    const wind = move.effect.find((o) => o.op === "mech" && o.id === CAGE && (o.ev === "winds" || o.ev === "windsLong"));
    return { name: move.name, hits: hit?.op === "attack" ? ((hit.amount as number) + more(hit.times as number)) * (hit.times as number) : 0, winds: wind?.op === "mech" ? (told === undefined ? (wind.n as number) : Number(told)) : null, ahead: text.includes("the turn after next") ? 2 : 1 };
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
      for (const [i, x] of said.entries()) if (x.winds !== null && x.ahead === 1 && p.things[i] !== "tapper") expect([p.key, second[i]!.hits, second[i]!.winds]).toEqual([p.key, x.winds, null]);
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

// Regression (the players' runs, 2026-12-22): all three in each of Act 3's first rooms hit on its first turn, for 15 and 21, and both of Over the Fence. And a player by mouse on Hard
// (2026-12-25): the mend of it had everybody in a room wind up on turn one and strike together on turn two, for 43 to 68 of his 70 health in five rooms, once from full health to none.
describe.each(["regular", "hard"] as const)("every room of Acts 2 and 3 on %s", (difficulty) => {
  const later = [...ACT_TWO_PIECES, ...ACT_THREE_PIECES].filter((p) => p.kind !== "boss" && p.oneHand === undefined);
  const sum = (s: GameState): number => signs(s).reduce((n, x) => n + x.hits, 0);

  it("leaves turn one to a first hand in Act 3, and has no second turn that takes much over half of him", () => {
    const over = later.flatMap((p) => {
      const first = enter(p.key, difficulty), [one, two] = [sum(first), sum(endTurn(first))];
      return (p.key.startsWith("a3_") && one > 10) || two > 40 ? [`${p.key}: ${one}, then ${two}`] : [];
    });
    expect(over).toEqual([]);
  });

  it("has a thing do on its turn just what its sign said ahead of it", () => {
    for (const p of later) {
      // SCP-2303 runs in at five cards kept, and is out of the burst cage again by then.
      const first = enter(p.key, difficulty, 400), next = endTurn(first), after = endTurn(next);
      const kept = signs(first).flatMap((x, i) => (x.winds === null || p.things[i] === "ink" ? [] : [[p.key, i, x.winds, signs(x.ahead === 1 ? next : after)[i]?.hits]]));
      expect(kept.map(([key, i, said]) => [key, i, said, said])).toEqual(kept);
    }
  });
});
