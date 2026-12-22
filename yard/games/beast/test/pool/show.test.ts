// P-show's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-4-p-show.md): the contract's checks of the part
// (its cards at the skeleton's shape, each word played and said, Running Commentary's rule and words, the route's spike),
// then a played example of each Show word on a fake room, On Camera's count, each card's words as the cage renders them,
// what each word is worth, and the words played through the engine.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid } from "../../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../../packages/core/src/index.ts";
import { TARGETS } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { cageCounts } from "../../mechanics/cage/counts.ts";
import { famOf, trophyRule } from "../../mechanics/cage/ops/index.ts";
import { COMMENTARY, ON_CAMERA_RULE, onCameraOf } from "../../mechanics/cage/ops/show.ts";
import { SHOW_KINDS } from "../../mechanics/cage/pool/show.ts";
import { applyCardEv, endOfTurn, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageCardWorth, cageValue } from "../../mechanics/cage/value.ts";
import { cageCardText } from "../../mechanics/cage/words.ts";
import type { CardInfo } from "../../mechanics/types.ts";
import { cageIn, deckOf, edit, endTurn, fightOf, fixture, inHand, play, read, thingAt, toHand } from "../helpers/cage-fixture.ts";
import { countRefs, movesOf, readCount, withCount } from "../../../../packages/sim/src/counts.ts";
import type { Room, RoomOpts, ThingSpec } from "../helpers/fake-room.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import { cardFaults, plays, says, spikeFaults, trophyRuleFaults, wordsOf } from "./kit.ts";

/** A number on a kind's face: the `n` of its first `word`. */
function num(k: KindKey, tier: "base" | "upgraded", word: string): number {
  for (const o of KINDS[k][tier].ops) if ("cage" in o && o.cage === word) return o.n;
  throw new Error(`${k} says no ${word} at its ${tier} face`);
}
const loudOf = (k: KindKey, tier: "base" | "upgraded" = "base"): number => KINDS[k][tier].loud;
const TIERS = ["base", "upgraded"] as const;

/** The card a fake room's port is made for: a card's Fright pays On Camera, a Fright with no card does not. */
const A_CARD: CardInfo = { uid: 99, kind: "beast_surprise", usedUp: false, aimed: true };

/** A fake room whose port is made for a card, with the Show's state made as a fight's `init` makes it (his Hype as it began). */
function room(specs: readonly ThingSpec[], opts: RoomOpts = {}): Room {
  const r = fakeRoom(specs, { card: A_CARD, ...opts });
  famOf(r.s, "show").before = r.s.hype;
  return r;
}
const showOf = (r: Room) => famOf(r.s, "show");
/** The family's own events, as "ev:n". */
const ownEvents = (r: Room): string[] => r.events.filter((e) => e.ev.startsWith("show:")).map((e) => `${e.ev}:${e.n}`);
/** Hype a play gave. */
function hypeOf(r: Room, f: () => void): number {
  const h = r.s.hype;
  f();
  return r.s.hype - h;
}
/** A big-nerved thing that no card here runs into the cage. */
const BIG: ThingSpec = { nerve: 200, push: 3 };

describe("P-show", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-show")).toEqual([]);
  });

  for (const w of wordsOf("P-show")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-show")).toEqual([]);
  });

  it("its route's spike is in the pack (L124)", () => {
    expect(spikeFaults("show")).toEqual([]);
  });
});

