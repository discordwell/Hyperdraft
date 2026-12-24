// The settings on the sea floor (bed.tsx) say all that the shell has to set (ui/settings.ts): a setting or a way out it adds
// or names anew lies there too, under the mark it has on the shell's own page, and what is on is what is shown on. How it
// is pressed and drawn along is test/bed.browser.ts's. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/bed.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Settings } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import type { SettingRow, SettingWay } from "../../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../../packages/shell/src/ui/settings.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { placeAt } from "../bed.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

function opened(form: "desk" | "phone", set: Partial<Settings> = {}): { readonly html: string; readonly rows: readonly SettingRow[]; readonly ways: readonly SettingWay[] } {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.setSettings(set);
  store.send({ kind: "newRun", difficulty: "regular", variant: null });
  const b = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!b.ok) throw new Error("no box");
  let said: ReturnType<typeof useSettings> | null = null;
  const Page = () => ((said = useSettings()), createElement(client.views.settings!, { box: b.box, model: store.getSnapshot().model, send: sendOf(store) }));
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page))));
  // Its sheet of styles names the same marks.
  return { html: html.replace(/<style>[\s\S]*?<\/style>/g, ""), ...said! };
}
const marks = (html: string, name: string): readonly string[] => [...html.matchAll(new RegExp(`data-${name}="([^"]+)"`, "g"))].map((m) => m[1]!);

describe("the settings on the sea floor", () => {
  it.each(["desk", "phone"] as const)("have a thing for each the shell knows, once, and a stone for each way out: %s", (form) => {
    const { html, rows, ways } = opened(form);
    expect(rows.map((r) => r.id)).toEqual(expect.arrayContaining(["sound", "music", "effects", "speed", "motion", "labels", "record"]));
    expect([...marks(html, "setting")].sort()).toEqual(rows.flatMap((r) => (r.slides === undefined ? r.options.map((x) => `${r.id}-${x.v}`) : [r.id])).sort());
    expect([...marks(html, "control")].sort()).toEqual([...ways.map((w) => w.id), "drawer-close"].sort());
    for (const said of [...rows, ...ways]) expect(html).toContain(said.id === "to-title" ? ">Title<" : said.title);
  });

  it("show what is on: an open clam for on, the crab at its place, the snail as far along as it is loud", () => {
    const { html } = opened("desk", { sound: true, labels: false, record: false, speed: "instant", motion: "reduced", music: 0.35, effects: 0 });
    const lies = (id: string): string => html.split(`data-lies="${id}"`)[1]!.split("</section>")[0]!;
    expect(["sound", "labels", "record"].map((id) => lies(id).includes("data-open"))).toEqual([true, false, false]);
    expect(["speed", "motion", "music", "effects"].map((id) => /--at:([\d.]+)/.exec(lies(id))?.[1])).toEqual(["2", "1", "0.35", "0"]);
    for (const id of ["sound", "labels", "record", "speed", "motion"]) expect(lies(id).match(/aria-checked="true"/g), id).toHaveLength(1);
  });

  it("take who is drawn along a groove to the place it is over, and never past its ends", () => {
    expect([0, 50, 150, 250, 300].map((x) => placeAt(x, 300, 3))).toEqual([0, 0, 1, 2, 2]);
    expect([Math.round(placeAt(190, 300, 3)), Math.round(placeAt(210, 300, 3))]).toEqual([1, 2]);
  });
});
