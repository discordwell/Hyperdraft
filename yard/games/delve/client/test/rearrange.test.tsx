// A hand rearranges the row (the owner, 2026-12-22: the order of the cards on the course is the game, and a card already
// laid could not be moved). Held here: the one rule by which laid cards make room (rearrange.ts); that no card is lost or
// laid twice whatever a hand does, over every fight the frames stand in; that what the page shows while a card is held is
// what letting go of it leaves; and that a drop does what was shown.

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { engine, whatIf } from "../engine.tsx";
import { gestures, handCard, laidCard } from "../gestures.tsx";
import type { Ground } from "../rearrange.ts";
import { putInto } from "../rearrange.ts";
import type { CourseTurn, DelveObs, DelveState, Laid } from "../shape.tsx";
import { DROP, KEY } from "../shape.tsx";
import { letGo, liesFrom, nearBlock } from "../table.tsx";
import { waits } from "../turn.tsx";
import { script } from "./scripted.ts";

/** A row written as blocks: "A B . W W # C" is A on 1, B on 2, a two-wide W on 4 and 5, a closed block 6, C on 7. */
type Drawn = { readonly row: Laid[]; readonly g: Ground };
const uidOf = (name: string): number => name.charCodeAt(0);
function drawn(text: string, widths: Readonly<Record<string, number>> = {}): Drawn {
  const cells = text.split(" ");
  const names = [...new Set(cells.filter((c) => /[A-Z]/.test(c)))];
  const width = new Map([...names.map((n) => [uidOf(n), cells.filter((c) => c === n).length] as const), ...Object.entries(widths).map(([n, w]) => [uidOf(n), w] as const)]);
  return { row: names.map((n) => ({ uid: uidOf(n), at: cells.indexOf(n) })), g: { len: cells.length, width: (uid) => width.get(uid) ?? 1, closed: (b) => cells[b] === "#" } };
}
const written = (row: readonly Laid[], g: Ground): string =>
  Array.from({ length: g.len }, (_, b) => {
    const l = row.find((x) => x.at <= b && b < x.at + g.width(x.uid));
    return l === undefined ? (g.closed(b) ? "#" : ".") : String.fromCharCode(l.uid);
  }).join(" ");
/** What the pack asks of a row: every card on open blocks inside the course, none over another. */
const taking = (g: Ground) => (row: readonly Laid[]): boolean => {
  const on = row.flatMap((l) => Array.from({ length: g.width(l.uid) }, (_, i) => l.at + i));
  return new Set(on).size === on.length && on.every((b) => b >= 0 && b < g.len && !g.closed(b));
};
/** Card `name` put on block `block` (from 1) of the row `text`: the row after it, and who went back to the hand. */
function put(text: string, name: string, block: number, widths: Readonly<Record<string, number>> = {}): string | null {
  const { row, g } = drawn(text, widths);
  const p = putInto(row, uidOf(name), block - 1, g, taking(g));
  if (p === null) return null;
  return written(p.row, g) + (p.back.length === 0 ? "" : ` back ${p.back.map((u) => String.fromCharCode(u)).join("")}`);
}

describe("how laid cards make room", () => {
  it("moves a laid card to a free stretch, and nothing else moves", () => {
    expect(put("A B . .", "A", 4)).toBe(". B . A");
    expect(put("W W . B", "W", 2)).toBe(". W W B");
  });

  it("puts a laid card in a laid card's place, and those between step toward the place it left", () => {
    expect(put("A B C .", "A", 3)).toBe("B C A .");
    expect(put("A B C .", "C", 1)).toBe("C A B .");
    expect(put("A B . .", "A", 2)).toBe("B A . .");
    // No further than they need to: the gap takes the step.
    expect(put("A . C D", "D", 1)).toBe("D A C .");
    expect(put("A . C .", "A", 3)).toBe(". C A .");
  });

  it("steps past a thing that stands and a frozen block, and never onto one", () => {
    expect(put("A # C .", "A", 3)).toBe("C # A .");
    expect(put("A B # C", "C", 1)).toBe("C A # B");
    expect(put("A B # .", "A", 3)).toBeNull();
  });

  it("moves a wide card past a narrow one, and a narrow one past a wide one by either half", () => {
    expect(put("W W B .", "W", 2)).toBe("B W W .");
    expect(put("A W W .", "A", 2)).toBe("W W A .");
    expect(put("A W W .", "A", 3)).toBe("W W A .");
    expect(put(". W W C", "C", 3)).toBe(". C W W");
    // Neither side has two blocks together for the wide one, so they change places.
    expect(put("A W W # B", "B", 1)).toBe("B W W # A");
  });

  it("puts a card from the hand in a laid card's place, the rest one to the right, or to the left where that is full", () => {
    expect(put("A B . .", "H", 1)).toBe("H A B .");
    expect(put("A B . .", "H", 2)).toBe("A H B .");
    expect(put(". . A B", "H", 4)).toBe(". A B H");
    expect(put("A B . .", "V", 1, { V: 2 })).toBe("V V A B");
  });

  it("gives a laid card back to the hand for one from the hand where the course has no room", () => {
    expect(put("A B C D", "H", 2)).toBe("A H C D back B");
    expect(put("A B C #", "V", 2, { V: 2 })).toBe("A V V # back BC");
    expect(put("A B # #", "V", 2, { V: 2 })).toBeNull();
  });
});

