// The end of the turn's payloads (T4 unit fall-round, 2026-12-19): promise 5 of bible/plan.ts, what the menu and the
// search offer, and the search's growth in every order. Each example is a function of what it tests, so the break runs
// the same example on a planted copy and sees it fail.
//
// The sim's growth check (sim grow-order.ts, `search.one-order`) reads a payload's parts by `cards`, the cards it
// spends; a Pelagic payload's parts are its orders, which `cards` does not name, so that check cannot see an order
// grown in one order only. The planted beam here can (ask T4-grow-orders).

import { describe, expect, it } from "vitest";
import type { EncSim, EndTurnPayloads, Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction } from "../../../packages/core/src/index.ts";
import { growUnderBeam } from "../../../packages/sim/src/index.ts";
import { BASIC } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState } from "../mechanics/types.ts";
import { parsePayload } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, read } from "./helpers/fight.ts";
import { HUNT, game as fixture } from "./helpers/fixture.ts";
import { withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);
const DECK = [...Array.from({ length: 4 }, () => idOf(BASIC.drift)), ...Array.from({ length: 6 }, () => "rockfish")];
const payloadsOf = (g: Game): EndTurnPayloads => {
  const p = g.rules.mechanics.defining.endTurn;
  if (p === undefined) throw new Error("the fall has no payloads");
  return p;
};

/** The fight's floor: `ready` followers (joined before this turn), then `fresh` ones (joined this turn), ids from 1. */
function withFloor(g: Game, s: GameState, ready: readonly string[], fresh: readonly string[] = [], change: (f: FallState) => void = () => {}): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    for (const [kinds, isNew] of [[ready, false], [fresh, true]] as const) {
      for (const k of kinds) {
        const x = join(es, f, idOf(k), null, 0);
        if (x !== null) x.isNew = isNew;
      }
    }
    change(f);
  });
}
function hunterHp(g: Game, s: GameState): number {
  const es = read(g, s);
  const h = theHunter(es);
  return es.enc.enemies.find((e) => e.uid === h)?.hp ?? 0;
}

// ---- promise 5: one order each ---------------------------------------------------------------------------------------

/** Promise 5's example: three ready followers, one named. */
function oneOrderEach(g: Game): string[] {
  const faults: string[] = [];
  const s = withFloor(g, fightOf(g, HUNT.alone, DECK), ["rockfish", "grouper", "lanternfish"]);
  const named = endTurn(g, s, "1:s").state;
  if (hunterHp(g, s) - hunterHp(g, named) !== 2) faults.push("the Rockfish named to strike did not strike for 2");
  // A follower not named waits: naming the others to wait changes nothing.
  const waits = endTurn(g, s, "1:s,2:w,3:w").state;
  if (JSON.stringify(waits) !== JSON.stringify(named)) faults.push("naming the others to wait is not the same turn as leaving them unnamed");
  // One order a follower: a second order for one is refused, and so is an order for one not on the floor.
  for (const p of ["1:s,1:e", "1:s,1:g>h", "4:s"]) {
    if (legalAction(g, s, `endTurn:${p}`) !== null) faults.push(`"${p}" was taken`);
  }
  const why = payloadsOf(g).problem(read(g, s), "4:s");
  if (why === null || !why.includes("4")) faults.push(`an order for a follower not on the floor says ${JSON.stringify(why)}`);
  return faults;
}

