// The signals that are played by hand: their scene lies whole in every window.
// 2026-12-23: the places were laid in the pixels of one page. At 1440 by 900 two of three answers of "A Missile in Our Side" stood 208 px beyond the right edge, and at 1280 by 692 six of the seven signals had an answer that could not be pressed.

import { expect, test, vi } from "vitest";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { boxOf } from "../../../packages/shell/src/layout/screens.ts";
import { faceOf, named } from "../client/face.ts";
import { rowsOf } from "../client/fit.ts";
import { signalWords } from "../client/say.ts";
import { COMES_BACK } from "../content/words.ts";
import { type Slip, apart } from "../look/apart.ts";
import { CALLS } from "../look/calls/index.ts";
import { fitted } from "../look/calls/call.ts";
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

for (const [w, h] of WINDOWS) test(`every answer of every signal lies whole in a window of ${w} by ${h}, and no other answer lies on it`, () => {
  const got = boxOf({ w, h }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
  for (const id of Object.keys(CALLS)) {
    const all = placesOf(id, got.box), words = all.filter((r) => r.what.endsWith("its words"));
    expect(all.filter((r) => !(r.x >= 0 && r.y >= 0 && r.right <= w && r.foot <= h))).toEqual([]);
    expect(words.flatMap((a, i) => words.slice(i + 1).filter((b) => a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.foot - 1 && b.y < a.foot - 1).map((b) => `${a.what} / ${b.what}`))).toEqual([]);
  }
});

// Regression (reported 2026-12-26): on a phone the second slip of ten signals lay on the last line of the first.
test("the slips of a signal stand clear of each other, where they are laid if they can", () => {
  const slip = (y: number, h: number, x = 16) => ({ x, y, w: 200, h }), lies = (all: readonly Slip[], from: number, to: number) => { const downs = apart(all, all.map(() => from), to); return all.map((q, i) => [q.y + downs[i]!, q.y + downs[i]! + q.h]); };
  expect(apart([slip(110, 50), slip(172, 40), slip(120, 90, 600)], [80, 80, 20], 340)).toEqual([0, 0, 0]);
  // (reported 2026-12-26) in a small window the first line of one lay under the bar.
  expect(apart([slip(12, 90, 600)], [20], 340)).toEqual([8]);
  for (const all of [[slip(110, 80), slip(172, 60)], [slip(110, 70), slip(172, 70), slip(246, 60)], [slip(246, 60), slip(110, 90)]]) {
    const at = lies(all, 80, 340).toSorted((a, b) => a[0]! - b[0]!); expect(at[0]![0]).toBeGreaterThanOrEqual(80); expect(at.at(-1)![1]).toBeLessThanOrEqual(340);
    for (let i = 1; i < at.length; i++) expect(at[i]![0]).toBeGreaterThan(at[i - 1]![1]!);
  }
});
