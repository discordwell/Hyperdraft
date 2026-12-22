// What a laid card shows of the Work as laid (2026-12-22): the Guard it gives with what lies beside it, the count it
// reads, a card that acts after this Work, and Glowworm Jar's lights beside the course. Every number is read off the
// preview, so each is held against the fight's own turn end.

import { describe, expect, it } from "vitest";
import type { CaseId, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState, Place } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { besideWords, digWords, idleSaid, idleWords, laidWords, rowFace } from "../course.tsx";
import type { DelveObs, Laid } from "../shape.tsx";
import { besideOf, digFires, faceLine, faceOf, marksOf } from "../table.tsx";
import { cardData } from "../../mechanics/course/data.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { turnOf } from "../turn.tsx";

type Row = readonly (readonly [KindKey, number, number?])[];

/** The meadow's first fight with the row's cards in the hand, its foes made to stand; `row` is a card, its block from 0 and its tier. */
function laid(row: Row, change: (c: CourseState, s: GameState) => void = () => undefined, caseId: string = fightId(1)): { readonly o: DelveObs; readonly s: GameState; readonly row: readonly Laid[]; readonly text: (i: number) => string } {
  const s = cloneState(encounterState(game, { caseId: caseId as CaseId, difficulty: "regular", soured: false, deck: row.map(([k, , tier]) => ({ card: kindId(k), upgraded: true, tier: tier ?? 1 })), relics: [], flags: [], hp: 70 }, 1));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) e.hp = 999;
  change(s.screen.enc.mech![COURSE] as unknown as CourseState, s);
  const used = new Set<number>();
  const hand = s.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
  const lays = row.map(([k, at]) => {
    const uid = hand.find((u) => !used.has(u) && s.run.deck[u as never]?.card === kindId(k))!;
    used.add(uid);
    return { uid, at };
  });
  const o = { inner: observe(game, s), row: lays, turn: turnOf(game, s, lays) } as unknown as DelveObs;
  const text = (i: number): string => rowFace(o, lays[i]!.uid)!.face.text;
  return { o, s, row: lays, text };
}

const flat = (l: readonly LogEntry[]): GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The Guard the turn's end gives Wren, by core's own events: a foe that snaps back takes some of it in the same Work. */
const given = (x: { readonly s: GameState; readonly row: readonly Laid[] }): number =>
  flat(preview(game, x.s, payloadOf(x.row))!.events).reduce((n, e) => n + (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? e.delta : 0), 0);

describe("a laid card shows the Guard it gives in the Work as laid", () => {
  it("Brace alone, before a Pick that digs, one that only hits, and fired twice", () => {
    expect(laid([["brace", 0]]).text(0)).toContain("{glyph:guard}6");
    const dug = laid([["brace", 2], ["pick", 3]]), hits = laid([["brace", 0], ["pick", 1]]);
    expect([dug.text(0).includes("{glyph:guard}12"), given(dug)]).toEqual([true, 12]);
    expect([hits.text(0).includes("{glyph:guard}6"), given(hits)]).toEqual([true, 6]);
    const twice = laid([["swing", 1], ["brace", 2], ["pick", 3]]);
    expect([twice.text(1).includes("{glyph:guard}12×2"), given(twice)]).toEqual([true, 24]);
  });
  it("Dowsing by the ore the seam holds as it fires, and with none it says it changes nothing", () => {
    const x = laid([["dowsing", 0], ["pick", 3]]);
    const ore = (x.s.screen as unknown as { enc: { mech: Record<string, CourseState> } }).enc.mech[COURSE]!.seam.ore;
    expect([ore > 0, x.text(0).includes(`{glyph:guard}${2 * ore}`), given(x)]).toEqual([true, true, 2 * ore]);
    const dry = laid([["dowsing", 0]], (c) => void (c.seam = { ...c.seam, ore: 0 }));
    expect(dry.text(0)).toContain("{glyph:guard}0");
    const idle = dry.o.turn!.idle;
    expect(idle).toEqual([{ at: 0, uid: dry.row[0]!.uid, why: "empty" }]);
    expect(idleWords(idle[0]!, KINDS.dowsing.course).line).toBe("The seam has no ore left, so it gives no Guard.");
  });
});

