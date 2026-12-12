// T5 r4's defects in the pen's rules, words and menu that LN43 sends to T7, mended in the module before the page shows
// them (the run's results/T5/r4/p0/looker-screen.md S21 to S29, looker-first-timer.md M1 to M12): one test for each,
// failing until it is fixed at its cause. S27, M9's chassis half and M12 are the shared engine's, asked of the harness.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyState, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardText, enemyDef, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as pack } from "../content/index.ts";
import { RILED, thingId } from "../content/keys.ts";
import { STATUSES } from "../content/statuses.ts";
import { TROPHIES } from "../content/relics.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { STARTER, kindId } from "../mechanics/pen/cards.ts";
import type { PenView } from "../mechanics/pen/words.ts";
import type { BeastTuning, PenState, PenTuning, TrophyKey } from "../mechanics/types.ts";
import { penPort, stacksOf } from "../mechanics/pen/port.ts";
import { burstPen } from "../mechanics/pen/press.ts";
import { penTuning } from "../mechanics/pen/tuning.ts";
import { penValue } from "../mechanics/pen/value.ts";
import { fakeRoom, penWith, tuning } from "./helpers/fake-room.ts";
import { deckOf, edit, holdIn, penIn, play, press, read, toHand } from "./helpers/pen-fixture.ts";
import { packFight, s21Board } from "./helpers/t7-boards.ts";

const kinds = (ks: readonly KindKey[]): string[] => ks.map((k) => kindId(k));
/** The text game's screen, a line each. */
const screen = (s: GameState, game: Game = pack): string[] => renderObservation(observe(game, s)).split("\n");
/** What a step said, a line each. */
const told = (before: GameState, r: { readonly state: GameState; readonly events: Parameters<typeof narrate>[0] }, game: Game = pack): string[] => narrate(r.events, observe(game, before), observe(game, r.state));
/** The pack with some of the pen's switches set. */
const packWith = (change: Partial<PenTuning>): Game => {
  const t = pack.content.tuning as BeastTuning;
  return { ...pack, content: { ...pack.content, tuning: { ...t, mech: { ...t.mech, pen: { ...t.mech.pen, ...change } } } as BeastTuning } };
};
/** A thing's move by its name, shown as its intent. */
const showing = (e: EnemyState, move: string): void => {
  const a = enemyDef(pack.content, e.enemy).pattern.actions.find((x) => x.name === move);
  if (a === undefined) throw new Error(`${e.enemy} has no move ${move}`);
  e.intent = { action: a.id, hesitate: false } as never;
};
/** A starter fight with these cards in hand (the first copy of each kind in the deck), the rest of the hand put down. */
function withHand(key: string, extra: readonly KindKey[], inHand: readonly KindKey[], opts: { readonly trophies?: readonly TrophyKey[]; readonly game?: Game } = {}): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const s0 = packFight(key, kinds([...STARTER, ...extra]), { trophies: opts.trophies ?? [] });
  const taken = new Set<CardUid>();
  const uids = inHand.map((k) => {
    const u = deckOf(s0, k).find((x) => !taken.has(x))!;
    taken.add(u);
    return u;
  });
  const s = edit(s0, (es) => {
    for (const h of [...es.enc.piles.hand]) es.enc.piles.discard.push(h.uid);
    es.enc.piles.hand = [];
    for (const u of uids) toHand(es, u);
  }, opts.game ?? pack);
  return { s, uids };
}
/** Every thing of the fight behind the door at its nerve, the bars up. */
const allHeld = (bars: number) => (es: EncSim, p: PenState): void => {
  for (const e of es.enc.enemies) holdIn(es, p, e.uid);
  p.bars = bars;
};

/** The pen as the observation shows it. */
const penOn = (s: GameState): PenView => (observe(pack, s).screen as unknown as { readonly mech: Readonly<Record<string, unknown>> }).mech["pen"] as PenView;

