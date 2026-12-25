// The probe pack's cards and parts as data (unit pool, T4 round 4; synthesis 6.3). Promise 36's example reads every
// card's two faces and its line data and names what its fix changes; its break plants 6.3's ten fixes that raised a
// number alone and sees each one caught.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardFace, Op, PlayableCardDef } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, PART_KEYS, STARTER, type CardKey, card, part } from "../content/keys.ts";
import { PARTS, RELICS, partDefOf } from "../content/parts.ts";
import { CARD_DEFS, POOL, cardDefOf, lineDataOf } from "../mechanics/line/cards.ts";
import { cardFxOf } from "../mechanics/line/data.ts";
import { type CardLine, type Clause, type Kind, type Symbols, KINDS, LINE } from "../mechanics/types.ts";

/** What a fix changes (promise 36): the cost, the symbols, the clause (an operation, a keyword or a clause added, gone or changed), what a clause grows by (each thing it counts, a symbol it puts, a multiplier, how often it happens), or a number alone. */
type Fix = "cost" | "symbols" | "clause" | "scale" | "number";

const lineOf = (def: PlayableCardDef): CardLine | null => {
  const d = def.mech?.[LINE] as unknown as CardLine | undefined;
  return d?.points === undefined ? null : d;
};

/** An operation's shape: what it is, never how much. */
function shapeOf(op: Op): string {
  if (op.op === "mech") return `mech:${op.id}:${op.ev}`;
  if (op.op === "delay") return `delay(${op.effect.map(shapeOf).join(",")})`;
  return op.op;
}
const faceShape = (f: CardFace): string => [[...f.keywords].sort().join("+"), ...f.effect.map(shapeOf)].join("|");
/** A card's clauses at a tier without their numbers (a second card made is one more thing to play, no bigger number), and with only the numbers that scale. */
const fxShape = (fx: readonly Clause[]): string => JSON.stringify(fx.map((c) => [c.on, c.spend ?? null, c.do.map((d) => [d.act, d.per ?? null, d.kind ?? null, d.keeps ?? null, d.act === "add" ? d.n : null, d.to ?? null])]));
const fxScale = (fx: readonly Clause[]): string => JSON.stringify(fx.map((c) => c.do.map((d) => (d.per !== undefined || d.act === "put" || d.act === "times" || d.act === "lap" || d.act === "fill" || d.act === "suits" || d.act === "later" || d.act === "crumple" || d.act === "weakest" || d.act === "fixes" || c.on === "while" ? [d.n, d.every ?? null] : null))));
/** How many cards of her hand she may pick to Snap. */
const picksOf = (f: CardFace): number => f.effect.reduce((n, op) => n + (op.op === "exhaustFromHand" ? op.n : 0), 0);
const sameSymbols = (a: Symbols, b: Symbols): boolean => KINDS.every((k) => (a[k] ?? 0) === (b[k] ?? 0));

/** What a card's fix changes, from its two faces and its line data. */
function fixOf(def: PlayableCardDef): ReadonlySet<Fix> {
  const out = new Set<Fix>();
  const d = lineOf(def);
  if (def.base.cost !== def.upgraded.cost) out.add("cost");
  if (d !== null && !sameSymbols(d.symbols[0], d.symbols[1])) out.add("symbols");
  if (faceShape(def.base) !== faceShape(def.upgraded)) out.add("clause");
  else if (picksOf(def.base) !== picksOf(def.upgraded)) out.add("scale");
  else if (JSON.stringify(def.base.effect) !== JSON.stringify(def.upgraded.effect)) out.add("number");
  const fx = cardFxOf(def)?.fx;
  if (fx !== undefined) {
    if (fxShape(fx[0]) !== fxShape(fx[1])) out.add("clause");
    else if (fxScale(fx[0]) !== fxScale(fx[1])) out.add("scale");
    else if (JSON.stringify(fx[0]) !== JSON.stringify(fx[1])) out.add("number");
  }
  if (d !== null && (d.points[0] !== d.points[1] || (d.reader !== undefined && d.reader.per[0] !== d.reader.per[1]))) out.add("number");
  return out;
}

/** The cards whose fix changes no cost, no symbol and no clause: a number alone, or nothing. */
function numberAloneFixes(defs: readonly PlayableCardDef[]): string[] {
  return defs.filter((d) => !["cost", "symbols", "clause", "scale"].some((f) => fixOf(d).has(f as Fix))).map((d) => d.id);
}

const defOf = (key: CardKey): PlayableCardDef => CARD_DEFS.find((d) => d.id === card(key))!;

