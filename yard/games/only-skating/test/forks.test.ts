// The forks' runner (players/forks.ts, record.ts, decks.ts) and the job that runs it (bible/forks.json's `job`). The
// forks file is read as T5 reads it; every fork has its population and every arm its chunk; the populations are built
// without playing; every arm's sets apply to the contract's content (both tunings over the scaffold's chassis), and a
// path that does not exist is refused. The plans are read on made-up cards. The last block plays one unit of each kind
// on the pack through the recorder with the forks' own seats. Carried from round 1: the file's reading, the job's
// parse, the arms' sets, the threads, the lift table's place, a step's log, the neutral foe; round 1's routes, hands
// and decks of half turns are gone with their rules.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { EnemyDef, Game, GameEvent, LogEntry } from "../../../packages/core/src/index.ts";
import { contentAt } from "../../../packages/core/src/index.ts";
import { parseSpec } from "../../../packages/sim/src/forks-file.ts";
import { forksJob } from "../../../packages/sim/src/forks-file.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { FIGHTS, STARTER, fight } from "../content/keys.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { Kind } from "../mechanics/types.ts";
import { BLESSINGS, DEBT, DEBT_EV, KINDS, LINE, LINE_EV } from "../mechanics/types.ts";
import type { CardRead, PlanName } from "../players/decks.ts";
import { ACT_SIZE, CENSUS, CENSUS_ADDS, PLANS, SPLASH, cardRead, familyOf, kitBlessings, kitDeck, kitParts, planKind, planPick, planTakes, planWant } from "../players/decks.ts";
import type { PopCtx, Unit } from "../players/forks.ts";
import { BOSSES_OF, FORKS_FILE, PLAIN_OF, POPULATIONS, SEEDS_OF, Seats, applySets, armGame, dealt, fightSeed, forcedStart, gather, liftTableFor, loadPack, offerGame, playUnit, popCtx, readForks, seedsAt, twoSpinGame } from "../players/forks.ts";
import type { RunRecord, WaitRecord } from "../players/record.ts";
import { PLAIN_PLAN, debtOf, debtRunOf, fightStart, lineOf, neutralFoe, neutralState, playFight, playRun, readStep } from "../players/record.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);
const SEEDS = seedsAt("dev", 0, 60);

/** The content the contract states: the scaffold's chassis with both modules' tunings, as the pack states them. */
const contract: Game = {
  ...scaffold,
  content: { ...scaffold.content, tuning: { ...scaffold.content.tuning, mech: { line: LINE_TUNING, debt: DEBT_TUNING } } as Game["content"]["tuning"] },
};

/** A population's context with every fight in the content, or these. */
const ctxOf = (cases?: readonly string[]): PopCtx => ({ arm: "built", cases: new Set(cases ?? Object.keys(FIGHTS).map((k) => fight(k) as string)) });

