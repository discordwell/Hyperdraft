// Part P-rules's tests (A3 r1): the run's rules the pool sets (synthesis 6, caps 2 and 9, B12), as content/pool/skeleton.ts
// `RUN_POOL` holds them, read on the pack. The contract seat wrote them failing (2026-12-12), but the seeds', which stand
// as built until ask A3-seeds; P-rules makes each pass in content/index.ts, content/map.ts, the course's index.ts and
// forge.ts, and wires each keepsake hook (mechanics/course/keepsakes.ts) at its point.

import { describe, expect, it } from "vitest";
import type { CardUid, Json, RngKey } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, newRun, rewardCards, rollCardOffer, seed } from "../../../../packages/core/src/index.ts";
import { BENCH } from "../../content/map.ts";
import { game } from "../../content/index.ts";
import { KEEPSAKE_POOL, POOL, ROAD_POOL, RUN_POOL, STARTER_DECK } from "../../content/pool/skeleton.ts";
import { DRAW_PER_FOUND, course, foundDraw } from "../../mechanics/course/index.ts";
import { forgeApply, forgeMenu, freeOf, withFree } from "../../mechanics/course/forge.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { goesBeside } from "../../mechanics/course/standing.ts";
import { COURSE_TUNING, courseTuning } from "../../mechanics/course/tuning.ts";
import type { CourseCardData, CourseState } from "../../mechanics/types.ts";
import { BEST_DECKS, bestDeckFor, bestDeckReach } from "../../players/decks.ts";
import { DELVE_ARCHETYPES } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/course-fixture.ts";
import { courseIn, deckOf, edit, fightOf, fixture, foeAt, read, withCard, withTuning } from "../helpers/course-fixture.ts";

describe("P-rules: the run's rules the pool sets", () => {
  it("LN77: the starter's six kinds are rarity starter, and no reward offers one", () => {
    const starter = new Set<string>(STARTER_DECK.map((k) => `delve_${k}`));
    expect([...starter].map((id) => game.content.cards[id as keyof typeof game.content.cards]?.rarity)).toEqual([...starter].map(() => "starter"));
    expect(rewardCards(game).filter((c) => starter.has(c.id))).toEqual([]);
  });

  it("caps 2 and 9: the hand has no top of ten, and plays a turn are lifted (the loop finder's true infinite the one thing a cap answers)", () => {
    expect(game.content.economy.handCap).toBeGreaterThan(10);
    expect(game.content.economy.playsPerTurn.limit).toBeGreaterThan(30);
  });

  it("the offers' draft: odds by fight, a harder fight's keepsake, the rare's pity rising until one is seen, upgraded offers by act, Tansy's counter (B5.14-rarity-boss)", () => {
    const e = game.content.economy;
    const o = RUN_POOL.offers;
    expect([e.offerOdds.normal, e.offerOdds.elite]).toEqual([o.normal, o.elite]);
    expect([e.eliteRelicOffer, e.rarePity, [...e.upgradedOfferByAct], [e.fence.cards, e.fence.relics]]).toEqual([o.eliteRelicOffer, o.rarePity, [...o.upgradedOfferByAct], [o.fence.cards, o.fence.relics]]);
  });

  it("B12, the distinct-reward draw: one card more each turn for every four different found cards; promise 13", () => {
    expect(courseTuning(game).drawPerFound).toBe(4);
  });

  it("Keld's bench makes a Cairn, a Drystone Wall or a Lampstone, the three standing kinds a road counts", () => {
    expect([...BENCH]).toEqual([...RUN_POOL.bench]);
  });

  it("the first morning offers the seeds until ask A3-seeds lands (B10)", () => {
    expect(game.content.firstChoice?.cards).toEqual(RUN_POOL.seeds.map((k) => `delve_${k}`));
    for (const k of RUN_POOL.seeds) expect([k, (POOL[k] as { readonly seed?: true }).seed]).toEqual([k, true]);
  });
});

