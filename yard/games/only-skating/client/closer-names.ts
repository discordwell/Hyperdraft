// What a thing looked at closer is called on its page (closer.tsx), for the gestures too (gestures.tsx).

import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";

/**
 * The names of its controls (`data-control`): the thing on its page (by the key of the act that takes it), and the button
 * that takes it. A card to take out is picked by one name, here and in the shop's deck (the shell's TakeOut), since the
 * act is one and its gesture cannot know the page.
 */
export const CLOSER = {
  at: (key: string): string => (key.startsWith("removeCard:") ? TAKE_OUT.pick(Number(key.slice("removeCard:".length))) : `closer:${key}`),
  take: "closer-take",
  /** The thing itself come up large, where a second tap on it takes it as that button does (closer.tsx `free`). */
  again: "closer-again",
} as const;
