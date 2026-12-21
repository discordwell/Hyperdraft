// The fall's worth (T4 unit fall-value, 2026-12-19; 6.1 `value`, `wonValue`, `progress`, `cardWorth`, `relicWorth`):
// in health, sized from the rules and shown by behaviour, never by a win rate (X4-contract, "A module's value at the
// search's leaf"). Its parts on planted fights; a won leaf's deeds; the searching player with it and without it: her
// followers eat a full fall under the hunter's Eat, eat the food the hunt would eat next, and strike for the win; the
// hunter's health lost as progress, which never falls; and the run policy's prices, Hot Plume the strongest card on the
// whale (LN2075).
//
// Each behaviour is an example written as a function of the game, so a break runs the same example on a planted copy.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { actionId, caseId, cardId, cloneState, createLog, encSim, endTurnThroughEnemyTurn, mechValue, observe, payloadsOf } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import contractCheck from "../../../harness/checks/mechanic/contract.check.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { STARTER, STATUS } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import { fallAmountNow } from "../mechanics/fall/observe.ts";
import { DISC, FOE_HP, HUNTER_GROWN, HUNTER_PRICE, KIN_POWER, SOURCE_LAID, fallCardWorth, fallParts, fallProgress, fallRelicWorth, fallValue, fallWonValue } from "../mechanics/fall/value.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState, Follower } from "../mechanics/types.ts";
import { act, edit, fightOf, inHand, read } from "./helpers/fight.ts";
import { HUNT, KEEPSAKE_RELICS, deal, game as fixture, failsItsCheck, ids, withFall, withFallModule } from "./helpers/fixture.ts";
import { testKey, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);
const YARD = new URL("../../../", import.meta.url).pathname;
/** The makers and their sources, for the greedy player's fights. */
const MAKERS = ["source-heat", "source-heat", "source-drift", "source-drift", "settle", "spout", "vent-shrimp", "glass-shrimp", "vent-keeper", "grouper", "rockfish", "hot-plume"];
const DECK = ["source-drift", "rockfish"];
/** The whale opens on a fall of 20 (synthesis 12; content/keys.ts, boss-3). */
const WHALE_FALL = 20;

const fallIn = (g: Game, s: GameState): FallState => fallOf(read(g, s))!;
const partsOf = (g: Game, s: GameState) => fallParts(read(g, s), fallIn(g, s));
/** A follower joined ready (not new), with bites eaten. */
function ready(es: ReturnType<typeof read>, f: FallState, kind: string, bites = 0): Follower {
  const x = join(es, f, kind === "fry" ? "fry" : idOf(kind), null, 0);
  if (x === null) throw new Error("the floor is full");
  x.isNew = false;
  x.bites = bites;
  return x;
}

/** The greedy player's fights on `g`: every state it steps from, in order, each fight's own. */
function greedyFights(g: Game): GameState[][] {
  return [HUNT.pack, HUNT.fed, testKey("eats")].map((hunt) => {
    const player = makeBot(g, { bot: "greedy" });
    player.reset();
    const states: GameState[] = [];
    let s = deal(g, hunt, MAKERS, { hp: 60 });
    for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
      states.push(s);
      s = act(g, s, player.decide(observe(g, s), publicModel(g, s)).key).state;
    }
    return states;
  });
}

/** The searching player's first end of the turn on `s`: the cards it plays first are played. */
function firstEnd(g: Game, s0: GameState): string {
  const player = makeBot(g, { bot: "t2" });
  player.reset();
  let s = s0;
  for (let i = 0; i < 20; i++) {
    const key = player.decide(observe(g, s), publicModel(g, s)).key;
    if (key.startsWith("endTurn:")) return key;
    s = act(g, s, key).state;
  }
  throw new Error("no end of the turn in 20 steps");
}
const orders = (key: string): string[] => key.slice("endTurn:".length).split(";")[0]!.split(",").filter((o) => o !== "");

