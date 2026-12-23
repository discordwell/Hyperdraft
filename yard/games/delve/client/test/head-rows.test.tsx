// How the foes' intents stand over their heads beside each other (phone/fight.tsx `headRows`; fight.tsx `FoeHead`), on
// the page at the phone's sizes and the desk's. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/head-rows.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyId } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { IntentRow, JOINED_GAP } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { headMarks } from "../fight.tsx";
import client from "../index.tsx";
import type { HeadForm, HeadMark, HeadRow } from "../phone/fight.tsx";
import { HEAD_MARK, HEAD_U_LEAST, headRows, headWidth } from "../phone/fight.tsx";
import { glyphTitle } from "../phone/hand.tsx";
import { PHONE_SIZES, TAP, TEXT_LEAST } from "../phone/rect.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { intentLine, intentOf } from "../table.tsx";
import { script } from "./scripted.ts";

/** The kit's four phones and the shell's smallest phone box; the desk's least size and two common ones. */
const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];
const DESKS: readonly Size[] = [{ w: 1024, h: 768 }, { w: 1280, h: 720 }, { w: 1440, h: 900 }];

/** The page's store on a state, loaded once for every size it is drawn at. */
const stores = new WeakMap<DelveState, Store<Shape>>();
function storeOf(state: DelveState): Store<Shape> {
  const was = stores.get(state);
  if (was !== undefined) return was;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  stores.set(state, store);
  return store;
}

