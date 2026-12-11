// T5 r2's findings (the three lookers, 2026-12-11; the run's results/T5/r2/p0/looker-*.md): one test for each defect
// the fixer took, each failing until the defect is fixed at its cause. A finding's id is its looker's (R for the rules
// looker's numbered findings, S for the screen's, L for the first-timer's).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { caseId, initialRun, legalActions, observe, relicId, rollFenceStock, seed } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { THINGS } from "../content/things.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { KINDS, kindId } from "../mechanics/pen/cards.ts";
import { rattle } from "../mechanics/pen/press.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { NO_TROPHIES } from "../mechanics/types.ts";
import { fakeRoom, penWith, tuning } from "./helpers/fake-room.ts";
import { STARTER } from "../mechanics/pen/cards.ts";
import { penTuning } from "../mechanics/pen/tuning.ts";
import { ACT_ORDER, botFor } from "../players/forks.ts";
import { fightStart, playFight, NO_PROBES } from "../players/record.ts";
import { sized } from "../players/sizes.ts";
import { fightId } from "../content/keys.ts";
import { mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { STARTER_DECK, deckOf, edit, fightOf, fixture, frightOf, holdIn, penEvents, penIn, play, press, read, toHand, withTuning } from "./helpers/pen-fixture.ts";
import { penValue } from "../mechanics/pen/value.ts";
import type { Game } from "../../../packages/core/src/index.ts";

const T = tuning();
const DUCKS: readonly KindKey[] = ["duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck"];

/** A fight of the real pack: the case by its key, the deck by kind, the run's trophies, on a seed. */
export function packFight(key: string, deck: readonly KindKey[], trophies: readonly TrophyKey[] = [], seed = 1, hp = 70): GameState {
  return encounterState(
    pack,
    {
      caseId: caseId(`beast_${key}`), difficulty: "regular", soured: false,
      deck: deck.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })),
      relics: trophies.map((k) => relicId(trophyId(k))), flags: [], hp,
    },
    seed,
  );
}

describe("R1: The One with the High Ceiling never holds a pen its bars cannot hold", () => {
  it("a short pen with no bars walks out at the rattle, though the rattle took none", () => {
    const room = fakeRoom(penWith({ bars: 0 }), [{ nerve: 8, strain: 6, fright: 8, cls: "safe" }], [1]);
    rattle(room.pen, room.port, T, { ...NO_TROPHIES, ceiling: true });
    expect(room.pen.inside).toEqual([]);
    expect(room.said("walked")).toEqual([{ ev: "walked", n: 1 }]);
    // Without the trophy a pen with no bars keeps what it holds to the press, where it bursts.
    const plain = fakeRoom(penWith({ bars: 0 }), [{ nerve: 8, strain: 6, fright: 8, cls: "safe" }], [1]);
    rattle(plain.pen, plain.port, T, NO_TROPHIES);
    expect(plain.pen.inside).toEqual([1]);
  });

  it("the boss with every thing at its nerve and no bars up acts every turn: the Beast's health falls", () => {
    let s = edit(packFight("boss", DUCKS, ["ceiling"]), (es) => {
      for (const e of es.enc.enemies) e.hp = 0;
    }, pack);
    const start = read(s, pack).run.hp;
    const said: string[] = [];
    for (let turn = 0; turn < 2 && s.screen.screen === "encounter"; turn++) {
      const r = press(s, "hold", pack);
      s = r.state;
      said.push(...penEvents(r.events));
    }
    // Before the fix the press held all three every turn: no move was ever made, and his health stayed whole.
    expect(said.some((e) => e.startsWith("held:"))).toBe(false);
    expect(said.some((e) => e.startsWith("short:"))).toBe(true);
    expect(s.run.hp).toBeLessThan(start);
  });
});