describe("S21: a fight ends by its own rules", () => {
  it("the board is the loop's: the pen will burst at the press, the push past what the bars can meet", () => {
    const v = penOn(s21Board());
    expect([v.bars, v.pushAtPress, v.bursts]).toEqual([18, 19, true]);
  });

  it("each burst of a fight riles more than the last: one half of the hit at the first, two at the second (the rule, on a room)", () => {
    const pen = penWith();
    const room = fakeRoom(pen, [{ nerve: 8, strain: 6, fright: 8 }], [1]);
    burstPen(pen, room.port, tuning());
    expect([pen.bursts, room.thing(1).riledHalves]).toEqual([1, 1]);
    pen.inside.push(1);
    burstPen(pen, room.port, tuning());
    expect([pen.bursts, room.thing(1).riledHalves]).toEqual([2, 2]);
  });

  it("the real port riles the Rat Swarm by its Gnaw's half at the first burst and by the whole of it at the second, and the pen shows the count", () => {
    const stacks: number[] = [];
    const s = edit(s21Board(), (es, p) => {
      const rats = es.enc.enemies.find((e) => e.enemy === thingId("rats"))!;
      const port = penPort(es, p);
      p.inside = [rats.uid];
      burstPen(p, port, penTuning(pack));
      stacks.push(stacksOf(rats, RILED));
      p.inside = [rats.uid];
      burstPen(p, port, penTuning(pack));
      stacks.push(stacksOf(rats, RILED));
    }, pack);
    // Gnaw hits 6: half again is 3 more, twice as hard 6 more.
    expect(stacks).toEqual([3, 6]);
    expect(penOn(s).burstsSoFar).toBe(2);
  });

  it("the leaf prices the next burst by the bursts so far: a moth held over no bars is worth less after two bursts this fight", () => {
    // One moth behind the door of an empty pen, two loose: the press bursts it, and the leaf takes off its riled hit.
    const board = (bursts: number) => edit(packFight("moths", kinds(STARTER)), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 0;
      p.bursts = bursts;
    }, pack);
    const value = (s: GameState): number => penValue(read(s, pack), penIn(s, pack));
    expect(value(board(2))).toBeLessThan(value(board(0)));
  });
});

// ---- S22: under the Ceiling, the forecasts say what happens next ---------------------------------------------------------

/**
 * The Barricade under The One with the High Ceiling (T5 r4 S22, seed 21): two Night Guards at their nerve run in at the
 * press, the third loose at Fright 4, each showing Cut the Bars, 12 bars up. The push of 16 is short, so nothing in the
 * pen is held; the guards' moves take 6 bars, and the doubled rattle the last 6.
 */
function ceilingBarricade(): GameState {
  const s0 = packFight("barricade", kinds(STARTER), { trophies: ["ceiling"], seed: 21, difficulty: "hard" });
  return edit(s0, (es, p) => {
    const [g1, g2, g3] = es.enc.enemies as [EnemyState, EnemyState, EnemyState];
    for (const g of [g1, g2, g3]) showing(g, "Cut the Bars");
    g1.hp = 0;
    g2.hp = 0;
    g3.hp = g3.maxHp - 4;
    p.bars = 12;
  }, pack);
}

describe("S22: under the Ceiling, the walk-out and the scarecrow are forecast as they happen", () => {
  it("the press line says everything walks out once the guards' moves and the rattle take the last bar, and no scarecrow is promised", () => {
    const s = ceilingBarricade();
    const v = penOn(s);
    expect([v.short, v.walksOut, v.scareNext]).toEqual([true, true, 0]);
    const lines = screen(s);
    expect(lines.find((l) => l.includes("At the press:"))).toMatch(/everything in it walks out/);
    expect(lines.some((l) => l.includes("At the start of next turn, if the door is held"))).toBe(false);
  });

  it("and so it goes: held, the two walk out before the next turn, and the loose guard takes no Fright from an empty pen", () => {
    const s = ceilingBarricade();
    const g3 = read(s, pack).enc.enemies[2]!.uid;
    const r = press(s, "hold", pack);
    expect(penIn(r.state, pack).inside).toEqual([]);
    expect(told(s, r).some((l) => /walk out/.test(l))).toBe(true);
    const e = read(r.state, pack).enc.enemies.find((x) => x.uid === g3)!;
    expect(e.maxHp - e.hp).toBe(4);
  });

  it("the Ceiling's words say what walks out comes back down to half its nerve", () => {
    expect(TROPHIES.ceiling.says).toMatch(/walks out, back down to half its nerve/);
  });
});

