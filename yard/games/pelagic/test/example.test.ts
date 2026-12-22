// The example fight (T4 unit pack, round 1, 2026-12-19): docs/yard/pelagic/mechanic/synthesis.md section 9, the Blue
// Shark of the Blue played turn by turn in the pack as the page traces it. The example is a function of the game it
// plays, so the break runs the same eight turns on a planted copy of the pack and sees them fail.
//
// The page's fight is the joined simulation's seed 282, whose shuffle is the simulation's own: the test plants the hand
// and the draws the page names (the hand after "draws six and one", then Bosun, a Rockfish, Nip, Brittle Star, a
// Rockfish), and leaves every other card where the fight's own shuffle put it.
//
// What the shark shows is read as its move. The fight screen's number for a strike also counts what changes by the
// hunt's turn under the orders the game proposes (core's `byThen`), so on a turn her followers could strike it reads
// one more than the page's table until her orders are given.

import { describe, expect, it } from "vitest";
import type { ActionDef, EventBlock, Game, GameState, Json, LogEntry } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { BASIC, hunterOf } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { powerOf, theHunter, toughnessOf } from "../mechanics/fall/floor.ts";
import type { InkTuning, PelagicTuning } from "../mechanics/types.ts";
import { INK_AS_BUILT } from "../mechanics/ink/tuning.ts";
import { FALL, INK } from "../mechanics/types.ts";
import { edit, endTurn, fallIn, fightOf, flat, inHand, play, read } from "./helpers/fight.ts";

const SHARK = idOf("a1-shark");
const GLOW = BASIC.glow;
const DRIFT = BASIC.drift;

/** The starter's spells with Lanternfish, Brittle Star and Settle (eleven), and eight sources, 4 Glow and 4 Drift: 19 cards. */
const DECK: readonly string[] = [
  ...["grouper", "goatfish", "rockfish", "rockfish", "rockfish", "curl-up", "nip", "nip", "lanternfish", "brittle-star", "settle"],
  ...[GLOW, GLOW, GLOW, GLOW, DRIFT, DRIFT, DRIFT, DRIFT],
];
/** Her first hand, after six and one: a Glow source, three Drift sources, Lanternfish, Curl Up, Settle. */
const HAND: readonly string[] = [GLOW, DRIFT, DRIFT, DRIFT, "lanternfish", "curl-up", "settle"];
/** Her draws on turns 4 to 8 (turns 2 and 3 draw nothing: the ink's bills take them). */
const DRAWS: readonly string[] = ["grouper", "rockfish", "nip", "brittle-star", "rockfish"];

/** The fight as she comes to it, 60 of her 80 health, the hand and the draws planted. */
function opening(g: Game): GameState {
  const s = fightOf(g, SHARK, DECK.map(idOf), { seed: 282, hp: 60 });
  return edit(g, s, (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen];
    const shape = p.hand[0]!;
    const take = (key: string): (typeof all)[number] => {
      const at = all.findIndex((u) => es.run.deck[u]!.card === idOf(key));
      if (at < 0) throw new Error(`no ${key} left in the deck`);
      return all.splice(at, 1)[0]!;
    };
    const hand = HAND.map(take);
    const draws = DRAWS.map(take);
    p.hand = hand.map((uid) => ({ ...shape, uid }));
    p.window = [];
    p.unseen = [...draws, ...all];
  });
}

const handKeys = (g: Game, s: GameState): string[] => {
  const es = read(g, s);
  return es.enc.piles.hand.map((h) => es.run.deck[h.uid]!.card as string);
};
const uid = (g: Game, s: GameState, key: string): number => {
  const [u] = inHand(g, s, idOf(key));
  if (u === undefined) throw new Error(`no ${key} in the hand`);
  return u;
};
/** Plays cards from the hand by key, in order; a source is laid by its play. */
const plays = (g: Game, s: GameState, keys: readonly string[]): GameState => keys.reduce((x, k) => play(g, x, uid(g, x, k)).state, s);
/** The payload's number for the follower of this card that joined last. */
const follower = (g: Game, s: GameState, kind: string): number => {
  const f = fallIn(g, s).followers.filter((x) => x.kind === idOf(kind)).at(-1);
  if (f === undefined) throw new Error(`no ${kind} on the floor`);
  return f.id;
};
/** A follower's body as it stands now: power/toughness, its grown and this round's part counted. */
const bodyOf = (g: Game, s: GameState, kind: string): string => {
  const es = read(g, s);
  const f = fallIn(g, s);
  const x = f.followers.find((y) => y.id === follower(g, s, kind))!;
  return `${powerOf(es, f, x)}/${toughnessOf(es, f, x)}`;
};
const hunterHp = (g: Game, s: GameState): number => {
  const es = read(g, s);
  return es.enc.enemies.find((e) => e.uid === theHunter(es))?.hp ?? 0;
};

