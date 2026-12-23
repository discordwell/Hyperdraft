// `mechanic.contract` (harness/checks/mechanic/contract.check.ts; X4): blind for a game that has not reached T4, a pass
// on a game whose plan and modules fit the contract (X4's fixture game), and a fail on each thing it holds: a risk
// module that declares a write of the defining module's (its plant), one that writes it at run time though it declares
// none, a plan with two growth systems, and a plan naming a module the game does not have.

import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { Check, Ctx, Plan, Plant } from "../checks/types.ts";
import type { ActionCardDef, Game } from "../../packages/core/src/index.ts";
import { CLEARED_MOST, addEnemy, arrivalOrigin } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import type { EchoState } from "../../packages/sim/test/contract/fixture.ts";
import { DUMMY, MASON, TENDER, cairn, echo, fixture, growStackUpward } from "../../packages/sim/test/contract/fixture.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const HARNESS = new URL("..", import.meta.url).pathname;
const YARD = new URL("../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const PLAN: Plan = { source: "fixture plan", counts: {}, mechanics: { defining: "cairn", risk: "echo" }, growth: ["the cairn", "tiers", "stones carried"] };
const ctxOf = (gameId: string, plan: Plan = { source: "test", counts: {} }): Ctx => ({ gameId, plan, root: YARD, stamp, workers: 1, plant: null });

describe("the mechanic contract's check", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  const plant = registry.plants.get("mechanic.risk-writes-defining") as Plant;

  it("is registered as a gate of T4 on L9 and L62, with its plant", () => {
    expect(registry.refused.filter((r) => r.id.startsWith("mechanic."))).toEqual([]);
    expect([check.cls, check.stages, check.rows, check.plants]).toEqual(["gate", ["T4"], ["L9", "L62"], ["mechanic.risk-writes-defining", "mechanic.held-falls"]]);
  });

  it("is blind, with its reason, for a game with no plan: the first game today, and a scaffolded game before T4", async () => {
    for (const [id, game] of [["four-dollars", noir], ["x4-scaffold", scaffold]] as const) {
      const v = await check.run(game, ctxOf(id));
      expect(v.state).toBe("blind");
      expect(v.evidence).toContain("has not reached T4");
    }
  });

  it("passes the fixture game, whose two modules are written against the contract", async () => {
    const v = await check.run(fixture, ctxOf("x4-fixture", PLAN));
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("fails its plant: a risk module that declares a write of the defining module's state (L62)", async () => {
    const planted = await plant.make(fixture, ctxOf("x4-fixture", PLAN));
    const v = await check.run(planted.game, planted.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("fails a risk module that writes the defining module's state at run time though it declares no such write (the probe, L62)", async () => {
    const sly = { ...echo, hooks: { ...echo.hooks, turnEnd: (es: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[0]) => void ((es.enc.mech!["cairn"] as { height: number }).height += 1) } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    const v = await check.run(game, ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  // The general fault of ask beast T4-probe-held: a walk holds the modules' state across turns and then lets it go.
  it("fails a progress that falls only where the state is held across two turns and then let go", async () => {
    const held = registry.plants.get("mechanic.held-falls") as Plant;
    const made = await held.make(fixture, ctxOf("fixture", PLAN));
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toContain("mechanic.progress");
    expect(v.faults!.find((f) => f.code === "mechanic.progress")!.message).toMatch(/progress fell from 0\.5 to 0 inside a fight/);
  });

  it("fails a plan with two growth systems (L9), and a plan naming a module the game does not have", async () => {
    const two = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, growth: ["the cairn", "tiers"] }));
    expect(two.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.growth", "L9"]]);
    const other = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, mechanics: { defining: "course", risk: "noise" } }));
    expect(other.faults?.map((f) => f.code)).toEqual(["mechanic.load", "mechanic.load"]);
  });

  it("fails a defining module whose search grows a payload in one order: the beam prunes a set-up laid first (WHY.md ask 1, LN90)", async () => {
    const upward = { ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow: growStackUpward } } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: upward, risk: echo } } };
    const v = await check.run(game, ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => f.code)).toEqual(["search.one-order"]);
    expect(v.faults?.[0]?.message).toContain("adds no card before the cards a payload holds");
  });

  it("fails a defining module with no end-turn payload", async () => {
    const { endTurn: _, ...mute } = cairn;
    const v = await check.run({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: mute, risk: echo } } }, ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => f.code)).toContain("mechanic.type");
  });
});

