// The one switch for all sound, always in sight. Here its name, its key and what it does; ui/Sound.tsx draws it.
//
// The owner, 2026-12-27: "if you're adding sound, it needs to have a mute button". So a speaker stands on every page of
// every game, beside the menu's sign: one press and nothing is heard, one more and it is back. It is the setting `sound`
// (ui/settings.ts), kept as that is. S presses it, but in a game that has a use of its own for S (`Views.keepsS`).

import type { GameShape } from "../game.ts";
import type { Store } from "./store.ts";

export const SOUND_CONTROL = "sound";
export const SOUND_KEY = "S";
/** On the page's root while the sound is off: how the page before the script says it too, which is drawn before anybody's settings are known (early.ts). */
export const MUTED = "data-muted";

export const sayMuted = (sound: boolean): void => void document.documentElement.toggleAttribute(MUTED, !sound);

export const switchSound = (store: Store<any>): void => void store.send({ kind: "settings", patch: { sound: !store.getSnapshot().shell.settings.sound } });

/** S, on any page and over whatever lies on it. */
export function soundKey<G extends GameShape>(store: Store<G>, e: Pick<KeyboardEvent, "key" | "repeat" | "ctrlKey" | "metaKey" | "altKey" | "preventDefault">): boolean {
  if (store.game.views.keepsS === true || e.key.toUpperCase() !== SOUND_KEY || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return false;
  e.preventDefault();
  switchSound(store);
  return true;
}