/** The fights the frames stand in that wait on the player's row: open, crowded, frozen and full courses. */
let staged: readonly { readonly id: string; readonly s: DelveState }[] | null = null;
const fights = () => (staged ??= script(null).frames.flatMap((f) => (f.save !== null && waits((f.save as DelveState).inner) ? [{ id: f.id, s: f.save as DelveState }] : [])));

/** A seeded run of numbers under 1. */
function rolls(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const handOf = (s: DelveState): number[] => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc.piles.hand.map((h) => h.uid as unknown as number) : []);

/** Every card of the hand in one place: once in the hand and at most once on the course, on blocks of its own. */
function wrong(s: DelveState, before: DelveState, widths: Readonly<Record<number, number>>, len: number): string | null {
  if (JSON.stringify(s.inner) !== JSON.stringify(before.inner)) return "the fight itself changed";
  const hand = new Set(handOf(s));
  const on = s.row.flatMap((l) => Array.from({ length: widths[l.uid] ?? 1 }, (_, i) => l.at + i));
  if (new Set(s.row.map((l) => l.uid)).size !== s.row.length) return "a card is laid twice";
  if (s.row.some((l) => !hand.has(l.uid))) return "a card is laid that is not in the hand";
  if (new Set(on).size !== on.length) return "two cards lie on one block";
  if (on.some((b) => b < 0 || b >= len)) return "a card lies off the course";
  return null;
}

