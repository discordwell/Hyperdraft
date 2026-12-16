// The parties on the line (unit line-foes; synthesis 4, 4.1, 13.4; LN273): each word a foe says to the line and each
// hit word, played through the engine on a test foe that says it every turn (`helpers/foes.ts`, over line-turn's
// fixture), with the plan's promises 22 (the line's half), 26 (its closing) and 30, and the breaks each example catches.

import { describe, expect, it } from "vitest";
import type { EncSim, EncounterView, EnemyUid, EnemyView, EventBlock, Game, GameEvent, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { changeStacks, cloneState, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STATUS } from "../content/keys.ts";
import { lineEnemyOp, lineHitWords, settleFoes, STRONGBOX } from "../mechanics/line/foes.ts";
import { lineAfterHit, lineBeforeBlock } from "../mechanics/line/ride.ts";
import { line } from "../mechanics/line/index.ts";
import { bringBailiff, debtTurnStart } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { debtOf, lineOf } from "../mechanics/state.ts";
import type { DebtRun, DebtState, LineState, LineTrick } from "../mechanics/types.ts";
import { HIT_FLAGS, LINE, LINE_FOE_EVS } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { fixture, foesOn, handUid, plantHand, withLine } from "./helpers/fixture.ts";
import type { TestFoe } from "./helpers/foes.ts";
import { fightDef, testFight, testFoe, withFights, withTestFoes } from "./helpers/foes.ts";

const G = withTestFoes(fixture);
/** The tests' deck: every card a test plants in a hand, enough of each. */
const DECK: readonly CardKey[] = ["ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "boardslide", "boardslide", "boardslide", "kickflip", "tail_grab"];

/** A fresh fight against a test foe (or a pair: `rope_pair`). */
const start = (name: string, deck: readonly CardKey[] = DECK, game: Game = G, gold = 99): GameState => fightOf(game, testFight(name), deck, { gold });

/** Plays these cards from a planted hand, in order (energy enough for all). */
function plays(game: Game, s: GameState, keys: readonly CardKey[]): GameState {
  let out = plantHand(game, s, keys);
  for (const k of keys) out = play(game, out, handUid(game, out, k)).state;
  return out;
}

const keys = (l: LineState): string[] => l.tricks.map((t) => t.key);
const trick = (key: string, adds: number, uid = 0): LineTrick => ({ uid, key, tier: 0, kind: null, adds });

/** The foes as the screen shows them. */
function foeViews(game: Game, s: GameState): readonly EnemyView[] {
  const o = observe(game, s);
  return o.screen.view === "encounter" ? o.screen.enemies : [];
}

/** The state's fight in their turn, for a word said straight to the line. */
function theirTurn(game: Game, s: GameState): { readonly es: ReturnType<typeof read>; readonly l: LineState } {
  const es = read(game, s);
  es.enc.phase = "enemy";
  return { es, l: lineOf(es)! };
}

describe("the parties' words to the line", () => {
  it("every word and every hit word has a clause of its own, and a word the line does not know is refused", () => {
    for (const ev of LINE_FOE_EVS) {
      const t = lineEnemyOp.text(ev, 2);
      expect(t, ev).toMatch(/^[a-z]/);
      expect(t, ev).not.toMatch(/undefined|NaN/);
    }
    expect(new Set(LINE_FOE_EVS.map((ev) => lineEnemyOp.text(ev, 2))).size).toBe(LINE_FOE_EVS.length);
    for (const f of HIT_FLAGS) expect(lineHitWords(G, f), f).toMatch(/^[a-z]/);
    expect(lineHitWords(G, "example")).toContain("costs 8 more");
    expect(lineHitWords(G, "reach")).toBeNull();
    expect(() => lineEnemyOp.text("dance", 1)).toThrow(/no words/);
    const { es, l } = theirTurn(G, start("polish"));
    expect(() => lineEnemyOp.apply(es, l, "dance", 1, null)).toThrow(/no foe's word/);
  });

  it("polish takes the last trick off a riding line, and a heave the last two; a line left with none starts again", () => {
    let s = plays(G, start("polish"), ["ollie", "boardslide", "kickflip", "brace"]);
    s = endTurn(G, s, "ride").state;
    expect(keys(lineIn(G, s))).toEqual(["ollie", "boardslide"]);

    let h = plays(G, start("heave"), ["ollie", "boardslide", "kickflip", "brace"]);
    h = endTurn(G, h, "ride").state;
    expect(keys(lineIn(G, h))).toEqual(["ollie"]);

    // Two tricks heaved off a line of two: an empty line, its Ridden and closing in gone with them.
    let e = plays(G, start("heave"), ["ollie", "boardslide", "brace"]);
    e = endTurn(G, e, "ride").state;
    const l = lineIn(G, e);
    expect([l.tricks.length, l.ridden, l.half]).toEqual([0, 0, 0]);
    expect(read(G, e).enc.enemies.map((x) => (x.statuses as Record<string, number>)[STATUS.closing] ?? 0)).toEqual([0]);
  });

  it("the net falls on a riding line of its mark or more, Hold or none, and a line under the mark rides on", () => {
    let under = plays(G, start("mark"), ["ollie", "brace", "brace"]);
    under = endTurn(G, under, "ride").state;
    expect(lineIn(G, under).tricks.length).toBe(1);
    expect((observe(G, cloneState(under)).screen as EncounterView).mech![LINE] as unknown as { net: number }).toMatchObject({ net: 10 });

    let over = plays(G, start("mark"), ["ollie", "ollie", "brace", "brace"]);
    over = edit(G, over, (es) => {
      lineOf(es)!.hold = 1;
    });
    const r = endTurn(G, over, "ride");
    expect(lineIn(G, r.state).tricks.length).toBe(0);
    expect(lineIn(G, r.state).bails).toBe(1);
    expect(mechEvents(r.events).some((m) => m.ev === "bailed" && m.n === 12)).toBe(true);
  });

  it("the fee takes coin for a riding line only, and never more than she has", () => {
    const ride = endTurn(G, plays(G, start("fee"), ["ollie", "brace", "brace"]), "ride").state;
    expect(ride.run.gold).toBe(99 - 8);
    const foe = foesOn(G, start("fee"))[0]!;
    const landed = endTurn(G, plays(G, start("fee"), ["ollie", "brace", "brace"]), `land:${foe}`).state;
    expect(landed.run.gold).toBe(99);
    const poor = endTurn(G, plays(G, start("fee", DECK, G, 3), ["ollie", "brace", "brace"]), "ride").state;
    expect(poor.run.gold).toBe(0);
  });

  it("sand takes from her next landing, and the landing spends it", () => {
    let s = endTurn(G, start("sand"), "").state;
    expect(lineIn(G, s).sand).toBe(6);
    s = plays(G, s, ["ollie", "ollie"]);
    const foe = foesOn(G, s)[0]!;
    const r = endTurn(G, s, `land:${foe}`);
    expect(mechEvents(r.events).find((m) => m.ev === "landed")?.n).toBe(12 - 6);
  });

  it("a whistle: no riding next turn, and landing is still listed", () => {
    let s = endTurn(G, start("whistle"), "").state;
    expect(lineIn(G, s).whistled).toBe(true);
    s = plays(G, s, ["ollie"]);
    const foe = foesOn(G, s)[0]!;
    expect(legalAction(G, s, "endTurn:ride")).toBeNull();
    expect(legalAction(G, s, `endTurn:land:${foe}`)).not.toBeNull();
  });

  it("a squeeze hits more only while its foe has her grabbed, so a turn ended without landing on him costs her (the Cook's pot)", () => {
    const s = endTurn(G, start("squeeze"), "").state;
    const [squeezer] = foesOn(G, s) as [number];
    expect(lineIn(G, s).grabbedBy).toBe(squeezer);
    const held = endTurn(G, s, "").state;
    expect(s.run.hp - held.run.hp).toBe(4 + 6);
    const landed = endTurn(G, plays(G, s, ["ollie"]), `land:${squeezer}`).state;
    expect(s.run.hp - landed.run.hp).toBe(4);
    expect(lineEnemyOp.text("squeeze", 14)).toBe("hits 14 more if it has you grabbed");
  });

  it("a grab: no riding, a landing only on the grabber, and his fall frees her", () => {
    let s = endTurn(G, start("grab_pair"), "").state;
    const [grabber, dummy] = foesOn(G, s) as [number, number];
    expect(lineIn(G, s).grabbedBy).toBe(grabber);
    s = plays(G, s, ["ollie"]);
    expect(legalAction(G, s, "endTurn:ride")).toBeNull();
    expect(legalAction(G, s, `endTurn:land:${dummy}`)).toBeNull();
    expect(legalAction(G, s, `endTurn:land:${grabber}`)).not.toBeNull();
    // Felled by the landing: free, with the other foe to land on or to ride past.
    s = edit(G, s, (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    s = endTurn(G, s, `land:${grabber}`).state;
    expect(lineIn(G, s).grabbedBy).toBeNull();
    s = plays(G, s, ["ollie", "brace"]);
    expect(legalAction(G, s, "endTurn:ride")).not.toBeNull();
    // Felled by a card's damage or anything else in her turn: the grab is let go as her turn ends.
    const { es, l } = theirTurn(G, start("grab_pair"));
    l.grabbedBy = es.enc.enemies[0]!.uid;
    es.enc.enemies.splice(0, 1);
    settleFoes(es, l);
    expect(l.grabbedBy).toBeNull();
  });

  it("a seize holds the top trick of her discard pile until its Wright falls", () => {
    let s = plays(G, start("seize_pair"), ["ollie", "brace"]);
    const [wright, dummy] = foesOn(G, s) as [number, number];
    s = endTurn(G, s, `land:${dummy}`).state;
    const l = lineIn(G, s);
    expect(l.seized.length).toBe(1);
    expect(l.seized[0]!.by).toBe(wright);
    const held = l.seized[0]!.uid;
    expect(read(G, s).enc.piles.exhausted).toContain(held);
    expect(read(G, s).enc.piles.discard).not.toContain(held);
    s = edit(G, s, (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    s = endTurn(G, plays(G, s, ["ollie"]), `land:${wright}`).state;
    expect(lineIn(G, s).seized).toEqual([]);
    expect(read(G, s).enc.piles.discard).toContain(held);
    expect(read(G, s).enc.piles.exhausted).not.toContain(held);
  });

  it("penance hits 1 more for each trick of her turn just ended", () => {
    const foe = foesOn(G, start("penance"))[0]!;
    const three = endTurn(G, plays(G, start("penance"), ["ollie", "ollie", "ollie"]), `land:${foe}`).state;
    const none = endTurn(G, start("penance"), "").state;
    const max = G.content.economy.maxHp;
    expect(max - none.run.hp).toBe(3);
    expect(max - three.run.hp).toBe(3 + 3);
  });

  it("a load takes up to 10 coin into the strongbox, and its hits grow 1 for each 5, as its intent shows", () => {
    const s = endTurn(G, start("load"), "").state;
    expect(s.run.gold).toBe(89);
    const wagon = read(G, s).enc.enemies[0]!;
    expect((wagon.statuses as Record<string, number>)[STRONGBOX]).toBe(2);
    expect(foeViews(G, s)[0]?.intent?.parts.find((p) => p.part === "hit")).toMatchObject({ perHit: 4 + 2 });
    const hp = s.run.hp;
    expect(hp - endTurn(G, s, "").state.run.hp).toBe(6);
    const poor = endTurn(G, start("load", DECK, G, 7), "").state;
    expect([poor.run.gold, (read(G, poor).enc.enemies[0]!.statuses as Record<string, number>)[STRONGBOX]]).toEqual([0, 1]);
  });

  it("the Forewarned's intent is hidden on a turn her line rode into, and a landing shows it again", () => {
    const shown = (s: GameState): boolean => foeViews(G, s)[0]?.intentHidden !== true;
    let s = start("seer");
    expect(shown(s)).toBe(true);
    s = endTurn(G, plays(G, s, ["ollie", "brace", "brace", "brace"]), "ride").state;
    expect(lineIn(G, s).tricks.length).toBe(1);
    expect(shown(s)).toBe(false);
    const foe = foesOn(G, s)[0]!;
    s = endTurn(G, plays(G, s, ["ollie"]), `land:${foe}`).state;
    expect(shown(s)).toBe(true);
  });
});

describe("the hit words do what their words say", () => {
  it("loot takes as much coin as passes her Block", () => {
    const { es } = theirTurn(G, start("loot"));
    es.enc.player.block = 2;
    const hit = { amount: 5, attack: true, flags: ["loot"], source: { src: "enemy", enemy: es.enc.enemies[0]!.uid } } as const;
    // The line's step reads what passes her Block before Block, and takes the coin once the hit has landed (T5 r2, S2).
    const meet = (h: typeof hit | { readonly amount: 5; readonly attack: true; readonly flags: readonly string[]; readonly source: typeof hit.source }) => {
      const s = lineOf(es)!;
      lineBeforeBlock(es, s, h);
      lineAfterHit(es, s, h);
    };
    meet(hit);
    expect(es.run.gold).toBe(99 - 3);
    meet({ ...hit, flags: [] });
    expect(es.run.gold).toBe(99 - 3);
    es.enc.player.block = 9;
    meet(hit);
    expect(es.run.gold).toBe(99 - 3);
  });

  it("loot, through the engine: a Levy's hit past her Block takes that much coin", () => {
    const bare = endTurn(G, start("loot"), "").state;
    expect(bare.run.gold).toBe(99 - 5);
    const covered = endTurn(G, plays(G, start("loot"), ["brace"]), "").state;
    expect(covered.run.gold).toBe(99);
  });

  it("the cue bails a riding line through Block, and Hold saves it", () => {
    const bailed = endTurn(G, plays(G, start("cue"), ["ollie", "brace", "brace"]), "ride").state;
    expect(lineIn(G, bailed).tricks.length).toBe(0);
    const held = endTurn(G, plays(G, start("cue"), ["tail_grab", "brace", "brace"]), "ride").state;
    expect(lineIn(G, held).tricks.length).toBe(1);
  });

  it("a bail in front of a Provost's example costs 8 more", () => {
    const max = G.content.economy.maxHp;
    const bailed = endTurn(G, plays(G, start("example"), ["ollie"]), "ride").state;
    expect(lineIn(G, bailed).bails).toBe(1);
    expect(max - bailed.run.hp).toBe(9 + 2 + 8);
  });
});

describe("promise 26: the spot", () => {
  /** A grind's number as it joins the line now. */
  const grindAdds = (s: GameState): number => {
    const after = plays(G, s, ["boardslide"]);
    return lineIn(G, after).tricks.at(-1)!.adds;
  };

  it("promise 26: a grind at a rail adds 2 more while the spot is open; an Attendant's rope closes it until he falls, and the Teeming eat it for the fight", () => {
    let s = start("rope_pair");
    const [roper, dummy] = foesOn(G, s) as [number, number];
    expect(grindAdds(s)).toBe(3 + 2);
    s = endTurn(G, s, "").state;
    let l = lineIn(G, s);
    expect([l.roped, l.spot.open, l.spot.ropedBy]).toEqual([true, false, roper]);
    // Roped: no grind this turn; the rest of the hand plays.
    const hand = plantHand(G, s, ["boardslide", "ollie"]);
    expect(legalAction(G, hand, `play:${handUid(G, hand, "boardslide")}`)).toBeNull();
    // Felled: the spot opens, and the next grind adds 2 more again.
    s = edit(G, s, (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    s = endTurn(G, plays(G, s, ["ollie"]), `land:${roper}`).state;
    l = lineIn(G, s);
    expect([l.roped, l.spot.open, l.spot.ropedBy]).toEqual([false, true, null]);
    expect(grindAdds(s)).toBe(5);
    expect(foesOn(G, s)).toEqual([dummy]);

    let e = endTurn(G, start("eat_pair"), "").state;
    expect(lineIn(G, e).spot.open).toBe(false);
    const eater = foesOn(G, e)[0]!;
    e = edit(G, e, (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    e = endTurn(G, plays(G, e, ["ollie"]), `land:${eater}`).state;
    expect(lineIn(G, e).spot.open).toBe(false);
    expect(grindAdds(e)).toBe(3);
    // A rope on an eaten spot does not open it when the roper falls.
    const { es, l: eaten } = theirTurn(G, start("rope"));
    lineEnemyOp.apply(es, eaten, "eat", 1, null);
    lineEnemyOp.apply(es, eaten, "rope", 1, es.enc.enemies[0]!.uid);
    expect([eaten.spot.open, eaten.spot.ropedBy]).toEqual([false, null]);
  });
});

// ---- promise 22: every driven state ends --------------------------------------------------------------------------

/** A fight that goes on past this many turns of hers has not ended. */
const TURN_LIMIT = 40;

type End = "victory" | "loss" | "not ended" | "stuck";

/** Plays a fight to its end, or to the turn limit, by the searching player. */
function playOut(game: Game, start0: GameState): End {
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  let s = start0;
  while (s.screen.screen === "encounter" && s.screen.enc.turn <= TURN_LIMIT) {
    let key: string;
    try {
      key = bot.decide(observe(game, s), publicModel(game, s)).key;
    } catch {
      return "stuck";
    }
    const l = legalAction(game, s, key);
    if (l === null) return "stuck";
    const r = step(game, s, l.action);
    if (!r.ok) return "stuck";
    s = r.state;
  }
  if (s.screen.screen === "encounter") return "not ended";
  return s.run.lastEncounter?.result === "victory" ? "victory" : "loss";
}

/** The line's half of promise 22's driven states: each foe says its word every turn, planted from the first. */
const DRIVEN: readonly { readonly state: string; readonly foe: TestFoe; readonly plant: (l: LineState, foe: number) => void }[] = [
  { state: "Grabbed every turn", foe: "grab", plant: (l, f) => void (l.grabbedBy = f) },
  { state: "Roped every turn", foe: "rope", plant: (l, f) => void ((l.roped = true), (l.spot.open = false), (l.spot.ropedBy = f)) },
  { state: "Whistled every turn", foe: "whistle", plant: (l) => void (l.whistled = true) },
  { state: "polish every turn", foe: "polish", plant: () => {} },
  { state: "a mending bite", foe: "bite", plant: () => {} },
  { state: "the net", foe: "mark", plant: () => {} },
  { state: "the heave", foe: "heave", plant: () => {} },
  { state: "the sand", foe: "sand", plant: (l) => void (l.sand = 6) },
];

const DRIVEN_DECK: readonly CardKey[] = ["ollie", "ollie", "ollie", "ollie", "brace", "brace", "boardslide", "kickflip", "tail_grab", "five_forty"];

/** Promise 22's example on a game: each driven state, planted and played by the searching player, and how it ended. */
function drivenEnds(game: Game): Record<string, End> {
  const out: Record<string, End> = {};
  for (const d of DRIVEN) {
    const s = edit(game, start(d.foe, DRIVEN_DECK, game), (es) => d.plant(lineOf(es)!, es.enc.enemies[0]!.uid));
    out[d.state] = playOut(game, s);
  }
  return out;
}

describe("promise 22: no fight is left that she can neither win nor lose", () => {
  it("promise 22: each driven state of the line (Grabbed, Roped and Whistled every turn, polish every turn, a mending bite, the net, the heave, the sand) ends in a win or a loss inside the turn limit", () => {
    const ends = drivenEnds(G);
    for (const [state, end] of Object.entries(ends)) expect(["victory", "loss"], state).toContain(end);
  }, 240_000);

  // The debt's half (the T4 verifier's finding 5, 2026-12-13: the page's row names eight driven states, and no test
  // planted the debt's three): a Bailiff standing from the first turn, Winded on every turn, and no energy on any turn.
  it("promise 22: each driven state of the debt (a Bailiff standing, Winded every turn, an empty energy every turn) ends in a win or a loss inside the turn limit", () => {
    const owingOne = (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: r.nextId, gift: null, from: "card" }], nextId: r.nextId + 1 });
    const fight = (game: Game, deck: readonly CardKey[] = DRIVEN_DECK) => fightOf(game, testFight("dummy"), deck, { debt: owingOne });
    const standing = edit(G, fight(G), (es) => void bringBailiff(es, debtOf(es)!, debtOf(es)!.owed[0]!.id));
    expect(read(G, standing).enc.enemies).toHaveLength(2);
    const winded: Game = { ...G, rules: { ...G.rules, mechanics: { ...G.rules.mechanics, risk: { ...debt, hooks: { ...debt.hooks, turnStart: (es: EncSim, s: DebtState) => (debtTurnStart(es, s), void (s.winded = true)) } } as unknown as Mechanic } } };
    const empty: Game = { ...G, content: { ...G.content, economy: { ...G.content.economy, energy: 0 } } };
    const ends: Record<string, End> = {
      "a Bailiff standing": playOut(G, standing),
      "Winded every turn": playOut(winded, fight(winded)),
      "an empty energy every turn": playOut(empty, fight(empty, [...DRIVEN_DECK, "heelflip", "heelflip"])),
    };
    for (const [state, end] of Object.entries(ends)) expect(["victory", "loss"], state).toContain(end);
  }, 240_000);

  it("break: Grabbed forbidding the landing as well, caught by promise 22 (and `fights.every-fight-ends`)", () => {
    const pay = line.endTurn!;
    const grabbed = (es: Parameters<typeof pay.menu>[0]): boolean => (lineOf(es)?.grabbedBy ?? null) !== null;
    const forbids: Mechanic<LineState> = {
      ...line,
      endTurn: {
        ...pay,
        menu: (es) => (grabbed(es) ? pay.menu(es).filter((p) => !p.startsWith("land:")) : pay.menu(es)),
        problem: (es, p) => (grabbed(es) && p.startsWith("land:") ? "Grabbed: no landing." : pay.problem(es, p)),
        search: { seeds: (es, all) => (grabbed(es) ? pay.search.seeds(es, all).filter((p) => !p.startsWith("land:")) : pay.search.seeds(es, all)) },
      },
    };
    const planted = withLine(forbids as unknown as Mechanic, G);
    const s = edit(planted, start("grab", DRIVEN_DECK, planted), (es) => void (lineOf(es)!.grabbedBy = es.enc.enemies[0]!.uid));
    expect(["victory", "loss"]).not.toContain(playOut(planted, s));
  }, 120_000);
});

// ---- promise 30: no hit grows unless its words say so ---------------------------------------------------------------

/** The first enemy's act in an enemy turn's events: the health she lost to it. */
function firstActLoss(events: readonly EventBlock[]): number {
  const acts: EventBlock[] = [];
  const walk = (xs: readonly LogEntry[]): void => {
    for (const x of xs) if ("block" in x) (x.block === "enemyAct" ? acts.push(x) : walk(x.children));
  };
  walk(events as unknown as LogEntry[]);
  const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
  return flat(acts[0]?.children ?? []).reduce((sum, e) => sum + (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 ? -e.delta : 0), 0);
}

/** A foe counts as a boss for promise 30 when its role says so. */
const isBoss = (game: Game, enemy: string): boolean => {
  const def = game.content.enemies[enemy as never];
  return def?.role === "boss" || (def?.mech?.["line"] as { role?: string } | undefined)?.role === "boss";
};

/**
 * Promise 30's example on a game: each foe alone, with no line, plays twelve acts; for each, the hit its intent shows
 * against the health it takes, and each act's hit each time it comes round. Returns what breaks the promise.
 */
function hitsAsSaid(game: Game): string[] {
  const enemies = Object.values(game.content.enemies).filter((e) => e !== undefined && !(e.mech?.["line"] as { role?: string } | undefined)?.role?.startsWith("bail"));
  const g = withFights(game, enemies.map((e) => fightDef(game, `p30_${e!.id}`, [e!.id], "floor")));
  const faults: string[] = [];
  for (const e of enemies) {
    const id = e!.id;
    let s = fightOf(g, testFight(`p30_${id}`), g.content.starterDeck.map((c) => c as unknown as string), { gold: 99 });
    const byAct = new Map<string, number[]>();
    for (let turn = 0; turn < 12 && s.screen.screen === "encounter"; turn++) {
      s = edit(g, s, (es) => {
        es.run.hp = g.content.economy.maxHp;
        es.run.gold = 99;
        es.enc.player.block = 0;
      });
      const foe = foeViews(g, s)[0];
      if (foe === undefined || foe.intent === null) break;
      // A squeeze is a hit of its own, said in the intent's words, while the foe has her grabbed.
      const grabbed = lineIn(g, s).grabbedBy === foe.uid;
      const squeeze = foe.intent.parts.reduce((n, p) => n + (p.part === "mech" && p.ev === "squeeze" && grabbed ? p.n : 0), 0);
      const shown = squeeze + foe.intent.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
      const r = act(g, s, `endTurn:${payloadsOf(g).none(read(g, s))}`);
      const lost = firstActLoss(r.events);
      if (shown !== lost) faults.push(`${id} ${foe.intent.action}: shows ${shown}, takes ${lost}`);
      byAct.set(foe.intent.action, [...(byAct.get(foe.intent.action) ?? []), lost - squeeze]);
      s = r.state;
    }
    if (isBoss(g, id)) continue;
    for (const [a, hits] of byAct) if (new Set(hits).size > 1) faults.push(`${id} ${a} grows with no words: ${hits.join(", ")}`);
  }
  return faults;
}

describe("promise 30: no foe's hit grows unless its intent's words say so", () => {
  it("promise 30: with no line riding, every test foe but a boss deals the same each time its act comes round, and every intent shows the hit it deals", () => {
    expect(hitsAsSaid(G)).toEqual([]);
  }, 120_000);

  it("promise 30: the same on every foe of the pack", async () => {
    // Read when the test runs, so the words' tests above run while the pack is still being joined.
    const { game: pack } = await import("../content/index.ts");
    expect(hitsAsSaid(pack)).toEqual([]);
  }, 240_000);

  it("break: a hit that grows with no words (round 1's every foe 1 harder each act), caught by promise 30", () => {
    const turnStart = line.hooks.turnStart!;
    const ramps: Mechanic<LineState> = {
      ...line,
      hooks: {
        ...line.hooks,
        turnStart: (es, s) => {
          turnStart(es, s);
          for (const e of es.enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid as EnemyUid }, STATUS.closing, 1);
        },
      },
    };
    const planted = withLine(ramps as unknown as Mechanic, G);
    expect(hitsAsSaid(planted).some((f) => f.includes("grows with no words"))).toBe(true);
  }, 120_000);
});

describe("the foes' check", () => {
  /** The game with the load's act said load first, then its hit. */
  const loadFirst = (game: Game): Game => {
    const wagon = game.content.enemies[testFoe("load")]!;
    const a = wagon.pattern.actions[0]!;
    const turned = { ...wagon, pattern: { ...wagon.pattern, actions: [{ ...a, effect: [...a.effect].reverse() }] } };
    return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [wagon.id]: turned } } };
  };

  it("a load needs the strongbox among the statuses, and comes after the act's hits", () => {
    expect(line.check(G).filter((f) => f.code.startsWith("line.strongbox") || f.code.startsWith("line.load"))).toEqual([]);
    const bare = { ...G, statuses: (G.statuses ?? []).filter((d) => d.id !== STRONGBOX) };
    expect(line.check(bare).map((f) => f.code)).toContain("line.strongbox");
    expect(line.check(loadFirst(G)).map((f) => f.code)).toContain("line.load-before-hit");
  });

  it("break: a load said before its own hit deals more than the intent shows, caught by promise 30's reading and the check", () => {
    expect(hitsAsSaid(loadFirst(G)).some((f) => f.startsWith(`${testFoe("load")} act: shows`))).toBe(true);
  }, 120_000);
});

describe("break: polish on a line she did not ride", () => {
  /** Polish's example: a riding line loses its last trick, and the line a Wire Pads bail leaves (ridden 0) keeps its own. */
  function polishRidesOnly(game: Game): boolean {
    const m = game.rules.mechanics.defining;
    const take = (ridden: number): number => {
      const { es, l } = theirTurn(game, start("polish", DECK, game));
      l.tricks = [trick("ollie", 6, 1), trick("wire_pads", 4)];
      l.ridden = ridden;
      m.enemyOp!.apply(es, l as never, "polish", 1, es.enc.enemies[0]!.uid);
      return l.tricks.length;
    };
    return take(1) === 1 && take(0) === 2;
  }

  it("polish acts on a riding line only", () => {
    expect(polishRidesOnly(G)).toBe(true);
  });

  it("break: polish on a landed or unridden line, caught by polish's example", () => {
    const takesAny: Mechanic<LineState> = {
      ...line,
      enemyOp: {
        ...line.enemyOp!,
        apply: (es, s, ev, n, by) => (ev === "polish" ? void s.tricks.splice(-n) : line.enemyOp!.apply(es, s, ev, n, by)),
      },
    };
    const planted = withLine(takesAny as unknown as Mechanic, G);
    expect(polishRidesOnly(planted)).toBe(false);
  });
});
