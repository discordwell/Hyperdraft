// The forks' runner (players/forks.ts, record.ts, decks.ts) and the job that runs it (bible/forks.json's `job`). The
// forks file is read as T5 reads it; every fork has its population and every arm its chunk; the populations are built
// without playing; every arm's sets apply to the contract's content (the cards of mechanics/line/cards.ts and both
// tunings over the scaffold's chassis), and a path that does not exist is refused. The last block plays a handful of
// the pack's fights through the recorder with the forks' own seats.

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { EnemyDef, Game, GameEvent, LogEntry } from "../../../packages/core/src/index.ts";
import { contentAt } from "../../../packages/core/src/index.ts";
import { parseSpec } from "../../../harness/cmd/job.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, FIGHTS, FIGHT_KEYS, PART_KEYS, STARTER, fight } from "../content/keys.ts";
import { CARD_DEFS, KINDS } from "../mechanics/line/cards.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { LineState } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../mechanics/types.ts";
import { ACT_SIZE, DECKS, DECK_NAMES, FILLER, HANDS, ROUTES, ROUTE_DECKS, SMALLER_BY, deckHalves, deckSpec, handOf, pairOf, routesOf } from "../players/decks.ts";
import type { Unit } from "../players/forks.ts";
import { ACT1_PLAIN, FIGHT_SEEDS, FORKS_FILE, PARTY_SEEDS, POPULATIONS, ROUTES_FIGHTS, Seats, applySets, armGame, dealt, fightSeed, gather, liftTableFor, loadPack, offerGame, playUnit, readForks, seedsAt } from "../players/forks.ts";
import { debtOf, fightStart, lineOf, neutralEnd, neutralFoe, neutralState, playFight, readStep } from "../players/record.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);
const SEEDS = seedsAt("dev", 0, 60);
const CONFIRM = seedsAt("confirm", 0, 60);

/** The content the contract states: the scaffold's chassis with the line's cards and both modules' tunings, as the pack states them. */
const contract: Game = {
  ...scaffold,
  content: {
    ...scaffold.content,
    cards: Object.fromEntries(CARD_DEFS.map((d) => [d.id, d])) as unknown as Game["content"]["cards"],
    tuning: { ...scaffold.content.tuning, mech: { line: LINE_TUNING, debt: DEBT_TUNING } } as Game["content"]["tuning"],
  },
};

describe("the forks file", () => {
  it("is read as the probes stage reads it, and every fork has a population and every population a fork", () => {
    expect(() => forksJob(raw, "bible/forks.json")).not.toThrow();
    expect(forks.map((f) => f.id).sort()).toEqual(Object.keys(POPULATIONS).sort());
  });

  it("names each arm once, with sets, and builds the first arm of each fork as the pack stands", () => {
    for (const f of forks) {
      expect(new Set(f.arms.map((a) => a.name)).size).toBe(f.arms.length);
      expect(f.arms[0]!.sets, f.id).toEqual({});
    }
  });
});

describe("the job", () => {
  const job = raw.job;
  const spec = parseSpec(forksJob(raw, "bible/forks.json").job, "forks.json");

  it("parses as a job spec, one chunk an arm, each on the job's dev seeds from the pool's first", () => {
    const arms = forks.flatMap((f) => f.arms.map((a) => `${f.id}-${a.name}`));
    expect(spec.chunks.map((c) => c.id)).toEqual(arms);
    expect(spec.arms).toBe(arms.length);
    for (const c of spec.chunks) expect([c.from, c.to]).toEqual([0, job["seeds"]]);
  });

  it("runs this command for each chunk: its fork and arm, the dev pool, and the job's placeholders", () => {
    for (const c of spec.chunks) {
      const cmd = c.cmd!;
      const at = (flag: string) => cmd[cmd.indexOf(flag) + 1];
      expect(cmd.slice(0, 2)).toEqual(["node", "games/only-skating/players/forks.ts"]);
      const fork = forks.find((f) => f.id === at("--fork"));
      expect(fork?.arms.some((a) => a.name === at("--arm"))).toBe(true);
      expect(`${at("--fork")}-${at("--arm")}`).toBe(c.id);
      expect([at("--pool"), at("--from"), at("--to"), at("--workers"), at("--out")]).toEqual(["dev", "{from}", "{to}", "{workers}", "{out}"]);
    }
  });
});

