// Whether the comic lies open, and which pages. It is asked for from the title, the menu, the wiki and by the run; the
// reader itself comes in a file of its own (`later`), before anybody can press for it.

import { later } from "../../../../packages/shell/src/app/later.ts";
import { ownKey } from "../keys.ts";
import { covers } from "../move/pace.ts";
import type { Page } from "./page.ts";

export type Open = {
  readonly pages: readonly Page[];
  /** `tells`: it comes by itself, and something waits behind it. `again`: somebody opened it to read. */
  readonly why: "tells" | "again";
  /** What the last press is called. */
  readonly on: string;
  /** The page it opens at; left out, the first. */
  readonly at?: number;
  /** Told of each page as it stands there. */
  readonly sees?: (id: string) => void;
  /** It can be saved, under this name. */
  readonly saves?: string;
  /** What comes after it, however it was left; `read`: the last page was turned, and it was not put away before. */
  readonly then?: (read: boolean) => void;
  /** Its last page stays, pressed, until what comes after it stands there (`gone`), and never the page it was opened on (asked for so, 2026-12-26). */
  readonly stays?: true;
  /** It was left, and does so. */
  readonly leaves?: true;
};
let open: Open | null = null;
const hears = new Set<() => void>(), tell = (): void => { for (const h of [...hears]) h(); };
export const hear = (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h));
export const album = (): Open | null => open;
export function openAlbum(it: Open): void { open = it; tell(); }
export function closeAlbum(read = false): void { const was = open; if (was?.leaves === true) return; open = was?.stays === true ? { ...was, leaves: true } : null; if (open !== null) { covers(true); setTimeout(gone, STAYS); } tell(); was?.then?.(read); }
/** The longest it stays, ms: whatever stands there then can be seen. */
const STAYS = 15_000;
/** What came after it stands there. */
export function gone(): void { if (open?.leaves !== true) return; open = null; tell(); setTimeout(() => covers(false), CLEARS); }
/** Its last page clears so fast from what stands there, ms; what that page sets up itself is done by then. */
export const CLEARS = 240;

export const READER = later(() => import("./reader.tsx"));
/** Who tells a run, with all the lines there are to tell it in (160 KB packed, 2026-12-27): a file of its own, for the intro needs nothing of it. */
export const TELLER = later(() => import("./chapter/told.ts"));

const KEY = ownKey("comic");
/** Whether the intro was read, or skipped, on this device. */
/** A visit under the test hooks is nobody's first run: the site takes the game's picture that way, and the comic would lie over it. */
const tried = (): boolean => new URLSearchParams(globalThis.location?.search ?? "").has("hooks");
export const introRead = (): boolean => { try { return tried() || localStorage.getItem(KEY) !== null; } catch { return true; } };
export const readIntro = (): void => { try { localStorage.setItem(KEY, "read"); } catch { /* It is told again another day. */ } /* the title shows her otherwise from now on */ tell(); };
