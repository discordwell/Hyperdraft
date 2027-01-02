// Wires the shell's sound to the store (ask G5-shell-plays): the player (player.ts) hears every cue the replay lays and
// plays what the game's table asks of it (pick.ts), follows the page for its bed and the settings for its volumes, and
// starts on the player's first press. A game whose client gives no table it can play is not heard at all.

import { pageKindOf } from "../app/App.tsx";
import type { Snapshot, Store } from "../app/store.ts";
import type { GameShape, ModelOf, PageKind, ShellState, Touch, Touched, Views } from "../game.ts";
import { playable } from "../game.ts";
import { bedsFetched, bedsSoon, bedsWanted, farWanted, heardAs, placeOf, soundsOf, triedBy } from "./pick.ts";
import type { AudioWorld } from "./player.ts";
import { AudioPlayer } from "./player.ts";
import { onTried, watchTouch } from "./touch.ts";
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

/** Whether a replay plays on the page: none does under a drawer, where it waits. */
const playing = (s: Pick<ShellState, "busy" | "drawer">): boolean => s.busy && s.drawer === null;

/** The window's page. `ours`: whether what he presses there now is the script's page; before that stands his presses have been heard already (app/early-sound.ts), or are silent. */
export const pageTouched = (ours: () => boolean): Touches => (fn, store) => void watchTouch(document, drags, () => !ours() || playing(store.getSnapshot().shell), () => store.getSnapshot().shell.revision, fn);

/** A far sound whose time came while something else was heard is asked for again after so long, in ms. */
const QUIET = 1000;

/** The kind of page a snapshot of the store presents. */
const pageOf = <G extends GameShape>(views: Views<G>, s: Snapshot<G>): PageKind => pageKindOf(s.shell, s.shell.screen === "game" ? views.route(s.model, s.shell) : { view: "run" as const });

/** What lies over it, by name: the introduction's screen, or the game's own panel. */
function overOf<G extends GameShape>(views: Views<G>, s: Snapshot<G>): string | null {
  if (s.shell.screen !== "game") return null;
  return s.shell.intro ? `intro:${s.shell.introAt}` : (views.over(s.model)?.name ?? null);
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
  audio.bedHand?.({ sink: (dB, after, ms) => player.giveWay(dB, after, ms), end: (over) => player.endBeds(over), again: () => player.beginAgain(), play: (a) => player.onPage(a), music: () => player.hasMusic() });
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
  store.replayer.onPress?.((p) => player.onPress(p));
  let on: PageKind | null = null;
  let under: string | null = null;
  let shows: ModelOf<G> | null = null;
  /** How often one had gone back to another page (game.ts `ShellState.jump`). */
  let jump = 0;
  const { views } = store.game;
  audio.byItself?.((a) => player.onItself(a), () => {
    const s = store.page.getSnapshot();
    return { page: pageOf(views, s), at: placeOf(audio, s.shell.screen === "game" ? s.shown : null, s.model), busy: s.shell.busy };
  });
  // The page as it is drawn, not the store as it stands: a turn is heard with its first frame (app/turn.ts).
  const follow = () => {
    const s = store.page.getSnapshot();
    const page = pageOf(views, s);
    player.setSettings(s.shell.settings);
    // What the page shows, not where the step has got to: a boss's music goes on until the blow that ends him lands.
    const obs = s.shell.screen === "game" ? s.shown : null;
    const over = overOf(views, s);
    const turned = on === null ? null : on !== page ? (audio.page?.(on, page, obs, obs === null ? null : s.model) ?? null) : over !== under ? (audio.over?.(under, over, obs, obs === null ? null : s.model) ?? null) : shows !== null && shows !== s.model ? (audio.model?.(shows, s.model) ?? null) : null;
    // A page one goes back to came in with its sound when one was here first.
    const back = jump !== (jump = s.shell.jump ?? 0);
    on = page;
    under = over;
    shows = s.model;
    // After the hooks: what a game notes of a page that went, its music knows.
    const at = placeOf(audio, obs, s.model);
    player.setBeds(bedsWanted(audio, page, at), bedsSoon(audio, page, at), heardAs(audio, page, at), bedsFetched(audio, page, at));
    player.setHush(audio.hush?.(page, obs, obs === null ? null : s.model) ?? 0);
    player.setMuffled(audio.muffled?.(page, obs) ?? false);
    for (const a of turned === null || back ? [] : "sound" in turned ? [turned] : turned) player.onPage(a);
  };
  store.page.follow(follow);
  follow();
  // The far sounds begin with the first press. One whose time comes while a replay plays or anything is heard waits for a quiet second.
  const { far } = audio;
  const waits = (ms: number) => void setTimeout(sounds, ms);
  const next = () => waits(far!.every[0] + Math.random() * (far!.every[1] - far!.every[0]));
  const sounds = () => {
    if (store.replayer.progress() !== null || !player.quiet()) return waits(QUIET);
    const s = store.page.getSnapshot(), obs = s.shell.screen === "game" ? s.shown : null, a = farWanted(audio, pageOf(views, s), placeOf(audio, obs, s.model), obs);
    if (a !== null) player.onFar(a);
    next();
  };
  let begun = far === undefined;
  const heard = () => {
    if (begun) return;
    begun = true;
    next();
  };
  presses(() => {
    player.unlock();
    heard();
  });
  if (world.pressed?.() === true) void player.wake().then(heard);
  if (audio.touch !== undefined)
    touched?.((what, on) => {
      const a = audio.touch!(what, on);
      if (a !== null) player.onTouch(a);
    }, store);
  onTried(() => {
    const a = triedBy(audio);
    // The volume just set, whether or not the page has been drawn with it.
    player.setSettings(store.getSnapshot().shell.settings);
    if (a !== null) player.onTried(a);
  });
  shown?.((on) => player.shown(on));
  return player;
}
