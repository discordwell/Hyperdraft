// The Doorman at the Chains (2026-12-24, asked for so): his second form in one of the three ways he fights at the gate, with
// SCP-2317 in the cage (mechanics/cage/foes/scp_2317.ts, mechanics/cage/gate.ts). What the page and the text game say before
// a turn's end is held to what the end then does.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/text.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { GATES, foeId } from "../content/act3/index.ts";
import { LOOSE, HARD } from "../content/fights.ts";
import { risenBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { CHAINS, LOCK } from "../mechanics/cage/foes/scp_2317.ts";
import { act, cageIn, edit, putIn, read } from "./helpers/cage-fixture.ts";

const [HIM, IT] = [foeId("gate_chains") as string, foeId("scp_2317") as string];
const { each, of } = CHAINS;

/** The fight at the gate with the chains, his first form at his nerve and in the cage. */
function gate(hand: readonly KindKey[] = [], flags: readonly string[] = [], difficulty: "regular" | "hard" = "regular"): GameState {
  const deck = [...hand, ...Array.from({ length: 12 }, (): KindKey => "duck")].map((k) => ({ card: kindId(k), upgraded: false, tier: 0 }));
  return encounterState(game, { caseId: GATES.chains, difficulty, soured: false, deck, relics: [], flags: flags as never, hp: 70 }, 1);
}
const ends = (s: GameState, payload = "press") => act(s, `endTurn:${payload}`, game);
const board = (s: GameState): string[] => read(s, game).enc.enemies.map((e) => e.enemy as string);
/** Sets the bars and his health, and puts the Doorman in the cage where asked. */
const set = (s: GameState, to: { readonly bars?: number; readonly hp?: number; readonly block?: number; readonly him?: true }): GameState =>
  edit(s, (es, c) => {
    if (to.bars !== undefined) c.bars = to.bars;
    if (to.hp !== undefined) es.run.hp = to.hp;
    if (to.block !== undefined) es.enc.player.block = to.block;
    if (to.him === true) putIn(es, c, es.enc.enemies[0]!.uid);
  }, game);
const text = (s: GameState): string => renderObservation(observe(game, s));

/** The fight on the first turn of his second form. */
const second = (flags: readonly string[] = [], difficulty?: "hard"): GameState => ends(set(gate([], flags, difficulty), { him: true, bars: 90 })).state;

describe("the Doorman at the Chains", () => {
  it("comes back with SCP-2317 in the cage, and nobody the run walked past", () => {
    const s = second([LOOSE[HARD[0]!]!]);
    expect(board(s)).toEqual([HIM, IT]);
    expect(cageIn(s, game).inCage).toEqual([read(s, game).enc.enemies[1]!.uid]);
    expect(cageIn(s, game).waiting).toBeUndefined();
    expect(cageIn(s, game).gate).toEqual({ stage: "two", since: 1 });
  });

  it("takes one chain off at each turn's start, seven in all, and each makes it push as much harder", () => {
    let s = second();
    const pushes: number[] = [];
    for (let turn = 0; turn < of + 2; turn++) {
      const v = cageIn(s, game);
      pushes.push(v.foes![String(v.inCage[0])]!.chains!.off * each);
      s = ends(set(s, { bars: 60, hp: 70 })).state;
    }
    expect(pushes).toEqual([1, 2, 3, 4, 5, 6, 7, 7, 7].map((n) => n * each));
  });

  /** What each of the next turns takes with no Block, and what he shows before it: his chips' numbers, by the part's kind. */
  const turns = (from: GameState, n: number, to: Parameters<typeof set>[1] = {}): { lost: number; shows: readonly (readonly [string, number])[] }[] => {
    let s = from;
    return Array.from({ length: n }, () => {
      const o = observe(game, s);
      const parts = o.screen.view === "encounter" ? o.screen.enemies[0]!.intent!.parts : [];
      s = ends(set(s, { bars: 90, hp: 70, block: 0, ...to })).state;
      return { lost: 70 - s.run.hp, shows: parts.flatMap((p) => (p.part === "hit" ? [["hit", p.perHit] as const] : p.part === "mech" && p.ev !== "swing" ? [[p.ev, p.n] as const] : [])) };
    });
  };

  // As asked (2026-12-24): on the turns he winds up he throws the lock that has just sprung open, a small hit beside the great one to come.
  it("throws a lock on the turns he winds up, always as hard, and his great hit is 6 harder on Hard", () => {
    const { blow = 0 } = risenBlowOf("chains");
    expect(blow).toBeGreaterThan(0);
    for (const [difficulty, lock, more] of [[undefined, LOCK.regular, 0], ["hard", LOCK.hard, blow]] as const) {
      const [a, b, c, d] = turns(second([], difficulty), 4);
      expect([a, b, c, d]).toEqual([
        { lost: lock, shows: [["throws", lock], ["winds", 14 + more]] },
        { lost: 14 + more, shows: [["hit", 14 + more]] },
        { lost: lock, shows: [["throws", lock], ["winds", 16 + more]] },
        { lost: 16 + more, shows: [["hit", 16 + more]] },
      ]);
    }
  });

  it("says it before the turn ends, and the lock is gone from the rail after it", () => {
    const s = second();
    const chainsOf = (x: GameState) => cageIn(x, game).foes![String(cageIn(x, game).inCage[0])]!.chains!;
    expect(chainsOf(s)).toMatchObject({ off: 1, sprung: 0 });
    expect(text(s)).toContain(`the First Lock: throws a lock at you for ${LOCK.regular} and winds up, and hits for 14 next turn`);
    const after = ends(set(s, { bars: 90 })).state;
    expect(chainsOf(after)).toMatchObject({ off: 2, sprung: 1, thrown: [0] });
    // A prize takes the move, and the lock stays where it hangs.
    const lost = edit(s, (es) => void (es.enc.enemies[0]!.intent = { ...es.enc.enemies[0]!.intent!, hesitate: true }), game);
    const kept = ends(set(lost, { bars: 90, hp: 70, block: 0 })).state;
    expect([70 - kept.run.hp, chainsOf(kept).thrown]).toEqual([0, undefined]);
  });

  it("throws the last lock that came off in a fight saved before he threw any", () => {
    const s = edit(second(), (_es, c) => {
      const me = c.foes![String(c.inCage[0])]!;
      me.chains = { off: 1, of, each };
    }, game);
    expect(turns(s, 2).map((t) => t.lost)).toEqual([LOCK.regular, 14]);
  });
});