describe("the forks file", () => {
  it("is read as the probes stage reads it, and every fork has a population and every population a fork", () => {
    expect(() => forksJob(raw, "bible/forks.json")).not.toThrow();
    expect([...forks.map((f) => f.id), "decks"].sort()).toEqual(Object.keys(POPULATIONS).sort());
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
    expect(spec.chunkThreadSeconds).toBeGreaterThan(0);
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
  const unitsOf = (fork: string, c: PopCtx = ctxOf(), seeds = SEEDS): Unit[] => POPULATIONS[fork]!.units(c, seeds);
  const runs = (us: readonly Unit[]) => us.filter((u): u is Extract<Unit, { kind: "run" }> => u.kind === "run");
  const tags = (us: readonly Unit[]) => [...new Set(us.map((u) => u.tag))];

  it("are built the same way twice, each plan, fight and blessing one the pack names", () => {
    for (const f of forks) {
      const us = unitsOf(f.id);
      expect(us.length, f.id).toBeGreaterThan(0);
      expect(unitsOf(f.id)).toEqual(us);
      for (const u of us) {
        if (u.kind !== "run") expect(FIGHTS[u.fight], `${f.id}: ${u.fight}`).toBeDefined();
        if ("plan" in u && u.plan !== undefined) expect(PLANS).toContain(u.plan);
      }
    }
  });

  it("play every arm's base runs on every seed by the reference player, the parties read on the pool's first seeds, and the starter-alone level (LN640)", () => {
    for (const f of forks) {
      const base = runs(unitsOf(f.id)).filter((u) => u.tag === "run");
      expect(base.map((u) => u.seed), f.id).toEqual(SEEDS.map((s) => s.seed));
      expect(base.filter((u) => u.neutral).length, f.id).toBe(Math.min(SEEDS.length, SEEDS_OF.party));
      expect(base.every((u) => u.player === "reference" && u.offer === undefined && u.plan === undefined)).toBe(true);
      const level = runs(unitsOf(f.id)).filter((u) => u.tag === "starter-alone");
      expect(level).toHaveLength(Math.min(SEEDS.length, SEEDS_OF.level));
      expect(level.every((u) => u.census === "starter")).toBe(true);
    }
  });

  it("read the pool's first seeds by place, so a job cut into chunks reads each unit once", () => {
    for (const f of forks) {
      const key = (us: readonly Unit[]) => us.map((u) => JSON.stringify(u)).sort();
      const whole = key(unitsOf(f.id, ctxOf(), seedsAt("dev", 0, 120)));
      const cut = [...key(unitsOf(f.id, ctxOf(), seedsAt("dev", 0, 7))), ...key(unitsOf(f.id, ctxOf(), seedsAt("dev", 7, 120)))].sort();
      expect(cut, f.id).toEqual(whole);
    }
  });

  it("bargain: the offers, the power with no debt, the staller, the lookahead, each blessing forced alone, and the kits placed at each boss the content holds", () => {
    const us = unitsOf("bargain");
    expect(tags(us).filter((t) => !t.startsWith("forced:")).sort()).toEqual(["lookahead", "offer-always", "offer-never", "placed", "run", "stall", "starter-alone", "unbound"]);
    expect(runs(us).filter((u) => u.tag === "lookahead").every((u) => u.player === "lookahead")).toBe(true);
    const forced = runs(us).filter((u) => u.forced !== undefined);
    expect([...new Set(forced.map((u) => u.forced))].sort()).toEqual([...BLESSINGS].sort());
    expect(forced.every((u) => u.offer === "never")).toBe(true);
    const placed = us.filter((u): u is Extract<Unit, { kind: "placed" }> => u.kind === "placed");
    const bosses = ([1, 2, 3, 4] as const).flatMap(BOSSES_OF);
    expect(placed).toHaveLength(Math.min(SEEDS.length, SEEDS_OF.placed) * PLANS.length * bosses.length);
    expect([...new Set(placed.map((u) => u.fight))].sort()).toEqual([...bosses].sort());
    const noPark = unitsOf("bargain", ctxOf(Object.keys(FIGHTS).filter((k) => FIGHTS[k]!.act !== 4).map((k) => fight(k) as string)));
    expect(noPark.filter((u) => u.kind === "placed" && u.act === 4)).toEqual([]);
  });

  it("decks: every deck plan, and the waiters in each act's plain fights (kept from god-tricks, closed at T5 r7)", () => {
    expect(tags(unitsOf("decks")).filter((t) => t.startsWith("plan:")).sort()).toEqual(PLANS.map((p) => `plan:${p}`).sort());
    const waits = unitsOf("decks").filter((u): u is Extract<Unit, { kind: "wait" }> => u.kind === "wait");
    expect(waits).toHaveLength(Math.min(SEEDS.length, SEEDS_OF.wait) * 2 * 3);
    expect(waits.every((u) => PLAIN_OF(u.act).includes(u.fight))).toBe(true);
    expect(unitsOf("bargain").some((u) => u.kind === "wait")).toBe(false);
  });

  it("decks: the 540 census's decks (kept from spin-on, closed at T5 r7)", () => {
    const census = [...new Set(runs(unitsOf("decks")).flatMap((u) => (u.tag.startsWith("census:") ? [u.census] : [])))];
    expect(census.sort()).toEqual([...CENSUS].sort());
    expect(CENSUS_ADDS["540"]).toEqual(["five_forty"]);
    expect(CENSUS_ADDS["two-540s"]).toEqual(["five_forty", "five_forty"]);
  });

  it("pair a placed fight's and a wait's shuffle by the seed and the fight, never by the arm or the player", () => {
    expect(fightSeed(3, "a1-boss")).toBe(fightSeed(3, "a1-boss"));
    expect(fightSeed(3, "a1-boss")).not.toBe(fightSeed(3, "a2-boss"));
  });
});

describe("the deck plans", () => {
  const c = (id: string, bar: Partial<Record<Kind, number>>, points = 5): CardRead => {
    const b = { spin: 0, grind: 0, hands: 0, flip: 0, ...bar };
    const kinds = KINDS.filter((k) => b[k] > 0);
    return { id, bar: b, kinds, kind: kinds[0] ?? null, points };
  };
  const starter = [c("ollie", {}, 6), c("brace", {}, 0)];
  const spin = c("three_sixty", { spin: 2 });
  const spinFlip = c("body_varial", { spin: 1, flip: 1 });
  const grind = c("fifty_fifty", { grind: 1 });
  const plain = c("scout", {}, 0);

  it("name a strict deck and a splash of each kind, and an even mix", () => {
    expect(PLANS).toHaveLength(2 * KINDS.length + 1);
    expect(PLANS.map(familyOf).filter((f) => f === "mix")).toHaveLength(1);
    expect(KINDS.every((k) => PLANS.includes(`strict-${k}` as PlanName) && PLANS.includes(`splash-${k}` as PlanName))).toBe(true);
    expect(planKind("splash-hands")).toBe("hands");
    expect(planKind("mix")).toBeNull();
  });

  it("take no plain card; strict takes a trick of its kind alone; splash takes its kind and joins, and a few tricks of other kinds", () => {
    for (const p of PLANS) expect(planTakes(p, plain, starter)).toBe(false);
    expect(planTakes("strict-spin", spin, starter)).toBe(true);
    expect(planTakes("strict-spin", spinFlip, starter)).toBe(false);
    expect(planTakes("strict-spin", grind, starter)).toBe(false);
    expect(planTakes("splash-spin", spinFlip, starter)).toBe(true);
    expect(planTakes("splash-spin", grind, starter)).toBe(true);
    const splashed = [...starter, ...Array.from({ length: SPLASH }, (_, i) => c(`g${i}`, { grind: 1 }))];
    expect(planTakes("splash-spin", grind, splashed)).toBe(false);
    expect(planTakes("splash-spin", spin, splashed)).toBe(true);
  });

  it("make the mix take a kind it holds least of", () => {
    const deck = [...starter, spin, grind, c("tail_grab", { hands: 1 })];
    expect(planTakes("mix", c("kickflip", { flip: 1 }), deck)).toBe(true);
    expect(planTakes("mix", c("kick_turn", { spin: 1 }), deck)).toBe(false);
    expect(planTakes("mix", spinFlip, deck)).toBe(true);
  });

  it("pick the card it wants most: its kind's symbols first, then all, then points; none where it takes none", () => {
    expect(planPick("strict-spin", [c("kick_turn", { spin: 1 }, 7), spin, grind], starter)?.id).toBe("three_sixty");
    expect(planWant("splash-spin", spinFlip, starter)).toBeLessThan(planWant("splash-spin", spin, starter));
    expect(planPick("strict-flip", [spin, grind, plain], starter)).toBeNull();
  });
});

describe("the threads", () => {
  it("are dealt the units in turn, and the records come back in the units' order", () => {
    const units = Array.from({ length: 11 }, (_, i) => i);
    const parts = dealt(units, 4);
    expect(parts).toEqual([[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7]]);
    expect(gather(parts, units.length)).toEqual(units);
  });

  it("are given their work under a name that holds no title (LN557)", () => {
    const text = readFileSync(new URL("../players/forks.ts", import.meta.url), "utf8");
    expect(text).not.toMatch(/onlySkating|OnlySkating/);
    expect(text).toContain("forkThread");
  });
});

describe("the selective drafter's table", () => {
  it("is found beside the job's chunks in the run folder, or not at all", () => {
    const runsDir = testDir("forks-");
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

  it("reads the landing, its Ultimates, the ride, Grip, a wipe-out, decay, the debts' words and the health the Bailiffs took", () => {
    const r = readStep([
      said(LINE, LINE_EV.landed, 0),
      said(LINE, LINE_EV.ultimate, 1),
      said(DEBT, DEBT_EV.letGo, 1),
      block([said(LINE, LINE_EV.rode, 4), said(LINE, LINE_EV.held, 8), said(LINE, LINE_EV.held, 16), acts("Bailiff", [hit(-5)]), acts("Trooper", [hit(-3)]), said(LINE, LINE_EV.grip, 0), said(LINE, LINE_EV.wipedOut, 4), said(LINE, LINE_EV.decayed, 2)]),
      said(DEBT, DEBT_EV.bailiff, 1, 7),
      said(LINE, LINE_EV.skated, 1),
    ]);
    expect([r.landed, r.closingHit, r.held, r.grip, r.wipedOut, r.decayed, r.letGo, r.lost, r.skated]).toEqual([1, 4, 16, 1, true, 2, 1, 8, true]);
    expect(r.ultimates).toEqual(["grind"]);
    expect(r.bailiffs).toEqual([7]);
    expect(r.lostTo(new Set(["Bailiff"]))).toBe(5);
    expect(readStep([]).held).toBeNull();
  });
});

describe("the matched neutral foe (LN352)", () => {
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
  beforeAll(async () => {
    pack = await loadPack();
    seats = new Seats(pack, null);
  });
  const seed = SEEDS[0]!.seed;

  it("builds every plan's kit at each act's size, a strict kit printing its kind alone, with its parts and two blessings an act", () => {
    for (const p of PLANS)
      for (const a of [1, 2, 3, 4] as const) {
        const deck = kitDeck(pack, p, ACT_SIZE[a]);
        expect(deck.slice(0, STARTER.length)).toEqual([...STARTER]);
        expect(deck.length, `${p} at act ${a}`).toBeGreaterThan(STARTER.length);
        expect(deck.length).toBeLessThanOrEqual(ACT_SIZE[a]);
        const k = planKind(p);
        if (familyOf(p) === "strict") for (const id of deck.slice(STARTER.length)) expect(cardRead(pack, id)!.kinds, `${p}: ${id}`).toEqual([k]);
        for (const part of kitParts(p, a)) expect(Object.keys(pack.content.relics)).toContain(part);
        expect(kitBlessings(p, a)).toHaveLength(2 * a);
      }
    expect(kitBlessings("strict-grind", 1).every((b) => b.god === "grind")).toBe(true);
  });

  it("starts a placed fight free and clear: the blessings held, every debt let go, no Bailiff", () => {
    const u: Unit = { kind: "placed", tag: "placed", seed, plan: "strict-spin", act: 1, fight: BOSSES_OF(1)[0]! };
    const f = playUnit(seats, u) as ReturnType<typeof playFight>["record"];
    expect(f.blessings).toBe(2);
    expect(f.owedStart).toBe(0);
    expect(f.bailiffs).toBe(0);
    expect(f.turns.length).toBeGreaterThan(0);
    for (const t of f.turns) expect(["land", "ride", "stay", "skate"]).toContain(t.end);
  });

  it("waits: rides on for its first turns, recording health lost, the hit held and whether a landing would end the fight", () => {
    const w = playUnit(seats, { kind: "wait", tag: "wait", seed, waiter: "hands", act: 1, fight: PLAIN_OF(1)[0]! }) as WaitRecord;
    expect(w.waited).toBeGreaterThan(0);
    expect(w.lostBy).toHaveLength(w.waited);
    expect(w.heldBy).toHaveLength(w.waited);
    expect(w.fellsAllBy).toHaveLength(w.waited);
    for (let i = 1; i < w.lostBy.length; i++) expect(w.lostBy[i]!).toBeGreaterThanOrEqual(0);
  });

  it("plays a census run from the starter and one 540, taking no card, and plants a forced blessing's debt", () => {
    const r = playUnit(seats, { kind: "run", tag: "census:540", seed, player: "reference", census: "540" }) as RunRecord;
    expect(r.fights.length).toBeGreaterThan(0);
    const added = r.deck.filter((c) => !(pack.content.starterDeck as readonly string[]).includes(c) && c !== pack.content.hardJunk);
    // No other card came in. The 540 itself can go for good: the Wood Chipper eats it.
    expect(added.filter((c) => c !== "five_forty")).toEqual([]);
    const id = BLESSINGS[1];
    const s = forcedStart(pack, seed, id);
    expect(debtRunOf(s.run).owed.map((d) => d.blessing)).toEqual([id]);
    expect(debtRunOf(s.run).blessings.map((b) => b.id)).toEqual([id]);
  });

  it("records each offer the run met as the screen listed it, refused by moving on or taken (LN322, LN323)", () => {
    // The run's own record of answered offers stays empty for an offer left by moving on, so the refusals by act were read
    // as no offer at all (T4 round 4); the recorder reads the listing.
    // Played by a player who thinks of one card at a time: what is read here is the recorder's, and the reference player
    // thinks for a minute and more over a single turn of the runs these two became (2026-12-23).
    const run = (offer: "never" | "always"): RunRecord => {
      const g = seats.game(offer, "plain");
      return playRun({ game: g, bot: makeBot(g, { bot: "greedy" }) }, PLAIN_PLAN, seed, { tag: `offer-${offer}`, player: "greedy" });
    };
    const never = run("never");
    expect(never.offers.length).toBeGreaterThan(0);
    expect(never.offers.every((o) => o.taken === 0 && o.shown > 0)).toBe(true);
    expect(never.offers[0]!.act).toBe(1);
    const always = run("always");
    expect(always.offers.some((o) => o.taken > 0)).toBe(true);
    expect(always.debts.filter((d) => d.from === "stash" || d.from === "rest" || d.from === "pump").length).toBe(always.offers.reduce((n, o) => n + o.taken, 0));
  });

  it("sets the 540 to two spins by path, and leaves every other card as it is", () => {
    const g = twoSpinGame(pack);
    expect(cardRead(g, "five_forty")!.bar.spin).toBe(2);
    expect(cardRead(g, "three_sixty")).toEqual(cardRead(pack, "three_sixty"));
  });

  it("drafts a strict plan's run by its kind alone", () => {
    // What she takes, of all she is offered: a place may put a card of another kind in her deck unasked.
    const seat = seats.seat("reference", null, "plain", "drafter", "strict-grind"), took: string[] = [];
    const bot: Bot = { name: seat.bot.name, reset: () => seat.bot.reset(), decide: (obs, model) => {
      const d = seat.bot.decide(obs, model), a = obs.legal.find((l) => l.key === d.key)?.action;
      if (a?.t === "takeCard" || a?.t === "buyCard") took.push(a.card as string);
      return d;
    } };
    playRun({ ...seat, bot }, { ...PLAIN_PLAN, plan: "strict-grind" }, seed, { tag: "plan:strict-grind", player: "reference" });
    expect(took.length).toBeGreaterThan(0);
    for (const id of took) expect(cardRead(pack, id)?.kinds, id).toEqual(["grind"]);
  });

  it("reads a fight's start: the debts owed and her line empty; and a neutral read clears her marks and the foes' Block", () => {
    const key = PLAIN_OF(1)[0]!;
    const hp = pack.content.economy.maxHp;
    const s = fightStart(pack, { caseId: fight(key), deck: [...STARTER], hp, maxHp: hp, seed });
    expect(lineOf(s)?.cards).toEqual([]);
    expect(debtOf(s)?.owed ?? []).toEqual([]);
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    s.screen.enc.enemies[0]!.block = 9;
    const n = neutralState(s);
    expect(n.screen.screen === "encounter" && n.screen.enc.enemies[0]!.block).toBe(0);
    expect(popCtx("built", pack).cases.has(fight(key) as string)).toBe(true);
  });
});
