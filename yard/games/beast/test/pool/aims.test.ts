// The aims family (2026-12-22, the cards round, part 2c; mechanics/cage/ops/aims.ts): cards that hit one thing more than
// once, each hit a card aimed at it, and the cards that read the marks, the aims, and the move a prize takes. Each card is
// played at both faces and read off the board. Every rule that answers an aimed card is played against three hits, with
// what it does written down: most answer each hit, and what can happen once happens once.

import { describe, expect, it } from "vitest";
import type { EnemyUid, GameState } from "../../../../packages/core/src/index.ts";
import { cardTextAt, observe } from "../../../../packages/core/src/index.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { game } from "../../content/index.ts";
import { COUNTED, STARSTRUCK } from "../../content/keys.ts";
import type { Kind, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { aims, aimsAt } from "../../mechanics/cage/ops/aims.ts";
import { jitteryOn } from "../../mechanics/cage/ops/marks.ts";
import { onCameraOf } from "../../mechanics/cage/ops/show.ts";
import { kitOf, statusNames, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageCardWorth } from "../../mechanics/cage/value.ts";
import { TROPHY_NUMBERS } from "../../content/relics.ts";
import { POOL_WORDS, key } from "../../mechanics/types.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { T, terms } from "../../wiki/terms.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, deckOf, edit, endTurn, fightOf, fixture, frightOf, inHand, play, putIn, read, stacksOn, thingAt, toHand } from "../helpers/cage-fixture.ts";
import type { Room, ThingSpec } from "../helpers/fake-room.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import { foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

// ---- a card at a face, on the rules' own room and in a fight ----------------------------------------------------------

type Tier = 0 | 1;
const TIERS: readonly Tier[] = [0, 1];

/** Plays a kind at a tier on a room: its face's words in order. */
const on = (r: Room, k: KindKey, target: number | null, tier: Tier = 0): void => playKind(r, k, target, undefined, tier === 0 ? "base" : "upgraded");

const BIG: ThingSpec = { nerve: 200, push: 5, hit: 6 };
const room = (specs: readonly ThingSpec[] = [BIG, BIG], held: readonly TrophyKey[] = []): Room => fakeRoom(specs, { ctx: ctxOf({}, held) });
const events = (r: Room, ev: string): number => r.events.filter((e) => e.ev === ev).length;

/** The Fright three hits make beyond the same card's in a plain room: what answered them. */
function answered(r: Room, k: KindKey = "over_shoulder"): number {
  const plain = room();
  on(plain, k, 1, 1);
  const before = r.fright(1);
  on(r, k, 1, 1);
  return r.fright(1) - before - plain.fright(1);
}

/** A fight with these cards in the hand, the rest of the deck Ducks, changed as `with` says. */
function fight(key: string, hand: readonly Entry[], change: Parameters<typeof edit>[1] = () => {}): GameState {
  const deck: Entry[] = [...hand, ...Array.from({ length: 10 }, () => "duck" as const)];
  const s = fightOf(key, deck);
  return edit(s, (es, c) => {
    for (const h of [...es.enc.piles.hand]) es.enc.piles.unseen.push(h.uid);
    es.enc.piles.hand = [];
    for (const e of hand) toHand(es, deckOf(s, typeof e === "string" ? e : e[0]).find((u) => !es.enc.piles.hand.some((h) => h.uid === u))!);
    change(es, c);
  });
}
const cast = (s: GameState, k: KindKey, at: EnemyUid | null = null): GameState => play(s, inHand(s, k)[0]!, at).state;
const face = (k: KindKey, tier: Tier): string => cardTextAt({ game, combat: null }, game.content.cards[kindId(k)]!, tier);

/** What the things' turn would take from him with no card played: his health lost, with nothing in the cage and no Block. */
function hitsFor(s: GameState): number {
  return s.run.hp - endTurn(s, "press").state.run.hp;
}

// ---- the family -------------------------------------------------------------------------------------------------------

