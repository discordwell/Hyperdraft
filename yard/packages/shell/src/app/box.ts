// The design box the page is drawn in, for the parts that are not handed it as a prop (the shell's own pages and
// drawers, a card, a plate, the title's 3D canvas): its form decides their sizes on a phone (layout/screens.ts `Form`,
// theme/css.ts `PHONE`). Outside an app (a test that renders a page alone) there is none, and the parts draw as on desk.

import { createContext, useContext } from "react";
import type { DesignBox } from "../game.ts";
import type { Form } from "../layout/screens.ts";

export const BoxContext = createContext<DesignBox | null>(null);

/**
 * The last box that fitted, by the page's store: while the window asks (a phone turned upright, a window made too
 * small), the page stays drawn in it under the ask, and comes back as it was the moment the window fits again.
 * Regression (the YARD kit, 2026-12-19): the ask was drawn in place of the whole page, so a phone turned upright
 * mid-fight unmounted the page, its open drawer and the stage, and turned back the fighters walked in again.
 */
const last = new WeakMap<object, DesignBox>();
export const keepBox = (store: object, box: DesignBox): void => void last.set(store, box);
export const boxNow = (store: object): DesignBox | null => last.get(store) ?? null;

/** The box the page is drawn in, or null outside an app. */
export function useDesignBox(): DesignBox | null {
  return useContext(BoxContext);
}

/** The form the page is drawn in: desk unless the app's box says phone. */
export function useForm(): Form {
  return useContext(BoxContext)?.form ?? "desk";
}
