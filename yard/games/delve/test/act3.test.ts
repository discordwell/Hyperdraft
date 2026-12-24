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
import { createLog, encSim, legalAction, makeMap, newRun, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { ACT3_CASES, ACT3_ENEMIES, ACT3_FIGHTS, ACT3_PARTS, HALL_SENDS, KING, KINGS, PIECE_MARKS, act3FightId, act3FoeId } from "../content/act3/index.ts";
import type { Piece } from "../content/kit.ts";
import { KIT, PIECES } from "../content/kit.ts";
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
  // 2026-12-22, as asked: he acts from his first turn and his blows climb; none of his lands on turn one.
  it("without the kit he calls a Hall Miner on turn one and strikes on every turn after it; the whole kit takes one turn's blow more", () => {
    const bare = kingTurns([], 8);
    expect(bare[0]).toEqual({ lost: 0, called: true });
    for (const [i, t] of bare.slice(1).entries()) expect(t.lost, `turn ${i + 2}`).toBeGreaterThan(0);
    // The shield on his first blow and the horn on his call: two turns that raise him (boss.setup), then a blow each turn.
    const turns = kingTurns(PIECES, 8);
    expect(turns.slice(0, 2).map((t) => t.lost)).toEqual([0, 0]);
    for (const [i, t] of turns.slice(2).entries()) expect(t.lost, `turn ${i + 3}`).toBeGreaterThan(0);
  });

  it("his blows climb over his first four turns, and Rise each cycle makes his Great Blow land harder the second time", () => {
    const lost = kingTurns([], 8).map((t) => t.lost);
    expect(lost.slice(0, 4)).toEqual([...lost.slice(0, 4)].sort((a, z) => a - z));
    expect(new Set(lost.slice(0, 4)).size).toBe(4);
    // Turn 4 and turn 8 are his Great Blow, the cycle of four between them.
    expect(lost[7]).toBeGreaterThan(lost[3]!);
  });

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

describe("act three: the King's fight ends with him (ask A3-arrivals-long)", () => {
  it("his rank leaves the moment he falls, so the fight is won with a miner he called still standing", () => {
    // One of his turns alone, so one has come to him; then a Sledgehammer that strikes every foe fells him alone.
    const sledges = Array.from({ length: 10 }, () => ({ card: kindId("sledge"), upgraded: true }));
    let s = kingAlone([], sledges);
    s = pass(s);
    expect(count(s, RANK)).toBeGreaterThan(0);
    for (const e of enc(s).enemies) e.hp = e.enemy === THE_KING ? 1 : 1000;
    const sledge = enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId("sledge"))!;
    const after = act(s, `endTurn:${sledge.uid}@0`);
    expect(after.run.lastEncounter?.result).toBe("victory");
  });

  it("the Old Country's noise wakes Stone Hounds, and the King's fight his own rank, who leave with him", () => {
    for (const c of ACT3_CASES) expect((c.mech as { noise: { sends: string } }).noise.sends, c.name).toBe(act3FoeId(c.tier === "boss" ? HALL_SENDS.king : HALL_SENDS.plain));
  });
});

/** The pieces a road through an act-3 map meets, fewest and most, over every road from the first row to the boss. */
function piecesOnRoads(g: typeof game, seed: number): { readonly fewest: number; readonly most: number } {
  const st = newRun(g, { seed: seed as never, difficulty: "hard" });
  const opens = g.content.acts[2]!.coldOpens;
  const map = makeMap(g, { ...st.run, act: 3, coldOpen: opens[seed % opens.length]! }, 3);
  const gives = (id: CaseId | null): number => (id !== null && (g.content.cases[id]?.onClose ?? []).some((op) => op.op === "setFlag") ? 1 : 0);
  const byId = new Map(map.stops.map((x) => [x.id, x]));
  const memo = new Map<string, { fewest: number; most: number }>();
  const walk = (id: string): { fewest: number; most: number } => {
    const hit = memo.get(id);
    if (hit !== undefined) return hit;
    const stop = byId.get(id)!;
    const own = gives(stop.case);
    const next = stop.to.map(walk);
    const r = next.length === 0 ? { fewest: own, most: own } : { fewest: own + Math.min(...next.map((x) => x.fewest)), most: own + Math.max(...next.map((x) => x.most)) };
    memo.set(id, r);
    return r;
  };
  const starts = map.stops.filter((x) => x.row === 0).map((x) => walk(x.id));
  return { fewest: Math.min(...starts.map((x) => x.fewest)), most: Math.max(...starts.map((x) => x.most)) };
}