type Ev = { readonly e: string; readonly by?: string | { readonly id?: string }; readonly ev?: string; readonly n?: number; readonly delta?: number; readonly cause?: string; readonly unit?: { readonly unit: string } };
const eventsOf = (events: readonly EventBlock[]): Ev[] => flat(events as unknown as LogEntry[]) as unknown as Ev[];
/** Her health lost in a turn's end by a cause: to strikes, or bled to a module (the ink's bill). */
const lost = (evs: readonly Ev[], cause: string, module?: string): number =>
  -evs
    .filter((e) => e.e === "hp" && e.unit?.unit === "player" && e.cause === cause && (module === undefined || (typeof e.by === "object" && e.by.id === module)))
    .reduce((a, e) => a + (e.delta ?? 0), 0);
const fallSum = (evs: readonly Ev[], ev: string): number => evs.filter((e) => e.e === "mech" && e.by === FALL && e.ev === ev).reduce((a, e) => a + (e.n ?? 0), 0);

/** One turn as the page's table reads it. */
type Row = {
  readonly shows: string;
  readonly drew: readonly string[];
  readonly struck: number;
  readonly bill: number;
  readonly health: number;
  readonly shark: number;
  readonly fall: number | null;
};

const faultsOf = () => {
  const faults: string[] = [];
  const check = (what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  };
  return { faults, check };
};

/**
 * Section 9's eight turns played in `g`, and what the page says of each: the shark's move, her draw, what reached her,
 * the bill, her health and the shark's, the fall; the bodies the page names; the fight's tally.
 * Returns the faults, none when the pack plays the page's fight.
 */
export function sharkFight(g: Game): string[] {
  const { faults, check } = faultsOf();
  const rows: Row[] = [];
  const bodies: Record<string, string> = {};
  let ate = { hers: 0, shark: 0 };
  let s = opening(g);
  /** Her hand as her last turn ended: what the next turn's start adds to it is that turn's draw. */
  let before = handKeys(g, s);
  const turn = (main: readonly string[], orders: (x: GameState) => string, more?: (x: GameState) => GameState): void => {
    const es = read(g, s);
    const shows = es.enc.enemies.find((e) => e.uid === theHunter(es))?.intent?.action ?? "";
    const drew = handKeys(g, s).slice(before.length);
    s = plays(g, s, main);
    if (more !== undefined) s = more(s);
    before = handKeys(g, s);
    const r = endTurn(g, s, orders(s));
    const evs = eventsOf(r.events);
    ate = { hers: ate.hers + fallSum(evs, "eat") + fallSum(evs, "gulp"), shark: ate.shark + fallSum(evs, "hunt-eats") };
    const over = r.state.screen.screen !== "encounter";
    rows.push({
      shows,
      drew,
      struck: lost(evs, "damage"),
      bill: lost(evs, "bleeding", INK),
      health: r.state.run.hp,
      shark: over ? 0 : hunterHp(g, r.state),
      fall: over ? null : fallIn(g, r.state).fall,
    });
    s = r.state;
  };
  const L = (x: GameState): number => follower(g, x, "lanternfish");

  // 1: lays Glow, plays Lanternfish (new); it waits, and the first ink is given: the strike is halved to 2.
  turn([GLOW, "lanternfish"], (x) => `${L(x)}:w`);
  // 2: no draw (the bill); lays Drift, plays Settle (the fall 3); Lanternfish eats 2, and she inks again.
  turn([DRIFT, "settle"], (x) => {
    check("turn 2: Settle's fall", fallIn(g, x).fall, 3);
    return `${L(x)}:e;ink`;
  });
  bodies["Lanternfish after turn 2"] = bodyOf(g, s, "lanternfish");
  // 3: the bill (no draw, 2 health); lays Drift, plays Curl Up; Lanternfish guards the strike.
  turn([DRIFT, "curl-up"], (x) => {
    bodies["Lanternfish under Curl Up"] = bodyOf(g, x, "lanternfish");
    return `${L(x)}:g>h`;
  });
  // 4: draws Bosun; lays Drift, plays Bosun (new); Lanternfish eats the last 1, and the shark's Eat finds nothing.
  turn([DRIFT, "grouper"], (x) => `${L(x)}:e`);
  bodies["Lanternfish after turn 4"] = bodyOf(g, s, "lanternfish");
  // 5: draws a Rockfish, plays it (new); Lanternfish and Bosun strike, the Rockfish guards and sinks.
  turn(["rockfish"], (x) => `${L(x)}:s,${follower(g, x, "grouper")}:s,${follower(g, x, "rockfish")}:g>h`);
  // 6: draws Nip and holds it; Lanternfish strikes, Bosun guards and sinks.
  turn([], (x) => `${L(x)}:s,${follower(g, x, "grouper")}:g>h`);
  // 7: draws Brittle Star, plays it (new); Lanternfish strikes; the shark eats 3.
  turn(["brittle-star"], (x) => `${L(x)}:s`);
  // 8: draws a Rockfish, plays it (new), and Nip on the shark (10 to 8); Lanternfish and Brittle Star strike, and the
  // new Rockfish guards the shark's Strike 10 Through.
  turn(
    ["rockfish"],
    (x) => {
      bodies["Brittle Star as it strikes"] = bodyOf(g, x, "brittle-star");
      return `${L(x)}:s,${follower(g, x, "brittle-star")}:s,${follower(g, x, "rockfish")}:g>h`;
    },
    (x) => {
      const y = play(g, x, uid(g, x, "nip"), theHunter(read(g, x)) as number).state;
      check("turn 8: Nip on the shark", hunterHp(g, y), 8);
      return y;
    },
  );
  // 9: Lanternfish and Brittle Star strike, and the shark falls.
  turn([], (x) => `${L(x)}:s,${follower(g, x, "brittle-star")}:s`);

  const page: readonly Row[] = [
    { shows: "strike_5_through", drew: [], struck: 2, bill: 0, health: 58, shark: 24, fall: 0 },
    // Its Eat found an empty fall and was skipped. 55 after the strike; the second ink's bill (2) as turn 3 starts.
    { shows: "strike_7_through", drew: [], struck: 3, bill: 2, health: 53, shark: 24, fall: 1 },
    // The strike meets toughness 6 and stops.
    { shows: "strike_5_through", drew: [], struck: 0, bill: 0, health: 53, shark: 24, fall: 1 },
    { shows: "eat_3", drew: [idOf("grouper")], struck: 0, bill: 0, health: 53, shark: 24, fall: 0 },
    { shows: "strike_7_through", drew: [idOf("rockfish")], struck: 5, bill: 0, health: 48, shark: 18, fall: 2 },
    { shows: "strike_5_through", drew: [idOf("nip")], struck: 2, bill: 0, health: 46, shark: 14, fall: 5 },
    { shows: "eat_3", drew: [idOf("brittle-star")], struck: 0, bill: 0, health: 46, shark: 10, fall: 2 },
    // Strike 10 Through (7 and the 3 it ate): the new Rockfish takes 2 of it and sinks, and 8 reach her.
    { shows: "strike_7_through", drew: [idOf("rockfish")], struck: 8, bill: 0, health: 38, shark: 1, fall: 2 },
    // Strike 5 Through never comes: the hunt breaks.
    { shows: "strike_5_through", drew: [idOf("nip")], struck: 0, bill: 0, health: 38, shark: 0, fall: null },
  ];
  page.forEach((want, i) => check(`turn ${i + 1}`, rows[i], want));
  // Brittle Star stands 1/3 as it strikes; its Gulp takes the fall's 2 in the strike, and it is 3/5.
  check("the bodies the page names", bodies, { "Lanternfish after turn 2": "3/3", "Lanternfish under Curl Up": "3/6", "Lanternfish after turn 4": "4/4", "Brittle Star as it strikes": "1/3" });
  check("bites eaten: hers, the shark's", ate, { hers: 7, shark: 3 });
  check("the fight's end", { screen: s.screen.screen, health: s.run.hp }, { screen: "reward", health: 38 });
  return faults;
}

