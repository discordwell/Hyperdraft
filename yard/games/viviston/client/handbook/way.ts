// The way through the wiki so far: the pages one after another, null for its first; nothing in it: it is shut.
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";

type Way = readonly (string | null)[];
export let way: Way = [];
const hears = new Set<() => void>();
export function turn(to: Way): void {
  way = to;
  for (const h of [...hears]) h();
}
export const hear = (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h));

/** What opens the shell's panel opens the handbook, before the panel is drawn. */
wiki.subscribe(() => {
  const asked = wiki.get();
  if (asked === null) return;
  const page = asked.stack.at(-1) ?? null;
  wiki.close();
  turn([...way, page]);
});
