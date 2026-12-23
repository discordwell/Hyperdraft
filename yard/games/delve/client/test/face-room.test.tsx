// No card gives its picture away to its signs, and no sign is cut, wherever a face is drawn small: her pack at the
// trader's, the bunk's lists, the hand and the course (the coordinator, 2026-12-22, after a fresh player's page at Tansy's in
// Act 2: Landslide's picture was a grey line and its "all" was cut, and a laid Raise the Fold's was a sliver).
//
// The shell fits a face in the browser (Card.tsx `fitText`): the words step down to their least size, then the picture
// gives them its height. This works the same sum out from the widths of the signs, as they were read off the page that
// day, so a card whose signs are too many or too wide is named here and not by a player.

import { describe, expect, it } from "vitest";
import type { Rarity } from "../../../../packages/core/src/index.ts";
import { cloneState, observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { ART_STEPS, TEXT_SIZES, windowGap, windowWhole } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { NameStep } from "../../../../packages/shell/src/ui/card/name.ts";
import { NAME_INK, NAME_LINE, SOFT_HYPHEN, keptNameSteps, nameSteps, syllables } from "../../../../packages/shell/src/ui/card/name.ts";
import { rarityCornerRoom } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { LAID_TEXT, laidBox, rowFace } from "../course.tsx";
import type { DelveObs } from "../shape.tsx";
import { HAND_WIDEST, HAND_WORDS, READ, cellAt, faceLine, fightLayout, handFull, handSlots, signSize, withoutWidth } from "../table.tsx";
import { loosened } from "../line-room.ts";
import { pinnedOf, readsAt } from "../skin.tsx";
import { turnOf } from "../turn.tsx";
import { SMALL_LAYOUT } from "../views.tsx";

type Size = { readonly w: number; readonly h: number };

/** How wide each letter of a face's line and of a title stands, in ems, as the page drew them (Liberation Sans, which stands in for Avenir Next where the machine has none). */
const LINE_EMS: Readonly<Record<string, number>> = { "+": 0.584, "-": 0.333, "/": 0.278, ":": 0.278, "=": 0.584, a: 0.556, f: 0.261, l: 0.222, r: 0.333, "|": 0.26, "½": 0.834, "×": 0.584, "←": 1, "→": 1, "↷": 0.84, "↻": 0.84, "−": 0.584, "≤": 0.549, " ": 0.278, "\u00a0": 0.278 };
const NAME_EMS: Readonly<Record<string, number>> = { " ": 0.283, "'": 0.196, "-": 0.338, A: 0.672, B: 0.672, C: 0.727, D: 0.727, E: 0.672, F: 0.616, G: 0.783, H: 0.727, I: 0.283, J: 0.505, K: 0.672, L: 0.561, M: 0.838, N: 0.727, O: 0.783, P: 0.672, Q: 0.783, R: 0.727, S: 0.672, T: 0.616, U: 0.727, V: 0.672, W: 0.949, Y: 0.672, Z: 0.616 };
/** A glyph in a line (Card.tsx `TextGlyph`), and the line it stands in. */
const GLYPH_EM = 1.15;
const LINE_EM = 1.22;

const ems = (s: string, table: Readonly<Record<string, number>>): number => [...s].reduce((n, c) => n + (table[c] ?? (/\d/.test(c) ? 0.556 : 0.6)), 0);

/** How many lines words of these widths take, a space between two on a line. */
function linesOf(widths: readonly number[], space: number, room: number): number {
  let n = 1;
  let x = 0;
  for (const w of widths) {
    if (x > 0 && x + space + w > room) (n++, (x = 0));
    x += (x > 0 ? space : 0) + w;
  }
  return n;
}

/** How many lines a title takes at a step of its sizes, `across` px of room to a line; null where it does not stand in the lines the step has. */
function nameLines(title: string, step: NameStep, across: number): number | null {
  const track = step.track === undefined ? 0.03 : Number.parseFloat(step.track);
  const wide = (w: string): number => (ems(w.toUpperCase(), NAME_EMS) + track * w.length) * step.px;
  // A line may break after a hyphen, as a browser breaks it ("Through-Stone").
  const parts = title.split(step.wrap ? /(?<=-)| / : / /).flatMap((word) => {
    if (step.syllables !== true || wide(word) <= across) return [word];
    return syllables(word).split(SOFT_HYPHEN).reduce<string[]>((lines, s) => (lines.length > 0 && wide(`${lines.at(-1)!}${s}-`) <= across ? [...lines.slice(0, -1), lines.at(-1)! + s] : [...lines, s]), []);
  });
  const at = parts.map(wide);
  const n = linesOf(at, (0.28 + track) * step.px, across);
  return Math.max(...at) <= across && n <= (step.three === true ? 3 : step.wrap ? 2 : 1) ? n : null;
}

/** The largest size a face's words stand at whole with its picture window uncut, or lower by so many of the shell's steps; null where none of the sizes from `least` up holds them. */
function wholeAt(face: { readonly title: string; readonly rarity: Rarity; readonly text: string; readonly signs?: number }, size: Size, asked: number, step: 3 | 5): number | null {
  const narrow = size.w < 136;
  const signs = face.signs ?? signSize(face.text);
  const kept = readsAt({ title: face.title, text: face.text, pinned: pinnedOf(1, signs) }, size.w, size.h), name = kept?.title ?? face.title;
  const least = Math.max(asked, kept?.words ?? 0);
  const pad = narrow ? 5 : 7;
  const room = size.w - 2 * pad;
  const across = room - 4 - rarityCornerRoom(face.rarity, size.w);
  const title = (kept === null ? nameSteps(narrow, name.includes(" ")) : keptNameSteps(narrow, name.includes(" "), kept.name)).find((step) => nameLines(name, step, across) !== null);
  if (title === undefined) return null;
  const bar = Math.max(narrow ? 22 : 26, (nameLines(name, title, across)! * NAME_LINE + 2 * NAME_INK) * title.px);
  const picture = Math.round(windowWhole(size.w, size.h) * ART_STEPS[step]);
  const left = size.h - 2 * pad - bar - picture - windowGap(picture) - 2 * (narrow ? 2 : 3);
  const groups = (kept?.text ?? face.text).split(" ").map((g) => {
    const glyphs = [...g.matchAll(/\{glyph:[^}]+\}/g)].length;
    return glyphs * GLYPH_EM + ems(g.replaceAll(/\{glyph:[^}]+\}/g, ""), LINE_EMS);
  });
  // A sign wider than the face at the least size asked for is fitted as if none had been asked (Card.tsx `fitText`).
  const from = (Math.max(...groups) * least * signs) / 100 > room ? 0 : least;
  return TEXT_SIZES.filter((px) => px >= from).map((px) => (px * signs) / 100).find((px) => Math.max(...groups) * px <= room && linesOf(groups.map((g) => g * px), 0.278 * px, room) * LINE_EM * px <= left) ?? null;
}