describe("a laid card shows what it counts in the Work as laid", () => {
  it("Burst the Vein shows the hit it makes after the Pick on the face has dug, and is not said to change nothing", () => {
    const x = laid([["burst", 0], ["pick", 3]]);
    const took = x.o.turn!.dug[x.row[1]!.uid]!.reduce((a, b) => a + b, 0);
    expect(took).toBeGreaterThan(0);
    // The ore it shakes loose itself, then what the Pick took: 2 for the first at stone, and 2 more for each after it than for the one before.
    expect(x.text(0)).toContain(`{glyph:hit}${(took + 1) * (took + 2)}`);
    expect(x.o.turn!.idle).toEqual([]);
    // Its price (2026-12-22): the face's hover says half that ore goes up in the blast, and says nothing of it without one.
    const said = (y: typeof x): string => digWords(y.o.turn!.course, digFires(y.o)!);
    expect(said(x)).toContain("Half this Work's ore, rounded up, goes up in Burst the Vein's blast.");
    expect(said(laid([["brace", 0], ["pick", 3]]))).not.toContain("blast");
    const none = laid([["burst", 0]]);
    expect([none.o.turn!.idle, /\{glyph:hit\}2(?!\d)/.test(none.text(0))]).toEqual([[], true]);
  });
  it("Night Eyes shows all the tiers the next card gains", () => {
    const x = laid([["eyes", 0, 3], ["brace", 1]]);
    const dark = x.o.turn!.course.foes.filter((f) => !f.lit).length;
    expect(dark).toBeGreaterThan(0);
    const gain = 1 + 2 * dark;
    expect(x.text(0)).toContain(`{glyph:tier}+${gain}`);
    expect(x.o.turn!.fires.find((f) => f.uid === x.row[1]!.uid)!.tier).toBe(1 + gain);
  });
  it("Tailings Heap with no ore dug is said to break; with a Pick on the face it is not", () => {
    const x = laid([["tailings", 0]]);
    const idle = x.o.turn!.idle;
    expect(idle).toEqual([{ at: 0, uid: x.row[0]!.uid, why: "empty" }]);
    expect(idleWords(idle[0]!, KINDS.tailings.course).line).toBe("No ore is dug in this fight yet, so it has no health, and it breaks after this Work.");
    expect(laid([["tailings", 0], ["pick", 3]]).o.turn!.idle).toEqual([]);
  });
  it("Look for Flaws shows the Cracks each foe gains", () => {
    expect(laid([["moonstone", 0], ["flaws", 2]]).text(1)).toContain("{glyph:cracks}10");
  });
});

