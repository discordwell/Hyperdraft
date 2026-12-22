// Act 3, the Old Country, as the author of act three wrote it (stage A4; content/act3/). Each rule of the act is played
// through the engine on the pack, which joins it (content/act3/act.ts). Four are regression tests for defects the act
// had:
// - the King idled (ask T5-king-idles; LN45, LN54, LN74): with the whole kit his opener and his call did nothing, so a
//   Wren who laid nothing lost no health to him on his first two turns;
// - his fight ran on after he fell (ask A3-arrivals-long): the miners he called stayed and had to be cleared;
// - every run reached him holding the kit (LN54): the act's middle fight, which every road runs through, gave the horn;
// - its cold open Lamp-eaters cost more health than either harder fight (L7; the A4 fixer).

import { describe, expect, it } from "vitest";
import type { CaseId, EnemyId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, makeMap, newRun, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, playFight } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { ACT3_CASES, ACT3_ENEMIES, ACT3_FIGHTS, ACT3_PARTS, HALL_SENDS, KING, PIECE_MARKS, act3FightId, act3FoeId } from "../content/act3/index.ts";
import type { Piece } from "../content/kit.ts";
import { KIT, PIECES } from "../content/kit.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { fightStart } from "../players/record.ts";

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
function kingAlone(pieces: readonly Piece[]): GameState {
  const s = fight(KING_FIGHT, pieces, 2000);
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
  it("holding the whole kit, from his second turn every turn of his takes health from a Wren who lays nothing", () => {
    // His first turn, the shield on his first blow and the horn on his call, raises him for his second (boss.setup).
    const turns = kingTurns(PIECES, 8);
    for (const [i, t] of turns.slice(1).entries()) expect(t.lost, `turn ${i + 2}`).toBeGreaterThan(0);
    // Without the kit his first turn strikes and calls as well.
    expect(kingTurns([], 1)[0]!.lost).toBeGreaterThan(0);
    expect(kingTurns([], 1)[0]!.called).toBe(true);
  });

  it("his hits grow as the fight goes on: Rise each cycle, so his Great Blow lands harder the second time", () => {
    const turns = kingTurns(PIECES, 6);
    // Turn 2 and turn 6 are his Great Blow, the cycle of four between them.
    expect(turns[5]!.lost).toBeGreaterThan(turns[1]!.lost);
  });

  it("each keeper's thing takes one part off a turn, never a whole turn (story 7.4)", () => {
    // The shield: his first blow lands on it; his opener still calls.
    const opener = (pieces: readonly Piece[]) => kingTurns(pieces, 1)[0]!;
    expect(opener([]).lost).toBeGreaterThan(0);
    expect(opener(["warmth"])).toEqual({ lost: 0, called: true });
    // The horn: nobody answers his call. His opener calls one more onto the rank he stands behind, unless the kit holds
    // the horn, and his Call a Miner still strikes past the walls.
    const rank = (pieces: readonly Piece[]) => count(pass(fight(KING_FIGHT, pieces, 2000)), RANK);
    expect(rank([])).toBe(KING.rankAtStart + 1);
    expect(rank(["song"])).toBe(KING.rankAtStart);
    expect(kingTurns(["song"], 5)[4]).toEqual({ lost: expect.any(Number), called: false });
    expect(kingTurns(["song"], 5)[4]!.lost).toBeGreaterThan(0);
    // The bucket: nobody patches him.
    const mended = (pieces: readonly Piece[]) => {
      const s = kingAlone(pieces);
      enc(s).enemies[0]!.hp -= 100;
      return enc(pass(s)).enemies[0]!.hp - enc(s).enemies[0]!.hp;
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
  it("his rank leaves the moment he falls, so the fight is won with miners he called still standing", () => {
    // Two of his turns, so his call has brought one more; then a Sledge that strikes every foe fells him alone.
    const sledges = Array.from({ length: 10 }, () => ({ card: kindId("sledge"), upgraded: true }));
    let s = fight(KING_FIGHT, [], 2000, sledges);
    s = pass(pass(s));
    expect(count(s, RANK)).toBeGreaterThan(KING.rankAtStart);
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
    for (const id of [...ACT3_PARTS.coldOpens, ACT3_PARTS.middle, ACT3_PARTS.late, ACT3_PARTS.boss]) expect(game.content.cases[id]!.onClose, id).toEqual([]);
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
        expect(a.how !== undefined, `${e.name}: ${a.name}`).toBe(hits(a.effect));
        expect(calls(a.effect), `${e.name}: ${a.name}`).toBeLessThanOrEqual(1);
      }
  });

  it("every boss and elite move asks something of the player: a hit, or someone called in (B5.24-boss-acts)", () => {
    for (const e of ACT3_ENEMIES.filter((x) => x.role === "boss" || x.role === "elite"))
      for (const a of e.pattern.actions) expect(hits(a.effect) || calls(a.effect) > 0, `${e.name}: ${a.name}`).toBe(true);
  });

  it("a fight of more than one wave brings its second when the room is cleared, never on a turn of its own", () => {
    for (const c of ACT3_CASES) for (const w of c.waves) expect(w.turn, c.name).toBeNull();
  });

  it("the act has three cold opens, a middle fight, a late fight no higher than the row before the bunk, four plain fights and two elites", () => {
    expect(game.content.acts[2]!.coldOpens).toEqual(ACT3_PARTS.coldOpens);
    expect(ACT3_PARTS.coldOpens).toHaveLength(3);
    expect(ACT3_PARTS.pool).toHaveLength(4);
    expect(ACT3_PARTS.elites).toHaveLength(2);
    expect(game.content.map?.caseRows?.[ACT3_PARTS.late]).toBe(4);
  });
});

// Regression (A4 r1, the fixer; L7: one unlucky ordinary fight does not end a healthy run). Lamp-eaters, a cold open
// every road may meet first in the Old Country, brought its two Lamp-eaters together, and every hit of theirs passes the
// walls. From the decks the reference player brought into act three it cost more health than either of the act's harder
// fights, and ended 2 runs of 16 that came in at 67 health. It brings them in order.
describe("act three: its cold open costs less than its harder fights (L7)", () => {
  /** Four decks the reference player (T2 with the run policy) brought into act three on Hard dev seeds, each card at its tier. */
  const DECKS: readonly string[] = [
    "pick@2 pick@2 pick@2 mattock@3 chisel@2 brace@1 brace@1 brace@1 wall@2 fold@1 wall@1 drive@1 gatepost@1 edgeonedge@1 glowworm@1 getbehind@1 wall@1 hatchet@1 tailings@1 turf@1 kit@1",
    "pick@3 pick@3 pick@3 mattock@3 chisel@3 brace@1 brace@1 brace@1 wall@2 lamp@1 fold@2 tailings@1 gatepost@1 guide@1 hatchet@1 wedge@1 kit@1 prop@1 wall@1 hatchet@1 adze@1 landslide@1",
    "pick@3 pick@3 pick@3 mattock@3 chisel@3 brace@1 brace@1 brace@1 wall@3 lamp@1 fold@1 wall@1 hurdle@1 prop@1 capstone@1 fold@1 prop@1 wall@1 spit@1 hone@1 cairn@2 gap@1",
    "pick@3 pick@3 mattock@3 chisel@3 brace@1 brace@1 brace@1 wall@2 fold@1 tailings@1 wall@1 fold@1 weakspot@1 landslide@1 hail@1 breakguard@1 fold@1 fold@1 featherplug@1",
  ];
  const deckOf = (d: string) => d.split(" ").map((c) => { const [k, t] = c.split("@"); return { card: kindId(k as KindKey), tier: Number(t) }; });

  /** The health T2 loses to a fight on Hard, over every deck and two seeds, coming in at 68 of 70; a fight lost costs all 68. */
  const lost = (caseId: CaseId): number => {
    const bot = makeBot(game, { bot: "t2", t2: { beam: 4 } });
    let sum = 0;
    for (const d of DECKS)
      for (const seed of [1, 2]) {
        const r = playFight(game, fightStart(game, { caseId, seed, deck: deckOf(d), hp: 68, maxHp: 70, mech: null, difficulty: "hard" }), bot);
        sum += r.won ? 68 - r.hpEnd : 68;
      }
    return sum;
  };

  it("from the same decks, T2 loses less health at Lamp-eaters than at the Lamp-thief or at the Shield-bearer", () => {
    const eaters = lost(act3FightId(17));
    for (const elite of ACT3_PARTS.elites) expect(eaters, game.content.cases[elite]!.name).toBeLessThan(lost(elite));
  }, 120_000);
});
