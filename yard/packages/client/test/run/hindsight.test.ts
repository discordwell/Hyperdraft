// What Strand reads back over a lost run (run/hindsight.ts): never a thing the engine does not bear out. The run is the
// example that dies on its next turn, its state moved a little for each line.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { GameState } from "@yard/core";
import { cloneState, observe, spendAction, step } from "@yard/core";
import { exampleState } from "../../src/shared/hooks/fixtures.ts";
import type { JournalEntry } from "../../src/shared/session/journal.ts";
import { blockShort, readBack, stillAsked, wayOut } from "../../src/run/hindsight.ts";

const NOTHING = spendAction([]);
const dying = (change: (s: GameState) => void = () => undefined): GameState => {
  const s = cloneState(exampleState(noir, "run-lost", "start"));
  change(s);
  return s;
};
const lost = (s: GameState): GameState => {
  const r = step(noir, s, NOTHING);
  if (!r.ok) throw new Error("refused");
  return r.state;
};
const line = (s: GameState, journal: readonly JournalEntry[] = []): string | null => readBack(noir, { state: s, action: NOTHING }, observe(noir, lost(s)), journal);

type Mutable = { -readonly [K in keyof GameState["run"]]: GameState["run"][K] };
const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("not in a fight");
  return s.screen.enc;
};
/** Every step filled but the last, which wants `n` more. */
const wants = (s: GameState, n: number): void => {
  const beats = enc(s).progress.beats;
  beats.forEach((b, i) => b.steps.forEach((x) => (i < beats.length - 1 ? (x.filled = true) : (x.placed = (x.def.goals[0] as { count: number }).count - n))));
};
/** His hand is empty, and what is coming is far past any Block of ten. */
const helpless = (s: GameState): void => {
  enc(s).piles.hand.length = 0;
  enc(s).player.statuses.exposed = 9;
  s.run.hp = 1;
  for (const e of enc(s).enemies) e.statuses.grit = 9;
};

describe("what Strand reads back", () => {
  it("counts the Block he was short of, and names the card in his hand that was enough of it", () => {
    const eight = dying();
    expect(blockShort(noir, { state: eight, action: NOTHING })).toBe(8);
    expect(line(eight)).toBe("Eight more Block and you walk out of there.");
    // One Duck is five.
    const five = dying((s) => (s.run.hp += 3));
    expect(wayOut(noir, { state: five, action: NOTHING })).toEqual({ card: "Duck", closes: false });
    expect(line(five)).toBe("You had Duck in your hand, Mr. Sloane.");
  });

  it("says a card closes the case when it does, and counts what was still asked when none would", () => {
    const one = dying((s) => wants(s, 1));
    const way = wayOut(noir, { state: one, action: NOTHING });
    expect(way?.closes).toBe(true);
    expect(line(one)).toBe(`You had ${way!.card} in your hand. That closes it.`);
    const none = dying((s) => (wants(s, 2), helpless(s)));
    expect(stillAsked(noir, { state: none, action: NOTHING })?.n).toBe(2);
    expect(line(none)).toBe("Two more, Mr. Sloane. That's all it wanted.");
    // With an earlier scene still open the case was not near its end.
    expect(stillAsked(noir, { state: dying(helpless), action: NOTHING })).toBeNull();
  });

  it("falls back on the run: who stood at the door and what he could have paid, then the gold he died with, then nothing", () => {
    const door = noir.content.door!.list[0]!;
    const run = (gold: number, more: Partial<Mutable> = {}) => dying((s) => (helpless(s), Object.assign(s.run, { gold, ...more })));
    expect(line(run(591))).toBe("You died with 591 gold on you.");
    expect(line(run(299))).toBeNull();
    const now = { id: door.id, gift: { gold: 1 } as never, price: 100 };
    expect(line(run(320, { door: { act: 1, came: [door.id], now } }))).toBe(`${door.name} was at your door this morning. A hundred gold. You had 320.`);
    expect(line(run(99, { door: { act: 1, came: [door.id], now } }))).toBeNull();
    expect(line(run(320, { door: { act: 1, came: [door.id], now: { ...now, sold: true } } }))).toBe("You died with 320 gold on you.");
  });

  it("holds a day off against him only when he was low and did not lie down, and a case only when he never got up from it", () => {
    const s = dying(helpless);
    const at = (t: string, day: number, hp: number, caseName: string | null, key = t): JournalEntry => ({ key, name: t, t: t as never, act: 1, day, caseName, lines: [], hp });
    const max = observe(noir, s).run.maxHp;
    const low = 17;
    const case1 = [at("endTurn", 1, max - 2, "The First"), at("follow", 2, max - 2, null)];
    const off = (kind: string, hp: number) => [...case1, at("follow", 8, hp, null), at("offDuty", 9, hp, null, `offDuty:${kind}`), at("endTurn", 10, 0, "The Last")];
    expect(line(s, off("fence", low))).toBe("Day 9. Seventeen health and a day off, and you went shopping.");
    expect(line(s, off("rest", low))).toBeNull();
    expect(line(s, off("study", max - 2))).toBeNull();
    const broke = [...case1, at("endTurn", 3, low, "The Bad One"), at("follow", 4, low, null), at("endTurn", 10, 0, "The Last")];
    expect(line(s, broke)).toBe("It was The Bad One. You never got up from that one.");
    expect(line(s, [...broke.slice(0, -1), at("follow", 5, max, null), broke.at(-1)!])).toBeNull();
  });
});