describe("a hand at the course", () => {
  it("never loses a card and never lays one twice, whatever is put where", () => {
    const all = fights();
    expect(all.length).toBeGreaterThan(5);
    let took = 0;
    let gone = 0;
    for (const [i, f] of all.entries()) {
      const roll = rolls(100 + i);
      const turn = engine.observe(f.s).turn!;
      const cards = handOf(f.s);
      let s = f.s;
      for (let n = 0; n < Math.ceil(4000 / all.length); n++) {
        const uid = cards[Math.floor(roll() * cards.length)]!;
        const at = Math.floor(roll() * (turn.course.len + 1));
        const k = roll();
        const key = k < 0.6 ? KEY.move(uid, at) : k < 0.9 ? KEY.lay(uid, at) : KEY.lift(uid);
        const r = engine.step(s, key);
        if (!r.ok) continue;
        took++;
        gone += Math.max(0, s.row.length - r.state.row.length);
        expect(wrong(r.state, s, turn.widths, turn.course.len), `${f.id}: ${key} on ${JSON.stringify(s.row)}`).toBeNull();
        // A Work is a step of the whole fight: the pack is asked of one row in twelve.
        if (took % 12 === 0) expect(engine.step(r.state, KEY.work).ok, `${f.id}: ${key} leaves a row the pack takes`).toBe(true);
        s = r.state;
      }
    }
    expect(took).toBeGreaterThan(1500);
    expect(gone).toBeGreaterThan(50);
  });

  it("offers each move it takes, made by a drag, and shows before it what it leaves", () => {
    let moved = 0;
    for (const [i, f] of fights().entries()) {
      const roll = rolls(900 + i);
      let s = f.s;
      let o = engine.observe(s);
      for (let n = 0; n < 4; n++) {
        const keep = JSON.stringify(s);
        const lays = o.legal.filter((l) => l.action.t === "lay" || l.action.t === "move" || l.action.t === "lift");
        if (lays.length === 0) break;
        const l = lays[Math.floor(roll() * lays.length)]!;
        const r = engine.step(s, l.key);
        if (!r.ok) throw new Error(`${f.id}: ${l.key} is offered and refused`);
        const after = engine.observe(r.state);
        const shown = whatIf(o, l.key)!;
        expect(shown.row).toEqual(after.row);
        const read = (t: CourseTurn | null) => ({ ...t!, spots: {}, moves: {} });
        expect(read(shown.turn), `${f.id}: ${l.key}`).toEqual(read(after.turn));
        expect(JSON.stringify(s), "nothing is stepped").toBe(keep);
        expect(whatIf(o, l.key), "a place is reckoned once").toBe(shown);
        if (l.action.t === "move") {
          moved++;
          const a = l.action;
          const from = o.row.find((x) => x.uid === a.card);
          const g = gestures(l, o);
          expect(g).toMatchObject({ kind: "drag", from: from === undefined ? handCard(a.card) : laidCard(a.card, from.at) });
          // The gesture's own drag, from the card's middle to its target's, makes the move.
          const over = /data-drop="([^"]+)"/.exec((g as { readonly to: string }).to)![1]!;
          expect(letGo(o.turn!, { uid: a.card, over, on: { x: 300, w: 100 }, x: 350 })).toMatchObject({ key: l.key });
        }
        s = r.state;
        o = after;
      }
    }
    expect(moved).toBeGreaterThan(3);
  });

  it("asks for nothing but a lay, a lift and a move", () => {
    const o = engine.observe(fights()[0]!.s);
    expect(whatIf(o, KEY.work)).toBeNull();
    expect(whatIf(o, "lay:999@0" as ActionKey)).toBeNull();
  });
});