/** A card with its fixed face made its dealt face with one change, and its line data's fix undone but for `line`. */
function planted(key: CardKey, upgraded: (base: CardFace) => CardFace, line: (d: CardLine) => Partial<CardLine> = () => ({})): ActionCardDef {
  const def = defOf(key) as ActionCardDef;
  const d = lineOf(def);
  const undone = d === null ? null : { ...d, symbols: [d.symbols[0], d.symbols[0]] as const, ...line(d) };
  return { ...def, upgraded: upgraded(def.base), ...(undone === null ? {} : { mech: { [LINE]: undone } }) };
}
const withOp = (f: CardFace, change: (op: Op) => Op): CardFace => ({ ...f, effect: f.effect.map(change) });
const perFix = (d: CardLine, fixed: number): Partial<CardLine> => ({ reader: { ...d.reader!, per: [d.reader!.per[0], fixed] } });

describe("the pool", () => {
  it("is content/keys.ts's cards in its order, each with its own name", () => {
    expect(CARD_DEFS.map((d) => d.id)).toEqual(CARD_KEYS.map(card));
    expect(new Set(CARD_DEFS.map((d) => d.name)).size).toBe(CARD_DEFS.length);
    for (const key of CARD_KEYS) expect(cardDefOf(key)).toEqual(defOf(key));
  });

  it("gives a card that joins the line its line data and the trick operation first, and a card that does not neither", () => {
    for (const key of CARD_KEYS) {
      const def = defOf(key);
      const d = lineDataOf(key);
      for (const face of [def.base, def.upgraded]) expect(face.effect.some((op) => op.op === "mech" && op.ev === "trick")).toBe(d !== null);
      if (d === null) {
        expect([key, def.type, cardFxOf(def)?.fx]).toEqual([key, POOL[key].style === true ? "habit" : "skill", POOL[key].fx]);
        continue;
      }
      expect(lineOf(def)).toEqual(d);
      expect(def.type).toBe("attack");
      [def.base, def.upgraded].forEach((face, tier) => expect(face.effect[0]).toEqual({ op: "mech", id: LINE, ev: "trick", n: d.points[tier] }));
    }
  });

  it("names 6.3's kind on every card that prints a symbol, and no kind on a plain card", () => {
    for (const key of CARD_KEYS) {
      const d = lineDataOf(key);
      if (d === null) continue;
      const printed = KINDS.filter((k) => (d.symbols[0][k] ?? 0) > 0);
      if (printed.length === 0) expect([key, d.kind]).toEqual([key, null]);
      else expect([key, printed.includes(d.kind!)]).toEqual([key, true]);
    }
  });

  it("promise 18 (LN661): the starter holds one weak trick of each kind as dealt, one symbol each, of rarity starter", () => {
    const tricks = STARTER.filter((key) => Object.values(lineDataOf(key)?.symbols[0] ?? {}).some((n) => (n ?? 0) > 0));
    expect(tricks.map((key) => lineDataOf(key)!.symbols[0])).toEqual([{ spin: 1 }, { flip: 1 }, { grind: 1 }, { hands: 1 }]);
    for (const key of tricks) expect([key, POOL[key].rarity]).toEqual([key, "starter"]);
  });

  it("gives Block on every card that prints a grind, at every tier it prints one (LN607)", () => {
    const bare: string[] = [];
    for (const def of CARD_DEFS) {
      const d = lineOf(def);
      if (d === null) continue;
      [def.base, def.upgraded].forEach((face, tier) => {
        const grinds = (d.symbols[tier]!.grind ?? 0) > 0;
        const blocks = face.effect.some((op) => op.op === "block") || d.reader?.pays === "block" || (d.fx?.[tier] ?? []).some((c) => c.on === "play" && c.do.some((x) => x.act === "block"));
        if (grinds && !blocks) bare.push(`${def.id}@${tier}`);
      });
    }
    expect(bare).toEqual([]);
  });

  it("has a payer that reads each kind's own count (LN598, LN513; 5.2's routes)", () => {
    const reads: Readonly<Record<Kind, string>> = { spin: "otherSpins", grind: "otherGrinds", hands: "handsWithGrip", flip: "otherFlips" };
    for (const k of KINDS) {
      const payers = CARD_KEYS.filter((key) => POOL[key].kind === k && POOL[key].reader?.count === reads[k]);
      expect([k, payers.length > 0]).toEqual([k, true]);
    }
  });

  it("holds nine readers, the cards that count the bar without their own print", () => {
    const readers = CARD_KEYS.filter((key) => POOL[key].reader !== undefined).sort();
    expect(readers).toEqual(["carve", "darkslide", "dig_in", "hold_tight", "late_grab", "lean_on_it", "owe_it", "pay_them_back", "showboat"]);
  });
});