describe("On Camera: each card whose Fright or Loud reaches it gives Hype, one for each On Camera (the fixer's F1)", () => {
  it("two Thumbnail Faces on one thing give Hype 2 for one card, and a card that reaches it twice pays once", () => {
    const r = room([BIG]);
    // Its scare lands before it is On Camera; its own Loud reaches it after, and pays.
    expect(hypeOf(r, () => playKind(r, "thumbnail", 1))).toBe(num("thumbnail", "base", "onCamera"));
    expect(onCameraOf(r.s, 1)).toBe(1);
    playKind(r, "thumbnail", 1);
    expect(onCameraOf(r.s, 1)).toBe(2);
    // Surprise!'s scare and its Loud both reach it: one payment, of 2.
    expect(hypeOf(r, () => playKind(r, "surprise", 1))).toBe(2);
    expect(ownEvents(r).filter((e) => e.startsWith("show:camera"))).toEqual(["show:camera:1", "show:camera:1", "show:camera:2"]);
  });

  // A3 r2 referee (G3): it read Hype as Fright, and so held The Unboxing's whole act. It reads Hype as Block, kept: the
  // Hype its floor is paid as it reaches an On Camera thing is in it.
  it("Thumbnail Face gains 1 Block for each Hype, the Hype kept, the Hype its own scare is paid in it", () => {
    for (const tier of TIERS) {
      const r = room([BIG]);
      r.s.hype = 3;
      showOf(r).cam["1"] = 2;
      const hype = hypeOf(r, () => playKind(r, "thumbnail", 1, undefined, tier));
      expect([tier, r.fright(1), hype, r.hero.block, onCameraOf(r.s, 1)]).toEqual([tier, num("thumbnail", tier, "scare") + loudOf("thumbnail", tier), 2, (3 + 2) * num("thumbnail", tier, "blockByHype"), 2 + num("thumbnail", tier, "onCamera")]);
    }
  });

  it("no card of the pool holds a reader's whole act, numbers removed: Thumbnail Face no longer holds The Unboxing's", () => {
    const SAYS_NOTHING = new Set(["aimed", "loud", "dared"]);
    const words = (k: KindKey, tier: "base" | "upgraded"): Set<string> => new Set(KINDS[k][tier].ops.map((o) => ("cage" in o ? (o.cage as string) : Object.keys(o)[0]!)).filter((w) => !SAYS_NOTHING.has(w)));
    const keys = Object.keys(KINDS) as KindKey[];
    const held: string[] = [];
    for (const tier of TIERS)
      for (const a of keys) {
        const reader = words(a, tier);
        if (![...reader].some((w) => /By/.test(w))) continue;
        for (const b of keys) if (a !== b && [...reader].every((w) => words(b, tier).has(w))) held.push(`${tier}: ${KINDS[a].name} in ${KINDS[b].name}`);
      }
    // 2026-12-22 (the cards round): Short Circuit's better face leaves the Starstruck on, so its words stand in Selfie's.
    // Their jobs are apart by number: Selfie makes the count, quietly, and Short Circuit is paid twice as much for it.
    expect(held).toEqual(["upgraded: Short Circuit in Selfie"]);
    expect(num("short_circuit", "upgraded", "scareByStar")).toBeGreaterThanOrEqual(2 * num("selfie", "upgraded", "scareByStar"));
  });

  it("the Hype comes as it reaches, so a reader later in the same card reads it", () => {
    const r = room([BIG]);
    showOf(r).cam["1"] = 3;
    // The Unboxing's floor reaches it first: its reader then reads the 3 Hype it paid.
    playKind(r, "unboxing", 1);
    expect(r.fright(1)).toBe(num("unboxing", "base", "scare") + 3 * num("unboxing", "base", "scareByHype") + loudOf("unboxing"));
  });

  it("only a card's Fright pays: Fright that names no card gives nothing", () => {
    const r = fakeRoom([BIG]);
    famOf(r.s, "show").cam["1"] = 2;
    // A port made for no card (the turn's start and end, an enemy's word), as a family's point frightens with one.
    expect(hypeOf(r, () => applyCardEv(r.s, r.port, "scare", 5, 1, r.ctx))).toBe(0);
    expect(r.fright(1)).toBe(5);
  });

  for (const tier of TIERS) {
    it(`Like and Subscribe puts every loose thing On Camera, and its own Loud pays for each (${tier})`, () => {
      const r = room([BIG, BIG, { nerve: 8, push: 3, fright: 8 }], { inside: [3] });
      const floor = tier === "base" ? 0 : num("like_sub", "upgraded", "hype");
      expect(hypeOf(r, () => playKind(r, "like_sub", null, undefined, tier))).toBe(floor + 2);
      expect([onCameraOf(r.s, 1), onCameraOf(r.s, 2), onCameraOf(r.s, 3)]).toEqual([1, 1, 0]);
    });
  }

  it("a door that shuts on a thing ends its On Camera", () => {
    const r = room([{ nerve: 8, push: 2 }, BIG]);
    playKind(r, "thumbnail", 1);
    playKind(r, "surprise", 1);
    expect(r.s.inCage).toEqual([1]);
    r.s.bars = 30;
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.caged).toEqual([[1]]);
    expect(showOf(r).cam).toEqual({});
  });
});