// ---- the examples, each a function of the game ------------------------------------------------------------------------

/** The modules' value reads the state without changing it and is a finite number, at every state and every leaf (a won one too) the greedy player's fights reach. */
function valueReadsOnly(g: Game): void {
  let leaves = 0;
  for (const fight of greedyFights(g))
    for (const s of fight) {
      const before = JSON.stringify(s);
      expect(Number.isFinite(mechValue(read(g, s)))).toBe(true);
      expect(JSON.stringify(s)).toBe(before);
      const leaf = cloneState(s);
      const es = encSim({ game: g, state: leaf, log: createLog(false) });
      endTurnThroughEnemyTurn(es, payloadsOf(g).menu(es)[0] ?? "");
      if (es.enc.outcome === "loss") continue;
      const at = JSON.stringify(leaf);
      expect(Number.isFinite(mechValue(es))).toBe(true);
      expect(JSON.stringify(leaf)).toBe(at);
      leaves++;
    }
  expect(leaves).toBeGreaterThan(20);
}

/** Progress is a share from 0 to 1 and never falls inside a fight: the greedy player's fights, and a Bite. */
function progressNeverFalls(g: Game): void {
  const progressOf = (s: GameState): number => g.rules.mechanics.defining.progress!(read(g, s), fallIn(g, s) as unknown as Json);
  for (const fight of greedyFights(g)) {
    let was = 0;
    for (const s of fight) {
      const p = progressOf(s);
      expect(p).toBeGreaterThanOrEqual(was);
      expect(p).toBeLessThanOrEqual(1);
      was = p;
    }
  }
  const s = deal(g, HUNT.alone, DECK, { hp: 60 });
  expect(progressOf(s)).toBe(0);
  const bitten = act(g, s, "endTurn:;bite").state;
  expect(progressOf(bitten)).toBeGreaterThan(0);
}

/** The full fall of promise 25 (Eat 4, a fall of 10) with two fry: her followers eat it on her first turn. */
function eatsAFullFall(g: Game): boolean {
  const s = edit(g, fightOf(g, testKey("full-fall"), ids(STARTER), { hp: 60 }), (es) => {
    const f = fallOf(es)!;
    ready(es, f, "fry");
    ready(es, f, "fry");
  });
  return orders(firstEnd(g, s)).some((o) => o.endsWith(":e"));
}

/** The hunter shows Eat 3 over a fall of 2 and her Rockfish stands ready: she eats it first. */
function eatsBeforeTheHunt(g: Game): boolean {
  const s = edit(g, fightOf(g, testKey("eats"), ids(DECK), { hp: 60 }), (es) => {
    const f = fallOf(es)!;
    f.fall = 2;
    ready(es, f, "rockfish");
    es.enc.enemies[0]!.intent = { action: actionId("eat_3"), hesitate: false };
  });
  return orders(firstEnd(g, s)).includes("1:e");
}

/** The hunter at 2 health over a fall of 2, her Rockfish ready: she strikes, and wins. */
function strikesForTheWin(g: Game): boolean {
  const s = edit(g, fightOf(g, HUNT.alone, ids(DECK), { hp: 60 }), (es) => {
    const f = fallOf(es)!;
    f.fall = 2;
    ready(es, f, "rockfish");
    es.enc.enemies[0]!.hp = 2;
  });
  const key = firstEnd(g, s);
  return orders(key).includes("1:s") && act(g, s, key).state.screen.screen !== "encounter";
}

// ---- the contract's probe ------------------------------------------------------------------------------------------------

const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "pelagic", plan, root: YARD, stamp, workers: 1, plant: null };
const codes = (v: Verdict): string[] => (v.faults ?? []).map((f) => f.code);

