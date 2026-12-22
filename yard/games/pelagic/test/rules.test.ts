// Rules a deliberate break once left standing (the T4 verifier's table, round 1, 2026-12-19): the game played each
// right, and a change that broke it passed every test. Each test here plays the rule through the engine's own path, a
// card played or a turn ended, on the fixture's small game (or the pack's, for its own number), and states the rule's
// number as the plan says it. Each fails under the verifier's break of the same name (P3d to X23).

import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { drawCards, legalActions } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { BASIC, FIGHTS, STARTER } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join, powerOf, theHunter } from "../mechanics/fall/floor.ts";
import { fallTurnEnd } from "../mechanics/fall/round.ts";
import { inkTuning } from "../mechanics/ink/tuning.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState, PelagicTuning } from "../mechanics/types.ts";
import { FALL, FALL_EV, INK } from "../mechanics/types.ts";
import { act, edit, endTurn, fallIn, fightOf, flat, inHand, play, read } from "./helpers/fight.ts";
import { HUNT, KIN_POWER, deal, game as fixture } from "./helpers/fixture.ts";
import { testKey, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);

// ---- reading and planting a fight ------------------------------------------------------------------------------------

/** The fight's floor with these followers added, ids in this order: ready, or (`fresh`) joined this turn. */
function withFloor(g: Game, s: GameState, kinds: readonly string[], change: (f: FallState, es: EncSim) => void = () => {}, fresh = false): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    for (const k of kinds) {
      const x = join(es, f, idOf(k), null, 0);
      if (x === null) throw new Error(`${k} did not join`);
      x.isNew = fresh;
    }
    change(f, es);
  });
}

const hp = (g: Game, s: GameState): number => read(g, s).run.hp;
function hunterHp(g: Game, s: GameState): number {
  const es = read(g, s);
  return es.enc.enemies.find((e) => e.uid === theHunter(es))?.hp ?? 0;
}
const kinOf = (g: Game, s: GameState): number[] => {
  const es = read(g, s);
  const h = theHunter(es);
  return es.enc.enemies.filter((e) => e.uid !== h).map((e) => e.uid as number);
};
const handSize = (g: Game, s: GameState): number => read(g, s).enc.piles.hand.length;

type FallEvent = { readonly ev: string; readonly n: number; readonly block: number | undefined; readonly foe: number | undefined };
const fallEvents = (events: readonly EventBlock[]): FallEvent[] =>
  flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ev: e.ev, n: e.n, block: e.about?.block, foe: e.about?.foe as number | undefined }] : []));
const blocks = (events: readonly EventBlock[]): { kin: number | undefined; striker: number }[] => fallEvents(events).filter((e) => e.ev === FALL_EV.block).map((e) => ({ kin: e.foe, striker: e.n }));

/** Plays the card of this key from the hand (at a foe when given), then answers any choice it left open with its first answer. */
function playKey(g: Game, s: GameState, key: string, at: number | null = null): GameState {
  const uid = inHand(g, s, idOf(key))[0];
  if (uid === undefined) throw new Error(`no ${key} in the hand`);
  let next = play(g, s, uid, at).state;
  for (let i = 0; i < 10 && !legalActions(g, next).some((l) => l.key.startsWith("endTurn:")); i++) next = act(g, next, legalActions(g, next)[0]!.key).state;
  return next;
}

/** `g` under F2's `first: "chosen"` arm: turn 1 is not inked, so every strike lands whole (block.test.ts's `uninked`). */
const uninked = (g: Game): Game => {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [INK]: { ...inkTuning(g), first: "chosen" } } } as PelagicTuning } };
};

// ---- the hand (promise 3) ----------------------------------------------------------------------------------------------

describe("the hand's cap", () => {
  // P3d: the pack's `handCap` at 12 passed, since the hand's tests read the cap from the game they play.
  it("promise 3: in the pack, a draw draws nothing while ten cards are in the hand", () => {
    const s = fightOf(pack, fightId(FIGHTS[0]!.key), STARTER.map(idOf));
    const full = edit(pack, s, (es) => {
      for (let i = 0; i < 12; i++) drawCards(es, 1);
    });
    expect(handSize(pack, full)).toBe(10);
  });
});

// ---- Gape (promise 6) --------------------------------------------------------------------------------------------------