describe("Live Stream: Hype at each turn's start for each On Camera on a loose thing", () => {
  it("pays n for each On Camera on a loose thing, none for one in the cage, and a second copy adds its n (F4)", () => {
    const r = room([BIG, BIG, { nerve: 8, push: 3, fright: 8 }], { inside: [3] });
    showOf(r).cam["1"] = 2;
    showOf(r).cam["3"] = 5;
    playKind(r, "live_stream");
    expect(hypeOf(r, () => turnStartRules(r.s, r.port, r.ctx, 2))).toBe(num("live_stream", "base", "stream") * 2);
    playKind(r, "live_stream", null, undefined, "upgraded");
    expect(hypeOf(r, () => turnStartRules(r.s, r.port, r.ctx, 3))).toBe((num("live_stream", "base", "stream") + num("live_stream", "upgraded", "stream")) * 2);
    expect(ownEvents(r)).toContain("show:stream:4");
  });

  it("is worth nothing at a turn's start with nothing On Camera, and says nothing", () => {
    const r = room([BIG]);
    playKind(r, "live_stream");
    expect(hypeOf(r, () => turnStartRules(r.s, r.port, r.ctx, 2))).toBe(0);
    expect(ownEvents(r).filter((e) => e.startsWith("show:stream"))).toEqual([]);
  });
});

// A3 r2 (judge-bold B18): all the big noise, and it stays in the hand until the loud turn (it read half, and was played
// on the quiet turn for its floor: content.dud-census, +0.00).
describe("Going Live: the big noise this turn as Hype, and it waits in the hand", () => {
  for (const tier of TIERS) {
    it(`gives its floor and ${tier === "base" ? "all" : "one and a half times"} the big noise, rounded down (${tier})`, () => {
      const r = room([BIG], { s: { noise: 9 } });
      expect(hypeOf(r, () => playKind(r, "going_live", null, undefined, tier))).toBe(num("going_live", tier, "hype") + (tier === "base" ? 9 : 13));
    });
  }
  it("stays in the hand as the turn ends where it is not played (core pocket)", () => {
    const def = game.content.cards[kindId("going_live")]!;
    if (def.type === "junk") throw new Error("Going Live is a card of the pack");
    expect([def.base.keywords.includes("pocket"), def.upgraded.keywords.includes("pocket")]).toEqual([true, true]);
  });
});

describe("The Front Row: at each turn's start, all the Hype spent for Block (B10)", () => {
  it("spends all the Hype for 1 Block each; a second copy doubles the Block and spends the Hype once (F4)", () => {
    const r = room([BIG]);
    playKind(r, "front_row");
    r.s.hype = 10;
    const b0 = r.hero.block;
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect([r.hero.block - b0, r.s.hype]).toEqual([10 * num("front_row", "base", "hypeBlock"), 0]);
    playKind(r, "front_row");
    r.s.hype = 10;
    const b1 = r.hero.block;
    turnStartRules(r.s, r.port, r.ctx, 3);
    expect([r.hero.block - b1, r.s.hype]).toEqual([20 * num("front_row", "base", "hypeBlock"), 0]);
  });

  it("spends before Live Stream pays, so the stream's Hype is his to use this turn", () => {
    const r = room([BIG]);
    showOf(r).cam["1"] = 3;
    playKind(r, "front_row");
    playKind(r, "live_stream");
    r.s.hype = 7;
    const b0 = r.hero.block;
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect([r.hero.block - b0, r.s.hype]).toEqual([7, 3]);
  });

  it("under Confetti Cannon spends half, and with no Hype does nothing and says nothing", () => {
    const r = room([BIG], { ctx: ctxOf({}, ["confetti"]) });
    playKind(r, "front_row");
    r.s.hype = 9;
    const b0 = r.hero.block;
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect([r.hero.block - b0, r.s.hype]).toEqual([4, 5]);
    r.s.hype = 0;
    const said = r.events.length;
    turnStartRules(r.s, r.port, r.ctx, 3);
    expect(r.events.slice(said).filter((e) => e.ev === "idle" || e.ev.startsWith("show:"))).toEqual([]);
  });
});

