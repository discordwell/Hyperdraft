// Whether the comic lies open, and which pages. It is asked for from the title, the menu, the wiki and by the run; the
// reader itself comes in a file of its own (`later`), before anybody can press for it.

import { later } from "../../../../packages/shell/src/app/later.ts";
import { ownKey } from "../keys.ts";
import type { Page } from "./page.ts";

export type Open = {
  readonly pages: readonly Page[];
  /** `tells`: it comes by itself, and something waits behind it. `again`: somebody opened it to read. */
  readonly why: "tells" | "again";
  /** What the last press is called. */
  readonly on: string;
  /** The page it opens at; left out, the first. */
  readonly at?: number;
  /** It can be saved, under this name. */
  readonly saves?: string;
  /** What comes after it, however it was left; `read`: the last page was turned, and it was not put away before. */
  readonly then?: (read: boolean) => void;
};
let open: Open | null = null;
const hears = new Set<() => void>(), tell = (): void => { for (const h of [...hears]) h(); };
export const hear = (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h));
export const album = (): Open | null => open;
export function openAlbum(it: Open): void { open = it; tell(); }
export function closeAlbum(read = false): void { const was = open; open = null; tell(); was?.then?.(read); }

export const READER = later(() => import("./reader.tsx"));

const KEY = ownKey("comic");
/** Whether the intro was read, or skipped, on this device. */
/** A visit under the test hooks is nobody's first run: the site takes the game's picture that way, and the comic would lie over it. */
const tried = (): boolean => new URLSearchParams(globalThis.location?.search ?? "").has("hooks");
export const introRead = (): boolean => { try { return tried() || localStorage.getItem(KEY) !== null; } catch { return true; } };
export const readIntro = (): void => { try { localStorage.setItem(KEY, "read"); } catch { /* It is told again another day. */ } };
