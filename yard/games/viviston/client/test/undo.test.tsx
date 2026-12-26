// The Undo button beside what one press only picks.
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameClient } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Model, Shape } from "../engine.ts";
import { engine } from "../engine.ts";
import { fresh, letGo, update } from "../local.ts";
import { skins } from "../theme.ts";

/** What the button does as it was drawn last: drawn without a browser a page says it nowhere else. */
const drawn = vi.hoisted(() => ({ press: null as ((e: object) => void) | null }));
const heard = vi.hoisted(() => <M extends Record<string, unknown>>(own: M): M => Object.fromEntries(Object.entries(own).map(([name, f]) => [name, !name.startsWith("jsx") ? f : (type: unknown, props: Record<string, unknown>, ...rest: unknown[]) => {
  if (type === "button" && props["data-control"] === "undo") drawn.press = props["onClick"] as (e: object) => void;
  return (f as (...all: unknown[]) => unknown)(type, props, ...rest);
}])) as M);
vi.mock("react/jsx-dev-runtime", async (own) => heard(await own<Record<string, unknown>>()));
vi.mock("react/jsx-runtime", async (own) => heard(await own<Record<string, unknown>>()));

const { Undo } = await import("../parts.tsx"), { waits } = await import("../point.ts");
const game = {
  id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk", "phone"], hooks: null,
  slice: { init: () => fresh, model: (i: Parameters<GameClient<Shape>["slice"]["model"]>[0]): Model => ({ obs: i.obs, newest: i.obs, purse: { blood: 1, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(i.legal.map((l) => l.key)), shell: i.shell, local: i.local }) as unknown as Model, update, letGo },
  cues: { panels: () => [], beats: () => [] },
  views: { route: () => ({ view: "run" }), over: () => null },
} as unknown as GameClient<Shape>;

// Regression (2026-12-26): on a phone the first tap on Eat a container only shows what it costs. Undo, meant for that, went back into the signal before the map, and a part left there was lost.
it("puts down what one press has picked before it takes back a step", () => {
  const store = new Store<Shape>({ game, clock: new ManualClock(), storage: memoryStore(), strict: true, randomSeed: () => 7, replayer: fakeReplayer }), steps = (): number => store.getSnapshot().shell.undoDepth, act = (begins: string): void => void store.send({ kind: "act", key: [...(store.getSnapshot().model as unknown as Model).legal].find((k) => k.startsWith(begins)) as ActionKey });
  store.setSettings({ speed: "instant" }); store.send({ kind: "newRun", difficulty: "regular", variant: null });
  act("go:"); act("f:grab:"); const taken = steps(); expect(taken).toBeGreaterThan(0);
  const undo = (): void => { renderToStaticMarkup(<StoreContext.Provider value={store as never}><Undo /></StoreContext.Provider>); drawn.press!({ target: { closest: () => null }, currentTarget: null }); };
  const back = vi.fn(); waits(back);
  undo(); expect(back).toHaveBeenCalledOnce(); expect(steps(), "only what was picked is put down").toBe(taken);
  undo(); expect(steps()).toBe(taken - 1);
  waits(back, () => false); act("f:grab:");
  undo(); expect(steps(), "what is no longer picked holds nothing up").toBe(taken - 1);
});
