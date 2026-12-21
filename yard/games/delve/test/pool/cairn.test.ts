// Part P-cairn's tests (A3 r1): Landslide's throw (S23) on a fake fight (test/pool/kit.ts), and the cairn road's cards
// written. The contract seat wrote the first two failing (2026-12-12); P-cairn made each pass in
// mechanics/course/ops/stones.ts and content/pool/cairn.ts, and added its cards' own tests here (LN136, LN143, LN144:
// more than one decision, late too). A card that reads another part's op (Capstone and Read the Stones `tierPer`, Stand
// Behind the Stones `guardRise`: P-counts; Counting Stones `drawPer`: P-neutral; Heaped Cairn's `feedsAs` and Set the
// Foot's `footing`: P-counts' count) is played here with its op as that part builds it, so its test passes once the
// pool is joined.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { CAIRN_KINDS } from "../../content/pool/cairn.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { SCALES, courseScales } from "../../mechanics/course/scales.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { lit, work } from "../../mechanics/course/work.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { courseCounts } from "../../mechanics/course/counts.ts";
import type { CourseCardData, LaidCard, Tier } from "../../mechanics/types.ts";
import { courseEvents, courseIn, deckOf, edit, fightOf, fixture, raise, read, work as workIn } from "../helpers/course-fixture.ts";
import { callsOf, courseOf, dataOf, eventsOf, fakeFight, hitsBy, lay } from "../helpers/fake-port.ts";
import type { Inline } from "./kit.ts";
import { M, built, inline, laid, move, rulesWith, size, unwritten, workOnce } from "./kit.ts";

const cairn = inline("cairn", { kind: "stands", feeds: "cairn", ops: [] });

/** A kind of the pack as an inline card, under its own id, so `built` can stand it on the course. */
const kind = (key: KindKey): Inline => ({ card: kindId(key), data: KINDS[key].course });

/** The hits each foe took, in order, by foe. */
const hitsOn = (calls: Parameters<typeof callsOf>[0], foe: number): number[] => callsOf(calls, "hit").filter((h) => h.foe === foe).map((h) => h.amount);

/** The sum of a card's hits. */
const total = (calls: Parameters<typeof callsOf>[0], card: number): number => hitsBy(calls, card).reduce((a, b) => a + b, 0);