describe("the aims family", () => {
  it("builds every word the contract gives it, each worth a number", () => {
    expect(aims.words).toEqual(POOL_WORDS.aims);
    const k = { nerve: 15, push: 5, caged: 0.5, loudAfter: 2, noise: 1, bars: 3, hype: 1, aimed: 2, panic: 1 };
    for (const w of POOL_WORDS.aims) expect(Number.isFinite(aims.worth(w, 3, k)), w).toBe(true);
  });

  it("each of its cards is worth more to the run's policy on its better face than on its plain one", () => {
    for (const k of ["over_shoulder", "peekaboo", "got_you", "shout_out", "creepy_mask", "never_seen", "prize", "house", "last_one", "lose_count", "selfie", "short_circuit", "free_samples"] as const) {
      const [plain, better] = [cageCardWorth(game, kindId(k), false), cageCardWorth(game, kindId(k), true)];
      expect(plain, k).toBeGreaterThan(0);
      expect(better, k).toBeGreaterThan(plain);
    }
  });
});

// ---- three hits ---------------------------------------------------------------------------------------------------------

describe("each hit of a card that hits more than once is a card aimed at its thing", () => {
  it("Over Your Shoulder frightens 4 twice, or three times on its better face, and its Loud lands once", () => {
    for (const tier of TIERS) {
      const r = room();
      on(r, "over_shoulder", 1, tier);
      expect([r.fright(1), r.fright(2), aimsAt(r.s, 1), aimsAt(r.s, 2)]).toEqual([4 * (2 + tier) + 1, 1, 2 + tier, 0]);
    }
  });

  it("Peekaboo's own Jittery answers its next hits: 6 Fright and 3 Jittery, or 10 and 4 on its better face", () => {
    for (const tier of TIERS) {
      const r = room();
      on(r, "peekaboo", 1, tier);
      expect([r.fright(1), jitteryOn(r.s, 1), r.fright(2)]).toEqual([[6, 10][tier], 3 + tier, 0]);
    }
  });

  it("Jittery answers every hit", () => {
    const r = room();
    on(r, "peekaboo", 1);
    expect(answered(r)).toBe(3 * 3);
  });

  it("Star Power adds his Hype to every hit", () => {
    const r = room();
    r.s.hype = 5;
    r.s.megaphone = 1;
    expect(answered(r)).toBe(3 * 5);
    expect(events(r, "megaphoneHit")).toBe(3);
  });

  it("Prop Box answers every hit, for the marks on the thing as that hit lands", () => {
    const r = room([BIG, BIG], ["prop_box"]);
    r.s.spooked.push(1);
    // Jumpy also takes the card's Loud 1 once more.
    expect(answered(r)).toBe(3 * (TROPHY_NUMBERS.prop_box.base + TROPHY_NUMBERS.prop_box.fright) + 1);
  });

  it("a thing that gives Hype pays for every hit, and a card that hits once still pays once", () => {
    const r = room();
    on(r, "thumbnail", 1);
    const camera = onCameraOf(r.s, 1);
    const hype = r.s.hype;
    on(r, "over_shoulder", 1, 1);
    expect(r.s.hype - hype).toBe(3 * camera);
    on(r, "surprise", 1);
    expect(r.s.hype - hype).toBe(4 * camera);
  });

  it("Seeker's Lamp: every hit frightens 3 more beside what Jittery adds, and the thing's push goes up once", () => {
    const held = room([BIG, BIG], ["seekers_lamp"]);
    on(held, "peekaboo", 1);
    const once = room([BIG, BIG], ["seekers_lamp"]);
    on(once, "surprise", 1);
    expect(answered(held)).toBe(3 * (3 + TROPHY_NUMBERS.seekers_lamp.fright));
    const push = (r: Room): number => kitOf(r.s, r.port, r.ctx).pushOf(r.port.things()[0]!);
    expect(push(held)).toBe(push(once));
  });

  it("Second Camera and The Bullhorn make the card louder once: it is one card", () => {
    const loudOn = (held: readonly TrophyKey[]): number => {
      const r = room([BIG, BIG], held);
      on(r, "over_shoulder", 1, 1);
      return r.fright(2);
    };
    expect([loudOn(["second_camera"]), loudOn(["second_camera", "bullhorn"])]).toEqual([loudOn([]) + 1, loudOn([]) + 2]);
  });

  it("a thing that hides is found by the first hit, once", () => {
    const r = room([{ ...BIG, hides: true }, BIG]);
    on(r, "over_shoulder", 1, 1);
    expect([events(r, "found"), r.s.found]).toEqual([1, [1]]);
  });

  it("what SCP-3125 reads, whether a card was aimed at it this turn, is yes from the first hit and stays yes", () => {
    const r = room([{ ...BIG, hides: true }, BIG]);
    on(r, "over_shoulder", 1);
    expect(r.s.found).toEqual([1]);
  });

  it("the turn's aims are forgotten as the next turn starts", () => {
    const r = room();
    on(r, "over_shoulder", 1, 1);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(aimsAt(r.s, 1)).toBe(0);
  });

  it("in a fight, all of its hits land in one play, and the thing runs in after the last with what is past its nerve as panic", () => {
    const s = fight("guard", [["over_shoulder", 1]]);
    const guard = thingAt(s, 0);
    // 14 nerve: 4, 4, 4, then Loud 1 is 13. With 3 on it already it runs in 2 past its nerve.
    const after = cast(edit(s, (es) => void (es.enc.enemies[0]!.hp -= 3)), "over_shoulder", guard);
    expect([cageIn(after).inCage, cageIn(after).panic]).toEqual([[guard], { [key(guard)]: 2 }]);
  });
});