const t = courseTuning(game);
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
/** Stone to roots-metal, and a tier past it, where a keepsake takes a card (Night's Bargain). */
const TIERS = [1, 2, 3, 4, 5];

/** Every card at every tier as the hand, an offer and her pack draw it. */
const PRINTED = KEYS.flatMap((k) =>
  TIERS.map((tier) => {
    const def = game.content.cards[kindId(k)]!;
    const data = cardData(game, def.id)!;
    const wide = cardWidth(def, data, t);
    return { k, tier, wide, title: def.name, rarity: def.rarity, text: faceLine(data, tier, wide, t) };
  }),
);

/** The windows the page is drawn at: the grid's, and the owner's. */
const WINDOWS = [...SIZE_GRID, [1728, 934] as const].map(([w, h]) => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return { name: `${w} by ${h}`, l: fightLayout(b.box, [1], 0, 4) };
});

const lost = (faces: readonly { readonly k: string; readonly tier: number; readonly title: string; readonly rarity: Rarity; readonly text: string; readonly signs?: number }[], size: Size, least: number, step: 3 | 5 = 3): string[] => faces.filter((f) => !(f.k === "bar" && size.w < 136) && wholeAt(f, size, least, step) === null).map((f) => `${f.k} at level ${f.tier}: ${f.text.replaceAll(/\{glyph:([^}]+)\}/g, "<$1>")}`);