describe("act three: the kit is a road a player picks (LN54, story 7.4)", () => {
  it("four fights give a keeper's thing as they close, and each says which on its map stop before it is chosen", () => {
    const givers = ACT3_FIGHTS.filter((f) => f.gives !== undefined);
    expect(givers.map((f) => f.gives).sort()).toEqual([...PIECES].sort());
    // Two of the four lie behind a harder fight (LN325).
    expect(givers.filter((f) => f.kind === "elite").map((f) => f.gives).sort()).toEqual(["colour", "warmth"]);
    for (const f of givers) {
      const c = game.content.cases[act3FightId(f.n)]!;
      expect(c.onClose).toEqual([{ op: "setFlag", flag: KIT[f.gives!] }]);
      expect(c.marks).toEqual([PIECE_MARKS[f.gives!]]);
    }
    // No fight on the act's spine gives one, so no road is made to carry a piece.
    for (const id of [...ACT3_PARTS.coldOpens, ...ACT3_PARTS.middles, ACT3_PARTS.late, ...ACT3_PARTS.bosses]) expect(game.content.cases[id]!.onClose, id).toEqual([]);
  });

  it("on every map a road reaches the King holding at most one of the four, and on most a road holding two or more", () => {
    // Before act three, the middle fight every road runs through gave the horn and the act's plain pool held two more:
    // on 120 of 300 maps every road held two or more, and on 260 a road held all four (LN54).
    const reads = Array.from({ length: 120 }, (_, i) => piecesOnRoads(game, 1_000_000 + i));
    expect(reads.filter((r) => r.fewest > 1)).toEqual([]);
    expect(reads.filter((r) => r.most >= 2).length).toBeGreaterThan(reads.length / 2);
  });
});

describe("act three's foes and fights", () => {
  const hits = (e: readonly unknown[]): boolean => e.some((op) => { const o = op as { op: string; then?: unknown[]; else?: unknown[] }; return o.op === "attack" || (o.op === "if" && (hits(o.then ?? []) || hits(o.else ?? []))); });
  const calls = (e: readonly unknown[]): number => e.reduce<number>((n, op) => { const o = op as { op: string; count?: number; then?: unknown[]; else?: unknown[] }; return n + (o.op === "summon" ? o.count ?? 0 : o.op === "if" ? Math.max(calls(o.then ?? []), calls(o.else ?? [])) : 0); }, 0);

  it("every move that hits says how, no other does, and no move calls two at once (B5.13-summons)", () => {
    for (const e of ACT3_ENEMIES)
      for (const a of e.pattern.actions) {
        // The King's house comes near with a foot down on Hard alone.
        expect(a.how !== undefined, `${e.name}: ${a.name}`).toBe(hits(a.effect) || hits(a.hardEffect ?? a.effect));
        expect(calls(a.effect), `${e.name}: ${a.name}`).toBeLessThanOrEqual(1);
      }
  });

  it("every boss and elite move asks something of the player: a hit, or someone called in (B5.24-boss-acts)", () => {
    for (const e of ACT3_ENEMIES.filter((x) => x.role === "boss" || x.role === "elite"))
      // The King's opening Call the Rows has no blow (2026-12-22, as asked): his own rule asks on it, a card and its block, and a Hall Miner come.
      // His house strikes nobody either as it comes nearer.
      for (const a of e.pattern.actions.filter((x) => !(KINGS.includes(e.id) && x.id === e.pattern.opener[0]))) expect(hits(a.effect) || calls(a.effect) > 0, `${e.name}: ${a.name}`).toBe(true);
  });

  // As asked on 2026-12-22, for these two and for Shell and Eel only: a strong row felled the first and met the second alone.
  it("a fight of more than one wave brings its second when the room is cleared, but for Stone Hounds by turn two and Miner, Hound and Mender by turn three, on Hard by turn two, and on Hard A Dry Fountain and The King's Gate by turn three", () => {
    const by: Readonly<Record<string, number>> = { "Stone Hounds": 2, "Miner, Hound and Mender": 3 };
    const hardBy: Readonly<Record<string, number>> = { "Miner, Hound and Mender": 2, "A Dry Fountain": 3, "The King's Gate": 3 };
    for (const c of ACT3_CASES) for (const w of c.waves) expect([w.turn, w.hardTurn], c.name).toEqual([by[c.name] ?? null, hardBy[c.name]]);
  });

  it("the act has three cold opens, two middle fights of which a run meets one, a late fight no higher than the row before the bunk, four plain fights and two elites", () => {
    expect(game.content.acts[2]!.coldOpens).toEqual(ACT3_PARTS.coldOpens);
    expect(ACT3_PARTS.coldOpens).toHaveLength(3);
    expect(ACT3_PARTS.middles).toHaveLength(2);
    expect(ACT3_PARTS.pool).toHaveLength(4);
    expect(ACT3_PARTS.elites).toHaveLength(2);
    expect(game.content.map?.caseRows?.[ACT3_PARTS.late]).toBe(4);
  });
});