// ---- S23: a door that locks at the press offers no hold ------------------------------------------------------------------

describe("S23: when the door will lock at the press, the menu offers the shut alone", () => {
  it("a moth behind a door of a hundred days: one end of the turn, and it is not named hold the door", () => {
    const s = edit(packFight("moths", kinds(STARTER)), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.days = 100;
      p.bars = 30;
    }, pack);
    expect(penOn(s).locks).toBe(true);
    const ends = legalActions(pack, s).filter((l) => l.action.t === "endTurn").map((l) => l.key);
    expect(ends).toEqual(["endTurn:shut"]);
    const names = actionNames(observe(pack, s)).filter((n) => n.legal.action.t === "endTurn").map((n) => n.name);
    expect(names.some((n) => /hold the door/.test(n))).toBe(false);
  });
});

// ---- S24 and M11: Riled's note ------------------------------------------------------------------------------------------

describe("S24 and M11: Riled's note says what a burst at the press does, and what its count is", () => {
  it("on the S21 board, where the burst is only forecast, the note does not say the pen burst, and says the hits land harder by the count", () => {
    const note = screen(s21Board()).find((l) => l.includes("Riled:"));
    expect(note).toBeDefined();
    expect(note).not.toMatch(/the pen burst/);
    expect(note).toMatch(/at the press/);
    expect(note).toMatch(/harder by the count/);
    expect(STATUSES.find((x) => x.id === RILED)?.note).toBe(note!.replace(/^Note: /, ""));
  });
});

// ---- S25: a trophy that changes a number names itself in that line ----------------------------------------------------

describe("S25: each trophy that changes a number names itself in the line where it changes", () => {
  it("The Biscuit Tin, in the line that puts the prize in the pot", () => {
    const { s, uids } = withHand("moths", ["prize"], ["prize"], { trophies: ["biscuit"] });
    const line = told(s, play(s, uids[0]!, null, pack)).find((l) => l.includes("in the pot"));
    expect(line).toMatch(/You put 16 in the pot, to 16\. The Biscuit Tin/);
  });

  it("The Bullhorn, in the line that gains the Hype", () => {
    const { s, uids } = withHand("moths", ["turn_up"], ["turn_up"], { trophies: ["bullhorn"] });
    const line = told(s, play(s, uids[0]!, null, pack)).find((l) => l.includes("Hype"));
    expect(line).toMatch(/You gain 6 Hype, to 6\. The Bullhorn/);
  });

  it("The Old Padlock, in the line that shuts the door, with the bars it keeps", () => {
    const s = edit(packFight("moths", kinds(STARTER), { trophies: ["padlock"] }), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 16;
    }, pack);
    const r = press(s, "shut", pack);
    expect(told(s, r).find((l) => l.startsWith("The door shuts on"))).toMatch(/The Old Padlock keeps the 16 bars up\./);
    expect(penIn(r.state, pack).bars).toBe(16);
  });

  it("The Tally Stick, in the line that chalks its days", () => {
    const s = edit(packFight("moths", kinds(STARTER), { trophies: ["tally_stick"] }), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 16;
    }, pack);
    const r = press(s, "shut", pack);
    expect(told(s, r).find((l) => /days on it/.test(l))).toMatch(/^The Tally Stick/);
  });

  it("Mixed Bag, in the line before the gold its cell of two kinds is paid", () => {
    const s = edit(packFight("chairs", kinds(STARTER), { trophies: ["mixed_bag"] }), allHeld(40), pack);
    const lines = told(s, press(s, "shut", pack));
    const at = lines.indexOf("Mixed Bag pays double for a cell of two kinds or more.");
    expect(at).toBeGreaterThanOrEqual(0);
    // The run's money is prize money in the game's words (LN124, ask T4-money-words).
    expect(lines.slice(at + 1).find((l) => /prize money/.test(l))).toMatch(/^\+18 prize money/);
  });

  it("Double or Nothing, in the line of the dare it pays twice", () => {
    const { s: s0, uids } = withHand("moths", ["last_to_leave"], ["last_to_leave"], { trophies: ["double"] });
    const s = play(edit(s0, allHeld(30), pack), uids[0]!, null, pack).state;
    const r = press(s, "shut", pack);
    expect(told(s, r).find((l) => l.startsWith("Dare won"))).toMatch(/Double or Nothing/);
  });
});

