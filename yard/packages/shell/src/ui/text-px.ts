// The player's text sizes as numbers (theme/text.ts), for a part that lays itself out by them. A style alone says `asText`.

import { useContext, useSyncExternalStore } from "react";
import { StoreContext } from "../app/context.tsx";
import { textPx } from "../theme/text.ts";

const still = (): (() => void) => () => {};

/** A size in design px as the player has it. With no game on the page, as it is. */
export function useTextPx(): (px: number) => number {
  const store = useContext(StoreContext);
  const now = (): "normal" | "large" | "largest" => store?.getSnapshot().shell?.settings?.text ?? "normal";
  const text = useSyncExternalStore(store?.subscribe ?? still, now, now);
  return (px) => textPx(px, text);
}
