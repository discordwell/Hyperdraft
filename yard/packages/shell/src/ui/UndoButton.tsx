// UNDO (SPEC §6.9): takes back the last step, as far back as the run lets one go (session/way.ts), through the one
// input path; enabled while there is one. Ctrl+Z and Command+Z do the same (app/keys.ts). A game's table puts it where it
// wants it, and on any other page of a run the shell puts one beside the corner's signs where the game has none
// (`UndoHere`). It says UNDO under its arrow (the owner, 2026-12-22: "UNDO as a word"), in a box 44 px by 40 at the least.
// While a replay plays it stays as it is (SPEC §6.10): during the player's own play a press on it takes the play back
// at once, and so it does on Regular during a foe's; on Hard that press is the foe's replay's skip (app/store.ts `send`).
// Regression (shell-mend verify, round 1; three games' touch players): disabled while any replay played, a tap on it
// straight after a play found it disabled at the press and live at the release, and the browser gave it no click.

import type { ComponentProps, CSSProperties, HTMLAttributes, MouseEvent, PointerEvent, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { undoKey } from "../app/machine.ts";
import { undoStands } from "../game.ts";
import { CAME_IN } from "../session/lines.ts";
import type { Leads } from "../session/stood.ts";
import { PHONE } from "../theme/css.ts";
import { asText } from "../theme/text.ts";
import { designRect } from "./drag.ts";
import { whenHeld } from "./hold.ts";
import { refusals } from "./refused.ts";
import type { TipOpts } from "./Tip.tsx";
import { TAKES_RIGHT_CLICK, tips, useTip } from "./Tip.tsx";

/**
 * What the button's tooltip says (docs/yard/harness/WORDS.md): where one press leads ("Back to turn 3: before you played
 * Brace"), or why there is none, in words a player would be told. Regression (ask T7-undo-start, the second
 * game's slice, 2026-12-09): at every fight's start it read "Nothing to take back: the last step showed something new.",
 * where nothing had been played, and the reason was the engine's. `turn`: the game's word for one (`GameWords.turn`).
 */
export function undoLine(leads: Leads | null, why: "yet" | "kept" | "came" | "changed" | "end", turn = "turn"): string {
  if (leads !== null) {
    // What a step costs and gives is left out of what was done (session/did.ts), and of a bargain what is owed for it, a sentence or
    // two of its own ("More, for Land 4 flips in one line, or ..."); a card's name may end its sentence itself.
    const { to } = leads, did = leads.before.replace(/, for .+$/, ""), before = /[.!?]$/.test(did) ? did : `${did}.`;
    return to === null ? `Back to before ${before}` : `Back to ${"turn" in to ? `${turn} ${to.turn}` : to.stop}: before ${before}`;
  }
  if (why === "came") return `${CAME_IN} You can't go back further.`;
  if (why === "changed") return "This is as far back as you can go: the game has changed since.";
  if (why === "end") return "This is as far back as you can go.";
  return why === "kept" ? "You can't take back your last move, because it showed you something you hadn't seen." : "Nothing to undo yet.";
}

// Where a game asks whether to put its own UNDO on a page.
export { undoStands };

/** How many UNDOs the game itself has on the page now. */
let own = 0;
const told = new Set<() => void>();
const tell = (by: number): void => {
  own += by;
  for (const fn of [...told]) fn();
};
const follow = (fn: () => void): (() => void) => {
  told.add(fn);
  return () => void told.delete(fn);
};

/** Says that the page has an UNDO of the game's own while this is drawn, so that the shell puts none beside it: for a button a game draws itself. */
export function useOwnUndo(): void {
  useLayoutEffect(() => {
    tell(1);
    return () => tell(-1);
  }, []);
}

/**
 * Where the small arrow stands on the shell's own button: beside the curved one, over the word and never on it. Regression (two
 * players by hand, 2026-12-27): in the lower right corner it lay on the foot of the O, and the button read UNDQ. A button
 * laid flat by its style, the word beside the curved arrow, has room for it in that corner.
 */
const BESIDE: CSSProperties = { right: "calc(50% - 19px)", bottom: "calc(50% + 4px)" };
/** The arrow over the word. */
const LOOK: CSSProperties = { display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: "2px 4px", lineHeight: 1 };

/** How long a press stands on UNDO before the way back opens (ui/WayBack.tsx), and how far it may move meanwhile. */
const HOLD_MS = 350, SLOP = 10;
/** How far off the button the press that opened the way back goes on, in px, and was a drag of something else: a card's that began beside it (a stranger, 2026-12-24). */
const DRAGGED = 40;

/** While the press that opened the way back is still down: `gone` once it goes off the button, and not to the list. */
function draggedOff(by: HTMLElement, pointerId: number, gone: () => void): void {
  const stop = new AbortController(), { left, right, top, bottom } = by.getBoundingClientRect();
  const move = (e: globalThis.PointerEvent): void => {
    if (e.pointerId !== pointerId || Math.max(left - e.clientX, e.clientX - right, top - e.clientY, e.clientY - bottom) < DRAGGED || document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-region="way-back"] [role="menu"]')) return;
    stop.abort();
    gone();
  };
  window.addEventListener("pointermove", move, { capture: true, signal: stop.signal });
  for (const over of ["pointerup", "pointercancel"]) window.addEventListener(over, () => stop.abort(), { capture: true, signal: stop.signal });
}

/** Opens the way back by a hold, a right click, the small arrow in the button's corner, or an arrow key on the button; a short press is UNDO's own. For a button a game draws itself too. */
export function useWayBack(on: boolean): Pick<HTMLAttributes<HTMLButtonElement>, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel" | "onPointerLeave" | "onContextMenu" | "onKeyDown"> & { /** Whether the press this click ends has opened it. */ readonly opened: () => boolean; readonly open: (by: HTMLElement) => void } {
  const store = useStore();
  const press = useRef<{ readonly x: number; readonly y: number; readonly off: () => void } | null>(null);
  const did = useRef(false);
  const drop = (): void => {
    press.current?.off();
    press.current = null;
  };
  useEffect(() => drop, []);
  const open = (by: HTMLElement): void => {
    drop();
    tips.clear();
    did.current = store.openWay(by);
  };
  return {
    open,
    opened: () => did.current,
    onPointerDown: (e) => {
      did.current = false;
      drop();
      if (!on || e.button !== 0) return;
      const by = e.currentTarget, { pointerId } = e;
      const held = (): void => {
        open(by);
        if (did.current) draggedOff(by, pointerId, () => store.closeWay());
      };
      press.current = { x: e.clientX, y: e.clientY, off: whenHeld(e.timeStamp, HOLD_MS, held) };
    },
    onPointerMove: (e) => {
      if (press.current !== null && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > SLOP) drop();
    },
    onPointerUp: drop,
    onPointerCancel: drop,
    onPointerLeave: drop,
    onContextMenu: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (on && !did.current) open(e.currentTarget);
    },
    onKeyDown: (e) => {
      if (!on || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
      e.preventDefault();
      e.stopPropagation();
      open(e.currentTarget);
    },
  };
}