// ---- S26: a won dare's gold, once ----------------------------------------------------------------------------------------

describe("S26: a won dare's gold is told once", () => {
  it("Last to Leave won as the room clears: the dare's line names no gold, and the chassis's gold line says it", () => {
    const { s: s0, uids } = withHand("moths", ["last_to_leave"], ["last_to_leave"]);
    const s = play(edit(s0, allHeld(30), pack), uids[0]!, null, pack).state;
    const lines = told(s, press(s, "shut", pack));
    const won = lines.find((l) => l.startsWith("Dare won"));
    expect(won).toBe("Dare won.");
    // It pays 5: "+5 prize money, 104 in all." is the one line that says it (the cell's +9 and the fight's own follow);
    // the money is prize money in the game's words (LN124, ask T4-money-words).
    expect(lines.filter((l) => /\b5 prize money\b/.test(l))).toEqual([expect.stringMatching(/^\+5 prize money, \d+ in all\.$/)]);
  });
});

// ---- S28: count-up's chalk under ten days ---------------------------------------------------------------------------------

describe("S28: under count-up, a chalk that makes no bar does not say the door holds 0 bars", () => {
  it("Tally chalks 2 days on a door of none: the line says what ten days make, not 0 bars", () => {
    const game = packWith({ hundredDays: "count-up" });
    const { s: s0, uids } = withHand("moths", ["tally"], ["tally"], { game });
    const s = edit(s0, (es, p) => holdIn(es, p, es.enc.enemies[0]!.uid), game);
    const line = told(s, play(s, uids[0]!, null, game), game).find((l) => l.includes("You chalk"));
    expect(line).toBeDefined();
    expect(line).not.toMatch(/0 bars/);
    expect(line).toMatch(/every 10 days on it make a bar the rattle cannot take/);
  });
});

// ---- S29: "end turn" typed alone ------------------------------------------------------------------------------------------

describe("S29: end turn typed alone", () => {
  const typed = (s: GameState, text: string) => {
    const obs = observe(pack, s);
    return parseCommand(text, actionNames(obs), obs, pack);
  };

  it("plays the one end the menu offers", () => {
    const s = packFight("moths", kinds(STARTER));
    for (const text of ["end turn", "End turn", "end"]) {
      const p = typed(s, text);
      expect(p.ok).toBe(true);
      if (!p.ok) continue;
      const r = step(pack, s, p.legal.action);
      expect(r.ok).toBe(true);
      if (r.ok) expect(read(r.state, pack).enc.turn).toBe(2);
    }
  });

  it("is refused with both ends named while the menu offers two", () => {
    const s = edit(packFight("moths", kinds(STARTER)), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 30;
    }, pack);
    const p = typed(s, "end turn");
    const why = p.ok ? (() => {
      const r = step(pack, s, p.legal.action);
      return r.ok ? "taken" : "why" in r.rejected ? String(r.rejected.why) : r.rejected.reason;
    })() : p.error;
    expect(why).toMatch(/End turn: hold the door/);
    expect(why).toMatch(/End turn: shut the door/);
  });
});