describe("the orders", () => {
  it("promise 5: each ready follower takes one order a turn, and a follower not named waits", () => {
    expect(oneOrderEach(game)).toEqual([]);
  });

  it("every payload the menu lists, the search seeds and grows is one the turn takes", () => {
    // A floor of every kind of order: two ready strikers, a ready tender, a new follower, food for one eater, and a
    // hunter and two kin that strike.
    const s = withFloor(game, fightOf(game, HUNT.pack, DECK), ["rockfish", "lanternfish", "sea-lily"], ["grouper"], (f) => (f.fall = 2));
    const es = read(game, s);
    const p = payloadsOf(game);
    const seeds = p.search.seeds(es, true);
    const grown = seeds.flatMap((x) => p.search.grow?.(es, x) ?? []);
    const offered = [...new Set([...p.menu(es), ...seeds, ...grown])];
    expect(offered.length).toBeGreaterThan(20);
    expect(offered.filter((x) => p.problem(es, x) !== null)).toEqual([]);
    expect(p.menu(es)).toContain(p.none(es));
    // The turn takes the empty payload, and refuses the new follower (Bosun, 4) set to strike.
    expect(p.problem(es, p.none(es))).toBeNull();
    expect(p.problem(es, "4:s")).not.toBeNull();
  });

  // Regression (integrator, round 1): `read` took only the payload's own form, so a turn typed as `name` words it
  // ("End turn: follower 1 guards the hunter's strike; ink; bite") read as nothing, and mechanic.contract failed.
  it("every turn the search offers, typed in its name's words with or without the fight, reads back as the same turn", () => {
    const s = withFloor(game, fightOf(game, HUNT.pack, DECK), ["rockfish", "lanternfish", "sea-lily"], ["grouper"], (f) => (f.fall = 2));
    const es = read(game, s);
    const p = payloadsOf(game);
    const seeds = p.search.seeds(es, true);
    const offered = [...new Set([...seeds, ...seeds.flatMap((x) => p.search.grow?.(es, x) ?? []), "1:s,2:g>h;ink;bite;spend:7.9"])];
    const named = (uid: number): string => `Card #${uid}`;
    const card = (text: string) => {
      const m = /^Card #(\d+)$/.exec(text);
      return m === null ? null : (Number(m[1]) as never);
    };
    const back = (text: string): string | null => {
      const r = p.read?.(text, card) ?? null;
      return r === null || typeof r !== "string" ? null : r;
    };
    expect(offered.filter((x) => x.includes("ink")).length).toBeGreaterThan(0);
    for (const x of offered) {
      expect([x, back(p.name(x, named as never))]).toEqual([x, x]);
      expect([x, back(p.name(x, named as never, es))]).toEqual([x, x]);
    }
    expect(back("End turn: all wait")).toBe(p.none(es));
    expect(back("end turn")).toBe(p.none(es));
    expect(p.read?.("End turn: all wait; spend Nothing", card)).toEqual({ refused: '"Nothing" is not a card in your hand to spend.' });
  });
});

// ---- the search grows every order in every place ---------------------------------------------------------------------

type Grow = (es: EncSim, payload: string) => readonly string[];

/**
 * The growth's example: a beam from one seed that orders follower 2, under a leaf that pays 1 for each of the two
 * Rockfish striking. Growth that gives an order to any follower the payload leaves waiting reaches both; growth that
 * adds only after the payload's last-named follower never reaches follower 1.
 */
function growsIntoEveryPlace(g: Game, grow: Grow): boolean {
  const s = withFloor(g, fightOf(g, HUNT.alone, DECK), ["rockfish", "rockfish"]);
  const es = read(g, s);
  const score = (payload: string): number => {
    const p = parsePayload(payload);
    return "refused" in p ? -1 : p.orders.filter((o) => o.kind === "s").length;
  };
  const best = growUnderBeam(es, { seeds: () => ["2:s"], grow }, true, 10, score);
  return best !== null && best.value === 2;
}

const lastNamed = (payload: string): number => {
  const p = parsePayload(payload);
  return "refused" in p ? 0 : Math.max(0, ...p.orders.map((o) => o.follower));
};
/** Growth in one order only: an order added only to a follower after every one the payload names. */
const rightwardOnly = (grow: Grow): Grow => (es, payload) =>
  grow(es, payload).filter((q) => {
    const p = parsePayload(q);
    const before = parsePayload(payload);
    if ("refused" in p || "refused" in before) return false;
    const added = p.orders.filter((o) => !before.orders.some((b) => b.follower === o.follower));
    return added.every((o) => o.follower > lastNamed(payload));
  });

describe("the search's growth", () => {
  it("grows an order into any follower the payload leaves waiting, in every place", () => {
    const grow = payloadsOf(game).search.grow;
    expect(grow).toBeDefined();
    expect(growsIntoEveryPlace(game, grow!)).toBe(true);
  });

  it("break: a grow that adds in one order only, caught by the planted beam", () => {
    expect(growsIntoEveryPlace(game, rightwardOnly(payloadsOf(game).search.grow!))).toBe(false);
  });
});