describe("letting go of a card", () => {
  const lay = (uid: number, at: number) => ({ key: KEY.lay(uid, at) });
  const move = (uid: number, at: number) => ({ key: KEY.move(uid, at), back: [] });
  // Card 1 lies on block 1, the two-wide card 2 on blocks 3 and 4 of five; card 3 is in the hand.
  const turn = { onThing: {}, widths: { 1: 1, 2: 2, 3: 1 }, spots: { 3: [move(3, 0), lay(3, 1), move(3, 2), move(3, 3), { why: "Block 5 is frozen." }] }, moves: { 1: [null, move(1, 1), move(1, 2), move(1, 3), { why: "Block 5 is frozen." }], 2: [move(2, 0), move(2, 1), null, { why: "Block 5 is frozen." }] } } as unknown as CourseTurn;
  // Its own middle over the middle of a block, or `along` of the way over it.
  const held = (uid: number, over: string | null, along = 0.5) => ({ uid, over, on: { x: 500, w: 100 }, x: 500 + 100 * along });

  it("takes a laid card back to the hand off the course, and leaves it where it lies on its own block", () => {
    expect(letGo(turn, held(1, null))).toEqual({ key: KEY.lift(1) });
    expect(letGo(turn, held(1, DROP.block(0)))).toBeNull();
    expect(letGo(turn, held(3, null))).toBeNull();
  });

  // As asked, 2026-12-23: "A card let go near a block lands on it. From the top of the blocks down to the hand, the
  // nearest free block takes it."
  it("goes to the nearest block that takes it, from one that refuses it, and says why only where none does", () => {
    expect(letGo(turn, held(1, DROP.block(4)))).toMatchObject({ key: KEY.move(1, 3) });
    expect(letGo(turn, held(3, DROP.block(4)))).toMatchObject({ key: KEY.lay(3, 1) });
    const shut = { onThing: {}, widths: { 3: 1 }, spots: { 3: [{ why: "Block 1 is frozen." }, { why: "Block 2 is frozen." }] }, moves: {} } as unknown as CourseTurn;
    expect(letGo(shut, held(3, DROP.block(1)))).toEqual({ why: "Block 2 is frozen.", at: 1 });
    expect(letGo(shut, held(3, DROP.near(0)))).toEqual({ why: "Block 1 is frozen.", at: 0 });
    // The shell is told the same of each block: its own, which a laid card stays on, and one that sends it on, are places for it.
    expect([0, 1, 4].map((at) => liesFrom(turn, 1, DROP.block(at)))).toEqual([true, true, true]);
    expect([liesFrom(turn, 3, DROP.block(4)), liesFrom(shut, 3, DROP.block(1)), liesFrom(null, 3, DROP.block(1))]).toEqual([true, false, false]);
  });

  it("near a block and not on it takes the nearest free one, and on a block that can make room, that one", () => {
    expect(letGo(turn, held(3, DROP.block(0)))).toMatchObject({ key: KEY.move(3, 0) });
    expect(letGo(turn, held(3, DROP.near(0)))).toEqual(lay(3, 1));
    expect(letGo(turn, held(3, DROP.near(3)))).toEqual(lay(3, 1));
    // A laid card by its own block stays there.
    expect(letGo(turn, held(1, DROP.near(0)))).toBeNull();
  });

  it("is near a block from the top of the blocks down to the hand, however far to a side, and nowhere else", () => {
    const blocks = [0, 1, 2].map((at) => ({ name: DROP.block(at), rect: { x: 100 + 110 * at, y: 400, w: 100, h: 140 } }));
    const hand = { x: 0, y: 640, w: 800, h: 200 };
    const near = (x: number, y: number) => nearBlock([{ name: "trade:Pick", rect: { x: 0, y: 0, w: 9, h: 9 } }, ...blocks], { x, y }, hand)?.name ?? null;
    expect([near(20, 420), near(150, 600), near(215, 639), near(700, 400)]).toEqual([DROP.near(0), DROP.near(0), DROP.near(1), DROP.near(2)]);
    expect([near(150, 399), near(150, 640), near(150, 900)]).toEqual([null, null, null]);
    expect(nearBlock([], { x: 150, y: 600 }, hand)).toBeNull();
  });

  it("places a wide laid card by its own middle", () => {
    // On the line between its own two blocks, from either side of it, it lies where it lay.
    expect(letGo(turn, held(2, DROP.block(2), 1))).toBeNull();
    expect(letGo(turn, held(2, DROP.block(3), 0))).toBeNull();
    expect(letGo(turn, held(2, DROP.block(1), 1))).toMatchObject({ key: KEY.move(2, 1) });
    expect(letGo(turn, held(2, DROP.block(1), 0.2))).toMatchObject({ key: KEY.move(2, 0) });
    expect(letGo(turn, held(2, DROP.block(0), 0.5))).toMatchObject({ key: KEY.move(2, 0) });
  });

  // Regression (a player's notes, 2026-12-22): a Mattock let go over blocks 2 and 3, held by its middle on the line between
  // them, was refused, and later laid on 3 and 4: the pointer's block was always its first.
  it("lays a wide hand card on the blocks it lies over, and on the nearest that take it where those refuse", () => {
    const free = { onThing: {}, widths: { 4: 2 }, spots: { 4: [lay(4, 0), lay(4, 1), lay(4, 2), lay(4, 3), { why: "It runs past the end." }] }, moves: {} } as unknown as Parameters<typeof letGo>[0];
    // On the line between blocks 2 and 3, from either side of it.
    expect(letGo(free, held(4, DROP.block(1), 1))).toEqual(lay(4, 1));
    expect(letGo(free, held(4, DROP.block(2), 0))).toEqual(lay(4, 1));
    // Nearer the next line, the blocks at its sides.
    expect(letGo(free, held(4, DROP.block(2), 0.9))).toEqual(lay(4, 2));
    expect(letGo(free, held(4, DROP.block(2), 0.2))).toEqual(lay(4, 1));
    // The end of the course, and a block that refuses it.
    expect(letGo(free, held(4, DROP.block(4), 0.9))).toEqual(lay(4, 3));
    const frozen = { ...free, spots: { 4: [lay(4, 0), { why: "Block 3 is frozen." }, { why: "Block 3 is frozen." }, lay(4, 3), { why: "It runs past the end." }] } } as unknown as Parameters<typeof letGo>[0];
    expect(letGo(frozen, held(4, DROP.block(1), 0.9))).toEqual(lay(4, 0));
    expect(letGo(frozen, held(4, DROP.block(2), 0.5))).toEqual(lay(4, 3));
  });

  it("is nothing a page of another moment answers", () => {
    expect(whatIf({} as DelveObs, KEY.lift(1))).toBeNull();
  });
});