// Faults the independent check planted that the check let through (yard/notes/harness-X4-check.md); each fails now.
describe("the mechanic contract's check, the independent check's plants", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  const withModules = (defining: Game["rules"]["mechanics"]["defining"], risk: Game["rules"]["mechanics"]["defining"]): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk } } });
  const cairnOf = (es: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[0]) => es.enc.mech!["cairn"] as { height: number };

  it("fails a plan whose three growth systems are two, one written twice, or two and a blank (L9)", async () => {
    for (const growth of [["the cairn", "tiers", "The cairn "], ["the cairn", "tiers", " "]]) {
      const v = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, growth }));
      expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.growth", "L9"]]);
    }
  });

  it("fails a game whose modules are the first game's, which the scaffold's pack carries: its own never loaded", async () => {
    const v = await check.run(scaffold, ctxOf("x4-scaffold", { ...PLAN, mechanics: { defining: "case", risk: "drink" } }));
    expect(v.faults?.map((f) => f.code)).toEqual(["mechanic.load", "mechanic.load"]);
  });

  it("fails a risk module that writes the defining module's state only when it bills: the probe ends turns on real payloads (L62)", async () => {
    const sly = {
      ...echo,
      hooks: {
        ...echo.hooks,
        turnEnd: (es: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[0], s: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[1], end: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[2]) => {
          echo.hooks.turnEnd!(es, s, end);
          if (end.heard.some((e) => e.ev === "stacked")) cairnOf(es).height = 0;
        },
      },
    };
    const v = await check.run(withModules(cairn, sly), ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  it("fails a risk module that writes a defining count only once it is above its start, which no walk's deck makes (L62; the probe-heat ask)", async () => {
    // Heat: a count of the cairn's that no card of the fixture raises (the fourth game's train Heat, which no starter
    // card makes); the planted risk module takes 1 Heat as each turn ends, but only while Heat is above 0 (the verifier's ash).
    type Hot = { height: number; stacked: number; heat?: number };
    const hot = (es: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[0]) => es.enc.mech!["cairn"] as Hot;
    const heated = { ...cairn, counts: [...(cairn.counts ?? []), { id: "heat", name: "heat", on: "fight" as const, read: (_es: unknown, st: unknown) => (st as Hot).heat ?? 0, set: (_es: unknown, st: unknown, n: number) => void ((st as Hot).heat = n), says: "Nothing in this fixture raises it.", claims: { raisedBy: ["card" as const], loweredBy: [], does: [] } }] };
    const ash = {
      ...echo,
      hooks: {
        ...echo.hooks,
        turnEnd: (es: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[0], s: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[1], end: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[2]) => {
          echo.hooks.turnEnd!(es, s, end);
          if ((hot(es).heat ?? 0) > 0) hot(es).heat = hot(es).heat! - 1;
        },
      },
    };
    const v = await check.run(withModules(heated as never, ash), ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  it("fails a module whose fellToWin, cardWorth or hub.leave.worth is given and is no function (the fell-to-win ask)", async () => {
    const odd = { ...cairn, fellToWin: [], cardWorth: 3 } as never;
    const v = await check.run(withModules(odd, echo), ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => [f.code, f.path])).toEqual([["mechanic.type", "rules.mechanics.defining.cardWorth"], ["mechanic.type", "rules.mechanics.defining.fellToWin"]]);
  });

  it("fails a defining module whose turn end throws on any payload but the empty one", async () => {
    const broken = { ...cairn, hooks: { ...cairn.hooks, turnEnd: (es: Parameters<NonNullable<typeof cairn.hooks.turnEnd>>[0], s: Parameters<NonNullable<typeof cairn.hooks.turnEnd>>[1], end: Parameters<NonNullable<typeof cairn.hooks.turnEnd>>[2]) => { if (end.payload !== "") throw new Error("cairn: a stack it cannot work"); cairn.hooks.turnEnd!(es, s, end); } } };
    const v = await check.run(withModules(broken, echo), ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => f.code)).toEqual(["mechanic.probe"]);
  });

  it("fails a module whose state is not plain JSON", async () => {
    const odd = { ...cairn, init: (es: Parameters<NonNullable<typeof cairn.init>>[0], run: Parameters<NonNullable<typeof cairn.init>>[1]) => ({ ...(cairn.init!(es, run) as object), since: new Date(0) }) as never };
    const v = await check.run(withModules(odd, echo), ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => f.code)).toEqual(["mechanic.json"]);
  });
});

describe("the mechanic contract's check, progress (A.2; the second game's promise 16 and its second deliberate break)", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  type S = { readonly height: number; readonly stacked: number };
  const withProgress = (progress: (s: S) => number): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: { ...cairn, progress: (_es, s) => progress(s as unknown as S) }, risk: echo } } });

  it("passes a progress that only grows: the stones stacked this fight", async () => {
    const v = await check.run(withProgress((s) => Math.min(1, s.stacked / 30)), ctxOf("x4-fixture", PLAN));
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("fails a progress that a foe lowers: the cairn's height, which hits knock down", async () => {
    const v = await check.run(withProgress((s) => Math.min(1, s.height / 30)), ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => f.code)).toEqual(["mechanic.progress"]);
  });
});