// Part P-rules's own tests (A3 r1, author-2-p-rules, 2026-12-12): each rule this part built, held by a test that fails
// without it.
describe("P-rules: B12, the distinct-reward draw", () => {
  const t = { ...COURSE_TUNING, drawPerFound: 4 };
  const deck = (keys: readonly string[]) => Object.fromEntries(keys.map((k, i) => [String(i + 1), { card: `delve_${k}` }]));

  it("B12: one card more for every four different found cards; copies count once, and the starter's kinds and Rubble count none", () => {
    expect(foundDraw(game, deck(["pick", "pick", "brace", "wall", "lamp", "rubble", "drive", "drive", "cairn", "swing"]), t)).toBe(0);
    expect(foundDraw(game, deck(["pick", "drive", "cairn", "swing", "grain", "grain"]), t)).toBe(1);
    expect(foundDraw(game, deck(["drive", "cairn", "swing", "grain", "prop", "hone", "topple", "dazzle"]), t)).toBe(2);
    expect(foundDraw(game, deck(["drive", "cairn", "swing", "grain"]), { ...t, drawPerFound: 0 })).toBe(0);
  });

  it("B12: the pack's own draw says it and sets it, and the course's draw adds it to a fight's hand", () => {
    expect(courseTuning(game).drawPerFound).toBe(DRAW_PER_FOUND);
    expect(course.rules.find((r) => r.id === "course.found-draw")?.text).toMatch(/one card more for every four different cards she has found/);
    const found: readonly Entry[] = ["drive", "cairn", "swing", "grain", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"];
    const hand = (drawPerFound: number) => read(fightOf("tor", found, { game: withTuning({ drawPerFound }) }), withTuning({ drawPerFound })).enc.piles.hand.length;
    // The meadow's four blocks and two over, and one for the four different found cards.
    expect([hand(0), hand(4)]).toEqual([6, 7]);
  });
});

// A3 r2 (bold R12; LN298, LN303): the found cards may widen the course as a fight opens; off (0) as built.
describe("A3 r2: the course grows with the deck's found cards (widthPerFound)", () => {
  it("off as built; at two, four different found cards open the meadow two blocks longer, and copies count once", () => {
    expect(courseTuning(game).widthPerFound).toBe(0);
    const found: readonly Entry[] = ["drive", "drive", "cairn", "swing", "grain", "brace", "brace", "brace"];
    const len = (widthPerFound: number) => courseIn(fightOf("tor", found, { game: withTuning({ widthPerFound }) }), withTuning({ widthPerFound })).len;
    expect([len(0), len(2), len(4)]).toEqual([4, 6, 5]);
  });
});

describe("P-rules: the course a fight opens on (cap 1)", () => {
  it("cap 1 (bold B8): with no top (cap 0) a course opens at its place's length, never at no blocks", () => {
    const g = withTuning({ cap: 0 });
    expect([courseIn(fightOf("tor", ["brace", "brace"], { game: g }), g).len, courseIn(fightOf("halltor", ["brace", "brace"], { game: g }), g).len]).toEqual([4, 6]);
  });

  it("LN98 under B3: a spike that reads another count than the walls or the edges (Light the Room's lights) is dealt as any other card", () => {
    const lights: CourseCardData = { kind: "spike", ops: [{ op: "light" }, { op: "tierPer", at: "right", count: "light", per: "rise", from: 2 }], spike: { grows: 0, ring: "ring" } };
    const g = withCard("lightroom", lights as unknown as Json);
    const deck: readonly Entry[] = ["lightroom", "lamp", "lamp", "pick", "pick", "pick", "pick", "pick", "pick", "pick", "pick", "pick"];
    // On a fight of two foes the Lampstones light something, so they may come first; the Light the Room never does.
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const es = read(fightOf("pack", deck, { seed, game: g }), g);
      expect([seed, es.enc.piles.hand.slice(0, 2).map((h) => es.run.deck[h.uid]!.card)]).toEqual([seed, ["delve_lamp", "delve_lamp"]]);
    }
  });
});

