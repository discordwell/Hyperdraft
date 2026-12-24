// The signals that are played by hand: their scene lies whole in every window.
// 2026-12-23: the places were laid in the pixels of one page. At 1440 by 900 two of three answers of "A Missile in Our Side" stood 208 px beyond the right edge, and at 1280 by 692 six of the seven signals had an answer that could not be pressed.

import { describe, expect, test, vi } from "vitest";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { boxOf } from "../../../packages/shell/src/layout/screens.ts";
import { faceOf, named } from "../client/face.ts";
import { rowsOf } from "../client/fit.ts";
import { signalWords } from "../client/say.ts";
import { COMES_BACK } from "../content/words.ts";
import { CALLS } from "../look/calls/index.ts";
import { fitted, HEAD, onThem } from "../look/calls/call.ts";
import { FOOT, footAt } from "../look/calls/foot.ts";
import { BODY } from "../look/body/sperm.ts";
import { lies } from "../look/flank.ts";
import { quick, begin } from "./quick.ts";

vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));

const WINDOWS = [[1280, 692], [1366, 768], [1440, 900], [1728, 934], [1920, 1080], [2560, 1300], [844, 390], /* and the edges of what is drawn at all */ [1024, 768], [1024, 640], [3440, 1300], [932, 430], [740, 330]] as const;
type Rect = { readonly what: string; readonly x: number; readonly y: number; readonly right: number; readonly foot: number };

/** What is said and what can be pressed on this signal's page, in the window's pixels. */
function placesOf(id: string, box: DesignBox): readonly Rect[] {
  const phone = box.form === "phone", lay = CALLS[id]![phone ? "phone" : "desk"], { box: on, k } = fitted(box, lay), start = begin(5), page = quick.observe({ ...start, place: { at: "signal", id }, shown: { ...start.shown, signals: [id] } }).page;
  if (!("at" in page) || page.at !== "signal") throw new Error(`no page of ${id}`);
  const small = phone ? 11.5 : Math.max(18.2, 14 / k), large = phone ? 13.5 : 23, line = phone ? 1.16 : 1.25;
  const seen = (what: string, x: number, y: number, w: number, h: number): Rect => ({ what: `${id} ${what}`, x: on.offset.x + x * on.scale, y: on.offset.y + y * on.scale, right: on.offset.x + (x + w) * on.scale, foot: on.offset.y + (y + h) * on.scale });
  return page.choices.flatMap((c) => {
    const { at: [x, y, w], thing } = lay.answers[c.id]!, { card } = named(c.gives), rows = (text: string, wide = w): number => (text === "" ? 0 : rowsOf(text, wide, small));
    const high = Math.ceil(rowsOf(signalWords(id).choice(c.id), w, large)) * large * 1.12 + (rows(c.price) + rows(c.gain) + (card === undefined ? 0 : rows(faceOf(card).text, w - (phone ? 22 : 42)))) * small * line + /* who comes back, beside their face */ c.brings.reduce((n, one) => n + (phone ? 3 : 5) + Math.max(phone ? 24 : 38, rows(COMES_BACK.when({ ...one, days: one.days === null ? null : 12 }), w - (phone ? 30 : 47)) * small * 1.1), 0);
    const words = seen(`${c.id}: its words`, x, y, w, high); if (thing === undefined) return [words];
    const [l, t, wide, tall, deg] = thing, turn = (deg * Math.PI) / 180, [a, b] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))], [ow, oh] = [wide * a + tall * b, wide * b + tall * a];
    return [words, seen(`${c.id}: the thing`, l + (wide - ow) / 2, t + (tall - oh) / 2, ow, oh)];
  });
}

/** The head of whoever stands there cut free, all of them where they are seen whole, or the whole of a painting: no word lies on that. */
function whoOf(id: string, box: DesignBox): readonly Rect[] {
  const lay = CALLS[id]![box.form === "phone" ? "phone" : "desk"], { who, too } = lay, { box: on } = fitted(box, lay);
  return [who, too].flatMap((one) => {
    if (one === undefined) return [];
    const placed = (): readonly [number, number, number, number] => {
      if (!("cut" in one)) return "to" in one ? [0, 0, one.to, on.size.h] : [one.from, on.size.h - (on.size.w - one.from), on.size.w - one.from, on.size.w - one.from];
      const k = one.at[2] / 1000; if (one.whole !== undefined) return [one.at[0], one.at[1], one.whole * k, 1000 * k];
      const [left, top] = onThem(one, one.turned === undefined ? [120, 0] : [420, 0]); return [left, top, 300 * k, 300 * k];
    };
    const [x, y, w, h] = placed(); return [{ what: `${id}: who has come`, x: on.offset.x + x * on.scale, y: on.offset.y + y * on.scale, right: on.offset.x + (x + w) * on.scale, foot: on.offset.y + (y + h) * on.scale }];
  });
}

