// T5 r3 p0: the defects the round's lookers found (runs/only-skating/results/T5/r3/p0/looker-rules.md, looker-screen.md,
// looker-first-timer.md), one test a finding, each failing on the lane as the lookers found it. "rules N" is
// looker-rules' finding N, "screen SN" looker-screen's, "first-timer N" looker-first-timer's.

import { describe, expect, it } from "vitest";
import type { Json } from "../../../packages/core/src/index.ts";
import { cardId, forecastTurn, mechValue, observe, wordsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { lineNarrate } from "../mechanics/line/observe.ts";
import { debtNarrate } from "../mechanics/debt/observe.ts";
import { bailiffSize } from "../mechanics/debt/fight.ts";
import { readStep } from "../players/record.ts";
import type { Ends } from "../mechanics/line/observe.ts";
import type { LineState } from "../mechanics/types.ts";
import { creditNamedLoss } from "../../../packages/discover/src/strength.ts";
import { cardFeatures, dot } from "../../../packages/sim/src/policy.ts";
import { PRIOR_RATES, PRIOR_WEIGHTS } from "../../../packages/sim/src/run-policy.ts";
import { card, foe } from "../content/keys.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { edit, endTurn, fightOf, inHand, play, read } from "./helpers/fight.ts";

type S = ReturnType<typeof fightOf>;
const lineView = (s: S): Json => (observe(game, s).screen as { mech?: { line?: Json } }).mech!.line!;
const endsOn = (s: S): Ends => (lineView(s) as unknown as { ends: Ends }).ends;
const said = (s: S): readonly string[] => lineNarrate(lineView(s), wordsOf(game));

describe("screen S1, rules 5, first-timer 1: with a Forewarned move hidden, no end of the turn is priced as free", () => {
  /** Two Long Masks, a line of 6 that has ridden a turn (so both moves are hidden), no Block. */
  const hiddenMasks = (block: number): S =>
    edit(game, fightOf(game, "a3_masks", Array(10).fill("brace"), { hp: 70, act: 3 }), (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 6 }];
      l.ridden = 1;
      es.enc.player.block = block;
    });

  it("screen S1: both ends name the hidden moves, and neither says the turn is free or that the line holds", () => {
    const s = hiddenMasks(0);
    const ends = endsOn(s);
    expect(ends.hidden.length).toBe(2);
    // The ride does bail, and does take health: the price shown must not say otherwise.
    const lost = 70 - endTurn(game, s, "ride").state.run.hp;
    expect(lost).toBeGreaterThan(0);
    const lines = said(s);
    const ride = lines.find((l) => l.startsWith("  If you ride on:"))!;
    const land = lines.find((l) => l.startsWith("  If you land:"))!;
    for (const l of [ride, land]) {
      expect(l).not.toMatch(/you take nothing(?! from the moves shown)/);
      expect(l).toMatch(/hidden/);
    }
    expect(ride).not.toMatch(/the line holds/);
  });
});

describe("screen S4, first-timer 3: each end's price names what it costs beside health", () => {
  /** A line of 6 that has not ridden, no Block, in `key`; `owed` debts with no gift. */
  const planted = (key: string, owed: number, act: 1 | 2 | 3 = 1): S =>
    edit(
      game,
      fightOf(game, key, Array(10).fill("brace"), { hp: 70, act, debt: (r) => ({ ...r, owed: Array.from({ length: owed }, (_, i) => ({ id: i + 1, gift: null, from: "card" as const })), nextId: owed + 1 }) }),
      (es) => {
        const l = es.enc.mech!["line"] as unknown as LineState;
        l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 6 }];
        es.enc.player.block = 0;
      },
    );

  it("screen S4: while she owes, a ride that bails says the bail brings a Bailiff in, and he does come", () => {
    const s = planted("a1_sacks", 1);
    const ride = endsOn(s).ride!;
    expect(ride.meets).toBe("bail");
    expect(ride.bailiff).toBe(true);
    expect(said(s).find((l) => l.startsWith("  If you ride on:"))).toMatch(/brings a Bailiff in at your next turn/);
    const next = endTurn(game, s, "ride").state;
    const standing = (next.screen as unknown as { enc: { mech: { debt: { standing: unknown[] } } } }).enc.mech.debt.standing;
    expect(standing.length).toBe(1);
    // Owing nothing, the same bail brings no one, and the line says no Bailiff.
    const free = planted("a1_sacks", 0);
    expect(endsOn(free).ride!.bailiff).toBe(false);
    expect(said(free).find((l) => l.startsWith("  If you ride on:"))).not.toMatch(/Bailiff/);
  });

  it("first-timer 3: the Bought's push is priced as the debt it opens, and while she owes a hit says she is Winded", () => {
    const s = planted("a2_debt", 0, 2);
    const ends = endsOn(s);
    const opens = (payload: string): number => {
      const after = endTurn(game, s, payload).state;
      return ((after.screen as { enc?: { mech?: { debt?: { owed: unknown[] } } } }).enc?.mech?.debt?.owed.length ?? 0);
    };
    expect(ends.ride!.owes).toBe(opens("ride"));
    expect(ends.ride!.owes).toBeGreaterThan(0);
    expect(said(s).find((l) => l.startsWith("  If you ride on:"))).toMatch(/you owe (one more debt|\d+ more debts)/);
    const owing = planted("a1_sacks", 1);
    expect(said(owing).find((l) => l.startsWith("  If you land:"))).toMatch(/Winded next turn/);
  });

  it("first-timer 3: a polish that takes tricks off a riding line is priced as the tricks it takes", () => {
    const s = edit(game, planted("a1_marble", 0), (es) => {
      es.enc.player.block = 99;
    });
    const ride = endsOn(s).ride!;
    expect(ride.lost).toBeGreaterThan(0);
    expect(said(s).find((l) => l.startsWith("  If you ride on:"))).toMatch(/the line loses (a trick|\d+ tricks)/);
  });
});