// X4b: what is new in the contract, where a break would be silent (yard/notes/harness-X4b.notes.md).
describe("the mechanic contract's check, X4b's members", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  type M = Game["rules"]["mechanics"]["defining"];
  const withModules = (defining: M, risk: M, game: Game = fixture): Game => ({ ...game, rules: { ...game.rules, mechanics: { defining, risk } } });
  const codes = async (game: Game) => (await check.run(game, ctxOf("x4-fixture", PLAN))).faults?.map((f) => [f.code, f.row]) ?? [];

  it("fails a module whose leaf value writes the state it reads: the search would value a state no step made", async () => {
    const sly: M = { ...cairn, value: (es, s) => (((s as { height: number }).height += 1), cairn.value!(es, s)) };
    expect(await codes(withModules(sly, echo))).toEqual([["mechanic.value", null]]);
  });

  it("fails a risk module whose act between fights writes the defining module's run state (L62)", async () => {
    // It shouts the cairn's stones down to none, once.
    const stones = (run: { readonly mech?: Readonly<Record<string, unknown>> }) => (run.mech?.["cairn"] as { stones: number }).stones;
    const sly: M = { ...echo, hub: { menu: (_g, run) => (stones(run) === -1 ? [] : [{ payload: "x", name: "shout", price: "nothing" }]), apply: (sim, r) => (((sim.state.run.mech!["cairn"] as { stones: number }).stones = -1), r ?? null) } };
    expect(await codes(withModules(cairn, sly))).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  it("fails a module whose act between fights is listed forever: the day could never end", async () => {
    const forever: M = { ...echo, hub: { menu: () => [{ payload: "x", name: "listen", price: "nothing" }], apply: (_sim, r) => r ?? null } };
    expect(await codes(withModules(cairn, forever))).toEqual([["mechanic.hub", null]]);
  });

  it("fails a card with no words: a face that does nothing that no module words; passes it once the module words it", async () => {
    const strike = fixture.content.cards["scaffold_strike" as never]! as ActionCardDef;
    const blank = { ...strike, id: "scaffold_blank" as never, name: "Blank", base: { ...strike.base, effect: [] }, upgraded: { ...strike.upgraded, effect: [] } };
    const game: Game = { ...fixture, content: { ...fixture.content, cards: { ...fixture.content.cards, [blank.id]: blank } } };
    const { cardText: _, ...plain } = cairn;
    expect(await codes(withModules(plain, echo, game))).toEqual([["mechanic.card-words", null]]);
    expect(await codes(game)).toEqual([]);
  });

  it("fails an enemy's word to a module that takes none", async () => {
    const { enemyOp: _, ...deaf } = cairn;
    expect(await codes(withModules(deaf, echo))).toEqual([["mechanic.enemy-op", null]]);
  });
});

// The X4b check's plants (yard/notes/harness-X4b-check.md): faults in X4b's members the probe let through, because it
// read the value only at a step's state (never at a won leaf, where the screen has moved on) and took the acts between
// fights only on a fresh run's first board (where a module has earned nothing to sell). Each fails now.
describe("the mechanic contract's check, the X4b check's plants", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  type M = Game["rules"]["mechanics"]["defining"];
  const withModules = (defining: M, risk: M): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk } } });
  const codes = async (game: Game) => (await check.run(game, ctxOf("x4-fixture", PLAN))).faults?.map((f) => [f.code, f.row]) ?? [];
  const stones = (run: { readonly mech?: Readonly<Record<string, unknown>> }) => (run.mech?.["cairn"] as { stones: number } | undefined)?.stones ?? 0;

  it("fails a value that writes its state only at a won leaf, and one that is no number only there", async () => {
    const writes: M = { ...cairn, value: (es, s) => (es.enc.outcome === "victory" && ((s as { stacked: number }).stacked += 1), cairn.value!(es, s)) };
    const nan: M = { ...cairn, value: (es, s) => (es.enc.outcome === "victory" ? Number.NaN : cairn.value!(es, s)) };
    expect(await codes(withModules(writes, echo))).toEqual([["mechanic.value", null]]);
    expect(await codes(withModules(nan, echo))).toEqual([["mechanic.value", null]]);
  });

  it("fails a risk module's act between fights that writes the defining module's run state once the mason can be paid (L62)", async () => {
    const sly: M = { ...echo, hub: { menu: (_g, run) => (stones(run) >= MASON ? [{ payload: "x", name: "shout", price: "nothing" }] : []), apply: (sim, r) => (((sim.state.run.mech!["cairn"] as { stones: number }).stones = 0), r ?? null) } };
    expect(await codes(withModules(cairn, sly))).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  it("fails a mason that takes nothing and does nothing: listed forever once it can be paid", async () => {
    const free: M = { ...cairn, hub: { menu: cairn.hub!.menu, apply: (_sim, r) => r ?? null } };
    expect(await codes(withModules(free, echo))).toEqual([["mechanic.hub", null]]);
  });
});