describe("L1: a card aims at any thing not behind the door, one at its nerve too", () => {
  it("Surprise! and Room for One More aim at a loose moth at its nerve, and never at a moth in the pen", () => {
    const s0 = packFight("moths", ["surprise", "room_for_one", "duck", "duck", "duck"]);
    const s = edit(s0, (es, p) => {
      const [a, b] = es.enc.enemies;
      a!.hp = 0;
      holdIn(es, p, b!.uid);
      for (const k of ["surprise", "room_for_one"] as const) toHand(es, deckOf(s0, k)[0]!);
    }, pack);
    const es = read(s, pack);
    const [atNerve, inPen] = es.enc.enemies;
    const aims = (k: KindKey): number[] => {
      const uid = deckOf(s, k)[0]! as CardUid;
      return legalActions(pack, s).flatMap((l) => (l.action.t === "play" && l.action.card === uid && l.action.target !== null ? [l.action.target as number] : []));
    };
    // Before the fix neither card had any target: the hand said "none can be aimed at now".
    expect(aims("surprise")).toContain(atNerve!.uid);
    expect(aims("room_for_one")).toContain(atNerve!.uid);
    expect(aims("surprise")).not.toContain(inPen!.uid);
    // The scare runs on into panic, and Room for One More's bars go up.
    const after = play(s, deckOf(s, "surprise")[0]!, atNerve!.uid, pack).state;
    expect(frightOf(after, atNerve!.uid, pack)).toBeGreaterThan(es.enc.enemies[0]!.maxHp);
    const barred = play(after, deckOf(after, "room_for_one")[0]!, atNerve!.uid, pack).state;
    expect(penIn(barred, pack).bars).toBeGreaterThan(0);
  });
});

describe("R4: Crowd Pleaser's Fright is the pen's, so Fright past a nerve is panic", () => {
  it("a moth at 7 of nerve 8 with two dares open takes 2 at the turn's start: 1 to its nerve, and 1 kept as panic", () => {
    const s0 = packFight("moths", ["bet_i_can", "bet_i_can", "duck", "duck", "duck", "duck", "duck"], ["pleaser"]);
    let s = edit(s0, (es) => {
      for (const uid of deckOf(s0, "bet_i_can")) toHand(es, uid);
    }, pack);
    for (const uid of deckOf(s, "bet_i_can")) s = play(s, uid, null, pack).state;
    // Each moth set to 7 of its nerve once both Loud 6s have landed.
    s = edit(s, (es, p) => {
      for (const e of es.enc.enemies) e.hp = 1;
      p.past = {};
    }, pack);
    const moth = read(s, pack).enc.enemies[0]!.uid;
    const r = press(s, "hold", pack);
    // Before the fix the dare dealt the 2 as a hit: the moth stood at 8, and nothing past its nerve was kept.
    expect(penEvents(r.events)).toContain("cheered:2");
    expect(penIn(r.state, pack).past[String(moth)]).toBe(1);
  });
});

describe("R5: Nan's hatch sells trophies", () => {
  it("a visit's stock holds trophies beside the cards, each priced by its rarity", () => {
    const run = initialRun(pack, { seed: seed(1), difficulty: "regular", forced: {}, deck: [], hp: 70, gold: 0, relics: [], flags: [] });
    const stock = rollFenceStock(pack, run);
    // Before the fix the hatch's stock held cards and a removal, and prize money had nothing else to buy.
    expect(stock.relics.length).toBeGreaterThan(0);
    for (const r of stock.relics) expect(r.price).toBe(pack.content.economy.relicPrice[pack.content.relics[r.relic]!.rarity as "common" | "uncommon" | "rare"]);
  });
});

describe("R2 and L1: the reference player's leaf prices a burst it can never win back, and panic as bars spent", () => {
  const value = (st: GameState, game: Game = fixture): number => penValue(read(st, game), penIn(st, game));
  /** The eyes at its nerve and loose, running in at the next press to a pen of no bars, with the starter (16 bars in all). */
  const eyesAtNerve = (game: Game): GameState =>
    edit(fightOf("eyes_alone", STARTER_DECK, { game }), (es) => {
      es.enc.enemies[0]!.hp = 0;
    }, game);

  it("under a burst that keeps Fright, a push past every bar the deck holds costs the fight; under half it costs a burst", () => {
    const stays = withTuning({ burst: "stays" });
    const half = withTuning({ burst: "half" });
    const hp = read(eyesAtNerve(stays), stays).run.hp;
    // Before the mend both read one burst's price: the player burst the Counting Man with the starter and lost every
    // press after.
    expect(value(eyesAtNerve(half), half) - value(eyesAtNerve(stays), stays)).toBeGreaterThan(hp / 2);
  });

  it("a moth at its nerve, running in to bars that hold it, is worth less with panic than without", () => {
    const at = (panic: number): GameState =>
      edit(fightOf("moths", STARTER_DECK), (es, p) => {
        es.enc.enemies[0]!.hp = 0;
        p.bars = 30;
        if (panic > 0) p.past[String(es.enc.enemies[0]!.uid)] = panic;
      });
    // Before the mend 3 panic read as 1.5 more: bars counted as holding it.
    expect(value(at(3))).toBeLessThan(value(at(0)));
  });
});