describe("P-rules: the course's close and the forge (S45)", () => {
  it("S28, S45: a fight won pays the ore put beside what was dug (Ore Cart's, Lucky Find's), and keeps the raises the forge owes", () => {
    const s = fightOf("tor", ["brace", "brace"]);
    const c = { ...courseIn(s), dug: 3, loose: 1, extra: 2 } as CourseState;
    expect(course.run!.close(read(s), c as never, { ore: { 2: 1 }, free: 1 } as never)).toEqual({ ore: { 2: 7 }, free: 1 });
    // Keld's Commission fired in the fight: one raise more, once.
    expect(course.run!.close(read(s), { ...c, freeRaise: true } as never, { ore: { 2: 1 } } as never)).toEqual({ ore: { 2: 7 }, free: 1 });
  });

  // Regression (2026-12-22, a fresh player on Hard): its raise stopped at its ore's metal, and each act's ore is one metal
  // past the cards of the act before, so "The forge raises it two tiers a time" gave one tier for 3 ore, and one for 4.
  it("forgeStep (Keld's Heirloom): the act's own ore raises it both tiers its words say, for one price, and so does a raise owed", () => {
    const rise = (place: "tor" | "salttor", tier: number, ore: Record<string, number>, free = 0) => {
      const s = cloneState(fightOf(place, [["heirloom", tier], "brace"]));
      const uid = deckOf(s, "heirloom")[0]!;
      const o = forgeMenu(fixture, s.run, { ore, free }).find((x) => x.payload === `raise:${uid}`);
      if (o === undefined) return null;
      const left = forgeApply({ game: fixture, state: s, log: createLog(false) }, { ore, free }, o.payload);
      return [o.name.replace(/ #\d+/, ""), o.price, s.run.deck[uid]!.tier, left];
    };
    expect(rise("tor", 1, { 2: 3 })).toEqual(["Forge Keld's Heirloom (stone) to lake-iron", "3 bluesilver ore", 3, { ore: { 2: 0 }, free: 0 }]);
    expect(rise("salttor", 2, { 3: 4 })).toEqual(["Forge Keld's Heirloom (bluesilver) to roots-metal", "4 lake-iron ore", 4, { ore: { 3: 0 }, free: 0 }]);
    expect(rise("tor", 1, {}, 1)).toEqual(["Forge Keld's Heirloom (stone) to lake-iron", "no ore", 3, { ore: {}, free: 0 }]);
    // The ore is still a harder metal than the card, and nothing rises past the last.
    expect([rise("tor", 2, { 2: 9 }), rise("salttor", 3, { 4: 6 })?.[2]]).toEqual([null, 4]);
  });

  it("forgeFree (Keld's Commission): a raise owed costs no ore, reaches no higher than the act's own metal, and is spent once", () => {
    const s = cloneState(fightOf("tor", ["pick", ["brace", 2]]));
    const [pick, brace] = [deckOf(s, "pick")[0]!, deckOf(s, "brace")[0]!];
    const owed = withFree({ ore: {} }, 1);
    expect([freeOf(owed), freeOf({ ore: {} })]).toEqual([1, 0]);
    const menu = forgeMenu(fixture, s.run, owed);
    // Act 1's seams are bluesilver: the stone Pick is raised for nothing; the bluesilver Brace is not.
    expect(menu.map((o) => [o.payload, o.name.replace(/ #\d+/, ""), o.price])).toEqual([[`raise:${pick}`, "Forge Pick (stone) to bluesilver", "no ore"]]);
    const after = forgeApply({ game: fixture, state: s, log: createLog(false) }, owed, `raise:${pick}`);
    expect([after, s.run.deck[pick]!.tier, forgeMenu(fixture, s.run, after)]).toEqual([{ ore: {}, free: 0 }, 2, []]);
    // In the second act a raise owed reaches lake-iron.
    s.run.act = 2 as never;
    expect(forgeMenu(fixture, s.run, owed).map((o) => o.payload)).toContain(`raise:${brace as CardUid}`);
  });
});

describe("P-rules: a foe's hit on the walls (S16, S19)", () => {
  const wallWith = (extra: object) => withCard("wall", { ...KINDS.wall.course, wall: { ...KINDS.wall.course.wall, ...extra } } as unknown as Json);
  const hitOn = (g: ReturnType<typeof withCard>, amount: number, flags: readonly string[] = []) => {
    const s = fightOf("tor", ["wall", "brace", "brace", "brace", "brace", "brace"], { game: g });
    const wall = deckOf(s, "wall")[0]!;
    return edit(
      s,
      (es, c) => {
        // The wall stands on block 2 with 5 health, and Wren has no Guard. What the hit did is told once it has landed.
        c.built.push({ uid: wall, card: es.run.deck[wall]!.card, tier: 1, at: 1, width: 1, health: 5, flat: false, n: 0 });
        es.enc.player.block = 0;
        const hit = { amount, attack: true, flags, source: { src: "enemy" as const, enemy: foeAt(s, 0, g) } };
        course.beforeBlock!(es, c as never, hit);
        course.afterHit!(es, c as never, hit);
      },
      g,
    );
  };

  it("S16 fall: a wall whose card says it lies flat keeps its block at no health, where a drystone wall leaves", () => {
    const flat = wallWith({ fall: "flat" });
    expect(courseIn(hitOn(flat, 9), flat).built.map((b) => [b.at, b.flat, b.health])).toEqual([[1, true, 0]]);
    expect(courseIn(hitOn(fixture, 9)).built).toEqual([]);
  });

  it("S19: a Gatepost to a wall's left has a batter hit strike it as a plain one", () => {
    const gatepost: CourseCardData = { kind: "stands", ops: [{ op: "unbatter", at: "right" }] };
    const g = withCard("cairn", gatepost as unknown as Json);
    const s = fightOf("tor", ["wall", "cairn", "brace", "brace", "brace"], { game: g });
    const [wall, post] = [deckOf(s, "wall")[0]!, deckOf(s, "cairn")[0]!];
    const health = (behind: boolean) =>
      courseIn(
        edit(
          s,
          (es, c) => {
            if (behind) c.built.push({ uid: post, card: es.run.deck[post]!.card, tier: 1, at: 0, width: 1, health: 0, flat: false, n: 0 });
            c.built.push({ uid: wall, card: es.run.deck[wall]!.card, tier: 1, at: 1, width: 1, health: 10, flat: false, n: 0 });
            es.enc.player.block = 0;
            course.beforeBlock!(es, c as never, { amount: 3, attack: true, flags: ["batter"], source: { src: "enemy", enemy: foeAt(s, 0, g) } });
          },
          g,
        ),
        g,
      ).built.find((b) => b.uid === wall)!.health;
    // Batter strikes a wall twice as hard (6 of its 10); behind a Gatepost it is a plain hit of 3.
    expect([health(false), health(true)]).toEqual([4, 7]);
  });

  it("S16 bites (Gate Hurdle): the foe whose hit a wall takes gains the wall's status, and none when the wall takes nothing", () => {
    const g = wallWith({ bites: { status: "blinded", stacks: { m: 0, plus: 1 } } });
    const blinded = (s: ReturnType<typeof hitOn>) => (read(s, g).enc.enemies[0]!.statuses as Readonly<Record<string, number>>)["shaken"] ?? 0;
    expect(blinded(hitOn(g, 3))).toBe(1);
    expect(blinded(hitOn(fixture, 3))).toBe(0);
  });
});

describe("P-rules: the rules say what the Work does (L52)", () => {
  // Regression: the rule named "a Temper and Light the Room" as leaving their block after B1 and B3 put both on it for
  // the fight (LN167 R1, R2), so the page said a rule the Work does not play.
  it("course.stands names exactly the things that leave their block after their Work", () => {
    const [, leave = ""] = course.rules.find((r) => r.id === "course.stands")!.text.split("at every Work. ");
    for (const k of Object.values(KINDS)) expect([k.name, new RegExp(`(^|, | and )(an? )?${k.name}( keep|,| and)`, "i").test(leave)]).toEqual([k.name, goesBeside(k.course, COURSE_TUNING)]);
  });

  it("course.temper-row and course.fold-strike say whether two copies add, as the tuning has it (caps 4 and 5)", () => {
    const text = (id: string) => course.rules.find((r) => r.id === id)!.text;
    expect(text("course.temper-row")).toContain(COURSE_TUNING.temperCopies === "add" ? "their lifts add up" : "Two Tempers do not add up");
    expect(text("course.fold-strike")).toContain(COURSE_TUNING.foldCopies === "add" ? "adds up, and each rings" : "Two Folds do not add up");
  });
});

describe("P-rules: the players' decks for the pool (LN166)", () => {
  // The synthesis 10.3's sizes: each road's best deck after Tansy's removals.
  const SIZES = { cairn: 18, mason: 18, edge: 15, lamplight: 17, lode: 18, quarry: 18 } as const;

  it("LN166 (2): each archetype's best deck holds its road's scaler and partners, and a run can build it from the starter, the bench and the offers", () => {
    for (const a of DELVE_ARCHETYPES) {
      const d = BEST_DECKS[a];
      const road = ROAD_POOL[a];
      expect([a, d.cards.length, d.cards.includes(road.scaler)]).toEqual([a, SIZES[a], true]);
      expect([a, road.partners.filter((p) => d.cards.includes(p)).length]).not.toEqual([a, 0]);
      for (const k of [...d.cards, ...d.forgeFirst]) expect([a, k, k in POOL]).toEqual([a, k, true]);
      for (const k of d.forgeFirst) expect([a, k, d.cards.includes(k)]).toEqual([a, k, true]);
      for (const k of d.keepsakes) expect([a, k, k in KEEPSAKE_POOL]).toEqual([a, k, true]);
      const reach = bestDeckReach(d);
      expect([a, reach.unreachable]).toEqual([a, []]);
      // The referee's finding 15: every best deck leans on removals at Tansy's door, never more than the starter's ten.
      expect(reach.removals).toBeGreaterThan(0);
      expect(reach.removals).toBeLessThanOrEqual(STARTER_DECK.length);
    }
  });

  it("a best deck deals the kinds the pack holds, and names the decided cards it does not hold yet", () => {
    for (const a of DELVE_ARCHETYPES) {
      const { deck, unwritten } = bestDeckFor(a, 1);
      expect(deck.length + BEST_DECKS[a].cards.filter((k) => unwritten.includes(k)).length).toBe(BEST_DECKS[a].cards.length);
      for (const c of deck) expect([a, c.key, `delve_${c.key}` in game.content.cards]).toEqual([a, c.key, true]);
    }
  });

  it("break: a deck that holds a fourth Pick is one no run can build, and says so", () => {
    expect(bestDeckReach({ ...BEST_DECKS.edge, cards: [...BEST_DECKS.edge.cards, "pick"] }).unreachable).toEqual(["pick"]);
  });
});

describe("P-rules: the course reads the keepsakes and the row's marks where the foes act and at the forge", () => {
  it("the forge's keepsake points: Keld's File takes one ore off an edge's raise; Keld's Old Apron raises past the ore's metal at twice the price", () => {
    const s = cloneState(fightOf("tor", ["pick", ["pick", 2], "brace"]));
    const [stone, blue] = deckOf(s, "pick");
    const priceOf = (relics: readonly string[], ore: Record<string, number>, uid: CardUid) => forgeMenu(fixture, { ...s.run, relics: relics as never }, { ore }).find((o) => o.payload === `raise:${uid}`)?.price;
    expect([priceOf([], { 2: 3 }, stone!), priceOf(["delve_file"], { 2: 3 }, stone!)]).toEqual(["3 bluesilver ore", "2 bluesilver ore"]);
    // Bluesilver ore cannot raise a bluesilver Pick, but with the Old Apron it does, at twice the price.
    expect([priceOf([], { 2: 6 }, blue!), priceOf(["delve_oldapron"], { 2: 6 }, blue!)]).toEqual([undefined, "6 bluesilver ore"]);
  });

  const reach = (marked: boolean) => {
    const s = fightOf("tor", ["wall", "brace", "brace"]);
    const wall = deckOf(s, "wall")[0]!;
    return courseIn(
      edit(s, (es, c) => {
        c.built.push({ uid: wall, card: es.run.deck[wall]!.card, tier: 1, at: 1, width: 1, health: 10, flat: false, n: 0 });
        if (marked) (c as CourseState & { row?: object }).row = { behind: [1] };
        es.enc.player.block = 0;
        course.beforeBlock!(es, c as never, { amount: 3, attack: true, flags: ["reach"], source: { src: "enemy", enemy: foeAt(s, 0) } });
      }),
    ).built.find((b) => b.uid === wall)!.health;
  };

  it("S41 (Get Behind the Wall): while its mark holds, a reach hit meets the walls; without it, it passes them", () => {
    expect([reach(false), reach(true)]).toEqual([10, 7]);
  });

  it("S40 (Sand the Blocks): while its mark holds, a foe's rime freezes nothing, and the mark is spent as Wren's turn starts", () => {
    const s = fightOf("thaw", ["brace", "brace"]);
    const rimed = (marked: boolean) =>
      edit(s, (es, c) => {
        if (marked) (c as CourseState & { row?: object }).row = { salted: true };
        course.beforeBlock!(es, c as never, { amount: 1, attack: true, flags: ["rime:2"], source: { src: "enemy", enemy: foeAt(s, 0) } });
      });
    expect([courseIn(rimed(false)).rime.n, courseIn(rimed(true)).rime.n]).toEqual([2, 0]);
    const next = edit(rimed(true), (es, c) => {
      es.enc.turn = 2;
      course.hooks.turnStart!(es, c as never);
    });
    expect((courseIn(next) as CourseState & { row?: object }).row).toBeUndefined();
  });
});

describe("P-rules: the offers as a run rolls them (LN77, B5.14-rarity-boss)", () => {
  const runOf = (n: number) => cloneState(newRun(game, { seed: seed(n), difficulty: "hard" })).run;

  it("promise 39: LN77: no offer of any fight holds a starter kind, over many rolls", () => {
    const starter = new Set<string>(game.content.starterDeck);
    for (let n = 1; n <= 40; n++)
      for (const tier of ["normal", "elite", "boss"] as const) for (const o of rollCardOffer(game, runOf(n), `offer/p-rules-${n}-${tier}` as RngKey, tier)) expect([n, tier, o.card, starter.has(o.card)]).toEqual([n, tier, o.card, false]);
  });

  it("promise 40: B5.14-rarity-boss: a boss offers rares only", () => {
    for (let n = 1; n <= 20; n++) for (const o of rollCardOffer(game, runOf(n), `offer/p-rules-boss-${n}` as RngKey, "boss")) expect([n, game.content.cards[o.card]!.rarity]).toEqual([n, "rare"]);
  });

  it("B5.14-rarity-boss: each common shown raises the next card's chance of a rare, and a rare shown sets it back to the start; promise 40", () => {
    const run = runOf(7);
    expect(run.rarePity).toBe(game.content.economy.rarePity.start);
    let rolled = 0;
    for (let i = 0; i < 30; i++) {
      const before = run.rarePity;
      const offer = rollCardOffer(game, run, `offer/p-rules-pity-${i}` as RngKey, "normal");
      const rarities = offer.map((o) => game.content.cards[o.card]!.rarity);
      // Walk the offer as core does: a common adds the step, a rare sets the chance back to the start.
      let want = before;
      for (const r of rarities) want = r === "rare" ? game.content.economy.rarePity.start : r === "common" ? want + game.content.economy.rarePity.perCommon : want;
      expect([i, run.rarePity]).toEqual([i, want]);
      rolled += rarities.length;
    }
    expect(rolled).toBeGreaterThan(0);
    expect(game.content.economy.rarePity.perCommon).toBeGreaterThan(0);
  });
});

