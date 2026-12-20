// The floor (T4 unit fall-play): a follower joins new (promise 4); the dead of either side sink their printed toughness,
// at most `deathMost`, and Rich more, and Gape's swallowed leave nothing (promise 6); the hunter's fall wins and its kin
// flee, and an empty deck never deals a standing card again (promise 12); a laid source's and a follower's card stand in
// the exhausted pile, named by `standing` (promise 29); a lasting rule marks a body that joins after it (promise 31).

import { describe, expect, it } from "vitest";
import type { CardDef, CardUid, EncSim, EventBlock, Game, GameState } from "../../../packages/core/src/index.ts";
import { cannotPlay, cardId, mechStanding } from "../../../packages/core/src/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { game as pack } from "../content/index.ts";
import { BASIC } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { followerDies, join, kinSizeOf, powerOf, theHunter } from "../mechanics/fall/floor.ts";
import { strikePower } from "../mechanics/fall/round.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallOf, inkOf } from "../mechanics/state.ts";
import type { FallState, Follower } from "../mechanics/types.ts";
import { FALL_EV } from "../mechanics/types.ts";
import { endTurn, fallIn, fightOf, inHand, mechEvents, play, read } from "./helpers/fight.ts";
import { HUNT, KIN_POWER, deal, failsItsCheck, game, withFall } from "./helpers/fixture.ts";

const first = (g: Game, s: GameState, key: string): number => {
  const [uid] = inHand(g, s, idOf(key));
  if (uid === undefined) throw new Error(`no ${key} in the hand`);
  return uid;
};
const mana = (g: Game, s: GameState, n: number, colour: "glow" | "drift" | "heat" = "drift"): GameState =>
  withFall(g, s, (f) => {
    f.mana = { glow: 0, drift: 0, heat: 0, any: 0, [colour]: n };
  });
const hunterHp = (g: Game, s: GameState): number => read(g, s).enc.enemies.find((e) => e.uid === 1)!.hp;
const sinks = (events: readonly EventBlock[]): number[] => mechEvents(events).filter((e) => e.ev === FALL_EV.sink).map((e) => e.n);
/** A body joined straight onto the floor of a planted state, as a played card would join it. */
const plantFollower = (es: EncSim, f: FallState, key: string): Follower => join(es, f, idOf(key), null, 0)!;

const HAND = [BASIC.drift, BASIC.heat, "rockfish", "rockfish", "nip", "nip", "sinking"];

/** Lantern Shark's +power to her other Shoal strikers, as its card states it. */
const SHARK_POWER = (NAMED_CARDS["lantern-shark"]!.data.faces[0].statics ?? []).reduce((n, st) => n + (st.st === "shoalStrikers" ? st.power : 0), 0);