// ---- M1: the push before the play, and the pen's rules from the first screen ---------------------------------------------

describe("M1: the push a thing will have is said before the play, and the first screen says the pen's rules", () => {
  it("the first screen of the cold open says when a thing runs in, what the bars must meet, and that Fright past the nerve pushes", () => {
    const lines = screen(packFight("moths", kinds(STARTER)));
    expect(lines).toContain("  Note: as your turn ends, each thing at its nerve runs into the pen, which holds while its bars meet what everything in it pushes with; each Fright past a thing's nerve pushes 1 harder.");
  });

  it("a moth at Fright 7 of 8: its row says the push at its nerve and the point each Fright past it adds", () => {
    const s = edit(packFight("moths", kinds(STARTER)), (es) => {
      es.enc.enemies[0]!.hp = 1;
    }, pack);
    const row = screen(s).find((l) => l.includes("Fright 7 of nerve 8"));
    expect(row).toMatch(/1 short of its nerve; at its nerve it would push 6, and 1 more for each Fright past it/);
  });
});

// ---- M2: the burst note --------------------------------------------------------------------------------------------------

describe("M2: the burst note says what a burst leaves", () => {
  // T7 r4 (LN156 (3)): a burst calms what it lets out to half its nerve, so the note says that and not that it runs back.
  it("a moth held in a pen of no bars: the note says every bar goes and what gets out is back down to half its nerve", () => {
    const s = edit(packFight("moths", kinds(STARTER)), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 0;
    }, pack);
    const note = screen(s).find((l) => l.includes("Note: a burst"));
    expect(note).not.toMatch(/against no bars|runs straight back in/);
    expect(note).toMatch(/takes every bar/);
    expect(note).toMatch(/back down to half its nerve/);
  });
});

// ---- M3: a shut takes the bars down ----------------------------------------------------------------------------------------

describe("M3: a shut takes the bars down, said before the shut", () => {
  it("the door's note says the bars come down with a shut, and under an unspent Old Padlock that it keeps them this time", () => {
    const board = (trophies: readonly TrophyKey[]) => edit(packFight("moths", kinds(STARTER), { trophies }), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 24;
    }, pack);
    const note = (s: GameState) => screen(s).find((l) => l.includes("Note: hold keeps"));
    expect(note(board([]))).toMatch(/shut catches all of it as one cell, which pays its head count squared, and the bars come down with it\.$/);
    expect(note(board(["padlock"]))).toMatch(/but The Old Padlock keeps them up this time\.$/);
  });
});

// ---- M4: the pot's pay and both counts' start ------------------------------------------------------------------------------

describe("M4: the pot's pay comes off the push, and the pot and Hype start each fight at 0", () => {
  it("the pot's line and Hype's line say so", () => {
    const { s } = withHand("moths", ["prize", "turn_up"], []);
    const lines = screen(s);
    expect(lines.find((l) => l.startsWith("  Pot:"))).toMatch(/that thing comes in and pushes that much less\. The pot starts each fight at 0\./);
    expect(lines.find((l) => l.startsWith("  Hype:"))).toMatch(/Hype starts each fight at 0\./);
  });
});

// ---- M5: the held pen's next turn ----------------------------------------------------------------------------------------

describe("M5: a held pen's cost on the next turn is forecast, and its days with it", () => {
  /** The Barricade with two Night Guards held behind 19 bars and the third loose at Fright 4, showing Cut the Bars. */
  const board = (): GameState => edit(packFight("barricade", kinds(STARTER), { difficulty: "hard" }), (es, p) => {
    const [g1, g2, g3] = es.enc.enemies as [EnemyState, EnemyState, EnemyState];
    holdIn(es, p, g1.uid);
    holdIn(es, p, g2.uid);
    g3.hp = g3.maxHp - 4;
    showing(g3, "Cut the Bars");
    p.bars = 19;
  }, pack);

  it("the screen says what the guard's cut and the rattle take, the days chalked, and the bars the next turn starts with", () => {
    const v = penOn(board());
    expect([v.bursts, v.cutNext, v.rattleNext, v.barsNext, v.pushNext]).toEqual([false, 2, 4, 13, 16]);
    expect(screen(board())).toContain("  If you hold the door, the things' moves take 2 bars down and the rattle takes 4, chalking 4 days, so your next turn starts with 13 bars against a push of 16.");
  });

  it("and so it goes: held, the next turn starts with 13 bars and 4 days", () => {
    const after = penIn(press(board(), "hold", pack).state, pack);
    expect([after.bars, after.days]).toEqual([13, 4]);
  });
});