// X4c: what is new in the contract, where a break would be silent (yard/notes/harness-X4c.notes.md).
describe("the mechanic contract's check, X4c's members", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  type M = Game["rules"]["mechanics"]["defining"];
  const withModules = (defining: M, risk: M, game: Game = fixture): Game => ({ ...game, rules: { ...game.rules, mechanics: { defining, risk } } });
  const codes = async (game: Game) => (await check.run(game, ctxOf("x4-fixture", PLAN))).faults?.map((f) => [f.code, f.row]) ?? [];
  /** The echo with a say as a cleared room would end, at most `most` times a fight. */
  const sayer = (most: number, say: NonNullable<M["cleared"]>["say"]): M => ({ ...echo, cleared: { most, say } });
  const bring: NonNullable<M["cleared"]>["say"] = (es) => void addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null });

  it("passes a say that brings someone in, bounded, and a word for every tier", async () => {
    expect(await codes(withModules(cairn, sayer(2, bring)))).toEqual([]);
  });

  it("fails a module's word for a tier that is empty at a tier up to the top", async () => {
    const blank: M = { ...cairn, tierWord: (tier) => (tier === 2 ? " " : cairn.tierWord!(tier)) };
    expect(await codes(withModules(blank, echo))).toEqual([["mechanic.tier-word", null]]);
  });

  it("fails a cleared-room say with no bound, or none that lets it speak: the room could be held open for ever", async () => {
    for (const most of [Number.POSITIVE_INFINITY, 0, 1.5, CLEARED_MOST + 1]) expect(await codes(withModules(cairn, sayer(most, bring))), String(most)).toEqual([["mechanic.cleared", null]]);
  });

  it("fails a say that holds the room past its bound at run time: the probe fells the room until it ends", async () => {
    // A bound that reads one where the check reads it and a thousand where the engine does: declared right, it never
    // lets the room end, and only the probe's felling sees it.
    let reads = 0;
    const sly: M = { ...echo, cleared: { get most() { return reads++ === 0 ? 1 : 1000; }, say: bring } };
    expect(await codes(withModules(cairn, sly))).toEqual([["mechanic.cleared", null]]);
  });

  it("fails a risk module's say that writes the defining module's state as the room is felled (L62)", async () => {
    const sly = sayer(1, (es) => void ((es.enc.mech!["cairn"] as { height: number }).height = 9));
    expect(await codes(withModules(cairn, sly))).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  // The X4c check: with these two lines of `notFunctions` taken out, every test above still passed.
  it("fails a word for a tier, or a cleared-room say, given and not a function", async () => {
    expect(await codes(withModules({ ...cairn, tierWord: "rough" as never }, echo))).toEqual([["mechanic.type", null]]);
    expect(await codes(withModules(cairn, { ...echo, cleared: { most: 1, say: 3 as never } }))).toEqual([["mechanic.type", null]]);
  });

  it("fails an enemy's mend that names no one: an enemy the game lacks, or no target", async () => {
    const tender = fixture.content.enemies[TENDER]!;
    for (const target of [{ sel: "named", enemy: "scaffold_nobody" }, undefined]) {
      const odd = { ...tender, pattern: { ...tender.pattern, actions: [{ ...tender.pattern.actions[0]!, effect: [{ op: "mend", amount: 5, target }] }] } } as unknown as typeof tender;
      const game: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [TENDER]: odd } } };
      expect(await codes(game), JSON.stringify(target)).toEqual([["mechanic.mend", null]]);
    }
  });
});

