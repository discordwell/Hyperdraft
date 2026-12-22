// The mechanic document's contract with core (T3 r2, the looker-rules' and looker-screen's findings). docs/yard/pelagic/
// mechanic/synthesis.md names, member by member, how `fall` and `ink` sit on core's `Mechanic`. Round 2's lookers found
// places where the text and core disagree: a required member left out (R2), counts whose claims are not values of
// core's types (R3, screen 8), a laid source's card with no place (R4), a kept hand whose static has no carrier (R5),
// ink's bill landed as a hit that runs `fall`'s `beforeBlock` inside the L62 comparison (R6), and a hunter felled by
// `ink`'s card that leaves its kin standing (R7). Each test reads what the document says and, where the fault is core's
// behaviour, plays that behaviour on core's engine, so the test fails on the document as round 1 left it.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CardUid, EncSim, EnemyUid, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import {
  COUNT_GATES,
  COUNT_MOVES,
  addEnemy,
  cloneState,
  createLog,
  dealHit,
  defeatEnemies,
  discardHandAtEndOfTurn,
  drawCards,
  encSim,
  legalActions,
  loseHp,
  newRun,
  runTurnStart,
  seed,
  step,
  toDiscard,
  toExhausted,
} from "../../../packages/core/src/index.ts";
import { game as scaffoldGame } from "../../../harness/scaffold/content/index.ts";

const DOC = readFileSync(new URL("../../../../docs/yard/pelagic/mechanic/synthesis.md", import.meta.url), "utf8");
const CORE_MECHANIC = readFileSync(new URL("../../../packages/core/src/mechanic.ts", import.meta.url), "utf8");

