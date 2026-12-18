// The reading of counts (sim counts.ts, read in checks/content/counts-read.ts) on two faults the third game's T5 met
// (harness unit HW-b): a count whose job is to pay money read as doing nothing (ask beast T5-count-money), and a count a
// card reads played before the cards that raise it (ask beast T5-noise-order), with the makers of a count a module
// shows only while its reader is in hand found by no probe (ask beast T4-gated-makers); and a count whose work lands two
// turns after the step it is taken away on, read on that step alone as doing nothing (ask delve A3-counts-later). Each
// on the scaffold's pack.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import type { Action, ActionCardDef, CardFace, EncSim, EndTurnPayloads, EnemyId, EnemyOrigin, GameState, Json, Mechanic, Op } from "../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, cardId, emitMech, gainGold, loseHp, mechState, payloadsOf, step } from "../../packages/core/src/index.ts";
import { countRefs, laterMoves, makeBot, newStats, playMeasuredRun, readCounts, seedsOf, signature, simIn, withCount } from "../../packages/sim/src/index.ts";
import explained from "../checks/content/counts-explained.check.ts";
import { HEAT, heatGame, stokers, watchCount, withWatch } from "../plants/content/counts-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();
const face = (effect: Op[]): CardFace => ({ cost: 1, keywords: [], effect });