function page(state: DelveState, size: Size, form: HeadForm): string {
  const store = storeOf(state);
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

type Drawn = { readonly fig: string; readonly x: number; readonly marks: readonly HeadMark[]; readonly glyphs: readonly string[]; readonly row: HeadRow; readonly tag: string };

const styled = (tag: string, k: string): number => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)`).exec(tag)?.[1]);

/** Each foe's intent as the page draws it, left to right. */
function drawn(markup: string): Drawn[] {
  return [...markup.matchAll(/<div data-head-of="([^"]*)" data-head-scale="([\d.]+)"[^>]*>/g)].flatMap((m): Drawn[] => {
    const fig = m[1]!;
    // Its middle: its own, or in its line's room (fight.tsx `headOver`), the room's left and its place in it.
    const room = new RegExp(`<div data-line-room="${fig}"[^>]*>`).exec(markup)?.[0];
    const held = new RegExp(`<div data-head-room="${fig}"[^>]*>`).exec(markup)?.[0];
    const x = held !== undefined && room !== undefined ? styled(room, "left") + styled(held, "left") : styled(m[0], "left");
    const rest = markup.slice(m.index);
    const tag = new RegExp(`<div[^>]*data-intent-of="${fig}"[^>]*>`).exec(rest)?.[0];
    if (tag === undefined) return [];
    const from = rest.indexOf(tag);
    const inner = rest.slice(from, rest.indexOf("</div>", from));
    const chips = [...inner.matchAll(/<span[^>]*data-chip-glyph="([^"]*)"[^>]*>/g)].map((c) => ({ glyph: c[1]!, n: /data-chip-n="(\d+)"/.exec(c[0])?.[1] ?? "", times: Number(/data-chip-times="(\d+)"/.exec(c[0])?.[1] ?? 1) }));
    return [{ fig, x, glyphs: chips.map((c) => c.glyph), marks: chips.map((c) => ({ digits: c.n.length, hits: c.times > 1 ? String(c.times).length : 0, name: 0 })), row: { joined: tag.includes("data-intent-joined"), u: Number(m[2]) }, tag }];
  }).sort((a, b) => a.x - b.x);
}

/** Where a foe's marks lie over the next foe's, in words: none on a page that can be read. */
const over = (rows: readonly Drawn[], form: HeadForm): string[] =>
  rows.slice(1).flatMap((b, i) => {
    const a = rows[i]!;
    const room = b.x - a.x - (headWidth(a.marks, a.row, form) + headWidth(b.marks, b.row, form)) / 2;
    return room >= -0.01 ? [] : [`${a.fig} (${a.glyphs.join(" ")}) lies ${(-room).toFixed(1)} px over ${b.fig} (${b.glyphs.join(" ")})`];
  });

// The script plays every act to reach its frames, seconds a call: made once here.
let staged: ReturnType<typeof script>["frames"] | undefined;
const frames = () => (staged ??= script(null).frames);

/**
 * The King's fight from its opening, a lamp set down on the first turn so every move shows, one page a turn; each foe
 * hurt by `hurtBy`, so the King's mend at each of his moves shows too.
 */
function kingsTurns(turns: number, hurtBy = 30): DelveState[] {
  const f = frames().find((x) => x.id === "encounter-delve_fight_20");
  if (f === undefined || f.save === null) throw new Error("no frame of the King's fight");
  let s = structuredClone(f.save) as DelveState;
  Object.assign(s.inner.run, { hp: 9000, maxHp: 9000 });
  const go = (key: string): void => {
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    s = r.state;
  };
  const v = engine.observe(s).inner.screen;
  if (v.view !== "encounter") throw new Error("not in the King's fight");
  const lamp = v.hand.find((c) => String(c.card) === "delve_lamp");
  if (lamp === undefined) throw new Error("no Lampstone in the opening hand");
  go(engine.observe(s).legal.find((l) => l.key.startsWith(`lay:${String(lamp.uid)}@`))!.key);
  const out: DelveState[] = [];
  for (let t = 0; t < turns; t++) {
    go("work");
    const hurt = structuredClone(s);
    if (hurt.inner.screen.screen !== "encounter") throw new Error("the King's fight ended");
    for (const e of hurt.inner.screen.enc.enemies) if (e.hp > hurtBy) Object.assign(e, { hp: e.hp - hurtBy });
    out.push(hurt);
  }
  return out;
}

/** The same page before his staff has cracked a block: the whole of his move is over his head. */
function uncracked(state: DelveState): DelveState {
  const s = structuredClone(state);
  if (s.inner.screen.screen !== "encounter") throw new Error("not in the King's fight");
  for (const f of Object.values((s.inner.screen.enc.mech![COURSE] as unknown as CourseState).foes ?? {})) delete (f as { at?: number }).at;
  return s;
}

describe("the foes' intents beside each other", () => {
  // Regression (2026-12-22): with a lamp lit, the King's marks (hurt, his Stand in the Dark had five: a hit, past walls,
  // Guard, Rise and a mend) lay over the numbers of the miners beside him, on every phone and at a desk of 1024 by 768.
  // Three at most since 2026-12-23, as the first hit of each move stands on the block his staff cracked. With no crack in
  // the course all four of a move's marks stand over his head, as they did: his four moves are tried so too.
  it("draws each of the King's moves clear of the miners beside him, at every phone's size and the desk's, for eight turns", () => {
    const eight = kingsTurns(8);
    const turns = [...eight, ...eight.slice(0, 4).map(uncracked)];
    const met = new Set<string>();
    let longest = 0;
    let joined = 0;
    for (const [form, sizes] of [["phone", PHONES], ["desk", DESKS]] as const)
      for (const size of sizes)
        turns.forEach((s, t) => {
          const markup = page(s, size, form);
          const rows = drawn(markup);
          expect(rows.length, `${size.w}x${size.h} page ${t + 1}`).toBeGreaterThan(1);
          const v = engine.observe(s).inner.screen;
          const king = v.view === "encounter" ? v.enemies.find((e) => String(e.enemy) === "delve_stowe") : undefined;
          met.add(king!.intent!.name);
          expect(over(rows, form), `${form} ${size.w}x${size.h} page ${t + 1}`).toEqual([]);
          for (const r of rows) {
            longest = Math.max(longest, r.marks.length);
            // No number under a phone's least text.
            expect(r.row.u * HEAD_MARK.px, r.fig).toBeGreaterThanOrEqual(TEXT_LEAST - 0.001);
            if (!r.row.joined) continue;
            joined++;
            // One press, a finger's size, that lists every mark it holds.
            expect(form, r.fig).toBe("phone");
            expect(styled(r.tag, "min-height"), r.fig).toBeGreaterThanOrEqual(TAP);
            expect(styled(r.tag, "min-width"), r.fig).toBeGreaterThanOrEqual(TAP);
            const lists = /data-lists="([^"]*)"/.exec(r.tag)![1]!;
            for (const g of r.glyphs) expect(lists, `${r.fig}'s ${g}`).toContain(glyphTitle(g));
          }
        });
    // The test met every move he has, and the longest row he can have.
    expect(met).toEqual(new Set(game.content.enemies["delve_stowe" as EnemyId]!.pattern.actions.map((a) => a.name)));
    expect(longest).toBe(4);
    expect(joined).toBeGreaterThan(0);
  });

  it("draws every staged fight's intents clear of each other", () => {
    let fights = 0;
    for (const f of frames()) {
      if (f.save === null || !/^encounter-/.test(f.id)) continue;
      for (const [form, size] of [["phone", PHONES[0]!], ["phone", { w: 844, h: 390 }], ["desk", DESKS[0]!]] as const) expect(over(drawn(page(f.save as DelveState, size, form)), form), `${f.id} ${form} ${size.w}x${size.h}`).toEqual([]);
      fights++;
    }
    expect(fights).toBeGreaterThan(20);
  });

  it("leaves a row that has its room as it was: whole, each mark its own press", () => {
    const one: HeadMark = { digits: 2, hits: 0, name: 0 };
    for (const form of ["phone", "desk"] as const) expect(headRows([{ x: 100, marks: [one] }, { x: 260, marks: [one, one] }], 400, form)).toEqual([{ joined: false, u: 1 }, { joined: false, u: 1 }]);
  });

  it("keeps the last foe's row inside the page, and shrinks the row beside a joined one only where that one is at its least", () => {
    const one: HeadMark = { digits: 2, hits: 0, name: 0 };
    const five = [one, one, one, one, one];
    const [last] = headRows([{ x: 300, marks: five }], 380, "phone");
    expect(last!.joined).toBe(true);
    expect(300 + headWidth(five, last!, "phone") / 2).toBeLessThanOrEqual(380.01);
    const [a, b, c] = headRows([{ x: 0, marks: [one] }, { x: 110, marks: five }, { x: 220, marks: [one] }], 400, "phone");
    expect(b!.joined).toBe(true);
    expect(a!.u === 1 || b!.u === HEAD_U_LEAST, `the row beside it at ${a!.u}, his at ${b!.u}`).toBe(true);
    expect(a!.u).toBe(c!.u);
  });

  it("reckons a mark as the shell draws it", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const b = boxFor({ w: 844, h: 390 }, "phone");
    if (!b.ok) throw new Error("no phone box");
    const intent = { unread: false, chips: [{ glyph: "hit", n: 24, times: 2, tip: "It hits you 2 times for 24." }, { glyph: "reach", n: null, times: 1, tip: "Past walls." }] };
    const draw = (joined?: object): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(IntentRow, { figure: "e1" as never, intent: intent as never, u: 1, joined }))));
    const face = /<span class="display"[^>]*>/;
    for (const [plate, frame] of [[face.exec(draw())![0], HEAD_MARK.frame], [face.exec(draw({}))![0], HEAD_MARK.plate]] as const) {
      const [, py, px] = /padding:([\d.]+)px ([\d.]+)px/.exec(plate)!;
      expect(Number(py)).toBeGreaterThan(0);
      expect(2 * Number(px) + 2 * Number(/border:([\d.]+)px/.exec(plate)![1])).toBe(frame);
      expect(styled(plate, "font-size")).toBe(HEAD_MARK.px);
    }
    expect(Number(/<svg[^>]*width="([\d.]+)"/.exec(draw())![1])).toBe(HEAD_MARK.glyph);
    expect(styled(face.exec(draw())![0], "gap")).toBe(HEAD_MARK.gap);
    expect(JOINED_GAP).toBe(HEAD_MARK.joined);
    expect(headMarks(intent as never, false)).toEqual([{ digits: 2, hits: 1, name: 0 }, { digits: 0, hits: 0, name: 0 }]);
  });
});

