// Promise 17 (docs/yard/delve/mechanic/synthesis.md 16.2): each keeper's thing takes one thing off the King's side
// (the menders' bucket, the horn, the lamp-thief's sack, the shield-bearer's shield: the pack's dew, song, colour and
// warmth), four examples on the last fight (section 12; story 7.4). Each is played through the engine on the pack's
// own fight 20 with the starter at stone, once with the piece in the kit and once without, the same seed both times.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { clauses, createLog, encSim, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fightId } from "../content/fights.ts";
import { foeId } from "../content/foes.ts";
import type { Piece } from "../content/kit.ts";
import { KIT, KIT_FLAGS } from "../content/kit.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const STONE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));

/** Fight `n` of the pack with the starter at stone, the kit holding `pieces`. */
function fight(n: number, pieces: readonly Piece[], runSeed = 7): GameState {
  return encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: STONE, relics: [], flags: pieces.map((p) => KIT[p]), hp: 70 }, runSeed);
}

function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

/** Ends the turn laying nothing. */
const pass = (s: GameState): GameState => act(s, `endTurn:${payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }))}`);

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** Picks laid on the course's first blocks, as many as are in hand, up to four (every place's course holds four). */
function picksLaid(s: GameState): string {
  const picks = enc(s).piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId("pick"));
  return `endTurn:${picks.slice(0, 4).map((u, i) => `${u}@${i}`).join(",")}`;
}

describe("promise 17: each keeper's thing takes one thing off the King's side", () => {
  it("promise 17: the menders' bucket (dew): his menders stop patching the King", () => {
    // The King 50 below his health: his menders mend him the simulation's 12 at his first blow, and nothing with the bucket.
    const mended = (pieces: readonly Piece[]) => {
      const s = fight(20, pieces);
      enc(s).enemies[0]!.hp -= 50;
      return enc(pass(s)).enemies[0]!.hp - enc(s).enemies[0]!.hp;
    };
    expect([mended(["warmth"]), mended(["warmth", "dew"])]).toEqual([12, 0]);
  });

  it("promise 17: the horn (song): the King's call brings none of his folk", () => {
    const folk = (pieces: readonly Piece[]) => enc(pass(pass(fight(20, pieces)))).enemies.filter((e) => e.enemy === foeId("household")).length;
    // Turn 1 is his first blow (the shield keeps Wren whole for the count); turn 2 is his call.
    expect([folk(["warmth"]), folk(["warmth", "song"])]).toEqual([1, 0]);
  });

  it("promise 17: the lamp-thief's sack (colour): every foe of the last fight is lit as if a lampstone stood, and it takes no block", () => {
    const hidden = (pieces: readonly Piece[]) => {
      const v = observe(game, fight(20, pieces)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return v.enemies.map((e) => e.intentHidden === true);
    };
    // The Old Country's dark hides an unlit foe's intent (2.11); with the sack the King's shows, and nothing was laid.
    expect([hidden([]), hidden(["colour"])]).toEqual([[true], [false]]);
    // No block went to it: the course's blocks are the same with colour and without. T5 r9 (looker-first-timer F3): the
    // first hand deals no light into a fight the sack lights, so the hands, and the rows of them, may differ; the blocks
    // were the rows' measure of a block taken.
    const blocks = (pieces: readonly Piece[]) => {
      const v = observe(game, fight(20, pieces)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return JSON.stringify((v.mech?.["course"] as { blocks?: unknown } | undefined)?.blocks);
    };
    expect(blocks(["colour"])).toEqual(blocks([]));
    expect(blocks([])).toMatch(/"free":true/);
  });

  it("promise 17: the shield-bearer's shield (warmth): the King's first blow does nothing", () => {
    const lost = (pieces: readonly Piece[]) => {
      const s = fight(20, pieces);
      return s.run.hp - pass(s).run.hp;
    };
    expect(lost(["warmth"])).toBe(0);
    expect(lost([])).toBeGreaterThan(0);
  });
});

describe("the kit in a run, on the chassis's board", () => {
  it("each of four Old Country fights gives its piece as it closes, won by clearing the room", () => {
    const picks = Array.from({ length: 10 }, () => ({ card: kindId("pick"), upgraded: true }));
    for (const f of FIGHTS.filter((x) => x.gives !== undefined)) {
      const s = encounterState(game, { caseId: fightId(f.n), difficulty: "regular", soured: false, deck: picks, relics: [], flags: [], hp: 70 }, 7);
      // Every foe at 1 health: each Pick laid fells the front one, so one Work clears the room.
      for (const e of enc(s).enemies) e.hp = 1;
      const after = act(s, picksLaid(s));
      expect(after.run.lastEncounter?.result).toBe("victory");
      expect(after.run.flags).toEqual([KIT[f.gives!]]);
    }
  });
});

// T4 round 3 (story 7.4; LN34): a keeper's thing is said by its name, and each move of the King that a thing takes off
// says which thing does it. The pieces were "Dew, a piece of the morning" and the move read "19 damage twice, unless the
// kit holds warmth: Stowe's first blow does nothing and mends 12, ...".
describe("the keepers' things in the King's words", () => {
  const tc = { game, combat: null, voice: "it" as const };
  const king = game.content.enemies[foeId("stowe")]!;
  const said = (name: string) => clauses(tc, king.pattern.actions.find((a) => a.name === name)!.effect);

  it("each piece has its keeper's name, and a meaning a person would say", () => {
    expect(KIT_FLAGS.map((f) => [f.id, f.name])).toEqual([
      [KIT.dew, "The menders' bucket"],
      [KIT.song, "The horn"],
      [KIT.colour, "The lamp-thief's sack"],
      [KIT.warmth, "The shield-bearer's shield"],
    ]);
    // One sentence a clause can carry, which says more than the name (the narration says the name, then this).
    for (const f of KIT_FLAGS) {
      expect(f.meaning).toMatch(/^You have the [^.:]+\.$/);
      expect(f.meaning.toLowerCase()).not.toBe(`you have ${f.name!.toLowerCase()}.`);
    }
  });

  it("each of the King's moves says the thing that takes its part off, by name", () => {
    const bucket = "mends 12, unless you have the bucket the King's menders patch him with";
    expect(said("Call Up His Folk")).toBe(`1 King's Folk arrives, unless you have the horn the King calls his folk with and ${bucket}`);
    expect(said("Blow")).toMatch(new RegExp(`^\\d+ damage twice, unless you have the shield that takes the King's first blow and ${bucket}$`));
    for (const a of king.pattern.actions) expect(clauses(tc, a.effect), a.name).not.toMatch(/kit holds|morning|Stowe|dew|song|colour|warmth/);
  });
});
