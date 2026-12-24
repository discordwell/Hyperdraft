// "Why did I lose?" on this game's own fights (packages/lookback; the owner, 2026-12-24: "a fight with one planted blunder;
// the button has to name that turn and that blunder"). How a blunder is planted: packages/lookback/test/lost-on-purpose.ts.

import { describe, expect, it } from "vitest";
import type { Rules } from "../../../../packages/lookback/src/fight.ts";
import { markOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import type { FightKept } from "../../../../packages/shell/src/lookback/kept.ts";
import { statesOf } from "../../../../packages/shell/src/lookback/kept.ts";
import type { Told } from "../../../../packages/shell/src/lookback/talk.ts";
import { memoryStore, readSlot } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { FightKey } from "../../content/keys.ts";
import { FIGHT_KEYS, STARTER, card, fight } from "../../content/keys.ts";
import { client } from "../index.tsx";
import { words } from "../lookback.worker.ts";
import type { LtState, Shape } from "../shape.tsx";

const { engine } = client;
const r: Rules<Shape> = { engine, game };
const { step, isLost, line, wins, kept, planted, told: tells } = lostOnPurpose(r, words);

/** The last of what is told of a fight, which says that it is the last; what came before it did not. */
async function told(fight: FightKept<Shape>): Promise<Told> {
  const all = await tells(fight);
  expect(all.slice(0, -1).every((t) => t.end === null)).toBe(true);
  expect(all.at(-1)!.end).not.toBeNull();
  expect(all.at(-1)!.lines.length).toBeLessThanOrEqual(5);
  return all.at(-1)!;
}

const made = (f: FightKey, hp: number): LtState =>
  engine.pack!.enter!(encounterState(game, { caseId: fight(f), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: card(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp }, 77));

/** Act 1's fights with the first deck, by the health he comes with. */
function* fights(): Generator<LtState> {
  for (const f of FIGHT_KEYS.filter((k) => k.startsWith("a1_"))) for (let hp = 14; hp <= 44; hp += 6) yield made(f, hp);
}

describe("a lost fight looked back at", () => {
  it("names the turn and the card of a planted blunder, counts both ways and shows them", async () => {
    const p = planted(fights(), "kept"), t = await told(p.fight);
    expect(t.end).toBe("found");
    expect(t.lines[0]).toBe(`Turn ${p.turn.n}. You kept ${p.card} in your hand.`);
    expect(t.lines[1]).toMatch(/^(Had you|It would have been better to) (played?|laid|lay) it\b/);
    const [, was, other] = /Your way it won (none|\d+), the other way (\d+)\.$/.exec(t.lines[2]!)!;
    expect(Number(other) - (was === "none" ? 0 : Number(was))).toBeGreaterThanOrEqual(4);
    // "Show me": his own turn, and the other, each to the turn's end from the state it began in.
    const { state, ways } = t.show!;
    expect(state).toEqual(startOf(turnsOf(r, p.fight)!.find((x) => x.n === p.turn.n)!));
    for (const w of ways) expect(markOf(r, w.keys.reduce((s, key) => step(s, key as ActionKey), state as LtState)).turn).not.toBe(p.turn.n);
    expect(ways[1]!.keys.length).toBe(ways[0]!.keys.length + 1);
  });

  it("says so where the game cannot win the fight from its start either, and names the one that cost the most on the way", async () => {
    // One health left, before the first of them that is lost from every shuffle.
    const f = FIGHT_KEYS.find((k) => wins(made(k, 1), [], 4) === 0)!, base = made(f, 1);
    const t = await told(kept(base, line(base).keys, [{ name: "The Water Stop", cost: 9 }, { name: "The Long Grade", cost: 31 }, { name: "The Yard", cost: 0 }]));
    expect(t).toMatchObject({ end: "nothing" });
    expect(t.lines[0]).toBe("The game could not win it from the start either: it played it 8 times, the cards shuffled anew each time, and won none.");
    expect(t.lines[1]).toBe("On the way here The Long Grade cost you the most: 31 health.");
    expect(t.show).toBeUndefined();
  });

  it("says in one line that a fight this build cannot go through again is not to be asked about", async () => {
    const base = made(FIGHT_KEYS[0]!, 20);
    const t = await told(kept(base, ["play:999" as ActionKey]));
    expect(t.end).toBe("cannot");
    expect(t.lines).toHaveLength(1);
  });
});

/** A run of this game on its session, lost in its first fight by ending every turn at once, with a card laid or played and taken back each turn where that can be done. Its run log is none: RECORD RUNS is off. */
function lostRun(store = memoryStore(), reload = false): Session<Shape> {
  const init = { store, runlog: null, client: null, kept: () => null, at: () => null, by: "this-build" };
  let s = Session.newRun(client, { seed: 5, difficulty: "hard", variant: null }, { ...init, mode: "run", profile: engine.profiles.fresh });
  for (let n = 0; !s.over(); n++) {
    if (n > 400) throw new Error("the run did not end");
    const keys = s.legal().map((l) => l.key as string), inFight = s.obs().inner.screen.view === "encounter";
    if (!inFight) {
      s.act(keys[0]!);
      continue;
    }
    const first = keys.find((k) => /^(lay|play):/.test(k));
    if (first !== undefined && s.undoDepth() === 0) {
      s.act(first);
      if (s.undoDepth() > 0) s.undo();
    }
    if (reload) {
      const o = readSlot<Shape>(store, expectOf(client, "this-build"));
      if (o.kind !== "ok") throw new Error(o.kind);
      s = Session.resume(client, o.envelope, init);
    }
    s.act("endTurn:");
  }
  return s;
}

describe("the fight a run of this game was lost in", () => {
  it.each([["with steps taken back", false], ["and gone on with after a reload every turn", true]])("is there to be asked about with RECORD RUNS off, %s", async (_, reload) => {
    const s = lostRun(memoryStore(), reload), lost = s.lostFight()!;
    expect(lost.whole).toBe(true);
    expect(isLost(statesOf(engine, lost)!.at(-1)!)).toBe(true);
    // What was taken back is not in it: he only ever ended his turns.
    expect(new Set(lost.keys)).toEqual(new Set(["endTurn:"]));
    if (reload) return;
    const t = await told(lost);
    expect(t.end).not.toBe("cannot");
  });
});
