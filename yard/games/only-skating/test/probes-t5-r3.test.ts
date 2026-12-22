// T5 r3 p0: the defects the round's lookers found (runs/only-skating/results/T5/r3/p0/looker-rules.md, looker-screen.md,
// looker-first-timer.md), one test a finding. "rules N" is looker-rules' finding N, "screen SN" looker-screen's,
// "first-timer N" looker-first-timer's. T4 round 4 (unit forks) carries each finding whose class still holds on the
// decided rules, on the pack as it stands: rules 4 (the strength measure credits a landing to its cards), rules 2's
// first two (the run policy prices a trick's fix and the 540), rules 6 (the forks job reads what a Bailiff takes), S2
// and rules 9 (no idle move of a boss or a swarm), first-timer 4 (intents not read over a landing she has not chosen).
// Dropped with their rules: S1, rules 5 and first-timer 1 (round 2's priced ends; promise 42 holds the Forewarned now),
// S4 and first-timer 3 (the bail's Bailiff, the Bought's debt, the polish's price), rules 2's third and rules 3 and S3
// (Ask Them and Borrowed Air are gone), first-timer 5, first-timer 2 and S7 (half turns and Wind Up's unwinding).

import { describe, expect, it } from "vitest";
import { forecastTurn } from "../../../packages/core/src/index.ts";
import { creditNamedLoss } from "../../../packages/discover/src/strength.ts";
import { cardFeatures, dot, ratesIn } from "../../../packages/sim/src/policy.ts";
import { PRIOR_RATES, PRIOR_WEIGHTS } from "../../../packages/sim/src/run-policy.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { card, foe } from "../content/keys.ts";
import { BLESSINGS_OF, type DebtRun, type LineState, emptyBar } from "../mechanics/types.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { readStep } from "../players/record.ts";
import { edit, endTurn, fightOf, inHand, play, read } from "./helpers/fight.ts";

type S = ReturnType<typeof fightOf>;

describe("rules 4 (bold.far-stronger, ask T5-strength-credit): a landing names the cards behind it", () => {
  it("the strength measure credits a landing's damage to the cards in its line, the spin trick its multiplied points", () => {
    let s = fightOf(game, "a1_sacks", ["ollie", "three_sixty", "ollie", "three_sixty", "ollie"], { hp: 70 });
    s = play(game, s, inHand(game, s, "ollie")[0]!).state;
    s = play(game, s, inHand(game, s, "three_sixty")[0]!).state;
    const target = read(game, s).enc.enemies[0]!.uid as number;
    const pre = s;
    const r = endTurn(game, s, `land:${target}`);
    const dealt: Record<string, number> = {};
    const rest = creditNamedLoss(game, pre, r.events as never, (src, n) => void (dealt[src] = (dealt[src] ?? 0) + n));
    // Every point the landing took off the foes is some card's: none is left for the crediting that names no card.
    expect(JSON.stringify(rest)).not.toMatch(/"unit":\{"unit":"enemy"[^}]*\},"delta":-/);
    const [ollie, spin] = [game.content.cards[card("ollie")]!.name, game.content.cards[card("three_sixty")]!.name];
    expect(Object.keys(dealt).sort()).toEqual([spin, ollie].sort());
    // Ollie's points add after spin; the 360's are multiplied by its own spins.
    expect(dealt[spin]!).toBeGreaterThan(0);
    expect(dealt[ollie]!).toBeGreaterThan(0);
  });
});

describe("rules 2 (LN90, ask T5-card-worth-check): the run policy sees what a trick does", () => {
  // Read as the run policy reads a card: in the deck it would join, here the starter's.
  const starter = [...game.content.starterDeck].map((c, uid) => ({ uid, card: c, upgraded: false }));
  const rates = ratesIn(game, { rates: PRIOR_RATES }, starter as never, []);
  const score = (k: CardKey, fixed = false): number => dot(PRIOR_WEIGHTS, cardFeatures(game, card(k), fixed, rates, {} as never));
  const fix = (k: CardKey): number => score(k, true) - score(k);

  // The policy reads a trick's symbols: a fix that adds one is worth more than Brace's draw. (A fix that only draws, as
  // Kickflip's, is worth what Brace's is.)
  it("rules 2: a trick's fix that adds a symbol is worth more than Brace's, so a Rest fixes a trick", () => {
    for (const k of ["kick_turn", "tail_grab", "hang_on"] as const) expect(fix(k), k).toBeGreaterThan(fix("brace"));
  });

  it("rules 2: the 540 scores above every card of the starter, so a shop removes a starter card before it", () => {
    for (const k of ["ollie", "brace", "boneless"] as const) expect(score("five_forty"), k).toBeGreaterThan(score(k));
  });
});

describe("rules 6 (LN315, LN262): the forks job reads what a debt's Bailiff takes", () => {
  it("rules 6: a Bailiff's hits on her, in a real fight's log, are read as his", () => {
    const blessing = BLESSINGS_OF.session[0];
    const god = blessingDef("session", blessing).god;
    const owe = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: blessing, god, act: 1, debt: 1, awake: false }], owed: [{ id: 1, god, blessing, act: 1, from: "stash" }], nextId: 2 });
    let s = fightOf(game, "a1_sacks", Array(10).fill("brace"), { hp: 70, act: 1, debt: owe });
    let taken = 0;
    for (let k = 0; k < 3 && s.screen.screen === "encounter"; k++) {
      const names = new Set(read(game, s).enc.enemies.filter((e) => game.content.enemies[e.enemy]?.role === "bailiff" || (e.enemy as string).startsWith("bailiff")).map((e) => game.content.enemies[e.enemy]!.name));
      const r = endTurn(game, s, "ride");
      taken += readStep(r.events as never).lostTo(names);
      s = r.state;
    }
    expect(taken).toBeGreaterThan(0);
  });
});

describe("screen S2, rules 9 (LN74): no move of a boss or a swarm does nothing once its summons stand", () => {
  it("screen S2, rules 9: every move of Lord Alabaster, the Crawlers and the Gorged Crawler hits, so a move at its cap is no idle turn", () => {
    for (const key of ["lord", "crawler", "swarm_mother"] as FoeKey[]) {
      const d = game.content.enemies[foe(key)]!;
      for (const a of d.pattern.actions) expect(a.effect.some((o) => o.op === "attack"), `${d.name}: ${a.name}`).toBe(true);
    }
  });
});

describe("first-timer 4: with no ride open, the intents are not read over a landing she has not chosen", () => {
  it("first-timer 4: Whistled, a foe a landing on him would fell is not read as one who will not live to act", () => {
    const s: S = edit(game, fightOf(game, "a1_poster", Array(6).fill("brace"), { hp: 70 }), (es) => {
      const l = es.enc.mech!["line"] as unknown as LineState;
      l.cards = [{ uid: 900, key: "ollie", tier: 0, points: 10, plain: true, put: emptyBar() }];
      l.plainPoints = 10;
      l.whistled = true;
      const [first, second] = es.enc.enemies;
      first!.hp = 5;
      if (second !== undefined) second.hp = 40;
    });
    const es = read(game, s);
    const first = es.enc.enemies[0]!.uid;
    expect(forecastTurn(es).enemies.get(first)?.nothing).not.toBe("falls");
  });
});