/** The small arrow, in the button's lower right corner, where it takes no room of the button's, or where the game's sheet puts it (`[data-way-arrow]`): a press on it, or this near, opens the way back. */
const NEAR = { x: 5, y: 7 } as const;
const onArrow = (e: MouseEvent<HTMLButtonElement>): boolean => {
  const at = e.currentTarget.querySelector("[data-way-arrow]")?.getBoundingClientRect(), k = e.currentTarget.getBoundingClientRect().width / Math.max(1, e.currentTarget.offsetWidth);
  return at !== undefined && e.clientX > at.left - NEAR.x * k && e.clientX < at.right + NEAR.x * k && e.clientY > at.top - NEAR.y * k && e.clientY < at.bottom + NEAR.y * k;
};

/** What makes a button an UNDO: spread `button` on it and draw `arrow` last in it. `on`: a press does something; `none`: nothing goes back any more. */
export type UndoPress = { readonly on: boolean; readonly none: boolean; readonly button: ComponentProps<"button">; readonly arrow: (style?: CSSProperties) => ReactNode };

/**
 * `line`: what its tooltip says where the game has words of its own; else where one press leads (`undoLine`). `first`: a
 * press takes back something the game holds that is no step of the run (its own `undo` in `Local`), so it is on without one.
 */
type OwnUndo = { readonly line?: string | undefined; readonly first?: boolean; readonly tip?: TipOpts };

/** The room the word over the button takes, design px: where there is less, at the window's top, it stands under it. */
const WORD = 40;
/**
 * As the last step of a turn has been taken back, the button says for a moment that the next press goes into the turn before. (A player by hand in
 * Make Them Work!, 2026-12-27: pressed once too often it went back over all the foes had done, without a word.)
 */
function useTurnBefore(by: RefObject<HTMLButtonElement | null>): void {
  const store = useStore(), { undoDepth, aheadDepth = 0, way } = useSnap().shell;
  const was = useRef(undoDepth);
  useEffect(() => {
    const turn = undoDepth < was.current && aheadDepth > 0 && way !== true ? store.turnBefore() : null;
    was.current = undoDepth;
    if (turn === null || by.current === null) return;
    const { x, y, w, h } = designRect(by.current);
    refusals.say(`Next: back to ${store.game.words.turn ?? "turn"} ${turn}`, { x: x + w / 2, y: y > WORD ? y - 4 : y + h + WORD });
    return () => refusals.clear();
  }, [undoDepth]);
}