describe("Gape", () => {
  // P6c: a guard Gape swallowed still sank, since the test called `followerDies("swallowed")` and never played Gape.
  it("promise 6: a guard a Gape strike kills is swallowed and leaves nothing in the fall; a plain strike's sinks", () => {
    const gaped = endTurn(game, withFloor(game, fightOf(game, testKey("gape"), []), ["rockfish"], undefined, true), "1:g>h").state;
    expect(fallIn(game, gaped).followers).toEqual([]);
    expect(fallIn(game, gaped).fall).toBe(0);
    const struck = endTurn(game, withFloor(game, fightOf(game, testKey("through"), []), ["rockfish"], undefined, true), "1:g>h").state;
    expect(fallIn(game, struck).followers).toEqual([]);
    expect(fallIn(game, struck).fall).toBeGreaterThan(0);
  });
});

// ---- the kin's blocks (promise 9) ------------------------------------------------------------------------------------

describe("the kin's blocks, step by step", () => {
  // P9b: the first step (a kin blocks what it kills and lives through) could be removed. The kin (1/2) kills both the
  // Lanternfish (1/1) and the Grenadier (2/1), and lives only through the Lanternfish, the smaller.
  it("promise 9: a kin blocks a striker it kills and lives through before a bigger one that would kill it", () => {
    const s = withFloor(game, fightOf(game, HUNT.fed, []), ["lanternfish", "grenadier"]);
    const [kin] = kinOf(game, s);
    expect(blocks(endTurn(game, s, "1:s,2:s").events)).toEqual([{ kin, striker: 1 }]);
  });

  // P9d: a kin that took the last striker it can kill, not the biggest, passed. With +1/+0 to all, the Grenadier (3/1,
  // joined first) and the Lanternfish (2/1) both kill the kin; it blocks the bigger.
  it("promise 9: when every striker it kills would kill it, a kin blocks the biggest", () => {
    const s = withFloor(game, fightOf(game, HUNT.fed, []), ["grenadier", "lanternfish"], (f) => (f.floorPump = { power: 1, toughness: 0 }));
    const [kin] = kinOf(game, s);
    expect(blocks(endTurn(game, s, "1:s,2:s").events)).toEqual([{ kin, striker: 1 }]);
  });

  // P9c: a Dazzled kin still blocked, so Dazzle went untested at the block (and Firefly Squid and every card that dazzles).
  it("a kin Dazzle dazzled blocks nothing this round, and the striker it would have blocked reaches the hunter", () => {
    const s = withFloor(game, deal(game, HUNT.fed, [BASIC.glow, "dazzle", "rockfish"]), ["lanternfish"]);
    const [kin] = kinOf(game, s);
    expect(blocks(endTurn(game, s, "1:s").events)).toEqual([{ kin, striker: 1 }]);
    const dazzled = playKey(game, playKey(game, s, BASIC.glow), "dazzle");
    const after = endTurn(game, dazzled, "1:s");
    expect(blocks(after.events)).toEqual([]);
    expect(hunterHp(game, dazzled) - hunterHp(game, after.state)).toBe(1);
  });
});

// ---- the glow -----------------------------------------------------------------------------------------------------------

describe("the glow", () => {
  // X1: a Glow card played did not glow the floor. Change Colour pays the Lanternfish's Glow, so no Glow source is laid.
  it("a Glow card played makes the floor glow this round", () => {
    const s = deal(game, HUNT.alone, ["change-colour", "lanternfish", BASIC.drift, "rockfish"]);
    expect(fallIn(game, s).glowing).toBe(false);
    const paid = playKey(game, s, "change-colour");
    expect(fallIn(game, paid).glowing).toBe(false);
    expect(fallIn(game, playKey(game, paid, "lanternfish")).glowing).toBe(true);
  });

  // X5: At glow strikes landed on an unlit floor (The Long Arms, an Act 2 elite).
  it("an At glow strike lands only while the floor glows", () => {
    const s = deal(game, testKey("at-glow"), [BASIC.glow, "rockfish"]);
    expect(hp(game, s) - hp(game, endTurn(game, s).state)).toBe(0);
    const lit = playKey(game, s, BASIC.glow);
    expect(fallIn(game, lit).glowing).toBe(true);
    expect(hp(game, lit) - hp(game, endTurn(game, lit).state)).toBeGreaterThan(0);
  });
});