/** The text under a heading, up to the next heading of its level or higher. */
function section(heading: string): string {
  const lines = DOC.split("\n");
  const at = lines.findIndex((l) => l.startsWith("#") && l.includes(heading));
  if (at === -1) throw new Error(`no heading "${heading}" in the mechanic document`);
  const level = lines[at]!.match(/^#+/)![0].length;
  const end = lines.findIndex((l, i) => i > at && /^#+ /.test(l) && l.match(/^#+/)![0].length <= level);
  return lines.slice(at + 1, end === -1 ? undefined : end).join("\n");
}

/** A markdown table's body rows, each as its cells (the header and the rule line dropped). */
function rows(text: string): string[][] {
  const lines = text.split("\n").filter((l) => l.startsWith("|"));
  return lines.slice(2).map((l) => l.slice(1, -1).split("|").map((c) => c.trim()));
}

const ticks = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);

/** The members of core's `Mechanic` type, from its source: name and whether it may be left out. */
function coreMembers(): { readonly required: readonly string[]; readonly all: readonly string[]; readonly hooks: readonly string[] } {
  const start = CORE_MECHANIC.indexOf("export type Mechanic<");
  const end = CORE_MECHANIC.indexOf("\n};", start);
  const body = CORE_MECHANIC.slice(start, end);
  const top = [...body.matchAll(/^ {2}readonly (\w+)(\??):/gm)];
  const hooksAt = body.indexOf("readonly hooks: {");
  const hooksBody = body.slice(hooksAt, body.indexOf("\n  };", hooksAt));
  return { required: top.filter((m) => m[2] === "").map((m) => m[1]!), all: top.map((m) => m[1]!), hooks: [...hooksBody.matchAll(/^ {4}readonly (\w+)\??:/gm)].map((m) => m[1]!) };
}

/** The members a module's table names in its first column: `hooks.turnEnd(payload)` is `hooks.turnEnd`. */
function membersNamed(table: string): { readonly member: string; readonly says: string }[] {
  return rows(table).flatMap((r) => ticks(r[0]!).map((t) => ({ member: t.replace(/\(.*$/, ""), says: r[1] ?? "" })));
}

const fallTable = section("6.1 `fall`");
const inkTable = section("6.2 `ink`");
const contract = section("6. The contract with the engine");
const whereThingsLive = contract.split("\n\n").find((p) => p.includes("**Where things live.**")) ?? "";

describe("each module's table names every member core requires, and only members core has (R2)", () => {
  const core = coreMembers();
  for (const [name, table] of [["fall", fallTable], ["ink", inkTable]] as const) {
    it(`${name}: every required member is named`, () => {
      const named = new Set(membersNamed(table).map((m) => m.member.split(".")[0]!));
      expect(core.required.filter((m) => !named.has(m))).toEqual([]);
    });

    it(`${name}: every member named is core's`, () => {
      const unknown = membersNamed(table).filter(({ member }) => {
        const [head, sub] = member.split(".");
        if (head === "hooks") return sub === undefined || !core.hooks.includes(sub);
        return !core.all.includes(head!);
      });
      expect(unknown.map((m) => m.member)).toEqual([]);
    });

    // A module with a second way brings an elite's or boss's last wave back when the room clears (core waves.ts, rule
    // 182). Pelagic's fight ends when the hunter falls, so neither module has one.
    it(`${name}: says \`secondWay\` is false`, () => {
      const row = membersNamed(table).find((m) => m.member === "secondWay");
      expect(row?.says).toMatch(/^`false`/);
    });
  }
});

/** The six counts of 14.4, read from the table's own columns. */
type CountRow = { readonly name: string; readonly on: string[]; readonly mechanic: string[]; readonly raisedBy: string[]; readonly loweredBy: string[]; readonly does: { move: string; gate: string }[]; readonly empties: string[] };
function countRows(): CountRow[] {
  const table = section("14.4 Every count the screen keeps");
  const lines = table.split("\n").filter((l) => l.startsWith("|"));
  const head = lines[0]!.slice(1, -1).split("|").map((c) => c.trim());
  const col = (word: string): number => {
    const i = head.findIndex((h) => h.toLowerCase().includes(word));
    if (i === -1) throw new Error(`14.4 has no column "${word}"`);
    return i;
  };
  const [on, mech, raised, lowered, does, empties] = [col("on`"), col("mechanic"), col("raised"), col("lowered"), col("does"), col("empties")];
  return rows(table).map((r) => ({
    name: r[0]!,
    on: ticks(r[on]!),
    mechanic: ticks(r[mech]!),
    raisedBy: ticks(r[raised]!),
    loweredBy: ticks(r[lowered]!),
    does: [...r[does]!.matchAll(/`([\w-]+)` at `([\w-]+)`/g)].map((m) => ({ move: m[1]!, gate: m[2]! })),
    empties: ticks(r[empties]!),
  }));
}

/** The plan's core mechanics, as 14.1's `plan.core` line names them. */
function planCore(): string[] {
  const plan = section("14.1 Modules, growth, archetypes, hub");
  const coreLine = plan.split("\n").find((l) => l.includes("`plan.core`")) ?? "";
  return ticks(coreLine).filter((t) => t !== "plan.core" && t !== "CountDef.mechanic");
}

describe("every count of 14.4 is a CountDef core can read (R3; looker-screen 8)", () => {
  it("names five counts, each claim a value of core's types (Bold's dropped, 2026-12-21)", () => {
    const counts = countRows();
    const core = planCore();
    expect(counts.length).toBe(5);
    const wrong = counts.flatMap((c) => {
      const bad: string[] = [];
      if (c.on.length !== 1 || !["fight", "foe"].includes(c.on[0]!)) bad.push(`on ${c.on.join(",")}`);
      if (c.raisedBy.length === 0) bad.push("raised by nothing");
      for (const s of [...c.raisedBy, ...c.loweredBy]) if (!["card", "turn"].includes(s)) bad.push(`source ${s}`);
      if (c.does.length === 0) bad.push("does nothing");
      for (const d of c.does) {
        if (!(COUNT_MOVES as readonly string[]).includes(d.move)) bad.push(`move ${d.move}`);
        if (!(COUNT_GATES as readonly string[]).includes(d.gate)) bad.push(`gate ${d.gate}`);
      }
      for (const e of c.empties) if (e !== "turn-end") bad.push(`empties ${e}`);
      for (const m of c.mechanic) if (!core.includes(m)) bad.push(`mechanic ${m} is not core`);
      return bad.map((b) => `${c.name}: ${b}`);
    });
    expect(wrong).toEqual([]);
  });

  it("each core mechanic of the plan has a count", () => {
    const counts = countRows();
    const core = planCore();
    expect(core.length).toBeGreaterThan(0);
    for (const m of core) expect(counts.some((c) => c.mechanic.includes(m)), m).toBe(true);
  });
});

/**
 * A fight of the scaffold's pack, on the encounter screen. Its cases have no step, as Pelagic's hunts have none (6,
 * "Where things live"): a case with no step is won by clearing the room (core content.ts, X4b; waves.ts checkCleared).
 */
function scaffoldFight(): { readonly game: Game; readonly state: GameState } {
  const base = scaffoldGame;
  const cases = Object.fromEntries(Object.entries(base.content.cases).map(([k, c]) => [k, { ...c, beats: [] }])) as Game["content"]["cases"];
  const game: Game = { ...base, content: { ...base.content, cases, starterDeck: [...base.content.starterDeck, ...base.content.starterDeck] } };
  let state = newRun(game, { seed: seed(282), difficulty: "regular" });
  for (let i = 0; state.screen.screen !== "encounter"; i++) {
    if (i > 50) throw new Error(`no fight after ${i} steps; on ${state.screen.screen}`);
    const legal = legalActions(game, state);
    const r = step(game, state, legal[0]!.action);
    if (!r.ok) throw new Error(`rejected ${legal[0]!.key}: ${r.rejected.reason}`);
    state = r.state;
  }
  return { game, state };
}
const simIn = (game: Game, state: GameState): EncSim => encSim({ game, state, log: createLog(false) });

describe("a laid source's card stands in the exhausted pile, and `standing` names it (R4)", () => {
  it("the document puts a laid source's card in the exhausted pile and names it in `standing`", () => {
    expect(whereThingsLive).toMatch(/laid source's card[^.]*exhausted pile/);
    const standing = membersNamed(fallTable).find((m) => m.member === "standing");
    expect(standing?.says).toMatch(/source/);
  });

  // Why the exhausted pile: core shuffles the spent pile back when the deck runs out (rule 19) and never the exhausted
  // one, so a source on the floor is not dealt again.
  it("on core, an empty deck takes the spent pile back and leaves the exhausted pile", () => {
    const { game, state } = scaffoldFight();
    const es = simIn(game, cloneState(state));
    const [onFloor, spent, ...rest] = es.enc.piles.hand.map((h) => h.uid) as [CardUid, CardUid, ...CardUid[]];
    toExhausted(es, onFloor);
    toDiscard(es, spent);
    // The rest of the hand and the whole draw pile go out of play, so the next draw meets an empty deck.
    for (const uid of [...rest, ...es.enc.piles.window, ...es.enc.piles.unseen]) toExhausted(es, uid);
    expect(es.enc.piles.unseen.length + es.enc.piles.window.length).toBe(0);
    expect(drawCards(es, 2)).toBe(1);
    expect(es.enc.piles.hand.map((h) => h.uid)).toEqual([spent]);
    expect(es.enc.piles.exhausted).toContain(onFloor);
  });
});

describe("the kept hand has a carrier core reads (R5)", () => {
  it("the document keeps the hand with core's `pocket` keyword, not a static with no relic to carry it", () => {
    expect(whereThingsLive).toMatch(/`pocket`/);
    expect(whereThingsLive).not.toMatch(/static `endOfTurnKeep`/);
  });

  const pocketed = (game: Game): Game => {
    const cards = Object.fromEntries(
      Object.entries(game.content.cards).map(([k, d]) => {
        const def = d as CardDef;
        if (def.type === "junk") return [k, def];
        return [k, { ...def, base: { ...def.base, keywords: [...def.base.keywords, "pocket"] }, upgraded: { ...def.upgraded, keywords: [...def.upgraded.keywords, "pocket"] } }];
      }),
    );
    return { ...game, content: { ...game.content, cards: cards as Game["content"]["cards"] } };
  };

  it("on core, a hand with no carrier is spent at the turn's end, and a hand of `pocket` cards stays", () => {
    const { game, state } = scaffoldFight();
    const bare = simIn(game, cloneState(state));
    expect(bare.enc.piles.hand.length).toBeGreaterThan(0);
    discardHandAtEndOfTurn(bare);
    expect(bare.enc.piles.hand.length).toBe(0);

    const kept = pocketed(game);
    const es = simIn(kept, cloneState(state));
    const before = es.enc.piles.hand.map((h) => h.uid);
    discardHandAtEndOfTurn(es);
    expect(es.enc.piles.hand.map((h) => h.uid)).toEqual(before);
  });
});

/**
 * Two stand-in modules on core, as the document builds them: `fall`'s `beforeBlock` spends Jet Away's Away (a write to
 * `fall`'s state), and `ink`'s `turnStart` lands the bill, by `dealHit` (round 1's text) or by `loseHp` (round 2's).
 */
function billGame(game: Game, how: "hit" | "loseHp"): Game {
  const fall: Mechanic = {
    id: "fall", role: "defining", secondWay: false, writes: ["fall"], tuning: {}, rules: [], check: () => [], hooks: {},
    beforeBlock: (_es, s, hit) => {
      const st = s as { away: number };
      if (st.away > 0) {
        st.away -= 1;
        return { pass: 0, block: true };
      }
      return { pass: hit.amount, block: true };
    },
  };
  const ink: Mechanic = {
    id: "ink", role: "risk", secondWay: false, writes: ["ink"], tuning: {}, rules: [], check: () => [],
    hooks: {
      turnStart: (es, s) => {
        const bill = (s as { bill: number }).bill;
        if (how === "hit") dealHit(es, { src: "module", id: "ink" }, null, { unit: "player" }, bill, false, ["ink"]);
        else loseHp(es, { unit: "player" }, bill, { src: "module", id: "ink" });
      },
    },
  };
  return { ...game, rules: { ...game.rules, mechanics: { defining: fall, risk: ink } } };
}

describe("ink's bill never runs `fall`'s members inside the L62 comparison (R6)", () => {
  it("the document lands the bill with `loseHp`, never as a hit", () => {
    const turnStart = membersNamed(inkTable).find((m) => m.member === "hooks.turnStart");
    expect(turnStart?.says).toMatch(/`loseHp`/);
    expect(`${section("5. The risk")}\n${inkTable}`).not.toMatch(/hit on Maren flagged|flagged hit|`dealHit` flagged `ink`/);
  });

  it("on core, a bill landed as a hit while Away is held throws L62; landed by `loseHp` it costs the bill and nothing else", () => {
    const { game, state } = scaffoldFight();
    const asHit = simIn(billGame(game, "hit"), cloneState(state));
    asHit.enc.mech = { fall: { away: 1 }, ink: { bill: 4 } };
    expect(() => runTurnStart(asHit)).toThrow(/L62/);

    const asLoss = simIn(billGame(game, "loseHp"), cloneState(state));
    asLoss.enc.mech = { fall: { away: 1 }, ink: { bill: 4 } };
    const hp = asLoss.run.hp;
    runTurnStart(asLoss);
    expect(asLoss.run.hp).toBe(hp - 4);
    expect(asLoss.enc.mech).toEqual({ fall: { away: 1 }, ink: { bill: 4 } });
  });
});

describe("every path that wounds the hunter is `fall`'s, and its kin flee as it falls (R7)", () => {
  it("the document gives `ink` no card and Black Water to `fall`", () => {
    const inkCards = membersNamed(inkTable).filter((m) => m.member === "cardOp" || m.member === "canPlay");
    for (const r of inkCards) expect(r.says).toMatch(/^none/);
    const fallCardOp = membersNamed(fallTable).find((m) => m.member === "cardOp");
    expect(fallCardOp?.says).toMatch(/Black Water/);
    expect(fallCardOp?.says).toMatch(/flee/);
  });

  // Why: core wins a fight only when no foe stands (waves.ts checkCleared), so a hunter felled by a member that does not
  // make the kin flee leaves them fighting.
  it("on core, a felled hunter leaves its kin standing until a module makes them flee", () => {
    const { game, state } = scaffoldFight();
    const es = simIn(game, cloneState(state));
    const hunter = es.enc.enemies[0]!.uid;
    const kin: EnemyUid = addEnemy(es, es.enc.enemies[0]!.enemy, { origin: "w0s9" as never, cast: null, ownStep: null, from: null });
    dealHit(es, { src: "module", id: "ink" }, null, { unit: "enemy", uid: hunter }, 999, false);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([kin]);
    expect(es.enc.outcome).toBeNull();
    defeatEnemies(es, [kin], "fled");
    expect(es.enc.outcome).toBe("victory");
  });
});

describe("the screen reads the floor through members core has (looker-screen 4, 5)", () => {
  it("each module names `observe`, and `fall` names `endTurnPlan` as the preview's channel", () => {
    expect(membersNamed(fallTable).some((m) => m.member === "observe")).toBe(true);
    expect(membersNamed(inkTable).some((m) => m.member === "observe")).toBe(true);
    const endTurn = membersNamed(fallTable).find((m) => m.member === "endTurn");
    expect(endTurn?.says).toMatch(/`endTurnPlan`/);
    expect(endTurn?.says).toMatch(/what dies/);
  });
});