describe("Superfan: each card that gives Hype is Loud 1 more for each Hype it gives", () => {
  it("lifts a Hype card's Loud by the Hype it gave, leaves another as printed, and a second copy adds its n (F4)", () => {
    const r = room([BIG]);
    // Superfan's own floor is Hype it gives as its power goes down.
    playKind(r, "superfan");
    const own = num("superfan", "base", "hype");
    expect(r.fright(1)).toBe(loudOf("superfan") + own);
    let f = r.fright(1);
    playKind(r, "hype_man");
    expect(r.fright(1) - f).toBe(loudOf("hype_man") + num("hype_man", "base", "hype"));
    f = r.fright(1);
    playKind(r, "surprise", 1);
    expect(r.fright(1) - f).toBe(num("surprise", "base", "scare") + loudOf("surprise"));
    playKind(r, "superfan");
    f = r.fright(1);
    playKind(r, "wait_for_it");
    expect(r.fright(1) - f).toBe(2 * num("wait_for_it", "base", "hype"));
    expect(ownEvents(r)).toContain(`show:fan:${2 * num("wait_for_it", "base", "hype")}`);
  });

  it("reads the Hype a card gave by its own operations, On Camera's among them", () => {
    const r = room([BIG]);
    playKind(r, "superfan");
    showOf(r).cam["1"] = 4;
    const f = r.fright(1);
    playKind(r, "surprise", 1);
    expect(r.fright(1) - f).toBe(num("surprise", "base", "scare") + loudOf("surprise") + 4);
  });
});

describe("Premiere Night: all the Hype on one thing", () => {
  for (const tier of TIERS) {
    it(`spends all the Hype, ${tier === "base" ? 6 : 8} Fright on its thing for each Hype spent (${tier})`, () => {
      const r = room([BIG, BIG], { s: { hype: 5 } });
      playKind(r, "premiere", 1, undefined, tier);
      expect([r.fright(1), r.fright(2), r.s.hype]).toEqual([5 * num("premiere", tier, "premiere") + loudOf("premiere", tier), loudOf("premiere", tier), 0]);
    });
  }

  it("is not used up (the fixer's F1): the Hype it spends is its limit", () => {
    const def = game.content.cards[kindId("premiere")]!;
    expect(def.type !== "junk" && [...def.base.keywords, ...def.upgraded.keywords]).toEqual([]);
  });

  it("with no Hype lands its Loud alone and says why", () => {
    const r = room([BIG]);
    playKind(r, "premiere", 1);
    expect(r.fright(1)).toBe(loudOf("premiere"));
    expect(r.said("idle").length).toBe(1);
  });

  it("under Confetti Cannon reads the half it spends", () => {
    const r = room([BIG], { s: { hype: 5 }, ctx: ctxOf({}, ["confetti"]) });
    playKind(r, "premiere", 1);
    expect([r.fright(1), r.s.hype]).toEqual([2 * num("premiere", "base", "premiere") + loudOf("premiere"), 3]);
  });
});