describe("the arms apply", () => {
  it("each arm's sets change exactly their paths on the contract's content", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a, contract);
        for (const [path, value] of Object.entries(a.sets)) {
          expect(contentAt(g.content, path), `${f.id} ${a.name} ${path}`).toEqual(value);
          expect(contentAt(contract.content, path), `${f.id} ${a.name} ${path}`).not.toEqual(value);
        }
      }
  });

  it("refuses a path that does not exist, and a record given a scalar", () => {
    expect(() => applySets(contract, { "tuning.mech.line.noSuchSwitch": 1 }, "planted")).toThrow(/tuning\.mech\.line\.noSuchSwitch does not exist/);
    expect(() => applySets(contract, { "tuning.mech.debt.bailiff": 150 }, "planted")).toThrow(/cannot take 150/);
  });

  it("plays an arm under another offer by the debt's own switch", () => {
    expect(contentAt(offerGame(contract, "never").content, "tuning.mech.debt.offer")).toBe("never");
    expect(offerGame(contract, null)).toBe(contract);
  });
});

describe("the populations", () => {
  const unitsOf = (fork: string, arm: string, seeds = SEEDS, confirm = CONFIRM): Unit[] => POPULATIONS[fork]!.units(arm, seeds, confirm);
  const runs = (us: readonly Unit[]) => us.filter((u): u is Extract<Unit, { kind: "run" }> => u.kind === "run");

  it("are built the same way twice, with the forks' own decks and fights", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const us = unitsOf(f.id, a.name);
        expect(us.length, `${f.id} ${a.name}`).toBeGreaterThan(0);
        expect(unitsOf(f.id, a.name)).toEqual(us);
        for (const u of us)
          if (u.kind !== "run") {
            expect(DECK_NAMES, `${f.id}: ${u.deck}`).toContain(u.deck);
            expect(FIGHT_KEYS, `${f.id}: ${u.fight}`).toContain(u.fight);
          }
      }
  });

  it("play every arm's base runs on every seed, reading the parties on the pool's first seeds (all of ride-pays's)", () => {
    for (const f of forks) {
      const base = runs(unitsOf(f.id, f.arms[0]!.name)).filter((u) => u.tag === "run");
      expect(base.map((u) => u.seed), f.id).toEqual(SEEDS.map((s) => s.seed));
      expect(base.filter((u) => u.neutral).length, f.id).toBe(f.id === "ride-pays" ? SEEDS.length : PARTY_SEEDS);
      expect(base.every((u) => u.player === "reference" && u.offer === null)).toBe(true);
    }
  });

  it("play the offers each fork's measure compares, the lookahead for fork offer, and the dead gift for fork gift-size", () => {
    const offers = (fork: string) => [...new Set(runs(unitsOf(fork, "x")).map((u) => u.offer))].sort();
    expect(offers("letoff-when")).toEqual(["always", "never", null]);
    expect(offers("gift-size")).toEqual(["never", null]);
    expect(offers("breath")).toEqual(["never", null]);
    expect(new Set(runs(unitsOf("offer", "weighed")).map((u) => u.player))).toEqual(new Set(["reference", "lookahead"]));
    expect(runs(unitsOf("gift-size", "small")).filter((u) => u.tag === "run").every((u) => u.dead)).toBe(true);
  });

  it("read the routes measure on the pool's first seeds alone, so a job cut into chunks reads each fight once", () => {
    const dummies = (us: readonly Unit[]) => us.filter((u) => u.kind === "dummy").map((u) => JSON.stringify(u)).sort();
    const whole = dummies(unitsOf("step-720", "four", seedsAt("dev", 0, 100)));
    const cut = [...dummies(unitsOf("step-720", "four", seedsAt("dev", 0, 30))), ...dummies(unitsOf("step-720", "four", seedsAt("dev", 30, 100)))].sort();
    expect(cut).toEqual(whole);
    const hands = unitsOf("step-720", "four").filter((u): u is Extract<Unit, { kind: "dummy" }> => u.kind === "dummy" && u.tag === "hand:seven-twenty");
    expect(new Set(hands.map((u) => u.handNo)).size).toBe(HANDS);
    expect(hands.every((u) => u.hand[0] === "three_sixty")).toBe(true);
  });

  it("read the Quick Line on confirm seeds beside dev seeds", () => {
    const us = unitsOf("quick-line", "six").filter((u): u is Extract<Unit, { kind: "dummy" }> => u.kind === "dummy");
    expect(new Set(us.map((u) => u.pool))).toEqual(new Set(["dev", "confirm"]));
    expect(us.filter((u) => u.pool === "confirm").map((u) => u.seed).every((s) => CONFIRM.some((c) => c.seed === s))).toBe(true);
  });

  it("give ride-pays the starter in Act 1's plain fights on the pool's first 40 seeds", () => {
    const fs = unitsOf("ride-pays", "gifts").filter((u): u is Extract<Unit, { kind: "fight" }> => u.kind === "fight");
    expect(fs).toHaveLength(FIGHT_SEEDS * ACT1_PLAIN.length);
    expect(new Set(fs.map((u) => u.deck))).toEqual(new Set(["starter"]));
    expect(fs.every((u) => FIGHTS[u.fight]!.act === 1 && FIGHTS[u.fight]!.tier === "normal")).toBe(true);
  });

  it("give draw-grows each route's deck at each act's size against its smaller self, in that act's fights", () => {
    const fs = unitsOf("draw-grows", "flat").filter((u): u is Extract<Unit, { kind: "fight" }> => u.kind === "fight");
    for (const route of ROUTES)
      for (const act of [1, 2, 3] as const) {
        const grown = fs.filter((u) => u.deck === `${route}-act${act}`);
        const less = fs.filter((u) => u.deck === `${route}-act${act}-less`);
        expect(grown).toHaveLength(FIGHT_SEEDS);
        expect(less.map((u) => [u.fight, u.seed])).toEqual(grown.map((u) => [u.fight, u.seed]));
        expect(grown.every((u) => FIGHTS[u.fight]!.act === act)).toBe(true);
      }
  });

  it("read the routes measure's fights: every hard fight and boss", () => {
    expect(ROUTES_FIGHTS.length).toBeGreaterThan(0);
    expect(ROUTES_FIGHTS.every((k) => FIGHTS[k]!.tier !== "normal")).toBe(true);
    expect(ROUTES_FIGHTS).toHaveLength(FIGHT_KEYS.filter((k) => FIGHTS[k]!.tier !== "normal").length);
  });
});