describe("Work, the course's far end", () => {
  // Regression (2026-12-22): at 1024 by 768 its glyph and its word filled the button from edge to edge.
  it("draws its glyph and its word whole inside its button, at every size, and no smaller than a phone's text", () => {
    const state = kingsTurns(1)[0]!;
    for (const [form, sizes] of [["phone", PHONES], ["desk", DESKS]] as const)
      for (const size of sizes) {
        const markup = page(state, size, form);
        const from = markup.search(/<button[^>]*data-control="work"/);
        const button = markup.slice(from, markup.indexOf("</button>", from));
        const tag = /^<button[^>]*>/.exec(button)![0];
        const word = styled(tag, "font-size");
        // Four capitals take up to 0.79 of their size each in the display face, its widest letter W 0.95.
        const wide = Number(/<svg[^>]*width="([\d.]+)"/.exec(button)![1]) + styled(tag, "gap") + 4 * 0.79 * word;
        expect(wide, `${form} ${size.w}x${size.h}`).toBeLessThanOrEqual(styled(tag, "width") - 2 * 4);
        expect(word, `${form} ${size.w}x${size.h}`).toBeGreaterThanOrEqual(TEXT_LEAST);
      }
  });
});

describe("a foe that mends itself", () => {
  const king = (s: DelveState) => {
    const v = engine.observe(s).inner.screen;
    const e = v.view === "encounter" ? v.enemies.find((x) => x.name === "The King") : undefined;
    if (e === undefined) throw new Error("no King");
    return e.intent;
  };
  // Regression (2026-12-22): the King's mend had no words of its own, so each of his moves wore the "Acts" spark, and its
  // words told the whole move a second time: "mends 0, unless you have the bucket the King's menders patch him with."
  it("says what it mends once, by the health glyph and its number, and nothing while it is whole", () => {
    const whole = kingsTurns(4, 0);
    const hurt = kingsTurns(4, 30);
    whole.forEach((s, t) => {
      const [a, b] = [king(s), king(hurt[t]!)];
      expect(intentOf(a, false)!.chips.map((c) => c.glyph), `turn ${t + 2}, whole`).not.toContain("health");
      expect(intentOf(b, false)!.chips.at(-1), `turn ${t + 2}, hurt`).toMatchObject({ glyph: "health", n: 20, times: 1, tip: `${b!.name}: it mends 20.` });
      for (const i of [a, b]) {
        expect(intentOf(i, false)!.chips.map((c) => c.glyph)).not.toContain("act");
        const line = intentLine(i, false)!;
        expect(line).not.toMatch(/unless|mends 0/);
        expect(line.split(i!.name).length - 1, line).toBe(1);
      }
      expect(intentLine(b, false)).toMatch(/It mends 20\.$/);
    });
  });
});
