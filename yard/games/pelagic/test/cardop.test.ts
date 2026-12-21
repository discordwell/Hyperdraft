// A card's play (T4 unit fall-play): Vent and the Vent Keeper (promise 22); no card aims at a follower, and one that
// helps a follower picks by size (promise 26); a look is core's scry and the cards let go go to the bottom; Black Water
// practised counts the inks made after it; a kin-aimed card aims at no hunter.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { cannotPlay, cardId, legalAction } from "../../../packages/core/src/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { BASIC } from "../content/keys.ts";
import { doClauses } from "../mechanics/fall/cardop.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { join } from "../mechanics/fall/floor.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallCardWords } from "../mechanics/fall/words.ts";
import { applySets } from "../players/forks.ts";
import { inkOf } from "../mechanics/state.ts";
import type { Clause, FallState, Follower } from "../mechanics/types.ts";
import { act, endTurn, fallIn, inHand, play, read } from "./helpers/fight.ts";
import { HUNT, HUNTER_HP, deal, game, withFall } from "./helpers/fixture.ts";

const first = (g: Game, s: GameState, key: string): number => {
  const [uid] = inHand(g, s, idOf(key));
  if (uid === undefined) throw new Error(`no ${key} in the hand`);
  return uid;
};
const mana = (s: GameState, n: number, colour: "glow" | "drift" | "heat" = "drift", fall?: number): GameState =>
  withFall(game, s, (f) => {
    f.mana = { glow: 0, drift: 0, heat: 0, any: 0, [colour]: n };
    if (fall !== undefined) f.fall = fall;
  });
const hunterHp = (s: GameState): number => read(game, s).enc.enemies.find((e) => e.uid === 1)!.hp;
const plantFollower = (es: EncSim, f: FallState, key: string): Follower => join(es, f, idOf(key), null, 0)!;
const piles = (s: GameState) => read(game, s).enc.piles;
/** Moves a card of the deck into the hand of a planted state, the last card of the hand going to the top of the deck. */
const intoHand = (s: GameState, key: string): GameState =>
  withFall(game, s, (_f, es) => {
    const p = es.enc.piles;
    if (p.hand.some((h) => es.run.deck[h.uid]!.card === idOf(key))) return;
    const at = p.unseen.findIndex((u) => es.run.deck[u]!.card === idOf(key));
    const out = p.hand.pop()!;
    const [uid] = p.unseen.splice(at, 1);
    p.hand.push({ ...out, uid: uid! });
    p.unseen.unshift(out.uid);
  });

const HAND = [BASIC.heat, BASIC.drift, "spout", "hot-plume", "settle", "rockfish", "nip"];

