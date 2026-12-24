// Her workbench (bench.tsx): all that the shell's own page of settings has stands on it, by the names it has there, and a
// press on a block pushes in as many as a player reads off the groove.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GameShape, Settings as Set } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import type * as Rows from "../../../../packages/shell/src/ui/settings.ts";
import type { SettingRow } from "../../../../packages/shell/src/ui/settings.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { blocksIn, pressed } from "../bench.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { benchOf } from "../skin/bench.ts";
import { script } from "./scripted.ts";

/** Whether the page fills the screen; null: the browser gives a page none. */
const filled = vi.hoisted(() => ({ is: null as boolean | null }));
vi.mock("../../../../packages/shell/src/app/screen.ts", async (real) => ({ ...(await real<object>()), useFilled: () => filled.is }));
/** Rows the shell has and no page here knows of. */
const later = vi.hoisted(() => ({ rows: [] as SettingRow[] }));
vi.mock("../../../../packages/shell/src/ui/settings.ts", async (real) => {
  const shell = await real<typeof Rows>();
  return { ...shell, useSettings: () => (({ rows, ways }) => ({ rows: [...rows, ...later.rows], ways }))(shell.useSettings()) };
});
beforeEach(() => void ((filled.is = null), (later.rows = [])));
const rowOf = (id: string, labels: readonly string[]): SettingRow => ({ id: id as SettingRow["id"], title: id, options: labels.map((label) => ({ v: label.toLowerCase(), label, line: "." })), value: labels[0]!.toLowerCase(), pick: () => {} });

const run = script(null).frames.find((f) => f.save !== null)!.save as DelveState;
const SIZES = [["desk", 1728, 934], ["desk", 1024, 768], ["phone", 844, 390], ["phone", 712, 330]] as const;

function drawn(form: "desk" | "phone", w: number, h: number, save: DelveState | null, set: Partial<Set> = {}): { readonly bench: string; readonly shell: string } {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings(set);
  if (save === null) store.toTitle();
  else store.loadFixture(save);
  store.settleNow();
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  const send = sendOf(store as unknown as Store<GameShape>), { model } = store.getSnapshot();
  const [bench, shell] = [createElement(client.views.settings!, { box: b.box, model: model!, send }), createElement(Settings)].map((page) =>
    renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, page))));
  return { bench: bench!, shell: shell! };
}
const named = (html: string, mark: string): string[] => [...html.matchAll(new RegExp(`${mark}="([^"]*)"`, "g"))].map((m) => m[1]!).sort();

describe("her workbench", () => {
  it.each(SIZES)("has all the shell's page has, by the same names, and in a run the corner's four stones over it: %s, %i by %i", (form, w, h) => {
    for (const [save, fills] of [[null, null], [run, null], [run, false], [null, true]] as const) {
      filled.is = fills;
      const { bench, shell } = drawn(form, w, h, save);
      expect(named(bench, "data-setting")).toEqual(named(shell, "data-setting"));
      // The settings' stone is lit and shuts the bench; the title has no stones.
      expect(named(bench, "data-control")).toEqual([...named(shell, "data-control"), ...(save === null ? [] : ["deck", "map", "rules", "settings-close"])].sort());
      expect(named(bench, "data-setting").filter((x) => x.startsWith("screen-"))).toEqual(fills === null ? [] : ["screen-off", "screen-on"]);
      for (const title of named(shell, 'role="radiogroup" aria-label')) expect(bench).toContain(`role="radiogroup" aria-label="${title}"`);
      for (const group of bench.split('role="radiogroup"').slice(1)) expect(group.split('role="radiogroup"')[0]!.match(/aria-checked="true"/g)).toHaveLength(1);
      expect(bench).toContain('role="dialog" aria-label="SETTINGS" data-region="drawer-settings"');
    }
  });

  it("shows how loud each is by the blocks in its groove, and none of them lit with the sound off", () => {
    const { bench } = drawn("desk", 1440, 900, run, { music: 0.7, effects: 0 });
    const input = (id: string) => bench.match(/<input[^>]*>/g)!.find((e) => e.includes(`data-setting="${id}"`))!;
    expect(input("music")).toContain('value="70"');
    expect(input("effects")).toContain('value="0"');
    expect(bench.match(/data-heard="true"/g)).toHaveLength(2);
    expect(drawn("desk", 1440, 900, run, { sound: false }).bench.match(/data-heard="false"/g)).toHaveLength(2);
    expect([0, 0.04, 0.35, 0.65, 1].map(blocksIn)).toEqual([0, 1, 4, 7, 10]);
  });

  it("pushes in the block pressed and all before it, and the last one in out again", () => {
    expect([[0, 6], [4, 6], [7, 6], [9, 2], [3, -1], [1, 0]].map(([n, i]) => pressed(n!, i!))).toEqual([7, 7, 6, 3, 0, 0]);
  });

  // What the shell gets next lies on the bench with nothing done here for it (as asked, 2026-12-24).
  it.each(SIZES)("draws a row of the shell's it knows by no name: %s, %i by %i", (form, w, h) => {
    filled.is = false;
    later.rows = [rowOf("letters", ["Normal", "Large", "Larger"]), rowOf("shutters", ["On", "Off"])];
    const { bench, shell } = drawn(form, w, h, run);
    expect(named(bench, "data-setting")).toEqual(named(shell, "data-setting"));
    expect(named(bench, "data-setting")).toEqual(expect.arrayContaining(["letters-larger", "shutters-off"]));
  });

  const [LEVER, PEGS] = [{ w: 1, holes: 0 }, { w: 52, holes: 3 }];
  it.each(SIZES.flatMap((x) => [[], [LEVER], [LEVER, PEGS], [PEGS, LEVER, PEGS, PEGS, LEVER, PEGS]].map((more) => [...x, more.length, more] as const)))("keeps its things apart and on the bench: %s, %i by %i, with %i rows more", (form, w, h, _, more) => {
    const b = benchOf({ w, h }, form === "phone", more), { top } = b;
    expect(b.more).toHaveLength(more.length);
    const things = { sound: b.sound, music: { x: b.music.x, y: b.music.foot - 14, w: b.music.pitch * 10, h: b.music.out - b.music.foot + 14 }, effects: { x: b.effects.x, y: b.effects.foot - 14, w: b.effects.pitch * 10, h: b.effects.out - b.effects.foot + 14 }, speed: b.speed, motion: b.motion, ...Object.fromEntries(b.more.map((x, i) => [`more ${i}`, x])), labels: b.labels, record: b.record, note: b.note, lamp: { x: b.lamp.x, y: b.lamp.foot - 17, w: 12, h: 17 }, ...(b.vice === null ? {} : { vice: { x: b.vice.x, y: b.vice.foot - 26, w: 34, h: 26 } }) };
    const all = Object.entries(things);
    for (const [name, t] of all) {
      expect([name, t.x >= top.x && t.x + t.w <= top.x + top.w && t.y >= top.y && t.y + t.h <= top.y + top.h]).toEqual([name, true]);
      for (const [other, o] of all) if (other > name) expect([name, other, t.x < o.x + o.w && o.x < t.x + t.w && t.y < o.y + o.h && o.y < t.y + t.h]).toEqual([name, other, false]);
    }
  });
});