describe("rules 4 (bold.far-stronger, ask T5-strength-credit): a landing names the cards behind it", () => {
  it("the strength measure credits a landing's damage to the tricks in its line, and the spin's part to the spin trick", () => {
    let s = fightOf(game, "a1_sacks", ["ollie", "three_sixty", "ollie", "three_sixty", "ollie"], { hp: 70 });
    const before = s;
    s = play(game, s, inHand(game, s, "ollie")[0]!).state;
    s = play(game, s, inHand(game, s, "three_sixty")[0]!).state;
    const foe = read(game, s).enc.enemies[0]!.uid as number;
    const pre = s;
    const r = endTurn(game, s, `land:${foe}`);
    const dealt: Record<string, number> = {};
    const rest = creditNamedLoss(game, pre, r.events as never, (src, n) => void (dealt[src] = (dealt[src] ?? 0) + n));
    // Every point the landing took off the foes is some card's: none is left for the crediting that names no card.
    expect(JSON.stringify(rest)).not.toMatch(/"unit":\{"unit":"enemy"[^}]*\},"delta":-/);
    expect(Object.keys(dealt).sort()).toEqual(["360", "Ollie"]);
    // Ollie's 6 and the 360's 4 at x1.5: the 360 is credited its 4 and the whole of the spin's half more.
    expect(dealt["360"]!).toBeGreaterThan(dealt["Ollie"]!);
    void before;
  });
});

describe("rules 2 (LN90, ask T5-card-worth-check): the run policy sees what a trick and a debt do", () => {
  const score = (k: CardKey, fixed = false): number => dot(PRIOR_WEIGHTS, cardFeatures(game, card(k), fixed, PRIOR_RATES, {} as never));
  const fix = (k: CardKey): number => score(k, true) - score(k);

  it("rules 2: a trick's fix is worth more than Brace's, so a Rest fixes a trick", () => {
    for (const k of ["ollie", "boneless", "kickflip", "five_forty"] as const) expect(fix(k), k).toBeGreaterThan(fix("brace"));
  });

  it("rules 2: the 540 scores above every card of the starter, so a shop removes a starter card before it", () => {
    for (const k of ["ollie", "brace", "boneless"] as const) expect(score("five_forty"), k).toBeGreaterThan(score(k));
    expect(score("ollie")).toBeGreaterThan(0);
  });

  it("rules 2: Ask Them's debt is priced, so it scores below what its energy and draw alone would", () => {
    expect(score("ask_them")).toBeLessThan(score("brace"));
    expect(score("borrowed_air")).toBeLessThan(score("frontside_180"));
  });
});

describe("rules 3 (LN79, LN90): Ask Them at a boss is priced at what its Bailiff does to the ones still to come", () => {
  it("rules 3: owing two at the Pay Wagon, the debt Ask Them opens lowers the leaf by more than owing none", () => {
    const owing = (n: number): S =>
      fightOf(game, "a1_boss", ["ask_them", "brace", "brace", "brace", "brace"], { hp: 70, act: 1, debt: (r) => ({ ...r, owed: Array.from({ length: n }, (_, i) => ({ id: i + 1, gift: null, from: "card" as const })), nextId: n + 1 }) });
    const moved = (s: S): number => {
      const after = play(game, s, inHand(game, s, "ask_them")[0]!).state;
      return mechValue(read(game, after)) - mechValue(read(game, s));
    };
    const none = moved(owing(0));
    const two = moved(owing(2));
    // Round 2's leaf: -3.0 owing none, 0.0 owing two. Owing two, the third debt makes both Bailiffs still to come half
    // again bigger, so it costs more than the first did.
    expect(two).toBeLessThan(none - 5);
  });
});