describe("Running Commentary (boss trophy): a card that gave Hype and frightened draws a card; its Hype cards are Loud 2 more", () => {
  const held = ctxOf({}, ["commentary"]);

  it("a Hype card frightens and draws a card after it, Loud 2 more; a card that gives no Hype does neither", () => {
    const r = room([BIG], { ctx: held });
    const hand = r.hero.hand;
    playKind(r, "hype_man");
    expect([r.fright(1), r.hero.hand - hand]).toEqual([loudOf("hype_man") + COMMENTARY.loud, COMMENTARY.draw]);
    playKind(r, "surprise", 1);
    expect([r.fright(1), r.hero.hand - hand]).toEqual([loudOf("hype_man") + COMMENTARY.loud + num("surprise", "base", "scare") + loudOf("surprise"), COMMENTARY.draw]);
    // A quiet Hype card is Loud 2, so it frightens, and draws.
    playKind(r, "wait_for_it");
    expect(r.hero.hand - hand).toBe(2 * COMMENTARY.draw);
    expect(ownEvents(r)).toEqual(["show:price:2", "show:drew:1", "show:price:2", "show:drew:1"]);
  });

  it("a Hype card whose noise reaches nothing draws nothing", () => {
    const r = room([{ nerve: 8, push: 3, fright: 8 }], { inside: [1], ctx: ctxOf({}, ["commentary", "earplugs"]) });
    const hand = r.hero.hand;
    playKind(r, "hype_man");
    expect(r.hero.hand).toBe(hand);
  });

  it("is worded from its numbers, and worth more than nothing to a run", () => {
    const rule = trophyRule("commentary")!;
    expect(rule.by.part).toBe("P-show");
    expect(rule.text(game)).toBe("Each card that gives Hype and frightens a thing draws you a card after it. Price: each card that gives Hype is Loud 2 more.");
    expect(rule.worth(game)).toBeGreaterThan(0);
  });
});

describe("the Show's bookkeeping", () => {
  it("a card that does nothing leaves the cage as it found it (index.ts spentForNothing compares the two)", () => {
    const r = room([BIG], { s: { hype: 4 } });
    showOf(r).cam["1"] = 2;
    showOf(r).stream = 1;
    const before = JSON.stringify(r.s.fam?.show);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(JSON.stringify(r.s.fam?.show)).toBe(before);
  });
});

// ---- On Camera's count ------------------------------------------------------------------------------------------------

describe("On Camera's count on the screen (LN172, LN229)", () => {
  const def = cageCounts().find((c) => c.id === "onCamera")!;

  it("is declared on each thing, in the show's mechanic, with the fixer's sentence", () => {
    expect([def.name, def.on, def.mechanic]).toEqual(["On Camera", "foe", "the show"]);
    // A3 r2 (judge-true-text TT-7): its makers named from the pack. A3 r2 (content.counts-explained): Thumbnail Face reads
    // Hype, so On Camera's Hype lands in a deck of its makers, and its sentence and claims say so; the referee's G3: as
    // Block, so the claim is Block's.
    expect(def.says).toBe("Thumbnail Face and Like and Subscribe put it On Camera. Every card that reaches it gives me Hype, one for each, and my cards that read Hype turn it into Fright or Block.");
    // A4 r2: and a foe's health, the move play shows most past the Hype, as "into Fright" says.
    expect(def.claims.does).toEqual([{ move: "count", when: "card" }, { move: "hurts", when: "card" }, { move: "guards", when: "card" }]);
  });

  it("reads each thing's On Camera and sets it as a card would", () => {
    let s = fightOf("moths", ["surprise", "surprise", "surprise", "surprise", "surprise"]);
    const [a, b] = [thingAt(s, 0), thingAt(s, 1)];
    s = edit(s, (es, c) => def.set(es, c as never, 3, a));
    expect(def.read(read(s), cageIn(s) as never)).toEqual({ [a]: 3, [b]: 0 });
    s = edit(s, (es, c) => def.set(es, c as never, 0, a));
    expect(def.read(read(s), cageIn(s) as never)).toEqual({ [a]: 0, [b]: 0 });
  });

  // A3 r1's integrator: read only where it stood above 0, the sim set and compared it on no thing before a card made it,
  // so content.counts-explained found "no card of the pool makes it" (P-crowd's report: Special Guest's fault, the same).
  it("the sim sets it on every thing and sees Thumbnail Face raise it, as the measures read a count", () => {
    let s = fightOf("moths", ["thumbnail", "surprise", "surprise", "duck", "put_up_bars"]);
    const ref = countRefs(fixture).find((c) => c.key === "cage.onCamera")!;
    const [a, b] = [thingAt(s, 0), thingAt(s, 1)];
    expect(readCount(fixture, withCount(fixture, s, ref, 2), ref)).toEqual({ [a]: 2, [b]: 2 });
    s = edit(s, (es) => toHand(es, deckOf(s, "thumbnail")[0]!));
    expect(readCount(fixture, s, ref)).toEqual({ [a]: 0, [b]: 0 });
    s = play(s, inHand(s, "thumbnail")[0]!, a).state;
    expect(readCount(fixture, s, ref)).toEqual({ [a]: 1, [b]: 0 });
  });

  // A4 r2 (content.counts-explained, LN172): the sentence says its Hype turns into Fright or Block, and its claims said
  // Block alone while play showed a foe's health most. Each move it claims shows on a fixture fight, taken away: The
  // Unboxing on the Eyes On Camera 2 frightens by the Hype it gives (a foe's health, and Hype moves); Thumbnail Face's
  // Block reads it (Block).
  for (const [k, move] of [["unboxing", "hurts"], ["unboxing", "count"], ["thumbnail", "guards"]] as const)
    it(`what its sentence says shows when it is taken away: ${KINDS[k].name}, ${move}`, () => {
      const s0 = fightOf("eyes", [k, "surprise", "surprise", "surprise", "surprise"]);
      const eyes = thingAt(s0, 0);
      const s = edit(edit(s0, (es) => toHand(es, deckOf(s0, k)[0]!)), (es, c) => def.set(es, c as never, 2, eyes));
      const ref = countRefs(fixture).find((c) => c.key === "cage.onCamera")!;
      const l = legalAction(fixture, s, `play:${inHand(s, k)[0]}:e${eyes}`)!;
      const a = step(fixture, s, l.action, { events: true });
      const b = step(fixture, withCount(fixture, s, ref, 0), l.action, { events: true });
      if (!a.ok || !b.ok) throw new Error(`${k} was refused`);
      const moves = movesOf(fixture, l.action, { ok: true, state: a.state, events: a.events }, { ok: true, state: b.state, events: b.events }, countRefs(fixture), ref);
      expect(def.claims.does).toContainEqual({ move, when: "card" });
      expect(moves).toContainEqual(expect.objectContaining({ move, when: "card" }));
    });
});

