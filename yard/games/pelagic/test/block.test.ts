// The blocks and the guards (T4 unit fall-round, 2026-12-19): promises 9 and 10 of bible/plan.ts. Each example is a
// function of the game it plays, so each break runs the same example on a planted copy of the game and sees it fail.

import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameState, HitAnswer, IncomingHit, LogEntry, Mechanic, TurnEnd } from "../../../packages/core/src/index.ts";
import { dealHit, endTurnPlan } from "../../../packages/core/src/index.ts";
import { BASIC } from "../content/keys.ts";
import { fallBeforeBlock, guardsOn, strikeRefOf } from "../mechanics/fall/block.ts";
import { foeOf, idOf } from "../mechanics/fall/data.ts";
import { join, powerOf, theHunter } from "../mechanics/fall/floor.ts";
import { FALL_SOURCE, kinBlocks } from "../mechanics/fall/round.ts";
import { fallOf } from "../mechanics/state.ts";
import { inkTuning } from "../mechanics/ink/tuning.ts";
import type { FallRun, FallState, KinBlock, PelagicTuning } from "../mechanics/types.ts";
import { FALL, FALL_EV, INK, parsePayload } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, read } from "./helpers/fight.ts";
import { HUNT, game as fixture } from "./helpers/fixture.ts";
import { testKey, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);
const DECK = [...Array.from({ length: 4 }, () => idOf(BASIC.drift)), ...Array.from({ length: 6 }, () => "rockfish")];

// ---- reading and planting a fight ------------------------------------------------------------------------------------

/**
 * The fight's floor as given: these followers, ids from 1 in this order, ready (joined before this turn) or, `fresh`,
 * joined this turn (they may guard and cannot strike).
 */
function withFloor(g: Game, s: GameState, kinds: readonly string[], change: (es: EncSim, f: FallState) => void = () => {}, fresh = false): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    for (const k of kinds) {
      const x = join(es, f, idOf(k), null, 0);
      if (x !== null) x.isNew = fresh;
    }
    change(es, f);
  });
}

const kinOf = (g: Game, s: GameState): number[] => read(g, s).enc.enemies.filter((e) => foeOf(g, e.enemy)?.role === "kin").map((e) => e.uid as number);
function hunterHp(g: Game, s: GameState): number {
  const es = read(g, s);
  const h = theHunter(es);
  return es.enc.enemies.find((e) => e.uid === h)?.hp ?? 0;
}

type FallEvent = { readonly ev: string; readonly n: number; readonly block: number | undefined; readonly foe: number | undefined };
const fallEvents = (events: readonly EventBlock[]): FallEvent[] =>
  flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ev: e.ev, n: e.n, block: e.about?.block, foe: e.about?.foe as number | undefined }] : []));
/** Who meets whom; why is the screen's word, and no event's. */
type Met = Pick<KinBlock, "kin" | "striker">;
const metOf = (bs: readonly KinBlock[]): Met[] => bs.map(({ kin, striker }) => ({ kin, striker }));
const blocksIn = (es: readonly { readonly ev: string; readonly n: number; readonly about?: { readonly foe?: unknown } }[]): Met[] =>
  es.filter((e) => e.ev === FALL_EV.block).map((e) => ({ kin: e.about?.foe as number, striker: e.n }));
const sorted = (bs: readonly Met[]): Met[] => [...bs].sort((a, b) => a.striker - b.striker);

type FallModule = Mechanic<FallState, FallRun>;
/** A copy of the game whose fall has these members in place of its own: a planted defect. */
function planted(g: Game, members: (real: FallModule) => Partial<FallModule>): Game {
  const real = g.rules.mechanics.defining as unknown as FallModule;
  const m = Object.defineProperties({}, Object.getOwnPropertyDescriptors(real)) as FallModule;
  for (const [k, v] of Object.entries(members(real))) Object.defineProperty(m, k, { value: v, enumerable: true });
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: m as unknown as Mechanic } } };
}

// ---- promise 9: the blocks drawn are the blocks that happen ----------------------------------------------------------

type BlockCase = { readonly fight: string; readonly floor: readonly string[]; readonly payload: string; readonly change?: (es: EncSim, f: FallState) => void };

