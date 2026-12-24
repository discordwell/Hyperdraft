// The player's text sizes as numbers (theme/text.ts), for a part that lays itself out by them. A style alone says `asText`.

import { useContext, useSyncExternalStore } from "react";
import { StoreContext } from "../app/context.tsx";
import { type TextSize, textFactor, textPx } from "../theme/text.ts";

const still = (): (() => void) => () => {};

/** How large the player has the words. With no game on the page, the normal size. */
function useText(): TextSize {
  const store = useContext(StoreContext);
  const now = (): TextSize => store?.getSnapshot().shell?.settings?.text ?? "normal";
  return useSyncExternalStore(store?.subscribe ?? still, now, now);
}

/** A size in design px as the player has it. */
export function useTextPx(): (px: number) => number {
  const text = useText();
  return (px) => textPx(px, text);
}

/** The one factor (theme/text.ts `textFactor`), for the part that holds a canvas or a window and hands it in. */
export const useTextFactor = (): number => textFactor(useText());