describe("the fall's worth at a leaf, in health: what the chassis's leaf does not count", () => {
  it("the hunter: its health at the fall's price beside the chassis's, its Grown and Bold as the hits to come, its strikes over the turns it has left", () => {
    const s = deal(game, HUNT.alone, DECK, { hp: 60 });
    const at = (change: (f: FallState, es: ReturnType<typeof read>) => void) => partsOf(game, withFall(game, s, change)).hunter;
    const base = at(() => {});
    // The fixture's hunter (20 health, strikes 3 in one move of three), no follower: four turns left.
    expect(base).toBeCloseTo(-(HUNTER_PRICE - FOE_HP) * 20 - 0.6 * 4 * (1 / 3) * 3, 9);
    expect(at((f, es) => void (f.grown[String(theHunter(es))] = 2)) - base).toBeCloseTo(-2 * HUNTER_GROWN, 9);
    expect(at((f) => void (f.boldSum = 3)) - base).toBeCloseTo(-3 * HUNTER_GROWN, 9);
    // A floor that fells it sooner leaves it fewer strikes: four Rockfish (8 a turn) fell 20 in two and a half turns.
    const floor = at((f, es) => ["rockfish", "rockfish", "rockfish", "rockfish"].forEach((k) => ready(es, f, k)));
    expect(floor - base).toBeCloseTo(0.6 * (4 - 2.5) * (1 / 3) * 3, 9);
  });

  it("a kin: its power, Grown with it, as the hits to come", () => {
    const s = deal(game, HUNT.pack, DECK, { hp: 60 });
    expect(partsOf(game, s).kin).toBeCloseTo(-2 * KIN_POWER * 1, 9);
    const kin = read(game, s).enc.enemies[1]!.uid;
    expect(partsOf(game, withFall(game, s, (f) => void (f.grown[String(kin)] = 2))).kin).toBeCloseTo(-KIN_POWER * (1 + 3), 9);
  });

  it("a follower: its lasting power over the turns the hunt has left, its toughness and its body; a pump this round is no lasting power", () => {
    const s = deal(game, HUNT.alone, DECK, { hp: 60 });
    const one = withFall(game, s, (f, es) => void ready(es, f, "rockfish"));
    // A Rockfish 2/2 against 20 health: four turns ahead at most, at 0.9 x 4 x 0.6 a point of power.
    expect(partsOf(game, one).followers).toBeCloseTo(2 * 0.9 * 4 * 0.6 + 2 * 0.4 + 1, 9);
    const pumped = withFall(game, one, (f) => void (f.followers[0]!.pump = { power: 3, toughness: 3 }));
    expect(partsOf(game, pumped).followers).toBeCloseTo(partsOf(game, one).followers, 9);
    // One that ate 2 is 4/4 for the rest of the fight.
    const fed = withFall(game, one, (f) => void (f.followers[0]!.bites = 2));
    expect(partsOf(game, fed).followers).toBeGreaterThan(partsOf(game, one).followers);
  });

  it("the fall: hers where she has a follower to eat it, the hunt's where a foe eats; her hand and her sources", () => {
    const alone = deal(game, HUNT.alone, DECK, { hp: 60 });
    const fall4 = (s: GameState) => withFall(game, s, (f) => void (f.fall = 4));
    // The fixture's hunter Eats: with no follower of hers the fall is the hunt's.
    expect(partsOf(game, fall4(alone)).fall).toBeCloseTo(-4 * 0.3, 9);
    const hers = withFall(game, alone, (f, es) => void ready(es, f, "rockfish"));
    expect(partsOf(game, fall4(hers)).fall).toBeCloseTo(4 * 0.35 - 4 * 0.3, 9);
    // The plain hunter never eats.
    const plain = deal(game, testKey("plain"), DECK, { hp: 60 });
    expect(partsOf(game, fall4(plain)).fall).toBe(0);
    // A hand of a source and a Rockfish: the source is next turn's land drop, a laid source a turn off (F15, the draw);
    // a source laid.
    expect(partsOf(game, alone).hand).toBeCloseTo(SOURCE_LAID * DISC + 1, 9);
    const two = deal(game, HUNT.alone, [...DECK, "source-glow"], { hp: 60 });
    expect(partsOf(game, two).hand).toBeCloseTo(SOURCE_LAID * DISC + SOURCE_LAID * DISC ** 2 + 1, 9);
    const laid = act(game, alone, `play:${inHand(game, alone, idOf("source-drift"))[0]}`).state;
    expect([partsOf(game, laid).hand, partsOf(game, laid).sources]).toEqual([1, 2]);
  });

  it("a won leaf carries the deeds done alone, at their catch, times the run's worth", () => {
    const deeds = { ...game.content.cases[caseId(HUNT.alone)]!, id: caseId("fixture_deeds"), mech: { fall: { deeds: ["together", "crowd"] } } };
    const g: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [deeds.id]: deeds } } };
    const s = edit(g, fightOf(g, "fixture_deeds", ids(DECK), { hp: 60 }), (es) => {
      const f = fallOf(es)!;
      ready(es, f, "grouper");
      ready(es, f, "goatfish");
    });
    const won = (x: GameState, runWorth?: number) => fallWonValue(read(g, x), fallIn(g, x), runWorth);
    // Bring everyone through is done (Bosun and Whisk stand); Win in a crowd wants a third: 10 catch, 1 health.
    expect(won(s)).toBeCloseTo(1, 9);
    expect(won(withFall(g, s, (f, es) => void ready(es, f, "rockfish")))).toBeCloseTo(2, 9);
    expect(won(s, 3)).toBeCloseTo(3, 9);
    // At a won leaf the value is that alone; in the open fight the deeds stand beside the parts.
    const victory = edit(g, s, (es) => void (es.enc.outcome = "victory"));
    expect(fallValue(read(g, victory), fallIn(g, victory))).toBeCloseTo(won(s), 9);
    const p = partsOf(g, s);
    expect(fallValue(read(g, s), fallIn(g, s))).toBeCloseTo(p.hunter + p.kin + p.followers + p.fall + p.hand + p.sources + won(s), 9);
  });

  it("reads the state without changing it, and is a finite number, at every leaf the greedy player's fights reach", () => {
    valueReadsOnly(game);
  });

  it("break: a value that writes what it reads, caught by mechanic.contract's probe and by the example", async () => {
    const real = game.rules.mechanics.defining.value!;
    const writes = withFallModule(game, {
      value: (es, s, runWorth) => {
        s.fall += 1;
        return real(es, s as unknown as Json, runWorth);
      },
    });
    expect(codes(await contractCheck.run(game, ctx))).not.toContain("mechanic.value");
    expect(codes(await contractCheck.run(writes, ctx))).toContain("mechanic.value");
    failsItsCheck(() => valueReadsOnly(writes));
  }, 120_000);
});