// ---- the hunt's flags --------------------------------------------------------------------------------------------------

describe("Beckon", () => {
  // X7: Beckon pulled nobody (Dragonfish, Stoplight Loosejaw, Auntie Glim).
  it("a Beckon strike with no guard set pulls her smallest free follower in front of it", () => {
    const s = withFloor(game, fightOf(game, testKey("beckon"), []), ["grouper", "lanternfish"], undefined, true);
    const after = endTurn(game, s, "");
    expect(fallEvents(after.events).filter((e) => e.ev === FALL_EV.guard).map((e) => e.block)).toEqual([2]);
    expect(hp(game, s) - hp(game, after.state)).toBe(0);
  });
});

describe("Grab", () => {
  // X20: a Grabbed kin still acted (no `hesitate`).
  it("a kin Grab grabbed does not act this round", () => {
    const g = uninked(game);
    const s = deal(g, HUNT.pack, [BASIC.drift, "grab", "rockfish"]);
    const laid = playKey(g, s, BASIC.drift);
    const [kin] = kinOf(g, laid);
    const plain = hp(g, laid) - hp(g, endTurn(g, laid).state);
    const grabbed = playKey(g, laid, "grab", kin!);
    expect(hp(g, grabbed) - hp(g, endTurn(g, grabbed).state)).toBe(plain - KIN_POWER);
  });
});

// ---- the cards' own rules ----------------------------------------------------------------------------------------------

describe("the cards' rules a break left standing", () => {
  // X4: looks were not reset as a turn starts, so Pick Through's "this turn" read an earlier turn.
  it("Pick Through draws only after a look this turn, not one the turn before", () => {
    const s = deal(game, HUNT.alone, [BASIC.drift, "pick-through", "pick-through", "rockfish", "rockfish", "nip", "nip", "spout", "jet", "settle", "moray", "krill"]);
    const looked = playKey(game, playKey(game, s, BASIC.drift), "pick-through");
    expect(fallIn(game, looked).looks).toBe(1);
    const next = endTurn(game, looked).state;
    expect(fallIn(game, next).looks).toBe(0);
    // The second turn's look is its first: the card she takes and no draw, so the hand is as many as before.
    expect(handSize(game, playKey(game, next, "pick-through"))).toBe(handSize(game, next));
  });

  // X13: Glass Bottle fed on every death, not only the first.
  it("Glass Bottle feeds the fall on the fight's first death alone", () => {
    const fallAfter = (keepsakes: readonly string[]): number => {
      const s = withFloor(game, deal(game, testKey("alone"), ["rockfish"], { keepsakes }), ["grouper", "lanternfish"], undefined, true);
      const after = endTurn(game, s, "1:g>h,2:g>h").state;
      expect(fallIn(game, after).followers).toEqual([]);
      return fallIn(game, after).fall;
    };
    expect(fallAfter([idOf("glass-bottle")]) - fallAfter([])).toBe(3);
  });

  // X17: Hot Light vented for each follower, not each Shoal follower. Two of the three are Shoal.
  it("Hot Light vents one for each Shoal follower she has", () => {
    const s = withFloor(game, deal(game, HUNT.alone, [BASIC.glow, "change-colour", "hot-light"]), ["lanternfish", "krill", "rockfish"], (f) => (f.fall = 5));
    const lit = playKey(game, playKey(game, playKey(game, s, BASIC.glow), "change-colour"), "hot-light");
    expect(fallIn(game, lit).fall).toBe(3);
  });

  // X18: Curl Up practised: the follower did not eat when it lived. Promise 27's example names this row of 11.6.
  it("Curl Up practised: the follower it covers eats one as the next turn starts, once it lived", () => {
    const s = withFloor(game, deal(game, HUNT.alone, [BASIC.drift, "curl-up", "rockfish"], { practised: [1] }), ["rockfish"], (f) => (f.fall = 2));
    const curled = playKey(game, playKey(game, s, BASIC.drift), "curl-up");
    const next = endTurn(game, curled).state;
    expect(fallIn(game, next).followers.map((f) => f.bites)).toEqual([1]);
    expect(fallIn(game, next).fall).toBe(1);
  });

  // X22: no `shoalStrike` trigger fired: Lantern Shark's fry never joined, and Barreleye never drew.
  it("Lantern Shark: three Shoal strikers bring a fry, the Shark one of them (it has Shoal)", () => {
    const s = withFloor(game, fightOf(game, HUNT.alone, []), ["lantern-shark", "lanternfish", "lanternfish", "lanternfish"]);
    expect(fallIn(game, endTurn(game, s, "2:s,3:s,4:s").state).followers).toHaveLength(5);
    expect(fallIn(game, endTurn(game, s, "1:s,2:s,3:s").state).followers).toHaveLength(5);
    expect(fallIn(game, endTurn(game, s, "2:s,3:s").state).followers).toHaveLength(4);
  });

  // X23: Pyrosome vented with any one Shoal striker beside it, not two.
  it("Pyrosome vents one only when it strikes with two other Shoal strikers", () => {
    const after = (kinds: readonly string[], payload: string): number => fallIn(game, endTurn(game, withFloor(game, fightOf(game, HUNT.alone, []), kinds, (f) => (f.fall = 3)), payload).state).fall;
    expect(after(["pyrosome", "lanternfish"], "1:s,2:s")).toBe(3);
    expect(after(["pyrosome", "lanternfish", "krill"], "1:s,2:s,3:s")).toBe(2);
  });
});