describe("the floor", () => {
  it("promise 4: a follower stays on the floor; the turn it joins it may wait and cannot strike, and it strikes from the next", () => {
    let s = mana(game, deal(game, HUNT.alone, HAND), 2);
    s = play(game, s, first(game, s, "rockfish")).state;
    const [rock] = fallIn(game, s).followers;
    expect(rock).toMatchObject({ id: 1, isNew: true });
    // A strike on its first turn is no payload she may end on; it may wait.
    expect(() => endTurn(game, s, "1:s")).toThrow("not legal");
    s = endTurn(game, s, "1:w").state;
    expect(hunterHp(game, s)).toBe(read(game, s).enc.enemies[0]!.maxHp);
    expect(fallIn(game, s).followers.map((f) => f.id)).toEqual([1]);
    // The next turn it strikes for its power.
    const before = hunterHp(game, s);
    s = endTurn(game, s, "1:s").state;
    expect(hunterHp(game, s)).toBe(before - NAMED_CARDS["rockfish"]!.data.faces[0].body!.power);
  });

  it("promise 4: six at most a side, and a follower onto a full floor is refused", () => {
    const floor = fallTuning(game).floor;
    let s = mana(game, deal(game, HUNT.alone, HAND), 2);
    s = withFall(game, s, (f, es) => {
      for (let i = 0; i < floor; i++) plantFollower(es, f, "rockfish");
      expect(join(es, f, idOf("rockfish"), null, 0)).toBeNull();
    });
    expect(fallIn(game, s).followers).toHaveLength(floor);
    expect(cannotPlay(read(game, s), first(game, s, "rockfish") as CardUid)).toBe(`your side of the floor holds ${floor} followers`);
    expect(() => play(game, s, first(game, s, "rockfish"))).toThrow();
  });

  it("promise 6: a kin that dies puts its printed toughness into the fall, and Nip practised's Rich 1 more", () => {
    const kinHp = read(game, deal(game, HUNT.pack, HAND)).enc.enemies[1]!.maxHp;
    let s = mana(game, deal(game, HUNT.pack, HAND), 1);
    let r = play(game, s, first(game, s, "nip"), 2);
    expect(fallIn(game, r.state).fall).toBe(Math.min(kinHp, fallTuning(game).deathMost));
    // Practised (the deck's fifth card), it leaves one more.
    s = mana(game, deal(game, HUNT.pack, HAND, { practised: [4] }), 1);
    const practised = inHand(game, s, idOf("nip")).find((u) => read(game, s).run.deck[u as CardUid]!.tier === 1)!;
    r = play(game, s, practised, 2);
    expect(fallIn(game, r.state).fall).toBe(Math.min(kinHp, fallTuning(game).deathMost) + 1);
  });

  it("promise 6: a follower that dies puts its printed toughness, at most deathMost, and its Rich into the fall", () => {
    const most = fallTuning(game).deathMost;
    const sunk = (key: string, bites = 0): number => {
      let s = mana(game, deal(game, HUNT.alone, HAND), 1);
      s = withFall(game, s, (f, es) => {
        plantFollower(es, f, key).bites = bites;
      });
      return fallIn(game, play(game, s, first(game, s, "sinking")).state).fall;
    };
    const printed = (key: string): number => NAMED_CARDS[key]!.data.faces[0].body!.toughness;
    expect(sunk("tube-worms")).toBe(Math.min(printed("tube-worms"), most));
    expect(sunk("grenadier")).toBe(Math.min(printed("grenadier"), most) + 1);
    // Its printed toughness, not what its bites made it.
    expect(sunk("rockfish", 2)).toBe(Math.min(printed("rockfish"), most));
  });

  it("promise 6: a body Gape swallows leaves nothing", () => {
    const s = withFall(game, deal(game, HUNT.alone, HAND), (f, es) => {
      const body = plantFollower(es, f, "tube-worms");
      followerDies(es, f, body, "swallowed");
      expect(f.followers).toEqual([]);
      expect(f.fall).toBe(0);
      expect(f.deaths).toBe(1);
    });
    expect(fallIn(game, s).fall).toBe(0);
  });

  it("a kin's size counts each bite once: in its Grown (power) and in its health (toughness)", () => {
    // Regression: kinSizeOf added Grown again on top of the health that already held the bites (found by fall-hunt's test).
    withFall(game, deal(game, HUNT.pack, HAND), (f, es) => {
      const kin = es.enc.enemies[1]!;
      f.grown[String(kin.uid)] = 2;
      kin.hp += 2;
      expect(kinSizeOf(es, f, kin)).toBe(KIN_POWER + 2 + kin.hp);
    });
  });

  it("promise 12: the hunter at 0 wins the fight and its kin flee, whatever wounded it", () => {
    // A card's hit (Nip), Vent (Spout) from a fall of 1, and the ink's Black Water (LN2084: its kill sends the kin off at once).
    const ways: readonly [string, (s: GameState) => { readonly state: GameState; readonly events: readonly EventBlock[] }][] = [
      ["nip", (s) => play(game, mana(game, s, 1), first(game, s, "nip"), 1)],
      ["spout", (s) => play(game, withFall(game, mana(game, s, 2, "heat"), (f) => (f.fall = 1)), first(game, s, "spout"))],
      ["black-water", (s) => play(game, withFall(game, mana(game, s, 2), (_f, es) => (inkOf(es)!.inks = 1)), first(game, s, "black-water"))],
    ];
    for (const [, how] of ways) {
      const s = withFall(game, deal(game, HUNT.pack, ["nip", "spout", "rockfish", BASIC.heat, BASIC.drift, "nip", "black-water"]), (_f, es) => {
        es.enc.enemies[0]!.hp = 2;
      });
      const r = how(s);
      expect(r.state.screen.screen).not.toBe("encounter");
      const events = mechEvents(r.events);
      // The hunter sinks (its printed health, at most deathMost); the two kin flee and do not sink.
      expect(events.filter((e) => e.ev === FALL_EV.flee).map((e) => e.n)).toEqual([2]);
      expect(sinks(r.events)).toEqual([fallTuning(game).deathMost]);
    }
  });

  /** Promises 12 and 29, as `g` plays them: a laid source's card stands in the exhausted pile, and the empty deck takes the spent pile without it. */
  function sourceNeverDealtAgain(g: Game): void {
    let s = mana(g, deal(g, HUNT.alone, [BASIC.drift, "rockfish", "rockfish", "nip", "nip", "curl-up", "grouper"]), 1);
    const source = first(g, s, BASIC.drift);
    const nip = first(g, s, "nip");
    s = play(g, s, source).state;
    s = play(g, s, nip, 1).state;
    expect(read(g, s).enc.piles.unseen).toEqual([]);
    // Turn 2 draws nothing: the first ink is given as turn 1 ends, and its bill is that draw (synthesis 5, LN2069).
    s = endTurn(g, s).state;
    s = endTurn(g, s).state;
    const es = read(g, s);
    // Turn 3's draw took the spent pile (Nip), never the source standing on the floor; the fight goes on.
    expect(es.enc.outcome).toBeNull();
    expect(es.enc.piles.hand.map((h) => h.uid as number)).toContain(nip);
    expect(es.enc.piles.hand.map((h) => h.uid as number)).not.toContain(source);
    expect(es.enc.piles.exhausted).toContain(source);
    expect(mechStanding(es)).toContain(source);
  }

  it("promise 12: an empty deck takes the spent pile, never a source on the floor, and never loses", () => {
    sourceNeverDealtAgain(game);
    // A deck and a spent pile both empty draw nothing, and the fight goes on.
    let s = mana(game, deal(game, HUNT.alone, [BASIC.drift, "rockfish", "rockfish", "grouper", "curl-up", "nip", "nip"]), 0);
    s = endTurn(game, s).state;
    s = endTurn(game, s).state;
    expect(read(game, s).enc.outcome).toBeNull();
    expect(read(game, s).enc.piles.hand).toHaveLength(7);
  });

  it("break: a source's card dealt again from an empty deck caught by promise 12's play", () => {
    // The planted content's Drift Source goes to the spent pile when laid, as a trick's card does.
    const id = cardId(idOf(BASIC.drift));
    const def = game.content.cards[id] as Extract<CardDef, { base: unknown }>;
    const face = { ...def.base, keywords: ["pocket" as const] };
    const planted: Game = { ...game, content: { ...game.content, cards: { ...game.content.cards, [id]: { ...def, base: face, upgraded: face } } } };
    failsItsCheck(() => sourceNeverDealtAgain(planted));
  });

  it("promise 29: a laid source's card and a follower's stand in the exhausted pile while on the floor, and standing names them", () => {
    let s = mana(game, deal(game, HUNT.alone, HAND), 2);
    const source = first(game, s, BASIC.drift);
    const rock = first(game, s, "rockfish");
    s = play(game, s, source).state;
    s = play(game, s, rock).state;
    let es = read(game, s);
    expect(es.enc.piles.exhausted).toEqual(expect.arrayContaining([source, rock]));
    expect(mechStanding(es)).toEqual(expect.arrayContaining([source, rock]));
    // Sunk, the follower's card leaves the exhausted pile (Sinking's draw may take it back from the spent pile) and stands no more; the source stays.
    s = mana(game, s, 1);
    s = play(game, s, first(game, s, "sinking")).state;
    es = read(game, s);
    expect(es.enc.piles.exhausted).not.toContain(rock);
    expect(mechStanding(es)).toEqual([source]);
  });

  /** Promise 31's Lantern Shark, read by `power` (what a follower strikes for alone): a Shoal follower that joins after the Shark still gets its +power. */
  function laterShoalMarked(power: (es: EncSim, s: FallState, f: Follower) => number): void {
    let s = mana(game, deal(game, HUNT.alone, ["lantern-shark", "lanternfish", "rockfish", "nip", "nip", BASIC.glow, BASIC.glow]), 4, "glow");
    s = play(game, s, first(game, s, "lantern-shark")).state;
    s = play(game, s, first(game, s, "lanternfish")).state;
    const es = read(game, s);
    const f = fallOf(es)!;
    const fish = f.followers.find((x) => x.kind === idOf("lanternfish"))!;
    expect(power(es, f, fish)).toBe(powerOf(es, f, fish) + SHARK_POWER);
  }

  /** Promise 31's Pelican Eel, read by `power`: a Gulp follower that joins after the Eel takes the Eel's bites. */
  function laterGulpMarked(power: (es: EncSim, s: FallState, f: Follower) => number): void {
    const s = withFall(game, deal(game, HUNT.alone, HAND), (f, es) => {
      plantFollower(es, f, "pelican-eel");
      const star = plantFollower(es, f, "brittle-star");
      star.bites = 1;
      const eel = NAMED_CARDS["pelican-eel"]!.data.faces[0].statics!.find((st) => st.st === "gulpBites")!;
      const each = eel.st === "gulpBites" ? eel.each : 1;
      expect(power(es, f, star)).toBe(NAMED_CARDS["brittle-star"]!.data.faces[0].body!.power + each);
    });
    void s;
  }

  /** A reader that stamps a lasting rule as a body joins: a follower is marked only by the rules standing when it joined. */
  const stamped =
    (power: (es: EncSim, s: FallState, f: Follower) => number) =>
    (es: EncSim, s: FallState, f: Follower): number =>
      power(es, { ...s, followers: s.followers.filter((o) => o.id === f.id || o.joined > f.joined) }, f);

  const strikesAlone = (es: EncSim, s: FallState, f: Follower): number => strikePower(es, s, f, [f]);

  it("promise 31: Lantern Shark's +power marks a Shoal follower that joins after it", () => {
    laterShoalMarked(strikesAlone);
    // And the hunter takes it: the Lanternfish strikes alone on turn 2 for its power and the Shark's.
    let s = mana(game, deal(game, HUNT.alone, ["lantern-shark", "lanternfish", "rockfish", "nip", "nip", BASIC.glow, BASIC.glow]), 4, "glow");
    s = play(game, s, first(game, s, "lantern-shark")).state;
    s = play(game, s, first(game, s, "lanternfish")).state;
    s = endTurn(game, s).state;
    const before = hunterHp(game, s);
    s = endTurn(game, s, "2:s").state;
    expect(before - hunterHp(game, s)).toBe(NAMED_CARDS["lanternfish"]!.data.faces[0].body!.power + SHARK_POWER);
  });

  it("break: Lantern Shark stamped at join so a later follower misses it caught by promise 31's reading", () => {
    failsItsCheck(() => laterShoalMarked(stamped(strikesAlone)));
  });

  it("promise 31: the Pelican Eel's bites mark a Gulp follower that joins after it", () => {
    laterGulpMarked(powerOf);
  });

  // The T4 verifier's finding 5 (LN2017): "your followers get +N/+0 this round" was stamped on the followers standing as
  // the card resolved, so one that joined later in the round struck at its printed power.
  it("promise 31: a card's pump to all her followers this round marks a follower that joins after it, and it strikes with it", () => {
    const pumps = Object.entries(pack.content.cards).flatMap(([id, def]) => {
      const data = cardOf(pack, cardId(id));
      const all = data?.faces[0].does?.find((c) => c.do === "pump" && c.who === "all");
      return data === null || all === undefined || all.do !== "pump" || def.type === "junk" ? [] : [{ id, power: all.power }];
    });
    // Light Up (+1/+0) and Out of the Cloud (+1/+0 for each ink this fight): the class, not one member.
    expect(pumps.map((p) => p.id).sort()).toEqual([idOf("light-up"), idOf("out-of-the-cloud")].sort());
    for (const p of pumps) {
      // A practised Rockfish joins ready and may strike the turn it joins. Turn 1 ends inked (the given first ink), so
      // on turn 2 Out of the Cloud reads one ink.
      const deck = [p.id, idOf("rockfish"), idOf(BASIC.glow), idOf("nip"), idOf("nip"), idOf("nip"), idOf("nip")];
      let s = fightOf(pack, idOf("a1-shark"), deck, { seed: 5, practised: [1] });
      s = endTurn(pack, s).state;
      s = mana(pack, s, 10, "glow");
      s = play(pack, s, inHand(pack, s, p.id)[0]!).state;
      s = play(pack, s, inHand(pack, s, idOf("rockfish"))[0]!).state;
      const es = read(pack, s);
      const f = fallOf(es)!;
      const rock = f.followers.find((x) => x.kind === idOf("rockfish"))!;
      const gift = typeof p.power === "number" ? p.power : (p.power.base ?? 0) + p.power.each * inkOf(es)!.inks;
      expect(gift).toBeGreaterThan(0);
      expect(powerOf(es, f, rock)).toBe(NAMED_CARDS["rockfish"]!.data.faces[1].body!.power + gift);
      // It strikes the hunter with it, the turn it joins.
      const shark = es.enc.enemies.find((e) => e.uid === theHunter(es))!;
      const before = shark.hp;
      s = endTurn(pack, s, `${rock.id}:s`).state;
      const after = read(pack, s).enc.enemies.find((e) => e.uid === shark.uid)?.hp ?? 0;
      expect(before - after).toBe(NAMED_CARDS["rockfish"]!.data.faces[1].body!.power + gift);
    }
  });

  it("break: the Pelican Eel stamped at join so a later Gulp follower misses it caught by promise 31's reading", () => {
    failsItsCheck(() => laterGulpMarked(stamped(powerOf)));
  });
});
