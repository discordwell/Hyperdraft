// A page of the game drawn once as markup, in a store of its own.

import { type ReactElement, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Settings, Size, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { words } from "../../content/words.ts";
import { CARDS } from "../../fight/cards.ts";
import { type Shape, engine } from "../engine.ts";
import client from "../index.tsx";

type State = Shape["state"];
/** The first page of a run, and every other key of its deck is tuned. */
const chart = (): State => ((s) => ({ ...s, deck: s.deck.map((c, i) => ({ ...c, level: i % 2 })) }))(engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh));
const pick = (why: "remove" | "upgrade"): State => ({ ...chart(), asks: [{ ask: "pick", why, left: 1, price: 0, back: false, then: null }] }) as State;
/** Two keys that can be tuned. Where they are offered or sold the first is tuned and the second is not. */
export const [TUNED, PLAIN] = Object.keys(CARDS).filter((id) => words.more(id, 0)) as [string, string];
/** Pages of a run, each as its state. */
export const RUN = {
  chart,
  fight: (): State => ((r) => { if (!r.ok) throw new Error(r.reason); return r.state; })(((s) => engine.step(s, engine.legal(engine.observe(s))[0]!.key))(chart())),
  offer: (): State => ({ ...chart(), asks: [{ ask: "offer", from: "fight", gold: 0, mended: 0, gained: null, cards: [{ id: TUNED, level: 1 }, { id: PLAIN, level: 0 }], artifacts: null }] }) as State,
  shop: (): State => ({ ...chart(), place: { at: "shop", shelf: { cards: [{ id: TUNED, level: 1, price: 20, sale: false }, { id: PLAIN, level: 0, price: 16, sale: true }], artifacts: [], odd: [], removal: 20 } } }) as State,
  rest: (): State => ({ ...chart(), place: { at: "rest" } }) as State,
  remove: (): State => pick("remove"),
  tune: (): State => pick("upgrade"),
} as const satisfies Readonly<Record<string, () => State>>;

export function drawn(window: Size, form: "desk" | "phone", page: (props: ViewProps<Shape>) => ReactElement, set: Partial<Settings> = {}, run?: State): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.send({ kind: "settings", patch: set });
  if (run !== undefined) store.loadFixture(run), store.settleNow();
  const b = boxFor(window, form, true);
  if (!b.ok) throw new Error("no box");
  const props: ViewProps<Shape> = { box: b.box, model: store.getSnapshot().model, send: () => undefined };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, page(props))));
}
