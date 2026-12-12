// A day of the lead board with one way on (ask delve T7-forced-day; WORDS.md rule 8, a page with one choice): where the
// game says so (content `oneWay` "on"), the run goes straight on to that way's fight as the step before it ends, as it
// goes to a boss. Held on the scaffold's pack, walked by a player who puts off the act's midpoint and its harder fight so
// the board forces them, with the hero's health topped up (the board's days do not read it).

import { describe, expect, it } from "vitest";
import type { Action, CaseId, Game, GameEvent, GameState, LeadDef, LegalAction } from "../../src/index.ts";
import { legalActions, newRun, seed, step } from "../../src/index.ts";
import { game as stub } from "../../../../harness/scaffold/content/index.ts";

/** The scaffold's midpoint leads to its cold open, closed by day 2; here it leads to a fight of its own, so rule 120 forces it. */
function withMidpoint(g: Game): Game {
  const c = g.content;
  const first = Object.values(c.cases).find((k) => k.name === "Scaffold First")!;
  const mid = { ...first, id: "scaffold_mid" as CaseId, name: "Scaffold Mid" };
  const act = c.acts[0];
  const lead = c.leads[act.midpoint]!;
  const leads = { ...c.leads, [lead.id]: { ...lead, target: { kind: "case", case: mid.id } } as LeadDef };
  return { ...g, content: { ...c, cases: { ...c.cases, [mid.id]: mid }, leads } };
}

/**
 * The scaffold's pack as it stood when this was written: no plain lead in its pool and the rule unstated (the pack has
 * stated it, with two pool leads, since the HU check, so a new game passes content.board-ways), so its boards force days.
 */
function bare(g: Game): Game {
  const { oneWay: _, ...c } = g.content;
  return { ...g, content: { ...c, acts: c.acts.map((a) => ({ ...a, pool: [] })) } as unknown as Game["content"] };
}

const scaffold = withMidpoint(bare(stub));
const on: Game = { ...scaffold, content: { ...scaffold.content, oneWay: "on" } };

type Seen = { readonly before: GameState; readonly action: Action; readonly after: GameState; readonly events: readonly GameEvent[] };

const isWay = (a: Action) => a.t === "follow" || a.t === "walkBeat";
/** A boss's or a cold open's case, which a day starts by itself with or without the rule. */
const boss = (c: string) => scaffold.content.acts.some((a) => a.boss.fallback === c || a.boss.variants.some((v) => v.case === c) || a.coldOpens.includes(c as never));
const flat = (blocks: readonly unknown[]): GameEvent[] =>
  blocks.flatMap((b) => ("block" in (b as object) ? flat((b as { children: readonly unknown[] }).children) : [b as GameEvent]));

/** On the board, a way that is neither the act's midpoint nor its harder fight, else a day off, else the first; anywhere else the first. */
function putOff(game: Game, s: GameState, legal: readonly LegalAction[]): LegalAction {
  if (s.screen.screen !== "board") return legal[0]!;
  const act = game.content.acts.find((a) => a.act === s.run.act)!;
  const other = legal.find((l) => l.action.t === "follow" && l.action.lead !== act.midpoint && !act.elites.includes(l.action.lead));
  return other ?? legal.find((l) => l.action.t === "offDuty") ?? legal[0]!;
}

function walk(game: Game, n: number, difficulty: "regular" | "hard"): Seen[] {
  const out: Seen[] = [];
  let s = newRun(game, { seed: seed(n), difficulty });
  for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(game, s);
    const a = putOff(game, s, legal).action;
    const r = step(game, s, a, { events: true });
    if (!r.ok) throw new Error(`${a.t} refused`);
    const after = { ...r.state, run: { ...r.state.run, hp: 999, maxHp: 999 } };
    out.push({ before: s, action: a, after, events: flat(r.events) });
    s = after;
  }
  return out;
}

const SEEDS = [1, 2, 3, 4, 5, 6];
const walks = (game: Game) => SEEDS.flatMap((n) => [...walk(game, n, "regular"), ...walk(game, n, "hard")]);
const oneWayBoards = (seen: readonly Seen[]) =>
  seen.filter((x) => {
    const legal = x.after.screen.screen === "board" ? legalActions(scaffold, x.after) : [];
    return legal.length === 1 && isWay(legal[0]!.action);
  });

describe("a day with one way on", () => {
  const before = walks(scaffold);
  const after = walks(on);

  it("is a page with one choice where the game leaves the rule unstated (the first game's play)", () => {
    expect(oneWayBoards(before).length).toBeGreaterThan(0);
    expect(before.flatMap((x) => x.events).some((e) => e.e === "leadGone" && e.straightOn !== undefined)).toBe(false);
  });

  it("is never a page where the game states it: the run went straight on, a forced day and a lone way alike", () => {
    expect(oneWayBoards(after)).toEqual([]);
    const went = after.flatMap((x) => x.events).flatMap((e) => (e.e === "leadGone" && e.straightOn !== undefined ? [e.straightOn] : []));
    expect(went).toContain(120);
    expect(went, "a lone lead with no day off").toContain("one");
  });

  it("takes the step the player would have pressed: the fight it starts is the one way's, and nothing else changes", () => {
    // Each step that came to a day with one way and went on: a lead followed straight on, or a street case walked into.
    const steps = after.filter((x) => x.events.some((e) => e.e === "day") && x.after.screen.screen === "encounter" && x.before.screen.screen !== "board" && x.events.some((e) => (e.e === "leadGone" && e.straightOn !== undefined) || e.e === "encounterStarted") && !x.events.some((e) => e.e === "encounterStarted" && boss(e.case)));
    expect(steps.length).toBeGreaterThan(0);
    for (const x of steps) {
      // The same step without the rule comes to the page; its one way, taken, is where the rule went.
      const first = step(scaffold, x.before, x.action, { events: false });
      if (!first.ok) throw new Error("refused without the rule");
      expect(first.state.screen.screen).toBe("board");
      const ways = legalActions(scaffold, first.state);
      expect(ways.length).toBe(1);
      const second = step(scaffold, first.state, ways[0]!.action, { events: false });
      if (!second.ok) throw new Error("the one way was refused");
      const again = step(on, x.before, x.action, { events: false });
      if (!again.ok) throw new Error("refused with the rule");
      expect(JSON.stringify(again.state)).toBe(JSON.stringify(second.state));
      expect(again.state.screen.screen).toBe("encounter");
    }
  });

  it("leaves a board with a choice as it is", () => {
    const boards = after.filter((x) => x.after.screen.screen === "board");
    expect(boards.length).toBeGreaterThan(0);
    for (const x of boards) expect(legalActions(on, x.after).filter((l) => isWay(l.action) || l.action.t === "offDuty").length).toBeGreaterThan(1);
  });
});
