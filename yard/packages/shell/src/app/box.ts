// The design box the page is drawn in, for the parts that are not handed it as a prop (the shell's own pages and
// drawers, a card, a plate, the title's 3D canvas): its form decides their sizes on a phone (layout/screens.ts `Form`,
// theme/phone.ts `PHONE`). Outside an app (a test that renders a page alone) there is none, and the parts draw as on desk.

import { createContext, useContext } from "react";
import type { DesignBox } from "../game.ts";
import type { Form } from "../layout/screens.ts";

export const BoxContext = createContext<DesignBox | null>(null);

/** The box the page is drawn in, or null outside an app. */
export function useDesignBox(): DesignBox | null {
  return useContext(BoxContext);
}

/** The form the page is drawn in: desk unless the app's box says phone. */
export function useForm(): Form {
  return useContext(BoxContext)?.form ?? "desk";
}