/** The pack with the ink's tuning changed: a planted copy. */
function withInk(g: Game, change: Partial<InkTuning>): Game {
  const t = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...t, mech: { ...t.mech, [INK]: { ...t.mech[INK], ...change } as unknown as Json } } as PelagicTuning } };
}

// Section 9's page traces the ink T4 built (its first ink given, its bills taking turns 2's and 3's draws), its draw
// (six to open and one a turn, F15's first-built form) and the shark's first strikes, so the example plays on those; the
// standing ink is test/ink-form.test.ts's, the standing draw test/draw.test.ts's and the hunts test/hunts.test.ts's
// (2026-12-21).
function pageShark(g: Game): Game {
  const id = enemyId(idOf(hunterOf("a1-shark")));
  const def = g.content.enemies[id]!;
  const at = (n: number): ActionDef => ({ id: actionId(`strike_${n}_through`), name: "Strike", effect: [{ op: "attack", amount: n, times: 1, flags: ["through"] }], how: "bite" });
  const eat = def.pattern.actions.find((a) => (a.id as string) === "eat_3")!;
  const pattern = { ...def.pattern, actions: [at(5), eat, at(7)] as const, opener: [], then: { kind: "cycle", order: [at(5).id, eat.id, at(7).id] } } as const;
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [id]: { ...def, pattern } } } };
}
function asPage(g: Game): Game {
  const t = g.content.tuning as PelagicTuning;
  const fall = { ...t.mech[FALL], hand: { ...t.mech[FALL].hand, opening: 6 }, draw: { ...t.mech[FALL].draw, form: "redeal", perTurn: 1 } } as const;
  return { ...g, content: { ...g.content, tuning: { ...t, mech: { ...t.mech, [FALL]: fall } } as PelagicTuning } };
}
const asBuilt = pageShark(asPage(withInk(game, INK_AS_BUILT)));

describe("section 9's example fight: the Blue Shark", () => {
  it("plays turn by turn as the page traces it, and is won on turn 9 at 38 health", () => {
    expect(sharkFight(asBuilt)).toEqual([]);
  });

  it("break: a first ink that is not given caught by the example's first turn", () => {
    // The planted pack makes her choose the first ink: turn 1's strike lands whole, 5 and not 2.
    const faults = sharkFight(withInk(asBuilt, { first: "chosen" }));
    expect(faults.find((f) => f.startsWith("turn 1:"))).toContain('"struck":5');
  });
});
