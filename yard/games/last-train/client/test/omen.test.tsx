// The sign on the act's chart that the Hangman takes her back carriage as she comes to its tenth stop (sheet/Sheet.tsx
// `Omen`, sheet/press.ts `omenBox`): there from the act's first page where he waits, gone once he has it, over no stop and
// no name, under every stop's own press, and the same words on his own sign at the end of the line. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/omen.test.tsx --maxWorkers 2
// Regression (strangers' runs, 2026-12-24): he took it, and nothing before it said he would.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, mapView } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { textPx } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { FightKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { onChart } from "../../test/helpers/on-chart.ts";
import type { Run } from "../../test/helpers/road-stops.ts";
import client from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { TAP } from "../phone/rect.tsx";
import { layOut, standing } from "../sheet/layout.ts";
import { askedBox, namesLaid, omenBox, plateOf, titleOf } from "../sheet/press.ts";
import { attr, boxOf, esc, redraw, redrawOver, tagsWith } from "./page-at.tsx";

const WINDOWS = [{ w: 1728, h: 934, form: "desk" }, { w: 1024, h: 768, form: "desk" }, { w: 844, h: 390, form: "phone" }, { w: 800, h: 360, form: "phone" }] as const;
const HERE = "The Hangman takes your back carriage as you get here. Beat him, and you have it back.";
const ON = "The Hangman takes your back carriage on day 10. Beat him, and you have it back.";

/** The act's chart with `rows` stops taken and this boss at the end of Act 1. */
function on(rows: number, boss: FightKey = "a1_hangman", x: Run = {}): Store<Shape> {
  const s = onChart(rows, x);
  const { deal } = s.run;
  const inner: GameState = { ...s, run: { ...s.run, deal: { ...deal!, places: { ...deal!.places, 1: { ...deal!.places[1], boss: fight(boss) as CaseId } } } } };
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture({ inner, seam: [] } as LtState);
  store.settleNow();
  return store;
}
const signs = (markup: string): readonly string[] => tagsWith(markup, { "data-omen": null });
const bossSays = (markup: string): string => attr(tagsWith(markup, { "data-stop-kind": LAST_STOP })[0]!, "data-tip-line")!;

describe("the sign that the Hangman takes her back carriage", () => {
  it("stands at the row where he does it, from the act's first page to the stop before, and says so, as his own sign does", () => {
    for (const w of WINDOWS)
      for (const rows of [0, 5, 8]) {
        const { markup } = redraw(on(rows), w, w.form);
        const at = `${w.w} by ${w.h}, ${rows} taken`;
        expect(signs(markup).map((t) => attr(t, "data-tip-line")), at).toEqual([esc(HERE)]);
        expect(tagsWith(markup, { "data-omen-row": null }).map((t) => attr(t, "data-omen-row")), at).toEqual(["9"]);
        expect(bossSays(markup), at).toContain(esc(ON));
      }
  });

  it("is on the chart called up over a page too", () => {
    const store = on(3);
    for (const w of WINDOWS) expect(signs(redrawOver(store, w, w.form)).length, `${w.w}`).toBeGreaterThan(0);
  });

  it("is gone once he has it, and was never there with another boss at the end of the line, or in another act", () => {
    const none = [on(10, "a1_hangman", { train: { backCar: "taken" } }), on(3, "a1_queen"), on(3, "a1_show"), on(3, "a1_hangman", { act: 2 })];
    for (const store of none)
      for (const w of WINDOWS) {
        const { markup } = redraw(store, w, w.form);
        expect([signs(markup), tagsWith(markup, { "data-omen-row": null })]).toEqual([[], []]);
        expect(bossSays(markup)).not.toContain("back carriage");
      }
  });

  it("is no stop: nothing on it is pressed or stood on by the Tab key, and a finger's room round it lies under the stops' own", () => {
    for (const w of WINDOWS) {
      const { markup } = redraw(on(5), w, w.form);
      const [sign] = signs(markup) as [string];
      expect(sign.startsWith("<span"), sign).toBe(true);
      expect([attr(sign, "tabindex"), attr(sign, "role"), attr(sign, "data-control"), attr(sign, "data-stop")]).toEqual(["-1", "img", undefined, undefined]);
      expect(sign).toContain("z-index:-1");
      const box = boxOf(sign);
      if (w.form === "phone") expect(Math.min(box.w, box.h)).toBeGreaterThanOrEqual(TAP);
    }
  });
});