describe("the fall's worth by behaviour: the searching player, with it and without it", () => {
  it("a full fall under the hunter's Eat: her followers eat it", () => {
    expect(eatsAFullFall(game)).toBe(true);
  });

  it("food the hunt would eat next: she eats it first", () => {
    expect(eatsBeforeTheHunt(game)).toBe(true);
  });

  it("a hunter one strike from falling: she strikes, and wins", () => {
    expect(strikesForTheWin(game)).toBe(true);
  });

  it("break: a value of 0, caught by the behaviour examples: no follower eats the full fall, and the hunt eats the food first", () => {
    const zero = withFallModule(game, { value: () => 0, wonValue: () => 0 });
    expect(eatsAFullFall(zero)).toBe(false);
    expect(eatsBeforeTheHunt(zero)).toBe(false);
    expect(strikesForTheWin(zero)).toBe(true);
  });
});

describe("progress: the hunter's health lost, as a share", () => {
  it("0 as the fight starts, the share lost as the hunter is hit, and never falling in the greedy player's fights", () => {
    const s = deal(game, HUNT.alone, DECK, { hp: 60 });
    expect(fallProgress(read(game, s), fallIn(game, s))).toBe(0);
    const hit = edit(game, s, (es) => void (es.enc.enemies[0]!.hp = 15));
    expect(fallProgress(read(game, hit), fallIn(game, hit))).toBeCloseTo(0.25, 9);
    progressNeverFalls(game);
  });

  it("break: a progress that falls, caught by mechanic.contract's probe and by the example", async () => {
    const left = withFallModule(game, {
      progress: (es) => {
        const h = es.enc.enemies[0];
        return h === undefined ? 0 : Math.max(0, h.hp) / h.maxHp;
      },
    });
    expect(codes(await contractCheck.run(game, ctx))).not.toContain("mechanic.progress");
    expect(codes(await contractCheck.run(left, ctx))).toContain("mechanic.progress");
    failsItsCheck(() => progressNeverFalls(left));
  }, 120_000);
});