// ---- the cards that read the aims and the marks -------------------------------------------------------------------------

describe("Got You Again counts the times a card was already aimed at that thing this turn", () => {
  it("its floor alone as the first card aimed, and it says so", () => {
    for (const tier of TIERS) {
      const r = room();
      on(r, "got_you", 1, tier);
      expect([r.fright(1), events(r, "aims:first")]).toEqual([4 + 1, 1]);
    }
  });

  it("each hit of a card that hits more than once, and no card aimed at another thing", () => {
    for (const tier of TIERS) {
      const r = room();
      on(r, "surprise", 2);
      on(r, "over_shoulder", 1, 1);
      const f = r.fright(1);
      on(r, "got_you", 1, tier);
      expect(r.fright(1) - f).toBe(4 + [4, 6][tier]! * 3 + 1);
    }
  });

  // The critic's sum for the three together (2026-12-22): 84 on one thing, and Star Power at 10 Hype adds 10 to each of
  // the eight aims. The Loud 1 of two of them lands beside it.
  it("Peekaboo, Over Your Shoulder and Got You Again, all better, land 84 on one thing, and 164 with Star Power at 10 Hype", () => {
    const loud = 2;
    const all = (megaphone: boolean): number => {
      const r = room();
      if (megaphone) {
        r.s.hype = 10;
        r.s.megaphone = 1;
      }
      for (const k of ["peekaboo", "over_shoulder", "got_you"] as const) on(r, k, 1, 1);
      return r.fright(1);
    };
    expect([all(false), all(true)]).toEqual([84 + loud, 164 + loud]);
  });
});