/** The sheet at each window, and over a Berth's cards. */
const SHEETS = [
  { name: "1728 by 934", w: 1696, h: 716, phone: false },
  { name: "1728 by 934, over the Berth's cards", w: 1696, h: 436, phone: false },
  { name: "1024 by 768", w: 992, h: 550, phone: false },
  { name: "844 by 390", w: 844, h: 342, phone: true },
  { name: "800 by 360", w: 800, h: 312, phone: true },
] as const;
const NAMES = ["The Wreck of the 4:15", "The Riders' Camp", "The Company Store", "The Offer", "The Revival Tent"];
const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

describe("where it stands, on Act 1's chart of 120 seeds", () => {
  it.each(SHEETS.flatMap((s) => (["normal", "largest"] as const).map((text) => ({ ...s, text }))))("$name, words $text: on the sheet, in its row's column, over no stop, no name and nobody's words", ({ text, ...s }) => {
    const tx = (px: number): number => textPx(px, text);
    const wrong: string[] = [];
    for (let seed = 1; seed <= 120; seed++)
      // With no Unknown named, and with every one.
      for (const told of [false, true]) {
        const map = mapView(game, onChart(0, { seed }).run)!;
        const laid = layOut(map, 1, s, s.phone);
        const ids = map.stops.filter((x) => x.kind !== LAST_STOP).map((x) => x.id);
        const names = Object.values(namesLaid(laid, told ? map.stops.filter((q) => q.kind === "unknown").map((q, i) => ({ id: q.id, name: NAMES[(seed + i) % NAMES.length]! })) : [], ids, [], tx)).map((n) => n.slip);
        const { plate } = omenBox(laid, 9, map.stops, names, standing(map, laid).ways, tx);
        const at = `seed ${seed}${told ? ", named" : ""}`;
        const u = laid.u;
        if (plate.x < laid.rim || plate.y < laid.rim || plate.x + plate.w > s.w - laid.rim || plate.y + plate.h > s.h - laid.rim) wrong.push(`${at}: off the sheet`);
        if (laid.rows[9]! < plate.x || laid.rows[9]! > plate.x + plate.w) wrong.push(`${at}: off its row`);
        for (const id of ids) {
          const p = laid.at[id]!;
          const hid = shared(plate, { x: p.x - 36 * u, y: p.y - 64 * u, w: 72 * u, h: 70 * u });
          if (hid > 0) wrong.push(`${at}: ${Math.round(hid)} px of ${id}`);
        }
        for (const n of names) if (shared(plate, n) > 0) wrong.push(`${at}: on a name`);
        const end = laid.at[laid.end]!;
        const his = plateOf(laid, "The Hangman Express", tx);
        if (shared(plate, { x: end.x - laid.bossW / 2, y: his.y, w: laid.bossW, h: his.h }) > 0) wrong.push(`${at}: on his name`);
        const title = titleOf(laid, tx);
        if (shared(plate, { x: title.x - 14 * title.px, y: title.y - title.px, w: 14 * title.px, h: 1.2 * title.px }) > 0) wrong.push(`${at}: on the act's name`);
        if (shared(plate, askedBox(laid, 47, tx, [plate])) > 0) wrong.push(`${at}: under the words of a stop marked`);
      }
    expect(wrong.slice(0, 12), `${wrong.length} in all`).toEqual([]);
  }, 120_000);
});