describe("a fix (promise 36)", () => {
  it("promise 36: every card's fix changes its cost, its symbols or its clause, never a number alone", () => {
    // But for two that pay coin once a fight, whose fixes counted what a fight ridden out makes more of (docs/yard/only-skating/staying.md, 4).
    expect(numberAloneFixes(CARD_DEFS)).toEqual(["cover_shot", "whiplash_claim"]);
  });

  it("promise 36: 6.3's ten fixes that raised a number alone each change the card's cost, symbols or clause now (LN650)", () => {
    const now = Object.fromEntries(
      (["scout", "mixtape", "wind_up", "carve", "rail_ride", "dig_in", "darkslide", "hold_tight", "late_grab", "showboat"] as const).map((k) => [k, [...fixOf(defOf(k))].sort()]),
    );
    expect(now).toEqual({
      scout: ["clause"],
      mixtape: ["clause"],
      wind_up: ["cost"],
      carve: ["symbols"],
      rail_ride: ["symbols"],
      dig_in: ["cost"],
      darkslide: ["clause"],
      hold_tight: ["symbols"],
      late_grab: ["symbols"],
      showboat: ["cost"],
    });
  });

  it("break: a fix that raises a number alone (6.3's ten, planted as written) is caught by promise 36's census", () => {
    const sixThree: readonly ActionCardDef[] = [
      planted("scout", (f) => ({ ...f, effect: [{ op: "draw", n: 3 }] })),
      planted("mixtape", (f) => withOp(f, (op) => (op.op === "gainEnergy" ? { ...op, n: 2 } : op))),
      planted("wind_up", (f) => withOp(f, (op) => (op.op === "mech" && op.ev === "windUp" ? { ...op, n: 2 } : op))),
      planted("carve", (f) => f, (d) => perFix(d, 5)),
      planted("rail_ride", (f) => withOp(f, (op) => (op.op === "block" ? { ...op, amount: 7 } : op))),
      planted("dig_in", (f) => f, (d) => perFix(d, 4)),
      planted("darkslide", (f) => f, (d) => perFix(d, 8)),
      planted("hold_tight", (f) => f, (d) => perFix(d, 9)),
      planted("late_grab", (f) => f, (d) => perFix(d, 6)),
      planted("showboat", (f) => f, (d) => perFix(d, 11)),
    ];
    expect(numberAloneFixes(sixThree)).toEqual(sixThree.map((d) => d.id));
    for (const d of sixThree) expect([d.id, [...fixOf(d)]]).toEqual([d.id, ["number"]]);
  });

  it("break: a fix that changes nothing is caught by promise 36's census", () => {
    const none = planted("kickflip", (f) => f);
    expect(numberAloneFixes([none])).toEqual([card("kickflip")]);
  });
});

describe("the parts", () => {
  it("are content/keys.ts's parts in its order, each with its own name and no triggers", () => {
    expect(RELICS.map((r) => r.id)).toEqual(PART_KEYS.map(part));
    expect(new Set(RELICS.map((r) => r.name)).size).toBe(RELICS.length);
    for (const key of PART_KEYS) {
      const r = partDefOf(key);
      expect(r).toEqual(RELICS.find((x) => x.id === part(key)));
      expect(r.name).toBe(PARTS[key].name);
      // A shop's own is sold and never found, which core knows by its rarity.
      expect(r.rarity).toBe(PARTS[key].from === "shop" ? "fence" : PARTS[key].rarity);
      expect(r.passives.triggers).toEqual([]);
      // Its words are the line's from the game's tuning (core relicText), so a part carries none of its own.
      expect(r.says).toBeUndefined();
    }
  });

  it("give a boss's reward parts of its own, and the run's first selection three to draw from (2.11, LN545)", () => {
    expect(RELICS.filter((r) => r.rarity === "boss").length).toBeGreaterThan(0);
    expect(RELICS.filter((r) => r.rarity !== "boss").length).toBeGreaterThanOrEqual(3);
  });

  it("each say what it does, in the line's words from the pack's tuning", async () => {
    const { game } = await import("../content/index.ts");
    const { relicText } = await import("../../../packages/core/src/index.ts");
    for (const r of RELICS) {
      const def = game.content.relics[r.id]!;
      expect([r.id, relicText({ game, combat: null }, def).length > 0]).toEqual([r.id, true]);
    }
  });
});

describe("the kinds of deck", () => {
  it("each hold enough of the offers to be drafted on purpose, and only cards an offer deals", async () => {
    const { game } = await import("../content/index.ts");
    const { deckKindsOf } = await import("../../../packages/core/src/index.ts");
    const kinds = deckKindsOf(game);
    expect(kinds.slice(0, 6).map((k) => k.id)).toEqual(["spin", "grind", "hands", "flip", "ride", "groove"]);
    for (const k of kinds) {
      expect([k.id, k.cards.length >= 3]).toEqual([k.id, true]);
      expect(k.cards.filter((c) => ["starter", "special"].includes(game.content.cards[c]!.rarity))).toEqual([]);
    }
  });
});
