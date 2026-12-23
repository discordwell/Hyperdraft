// Wires the shell's sound to the store (ask G5-shell-plays): the player (player.ts) hears every cue the replay lays and
// plays what the game's table asks of it (pick.ts), follows the page for its bed and the settings for its volumes, and
// starts on the player's first press. A game whose client gives no table it can play is not heard at all.

import { pageKindOf } from "../app/App.tsx";
import type { Store } from "../app/store.ts";
import type { GameShape, ModelOf, PageKind, Touch, Touched } from "../game.ts";
import { playable } from "../game.ts";
import { bedsSoon, bedsWanted, soundsOf } from "./pick.ts";
import type { AudioWorld } from "./player.ts";
import { AudioPlayer } from "./player.ts";
import { watchTouch } from "./touch.ts";
import { drags } from "../ui/drag.ts";

/** Calls `fn` on each of the player's presses, and returns what stops it: the page's are its window's (`windowPresses`). */
export type Presses = (fn: () => void) => () => void;

/** A pointer's or a key's press on the window, caught before anything under it takes it. */
export const windowPresses: Presses = (fn) => {
  // iOS Safari counts a touch's end as the gesture that may start sound, not its start.
  const types = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
  for (const t of types) window.addEventListener(t, fn, { capture: true });
  return () => {
    for (const t of types) window.removeEventListener(t, fn, { capture: true });
  };
};

/** Calls `fn` with whether the page is shown each time that changes, and returns what stops it. */
export type Shown = (fn: (shown: boolean) => void) => () => void;

/** The page shown or hidden (a tab switched, the phone locked, the app left): its document's visibility. */
export const pageShown: Shown = (fn) => {
  const on = () => fn(document.visibilityState !== "hidden");
  document.addEventListener("visibilitychange", on);
  return () => document.removeEventListener("visibilitychange", on);
};

/** Calls `fn` with each touch of the player's hand on the page (touch.ts). */
export type Touches = (fn: (what: Touch, on: Touched) => void, store: Pick<Store<GameShape>, "getSnapshot">) => void;

/** The window's page. */
export const pageTouched: Touches = (fn, store) => void watchTouch(document, drags, () => store.getSnapshot().shell.busy, () => store.getSnapshot().shell.revision, fn);

/** The kind of page the store presents. */
function pageNow<G extends GameShape>(store: Store<G>): PageKind {
  const s = store.getSnapshot();
  return pageKindOf(s.shell, s.shell.screen === "game" ? store.game.views.route(s.model, s.shell) : { view: "run" as const });
}

/** What lies over the page the store presents, by name: the introduction's screen, or the game's own panel. */
function overNow<G extends GameShape>(store: Store<G>): string | null {
  const s = store.getSnapshot();
  if (s.shell.screen !== "game") return null;
  return s.shell.intro ? `intro:${s.shell.introAt}` : (store.game.views.over(s.model)?.name ?? null);
}

/**
 * The game's sound wired to the store, or null when the game gives no table the shell can play. It starts on the
 * player's first press (`presses`), stops while the page is hidden (`shown`, when given) and hears the player's hand on
 * the page (`touched`, when given).
 */
export function installAudio<G extends GameShape>(store: Store<G>, world: AudioWorld, presses: Presses, shown?: Shown, touched?: Touches): AudioPlayer<G> | null {
  const audio = store.game.audio;
  if (!playable(audio)) return null;
  const player = new AudioPlayer<G>(audio, world, store.getSnapshot().shell.settings);
  audio.bedHand?.({ sink: (dB, after) => player.giveWay(dB, after), end: (over) => player.endBeds(over), again: () => player.beginAgain() });
  // A fault in sound never stops the replay the other listeners draw: it is noted, and the cue goes on.
  store.replayer.subscribe((d) => {
    try {
      const now = store.replayer.progress();
      const p = now?.replay === d.replay ? now : null;
      const rate = p?.rate ?? 1;
      player.onCue(d, soundsOf(audio, d), p === null ? 0 : (p.t - d.at) / rate, p === null ? 1 : p.factor / rate, d.dur / rate);
    } catch (e) {
      player.noteError(`cue ${d.seq}: ${String(e)}`);
    }
  });
  let on: PageKind | null = null;
  let under: string | null = null;
  let shows: ModelOf<G> | null = null;
  const follow = () => {
    const s = store.getSnapshot();
    const page = pageNow(store);
    player.setSettings(s.shell.settings);
    // What the page shows, not where the step has got to: a boss's music goes on until the blow that ends him lands.
    const obs = s.shell.screen === "game" ? s.shown : null;
    const over = overNow(store);
    const turned = on === null ? null : on !== page ? (audio.page?.(on, page, obs, obs === null ? null : s.model) ?? null) : over !== under ? (audio.over?.(under, over, obs) ?? null) : shows !== null && shows !== s.model ? (audio.model?.(shows, s.model) ?? null) : null;
    on = page;
    under = over;
    shows = s.model;
    // After the hooks: what a game notes of a page that went, its music knows.
    player.setBeds(bedsWanted(audio, page, obs), bedsSoon(audio, page, obs));
    for (const a of turned === null ? [] : "sound" in turned ? [turned] : turned) player.onPage(a);
  };
  store.subscribe(follow);
  follow();
  presses(() => player.unlock());
  if (audio.touch !== undefined)
    touched?.((what, on) => {
      const a = audio.touch!(what, on);
      if (a !== null) player.onTouch(a);
    }, store);
  shown?.((on) => player.shown(on));
  return player;
}