describe("a card's play", () => {
  it("promise 22: Vent takes food from the fall and the hunter takes the tuning's vent for each", () => {
    const vent = fallTuning(game).vent;
    let s = mana(deal(game, HUNT.alone, HAND), 2, "heat", 3);
    s = play(game, s, first(game, s, "spout")).state;
    // Spout vents up to 4: the fall held 3.
    expect(fallIn(game, s).fall).toBe(0);
    expect(hunterHp(s)).toBe(HUNTER_HP - 3 * vent);
    // Hot Plume vents it all.
    s = mana(deal(game, HUNT.alone, HAND), 4, "heat", 2);
    s = play(game, s, first(game, s, "hot-plume")).state;
    expect(fallIn(game, s).fall).toBe(0);
    expect(hunterHp(s)).toBe(HUNTER_HP - 2 * vent);
  });

  it("promise 22: the Vent Keeper vents only what her side put down this turn", () => {
    const vent = fallTuning(game).vent;
    const keeper = (s: GameState): GameState =>
      withFall(game, s, (f, es) => {
        plantFollower(es, f, "vent-keeper");
      });
    // The fight opens on a fall of its own, none of it hers: the Keeper vents nothing.
    let s = keeper(deal(game, HUNT.fed, HAND));
    const opened = fallIn(game, s).fall;
    expect(opened).toBeGreaterThan(0);
    s = endTurn(game, s, "1:w").state;
    expect(hunterHp(s)).toBe(HUNTER_HP);
    // Settle puts 3 down: the Keeper vents those 3 at the turn's end, and the fall it opened on stays.
    s = mana(keeper(deal(game, HUNT.fed, HAND)), 2);
    s = play(game, s, first(game, s, "settle")).state;
    expect(fallIn(game, s).putDown).toBe(3);
    s = endTurn(game, s, "1:w").state;
    expect(hunterHp(s)).toBe(HUNTER_HP - 3 * vent);
    expect(fallIn(game, s).fall).toBe(opened);
  });

  it("promise 26: no card of the first pool aims at one of Maren's followers, and each that helps one names its pick", () => {
    const helps = (c: Clause): boolean => c.do === "pump" || c.do === "eat" || c.do === "sink";
    for (const [key, card] of Object.entries(NAMED_CARDS)) {
      expect([undefined, "foe", "kin"], key).toContain(card.data.aim);
      for (const face of card.data.faces)
        for (const c of face.does ?? []) if (helps(c) && "who" in c) expect(["biggest", "smallest", "all"], key).toContain(c.who);
    }
  });

  it("promise 26: a card that helps a follower picks by size now, a tie going to the first to join", () => {
    const deck = [BASIC.drift, "curl-up", "sinking", "gobble", "nip", "nip", "rockfish"];
    const floor = (s: GameState): GameState =>
      withFall(game, s, (f, es) => {
        plantFollower(es, f, "rockfish").bites = 2; // 2/2 printed, 4/4 now: size 8
        plantFollower(es, f, "grouper"); // 2/3: size 5
        plantFollower(es, f, "rockfish"); // 2/2: size 4, the smallest
      });
    // Curl Up's +0/+3 goes to the biggest now (the fed Rockfish), not the biggest printed (Bosun).
    let s = mana(floor(deal(game, HUNT.alone, deck)), 1);
    s = play(game, s, first(game, s, "curl-up")).state;
    expect(fallIn(game, s).followers.map((f) => f.pump.toughness)).toEqual([3, 0, 0]);
    // Sinking sinks the smallest: the plain Rockfish.
    s = mana(floor(deal(game, HUNT.alone, deck)), 1);
    s = play(game, s, first(game, s, "sinking")).state;
    expect(fallIn(game, s).followers.map((f) => f.id)).toEqual([1, 2]);
    // A tie: two plain Rockfish, the first to join is the biggest.
    s = withFall(game, mana(deal(game, HUNT.alone, deck), 3, "drift", 3), (f, es) => {
      plantFollower(es, f, "rockfish");
      plantFollower(es, f, "rockfish");
    });
    s = play(game, s, first(game, s, "gobble")).state;
    expect(fallIn(game, s).followers.map((f) => f.bites)).toEqual([3, 0]);
  });

  it("Gobble is refused on an empty fall, Settle practised is not", () => {
    let s = mana(deal(game, HUNT.alone, [BASIC.drift, "gobble", "settle", "nip", "nip", "rockfish", "rockfish"], { practised: [2] }), 3, "drift", 0);
    s = withFall(game, s, (f, es) => {
      plantFollower(es, f, "rockfish");
    });
    expect(cannotPlay(read(game, s), first(game, s, "gobble") as CardUid)).toBe("the fall is empty");
    expect(cannotPlay(read(game, s), first(game, s, "settle") as CardUid)).toBeNull();
    s = play(game, s, first(game, s, "settle")).state;
    // Settle practised feeds 3, then the biggest eats 1.
    expect(fallIn(game, s).fall).toBe(2);
    expect(fallIn(game, s).followers[0]!.bites).toBe(1);
  });

  it("a kin-aimed card (Grab) aims at no hunter, and a foe-aimed card (Nip, Jet) at any foe", () => {
    const s = withFall(game, deal(game, HUNT.pack, [BASIC.drift, "grab", "nip", "jet", "rockfish", "rockfish", "sinking"]), (f) => {
      f.mana = { glow: 0, drift: 1, heat: 1, any: 0 };
    });
    const grab = first(game, s, "grab");
    expect(legalAction(game, s, `play:${grab}:e1`)).toBeNull();
    expect(legalAction(game, s, `play:${grab}:e2`)).not.toBeNull();
    // LN2084: Jet aims at any foe, the hunter or a kin.
    for (const card of ["nip", "jet"]) for (const at of [1, 2]) expect(legalAction(game, s, `play:${first(game, s, card)}:e${at}`)).not.toBeNull();
    // Grabbed: the kin neither acts nor blocks this round.
    const r = play(game, s, grab, 2).state;
    expect(read(game, r).enc.enemies.find((e) => e.uid === 2)!.statuses).toMatchObject({ grabbed: 1 });
  });

  it("a look is core's scry: the cards it shows and she lets go go to the bottom of the deck, and Pick Through draws only after an earlier look", () => {
    const deck = ["pick-through", "feather-star", BASIC.drift, "nip", "nip", "rockfish", "rockfish", "grouper", "curl-up", "sinking", "spout"];
    let s = intoHand(intoHand(deal(game, HUNT.alone, deck), "pick-through"), "feather-star");
    s = mana(s, 3);
    // Feather Star joins and looks at 2: she keeps the second on top and lets the first go.
    let r = play(game, s, first(game, s, "feather-star"));
    const scry = read(game, r.state).enc.pending;
    expect(scry?.choice.choice).toBe("scryPlace");
    const shown = scry!.choice.choice === "scryPlace" ? scry!.choice.revealed.map((u) => u as number) : [];
    expect(shown).toHaveLength(2);
    r = act(game, r.state, `scryPlace:${shown[1]}`);
    s = r.state;
    expect(piles(s).discard).not.toContain(shown[0]);
    expect(piles(s).unseen[piles(s).unseen.length - 1]).toBe(shown[0]);
    expect(piles(s).window).toEqual([shown[1]]);
    expect(fallIn(game, s).looks).toBe(1);
    // Pick Through after that look: it looks at 3 (the window and two more), she keeps them all, and it draws the top.
    const handBefore = piles(s).hand.length;
    r = play(game, s, first(game, s, "pick-through"));
    const second = read(game, r.state).enc.pending;
    const all = second!.choice.choice === "scryPlace" ? [...piles(r.state).window, ...second!.choice.revealed].map((u) => u as number) : [];
    r = act(game, r.state, `scryPlace:${all.join(",")}`);
    expect(piles(r.state).hand.length).toBe(handBefore);
    expect(piles(r.state).hand.map((h) => h.uid as number)).toContain(all[0]);
  });

  it("Pick Through as the turn's first look draws nothing", () => {
    const deck = ["pick-through", BASIC.drift, "nip", "nip", "rockfish", "rockfish", "grouper", "curl-up", "sinking", "spout"];
    let s = mana(intoHand(deal(game, HUNT.alone, deck), "pick-through"), 1);
    const handBefore = piles(s).hand.length;
    const r = play(game, s, first(game, s, "pick-through"));
    s = act(game, r.state, "scryPlace:").state;
    expect(piles(s).hand.length).toBe(handBefore - 1);
  });

  it("a look outside a card's play waits for the next turn's start, where it can pause", () => {
    const deck = [BASIC.drift, "nip", "nip", "rockfish", "rockfish", "grouper", "curl-up", "sinking", "spout", "jet"];
    let s = deal(game, HUNT.alone, deck);
    const card = piles(s).hand[0]!.uid;
    s = withFall(game, s, (f, es) => {
      expect(es.stack).toHaveLength(0);
      doClauses(es, f, [{ do: "look", n: 1 }], { card, target: null, self: null });
      expect(es.enc.delayed).toHaveLength(1);
    });
    s = endTurn(game, s).state;
    expect(read(game, s).enc.pending?.choice.choice).toBe("scryPlace");
  });

  it("Black Water practised deals for the inks now, and for each ink made after it as her next turn starts", () => {
    const [hit] = NAMED_CARDS["black-water"]!.data.faces[1].does!;
    const each = hit?.do === "damage" && typeof hit.n !== "number" ? hit.n.each : 0;
    const inks = (n: number) => (s: GameState): GameState =>
      withFall(game, s, (_f, es) => {
        inkOf(es)!.inks = n;
      });
    let s = mana(inks(2)(deal(game, HUNT.alone, [BASIC.drift, "black-water", "nip", "nip", "rockfish", "rockfish", "grouper"], { practised: [1] })), 2);
    s = play(game, s, first(game, s, "black-water")).state;
    expect(hunterHp(s)).toBe(HUNTER_HP - 2 * each);
    // The ink she makes at this turn's end (planted here, as the ink stand-in makes none) is counted as her next turn starts.
    s = endTurn(game, inks(3)(s)).state;
    expect(hunterHp(s)).toBe(HUNTER_HP - 3 * each);
  });

  // The T4 verifier's finding 3 and the integrator's open item 1: F7's `lasting` arm (tuning.mech.fall.inkLine) was read
  // by no module, so the fork's two arms played the same Black Water.
  it("F7's lasting Black Water: each turn she inks after a follower struck, the hunter takes 2 for each ink this fight, and no other turn", () => {
    const lasting = applySets(game, { "tuning.mech.fall.inkLine": "lasting" }, "F7 lasting");
    const hp = (g: Game, s: GameState): number => read(g, s).enc.enemies.find((e) => e.uid === 1)!.hp;
    const rock = NAMED_CARDS["rockfish"]!.data.faces[0].body!.power;
    const fight = (g: Game): number[] => {
      let s = withFall(g, deal(g, HUNT.alone, [BASIC.drift, "black-water", "rockfish", "rockfish", "nip", "nip", "grouper"]), (f) => {
        f.mana = { glow: 0, drift: 4, heat: 0, any: 0 };
      });
      s = play(g, s, first(g, s, "rockfish")).state;
      s = play(g, s, first(g, s, "black-water")).state;
      const seen = [hp(g, s)];
      // Turn 1 ends inked (her first ink) with no striker; turn 2 strikes with no ink; turn 3 strikes and inks (the
      // fight's second); turn 4 inks with no striker.
      for (const p of ["1:w;ink", "1:s", "1:s;ink", "1:w;ink"]) {
        s = endTurn(g, s, p).state;
        seen.push(hp(g, s));
      }
      return seen;
    };
    expect(fight(lasting)).toEqual([HUNTER_HP, HUNTER_HP, HUNTER_HP - rock, HUNTER_HP - 2 * rock - 2 * 2, HUNTER_HP - 2 * rock - 2 * 2]);
    // The built arm: a one-shot, played at no ink, deals nothing then and nothing after.
    expect(fight(game)).toEqual([HUNTER_HP, HUNTER_HP, HUNTER_HP - rock, HUNTER_HP - 2 * rock, HUNTER_HP - 2 * rock]);
    // Its words under the arm say what it does and the count it grows with.
    expect(fallCardWords(lasting, cardOf(lasting, cardId(idOf("black-water")))!, 0)).toBe("This fight, each turn you ink after a follower of yours strikes, the hunter takes 2 for each ink this fight.");
  });

  it("What Falls doubles the fall, put down by her; Hot Light vents one for each Shoal follower and makes the floor glow", () => {
    let s = mana(deal(game, HUNT.alone, [BASIC.drift, "what-falls", "hot-light", "nip", "nip", "rockfish", "rockfish"]), 4, "drift", 3);
    s = play(game, s, first(game, s, "what-falls")).state;
    expect(fallIn(game, s)).toMatchObject({ fall: 6, putDown: 3 });
    s = withFall(game, s, (f, es) => {
      f.mana = { glow: 1, drift: 0, heat: 1, any: 0 };
      plantFollower(es, f, "lanternfish");
      plantFollower(es, f, "hatchetfish");
    });
    s = play(game, s, first(game, s, "hot-light")).state;
    expect(fallIn(game, s)).toMatchObject({ fall: 4, glowing: true });
    expect(hunterHp(s)).toBe(HUNTER_HP - 2 * fallTuning(game).vent);
  });

});