describe("the decks", () => {
  it("hold only the pack's kinds and parts", () => {
    for (const name of DECK_NAMES) {
      for (const c of DECKS[name]!.cards) expect(CARD_KEYS, `${name}: ${c}`).toContain(c);
      for (const p of DECKS[name]!.parts) expect(PART_KEYS, `${name}: ${p}`).toContain(p);
    }
  });

  it("build each route's partner deck as 15.4 reads it: the starter, two scalers, the partners and the parts", () => {
    for (const route of ROUTES) {
      const r = ROUTE_DECKS[route];
      expect(deckOfCards(route)).toEqual([...STARTER, r.scaler, r.scaler, ...r.partners]);
      expect(deckOfCards(`${route}-alone`)).toEqual([...STARTER, r.scaler, r.scaler, r.scaler]);
    }
    expect(deckSpec("bargain").gifts).toEqual(["speed", "luck", "nerve"]);
    expect(deckSpec("seven-twenty").parts).toEqual(["bell_metal_bearings"]);
  });

  it("size an act's deck as the act does, and its smaller self five cards less, never below the starter", () => {
    for (const route of ROUTES)
      for (const act of [1, 2, 3] as const) {
        const grown = deckOfCards(`${route}-act${act}`);
        const less = deckOfCards(`${route}-act${act}-less`);
        expect(grown).toHaveLength(ACT_SIZE[act]);
        expect(less).toHaveLength(Math.max(STARTER.length, ACT_SIZE[act] - SMALLER_BY));
        expect(grown.slice(0, less.length)).toEqual(less);
      }
  });

  it("make scout-twice's decks differ by their Scouts alone", () => {
    const none = deckOfCards("spin-scout-0");
    expect(none).not.toContain("scout_the_spot");
    expect(deckOfCards("spin-scout-1")).toEqual([...none, "scout_the_spot"]);
    expect(deckOfCards("spin-scout-2")).toEqual([...none, "scout_the_spot", "scout_the_spot"]);
  });

  it("draw a hand as its scaler and three cards that are no scaler and no starter card, the same each time", () => {
    for (let h = 0; h < HANDS; h++) {
      const hand = handOf("three_sixty", h);
      expect(hand[0]).toBe("three_sixty");
      expect(hand).toHaveLength(4);
      for (const c of hand.slice(1)) expect(FILLER).toContain(c);
    }
    expect(FILLER.every((c) => KINDS[c].reader === undefined && KINDS[c].rarity !== "starter")).toBe(true);
    expect(handOf("hang_on", 3)).toEqual(handOf("hang_on", 3));
    expect(new Set(Array.from({ length: HANDS }, (_, h) => handOf("three_sixty", h).join(","))).size).toBeGreaterThan(HANDS / 2);
  });

  it("read a deck's half turns and the routes it holds", () => {
    expect(deckHalves(STARTER, [])).toBe(0);
    expect(deckHalves(["three_sixty", "five_forty", "wind_up"], ["bell_metal_bearings"])).toBe(7);
    expect(routesOf([...STARTER, "five_forty", "three_sixty"], [], 0, 5)).toEqual(["seven-twenty"]);
    expect(routesOf([...STARTER, "pop_out", "fifty_fifty", "nosegrind", "owe_it"], [], 0, 5)).toEqual(["long-line"]);
    expect(routesOf([...STARTER, "owe_it"], [], 1, 5)).toEqual(["bargain"]);
    expect(routesOf([...STARTER, "hang_on", "tail_grab"], [], 0, 5)).toEqual([]);
  });

  it("pair shuffles by the deck's size, never by the arm or the player", () => {
    expect(pairOf("spin-scout-1")).not.toBe(pairOf("spin-scout-2"));
    expect(fightSeed(3, "a1-sacks", "long-line-act2")).toBe(fightSeed(3, "a1-sacks", "bargain-act2"));
    expect(fightSeed(3, "a1-sacks", "starter")).not.toBe(fightSeed(3, "a1-hung", "starter"));
  });
});