describe("the marks", () => {
  it("Shout-Out gains 1 Hype and 2 more, or 3, for each kind of mark on its thing, each kind once", () => {
    for (const tier of TIERS) {
      const r = room();
      on(r, "shout_out", 2, tier);
      expect([r.s.hype, r.fright(2)]).toEqual([1, 5 + 1]);
      r.s.hype = 0;
      r.s.spooked.push(1, 1);
      r.s.prized.push(1);
      r.thing(1).stars = 3;
      const f = r.fright(1);
      on(r, "shout_out", 1, tier);
      expect([r.s.hype, r.fright(1) - f]).toEqual([1 + (2 + tier) * 3, 5 + 3]);
    }
  });

  it("Creepy Mask's better face makes its thing Jumpy twice, so its own Loud lands on it three times", () => {
    for (const tier of TIERS) {
      const r = room();
      on(r, "creepy_mask", 1, tier);
      expect([r.s.spooked, r.fright(1), r.fright(2)]).toEqual([Array(1 + tier).fill(1), 4 + 2 + tier, 1]);
    }
  });

  it("Selfie's better face makes the thing Starstruck first and counts the one it made", () => {
    const r = room();
    on(r, "selfie", 1, 0);
    expect([r.fright(1), r.thing(1).stars]).toEqual([4, 1]);
    on(r, "selfie", 1, 1);
    expect([r.fright(1), r.thing(1).stars]).toEqual([4 + 4 + 4 * 2, 2]);
  });

  it("Meet and Greet's better face reads the Starstruck on every loose thing, takes them all off, and leaves what is in the cage", () => {
    const board = (): Room => {
      const r = fakeRoom([BIG, BIG, { ...BIG, fright: 200 }], { inside: [3] });
      r.thing(1).stars = 1;
      r.thing(2).stars = 2;
      r.thing(3).stars = 4;
      return r;
    };
    const plain = board();
    on(plain, "short_circuit", 1, 0);
    expect([plain.fright(1), plain.thing(1).stars, plain.thing(2).stars]).toEqual([5 + 6 + 2, 0, 2]);
    const better = board();
    on(better, "short_circuit", 1, 1);
    expect([better.fright(1), better.thing(1).stars, better.thing(2).stars, better.thing(3).stars]).toEqual([5 + 6 * 3 + 2, 0, 0, 4]);
    // With none loose it is its floor, and the line says why.
    on(better, "short_circuit", 1, 1);
    expect([better.fright(1), events(better, "aims:noStars")]).toEqual([5 + 18 + 2 + 5 + 2, 1]);
  });

  it("Free Samples' better face gains 3 Block for each loose thing, and none for what is in the cage", () => {
    for (const tier of TIERS) {
      const r = fakeRoom([BIG, BIG, { ...BIG, fright: 200 }], { inside: [3] });
      on(r, "free_samples", null, tier);
      expect([r.thing(1).stars, r.thing(2).stars, r.thing(3).stars, r.hero.block]).toEqual([1, 1, 0, tier * 6]);
    }
  });

  it("the word mark has its tip on every card that says it, and its page names every mark the rule counts", () => {
    const compiled = compileTerms(terms);
    const said = (text: string): boolean => findTerms(compiled, text).some((h) => h.term.id === T.mark);
    for (const k of ["never_seen", "shout_out"] as const) for (const tier of TIERS) expect([k, tier, said(face(k, tier))]).toEqual([k, tier, true]);
    const page = terms.terms.find((t) => t.id === T.mark)!.page!.join(" ");
    for (const name of statusNames()) expect(page, name).toContain(name);
  });

  it("no other word of a card or a trophy is mark: one word, one meaning", () => {
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      for (const tier of TIERS) for (const m of cardTextAt({ game, combat: null }, def, tier).matchAll(/[^.]*\bmarks?\b[^.]*/gi)) expect([def.name, m[0]]).toEqual([def.name, expect.stringContaining("kind of mark")]);
    }
  });
});

// ---- the prizes: the move thrown back --------------------------------------------------------------------------------