// Regression (a fresh player, 2026-12-22): Ambush said 15, in the hand and laid, against two foes that had stood there from
// the start, and hit nobody. The number on a face is what the card would do now.
describe("a card that names a kind of foe says what it would do to those there now", () => {
  /** The face the hand draws of card `i` of the row, taken off the course, with the rest of the row as laid (fight.tsx). */
  const inHand = (x: ReturnType<typeof laid>, i: number) => {
    const uid = x.row[i]!.uid, row = x.row.filter((l) => l.uid !== uid), turn = turnOf(game, x.s, row)!;
    const inner = observe(game, x.s);
    return faceOf(inner.run.deck.find((c) => (c.uid as unknown as number) === uid)!, uid, inner, turn.widths[uid], undefined, turn.counted[uid]);
  };
  const zero = (kind: string): string => `{glyph:hit}0\u00a0{glyph:${kind}}`;
  /** The fight's front foe is one that came in with a wave. */
  const late = (_: CourseState, s: GameState) => {
    if (s.screen.screen === "encounter") Object.assign(s.screen.enc.enemies[0]!, { origin: "w0s0" });
  };
  const caves = (c: CourseState) => void Object.assign(c, { place: "salt" });

  it("Ambush with only the foes the fight began with says 0 in the hand and laid, and why; with one that came in, its hit", () => {
    const none = laid([["ambush", 0]]), hand = inHand(none, 0);
    expect([none.text(0).includes(zero("arrive")), hand.face.text.includes(zero("arrive"))]).toEqual([true, true]);
    expect(hand.said.line).toContain("Hit every foe that came in this fight for 15.");
    expect(hand.said.line).toContain("Every foe here now was here from the start.");
    expect(rowFace(none.o, none.row[0]!.uid)!.said.line).toContain("Every foe here now was here from the start.");
    expect(none.o.turn!.idle).toEqual([{ at: 0, uid: none.row[0]!.uid, why: "empty" }]);
    expect(idleWords(none.o.turn!.idle[0]!, KINDS.ambush.course).line).toBe("Every foe here when it fires was here from the start, so it does nothing.");
    const one = laid([["ambush", 0]], late), held = inHand(one, 0);
    expect([one.text(0), held.face.text].map((t) => t.includes("{glyph:hit}15\u00a0{glyph:arrive}"))).toEqual([true, true]);
    expect(one.o.turn!.idle).toEqual([]);
    expect(held.said.line).not.toContain("from the start");
  });
  it("Dazzle in the caves' dark says 0, and its hit once a light is laid to its left; a light to its right lights nobody for it", () => {
    const dark = laid([["dazzle", 1]], caves);
    expect([dark.text(0).includes(zero("lit")), inHand(dark, 0).face.text.includes(zero("lit"))]).toEqual([true, true]);
    expect(idleWords(dark.o.turn!.idle[0]!, KINDS.dazzle.course).line).toBe("No foe is lit when it fires, so it does nothing.");
    const lit = laid([["lamp", 0], ["dazzle", 1]], caves);
    expect([lit.text(1).includes("{glyph:hit}0"), inHand(lit, 1).face.text.includes("{glyph:hit}6")]).toEqual([false, true]);
    expect(lit.o.turn!.idle).toEqual([]);
    expect(laid([["dazzle", 0], ["lamp", 1]], caves).text(0)).toContain(zero("lit"));
  });
  it("on the meadow, where the front foe is lit, Dazzle says its hit with no light", () => {
    const x = laid([["dazzle", 0]]);
    expect([x.text(0).includes("{glyph:hit}0"), inHand(x, 0).face.text.includes("{glyph:hit}6")]).toEqual([false, true]);
  });
  it("after Cast the Light it strikes every foe, and says so", () => {
    const x = laid([["cast", 0], ["ambush", 1]]);
    expect(x.text(1)).not.toContain("{glyph:hit}0");
    expect(x.o.turn!.idle).toEqual([]);
  });
  it("False Dawn with no night thing there keeps its marks, and its hit is 0", () => {
    const x = laid([["pail", 0]], undefined, "delve_a1_diggers");
    expect(laid([["pail", 0]]).text(0), "against wolves").not.toContain("{glyph:hit}0");
    expect(x.text(0)).toContain("{glyph:stone}\u00a0{glyph:night}\u00a0{glyph:hit}0");
    expect(x.o.turn!.idle.map((i) => i.why)).toEqual(["empty"]);
  });
  it("Burnished Mallet's Blinded is 0 with nobody lit, and its hit on the front foe stays", () => {
    const x = laid([["mallet", 0, 2]], caves);
    expect(x.text(0)).toMatch(/\{glyph:hit\}[1-9]/);
    expect(x.text(0)).toContain("{glyph:shaken}0\u00a0{glyph:lit}");
    expect(x.o.turn!.idle).toEqual([]);
  });
});

// Regression (played 2026-12-22): Pay Dirt laid with one ore in the pack and four dug in the fight showed no words, no hit
// and no mark, fired, and did nothing.
describe("a laid Pay Dirt says whether the pack can pay", () => {
  const holding = (n: number) => (_: CourseState, s: GameState) => {
    s.run.mech = { ...s.run.mech, [COURSE]: { ...(s.run.mech?.[COURSE] as object), ore: { "2": n } } } as never;
  };
  it("with too little ore it keeps what it spends and a hit of 0, wears the idle mark, and says why; the turn's end says it too", () => {
    const x = laid([["paydirt", 0]], (c, s) => {
      holding(1)(c, s);
      c.dug = 4;
    });
    expect(x.text(0).replaceAll("\u00a0", " ")).toContain("-2{glyph:ore}: {glyph:hit}0");
    const idle = x.o.turn!.idle;
    expect(idle).toEqual([{ at: 0, uid: x.row[0]!.uid, why: "short", held: 1 }]);
    expect(idleWords(idle[0]!, KINDS.paydirt.course).line).toBe("It spends 2 ore and your pack holds 1, so it does nothing. Ore dug this fight reaches your pack once you win.");
    // In sight, with no hover: the mark says what the pack holds, and so does the laid card's own hover.
    expect(idleSaid(idle[0]!, KINDS.paydirt.course, false)).toBe("pack holds 1");
    expect(idleSaid(idle[0]!, KINDS.paydirt.course, true)).toBe("1/2");
    const words = laidWords(x.o, x.row[0]!.uid, { title: "Pay Dirt", line: "Its words." }).line;
    expect(words).toContain("Your pack holds 1, so it does nothing this Work.");
    const said = flat(preview(game, x.s, payloadOf(x.row))!.events).flatMap((e) => (e.e === "mech" && e.ev === "short" ? [e.n] : []));
    expect(said).toEqual([1]);
  });
  it("with enough it shows what it spends and the hits it deals; a second one the first left too little says so", () => {
    const x = laid([["paydirt", 0], ["paydirt", 1]], holding(3));
    expect(x.text(0).replaceAll("\u00a0", " ")).toContain("-2{glyph:ore}: {glyph:hit}25 all");
    expect(x.o.turn!.idle).toEqual([{ at: 1, uid: x.row[1]!.uid, why: "short", held: 1 }]);
  });
  it("fired twice, once paid: it is not said to change nothing", () => {
    const x = laid([["swing", 0], ["paydirt", 1]], holding(3));
    expect(x.o.turn!.idle).toEqual([]);
  });
});