const deckOfCards = (name: string): readonly CardKey[] => deckSpec(name).cards;

describe("the threads", () => {
  it("are dealt the units in turn, and the records come back in the units' order", () => {
    const units = Array.from({ length: 11 }, (_, i) => i);
    const parts = dealt(units, 4);
    expect(parts).toEqual([[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7]]);
    expect(gather(parts, units.length)).toEqual(units);
  });
});

describe("the selective drafter's table", () => {
  it("is found beside the job's chunks in the run folder, or not at all", () => {
    const runsDir = mkdtempSync(join(tmpdir(), "forks-"));
    const out = join(runsDir, "only-skating", "jobs", "T5", "r1", "p0", "x.json.out.1.tmp");
    expect(liftTableFor(out, undefined)).toBeNull();
    mkdirSync(join(runsDir, "only-skating", "lab"), { recursive: true });
    writeFileSync(join(runsDir, "only-skating", "lab", "lift.json"), "{}");
    expect(liftTableFor(out, undefined)).toBe(join(runsDir, "only-skating", "lab", "lift.json"));
    expect(liftTableFor(join(runsDir, "elsewhere.json"), undefined)).toBeNull();
    expect(() => liftTableFor(undefined, join(runsDir, "none.json"))).toThrow(/does not exist/);
  });
});

describe("a step's log, read", () => {
  const said = (by: string, ev: string, n: number, foe?: number): GameEvent => ({ e: "mech", by, ev, n, ...(foe === undefined ? {} : { about: { foe: foe as never } }) });
  const hit = (delta: number): GameEvent => ({ e: "hp", unit: { unit: "player" }, delta, after: 40, cause: "damage" });
  const block = (children: LogEntry[]): LogEntry => ({ block: "enemyTurn", label: "", children });
  // A foe's act as core logs it: an `enemyAct` block labelled by its name, its hits' `hp` events naming no source.
  const acts = (name: string, children: LogEntry[]): LogEntry => ({ block: "enemyAct", label: name, children });

  it("reads the landing, its spin and 720s, Hold, bails, the debts' words and the health the Bailiffs took", () => {
    const r = readStep(
      [said(LINE, LINE_EV.landed, 40), said(LINE, LINE_EV.spun, 4), said(DEBT, DEBT_EV.letOff, 1), block([said(LINE, LINE_EV.held, 0), said(LINE, LINE_EV.bailed, 12), acts("Bailiff", [hit(-5)]), acts("Trooper", [hit(-3)])]), said(DEBT, DEBT_EV.bailiff, 1, 7), said(DEBT, DEBT_EV.owed, 2), said(DEBT, DEBT_EV.paid, 1)],
      4,
    );
    expect([r.dealt, r.half, r.seven20s, r.held, r.bailed, r.letOffs, r.opened, r.paid, r.lost]).toEqual([40, 4, 1, 1, 1, 1, 1, 1, 8]);
    expect(r.bailiffs).toEqual([7]);
    expect(r.lostTo("Bailiff")).toBe(5);
    expect(readStep([said(LINE, LINE_EV.spun, 3)], 4).seven20s).toBe(0);
  });
});