// ---- the words ----------------------------------------------------------------------------------------------------

describe("the Show's words, as the cage renders them", () => {
  const text = (k: KindKey, tier = 0): string => cageCardText(game, game.content.cards[kindId(k)]!, tier)!;

  it("say each new word as it plays", () => {
    // A3 r2: it reads Hype too, so a deck of On Camera's makers holds a reader of what On Camera makes; the referee's G3:
    // as Block, not as The Unboxing's Fright.
    expect(text("thumbnail")).toBe(`Frighten a thing 5. Gain 1 Block for each Hype. Put it On Camera: ${ON_CAMERA_RULE}. Loud 1.`);
    expect(text("like_sub")).toBe("Put every loose thing On Camera: each card whose Fright or Loud reaches one gives you 1 Hype for each On Camera on it. Loud 2.");
    expect(text("live_stream")).toBe("For the rest of the fight, at each turn's start, gain 1 Hype for each On Camera on a loose thing. Gain 2 Hype. Used up. Loud 1.");
    // A3 r2 (page.look-alike): its floor and its reader one clause, so it does not open "Gain # Hype." as the Hype cards that do not stay do.
    expect(text("going_live")).toBe("Gain 1 Hype, and Hype equal to all the big noise this turn. Draw a card. Not played, it stays in your hand as your turn ends. Quiet.");
    expect(text("front_row")).toBe("For the rest of the fight, at each turn's start, spend all your Hype: gain 1 Block for each Hype spent. Used up. Loud 2.");
    expect(text("superfan")).toBe("For the rest of the fight, each card that gives Hype is Loud 1 more for each Hype it gives. Gain 2 Hype. Used up. Loud 2.");
    expect(text("premiere")).toBe("Spend all your Hype: frighten a thing 6 for each Hype spent. Loud 3.");
  });

  it("every Show card is within a card's words at both faces (cards.words)", () => {
    const over = (Object.keys(SHOW_KINDS) as KindKey[]).flatMap((k) => [0, 1].map((t) => [k, t, text(k, t).split(/\s+/).length] as const)).filter(([, , n]) => n > TARGETS["cards.words"].value);
    expect(over).toEqual([]);
  });
});