/** The narration of a step of the real pack from `before`. */
const told = (before: GameState, r: { readonly state: GameState; readonly events: Parameters<typeof narrate>[0] }): string => narrate(r.events, observe(pack, before), observe(pack, r.state)).join("\n");

/** The text game's screen of a state of the real pack, as lines. */
const screen = (st: GameState): string[] => renderObservation(observe(pack, st)).split("\n");

describe("S2 and L7: a refusal two cards share heads the hand only when no card can be played", () => {
  it("two Surprise! with nothing to aim at beside a Duck: the hand is 'Hand:', and each Surprise! keeps its own mark", () => {
    const s0 = packFight("moths", ["surprise", "surprise", "duck", "duck", "duck"]);
    const s = edit(s0, (es, p) => {
      for (const e of es.enc.enemies) holdIn(es, p, e.uid);
      for (const k of ["surprise", "duck"] as const) for (const uid of deckOf(s0, k)) toHand(es, uid);
    }, pack);
    const lines = screen(s);
    // Before the fix: "Hand (it needs a target, and none can be aimed at now):" over a hand with three Ducks in it.
    expect(lines).toContain("Hand:");
    expect(lines.filter((l) => l.includes("Surprise!") && l.includes("[cannot play: it needs a target"))).toHaveLength(2);
  });
});

describe("S5 and L12: Riled's note shows on the screen whose intents count it", () => {
  it("a moth in a pen of no bars bursts at the press: its intent counts Riled, and the screen says what Riled is", () => {
    const s = edit(packFight("moths", DUCKS), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
    }, pack);
    const lines = screen(s);
    expect(lines.some((l) => l.includes("Riled"))).toBe(true);
    // Before the fix no "Note: Riled" line ever showed: Riled is never on the board when he reads the screen.
    expect(lines.some((l) => l.includes("Note") && l.includes("Riled:"))).toBe(true);
  });
});

describe("L2 (LN74): the Counting Man ramps his hits and never winds down", () => {
  it("a quarter softer from his second move (Shaken), each move of his first round lands no softer than his first, and his second round harder than his first", () => {
    const moves = THINGS.counting.moves;
    const hits: number[] = [];
    let counted = 0;
    for (let i = 0; i < 2 * moves.length; i++) {
      const m = moves[i % moves.length]!;
      hits.push((m.hit + counted) * m.times);
      counted += m.count ?? 0;
    }
    const softer = (k: number): number => (k === 0 ? hits[0]! : (hits[k]! * pack.content.tuning.shakenBps!) / 10_000);
    // Before the fix: 20, then 10 and 6 twice and 8 a quarter softer (7.5, 9, 6): he paused for three turns.
    for (let k = 1; k < moves.length; k++) expect(softer(k)).toBeGreaterThanOrEqual(hits[0]!);
    for (let k = 0; k < moves.length; k++) expect(hits[k + moves.length]!).toBeGreaterThan(hits[k]!);
  });
});