describe("a prize's better face turns the move it takes into Fright", () => {
  it("Prize Nobody Asked For: all its hits, the count and Starstruck in them, just what he would have lost", () => {
    // The Counting Man's third move hits twice: 4 and 4, each harder by his count of 3 and a quarter softer.
    const opening = (tier: Tier): GameState => {
      let s = fight("counting", [["prize", tier]]);
      for (let i = 0; i < 2; i++) s = endTurn(s, "press").state;
      return edit(s, (es) => {
        toHand(es, deckOf(s, "prize")[0]!);
        (es.enc.enemies[0]!.statuses as unknown as Record<string, number>)[COUNTED] = 3;
        (es.enc.enemies[0]!.statuses as unknown as Record<string, number>)[STARSTRUCK] = 1;
      });
    };
    for (const tier of TIERS) {
      const s = opening(tier);
      const him = thingAt(s, 0);
      const would = hitsFor(s);
      expect(would).toBe(2 * Math.floor((4 + 3) * 0.75));
      const after = cast(s, "prize", him);
      expect(frightOf(after, him) - frightOf(s, him)).toBe(tier * would + 1);
      expect(hitsFor(after)).toBe(0);
    }
  });

  it("You Won a House!: each loose thing takes its own, and nothing in the cage does", () => {
    for (const tier of TIERS) {
      const s = fight("mixed", [["house", tier]], (es, c) => putIn(es, c, es.enc.enemies[2]!.uid));
      const [eyes, guard, moth] = [thingAt(s, 0), thingAt(s, 1), thingAt(s, 2)];
      const after = cast(s, "house");
      expect([frightOf(after, eyes), frightOf(after, guard)]).toEqual([tier * 8 + 4, tier * 6 + 4]);
      expect(cageIn(after).panic).toEqual({ [key(moth)]: 4 });
    }
  });

  it("a move that does not hit, and a move already lost, give none, and the line says so", () => {
    const r = room([{ ...BIG, hit: 0 }, BIG]);
    on(r, "prize", 1, 1);
    expect([r.fright(1), r.said("aims:back" as never).map((e) => e.n)]).toEqual([1, [0]]);
    on(r, "prize", 2, 1);
    const f = r.fright(2);
    on(r, "prize", 2, 1);
    expect(r.fright(2) - f).toBe(1);
  });

  it("a thing that hides gives what its move would really have hit for", () => {
    const s = fight("rack", [["prize", 1]]);
    const rack = thingAt(s, 0);
    const after = cast(s, "prize", rack);
    expect(frightOf(after, rack)).toBe(5 + 1);
  });

  it("SCP-173's move, that only his look held back, is still thrown back", () => {
    const f = foeFight([{ key: "scp_173", move: "Snap" }], ["duck", "surprise", ["prize", 1]]);
    const fright = (card: number, g = f): number => lineOf(playIn(g, card, 0), 0).fright - lineOf(g, 0).fright;
    expect(fright(2, playIn(f, 1, 0))).toBe(fright(2));
    expect(fright(2)).toBeGreaterThanOrEqual(14);
  });

  it("SCP-096's is thrown back as the run it became at the look", () => {
    const f = foeFight(["scp_096"], [["prize", 1]]);
    expect(lineOf(playIn(f, 0, 0), 0).fright).toBeGreaterThanOrEqual(12);
  });
});

// ---- the clean break and the answer to a count ------------------------------------------------------------------------

describe("Last One In is a clean break on the biggest thing near its nerve", () => {
  it("the one with the most nerve at half or more runs in at exactly its nerve, or the two on its better face, and it makes no noise", () => {
    const specs: ThingSpec[] = [{ nerve: 8, push: 4, fright: 4 }, { nerve: 40, push: 9, fright: 20 }, { nerve: 60, push: 12, fright: 29 }, { nerve: 14, push: 5, fright: 9 }];
    for (const tier of TIERS) {
      const r = fakeRoom(specs);
      on(r, "last_one", null, tier);
      expect([r.s.inCage, r.s.panic, r.fright(1), r.fright(3)]).toEqual([tier === 0 ? [2] : [2, 4], {}, 4, 29]);
    }
  });
});

describe("Lose Count takes off what has grown", () => {
  it("Cornered and the whole count go, the better face is paid 3 for each point, and it stays off next turn", () => {
    for (const tier of TIERS) {
      const r = fakeRoom([{ ...BIG, counts: 1 }], { s: { cornered: { [key(1)]: 1 } } });
      r.thing(1).cornered = 3;
      r.thing(1).count = 4;
      on(r, "lose_count", 1, tier);
      expect([r.fright(1), r.hits(1)]).toEqual([4 + tier * 3 * 7, 6]);
      turnStartRules(r.s, r.port, r.ctx, 2);
      // The count goes on from nothing, by the move it made.
      expect(r.hits(1)).toBe(6 + 1);
    }
  });

  it("in a fight, the boss's next move lands as if he had never counted", () => {
    const s = fight("counting", ["lose_count"], (es) => void ((es.enc.enemies[0]!.statuses as unknown as Record<string, number>)[COUNTED] = 5));
    const him = thingAt(s, 0);
    const after = cast(s, "lose_count", him);
    expect([stacksOn(after, him, COUNTED), hitsFor(s), hitsFor(after)]).toEqual([0, 6 + 5, 6]);
  });
});

// ---- the number now --------------------------------------------------------------------------------------------------

