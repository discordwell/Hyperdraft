// The corner of every page of a run: deck, map, wiki, sound, menu. Here its order, its names and its two keys; ui/Corner.tsx
// draws it, and the shell lays it over the page (app/App.tsx).
//
// The owner, 2026-12-24, in the middle of a run: "Similar logic with a wiki button. You should always have a map button
// that you can pull up because sometimes when you're taking a card, you have to decide on the map." Asked for with it, the
// same day: the same four signs in the same order on every page of a run, at the same place in every game; D for the deck
// and M for the map; the map goes away with the same press, Escape or a press beside it, and the page under it stands as
// it was.
//
// The speaker came between the wiki and the menu on 2026-12-27 (app/sound.ts has the owner's words, and its key).

import type { GameShape, Views } from "../game.ts";
import { SOUND_CONTROL } from "./sound.ts";
import type { Snapshot } from "./store.ts";

/** The signs from left to right; the menu's is the outermost. */
export const CORNER = ["deck", "map", "wiki", "sound", "menu"] as const;
export type CornerSign = (typeof CORNER)[number];

/** What each is called on the page (`data-control`): the wiki's and the menu's have the names they had on the run bar. */
export const CORNER_CONTROL: Readonly<Record<CornerSign, string>> = { deck: "deck", map: "map", wiki: "rules", sound: SOUND_CONTROL, menu: "settings" };

/** The drawers of the corner's signs. One of them shut, a drawer of the page's own that it was opened over lies there again (app/store.ts `openDrawer`). */
export const CORNER_DRAWERS: ReadonlySet<string> = new Set([CORNER_CONTROL.deck, CORNER_CONTROL.map, CORNER_CONTROL.menu]);

/** The keys of the corner, as a keycap says them. */
export const CORNER_KEY = { deck: "D", map: "M" } as const;

/** The sign this key presses, or null. */
export const cornerKey = (key: string): CornerSign | null => {
  const k = key.toUpperCase();
  return k === CORNER_KEY.deck ? "deck" : k === CORNER_KEY.map ? "map" : null;
};

/** Whether the shell lays the game's corner over this page: every page of a run, its last too. */
export function hasCorner<G extends GameShape>(views: Views<G>, snap: Snapshot<G>): boolean {
  return views.corner !== undefined && snap.shell.screen === "game";
}

/** Whether the page is the act's map itself, on which the map's sign stands pressed and opens nothing. */
export function onTheMap<G extends GameShape>(views: Views<G>, snap: Snapshot<G>): boolean {
  if (snap.shell.screen !== "game") return false;
  const route = views.route(snap.model, snap.shell);
  return route.view === "run" && route.part === undefined;
}

/**
 * Presses that sign where it stands live on the page, as a key does it: so the key does what the sign does, whatever the
 * game has it open, and nothing where none stands or something lies over it. False when there is none.
 */
export function pressSign(sign: CornerSign | null): boolean {
  if (sign === null || typeof document === "undefined") return false;
  const el = document.querySelector<HTMLElement>(`[data-region="corner"]:not([inert]) [data-control="${CORNER_CONTROL[sign]}"]`);
  if (el === null || el.closest("[inert]") !== null) return false;
  el.click();
  return true;
}
