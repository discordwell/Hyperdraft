// The story's pictures painted whole (the coordinator, 2026-12-23): a page with a painting of its own shows that, and one
// without is put together as before (art.tsx `panel`), so a painting is shown the day its file lands and nobody changes a
// line for it. The file is `art-runs/yard-beast/final/gloss/whole.<key>.webp`, the page's key with its slash a dot
// (`whole.scene.a3-end-gate.webp`), 1672 by 941; the painters' order names each (`art-runs/yard-beast/asks`). It is laid
// in its frame as every page is, by what must stay in it (framing.ts `PAGE_KEPT`).

import type { Size } from "../../../packages/shell/src/game.ts";
import { classWords, firstMark, warningWords } from "./skin/day_one.ts";
import { scp2006ShutIn } from "./skin/shut_in_2006.ts";
import { scp1471ShutIn } from "./skin/shut_in_1471.ts";
import { scp3199ShutIn } from "./skin/shut_in_3199.ts";
import { scp939ShutIn } from "./skin/shut_in_939.ts";

/** The paintings there are, each file's address by its page's key. */
export type Wholes = Readonly<Record<string, string | undefined>>;

const NAMED = "whole.";

/** The paintings among the art run's finals, those by their names there. */
export const wholesIn = (finals: Readonly<Record<string, string>>): Wholes =>
  Object.fromEntries(Object.entries(finals).flatMap(([name, url]) => (name.startsWith(NAMED) ? [[name.slice(NAMED.length).replaceAll(".", "/"), url]] : [])));

/** His cell on day one, which is no page of its own: the last page has it in the middle of his block (back_in.tsx). */
export const DAY_ONE = "panel/day_one";
/** A page with no painting of its own that is another's with something drawn on it: day one is the morning with one stroke on the wall. */
export const DRAWN_ON: Readonly<Record<string, { readonly page: string; readonly drawn: () => string } | undefined>> = {
  [DAY_ONE]: { page: "scene/a3-end-morning", drawn: firstMark },
  "scene/a1-close-939": { page: "scene/a1-close", drawn: scp939ShutIn },
  "scene/a1-close-2006": { page: "scene/a1-close", drawn: scp2006ShutIn },
  "scene/a2-close-1471": { page: "scene/a2-close", drawn: scp1471ShutIn },
  // Its second half has a painting to come of its own (2026-12-24), and is the first half's page until then.
  "scene/a2-close-1471-lens": { page: "scene/a2-close-1471", drawn: () => "" },
  "scene/a2-close-3199": { page: "scene/a2-close", drawn: scp3199ShutIn },
};

/** What the game writes over a painting: a painter leaves those places empty. */
const WRITTEN: Readonly<Record<string, (() => string) | undefined>> = {
  "scene/a3-end-room-open": () => warningWords("open"),
  "scene/a3-end-room-shut": () => warningWords("shut"),
  "scene/a3-end-kept": () => warningWords("shut"),
  "scene/a3-end-page": classWords,
};

/** A page's painting, with what the game writes on it, in the paintings' measure; null for one with none. */
export function wholeOf(key: string, wholes: Wholes, { w, h }: Size): string | null {
  const url = wholes[key];
  if (url !== undefined) return `<image data-whole="${key}" href="${url}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>${WRITTEN[key]?.() ?? ""}`;
  const on = DRAWN_ON[key], under = on === undefined ? null : wholeOf(on.page, wholes, { w, h });
  return under === null ? null : under + on!.drawn();
}