/** The words at the head of the page. */
function headOf(id: string, box: DesignBox): Rect {
  const form = box.form === "phone" ? "phone" : "desk", lay = CALLS[id]![form], { k } = fitted(box, lay), wide = lay.words ?? { desk: 540, phone: 330 }[form], [h1, px, line] = ({ desk: [60, 21, 1.34], phone: [26, 12.5, 1.24] } as const)[form];
  const x = lay.who !== undefined && "to" in lay.who ? k * lay.who.to + HEAD[form][2] : HEAD[form][0], y = (form === "phone" ? 40 : 54) + HEAD[form][1], rows = signalWords(id).says.map((text) => rowsOf(text, wide, px)), high = h1 + rows.reduce((n, one) => n + Math.ceil(one), 0) * px * line;
  return { what: `${id}: the head`, x: box.offset.x + x * box.scale, y: box.offset.y + y * box.scale, right: box.offset.x + (x + k * wide * /* a line that is not broken ends where its last letter does */ Math.min(1, (0.44 * px * Math.max(...signalWords(id).says.map((text) => text.length))) / wide)) * box.scale, foot: box.offset.y + (y + k * high) * box.scale };
}

/** The openings of her lower cubicles. */
function cubiclesOf(id: string, box: DesignBox): readonly Rect[] {
  const { stand } = fitted(box, CALLS[id]![box.form === "phone" ? "phone" : "desk"]), on = lies(stand, stand.w), x = box.offset.x + on.x * box.scale, y = box.offset.y + on.y * box.scale, k = on.k * box.scale;
  return BODY.columns.map(({ low }, i) => ({ what: `${id}: her lower cubicles ${i}`, x: x + k * (low.x - low.wide / 2), y: y + k * (low.y - low.high / 2), right: x + k * (low.x + low.wide / 2), foot: y + k * (low.y + low.high / 2) }));
}

describe("a signal played by hand", () => {
  // Three answers and what has come share the room over her back. Regression (2026-12-24): on a phone the last line of "Stuck Together" lay under its first answer.
  for (const [w, h] of WINDOWS) test(`says nothing over other words or over who has come, ${w} by ${h}`, () => {
    const got = boxOf({ w, h }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
    const out = Object.keys(CALLS).flatMap((id) => { const words = placesOf(id, got.box).filter((r) => r.what.endsWith("its words")), all = [...words, headOf(id, got.box), ...whoOf(id, got.box)]; return words.flatMap((a, i) => all.slice(i + 1).filter((b) => a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.foot - 1 && b.y < a.foot - 1).map((b) => `${a.what} / ${b.what}`)); });
    expect(out).toEqual([]);
  });
  // Regression (2026-12-24): "None of these" stood in the middle of every page, over her lower cubicles.
  for (const [w, h] of WINDOWS) test(`has the button at its foot in a free place, ${w} by ${h}`, () => {
    const got = boxOf({ w, h }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
    const { box } = got, phone = box.form === "phone", { w: wide, h: high, up } = FOOT[phone ? "phone" : "desk"];
    const out = Object.keys(CALLS).flatMap((id) => {
      const lay = CALLS[id]![phone ? "phone" : "desk"], at = footAt(box, lay, fitted(box, lay)), seen = (x: number, right: number) => ({ x: box.offset.x + x * box.scale, right: box.offset.x + right * box.scale, y: box.offset.y + (box.size.h - up - high) * box.scale, foot: box.offset.y + (box.size.h - up) * box.scale }), it = seen(at - wide / 2, at + wide / 2);
      return [...cubiclesOf(id, box), ...placesOf(id, box), ...whoOf(id, box), { what: `${id}: Undo`, ...seen(0, phone ? 86 : 145) }].filter((b) => it.x < b.right && b.x < it.right && it.y < b.foot && b.y < it.foot).map((b) => `${b.what}, ${Math.round(b.x)} to ${Math.round(b.right)} / ${Math.round(it.x)} to ${Math.round(it.right)}`);
    });
    expect(out).toEqual([]);
  });
  for (const [w, h] of WINDOWS) test(`lies whole in a window of ${w} by ${h}`, () => {
    const got = boxOf({ w, h }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
    const out = Object.keys(CALLS).flatMap((id) => placesOf(id, got.box)).filter((r) => !(r.x >= 0 && r.y >= 0 && r.right <= w && r.foot <= h));
    expect(out).toEqual([]);
  });
});