describe("S1: a held thing's rattle shows before it lands", () => {
  it("a held moth's line says it rattles 1; under the Ceiling in a short pen 2; and the narration then tells that number", () => {
    const held = (trophies: readonly TrophyKey[], bars: number): GameState =>
      edit(packFight("moths", DUCKS, trophies), (es, p) => {
        holdIn(es, p, es.enc.enemies[0]!.uid);
        p.bars = bars;
      }, pack);
    const line = (st: GameState): string => screen(st).find((l) => l.includes("in the pen, pushing"))!;
    // Before the fix the line read "Hall Moth 1 (Safe): ..." and the bars were told only after the rattle.
    expect(line(held([], 20))).toMatch(/\(Safe, rattles 1\)/);
    expect(line(held(["ceiling"], 3))).toMatch(/\(Safe, rattles 2\)/);
    const s1 = held([], 20);
    expect(told(s1, press(s1, "hold", pack))).toMatch(/rattles 1 bar off the pen/);
  });
});

describe("S3 and L3: Fright past a thing's nerve is told, with the push it adds", () => {
  it("a Surprise! on a moth at its nerve tells the 5 past it", () => {
    const s0 = packFight("moths", ["surprise", "duck", "duck", "duck", "duck"]);
    const s = edit(s0, (es) => {
      es.enc.enemies[0]!.hp = 0;
      toHand(es, deckOf(s0, "surprise")[0]!);
    }, pack);
    const r = play(s, deckOf(s, "surprise")[0]!, read(s, pack).enc.enemies[0]!.uid, pack);
    // Before the fix no line was told: Fright past the nerve went into the pen's count in silence.
    expect(penEvents(r.events)).toContain("panicked:5");
    expect(told(s, r)).toMatch(/takes 5 Fright past its nerve, and pushes 5 harder/);
  });
});

describe("S4: what a card puts into the pen is told with the new total", () => {
  it("Put Up Bars tells its 6 bars and the pen's new count", () => {
    const s0 = packFight("moths", ["put_up_bars", "duck", "duck", "duck", "duck"]);
    const s = edit(s0, (es) => toHand(es, deckOf(s0, "put_up_bars")[0]!), pack);
    const r = play(s, deckOf(s, "put_up_bars")[0]!, null, pack);
    expect(told(s, r)).toMatch(/You put up 6 bars, to 6\./);
  });
});

describe("L5: the Hall Monitor's Shut the Door is told as it is said", () => {
  it("its move's word to the pen tells who shut the door", () => {
    const s = edit(packFight("monitor", DUCKS), (es) => {
      for (const e of es.enc.enemies) if (e.enemy.endsWith("monitor")) e.intent = { action: "beast_monitor_3" as never, hesitate: false };
    }, pack);
    const r = press(s, "hold", pack);
    // Before the fix the door was shut for the next press with no line; only "you take 18" was told.
    expect(penEvents(r.events).some((e) => e.startsWith("forced:"))).toBe(true);
    expect(told(s, r)).toMatch(/shuts the door: as your next turn ends it shuts on whatever the pen holds/);
  });
});

describe("R6 (LN79, LN85): I Bet I Can carries the bars for the two it bets on", () => {
  it("each face puts up bars beside its noise and its bet", () => {
    // Before the retune its act was Loud 6 and a bet: noise on things already at their nerve, pushing the pen it bet on.
    for (const f of [KINDS.bet_i_can.base, KINDS.bet_i_can.upgraded]) {
      const bars = f.ops.flatMap((o) => ("pen" in o && o.pen === "bars" ? [o.n] : []));
      expect(bars.length).toBe(1);
      expect(bars[0]!).toBeGreaterThan(f.loud);
    }
  });
});

describe("R3 (LN37 (1), LN32): a deck of quiet bars and Block pays in turns and hits, so the player who plays every card clears no act with it", () => {
  it("bars stand while the pen is open, and with the quiet deck of seventeen at Act 2's size that player clears none of four acts", () => {
    expect(penTuning(pack).openBars).toBe("stand");
    const game = sized(pack, { act: 2, bps: 10_000 });
    const seat = { game, bot: botFor(game, "plays-everything"), probes: NO_PROBES };
    const quiet: KindKey[] = [...STARTER, "last_to_leave", "last_to_leave", "hold_door", "hold_door", "take_cover", "take_cover", "lean"];
    const deck = quiet.map((k) => ({ card: kindId(k), tier: 0 }));
    const maxHp = game.content.economy.maxHp;
    let cleared = 0;
    for (const s of seedsOf("dev", 4, 0)) {
      let hp = maxHp;
      let mech: GameState["run"]["mech"] | null = null;
      let ok = true;
      for (const key of ACT_ORDER) {
        const caseId = fightId(key);
        const { record, end } = playFight(seat, fightStart(game, { caseId, deck, hp, maxHp, mech, seed: mix(s, mixString(caseId), mixString("quiet")) }), { size: 2, deck: "quiet", player: "plays-everything", seed: s });
        if (!record.won) {
          ok = false;
          break;
        }
        hp = record.hpEnd;
        mech = end.run.mech ?? null;
      }
      if (ok) cleared++;
    }
    expect(cleared).toBe(0);
  }, 60_000);
});

