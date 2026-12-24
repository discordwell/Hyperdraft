// Pages of the new look as they are drawn first, for a test: in Node, so nothing of them has come yet but what was sent for.
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StoreContext } from "../../../packages/shell/src/app/context.tsx";
import { DEFAULT_SETTINGS } from "../../../packages/shell/src/game.ts";
import { fresh } from "../client/local.ts";
import { DockPage } from "../look/dock.tsx";
import { GrowPage, handOf } from "../look/grow.tsx";
import { EMPTY } from "../look/holds.ts";
import { pictureOf } from "../look/station.tsx";
import { brings, picturesOf } from "../look/there.ts";
import type { Observation } from "../rules/observe.ts";
import type { CardOffer } from "../rules/types.ts";

function drawn(Of: ComponentType<never>, obs: Observation): string {
  const shell = { busy: false, revision: 0, settings: DEFAULT_SETTINGS, screen: "run", undoDepth: 0, save: null }, snap = { shell, offered: obs.legal }, store = { undoName: () => null, nothingToUndo: () => true, nameOf: () => "",  subscribe: () => () => undefined, getSnapshot: () => snap, send: () => undefined, game: { id: "viviston", words: {} } }, Any = Of as ComponentType<Readonly<Record<string, unknown>>>;
  const model = { obs, newest: obs, purse: obs, legal: new Set(obs.legal.map((l) => l.key)), local: fresh, shell, profile: null };
  return renderToStaticMarkup(<StoreContext.Provider value={store as never}><Any box={{ form: "desk", size: { w: 1665, h: 900 }, scale: 1, offset: { x: 0, y: 0 } }} model={model} send={() => undefined} /></StoreContext.Provider>);
}
export const dock = (obs: Observation): string => drawn(DockPage, obs);
export const grow = (obs: Observation): string => drawn(GrowPage, obs);
/** Sends for what a page of these parts shows, and is done when none of it is waited for any more. */
export const sent = async (cards: readonly CardOffer[]): Promise<void> => void (await Promise.all([EMPTY, ...cards.flatMap((c) => { const whole = handOf(c); return picturesOf({ whole, src: whole === null ? (pictureOf(c)?.src ?? null) : null }); })].map(brings)));
export { BARE, desk, phone } from "../look/dock-row.ts";
