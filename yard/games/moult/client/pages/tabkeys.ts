// M opens the map over any page of a run and D the deck, and the same key shuts it again, as their tabs do; so does a
// press beside what lies open. The page under it is only covered: what was picked on it stays picked. (The owner,
// 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a card, you
// have to decide on the map.")
// The shell has these keys too, for a game that gives it `views.corner` (docs/yard/shell/pages.md). Ours has its tabs sewn into the
// binding and lays its drawers on the leaf beside them, so it gives none, and the shell's do nothing here.

import { drags } from "../../../../packages/shell/src/ui/drag.ts";

export const TAB_KEYS = { deck: "D", map: "M" } as const;
/** The key that sheds her shell. It was M until 2026-12-24. */
export const MOULT_ON = "S";

const DRAWER = '[data-region^="drawer-"]';
/** What is no press beside it: the drawer, the tabs over it, and what explains something in it. */
const NOT_BESIDE = `${DRAWER}, .m-tabs-over, [role="tooltip"], [data-region="wiki"]`;
const live = (doc: Document, at: string): HTMLElement | undefined => [...doc.querySelectorAll<HTMLElement>(at)].find((el) => el.closest("[inert]") === null);

export function installTabKeys(doc: Document | undefined = globalThis.document): void {
  doc?.addEventListener("keydown", (e) => {
    const tab = (Object.keys(TAB_KEYS) as (keyof typeof TAB_KEYS)[]).find((t) => TAB_KEYS[t].toLowerCase() === e.key.toLowerCase());
    if (tab === undefined || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    // A card dragged is the pointer's until it is let go. One taken up by a click goes back to the hand as a page opens over it.
    if (drags.get() !== null && drags.get()!.carried !== true) return;
    if (e.target instanceof Element && e.target.matches('input:not([type="range"]), textarea, select')) return;
    // Whatever lies under a layer is inert: the tab that answers is the one on top.
    const on = live(doc, `[data-control="${tab}"]`);
    if (on === undefined) return;
    e.preventDefault();
    on.click();
  });
  doc?.addEventListener("click", (e) => {
    const open = live(doc, DRAWER);
    if (open === undefined || !(e.target instanceof Element) || e.target.closest(NOT_BESIDE) !== null || !e.target.isConnected) return;
    e.preventDefault();
    e.stopPropagation();
    open.querySelector<HTMLElement>('[data-control="drawer-close"]')?.click();
  }, { capture: true });
}