describe("the matched neutral foe (synthesis 15.5)", () => {
  const foe: EnemyDef = {
    id: "f" as never, name: "F", acts: [1], role: "regular", hp: 30, triggers: [{} as never], traits: [{ id: "t", name: "T", says: "" }],
    pattern: {
      actions: [
        { id: "a" as never, name: "A", effect: [{ op: "attack", amount: 6, times: 2 }, { op: "gainBlock", amount: 5, target: { sel: "self" } }], how: "fist" as never },
        { id: "b" as never, name: "B", effect: [{ op: "mech", id: LINE, ev: "rope", n: 1 } as never] },
      ],
      opener: [], then: { kind: "cycle", order: ["a" as never, "b" as never] }, swaps: [],
    },
  };

  it("hits a plain hit of its acts' average on every act, keeps its body and its acts' ids, and drops its reactions and traits", () => {
    const n = neutralFoe(foe);
    expect(n.hp).toBe(30);
    expect(n.pattern.actions.map((a) => a.id)).toEqual(["a", "b"]);
    for (const a of n.pattern.actions) expect(a.effect).toEqual([{ op: "attack", amount: 6, times: 1 }]);
    expect(n.triggers).toEqual([]);
    expect(n.traits).toBeUndefined();
  });
});

describe("on the pack", () => {
  // Loaded before the block's tests, so a pack that does not load fails these and no other.
  let pack: Game;
  let seats: Seats;
  let hp: number;
  beforeAll(async () => {
    pack = await loadPack();
    seats = new Seats(pack, null);
    hp = pack.content.economy.maxHp;
  });
  const start = (key: string, deck: readonly CardKey[] = STARTER, extra: Partial<Parameters<typeof fightStart>[1]> = {}) => fightStart(pack, { caseId: fight(key), deck, hp, maxHp: hp, seed: 7, ...extra });

  it("starts a fight with the parts held and the gifts owed, each its own debt", () => {
    const s = start("a1-sacks", deckOfCards("bargain"), { parts: ["cracked_deck"], gifts: ["speed", "luck", "nerve"] });
    expect(s.run.relics).toContain("cracked_deck");
    expect(debtOf(s)?.owed.map((d) => d.gift)).toEqual(["speed", "luck", "nerve"]);
    expect(lineOf(s)?.tricks).toEqual([]);
  });

  it("clears her marks of the parties, opens the spot and takes the foes' Block off for a neutral read", () => {
    const s = start("a1-sacks");
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const line = s.screen.enc.mech![LINE] as unknown as LineState;
    line.grabbedBy = 1;
    line.roped = true;
    line.spot.open = false;
    s.screen.enc.enemies[0]!.block = 9;
    const n = neutralState(s);
    expect(lineOf(n)).toMatchObject({ grabbedBy: null, roped: false, spot: { open: true } });
    expect(n.screen.screen === "encounter" && n.screen.enc.enemies[0]!.block).toBe(0);
    expect(line.roped).toBe(true);
  });

  it("plays a fight to its end with the reference player, each turn ended as the line's payload says", () => {
    const { record } = playFight(seats.seat("reference"), start(ACT1_PLAIN[0]!), { tag: "t", deck: "starter", player: "reference", seed: 7 });
    expect(record.turns.length).toBeGreaterThan(0);
    expect(record.capped).toBe(false);
    for (const t of record.turns) expect(["land", "ride", "none"]).toContain(t.end);
    expect(record.party).toBe(FIGHTS[ACT1_PLAIN[0]!]!.party);
  });

  it("reads how the turn ends against the neutral foes", () => {
    expect(["land", "ride", "none"]).toContain(neutralEnd(seats.seat("reference", null, "neutral"), start(ACT1_PLAIN[0]!)));
  });

  it("reads a deck in the routes measure's shape to the late window's end", () => {
    const d = playUnit(seats, { kind: "dummy", tag: "starter", deck: "starter", hand: [], handNo: -1, pool: "dev", fight: ROUTES_FIGHTS[0]!, seed: SEEDS[0]!.seed }) as { turns: number; dealt: readonly number[] };
    expect(d.turns).toBeGreaterThanOrEqual(7);
    expect(d.dealt.some((x) => x > 0)).toBe(true);
  });
});