// A card's name and its signs keep the size they are read at, and the picture gives them a little over half its height at
// most (2026-12-23: letters first). The Quarryman's Bar alone gives its picture up on one block, for its four lines of
// signs; its name is written shorter there (skin.tsx `SHORT_NAMES`), so that they are read at their size too.
describe("no card gives its picture away to its signs", () => {
  // 2026-12-23, off a film: the signs stand half as large again, and a long line's less, so that this still holds.
  it("which stand half as large again on most cards, and on every card of the first hand", () => {
    const at = PRINTED.filter((f) => f.tier === 1).map((f) => [f.k, signSize(f.text)] as const);
    expect(STARTER.map((k) => at.find((x) => x[0] === k)![1])).toEqual(STARTER.map(() => 150));
    expect(at.filter(([, n]) => n === 150).length, at.filter(([, n]) => n < 150).map((x) => x.join(" ")).join(", ")).toBeGreaterThan(at.length / 2);
  });

  it("in her pack, in the bunk's lists and wherever else a card is drawn small", () => {
    expect(PRINTED.length).toBeGreaterThan(400);
    expect(lost(PRINTED, SMALL_LAYOUT, 11)).toEqual([]);
  });

  it("in a hand of one block to fourteen at every window, each card as wide as the blocks it takes", () => {
    for (const wide of [1, 2, 3]) {
      const sizes = new Map<string, Size>();
      for (const { l } of WINDOWS) for (let n = wide; n <= 14; n++) ((s) => sizes.set(`${s.w} by ${s.h}`, s))(handFull(handSlots(l, [wide, ...Array<number>(n - wide).fill(1)])[0]!, false));
      const faces = PRINTED.filter((f) => f.wide === wide).map((f) => ({ ...f, text: withoutWidth(f.text) }));
      expect(faces.length).toBeGreaterThan(0);
      for (const [name, size] of sizes) expect(lost(faces, size, size.w > HAND_WIDEST ? HAND_WORDS : 11), `${wide} wide, ${name}`).toEqual([]);
    }
  });

  // 2026-12-23, as asked: "nothing one has to read stands under 16 px at 1728 wide, in the hand too".
  it("reads every card's name and signs at 16 px or more at 1728 by 934: in the hand, on one block and in the lists", () => {
    const b = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!b.ok) throw new Error("no box");
    const { l } = WINDOWS.at(-1)!, scale = 934 / b.box.size.h;
    const sizes = [...[5, 7, 14].map((n) => handFull(handSlots(l, Array<number>(n).fill(1))[0]!, false)), laidBox(cellAt(l.course, 1, 1)), SMALL_LAYOUT];
    // At the tiers a forge gives them; on one block, the cards one block wide.
    const oneBlock = (k: KindKey) => cardWidth(game.content.cards[kindId(k)]!, cardData(game, kindId(k))!, t) === 1;
    for (const [i, size] of sizes.entries()) {
      const small = PRINTED.filter((f) => f.tier < 5 && (i !== 3 || oneBlock(f.k))).filter((f) => (wholeAt(f, size, 11, 5) ?? 0) * scale < 16).map((f) => `${f.k} at level ${f.tier}`);
      expect(small, `the signs of a face ${size.w} by ${size.h}`).toEqual([]);
      const narrow = size.w < 136, across = size.w - (narrow ? 14 : 18);
      const names = PRINTED.filter((f) => keptNameSteps(narrow, f.title.includes(" "), READ).find((step) => nameLines(f.title, step, across - rarityCornerRoom(f.rarity, size.w)) !== null)!.px * scale < 16).map((f) => f.title);
      expect([...new Set(names)], `the names of a face ${size.w} by ${size.h}`).toEqual([]);
    }
  });

  it("breaks a group too wide for a narrow face at its middle, and loses no sign or number of it", () => {
    const signs = (line: string) => line.replaceAll(/[ \u00a0]/g, "");
    for (const f of PRINTED) expect(signs(loosened(f.text, 6)), f.k).toBe(signs(f.text));
    expect(loosened("→→{glyph:edge}{glyph:hit}+2×{glyph:cracks}", 6)).toBe("→→{glyph:edge} {glyph:hit}+2×{glyph:cracks}");
    expect(loosened("{glyph:hit}5\u00a0far", 6)).toBe("{glyph:hit}5\u00a0far");
    expect(loosened("{glyph:wall}15\u00a0+5\u00a0{glyph:wall}{glyph:guard}+", 6)).toBe("{glyph:wall}15\u00a0+5 {glyph:wall}{glyph:guard}+");
  });

  it("laid alone, after a Cairn and between a wall and a card beside it, at every window", () => {
    const laid = KEYS.flatMap((k) =>
      TIERS.slice(0, 4).flatMap((tier) => {
        const def = game.content.cards[kindId(k)]!;
        const after = 1 + (def.type === "junk" ? 1 : def.base.cost);
        const rows: readonly (readonly (readonly [KindKey, number])[])[] = [[[k, 1]], [["cairn", 0], [k, 1]], [["wall", 0], [k, 1], ["brace", after]]];
        return rows.map((row) => ({ k, tier, title: def.name, rarity: def.rarity, ...onCourse(row, k, tier) }));
      }),
    );
    for (const { name, l } of WINDOWS)
      for (const width of new Set(laid.map((x) => x.width))) expect(lost(laid.filter((x) => x.width === width), laidBox(cellAt(l.course, 1, width)), LAID_TEXT), `${name}, ${width} wide`).toEqual([]);
  });
});

/** The line of `k`, at `tier`, on the course in this row, laid from the hand in the meadow's first fight; and its width. */
function onCourse(row: readonly (readonly [KindKey, number])[], k: KindKey, tier: number): { readonly text: string; readonly signs: number; readonly width: number } {
  const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: row.map(([c]) => ({ card: kindId(c), upgraded: true, tier: c === k ? tier : 1 })), relics: [], flags: [], hp: 70 }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) e.hp = 999;
  const free = s.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
  const lays = row.map(([c, at]) => ({ c, at, uid: free.splice(free.findIndex((u) => s.run.deck[u as never]?.card === kindId(c)), 1)[0]! }));
  const uid = lays.findLast((x) => x.c === k)!.uid;
  const o = { inner: observe(game, s), row: lays, turn: turnOf(game, s, lays) } as unknown as DelveObs;
  const { text, pinned } = rowFace(o, uid)!.face;
  return { text, signs: Number(pinned!.split(" ")[1]), width: o.turn!.widths[uid]! };
}