// ---- the worth ----------------------------------------------------------------------------------------------------

describe("what the Show's new cards and state are worth", () => {
  const NEW: readonly KindKey[] = ["shout_out", "thumbnail", "like_sub", "going_live", "live_stream", "front_row", "superfan", "premiere"];

  it("each new card is worth more than nothing in a play, at both faces", () => {
    for (const k of NEW) for (const up of [false, true]) expect(cageCardWorth(game, kindId(k), up), `${k} ${up}`).toBeGreaterThan(0);
  });

  it("On Camera on a loose thing and the powers down are worth something at a search's leaf", () => {
    const s = fightOf("moths", ["surprise", "surprise", "surprise", "surprise", "surprise"]);
    const bare = cageValue(read(s), cageIn(s), 1);
    const a = thingAt(s, 0);
    const camera = edit(s, (_es, c) => void (famOf(c, "show").cam[String(a)] = 2));
    expect(cageValue(read(camera), cageIn(camera), 1)).toBeGreaterThan(bare);
    const powers = edit(s, (_es, c) => {
      const st = famOf(c, "show");
      st.front = 1;
      st.fan = 1;
      c.hype = 5;
    });
    const hyped = edit(s, (_es, c) => void (c.hype = 5));
    expect(cageValue(read(powers), cageIn(powers), 1)).toBeGreaterThan(cageValue(read(hyped), cageIn(hyped), 1));
  });
});

// ---- through the engine -------------------------------------------------------------------------------------------

describe("the Show's words played through the engine (the fixture's game)", () => {
  /** A fight with these cards in the opening hand. */
  function opening(key: string, deck: readonly KindKey[], trophies: readonly ("commentary" | "confetti")[] = []) {
    let s = fightOf(key, deck, { trophies });
    s = edit(s, (es) => {
      for (const uid of Object.keys(s.run.deck).map(Number) as CardUid[]) toHand(es, uid);
    });
    return s;
  }

  it("Thumbnail Face, then Surprise! on the same thing: the Surprise! gives Hype through the real port", () => {
    let s = opening("eyes_alone", ["thumbnail", "surprise"]);
    const eyes = thingAt(s, 0) as EnemyUid;
    s = play(s, inHand(s, "thumbnail")[0]!, eyes).state;
    expect(cageIn(s).hype).toBe(1);
    s = play(s, inHand(s, "surprise")[0]!, eyes).state;
    expect(cageIn(s).hype).toBe(2);
  });

  it("The Front Row's Block comes at the next turn's start and lasts that turn", () => {
    let s = opening("eyes_alone", ["front_row", "hype_man"]);
    s = play(s, inHand(s, "front_row")[0]!).state;
    s = play(s, inHand(s, "hype_man")[0]!).state;
    const hype = cageIn(s).hype;
    expect(hype).toBe(num("hype_man", "base", "hype"));
    s = endTurn(s, "press").state;
    expect(s.screen.screen).toBe("encounter");
    if (s.screen.screen !== "encounter") return;
    expect([s.screen.enc.player.block, cageIn(s).hype]).toEqual([hype, 0]);
  });

  it("Running Commentary draws a card after a Hype card that frightens", () => {
    let s = opening("eyes_alone", ["hype_man", "surprise", "surprise", "surprise", "surprise", "surprise"], ["commentary"]);
    s = edit(s, (es) => {
      // Leave one card on the draw pile for it to draw.
      const p = es.enc.piles;
      const last = p.hand.pop()!;
      p.unseen.push(last.uid);
    });
    const hand = read(s).enc.piles.hand.length;
    s = play(s, inHand(s, "hype_man")[0]!).state;
    // Hype Man left the hand and one card came in after it.
    expect([read(s).enc.piles.hand.length, read(s).enc.piles.unseen.length]).toEqual([hand, 0]);
  });
});