describe("the number a count makes now is on the card's face in the hand", () => {
  /** A hand card's words as every screen reads them. */
  const words = (s: GameState, k: KindKey): string => {
    const enc = observe(fixture, s).screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    return enc.hand.find((c) => c.uid === inHand(s, k)[0])!.text;
  };

  it("Meet and Greet's better face says what the room's Starstruck makes it, and lands that", () => {
    const s = fight("mixed", [["short_circuit", 1]], (es) => es.enc.enemies.forEach((e, i) => void ((e.statuses as unknown as Record<string, number>)[STARSTRUCK] = i)));
    expect(words(s, "short_circuit")).toContain("+6 for each Starstruck on any loose thing, then take them off (25 now).");
    const eyes = thingAt(s, 0);
    expect(frightOf(cast(s, "short_circuit", eyes), eyes)).toBe(25);
  });

  it("Free Samples' better face says its Block for what is loose, and gives that", () => {
    const s = fight("mixed", [["free_samples", 1]], (es, c) => putIn(es, c, es.enc.enemies[2]!.uid));
    expect(words(s, "free_samples")).toContain("Gain 3 Block for each loose thing (6 now).");
    expect(read(cast(s, "free_samples")).enc.player.block).toBe(6);
  });

  it("a count on the thing he has not aimed at yet says no number", () => {
    const s = fight("mixed", [["got_you", 1], "shout_out", ["lose_count", 1], ["prize", 1]], (es) => void ((es.enc.enemies[0]!.statuses as unknown as Record<string, number>)[STARSTRUCK] = 2));
    for (const k of ["got_you", "shout_out", "lose_count", "prize"] as const) expect([k, words(s, k)]).toEqual([k, expect.not.stringContaining("now)")]);
  });
});

// ---- no loop ----------------------------------------------------------------------------------------------------------

describe("no loop", () => {
  it("none of these cards draws, comes back to the hand or is free of its place, so each is one play a turn", () => {
    for (const k of ["over_shoulder", "peekaboo", "got_you", "shout_out", "creepy_mask", "never_seen", "prize", "house", "last_one", "lose_count", "selfie", "short_circuit", "free_samples"] as const) {
      for (const f of [(KINDS[k] as Kind).base, (KINDS[k] as Kind).upgraded]) expect([k, f.ops.some((o) => "cage" in o && /draw|spareTurn/i.test(o.cage as string))]).toEqual([k, false]);
    }
  });
});

// 2026-12-24: it counted its thing's Chills. The number is over the thing's head already.
describe("Boo!: a thing is frightened by as much as it is about to hit him for", () => {
  it("every hit of its move, twice that on the better face, and no other thing", () => {
    for (const tier of TIERS) {
      const r = room([{ nerve: 200, push: 5, hit: 4, times: 3 }, BIG]);
      on(r, "boo", 1, tier);
      expect([r.fright(1), r.fright(2)]).toEqual([(1 + tier) * 12, 0]);
    }
  });

  it("nothing where it makes no hit, and says so", () => {
    const r = room([{ nerve: 200, push: 5, hit: 0 }]);
    on(r, "boo", 1);
    expect([r.fright(1), events(r, "aims:noBlow")]).toEqual([0, 1]);
  });

  it("in a fight it is the number on the thing's sign: a move that hits, one that a prize took, and one he sees no number of", () => {
    const f = foeFight(["monitor"], ["boo", "prize", "boo"]);
    const him = f.things[0]!;
    const { screen } = observe(f.game, f.s);
    if (screen.view !== "encounter") throw new Error("no fight");
    const hits = (screen.enemies[0]!.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
    expect(hits).toBeGreaterThan(0);
    const once = play(f.s, f.hand[0]!, him as EnemyUid, f.game).state;
    expect(frightOf(once, him as EnemyUid, f.game)).toBe(hits);
    const prized = play(once, f.hand[1]!, him as EnemyUid, f.game).state;
    expect(frightOf(play(prized, f.hand[2]!, him as EnemyUid, f.game).state, him as EnemyUid, f.game)).toBe(frightOf(prized, him as EnemyUid, f.game));
  });

  it("says it", () => {
    expect(([0, 1] as const).map((t) => face("boo", t))).toEqual(["Frighten a thing by as much as it is about to hit you for. Quiet.", "Frighten a thing by twice as much as it is about to hit you for. Quiet."]);
  });
});