describe("S6 and L6: a thing's row and its pen line count its nerve one way", () => {
  it("the row says the nerve it has left, the pen line its Fright against its nerve, and the Beast's own is health", () => {
    const s = edit(packFight("moths", DUCKS), (es, p) => {
      es.enc.enemies[0]!.hp = 0;
      p.past[String(es.enc.enemies[0]!.uid)] = 1;
    }, pack);
    const lines = screen(s);
    // Before the fix: "Hall Moth 1: nerve 0/8" beside "Fright 9 of nerve 8": one "nerve" left, the other the line.
    expect(lines.some((l) => /^ {2}Hall Moth 1: nerve left 0\/8/.test(l))).toBe(true);
    expect(lines.some((l) => /Hall Moth 1 \(Safe, rattles 1\): Fright 9 of nerve 8, 1 past it/.test(l))).toBe(true);
    expect(lines[0]).toMatch(/Health 70\/70/);
  });
});

describe("S8 and L14: a scene's lines are said one a line, by name, with no picture's key", () => {
  it("a screen with a row's scene prints no scene key, and every scene line starts with a capital", async () => {
    const { newRun } = await import("../../../packages/core/src/index.ts");
    // The run's first screen plays no scene since the call is the intro's alone (LN119, T7 r2): Cell One's is set on it,
    // as the core sets a row's scenes when he comes to its row.
    const s = newRun(pack, { seed: seed(1), difficulty: "hard" });
    (s.run.map as unknown as { scenes?: string[] }).scenes = ["a1-home"];
    const obs = observe(pack, s);
    const first = renderObservation(obs).split("\n");
    const said = (obs.run.map?.scenes ?? []).flatMap((x) => x.panels.flatMap((p) => p.lines));
    expect(said.length).toBeGreaterThan(1);
    expect(first.some((l) => l.includes("[scene/"))).toBe(false);
    // Each spoken line on its own printed line, its speaker's name first with a capital, the Beast's by his name.
    for (const l of said) expect(first.filter((x) => x.endsWith(`: “${l.says}”`) && /^[A-Z]/.test(x))).toHaveLength(1);
  });
});

describe("S12: a beast turn block carries the pen's state", () => {
  it("the turn record's block names the pen's bars, its push and who is in it", async () => {
    const { legalActions: legal, step } = await import("../../../packages/core/src/index.ts");
    const { newSession, stateHash, turnRecord } = await import("../../../packages/players/src/index.ts");
    const { meta, state: s0 } = newSession(pack, "beast", 7, "regular");
    type Line = Parameters<typeof turnRecord>[2][number];
    const lines: Line[] = [];
    let s = s0;
    for (let i = 0; i < 40 && !(s.screen.screen === "encounter" && lines.length > 0 && lines.at(-1)!.key.startsWith("endTurn")); i++) {
      const all = legal(pack, s);
      const pick = s.screen.screen === "encounter" ? all.find((l) => l.action.t === "endTurn")! : all[0]!;
      const r = step(pack, s, pick.action);
      if (!r.ok) throw new Error("refused");
      lines.push({ line: lines.length + 1, command: pick.key, action: pick.key, key: pick.key, before: stateHash(s), after: stateHash(r.state), at: {}, happened: [] } as unknown as Line);
      s = r.state;
    }
    const rec = turnRecord(pack, meta, lines);
    // Before the fix a block held its foes and hand and none of the pen: no bars, no push, no one held.
    expect(rec.some((l) => /^ {3}mech: Pen: \d+ bars?; /.test(l))).toBe(true);
  });
});