// ---- M6: the Hall Monitor's shut ---------------------------------------------------------------------------------------------

describe("M6: the Hall Monitor's Shut the Door is explained before the press it acts at", () => {
  it("its intent says when the door shuts and on whom", () => {
    const s = edit(packFight("monitor", kinds(STARTER)), (es) => {
      showing(es.enc.enemies.find((e) => e.enemy === thingId("monitor"))!, "Shut the Door");
    }, pack);
    expect(screen(s).find((l) => l.includes("Shut the Door"))).toMatch(/shuts the door as your next turn ends, catching whatever is in the pen/);
  });

  it("after his move, the press line says the door is shut whatever is chosen, with nothing in the pen yet", () => {
    const s = edit(packFight("monitor", kinds(STARTER)), (_es, p) => {
      p.forcedShut = true;
    }, pack);
    expect(penOn(s).things.every((x) => !x.inside && x.runs === null)).toBe(true);
    expect(screen(s)).toContain("  At the press: the door is shut whatever you choose, on whatever is in the pen by then; nothing is in it yet.");
  });
});

// ---- M10: a dare's stakes on the card ----------------------------------------------------------------------------------------

describe("M10: a dare's stakes are on the card before it is played", () => {
  it("Last to Leave and I Bet I Can say what they pay and what they cost", () => {
    const text = (k: KindKey) => cardText({ game: pack, combat: null }, pack.content.cards[kindId(k)]!, false);
    expect(text("last_to_leave")).toMatch(/for 5 prize money, or lose 7 health, 3 more per dare open/);
    expect(text("bet_i_can")).toMatch(/for 10 prize money, or lose 7 health/);
  });
});

// ---- LN115: the nerve a card takes is named as that card's work ------------------------------------------------------------

/** Every `hp` event of a step's log, depth first. */
function hpEvents(entries: readonly unknown[]): { readonly cause: string; readonly by?: { readonly src: string; readonly card?: number; readonly attack?: boolean } }[] {
  const out: { cause: string; by?: { src: string; card?: number; attack?: boolean } }[] = [];
  for (const x of entries as readonly Record<string, unknown>[]) {
    if ("block" in x) out.push(...hpEvents(x["children"] as readonly unknown[]));
    else if (x["e"] === "hp") out.push(x as unknown as { cause: string; by?: { src: string; card?: number; attack?: boolean } });
  }
  return out;
}

describe("LN115: the pen names the card whose word takes a thing's nerve", () => {
  it("a scare and its Loud number lose a thing's nerve as the played card's work, never as Bleeding with no source", () => {
    const s = packFight("moths", kinds(["surprise", "surprise", "surprise", "surprise", "surprise"]));
    const play = legalActions(pack, s).find((l) => l.action.t === "play" && l.action.target !== null)!;
    const card = (play.action as { readonly card: CardUid }).card as unknown as number;
    const r = step(pack, s, play.action);
    expect(r.ok).toBe(true);
    const lost = hpEvents(r.ok ? (r.events as readonly unknown[]) : []).filter((e) => e.cause === "bleeding");
    // The scare on its thing and the Loud number on every loose thing: four landings, each this card's.
    expect(lost.length).toBeGreaterThan(1);
    for (const e of lost) expect(e.by).toEqual({ src: "card", card, attack: false });
  });
});