describe("Glowworm Jar beside the course wears the lights it is", () => {
  it("one, and one more for each foe fallen", () => {
    const x = laid([["glowworm", 0]]);
    const r = step(game, x.s, { t: "endTurn", payload: payloadOf(x.row) });
    if (!r.ok) throw new Error("refused");
    const shown = (fallen: number) => {
      const s = cloneState(r.state);
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      (s.screen.enc.mech![COURSE] as unknown as CourseState).fallen = fallen;
      const o = { inner: observe(game, s), row: [], turn: turnOf(game, s, []) } as unknown as DelveObs;
      const [jar] = besideOf({ obs: o, shown: o, view: null } as never);
      return [jar!.n, besideWords(jar!, null).line];
    };
    expect(shown(0)).toEqual([1, "It stands beside the course and still lights every foe. It is 1 light: one, and one more for each foe fallen this fight."]);
    expect(shown(2)).toEqual([3, "It stands beside the course and still lights every foe. It is 3 lights: one, and one more for each foe fallen this fight."]);
  });
});

describe("with a Hard Hat the dark's marks say what it no longer does", () => {
  const foe = { uid: 2, name: "Starving Wolf", front: false, lit: false, night: true, snaps: 0 };
  const said = (place: Place, hat: boolean) => marksOf(foe, place, null, hat).map((m) => m.tip.line).join(" ");
  it("in the meadow, the caves and the Old Country, each hit deals less, and the meadow's meet Guard", () => {
    expect([said("fell", false).includes("only a wall stops its hits"), said("fell", true)]).toEqual([true, expect.stringContaining("your Guard meets them")]);
    expect(said("fell", true)).not.toContain("only a wall");
    for (const place of ["fell", "salt", "hall"] as const) expect([place, said(place, false).includes("3 less"), said(place, true).includes("3 less")]).toEqual([place, false, true]);
  });
});

// Regression (a fresh player, 2026-12-22): laid, Raise the Fold still said its three numbers ("+12/36/72"), too small to read.
describe("a laid Raise the Fold", () => {
  it("says what a card laid next to a wall gives it by the walls it counts, as its chip counts them", () => {
    const data = cardData(game, kindId("fold"))!;
    const t = courseTuning(game);
    expect(faceLine(data, 3, 1, t)).toMatch(/\{glyph:wall\}\+\d+\/\d+\/\d+\{glyph:wall\}/);
    expect(faceLine(data, 3, 1, t, { gives: 1 })).toContain("{glyph:card}{glyph:wall}+12");
    expect(faceLine(data, 3, 1, t, { gives: 6 })).toContain("{glyph:card}{glyph:wall}+72");
    expect(faceLine(data, 3, 1, t, { gives: 1 })).not.toMatch(/\+\d+\/\d+/);
  });
});

// Regression (2026-12-22): Ore Cart there said it "fires as each Work starts", which it does not, and nothing of what it does.
describe("a thing beside the course says what its card does there", () => {
  it("Ore Cart and Fault Line", () => {
    const said = (kind: "cart" | "faultline") => {
      const x = laid([[kind, 0]]);
      const r = step(game, x.s, { t: "endTurn", payload: payloadOf(x.row) });
      if (!r.ok) throw new Error("refused");
      const o = { inner: observe(game, r.state), row: [], turn: turnOf(game, r.state, []) } as unknown as DelveObs;
      return besideOf({ obs: o, shown: o, view: null } as never).map((b) => besideWords(b, null).line);
    };
    expect(said("cart")).toEqual(["It stands beside the course for the rest of the fight. While it stands, each ore dug from the seam puts one more in your pack. That ore makes no noise and does not count as dug."]);
    expect(said("faultline")).toEqual(["It stands beside the course for the rest of the fight. When a foe that holds Cracks falls, the front foe gains them, or the next to come if none stands."]);
  });
});
