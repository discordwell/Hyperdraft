// The last page says what the run was, whoever opened it. It once counted what it had seen itself, so a run closed and
// opened again ended on "0 fights, 0 turns, 0 moults" (2026-12-23).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import { game } from "../../content/index.ts";
import { moreOf } from "../pages/more.ts";
import { rowsOf } from "../pages/run.tsx";
import { PICTURES } from "../stage/pictures.ts";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

const clock = new ManualClock();
const openOn = (storage: ReturnType<typeof memoryStore>) => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
};
type Shell = ReturnType<typeof openOn>;

/** The state in a save. */
const stateIn = (storage: ReturnType<typeof memoryStore>) => (JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<Shell["loadFixture"]>[0] }).state;

/** What this player does next: any card it can, a moult now and then, else the first thing there is to do. */
function next(store: Shell, i: number): ActionKey {
  const { legal } = store.getSnapshot();
  const plays = legal.filter((l) => l.action.t === "play"), moult = legal.find((l) => l.action.t === "mech");
  return (i % 5 === 0 && moult !== undefined ? moult : (plays[i % Math.max(1, plays.length)] ?? legal[0]!)).key;
}

const over = (store: Shell): boolean => store.getSnapshot().legal.length === 0;
const page = (store: Shell): string => {
  const at = boxFor({ w: 1728, h: 934 });
  if (!at.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: at.box })));
};
/** Its line, its numbers, and each fight of the run at its foot. */
const told = (markup: string): readonly string[] => [/class="m-where">[^<]+/, /data-region="beat">.*?Hardest blow[^<]*/, /data-region="run-was".*/].map((x) => x.exec(markup)?.[0].match(/>[^<]+|aria-label="[^"]+: [^"]+"/g)?.join() ?? "nothing");
function press(store: Shell, key: ActionKey): void {
  const refused = store.send({ kind: "act", key });
  clock.advance(5000);
  if (refused !== null) throw new Error(`${key}: ${refused}`);
}

describe("the last page", () => {
  it("says the same of a run played through, of one closed and opened again on the way, and of its last state alone", () => {
    const [once, often] = [memoryStore(), memoryStore()];
    const through = openOn(once);
    let broken = openOn(often);
    for (const s of [through, broken]) s.newRun("regular", { seed: 3, intro: false });
    for (let i = 0; i < 3000 && !over(through); i++) {
      const key = next(through, i);
      press(through, key);
      press(broken, key);
      if (i % 7 === 0 && !over(broken)) {
        broken = openOn(often);
        broken.continueRun();
      }
    }
    expect(over(through)).toBe(true);
    const tally = moreOf(through.getSnapshot().obs).tally!;
    expect(tally.turns).toBeGreaterThan(3);
    expect(tally.blow.n).toBeGreaterThan(0);
    expect(page(broken)).toContain(`${tally.turns} turns`);
    // Each fight by itself comes to the same, and stands at the foot of the page.
    const bouts = tally.bouts!, sum = (of: "turns" | "moults"): number => bouts.reduce((n, b) => n + b[of], 0);
    expect([bouts.length, sum("turns"), sum("moults"), Math.max(...bouts.map((b) => b.blow))]).toEqual([tally.fights + 1, tally.turns, tally.moults, tally.blow.n]);
    expect(page(broken).split('data-region="run-was"')[1]!.match(/role="img"/g)).toHaveLength(bouts.length);
    expect(page(broken)).toBe(page(through));
    // The state alone, as a tool opens it, with nothing that led to it.
    const alone = openOn(memoryStore());
    alone.loadFixture(stateIn(once));
    expect(told(page(through))).not.toContain("nothing");
    expect(told(page(alone))).toEqual(told(page(through)));
    // A run that kept its numbers but not its fights shows the numbers, and nothing at the foot.
    const kept = stateIn(once) as unknown as { readonly run: { readonly mech: { readonly moult: { readonly tally: { bouts?: unknown } } } } };
    delete kept.run.mech.moult.tally.bouts;
    alone.loadFixture(kept as never);
    expect(told(page(alone))).toEqual([...told(page(through)).slice(0, 2), "nothing"]);
  });

  it("goes on with a fight saved before the rules counted, and leaves out the numbers nobody has", () => {
    const storage = memoryStore(), store = openOn(storage);
    store.newRun("regular", { seed: 3, intro: false });
    press(store, next(store, 0));
    const old = JSON.parse(JSON.stringify(stateIn(storage), (key, x: unknown) => (key === "tally" ? undefined : x))) as ReturnType<typeof stateIn>;
    const again = openOn(memoryStore());
    again.loadFixture(old);
    for (let i = 0; i < 3000 && !over(again); i++) press(again, next(again, i));
    expect(over(again)).toBe(true);
    expect(told(page(again))).toEqual([expect.stringMatching(/on turn\s\d/), "nothing", "nothing"]);
  });

  // The King's Tongue stood up over "New run" (2026-12-23).
  it("has nobody in the strip at its foot stand higher than the strip, whoever beat her", () => {
    const beasts = Object.keys(game.content.enemies).filter((id) => PICTURES[`foe/${id.replaceAll("_", "-")}/rest`] !== undefined);
    expect(beasts.length).toBeGreaterThan(20);
    for (const by of beasts) {
      const { rows } = rowsOf({ bouts: [], last: { by, worn: false } }, 700, [72], 0), stood = rows.flat().flatMap((f) => f.puts);
      expect(stood).toHaveLength(2);
      for (const p of stood) expect(p.up + p.high, by).toBeLessThanOrEqual(72.01);
    }
  });
});