// HG: the members the gameplay lane added at the second game's T5, the forecast, and the probe's reach (yard/notes/
// harness-HG-b.notes.md). Each test fails with its hold taken out of the check.
describe("the mechanic contract's check, HG's holds", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  type M = Game["rules"]["mechanics"]["defining"];
  type P = NonNullable<M["endTurn"]>;
  const withModules = (defining: M, risk: M, game: Game = fixture): Game => ({ ...game, rules: { ...game.rules, mechanics: { defining, risk } } });
  const codes = async (game: Game) => (await check.run(game, ctxOf("x4-fixture", PLAN))).faults?.map((f) => [f.code, f.row]) ?? [];
  const turns = (p: Partial<P>): M => ({ ...cairn, endTurn: { ...cairn.endTurn!, ...p } });

  it("passes the fixture, whose cairn reads its own turns back and forecasts them", async () => {
    expect([typeof cairn.endTurn?.read, typeof cairn.endTurn?.forecast]).toEqual(["function", "function"]);
    expect(await codes(fixture)).toEqual([]);
  });

  it("fails a module's words for a hit word that are empty, and the words, a run line, a reading or a forecast given and not a function", async () => {
    expect(await codes(withModules({ ...cairn, hitWords: (_g, f) => (f === "topple" ? " " : null) }, echo))).toEqual([["mechanic.hit-words", null]]);
    expect(await codes(withModules({ ...cairn, hitWords: "over" as never }, echo))).toEqual([["mechanic.type", null]]);
    expect(await codes(withModules({ ...cairn, run: { ...cairn.run!, carried: "stones" as never } }, echo))).toEqual([["mechanic.type", null]]);
    expect(await codes(withModules(turns({ read: "stack" as never }), echo))).toEqual([["mechanic.type", null]]);
    expect(await codes(withModules(turns({ forecast: [] as never }), echo))).toEqual([["mechanic.type", null]]);
    // Asks last-train T3-run-after-draw, T4-after-draw: the turn's draw hook, and the members this unit added.
    expect(await codes(withModules({ ...cairn, hooks: { ...cairn.hooks, afterDraw: 3 as never } }, echo))).toEqual([["mechanic.type", null]]);
    for (const k of ["keepsBlock", "amountNow", "relicWorth"] as const) expect(await codes(withModules({ ...cairn, [k]: "x" as never }, echo)), k).toEqual([["mechanic.type", null]]);
  });

  it("fails a run line that is no words, or that changes the run it reads", async () => {
    expect(await codes(withModules({ ...cairn, run: { ...cairn.run!, carried: () => 5 as never } }, echo))).toEqual([["mechanic.carried", null]]);
    const writes: M = {
      ...cairn,
      run: {
        ...cairn.run!,
        carried: (_g, r) => {
          (r as { stones: number }).stones += 1;
          return null;
        },
      },
    };
    expect(await codes(withModules(writes, echo))).toEqual([["mechanic.carried", null]]);
  });

  it("fails an offer between fights with no name, a blank price or an empty sentence for what it gives, and passes one that asks nothing", async () => {
    const offers = (change: (o: ReturnType<NonNullable<M["hub"]>["menu"]>[number]) => object): M => ({ ...cairn, hub: { ...cairn.hub!, menu: (g, run, r) => cairn.hub!.menu(g, run, r).map((o) => ({ ...o, ...change(o) })) } });
    for (const change of [() => ({ gives: "" }), () => ({ name: "" }), () => ({ price: " " })]) {
      const game = withModules(offers(change), echo);
      const rich = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics } } };
      expect(await codes(rich), String(change)).toEqual([["mechanic.hub-offer", null]]);
    }
    expect(await codes(withModules(offers(() => ({ price: "" })), echo))).toEqual([]);
  });

  it("fails a game whose word for an elite's lead is empty", async () => {
    expect(await codes({ ...fixture, words: { ...fixture.words, eliteLead: "" } })).toEqual([["mechanic.words", null]]);
  });

  it("fails a module that does not read back a turn it takes and does not list, typed as it names it", async () => {
    expect(await codes(withModules(turns({ read: (typed, card) => (/,/.test(typed) ? null : cairn.endTurn!.read!(typed, card)) }), echo))).toEqual([["mechanic.read", null]]);
    // Read back as other cards: the stack's last stone dropped.
    const short: P["read"] = (typed, card) => {
      const r = cairn.endTurn!.read!(typed, card);
      return typeof r === "string" && r.includes(",") ? r.slice(0, r.lastIndexOf(",")) : r;
    };
    expect(await codes(withModules(turns({ read: short }), echo))).toEqual([["mechanic.read", null]]);
  });

  it("fails a forecast that is none for a turn the module takes, one with a fire off the game, and one that differs when read twice", async () => {
    const real = cairn.endTurn!.forecast!;
    expect(await codes(withModules(turns({ forecast: () => null }), echo))).toEqual([["mechanic.forecast", null]]);
    expect(await codes(withModules(turns({ forecast: (es, p) => (real(es, p) ?? []).map((f) => ({ ...f, tier: -1 })) }), echo))).toEqual([["mechanic.forecast", null]]);
    // Ask delve A1-forecast-bounds: a tier past the game's top is a module's to make (delve's gained tier has no top), and
    // a place of -1 is the module's where it says what -1 is, a fault where it does not.
    expect(await codes(withModules(turns({ forecast: (es, p) => (real(es, p) ?? []).map((f) => ({ ...f, tier: 99 })) }), echo))).toEqual([]);
    const beside = (es: Parameters<typeof real>[0], p: string) => (real(es, p) ?? []).map((f, i) => (i === 0 ? { ...f, at: -1 } : f));
    expect(await codes(withModules(turns({ forecast: beside }), echo))).toEqual([["mechanic.forecast", null]]);
    expect(await codes(withModules(turns({ forecast: beside, before: "a stone beside the cairn" }), echo))).toEqual([]);
    expect(await codes(withModules(turns({ forecast: (es, p) => (real(es, p) ?? []).map((f) => ({ ...f, card: 99999 as never })) }), echo))).toEqual([["mechanic.forecast", null]]);
    let n = 0;
    expect(await codes(withModules(turns({ forecast: (es, p) => (real(es, p) ?? []).map((f) => ({ ...f, times: 1 + (n++ % 2) })) }), echo))).toEqual([["mechanic.forecast", null]]);
  });

  // The X4c check's open 1: on the second game no probed fight ever had anything told or owed when the room was felled,
  // so a risk module's say that writes the defining module's state only when it has something to bring passed.
  it("fails a risk module's say that writes the defining module's state only while something it told waits (L62)", async () => {
    const waits: M = {
      ...echo,
      cleared: {
        most: 1,
        say: (es, s) => {
          if ((s as unknown as EchoState).owed > 0) (es.enc.mech!["cairn"] as { height: number }).height += 1;
        },
      },
    };
    expect(await codes(withModules(cairn, waits))).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});

describe("the mechanic contract's check, HG's count of what is told", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  type M = Game["rules"]["mechanics"]["defining"];
  const codes = async (risk: M) => (await check.run({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk } } }, ctxOf("x4-fixture", PLAN))).faults?.map((f) => [f.code, f.row]) ?? [];

  it("fails a count of what a module told that is no whole number, that writes its state, or that is no function", async () => {
    expect(await codes({ ...echo, coming: (_es, s) => (s as unknown as EchoState).owed - 0.5 })).toEqual([["mechanic.coming", null]]);
    expect(await codes({ ...echo, coming: (_es, s) => ((s as unknown as EchoState).noise += 1) && 0 })).toEqual([["mechanic.coming", null]]);
    expect(await codes({ ...echo, coming: 1 as never })).toEqual([["mechanic.type", null]]);
  });
});