describe("a card's and a keepsake's worth to the run policy, in health", () => {
  it("every card of the pool is worth something, its practised form no less", () => {
    for (const key of Object.keys(NAMED_CARDS)) {
      const id = cardId(idOf(key));
      const plain = fallCardWorth(game, id, false);
      expect(plain, key).toBeGreaterThan(0);
      expect(fallCardWorth(game, id, true), key).toBeGreaterThanOrEqual(plain);
    }
    expect(fallCardWorth(game, cardId("not_a_card"), false)).toBe(0);
  });

  it("Hot Plume is the strongest card on the whale (LN2075): over its fall of 20, one play takes 80 from the hunter, more than twice any other card's", () => {
    const dealt = new Map<string, number>();
    for (const [key, card] of Object.entries(NAMED_CARDS)) {
      const s = withFall(game, deal(game, HUNT.alone, [key, ...DECK]), (f, es) => {
        f.fall = WHALE_FALL;
        f.mana = { glow: 0, drift: 0, heat: 0, any: 10 };
        Object.assign(es.enc.enemies[0]!, { hp: 500, maxHp: 500 });
      });
      const uid = inHand(game, s, idOf(key))[0];
      if (uid === undefined) continue;
      const aim = card.data.aim === undefined ? "" : `:e${read(game, s).enc.enemies[0]!.uid}`;
      if (card.data.aim === "kin") continue;
      const after = act(game, s, `play:${uid}${aim}`).state;
      dealt.set(key, 500 - read(game, after).enc.enemies[0]!.hp);
      if (key === "hot-plume") expect(fallAmountNow(read(game, s), fallIn(game, s), uid as never)).toBe(80);
    }
    const [best, ...rest] = [...dealt.entries()].sort((a, b) => b[1] - a[1]);
    expect(best).toEqual(["hot-plume", 80]);
    expect(rest[0]![1] * 2).toBeLessThan(80);
  });

  it("a keepsake the fall reads is worth something a fight; the ink's two and Mussel Shell's most health are nothing to the fall", () => {
    const worth = Object.fromEntries(KEEPSAKE_RELICS.map((r) => [r.name, fallRelicWorth(game, r.id)]));
    for (const [name, w] of Object.entries(worth)) {
      if (["Old Shell", "Squirt", "Mussel Shell"].includes(name)) expect(w, name).toBe(0);
      else expect(w, name).toBeGreaterThan(0);
    }
  });

  it("the hunter's Bold status is the sum the fall keeps, so the leaf and the screen read one number", () => {
    const s = deal(game, HUNT.alone, DECK, { hp: 60 });
    const bold = act(game, withFall(game, s, (f, es) => void ready(es, f, "rockfish")), "endTurn:1:w").state;
    const hunter = read(game, bold).enc.enemies[0]!;
    expect((hunter.statuses as Readonly<Record<string, number>>)[STATUS.bold]).toBe(fallIn(game, bold).boldSum);
    expect(fallIn(game, bold).boldSum).toBeGreaterThan(0);
  });
});
