// "Why did I lose?" on this game's own fights (packages/lookback; the owner, 2026-12-24: "a fight with one planted blunder;
// the button has to name that turn and that blunder"). The blunder is planted here as the test runs, on the cards and foes
// as they are: the strong player's line through a small fight, with one card of one turn left out, taken where that alone
// turns a fight won from every shuffle into one lost from every shuffle. So a change of the game's numbers moves the
// plant, and the test holds. Every fight is made here; none is a person's.

import { describe, expect, it } from "vitest";
import { cardLabel, observe } from "../../../../packages/core/src/index.ts";
import type { Rules, Turn } from "../../../../packages/lookback/src/fight.ts";
import { keysOf, markOf, packOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { answer, lookBack } from "../../../../packages/lookback/src/look.ts";
import { ownTurn, playFrom } from "../../../../packages/lookback/src/play.ts";
import { cardOf, everyChange, sizeOf } from "../../../../packages/lookback/src/changes.ts";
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

/** The whole answer in Node, one play after another; a clock that counts plays holds the trying to what a slow device gets. */
async function told(kept: FightKept<Shape>): Promise<Told> {
  const turns = turnsOf(r, kept) ?? [], all: Told[] = [];
  let ms = 0;
  await lookBack(r, kept, words, { now: () => ms, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(r, turns, job))) });
  expect(all.slice(0, -1).every((t) => t.end === null)).toBe(true);
  expect(all.at(-1)!.end).not.toBeNull();
  expect(all.at(-1)!.lines.length).toBeLessThanOrEqual(5);
  return all.at(-1)!;
}

const made = (f: FightKey, hp: number): LtState =>
  engine.pack!.enter!(encounterState(game, { caseId: fight(f), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: card(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp }, 77));
const step = (s: LtState, key: ActionKey): LtState => {
  const x = engine.step(s, key);
  if (!x.ok) throw new Error(`${key}: ${x.reason}`);
  return x.state;
};
const isLost = (s: LtState): boolean => s.inner.screen.screen === "over" && s.inner.screen.result === "lost";

/** The strong player's line from a state to the fight's end, on the cards as they lie. */
function line(from: LtState): { readonly keys: readonly ActionKey[]; readonly end: LtState } {
  const keys: ActionKey[] = [];
  let s = from;
  for (let n = 0; markOf(r, s).turn !== null; n++) {
    if (n > 60) throw new Error("the fight did not end");
    for (const key of engine.pack!.route(s, ownTurn(r, s))) [s] = [step(s, key), keys.push(key)];
  }
  return { keys, end: s };
}

const wins = (from: LtState, keys: readonly ActionKey[], n: number): number => Array.from({ length: n }, (_, k) => playFrom(r, from, keys, k).won).filter(Boolean).length;
const kept = (base: LtState, keys: readonly ActionKey[], before: FightKept<Shape>["before"] = []): FightKept<Shape> => ({ id: "x", name: "x", hp: base.inner.run.hp, whole: true, base, keys, before, lost: true });

type Planted = { readonly fight: FightKept<Shape>; readonly turn: Turn<Shape>; readonly card: string };

/**
 * A lost fight with one card of one turn left in the hand, which lost it; not its last turn. Nothing else of that turn done
 * otherwise saves it: of two changes that win as much the smaller is told, and another aim is smaller than a card more.
 */
function planted(): Planted {
  for (const f of FIGHT_KEYS.filter((k) => k.startsWith("a1_")))
    for (let hp = 14; hp <= 44; hp += 6) {
      const base = made(f, hp), good = line(base);
      const turns = isLost(good.end) ? null : turnsOf(r, { base, keys: good.keys });
      for (const [i, turn] of (turns ?? []).entries()) {
        const did = keysOf(turn), on = startOf(turn);
        if (i === 0 || i > 3 || turn.parts.length > 1) continue;
        for (const [j, x] of turn.parts[0]!.taken.slice(0, -1).entries()) {
          const uid = cardOf(engine.legal(engine.observe(x.on)).find((l) => l.key === x.key)!.action);
          const without = did.filter((_, k) => k !== j);
          const after = uid === null ? null : engine.pack!.state(without.reduce(step, on));
          if (after === null || isLost({ ...on, inner: after as LtState["inner"] })) continue;
          const rest = line(without.reduce(step, on));
          if (!isLost(rest.end) || wins(on, without, 6) > 0 || wins(on, [], 4) < 4) continue;
          const name = cardLabel(observe(game, packOf(r, on)).run.deck.find((c) => (c.uid as number) === uid)!);
          const lost = kept(base, [...turns!.slice(0, i).flatMap(keysOf), ...without, ...rest.keys]);
          const others = everyChange(r, turnsOf(r, lost)![i]!.parts[0]!, 0).filter((c) => sizeOf(c) <= 2 && !c.about.includes(uid!));
          if (others.some((c) => wins(on, c.keys, 4) > 1)) continue;
          return { fight: lost, turn, card: name };
        }
      }
    }
  throw new Error("no fight here is lost by one card left out: the plant needs other fights");
}

describe("a lost fight looked back at", () => {
  it("names the turn and the card of a planted blunder, counts both ways and shows them", async () => {
    const p = planted(), t = await told(p.fight);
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

  it("says so where the fight was lost when it began, and names the one that cost the most on the way", async () => {
    // One health left, before the first of them that is lost from every shuffle.
    const f = FIGHT_KEYS.find((k) => wins(made(k, 1), [], 4) === 0)!, base = made(f, 1);
    const t = await told(kept(base, line(base).keys, [{ name: "The Water Stop", cost: 9 }, { name: "The Long Grade", cost: 31 }, { name: "The Yard", cost: 0 }]));
    expect(t).toMatchObject({ end: "nothing" });
    expect(t.lines[0]).toMatch(/^This fight was lost when it began\. The game played on from there 8 times, .* and won none\.$/);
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