// ---- keywords a keepsake gives (the owner, 2026-12-21: "All followers gain Gulp 2.") -----------------------------------

describe("a keyword a keepsake gives is the keyword", () => {
  const STONE = { keepsakes: [idOf("hollow-stone")] };
  /** Her round with these followers ready over a fall of `fall`, under the Stone. */
  const round = (kinds: readonly string[], payload: string, fall = 5) => {
    const s = withFloor(game, fightOf(game, HUNT.alone, [], STONE), kinds, (f) => (f.fall = fall));
    return { s, after: endTurn(game, s, payload) };
  };

  it("promise 14: Hollow Stone: a striker with no Gulp of its own gulps 2 as it strikes", () => {
    const { s, after } = round(["rockfish"], "1:s");
    const f = fallIn(game, after.state);
    expect([f.followers[0]?.bites, f.fall]).toEqual([2, 3]);
    expect(fallEvents(after.events).filter((e) => e.ev === FALL_EV.gulp).map((e) => e.n)).toEqual([2]);
    // It strikes with the bites it gulped: 2 and 2.
    expect(hunterHp(game, s) - hunterHp(game, after.state)).toBe(4);
  });

  it("promise 14: Hollow Stone: a follower with a larger Gulp of its own keeps the larger", () => {
    const { after } = round(["brittle-star"], "1:s");
    expect(fallIn(game, after.state).followers[0]?.bites).toBe(3);
  });

  it("promise 14: what reads Gulp reads the Stone's: the Pelican Eel grows a Rockfish's gulped bites +2/+2", () => {
    const s = withFloor(game, fightOf(game, HUNT.alone, [], STONE), ["rockfish", "pelican-eel"], (f) => (f.fall = 5));
    // The Rockfish (2/2) gulps 2 under the Stone; beside the Eel its 2 bites are +4/+4.
    const eel = endTurn(game, s, "1:s").state;
    const es = read(game, eel);
    const f = fallOf(es)!.followers[0]!;
    expect([f.bites, powerOf(es, fallOf(es)!, f)]).toEqual([2, 6]);
  });

  it("Hollow Stone: the eat order still taps, and a guard eats nothing", () => {
    // Her round alone (no hunt's turn and no next turn's start, which readies her followers).
    const s = withFloor(game, fightOf(game, HUNT.alone, [], STONE), ["rockfish"], (f) => (f.fall = 5));
    const ate = fallIn(game, edit(game, s, (es) => fallTurnEnd(es, fallOf(es)!, { payload: "1:e", heard: [] })));
    expect([ate.followers[0]?.bites, ate.followers[0]?.tapped]).toEqual([2, true]);
    const guard = round(["rockfish"], "1:g>h").after;
    expect(fallEvents(guard.events).filter((e) => e.ev === FALL_EV.eat || e.ev === FALL_EV.gulp)).toEqual([]);
  });
});