const BLOCK_CASES: readonly BlockCase[] = [
  // Two 1/2 kin: the first kills the Lanternfish and lives; the Rockfish would kill the second for nothing, so it is let by.
  { fight: HUNT.pack, floor: ["lanternfish", "rockfish"], payload: "1:s,2:s" },
  // A wall of six 1/3 that never tap: each blocks the biggest striker it lives through, and none the 3/2 Moray.
  { fight: testKey("wall"), floor: ["rockfish", "moray", "grouper"], payload: "1:s,2:s,3:s" },
  // A Gulp striker (a 1/2 Glass Shrimp, Gulp 1) before a kin that ate once (2/3): it gulps first and strikes as a 2/3,
  // so the kin lives through it and no longer kills it.
  {
    fight: HUNT.pack,
    floor: ["glass-shrimp"],
    payload: "1:s",
    change: (es, f) => {
      f.fall = 2;
      const kin = es.enc.enemies.find((e) => e.uid === kinOf(es.game, es.state)[0]);
      if (kin === undefined) throw new Error("no kin");
      f.grown[String(kin.uid)] = 1;
      kin.hp += 1;
      (kin as { maxHp: number }).maxHp += 1;
    },
  },
  // A 1/3 Brittle Star with Gulp 3 over a fall of 3 strikes as a 4/6: a 1/2 kin would live through the 1/3 on the
  // floor, and lets by the 4/6 that strikes.
  { fight: HUNT.pack, floor: ["brittle-star"], payload: "1:s", change: (_es, f) => void (f.fall = 3) },
  // An eater that joined first takes 2 of a fall of 3, so the Brittle Star gulps 1 and strikes as a 2/4.
  { fight: HUNT.pack, floor: ["rockfish", "brittle-star"], payload: "1:e,2:s", change: (_es, f) => void (f.fall = 3) },
];

/** Promise 9's example: on each floor, the blocks the screen reads before End turn, the plan's and the round's. */
function blocksAsDrawn(g: Game): string[] {
  const faults: string[] = [];
  for (const c of BLOCK_CASES) {
    const s = withFloor(g, fightOf(g, c.fight, DECK), c.floor, c.change);
    const p = parsePayload(c.payload);
    if ("refused" in p) throw new Error(p.refused);
    const es = read(g, s);
    const drawn = sorted(metOf(kinBlocks(es, fallOf(es)!, p.orders)));
    const plan = endTurnPlan(g, s, c.payload);
    const shown = sorted(blocksIn(plan?.mech ?? []));
    const happened = sorted(blocksIn(fallEvents(endTurn(g, s, c.payload).events).map((e) => ({ ev: e.ev, n: e.n, about: { foe: e.foe } }))));
    const say = (bs: readonly Met[]) => JSON.stringify(bs);
    if (say(shown) !== say(drawn)) faults.push(`${c.fight} ${c.payload}: drawn ${say(drawn)}, the plan shows ${say(shown)}`);
    if (say(happened) !== say(drawn)) faults.push(`${c.fight} ${c.payload}: drawn ${say(drawn)}, happened ${say(happened)}`);
  }
  return faults;
}

/** The round's strikers growing by a bite the screen's blocks never read. */
const growsUnseen = (g: Game): Game =>
  planted(g, (real) => ({
    hooks: {
      ...real.hooks,
      turnEnd: (es: EncSim, s: FallState, end: TurnEnd) => {
        const p = parsePayload(end.payload);
        if (!("refused" in p)) for (const o of p.orders) if (o.kind === "s") for (const f of s.followers) if (f.id === o.follower) f.bites += 1;
        real.hooks.turnEnd?.(es, s, end);
      },
    },
  }));

describe("the kin's blocks", () => {
  it("promise 9: the kin block by the rule on the screen, and the blocks drawn before End turn are the blocks that happen", () => {
    expect(blocksAsDrawn(game)).toEqual([]);
    // The rule on the screen, on the first floor and the wall.
    const pack = withFloor(game, fightOf(game, HUNT.pack, DECK), ["lanternfish", "rockfish"]);
    const es = read(game, pack);
    expect(kinBlocks(es, fallOf(es)!, [{ follower: 1, kind: "s" }, { follower: 2, kind: "s" }])).toEqual([{ kin: kinOf(game, pack)[0], striker: 1, why: "kills" }]);
    const wall = withFloor(game, fightOf(game, testKey("wall"), DECK), ["rockfish", "moray", "grouper"]);
    const ws = read(game, wall);
    const stones = kinOf(game, wall);
    const orders = [1, 2, 3].map((n) => ({ follower: n, kind: "s" as const }));
    expect(kinBlocks(ws, fallOf(ws)!, orders)).toEqual([{ kin: stones[0], striker: 3, why: "lives" }, { kin: stones[1], striker: 1, why: "lives" }]);
  });

  it("break: strikers that grow by what the screen's blocks never read, caught by promise 9's example", () => {
    expect(blocksAsDrawn(growsUnseen(game)).length).toBeGreaterThan(0);
  });
});