describe("P-cairn: Landslide (synthesis 12.2 S23)", () => {
  it("promise 38: S23 cairnfall: two Cairns thrown down to the discard pile, their blocks free, and every foe takes rise(2) separate hits of 2M", () => {
    const slide = move("slide", { op: "cairnfall", who: "every", size: size(2) });
    const { f, c } = workOnce([laid(3, slide, 2)], { foes: [{ hp: 999 }, { hp: 999 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(f.calls, "toppled").map((t) => t.card).sort()).toEqual([1, 2]);
    expect(c.built.filter((b) => b.card === cairn.card)).toEqual([]);
    expect(eventsOf(f.calls, "thrown")).toEqual([2]);
    for (const foe of [100, 101]) expect([foe, callsOf(f.calls, "hit").filter((h) => h.foe === foe).map((h) => h.amount)]).toEqual([foe, [2 * M(), 2 * M(), 2 * M()]]);
  });

  it("with no Cairn standing it throws nothing and hits nothing", () => {
    const { f } = workOnce([lay(1, "landslide", 0)], { foes: [{ hp: 999 }, { hp: 999 }] });
    expect([callsOf(f.calls, "toppled"), eventsOf(f.calls, "thrown"), callsOf(f.calls, "hit")]).toEqual([[], [], []]);
  });

  it("a Cairn laid to its left in the same Work is built first, counted and thrown down", () => {
    const { f, c } = workOnce([lay(1, "cairn", 0), lay(2, "landslide", 1)], { foes: [{ hp: 999 }] });
    expect(callsOf(f.calls, "toppled").map((t) => t.card)).toEqual([1]);
    // The Cairn lifts it a tier before it throws the Cairn down: one hit of 2M at bluesilver.
    expect(hitsOn(f.calls, 100)).toEqual([2 * M(2)]);
    expect(c.built).toEqual([]);
  });

  it("each hit is its own: a foe felled by one hit takes no more, and the rest still land on the foes standing", () => {
    const { f } = workOnce([lay(3, "landslide", 2)], { foes: [{ hp: 2 * M() + 1 }, { hp: 999 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect([hitsOn(f.calls, 100), hitsOn(f.calls, 101)]).toEqual([
      [2 * M(), 2 * M()],
      [2 * M(), 2 * M(), 2 * M()],
    ]);
  });

  it("it throws down a Cairn standing to its right too, which then does not fire this Work", () => {
    // A Cairn at block 4 lifts every card to its right; thrown down by Landslide at block 0, the Pick at block 5 fires
    // at its own tier, and nothing fires at block 4.
    const { f, c } = workOnce([lay(3, "landslide", 0), lay(4, "pick", 5)], { place: "hall", foes: [{ hp: 999 }], course: { built: [built(1, kind("cairn"), 4)] } });
    expect(callsOf(f.calls, "toppled").map((t) => t.card)).toEqual([1]);
    expect(callsOf(f.calls, "fired").map((x) => [x.at, x.tier])).toEqual([
      [0, 1],
      [5, 1],
    ]);
    expect(c.built).toEqual([]);
  });

  it("its words say what the Work does: the hits, their size at the card's tier, for one to four Cairns", () => {
    const def = game.content.cards[kindId("landslide")]!;
    for (const tier of [1, 2, 4] as Tier[]) {
      const counts = [1, 2, 3, 4].map((k) => {
        // Cairns that lift nothing, so it fires at its own tier.
        const course = { built: Array.from({ length: k }, (_, i) => built(i + 1, cairn, i)) };
        const { f } = workOnce([lay(9, "landslide", k, tier)], { place: "hall", foes: [{ hp: 9999 }], cards: [cairn], course });
        const hits = hitsOn(f.calls, 100);
        expect(new Set(hits)).toEqual(new Set([2 * M(tier)]));
        return hits.length;
      });
      expect(counts).toEqual([1, 3, 6, 10]);
      expect(cardText(game, def, tier)).toContain(`Every foe takes ${counts[0]} hit of ${2 * M(tier)} for one Cairn, ${counts[1]} for two, ${counts[2]} for three, ${counts[3]} for four, and more for each one after`);
    }
    expect(cardText(game, def, 1)).toContain("Throw down every Cairn on the course to the discard pile");
  });

  it("it grows with the Cairns, as Drive Home does (the routes measure reads it on the cairn road)", () => {
    for (const key of ["landslide", "drive"] as const) expect([key, courseScales(game, game.content.cards[kindId(key)]!)]).toEqual([key, [SCALES.cairn]]);
  });
});

describe("P-cairn: the cairn road's cards", () => {
  it("every card the skeleton gives P-cairn is written (content/pool/cairn.ts)", () => {
    expect(unwritten("P-cairn")).toEqual([]);
  });

  it("every Cairn kind feeds the count, and Capstone, the footing and the payloads do not stand as Cairns", () => {
    const feeds = Object.entries(CAIRN_KINDS)
      .filter(([, k]) => "feeds" in k.course && k.course.feeds === "cairn")
      .map(([key]) => key)
      .sort();
    // A4 r3 (LN467): Wedge Cairn, the bridge of the Cairns and the Cracks.
    expect(feeds).toEqual(["cairn", "guide", "heaped", "standing", "waymark", "wedgecairn"]);
  });

  it("each card that counts as a Cairn says so in its words, Heaped Cairn as two and Set the Foot for its Work (L52)", () => {
    // The count is the game's (ops/counts.ts `countOf`); the words are the course's (words.ts `courseText`), which must
    // say what the count reads: with none of this said, Set the Foot's words were "." (P-cairn, 2026-12-12).
    const text = (key: KindKey): string => cardText(game, game.content.cards[kindId(key)]!, 1) ?? "";
    const said = {
      waymark: /counts as a Cairn/i.test(text("waymark")),
      standing: /counts as a Cairn/i.test(text("standing")),
      wedgecairn: /counts as a Cairn/i.test(text("wedgecairn")),
      guide: /counts as a Cairn/i.test(text("guide")),
      heaped: /counts as two Cairns/i.test(text("heaped")),
      foot: /counts as a Cairn/i.test(text("foot")) && /Work/.test(text("foot")),
    };
    expect(said).toEqual({ waymark: true, standing: true, wedgecairn: true, guide: true, heaped: true, foot: true });
  });

  it("Waymark stands, lights every foe, and counts for Drive Home as a Cairn", () => {
    const { f, c } = workOnce([lay(1, "waymark", 0), lay(2, "drive", 1)], { foes: [{ hp: 999 }] });
    expect(c.built.map((b) => b.card)).toEqual([kindId("waymark")]);
    expect(lit(c, dataOf)).toBe(true);
    // Drive Home with one Cairn standing: 1 + rise(1) sizes of M.
    expect(total(f.calls, 2)).toBe(2 * M());
  });

  it("Standing Stone gives Guard M at every Work it stands", () => {
    const c = courseOf("fell");
    const f = fakeFight([{ hp: 999 }]);
    const r = rulesWith("fell", []);
    work(c, [lay(1, "standing", 0)], f.port, r);
    work(c, [], f.port, r);
    expect(callsOf(f.calls, "guard").map((g) => g.amount)).toEqual([M(), M()]);
  });

  // A4 r3 (2026-12-19; LN467, LN479): the bridge of the Cairns and the Cracks.
  it("Wedge Cairn stands and gives the front foe M Cracks at every Work, and only the front foe (LN467)", () => {
    const c = courseOf("fell");
    const f = fakeFight([{ hp: 999 }, { hp: 999 }]);
    const r = rulesWith("fell", []);
    work(c, [lay(1, "wedgecairn", 0)], f.port, r);
    work(c, [], f.port, r);
    expect(c.built.map((b) => [b.uid, b.at])).toEqual([[1, 0]]);
    expect(callsOf(f.calls, "pool").filter((x) => x.verb === "status").map((x) => x.args.slice(0, 3))).toEqual([[100, "cracks", M()], [100, "cracks", M()]]);
  });

  it("Wedge Cairn counts for Drive Home as a Cairn, and its words say both roads' halves", () => {
    const { f } = workOnce([lay(1, "wedgecairn", 0), lay(2, "drive", 1)], { foes: [{ hp: 999 }] });
    // Drive Home with one Cairn standing: 1 + rise(1) sizes of M.
    expect(total(f.calls, 2)).toBe(2 * M());
    expect(cardText(game, game.content.cards[kindId("wedgecairn")]!, 1)).toBe(`Stays on its block. The front foe gains ${M()} Cracks. It counts as a Cairn. Width 1.`);
  });

  it("Guide Stone makes the card after it fire twice at every Work: Drive Home after it counts it and strikes twice", () => {
    const { f } = workOnce([lay(2, "drive", 2)], { foes: [{ hp: 999 }], course: { built: [built(1, kind("cairn"), 0), built(3, kind("guide"), 1)] } });
    // Two Cairns standing (the Cairn and the Guide Stone): 1 + rise(2) = 4 sizes a fire, at the Cairn's tier up, twice.
    expect(total(f.calls, 2)).toBe(2 * 4 * M(2));
  });

  it("promise 37: Heaped Cairn counts as two Cairns and lifts only the next card", () => {
    const { f } = workOnce([lay(2, "drive", 1), lay(3, "pick", 2)], { foes: [{ hp: 9999 }], course: { built: [built(1, kind("heaped"), 0)] } });
    // Drive Home in the next block, a tier up, with two Cairns counted: 1 + rise(2) = 4 sizes at bluesilver.
    expect(total(f.calls, 2)).toBe(4 * M(2));
    expect(callsOf(f.calls, "fired").find((x) => x.card === 3)?.tier).toBe(1);
  });

  it("Set the Foot counts as a Cairn for the Work it is laid in, to its right, and stands nowhere after it; promise 25; promise 37", () => {
    const { f, c } = workOnce([lay(1, "foot", 0), lay(2, "drive", 1)], { foes: [{ hp: 999 }] });
    expect(total(f.calls, 2)).toBe(2 * M());
    expect(c.built).toEqual([]);
  });

  it("Capstone lifts every card to its right a tier for each Cairn standing, and is no Cairn itself", () => {
    const row: LaidCard[] = [lay(3, "capstone", 2), lay(4, "drive", 3)];
    const { f } = workOnce(row, { foes: [{ hp: 9999 }], course: { built: [built(1, kind("cairn"), 0), built(2, kind("cairn"), 1)] } });
    // Two Cairns lift it two tiers and Capstone two more, to roots-metal +1, with two Cairns counted (not three).
    expect(total(f.calls, 4)).toBe((1 + 3) * magnitudeAt(COURSE_TUNING, 5));
  });

  it("Read the Stones lifts every card to its right a tier, and the next card a tier more for each Cairn standing", () => {
    const { f } = workOnce([lay(2, "readstones", 1), lay(3, "pick", 2)], { foes: [{ hp: 999 }], course: { built: [built(1, kind("cairn"), 0)] } });
    // One Cairn: a tier from the Cairn, a tier from Read the Stones for the Cairn, and (A6 r1, 2026-12-21; LN749) its own
    // tier to every card to its right.
    expect(callsOf(f.calls, "fired").find((x) => x.card === 3)?.tier).toBe(4);
  });

  it("Stand Behind the Stones gives Guard M times one and the rise of the Cairns standing", () => {
    const { f } = workOnce([lay(3, "behindstones", 2)], { foes: [{ hp: 999 }], course: { built: [built(1, kind("cairn"), 0), built(2, kind("cairn"), 1)] } });
    // Two Cairns lift it to lake-iron: M 12, times 1 + rise(2).
    expect(callsOf(f.calls, "guard").map((g) => g.amount)).toEqual([4 * M(3)]);
  });

  it("Counting Stones draws a card more next turn for each Cairn standing", () => {
    const { f } = workOnce([lay(4, "counting", 3)], { foes: [{ hp: 999 }], course: { built: [built(1, kind("cairn"), 0), built(2, kind("cairn"), 1), built(3, kind("standing"), 2)] } });
    expect(callsOf(f.calls, "pool").filter((p) => p.verb === "drawNext").map((p) => p.args)).toEqual([[3]]);
  });
});

describe("P-cairn: the road holds more than one decision, late too (LN136, LN137, LN143, LN144)", () => {
  it("Drive Home laid before Landslide counts the Cairns; laid after it counts none: the order is the player's", () => {
    const stand = () => ({ built: [built(1, kind("cairn"), 0), built(2, kind("cairn"), 3)] });
    const before = workOnce([lay(3, "drive", 1), lay(4, "landslide", 2)], { foes: [{ hp: 9999 }], course: stand() });
    const after = workOnce([lay(4, "landslide", 1), lay(3, "drive", 2)], { foes: [{ hp: 9999 }], course: stand() });
    // The Cairn at block 0 lifts both a tier; Drive Home counts two Cairns before the throw and none after it.
    expect([total(before.f.calls, 3), total(after.f.calls, 3)]).toEqual([(1 + 3) * M(2), 1 * M(2)]);
    expect([total(before.f.calls, 4), total(after.f.calls, 4)]).toEqual([3 * 2 * M(2), 3 * 2 * M(2)]);
  });

  it("with three Cairns standing, Landslide spends them for more on every foe now, where Drive Home keeps them for the Works after", () => {
    const stand = () => ({ built: [built(1, kind("cairn"), 0), built(2, kind("cairn"), 1), built(3, kind("cairn"), 2)] });
    const foes = [{ hp: 9999 }, { hp: 9999 }, { hp: 9999 }];
    const drive = workOnce([lay(4, "drive", 3)], { place: "hall", foes, course: stand() });
    const slide = workOnce([lay(4, "landslide", 3)], { place: "hall", foes, course: stand() });
    const dealt = (calls: Parameters<typeof callsOf>[0]) => callsOf(calls, "hit").reduce((a, h) => a + h.amount, 0);
    expect(dealt(slide.f.calls)).toBeGreaterThan(dealt(drive.f.calls));
    expect([drive.c.built.length, slide.c.built.length]).toEqual([3, 0]);
  });
});

// ---- through the engine, and in the searching player's hands (P6: a card is done when a player fires it) ----------

/**
 * A fixture fight with `stands` standing on blocks 0, 1, ... (as the Work leaves them: each card in the exhausted
 * pile), `hand` in hand and the rest of the deck unseen. The deck lists first the copies that stand or are in hand.
 */
function position(key: string, deck: readonly KindKey[], stands: readonly KindKey[], hand: readonly KindKey[], g: Game = fixture): GameState {
  return edit(
    fightOf(key, deck, { game: g }),
    (es, c) => {
      const used = new Set<CardUid>();
      const take = (k: KindKey): CardUid => {
        const u = (Object.keys(es.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b).find((x) => es.run.deck[x]!.card === kindId(k) && !used.has(x));
        if (u === undefined) throw new Error(`no ${k} left in the deck`);
        used.add(u);
        return u;
      };
      const p = es.enc.piles;
      const all = Object.keys(es.run.deck).map(Number) as CardUid[];
      p.hand = [];
      p.window = [];
      p.unseen = [];
      p.discard = [];
      p.exhausted = [];
      c.built = [];
      stands.forEach((k, at) => raise(es, c, take(k), at));
      for (const k of hand) p.hand.push({ uid: take(k), paired: false });
      for (const u of all) if (!used.has(u)) p.unseen.push(u);
    },
    g,
  );
}

/** The searching player's row on a position, as the kinds it lays, left to right. */
function searched(g: Game, s: GameState): string[] {
  const player = makeBot(g, { bot: "t2" });
  player.reset();
  const key = player.decide(observe(g, s), publicModel(g, s)).key.replace(/^endTurn:/, "");
  return key.split(",").filter((x) => x !== "").map((x) => s.run.deck[Number(x.split("@")[0]) as CardUid]!.card.replace(/^delve_/, ""));
}

describe("P-cairn: Landslide in the engine and in the searching player's hands (P6)", () => {
  it("in the engine, the Cairns it throws down go to the discard pile, their blocks free, and its hits land", () => {
    const deck: KindKey[] = ["cairn", "cairn", "landslide", "pick", "brace", "brace", "chisel", "mattock"];
    const s = position("tor", deck, ["cairn", "cairn"], ["landslide"]);
    const [slide] = deckOf(s, "landslide");
    const before = read(s).enc.enemies[0]!.hp;
    const { state, events } = workIn(s, `${slide}@2`);
    expect(courseEvents(events)).toContain("thrown:2");
    expect(courseIn(state).built).toEqual([]);
    // Thrown down to the discard pile, so back in the deck's cycle (the next turn's draw may have shuffled them in),
    // and no longer in the exhausted pile where a card waits while it stands.
    const piles = read(state).enc.piles;
    const cycling = new Set<number>([...piles.discard, ...piles.unseen, ...piles.hand.map((h) => h.uid)]);
    expect(deckOf(s, "cairn").map((u) => [u, cycling.has(u), piles.exhausted.includes(u)])).toEqual(deckOf(s, "cairn").map((u) => [u, true, false]));
    // Two Cairns lift it to lake-iron (M 12): rise(2) = 3 hits of 2M.
    expect(before - read(state).enc.enemies[0]!.hp).toBe(3 * 2 * M(3));
  });

  it("the searching player throws the Cairns down when Landslide fells a full room that Drive Home cannot", () => {
    const deck: KindKey[] = ["cairn", "cairn", "landslide", "drive", "pick", "brace", "brace", "chisel", "mattock", "wall"];
    const s = position("noon", deck, ["cairn", "cairn"], ["landslide", "drive", "pick", "brace"]);
    expect(searched(fixture, s)).toContain("landslide");
  }, 60_000);
});

// A4 r2 integrator (2026-12-19; LN443, the band content.counts-explained): the Cairns' count said every Cairn lifts the
// cards to its right, and Waymark, Standing Stone, Guide Stone and Heaped Cairn are counted with them and lift nothing
// there; it left out the Guard they give, which play shows most (Standing Stone; Stand Behind the Stones).
describe("A4 r2: the Cairns' count says what the stones it counts do", () => {
  const cairns = courseCounts().find((c) => c.id === "cairns")!;
  it("it claims no lift for every stone it counts, since some lift nothing to their right", () => {
    const quiet = Object.values(CAIRN_KINDS).map((k): CourseCardData => k.course).filter((d) => d.feeds === "cairn" && !d.ops.some((op) => op.op === "tier" && op.at === "right"));
    expect(quiet.length).toBeGreaterThan(0);
    expect(cairns.says).not.toMatch(/lifts the cards to its right/);
  });
  it("it says the Guard the Cairns give, and claims it", () => {
    expect(cairns.says).toMatch(/Guard/);
    expect(cairns.claims.does.map((d) => d.move)).toContain("guards");
  });
});
