// SCP-1471 on the page (client/from-far.ts; 2026-12-24): it stands as many steps off as it has left, the number over it with
// a card held is the number that stands once the card is laid, and its last step says what lands before it is taken. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/scp-1471.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { STRIKE } from "../../mechanics/cage/foes/scp_1471.ts";
import { Films } from "../filming.tsx";
import client from "../index.tsx";
import { LAST_DOOR } from "../last-door.ts";
import { wonModel } from "../room-behind.tsx";
import type { Model, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { lastShut, sceneOf } from "../table.tsx";

const SIZES = [["a desk", 1728, 934], ["a phone", 844, 390]] as const;
type Wide = readonly [number, number];

function storeOf(f: FoeFight): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  return store;
}
const boxOf = ([w, h]: Wide) => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
/** The fight's page, with a card of the hand held or none. */
function page(f: FoeFight, size: Wide, held: number | null = null): string {
  const store = storeOf(f);
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxOf(size) })));
}
const at = (steps: number): readonly string[] => [`hit ${STRIKE}${steps === 1 ? "" : " later"}`, `steps ${steps}`];

// Asked for so (2026-12-24): it is only there while he films. His camera goes off and on again, once, over the shut cage.
describe("the moment it falls", () => {
  const FRAME = 20;
  type Seen = { readonly t: number; readonly rec: string; readonly corners: boolean; readonly there: boolean; readonly still: boolean; readonly rest: string };
  /** The win over one thing shut in alone, a picture each `FRAME`, with a press at each of `presses` (ms from END TURN). */
  async function won(key: string, size: Wide, settings: Partial<Shape["model"]["shell"]["settings"]> = {}, presses: readonly ((x: Seen) => boolean)[] = []) {
    const f = foeFight([{ key, in: true }], ["put_up_bars"], { bars: 200 }), id = thingFigure(f.things[0]!), clock = new ManualClock(), box = boxOf(size);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.setSettings(settings);
    store.loadFixture(f.s as Shape["state"]);
    const within = (what: ReactNode) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what);
    const Camera = () => createElement(Films, { m: useSnap().model as unknown as Model });
    const heard = new Map<string, number>(), began = clock.now();
    store.replayer.subscribe((d) => (d.beats ?? []).forEach((b) => b.beat === "sound" && b.sound.startsWith("film.") && heard.set(b.sound, d.at! - began + (b.after ?? 0))));
    const page = await mounted(within(createElement(Camera))), seen: Seen[] = [], left = [...presses];
    await page.after(() => store.send({ kind: "act", key: "endTurn:press" as never }));
    for (let t = 0; store.replayer.busy() && t < 8000; t += FRAME) {
      const m = store.getSnapshot().model, scene = sceneOf(m, box);
      if (m.shown === null || scene === null || !scene.figures.some((x) => x.id === HERO)) break;
      const markup = renderToStaticMarkup(within(createElement(Page, { box }))), rec = /<span[^>]* data-rec="(on|off)".*?REC<\/span><\/span>/, corners = /<svg data-dress="item" aria-hidden="true"[^>]*z-live[^>]*><path.*?<\/svg>/;
      const now: Seen = { t, rec: rec.exec(markup)![1]!, corners: corners.test(markup), there: scene.figures.some((x) => x.id === id), still: lastShut(m) === "boss", rest: markup.replace(rec, "").replace(corners, "") };
      seen.push(now);
      if (left[0]?.(now) === true) await page.after(() => { left.shift(); store.replayer.skip(); });
      await page.after(() => clock.advance(FRAME));
    }
    return { seen, heard, id, box, after: store.getSnapshot().model };
  }
  const dark = (x: Seen): boolean => x.rec === "off";

  it.each(SIZES)("puts REC, the corners and it out together for half a second, all else as it was, and has them back before anything moves: %s", async (_, w, h) => {
    const { seen, heard } = await won("scp_1471", [w, h]), still = seen.filter((x) => x.still), off = seen.filter(dark);
    for (const x of seen) expect([x.corners, x.there], `${x.t} ms`).toEqual([!dark(x), !dark(x)]);
    expect(off.length * FRAME).toBeGreaterThanOrEqual(LAST_DOOR.boss.still / 3 - FRAME);
    expect(off.at(-1)!.t - off[0]!.t, "once, and not in pieces").toBe((off.length - 1) * FRAME);
    // It stands in the shut cage before and after, and what is besides them never changes.
    for (const [side, xs, least] of [["before", still.filter((x) => x.t < off[0]!.t), 700], ["after", still.filter((x) => x.t > off.at(-1)!.t), 200]] as const) expect(xs.length * FRAME, side).toBeGreaterThan(least);
    expect(off.every((x) => x.still)).toBe(true);
    // His camera is heard as it goes off, and as it goes on again.
    for (const [sound, t] of [["film.off", off[0]!.t], ["film.on", off.at(-1)!.t + FRAME]] as const) expect(Math.abs(heard.get(sound)! - t), `${sound} ${heard.get(sound)}`).toBeLessThanOrEqual(2 * FRAME);
    const [last] = still.filter((x) => x.t < off[0]!.t).slice(-1);
    for (const x of off) expect(x.rest === last!.rest, `${x.t} ms`).toBe(true);
  });

  it("never leaves the cage empty behind a press while it is", async () => {
    const { seen, id, box, after } = await won("scp_1471", [1728, 934], {}, [dark, dark]);
    expect(dark(seen.at(-1)!)).toBe(true);
    const behind = wonModel(after)!;
    expect(sceneOf(behind, box)!.figures.map((x) => x.id)).toContain(id);
  });
});
