// The start of her turn (T4 unit fall-round, 2026-12-19): promises 11 and 30 of bible/plan.ts, each example a function
// of the game it plays.

import { describe, expect, it } from "vitest";
import type { CaseDef, EventBlock, Game, GameState, Json, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { BASIC, KIT } from "../content/keys.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { cardDefOf, foeOf, idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallCase, FallRun, FallState } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, read } from "./helpers/fight.ts";
import { game as fixture } from "./helpers/fixture.ts";
import { FOES, hunt, testKey, withTestFoes } from "./helpers/foes.ts";

/** A hunter that strikes 2 and a kin that shows Guard, then strikes 1. */
const MEND: CaseDef = hunt("mend", FOES.plain, [FOES.guarder]);
/** A hunter that strikes 6, in a fight the kit joins. */
const KIT_FIGHT: CaseDef = { ...hunt("kit", FOES.heavy), mech: { [FALL]: { kit: true } satisfies FallCase as unknown as Json } };
/** The kit's pieces as content cards (the pack's are its own): each a 1/1, so a strike of 6 kills one it meets. */
const KIT_CARDS = KIT.map((k) => cardDefOf(k, { ...NAMED_CARDS["lanternfish"]!, name: `Kit ${k}` }));

const base = withTestFoes(fixture);
const game: Game = {
  ...base,
  content: {
    ...base.content,
    cards: { ...base.content.cards, ...Object.fromEntries(KIT_CARDS.map((c) => [c.id, c])) },
    cases: { ...base.content.cases, [MEND.id]: MEND, [KIT_FIGHT.id]: KIT_FIGHT },
  },
};
const DECK = [...Array.from({ length: 4 }, () => idOf(BASIC.drift)), ...Array.from({ length: 6 }, () => "rockfish")];

// ---- reading and planting a fight ------------------------------------------------------------------------------------

function withFloor(g: Game, s: GameState, kinds: readonly string[], fresh = false): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    for (const k of kinds) {
      const x = join(es, f, idOf(k), null, 0);
      if (x !== null) x.isNew = fresh;
    }
  });
}
const fallIn = (g: Game, s: GameState): FallState => {
  const f = fallOf(read(g, s));
  if (f === null) throw new Error("no fall in this fight");
  return f;
};
const foesIn = (g: Game, s: GameState) => {
  const es = read(g, s);
  const h = theHunter(es);
  return { hunter: es.enc.enemies.find((e) => e.uid === h), kin: es.enc.enemies.filter((e) => foeOf(g, e.enemy)?.role === "kin") };
};
/** The round alone on a copy, by the game's own module (no hunt's turn, no turn start after it). */
function roundOn(g: Game, s: GameState, payload: string): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    (g.rules.mechanics.defining as unknown as Mechanic<FallState, FallRun>).hooks.turnEnd?.(es, f, { payload, heard: [] });
  });
}
const guardsMet = (events: readonly EventBlock[]): number[] => flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === FALL && e.ev === "guard" ? [e.n] : []));

const faultsOf = () => {
  const faults: string[] = [];
  const check = (what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  };
  return { faults, check };
};

// ---- promise 11: damage wears off ------------------------------------------------------------------------------------

/**
 * Promise 11's example: Bosun strikes into a kin that shows Guard (3 health) and the Rockfish strikes the hunter; a
 * new Bosun guards the hunter's strike of 2. What each holds after the round, and as her next turn starts.
 */
function damageWearsOff(g: Game): string[] {
  const { faults, check } = faultsOf();
  const struck = withFloor(g, fightOf(g, MEND.id, DECK), ["grouper", "rockfish"]);
  const before = foesIn(g, struck);
  const round = roundOn(g, struck, "1:s,2:s");
  check("after the round: Bosun's damage", fallIn(g, round).followers[0]?.damage, 1);
  check("after the round: the kin's health", foesIn(g, round).kin[0]?.hp, (before.kin[0]?.hp ?? 0) - 2);
  check("after the round: the hunter's health", foesIn(g, round).hunter?.hp, (before.hunter?.hp ?? 0) - 2);
  const next = endTurn(g, struck, "1:s,2:s").state;
  check("her next turn: Bosun's damage", fallIn(g, next).followers[0]?.damage, 0);
  check("her next turn: the kin's health", foesIn(g, next).kin[0]?.hp, before.kin[0]?.maxHp);
  check("her next turn: the hunter's wound stays", foesIn(g, next).hunter?.hp, (before.hunter?.hp ?? 0) - 2);

  const guard = withFloor(g, fightOf(g, testKey("plain"), DECK), ["grouper"], true);
  const guarded = endTurn(g, guard, "1:g>h");
  check("a guard: what it took in the hunt's turn", guardsMet(guarded.events), [2]);
  check("a guard: its damage as her turn starts", fallIn(g, guarded.state).followers.map((f) => f.damage), [0]);
  return faults;
}

describe("the turn's start", () => {
  it("promise 11: damage on followers and kin wears off before her next turn, and the hunter's wounds stay", () => {
    expect(damageWearsOff(game)).toEqual([]);
  });
});

// ---- promise 30: the kit fills the floor ----------------------------------------------------------------------------

/**
 * Promise 30's example: a kit of nine; six join, three wait; a body dies and the next waiting body joins, new. The full
 * kit is six pieces, the first ones there three bodies and the sea pigs two (content/kit.ts `KIT_BODIES`; the join).
 */
function kitFills(g: Game): string[] {
  const { faults, check } = faultsOf();
  const kit = ["kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-unfed", "kit-pigs"];
  const bodies = ["kit-first", "kit-first", "kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-unfed", "kit-pigs", "kit-pigs"];
  const s = fightOf(g, KIT_FIGHT.id, DECK, { kit });
  const f = fallIn(g, s);
  check("the floor at the fight's start", f.followers.map((x) => x.kind), bodies.slice(0, 6));
  check("waiting", f.kitWaiting, bodies.slice(6));
  // The first body guards the strike of 6 and dies; as her next turn starts the seventh joins, new, and two wait.
  const next = fallIn(g, endTurn(g, s, "1:g>h").state);
  check("the floor after a death", next.followers.map((x) => x.kind), [...bodies.slice(1, 6), bodies[6]]);
  check("the body that joined is new", next.followers.map((x) => x.isNew), [false, false, false, false, false, true]);
  check("still waiting", next.kitWaiting, bodies.slice(7));
  return faults;
}

describe("the kit", () => {
  it("promise 30: the floor holds six followers a side, the kit fills it to six and the rest join as places open", () => {
    expect(kitFills(game)).toEqual([]);
  });
});