// ---- promise 10: the guards ------------------------------------------------------------------------------------------

/**
 * Promise 10's example: who meets a strike, in what order, what passes to Maren, and what is dealt back. The guards
 * joined this turn.
 */
function guardsHold(g: Game): string[] {
  const faults: string[] = [];
  const check = (what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  };

  // Two guards on one strike of 6: the smaller (a Lanternfish, 1/1) meets it first, then Bosun (2/3); both die and
  // nothing reaches Maren.
  const two = withFloor(g, fightOf(g, testKey("alone"), DECK), ["grouper", "lanternfish"], undefined, true);
  const twoAfter = endTurn(g, two, "1:g>h,2:g>h");
  check("two guards: who meets the strike, in order", fallEvents(twoAfter.events).filter((e) => e.ev === FALL_EV.guard).map((e) => [e.block, e.n]), [[2, 1], [1, 3]]);
  check("two guards: Maren's health", read(g, twoAfter.state).run.hp, read(g, two).run.hp);
  check("two guards: the hunter's health", hunterHp(g, twoAfter.state), hunterHp(g, two));
  check("two guards: the floor after", fallOf(read(g, twoAfter.state))?.followers.length, 0);

  // Through: a strike of 4 on a 2/2 guard carries 2 to Maren.
  const through = withFloor(g, fightOf(g, testKey("through"), DECK), ["rockfish"], undefined, true);
  const throughAfter = endTurn(g, through, "1:g>h");
  check("Through: what reaches Maren", read(g, through).run.hp - read(g, throughAfter.state).run.hp, 2);
  check("Through: the hunter's health", hunterHp(g, throughAfter.state), hunterHp(g, through));

  // Bosun guards the first kin's strike and deals its 2 back, killing it; the Rockfish guards the hunter's 3, dies,
  // and deals nothing back to the hunter. The second kin's 1 reaches Maren.
  const pack = withFloor(g, fightOf(g, HUNT.pack, DECK), ["grouper", "rockfish"], undefined, true);
  const [kin1] = kinOf(g, pack);
  const packAfter = endTurn(g, pack, `1:g>${kin1},2:g>h`);
  const hits = flat(packAfter.events as unknown as LogEntry[]).flatMap((e) => (e.e === "hp" && e.unit.unit === "enemy" && (e.unit.uid as number) === kin1 ? [e.delta] : []));
  check("a guard on a kin: what the kin took", hits, [-2]);
  check("a guard on a kin: the kin after", kinOf(g, packAfter.state).includes(kin1!), false);
  check("a guard on the hunter: the hunter's health", hunterHp(g, packAfter.state), hunterHp(g, pack));
  check("the unguarded kin: what reaches Maren", read(g, pack).run.hp - read(g, packAfter.state).run.hp, 1);
  return faults;
}

/** Every guard on the hunter's strike dealing its power back to the hunter too. */
const dealsBackToTheHunter = (g: Game): Game =>
  planted(g, () => ({
    beforeBlock: (es: EncSim, s: FallState, hit: IncomingHit): HitAnswer => {
      if (hit.source.src === "enemy" && strikeRefOf(es, hit.source.enemy) === "h") {
        for (const x of guardsOn(es, s, "h")) dealHit(es, FALL_SOURCE, null, { unit: "enemy", uid: hit.source.enemy }, powerOf(es, s, x), false);
      }
      return fallBeforeBlock(es, s, hit);
    },
  }));

/**
 * `g` under F2's `first: "chosen"` arm: turn 1 is not inked, so what reaches Maren is the guards' rest whole. The given
 * first ink halves turn 1's strikes after the guards (promise 15), which test/ink.test.ts holds on the same Through case.
 */
const uninked = (g: Game): Game => {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [INK]: { ...inkTuning(g), first: "chosen" } } } as PelagicTuning } };
};

describe("the guards", () => {
  it("promise 10: a guard takes the strike it was set against, smallest first, Through carries the rest, and a guard deals back to a kin, never to the hunter", () => {
    expect(guardsHold(uninked(game))).toEqual([]);
  });

  it("break: a guard that deals its power back to the hunter, caught by promise 10's example", () => {
    expect(guardsHold(dealsBackToTheHunter(uninked(game))).some((f) => f.includes("the hunter's health"))).toBe(true);
  });
});
