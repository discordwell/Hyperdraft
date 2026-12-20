// Each legal action's control as the page drawn now holds it, read in the page: the frames pass (gfx/run.ts) holds
// every legal action to a control on the page, and the drive (gfx/drive.ts) opens a control that stands behind a click
// (page.ts `Gesture.behind`; the owner, LN539: a shop's removal "should only show your deck when you click and should
// allow you to back out") by the same read, so the two never disagree on what is on the page.

import type { ShellHooks } from "../src/page.ts";

/**
 * Each legal action's control: the selector of the control it is made on and whether it is on the page, and for a
 * click behind a click (`Gesture.behind`), its opener's selector and which of the elements it names are drawn (their
 * places among all it names, as a locator's `nth` counts them). The shell's own title and new-run pages, before a run,
 * are not the game's.
 *
 * A control behind a click, and its openers, are on the page when drawn: in the page, with a box, and not hidden. A
 * list mounted hidden until its opener is pressed is not yet on the page (the kit verifier, round 1, 2026-12-20: such a
 * page was read as open and its removal pressed where no one could see it), and a hidden opener opens nothing for a
 * player. Every other control is on the page when it is in it, as it always was.
 */
export type ControlsRead = {
  readonly kind: string | null;
  readonly controls: readonly {
    readonly key: string;
    readonly at: string;
    readonly on: boolean;
    readonly behind: { readonly sel: string; readonly drawn: readonly number[] } | null;
  }[];
};

/** Run in the page (`page.evaluate(controlsRead)`): self-contained. */
export function controlsRead(): ControlsRead {
  const y = (window as unknown as { __yard: Partial<ShellHooks> }).__yard;
  const kind = document.body.getAttribute("data-page-kind");
  if (y.legal === undefined || y.gesture === undefined || kind === "title" || kind === "newRun") return { kind, controls: [] };
  // Drawn as a player's browser draws it, as Playwright reads an element visible: a box, and not hidden. A box that
  // draws none of its own (display: contents) is drawn where a child of it is.
  const drawn = (el: Element): boolean => {
    const s = getComputedStyle(el);
    if (s.display === "contents") return [...el.children].some(drawn);
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden";
  };
  return {
    kind,
    controls: y.legal().flatMap((l): ControlsRead["controls"][number][] => {
      const g = y.gesture!(l.key);
      const at = g === null ? null : g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
      if (at === null) return [];
      if (g !== null && g.kind === "click" && g.behind !== undefined) {
        const first = document.querySelector(at);
        const openers = [...document.querySelectorAll(g.behind)].flatMap((el, i) => (drawn(el) ? [i] : []));
        return [{ key: l.key, at, on: first !== null && drawn(first), behind: { sel: g.behind, drawn: openers } }];
      }
      return [{ key: l.key, at, on: document.querySelector(at) !== null, behind: null }];
    }),
  };
}

/**
 * Every legal action has its control on the game's page drawn now, where its gesture says: a page that leaves one out
 * leaves the player with no way to take it. A control behind a click (LN539: a shop's removal shows the deck only once
 * a control is pressed) is not missing while a control that opens it is drawn; with neither drawn, it is.
 */
export function controlsMissing(r: ControlsRead): string[] {
  return r.controls.flatMap((c) => {
    if (c.on) return [];
    if (c.behind === null) return [`${c.key} is legal and its control ${c.at} is not on the ${r.kind} page`];
    if (c.behind.drawn.length > 0) return [];
    return [neitherDrawn(c.key, c.at, c.behind.sel, r.kind)];
  });
}

/** The fault of a legal action behind a click with neither its control nor a control that opens it drawn. */
export const neitherDrawn = (key: string, at: string, behind: string, kind: string | null): string => `${key} is legal and neither its control ${at} nor ${behind}, which opens it, is drawn on the ${kind} page (in it, with a box, and not hidden)`;