function usePress({ line, first = false, tip: opts = {} }: OwnUndo = {}): UndoPress {
  const store = useStore();
  const { shell } = useSnap();
  const phone = useForm() === "phone";
  const none = shell.undoDepth === 0 && !first, way = shell.undoDepth > 0 || (shell.aheadDepth ?? 0) > 0, on = way || first;
  const { opened, open, ...hold } = useWayBack(way);
  const by = useRef<HTMLButtonElement>(null);
  useTurnBefore(by);
  // Its small arrow is named: nobody knew what the triangle was for (a player by hand, 2026-12-27).
  const opens = none ? "Press it to go forward again." : `${phone ? "Hold it" : "Press its small arrow"} for the whole way back${(shell.aheadDepth ?? 0) > 0 ? ", and forward again" : ""}.`;
  const tip = useTip({ title: "Undo", line: line ?? undoLine(store.undoLeads(), store.nothingToUndo(), store.game.words.turn), key: undoKey(), ...(way ? { opens } : {}) }, opts);
  const onClick = (e: MouseEvent<HTMLButtonElement>): void => {
    if (opened()) return;
    if (none || (way && e.detail > 0 && !phone && onArrow(e))) open(e.currentTarget);
    else store.send({ kind: "undo" });
  };
  // A finger's hold opens the way back in place of the words, which it says itself; with nothing to go to, the words say why.
  const held = way ? { ...TAKES_RIGHT_CLICK, ...hold, onPointerLeave: (e: PointerEvent<HTMLButtonElement>) => (hold.onPointerLeave?.(e), tip.onPointerLeave(e)), onPointerMove: (e: PointerEvent<HTMLButtonElement>) => (hold.onPointerMove?.(e), e.pointerType === "mouse" && tip.onPointerMove(e)) } : {};
  const button = { ref: by, type: "button", ...tip, ...held, "data-control": "undo", disabled: !on, "aria-label": "Undo", "aria-haspopup": way ? "menu" : undefined, "aria-expanded": way ? shell.way === true : undefined, onClick } as const;
  // Drawn by its edges and no `<svg>`: a game that puts a sign of its own in place of the button's drawing (a hand, seen 2026-12-24) had it here a second time.
  const arrow = (style?: CSSProperties): ReactNode => way && <i aria-hidden="true" data-way-arrow="" style={{ position: "absolute", right: 2, bottom: 2, width: 0, height: 0, border: "solid transparent", borderWidth: "5px 3.5px 0", borderTopColor: "currentColor", pointerEvents: "none", ...style }} />;
  return { on, none, button, arrow };
}

/** The style a button needs for a finger's hold to be the button's. */
export const HELD: CSSProperties = { touchAction: "manipulation", WebkitTouchCallout: "none", userSelect: "none" };

/** For an UNDO that a game draws itself: all the shell's own does, by a press, a hold, a right click, the small arrow and the keys. */
export function useUndoPress(own?: OwnUndo): UndoPress {
  useOwnUndo();
  return usePress(own);
}

function Plain(props: { readonly style?: CSSProperties }) {
  const phone = useForm() === "phone";
  const { on, none, button, arrow } = usePress();
  // Nothing goes back any more, and the way forward is still open.
  const grey: CSSProperties = none && on ? { opacity: 0.45 } : {};
  return (
    <button {...button} style={{ position: "relative", ...LOOK, fontSize: asText(phone ? 12 : 13), ...HELD, ...props.style }}>
      <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", ...grey }}>
        <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }} />
      </svg>
      <span style={grey}>UNDO</span>
      {arrow(props.style?.flexDirection === "row" ? undefined : BESIDE)}
    </button>
  );
}

/** The button where a game's own page has it. */
export function UndoButton(props: { readonly style?: CSSProperties }) {
  useOwnUndo();
  return <Plain {...props} />;
}

/**
 * UNDO on a page of a run whose game has none there: not in a fight, whose table has its own place for it, and hidden under
 * a drawer, where nothing goes back. `h`: how tall what it stands beside is.
 */
export function UndoHere(props: { readonly fight: boolean; readonly h?: number }) {
  const snap = useSnap();
  const phone = useForm() === "phone";
  // On a page drawn to text no button says that it stands there: it may have one, and the shell puts none.
  const taken = useSyncExternalStore(follow, () => own > 0, () => true);
  if (taken || props.fight || !undoStands(snap)) return null;
  const h = Math.max(props.h ?? 0, phone ? PHONE.tap : 36);
  return <Plain style={{ minWidth: phone ? PHONE.tap : 52, height: h, minHeight: 0, border: "none", padding: "0 4px", ...(snap.shell.drawer !== null ? { visibility: "hidden" } : {}) }} />;
}