describe("a count whose job is to pay money", () => {
  // The purse: cards fill it, and as each turn ends it pays the run that much money (the third game's won dare pays
  // prize money as its door judges it). Before the money move, taken away it changed nothing the reading compared.
  const PURSE = watchCount("purse", "Cards fill it; as each turn ends it pays me that much money.", { raisedBy: ["card"], loweredBy: [], does: [{ move: "pays", when: "turn-end" }] });
  function purseGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [PURSE], [], stokers("purse"));
    const watch = g.rules.mechanics.risk!;
    const risk: Mechanic = {
      ...watch,
      hooks: { ...watch.hooks, turnEnd: (es: EncSim, s: Json) => void gainGold(es, (s as Record<string, number>)["purse"] ?? 0) },
      // Worth a little at the leaf, so the players fill it.
      value: (_es: EncSim, s: Json) => ((s as Record<string, number>)["purse"] ?? 0) * 0.5,
    };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("shows that it pays the run money at the turn's end, and passes", async () => {
    const v = await explained.run(purseGame(), ctx);
    expect(v.evidence).toMatch(/purse \(watch\.purse\): stood in \d+ fights, .*most pays the run money at the turn's end/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 120_000);
});

describe("a count a card reads, shown only while that card is in hand", () => {
  // Din: Clap raises it by 3 (and deals 1), Shout deals 2 and the din to every foe; it is gone as each turn starts, and
  // shown only while a Shout is in hand (the third game's big noise and Air Horn). A Shout alone outscores a Clap alone,
  // so one play at a time plays the Shout first, at a din of 0, and the din never does anything; a person claps first.
  const SHOUT = cardId("scaffold_shout");
  const CLAP = cardId("scaffold_clap");
  const card = (id: typeof SHOUT, name: string, effect: Op[]): ActionCardDef => ({ id, name, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face(effect), upgraded: face(effect) });
  const cards = [
    card(CLAP, "Clap", [{ op: "mech", id: "watch", ev: "din", n: 3 } as unknown as Op, { op: "damage", amount: 1, times: 1, target: { sel: "chosen" } } as Op]),
    card(SHOUT, "Shout", [{ op: "mech", id: "watch", ev: "shout", n: 2 } as unknown as Op]),
  ];
  const shoutInHand = (es: EncSim): boolean => es.enc.piles.hand.some((h) => es.run.deck[h.uid]?.card === SHOUT);
  const DIN = {
    ...watchCount("din", "Claps raise it this turn; a Shout adds it to the hit on every foe.", { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hurts", when: "card" }] }),
    read: (es: EncSim, s: Json) => (shoutInHand(es) ? ((s as Record<string, number>)["din"] ?? 0) : 0),
  };
  function dinGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [DIN], [], cards);
    const content = { ...g.content, starterDeck: [...g.content.starterDeck, CLAP, CLAP, SHOUT] };
    const watch = g.rules.mechanics.risk!;
    const risk: Mechanic = {
      ...watch,
      hooks: { turnStart: (_es: EncSim, s: Json) => void ((s as Record<string, number>)["din"] = 0) },
      cardOp: {
        apply: (es, s, ev, n) => {
          const w = s as Record<string, number>;
          if (ev === "din") w["din"] = (w["din"] ?? 0) + n;
          else for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, n + (w["din"] ?? 0));
        },
        text: (ev) => ev,
      },
      value: () => 0,
    };
    return { ...g, content, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("is read with its makers played before its reader, and shows what it does", async () => {
    const v = await explained.run(dinGame(), ctx);
    expect(v.evidence).toMatch(/din \(watch\.din\): stood in \d+ fights, .*most takes a foe's health as a card is played/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 120_000);
});

describe("a count the turn's end raises and the same step spends", () => {
  // The grudge: each turn's end raises it to 3, and as the next turn starts every foe loses that much and it is gone.
  // It never stands before a step, so taking it away before one read nothing (ask beast T4-count-same-step: the third
  // game's Cornered, raised by a burst and hitting in that step's foes' turn, read as doing nothing).
  const GRUDGE = watchCount("grudge", "Each turn's end raises it; as the next turn starts every foe loses that much.", { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-start" }] });
  function grudgeGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [GRUDGE], [], []);
    const watch = g.rules.mechanics.risk!;
    const risk: Mechanic = {
      ...watch,
      hooks: {
        turnEnd: (_es: EncSim, s: Json) => void ((s as Record<string, number>)["grudge"] = 3),
        turnStart: (es: EncSim, s: Json) => {
          const w = s as Record<string, number>;
          for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, w["grudge"] ?? 0);
          w["grudge"] = 0;
        },
      },
    };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("is read for what it does in the rest of the step it is raised in", async () => {
    const v = await explained.run(grudgeGame(), ctx);
    expect(v.evidence).toMatch(/grudge \(watch\.grudge\): stood in \d+ fights, raised by 0 fights' cards and \d+ fights' turns, .*most takes a foe's health as the next turn starts/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 120_000);
});

describe("a count the turn raises and a card the plain draft never takes raises too", () => {
  // Spark (asks last-train T4-counts-reading, only-skating T4-counts-payers): every turn's start raises it by one and it
  // hurts every foe by itself as each turn starts; six Stokes raise it too, rares the scaffold's rewards never offer, so
  // the plain player never holds one (only-skating's Hold, made by grabs and, under a gift, by the turn; last-train's free
  // flatcars, raised by the turn and by Cut Loose). Its true sentence says a card raises it. The reading read it again
  // with its makers only when no turn raised it, so it said "a card raises it, and no card did".
  const SPARK = watchCount("spark", "Every turn and every Stoke raise it, and as each turn starts every foe loses as much health as there is spark.", { raisedBy: ["card", "turn"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] });
  function sparkGame(): Game {
    const rare = stokers("spark").map((c) => ({ ...c, rarity: "rare" as const }));
    const g = withWatch(scaffold as unknown as Game, [SPARK], ["spark"], [], ["spark"]);
    return { ...g, content: { ...g.content, cards: { ...g.content.cards, ...Object.fromEntries(rare.map((c) => [c.id, c])) } } } as Game;
  }

  it("is read again with the cards that make it, whatever the turn raised, and passes", async () => {
    const v = await explained.run(sparkGame(), ctx);
    expect(v.evidence).toMatch(/spark \(watch\.spark\): stood in \d+ fights, raised by [1-9]\d* fights' cards and [1-9]\d* fights' turns.*\(with scaffold_stoke_spark_\d/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 300_000);
});

describe("a boss's own count no run reached", () => {
  // The hardest car's damage last run (ask last-train T4-counts-reading): read only while the Devil stands, and no plain
  // run reached him. Declared as standing in one case's fight alone (core CountDef.standsIn), it is listed apart.
  const DUE = { ...watchCount("due", "Read only in the last fight: it hurts every foe as each turn starts.", { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] }), standsIn: ["scaffold_nowhere"] };
  it("is listed apart, never failed as raised by nothing", async () => {
    const g = withWatch(scaffold as unknown as Game, [DUE], ["due"], []);
    const v = await explained.run(g, ctx);
    expect(codes(v), v.evidence).toEqual([]);
    expect(v.entries).toEqual([{ path: "mechanic watch.due" }]);
    expect(v.evidence).toMatch(/due \(watch\.due\): stands only in scaffold_nowhere's fight, which none of the 24 runs reached: not read here/);
  }, 300_000);
});

describe("a count whose work lands two turns later", () => {
  // The fuse (ask delve A3-counts-later): cards lay it; as each turn ends it is lit and goes out, and as the turn two past
  // the next starts every foe loses as much health as it held. A lit fuse hisses at every turn's end, so with it taken
  // away the copy and the fight as played part at the turn's end of each later step, before the hurt lands (delve's
  // noise: the mark it passes is told as the next turn starts, and what it wakes comes in a turn or two after). Read on
  // the step it is taken away on alone, it showed nothing (delve's noise on 670 steps).
  const FUSE = watchCount("fuse", "Cards lay it; as each turn ends it is lit, and as the turn two past the next starts every foe loses that much health.", { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-start" }] });
  type Fuse = Record<string, number>;
  /**
   * The fuse game: its count with `lands` as stated; `burns` false, a fuse that is lit and hisses and never hurts; `heat`,
   * with the heat fixture's count beside it, made by three Stokes of its own and burning every foe as each turn starts.
   */
  function fuseGame(lands: number | undefined, burns = true, heat = false): Game {
    const g = withWatch(scaffold as unknown as Game, [lands === undefined ? FUSE : { ...FUSE, lands }, ...(heat ? [HEAT] : [])], [], [...stokers("fuse"), ...(heat ? stokers("heat", 3) : [])]);
    const watch = g.rules.mechanics.risk!;
    const due = (turn: number) => `due${turn}`;
    const lit = (w: Fuse) => Object.entries(w).reduce((n, [k, v]) => (k.startsWith("due") ? n + v : n), 0);
    const risk: Mechanic = {
      ...watch,
      hooks: {
        turnEnd: (es: EncSim, s: Json) => {
          const w = s as Fuse;
          const n = w["fuse"] ?? 0;
          if (n > 0) w[due(es.enc.turn + 3)] = (w[due(es.enc.turn + 3)] ?? 0) + n;
          w["fuse"] = 0;
          if (lit(w) > 0) emitMech(es, "watch", "hiss", lit(w));
        },
        turnStart: (es: EncSim, s: Json) => {
          const w = s as Fuse;
          const n = w[due(es.enc.turn)] ?? 0;
          delete w[due(es.enc.turn)];
          if (burns && n > 0) for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, n);
          const h = w["heat"] ?? 0;
          if (h > 0) for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, h);
        },
      },
      // Worth its health on each foe standing at the leaf, laid or lit, so the players lay it; heat as the heat fixture.
      value: (es: EncSim, s: Json) => ((s as Fuse)["fuse"] ?? 0) + (lit(s as Fuse) + ((s as Fuse)["heat"] ?? 0)) * es.enc.enemies.length,
    };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("is followed the two turns its module states, and shows that it hurts every foe as a later turn starts", async () => {
    const v = await explained.run(fuseGame(2), ctx);
    expect(v.evidence).toMatch(/fuse \(watch\.fuse\): stood in \d+ fights, raised by [1-9]\d* fights' cards and 0 fights' turns, showed what it does in [1-9]\d* \(followed 2 turns past the next turn's start\), most takes a foe's health as the next turn starts/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 300_000);

  it("shows nothing where it is read on its one step, followed a turn short, or followed and never hurts", async () => {
    for (const [lands, burns] of [[undefined, true], [1, true], [2, false]] as const) {
      const v = await explained.run(fuseGame(lands, burns), ctx);
      expect(codes(v), `lands ${lands}, burns ${burns}: ${v.evidence}`).toEqual(["content.count-says-otherwise", "content.count-shows-nothing"]);
      expect(v.faults!.find((f) => f.code === "content.count-shows-nothing")!.message).toMatch(lands === undefined ? /showed what it does in 0 \(taken away on \d+ steps, the step went/ : new RegExp(`showed what it does in 0 \\(taken away on \\d+ steps and followed ${lands === 1 ? "1 turn" : "2 turns"} past the next turn's start, the fight went`));
    }
  }, 600_000);

  // Heat and the fuse both take every foe's health as a turn starts, the fuse only on the steps its follow reads. The
  // stand-ins compare the one step, so the fuse is no candidate to stand in for heat (review of ask delve
  // A3-counts-later: the trial was chosen by the later signature and run on the one step).
  it("tries no count as a stand-in for a job it shows only on the steps past the one it was taken away on", () => {
    const g = fuseGame(2, true, true);
    const r = readCounts(g, makeBot(g, { bot: "greedy" }), "greedy", { seeds: seedsOf("dev", 4), difficulty: "hard", steps: 20 });
    const [fuse, heat] = ["watch.fuse", "watch.heat"].map((k) => r.counts.find((c) => c.key === k)!);
    const burn = "hurts a foe at turn-start";
    expect(fuse!.moves.map(signature), JSON.stringify(fuse)).toContain(burn);
    expect(heat!.moves.map(signature), JSON.stringify(heat)).toContain(burn);
    expect(heat!.standIns, JSON.stringify(heat)).toEqual({});
  }, 300_000);

  // The match (review of ask delve A3-counts-later): each Stoke lights the match laid before it this turn and lays its
  // own, and one still unlit as the turn ends goes out; a lit match burns every foe as the turn two past the next starts.
  // It does its work on a card's play alone (taken away as a turn ends, it would have gone out anyway), so the reading
  // follows the play's step through the rest of its turn and `lands` turns more. The fuse stands before a turn's end too,
  // and that step alone carried its reading, so a play's step followed a turn short passed unseen.
  const MATCH = watchCount("match", "Each Stoke lights the match laid before it this turn, and as the turn two past the next starts every foe loses that much health.", { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-start" }] });
  function matchGame(lands: number): Game {
    const g = withWatch(scaffold as unknown as Game, [{ ...MATCH, lands }], [], stokers("match"));
    const watch = g.rules.mechanics.risk!;
    const due = (turn: number) => `due${turn}`;
    const lit = (w: Fuse) => Object.entries(w).reduce((n, [k, v]) => (k.startsWith("due") ? n + v : n), 0);
    const risk: Mechanic = {
      ...watch,
      hooks: {
        turnEnd: (_es: EncSim, s: Json) => void ((s as Fuse)["match"] = 0),
        turnStart: (es: EncSim, s: Json) => {
          const w = s as Fuse;
          const n = w[due(es.enc.turn)] ?? 0;
          delete w[due(es.enc.turn)];
          if (n > 0) for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, n);
        },
      },
      cardOp: {
        apply: (es, s, _ev, n) => {
          const w = s as Fuse;
          if ((w["match"] ?? 0) > 0) w[due(es.enc.turn + 3)] = (w[due(es.enc.turn + 3)] ?? 0) + w["match"]!;
          w["match"] = n;
        },
        text: (ev) => ev,
      },
      // Worth its health on each foe standing at the leaf once lit, so the players play two Stokes in a turn.
      value: (es: EncSim, s: Json) => lit(s as Fuse) * es.enc.enemies.length,
    };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("is followed from a card's play through the rest of that turn and the turns its module states", async () => {
    const v = await explained.run(matchGame(2), ctx);
    expect(v.evidence).toMatch(/match \(watch\.match\): stood in \d+ fights, raised by [1-9]\d* fights' cards and 0 fights' turns, showed what it does in [1-9]\d* \(followed 2 turns past the next turn's start\)( \(with [^)]*\))?, most takes a foe's health as the next turn starts/);
    expect(codes(v), v.evidence).toEqual([]);
    const short = await explained.run(matchGame(1), ctx);
    expect(codes(short), short.evidence).toEqual(["content.count-says-otherwise", "content.count-shows-nothing"]);
  }, 600_000);

  // The latch (review of ask delve A3-counts-later): cards raise it; a turn that ends on it frees the next turn's end,
  // which then spends cards and, spending any, burns every foe as the turn after it starts; a turn not freed ends on no
  // spend. Taken away, the copy refuses the freed turn's spend and ends on none, the menu's first: the refusal is read
  // there, and past it the copy no longer plays as the fight was played, so the burn its spend missed is not read.
  const LATCH = { ...watchCount("latch", "Cards raise it; a turn that ends on it frees the next turn's end to spend.", { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "play", when: "turn-end" }] }), lands: 2 };
  function latchGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [LATCH], [], stokers("latch"));
    const watch = g.rules.mechanics.risk!;
    const ends = payloadsOf(g);
    const due = (turn: number) => `due${turn}`;
    const menu = (es: EncSim): readonly string[] => {
      const all = ends.menu(es);
      if ((mechState(es, watch) as unknown as Fuse)["free"] !== es.enc.turn) return all.slice(0, 1);
      const spends = all.filter((p) => ends.cards(p).length > 0);
      return spends.length > 0 ? spends : all;
    };
    const endTurn: EndTurnPayloads = {
      ...ends,
      menu,
      problem: (es, p) => ends.problem(es, p) ?? (menu(es).includes(p) ? null : "the latch holds this turn's end"),
      search: {
        ...ends.search,
        seeds: (es, all) => {
          const held = ends.search.seeds(es, all).filter((p) => menu(es).includes(p));
          return held.length > 0 ? held : menu(es).slice(0, 1);
        },
      },
    };
    const risk: Mechanic = {
      ...watch,
      hooks: {
        turnEnd: (es: EncSim, s: Json, end) => {
          const w = s as Fuse;
          if (w["free"] === es.enc.turn && ends.cards(end.payload).length > 0) w[due(es.enc.turn + 2)] = 3;
          w["free"] = (w["latch"] ?? 0) > 0 ? es.enc.turn + 1 : 0;
          w["latch"] = 0;
        },
        turnStart: (es: EncSim, s: Json) => {
          const w = s as Fuse;
          const n = w[due(es.enc.turn)] ?? 0;
          delete w[due(es.enc.turn)];
          if (n > 0) for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, n);
        },
      },
      // Worth a burn on each foe standing at the leaf once the next turn's end is freed, so the players raise it.
      value: (es: EncSim, s: Json) => ((s as Fuse)["free"] === es.enc.turn + 1 ? 3 * es.enc.enemies.length : 0),
    };
    const defining = { ...g.rules.mechanics.defining, endTurn };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining, risk } } } as Game;
  }

  it("follows a copy no further than a turn's end it refuses", () => {
    const g = latchGame();
    const r = readCounts(g, makeBot(g, { bot: "greedy" }), "greedy", { seeds: seedsOf("dev", 4), difficulty: "hard", steps: 20 });
    const latch = r.counts.find((c) => c.key === "watch.latch")!;
    expect(latch.moves.map(signature), JSON.stringify(latch)).toContain("play the play at turn-end");
    expect(latch.moves.map(signature), JSON.stringify(latch)).not.toContain("hurts a foe at turn-start");
  }, 300_000);

  /** The first turn's end of the heat fixture's first fight: the state before it, and its later step read on two states. */
  let built: ReturnType<typeof firstTurnEnd> | undefined;
  const turnEnd = () => (built ??= firstTurnEnd());
  function firstTurnEnd() {
    // A second kind of foe beside the dummy, whose fall is no goal of the case: a dummy's fall wins the fight.
    const heated = heatGame(scaffold as unknown as Game);
    const dummy = Object.values(heated.content.enemies)[0]!;
    const BYSTANDER = "scaffold_bystander" as EnemyId;
    const g = { ...heated, content: { ...heated.content, enemies: { ...heated.content.enemies, [BYSTANDER]: { ...dummy, id: BYSTANDER, name: "Scaffold Bystander" } } } } as Game;
    const heat = countRefs(g).find((c) => c.key === "watch.heat")!;
    let at: { readonly state: GameState; readonly action: Action } | null = null;
    playMeasuredRun(g, seedsOf("dev", 1)[0]!, makeBot(g, { bot: "greedy" }), newStats(), {
      difficulty: "hard",
      cap: 20_000,
      tier0: "off",
      onStep: (seen) => {
        if (at === null && seen.before.screen.screen === "encounter" && seen.action.t === "endTurn") at = { state: seen.before, action: seen.action };
      },
    });
    const { state, action } = at!;
    const taken = (s: GameState) => {
      const r = step(g, s, action, { events: true });
      if (!r.ok) throw new Error("the step was refused");
      return { ok: true as const, state: r.state, events: r.events };
    };
    const later = (pa: GameState, pb: GameState) => laterMoves(g, action, pa, taken(pa), pb, taken(pb), countRefs(g), heat);
    /** A bystander brought into `s` (just in, so it sits out the foes' turn), by `origin` or as an arrival now. */
    const joined = (s: GameState, hp: number, origin?: string) => {
      const es = simIn(g, s);
      addEnemy(es, BYSTANDER, { origin: (origin ?? arrivalOrigin(es, BYSTANDER)) as EnemyOrigin, cast: null, ownStep: null, from: null, hp });
      return s;
    };
    return { g, heat, state, later, joined };
  }

  // A later step is taken by two fights that already differ (delve's noise brought a foe in that the copy never met, and
  // the course's Work hit it at every turn's end: the noise read as hurting foes at the turn's end in 8 fights).
  it("reads on a later step what that step did, on the foes both fights hold", () => {
    const { g, heat, state, later, joined } = turnEnd();
    // The copy: heat 3, burning every foe as the next turn starts. The fight as played: the same, with a foe the copy does
    // not hold (the burn takes 3 of its 10 health) and 5 more money.
    const pa = joined(withCount(g, state, heat, 3), 10);
    pa.run.gold += 5;
    expect(later(pa, withCount(g, state, heat, 3))).toEqual([]);
    // With no heat on the copy, the foes both hold lose less there, as the next turn starts.
    expect(later(pa, withCount(g, state, heat, 0))).toEqual([{ move: "hurts", when: "turn-start", on: "a foe" }]);
  });

  it("never reads a foe only one fight holds, falling, as a foe the count took out or kept in", () => {
    const { g, heat, state, later, joined } = turnEnd();
    // Heat 3 in both; the one fight's own foe has 2 health and falls to the burn.
    expect(later(joined(withCount(g, state, heat, 3), 2), withCount(g, state, heat, 3))).toEqual([]);
    expect(later(withCount(g, state, heat, 3), joined(withCount(g, state, heat, 3), 2))).toEqual([]);
  });

  // A foe's uid is its place among the fight's arrivals (core encounter.ts newEnemy), so the arrival the count brought in
  // moves every later one's: paired by uid, a wave's foe in the copy was read as the count's arrival in the fight as
  // played, and the reading said the count kept a foe in and hurt one, which neither fight showed.
  it("holds a foe for one in both fights by where it came in, not by its place among the arrivals", () => {
    const { g, heat, state, later, joined } = turnEnd();
    // The fight as played: the count's arrival (10 health), then a wave's foe (2 health). The copy: the same wave's foe
    // alone. Heat 3 in both: the wave's foe falls in both, and every foe both hold loses as much in each.
    const pa = joined(joined(withCount(g, state, heat, 3), 10), 2, "w9s0");
    const pb = joined(withCount(g, state, heat, 3), 2, "w9s0");
    expect(later(pa, pb)).toEqual([]);
    // With no heat on the copy, the wave's foe falls in the fight as played alone.
    expect(later(pa, joined(withCount(g, state, heat, 0), 2, "w9s0"))).toEqual([
      { move: "out", when: "turn-start", on: "a foe" },
      { move: "hurts", when: "turn-start", on: "a foe" },
    ]);
  });
});