describe("rules 6 (LN315, LN262): the forks job reads what a debt's Bailiff takes", () => {
  it("rules 6: a Bailiff's hits on her, in a real fight's log, are read as his", () => {
    let s = fightOf(game, "a1_boss", Array(10).fill("brace"), { hp: 70, act: 1, debt: (r) => ({ ...r, owed: [{ id: 1, gift: "nerve", from: "rest" as const }], nextId: 2 }) });
    let taken = 0;
    for (let k = 0; k < 3 && s.screen.screen === "encounter"; k++) {
      const r = endTurn(game, s);
      taken += readStep(r.events as never, 4).lostTo("Bailiff");
      s = r.state;
    }
    expect(taken).toBeGreaterThan(0);
  });
});

describe("screen S2, rules 9 (LN74, LN180): no move of a boss or a swarm does nothing once its summons stand", () => {
  it("screen S2, rules 9: every move of Lord Alabaster, the Crawlers and the Gorged Crawler hits, so a move at its cap is no idle turn", () => {
    for (const key of ["lord", "crawler", "swarm_mother"] as FoeKey[]) {
      const d = game.content.enemies[foe(key)]!;
      for (const a of d.pattern.actions) expect(a.effect.some((o) => o.op === "attack"), `${d.name}: ${a.name}`).toBe(true);
    }
  });
});

describe("first-timer 5, first-timer 2, screen S7: spin goes with its tricks, and its unwinding and a waiting Wind Up are said", () => {
  /** A riding-ready line in a1_marble (two Attendants, each polishing one trick first): Ollie, the 540 with its three half turns, an Ollie. */
  const spun = (): S =>
    edit(game, fightOf(game, "a1_marble", ["ollie", "five_forty", "brace", "brace", "brace", "brace"], { hp: 70 }), (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      const uid = (k: string): number => Number(Object.entries(es.run.deck).find(([, c]) => c.card === cardId(k))![0]);
      l.tricks = [
        { uid: uid("ollie"), key: "ollie", tier: 0, kind: null, adds: 6 },
        { uid: uid("five_forty"), key: "five_forty", tier: 0, kind: "spin", adds: 5 },
        { uid: 900, key: "ollie", tier: 0, kind: null, adds: 6 },
      ];
      l.half = 3;
      es.enc.player.block = 99;
    });

  it("first-timer 5: a polish that takes the 540 takes its spin, and the line lands with none", () => {
    const after = endTurn(game, spun(), "ride").state;
    const l = read(game, after).enc.mech!["line"] as unknown as LineState;
    expect(l.tricks.map((t) => t.key)).toEqual(["ollie"]);
    expect(l.half).toBe(0);
    expect((lineView(after) as unknown as { degrees: number }).degrees).toBe(0);
  });

  it("first-timer 2: the ride's price says the spin unwinds", () => {
    const s = edit(game, fightOf(game, "a1_sacks", ["ollie", "five_forty", "brace", "brace", "brace", "brace"], { hp: 70 }), (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "five_forty", tier: 0, kind: "spin", adds: 5 }];
      l.half = 3;
      es.enc.player.block = 99;
    });
    expect(said(s).find((l) => l.startsWith("  If you ride on:"))).toMatch(/its spin unwinds to 360/);
  });

  it("screen S7: a Wind Up played on a line with no spin trick says it waits for one", () => {
    const s = edit(game, fightOf(game, "a1_sacks", Array(6).fill("brace"), { hp: 70 }), (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 6 }];
      l.windUps = 1;
    });
    expect(said(s).some((l) => /Wound up: a half turn waits for a spin trick/.test(l))).toBe(true);
  });
});

describe("screen S3 (LN262): a card that opens a debt says what that debt costs", () => {
  const debtSaid = (s: S): readonly string[] => debtNarrate((observe(game, s).screen as { mech?: { debt?: Json } }).mech!.debt!, wordsOf(game));
  it("screen S3: Ask Them in hand names its Bailiff's size at what she owes now", () => {
    const s = fightOf(game, "a1_sacks", ["ask_them", "ask_them", "ask_them", "ask_them", "ask_them"], { hp: 70, act: 1, debt: (r) => ({ ...r, owed: [{ id: 1, gift: null, from: "card" as const }], nextId: 2 }) });
    const size = bailiffSize(game, s.run, 1);
    const line = debtSaid(s).find((l) => l.startsWith("Ask Them opens a debt"));
    expect(line).toBe(`Ask Them opens a debt: its Bailiff (${size.hp} health, hits ${size.hit}) comes for it at the boss, or after a bail.`);
  });
});

describe("first-timer 4: with no ride open, the intents are not read over a landing she has not chosen", () => {
  it("first-timer 4: Whistled, a foe a landing on him would fell is not read as one who will not live to act", () => {
    const s = edit(game, fightOf(game, "a1_poster", Array(6).fill("brace"), { hp: 70 }), (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.tricks = [{ uid: 900, key: "ollie", tier: 0, kind: null, adds: 10 }];
      l.whistled = true;
      const [first, second] = es.enc.enemies;
      first!.hp = 5;
      second!.hp = 40;
    });
    const es = read(game, s);
    const first = es.enc.enemies[0]!.uid;
    expect(forecastTurn(es).enemies.get(first)?.nothing).not.toBe("falls");
  });
});
