// Act 3, the Old Country, as the author of act three wrote it (stage A4; content/act3/). Each rule of the act is played
// through the engine on the pack, which joins it (content/act3/act.ts). Four are regression tests for defects the act
// had:
// - the King idled (ask T5-king-idles; LN45, LN54, LN74): with the whole kit his opener and his call did nothing, so a
//   Wren who laid nothing lost no health to him on his first two turns;
// - his fight ran on after he fell (ask A3-arrivals-long): the miners he called stayed and had to be cleared;
// - every run reached him holding the kit (LN54): the act's middle fight, which every road runs through, gave the horn;
// - a cold open cost more than the act's harder fights (L7): Lamp-eaters brought its two Lamp-eaters together
//   (act3.soak.test.ts, since it plays 24 whole fights with the searching player).

import { describe, expect, it } from "vitest";
import type { CaseId, EnemyId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { ACT3_ENEMIES, KING, KINGS, act3FightId, act3FoeId } from "../content/act3/index.ts";
import type { Piece } from "../content/kit.ts";
import { KIT } from "../content/kit.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const game = pack;
const KING_FIGHT = act3FightId(20);
const THE_KING = act3FoeId("stowe");
const RANK = act3FoeId("hallminer");

const STONE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));

/** A fight of the act with `deck` at stone, the kit holding `pieces`, Wren at `hp`. */
function fight(caseId: CaseId, pieces: readonly Piece[], hp = 70, deck = STONE, runSeed = 7): GameState {
  return encounterState(game, { caseId, difficulty: "regular", soured: false, deck, relics: [], flags: pieces.map((p) => KIT[p]), hp }, runSeed);
}

function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** Ends the turn laying nothing. */
const pass = (s: GameState): GameState => act(s, `endTurn:${payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }))}`);

const count = (s: GameState, id: EnemyId): number => enc(s).enemies.filter((e) => e.enemy === id).length;

/** The King alone: his rank taken off the board, so what Wren loses is his. */
function kingAlone(pieces: readonly Piece[], deck = STONE): GameState {
  const s = fight(KING_FIGHT, pieces, 2000, deck);
  const e = enc(s);
  e.enemies = e.enemies.filter((x) => x.enemy === THE_KING);
  return s;
}

/** Each of the King's first `turns` turns, Wren laying nothing: the health she lost and whether one of his rank came. */
function kingTurns(pieces: readonly Piece[], turns: number): { readonly lost: number; readonly called: boolean }[] {
  let s = kingAlone(pieces);
  const out: { lost: number; called: boolean }[] = [];
  for (let t = 0; t < turns; t++) {
    const before = s.run.hp;
    s = pass(s);
    const called = count(s, RANK) > 0;
    out.push({ lost: before - s.run.hp, called });
    // Take his rank off again, so the next turn's loss is his alone and his call is read afresh.
    const e = enc(s);
    e.enemies = e.enemies.filter((x) => x.enemy === THE_KING);
  }
  return out;
}

describe("act three: the King threatens on his own turns (ask T5-king-idles; LN45, LN54, LN74)", () => {

  it("each keeper's thing takes one part off a turn, never a whole turn (story 7.4)", () => {
    // The shield: his first blow, on his second turn, lands on it; one still comes to carry for him.
    const opener = (pieces: readonly Piece[]) => kingTurns(pieces, 1)[0]!;
    expect(kingTurns([], 2)[1]!.lost).toBeGreaterThan(0);
    expect(kingTurns(["warmth"], 2)[1]).toEqual({ lost: 0, called: true });
    // The horn: nobody comes, though he stands with none to carry for him, and he still strikes.
    expect([opener([]).called, opener(["song"]).called]).toEqual([true, false]);
    expect(kingTurns(["song"], 5)[4]).toEqual({ lost: expect.any(Number), called: false });
    expect(kingTurns(["song"], 5)[4]!.lost).toBeGreaterThan(0);
    // The bucket: nobody patches him.
    const mended = (pieces: readonly Piece[]) => {
      const s = kingAlone(pieces);
      enc(s).enemies[0]!.hp -= 100;
      // The Hall Miner who comes stands in front of him.
      const hp = (at: GameState) => enc(at).enemies.find((e) => e.enemy === THE_KING)!.hp;
      return hp(pass(s)) - hp(s);
    };
    expect([mended([]), mended(["dew"])]).toEqual([KING.mends, 0]);
    // The sack: every foe of his fight is lit, where the Old Country's dark hides what each is about to do.
    const hidden = (pieces: readonly Piece[]) => {
      const v = observe(game, fight(KING_FIGHT, pieces)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return v.enemies.every((e) => e.intentHidden === true);
    };
    expect([hidden([]), hidden(["colour"])]).toEqual([true, false]);
  });
});

describe("act three's foes and fights", () => {
  const hits = (e: readonly unknown[]): boolean => e.some((op) => { const o = op as { op: string; then?: unknown[]; else?: unknown[] }; return o.op === "attack" || (o.op === "if" && (hits(o.then ?? []) || hits(o.else ?? []))); });
  const calls = (e: readonly unknown[]): number => e.reduce<number>((n, op) => { const o = op as { op: string; count?: number; then?: unknown[]; else?: unknown[] }; return n + (o.op === "summon" ? o.count ?? 0 : o.op === "if" ? Math.max(calls(o.then ?? []), calls(o.else ?? [])) : 0); }, 0);

  it("every boss and elite move asks something of the player: a hit, or someone called in (B5.24-boss-acts)", () => {
    for (const e of ACT3_ENEMIES.filter((x) => x.role === "boss" || x.role === "elite"))
      // The King's opening Call the Rows has no blow (2026-12-22, as asked): his own rule asks on it, a card and its block, and a Hall Miner come.
      // His house strikes nobody either as it comes nearer.
      for (const a of e.pattern.actions.filter((x) => !(KINGS.includes(e.id) && x.id === e.pattern.opener[0]))) expect(hits(a.effect) || calls(a.effect) > 0, `${e.name}: ${a.name}`).toBe(true);
  });
});
