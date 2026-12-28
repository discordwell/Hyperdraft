// As asked, 2026-12-24, in these words: "A card a click of the mouse takes up goes on with the mouse, no button held". It is
// the shell's rule for a hand (docs/yard/shell/pages.md), and this game's hand is its own, so it is kept here. A card of the
// hand or one laid on the blocks, taken up by a click on a desk, is in the air as a dragged one is (ui/drag.ts `carry`): its
// place stays open, every block that takes it is framed, and over one the page is as it would be with the card laid there.
// The next click does what the page shows. A finger's tap and the keys leave a card picked up in its place, as they did.

import type { MouseEvent, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { swallowAgain } from "../../../packages/shell/src/ui/click.ts";
import type { Carried, DragState, DropTarget } from "../../../packages/shell/src/ui/drag.ts";
import { CLICK, SEAM, cancelDrags, carry, designPoint, drags, targetUnder } from "../../../packages/shell/src/ui/drag.ts";
import { controlsOnPage, pageControl } from "../../../packages/shell/src/ui/hand/page-controls.ts";
import { TAKES_CLICKS } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CourseTurn, Model } from "./shape.tsx";
import { DROP, ZONE } from "./shape.tsx";
import type { FightLayout, Held } from "./table.tsx";
import { cellAt, letGo, nearBlock, sentOff } from "./table.tsx";

type Point = { readonly x: number; readonly y: number };
/** The blocks and the hand as the page draws them, in design px. */
export type Ground = { readonly blocks: readonly DropTarget[]; readonly hand: Rect };
export const groundIn = (l: Pick<FightLayout, "course" | "hand">, len: number): Ground => ({ blocks: Array.from({ length: len }, (_, n) => ({ name: DROP.block(n), rect: cellAt(l.course, n) })), hand: l.hand });

/** What a laid card is over as near to the click that took it up as a click may slip: its own place, whichever of its blocks that is. */
const HOME = "home";

/**
 * On a control of the page, WORK first of them: the press there sends the card home and is the control's own. So the card
 * counts for nothing there, and is seen through. Regression (2026-12-24): a laid card carried onto WORK was reckoned as taken
 * back, and the press fired it from its block; and a card two blocks wide lay over all of WORK.
 */
export const ON_KEY = "key";
const carriedNow = (): boolean => drags.get()?.carried === true;
/**
 * What the fight's page is marked with while a card goes with the mouse: every click in it is the card's, on whatever it falls.
 * Regression (2026-12-24): what explains itself hears a click before the page does, so one on a wolf, on a laid card or on the
 * card's own block opened a page of the wiki over the fight.
 */
export function useClicksTaken(): { readonly [TAKES_CLICKS]?: "" } {
  return useSyncExternalStore(drags.subscribe, carriedNow, carriedNow) ? { [TAKES_CLICKS]: "" } : {};
}
/** Whether a card that goes with the mouse is there, so that every number of the page is the turn's as it is. */
export function useOnKey(): boolean {
  const on = (): boolean => drags.get()?.over === ON_KEY;
  return useSyncExternalStore(drags.subscribe, on, on);
}

/** The place a card that goes with the mouse is over: the block under the pointer, a control of the page, or the block it is beside; none in the hand. */
function placeUnder({ blocks, hand }: Ground, controls: readonly Rect[], p: Point): string | null {
  const on = targetUnder(blocks, p.x, p.y, SEAM);
  if (on !== null) return on.name;
  const control = controls.some((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  return control ? ON_KEY : (nearBlock(blocks, p, hand)?.name ?? null);
}

/** What letting go of the card in the air does where it is now (table.tsx `letGo`), dragged or going with the mouse; null for nothing. */
export function goesTo(turn: Pick<CourseTurn, "spots" | "moves" | "widths" | "onThing">, d: DragState, ground: Ground | null): ReturnType<typeof letGo> {
  return d.carried === true && (d.over === HOME || d.over === ON_KEY) ? null : letGo(turn, heldOver(d, ground));
}
/** The card in the air with the block it is over. The shell knows where its own places stand, and not where one stands that a game says itself. */
const heldOver = (d: DragState, ground: Ground | null): Held => (d.carried === true ? { ...d, on: ground?.blocks[Number(d.over?.split(":")[1])]?.rect ?? null } : d);

/** A click that takes a card up, and the card's box then. */
export type Taken = { readonly at: { readonly clientX: number; readonly clientY: number }; readonly card: Rect };
/** Whether a click is one of the mouse's own, after which a card goes on with it. */
export const byMouse = (e: Pick<MouseEvent, "type" | "detail">): boolean => e.type === "click" && e.detail !== 0 && inputKind() === "mouse";

/** What the fight's page does for a card that goes with the mouse. */
type Page = {
  readonly lay: (key: ActionKey) => void;
  readonly say: (why: string, block: number, point?: Point) => void;
  /** What a card of the hand says that was let go away from every block. */
  readonly away: (uid: number) => string;
  /** Lays the card in the place of the hand's row it is over, or does nothing and says false where it is over none (BRIEF 5.182). */
  readonly inRow: (held: DragState) => boolean;
  /** The page has no card up any more. */
  readonly drop: () => void;
  readonly blocked: () => boolean;
};

const inside = (r: Rect, p: Point): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** Lets a card go with the mouse from the click that takes it up, for as long as the page has it up (`m.aim`). Gives what takes one up. */
export function useCarried(m: Model, ground: RefObject<Ground | null>, page: Page): (uid: number, from: string, taken: Taken) => void {
  const goes = useSyncExternalStore(drags.subscribe, carriedNow, carriedNow);
  const up = useRef<{ readonly uid: number; readonly from: string; readonly start: Point; readonly stop: Carried } | null>(null);
  const ends: Carried = (back, refused) => {
    up.current?.stop(back, refused);
    up.current = null;
  };
  /** It goes home, and nothing is laid. */
  const home = (refused = false): void => {
    ends(true, refused);
    page.drop();
  };
  const click = (e: globalThis.MouseEvent): void => {
    const s = drags.get(), was = up.current, turn = m.obs?.turn ?? null;
    if (s === null || was === null || turn === null) return;
    const lies = page.inRow(s), goesOn = lies && was.from === ZONE.hand ? null : goesTo(turn, s, ground.current), at = s.at ?? s;
    if (goesOn !== null && "key" in goesOn) {
      // The second of two quick clicks takes nothing up again where the card now lies.
      swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
      const off = sentOff(turn, heldOver(s, ground.current));
      page.lay(goesOn.key);
      ends(false);
      return off === null ? undefined : page.say(off.why, off.at);
    }
    home(goesOn !== null);
    if (goesOn !== null) page.say(goesOn.why, goesOn.at);
    else if (!lies && was.from === ZONE.hand && Math.hypot(at.x - was.start.x, at.y - was.start.y) >= CLICK.near && ground.current !== null && !inside(ground.current.hand, at)) page.say(page.away(was.uid), 0, at);
  };
  const latest = useRef({ click, home, ends, page });
  latest.current = { click, home, ends, page };

  const controls = useRef<readonly Rect[]>([]);
  useLayoutEffect(() => {
    const was = up.current, held = drags.get();
    if (was !== null && held !== null && held.carried !== true) {
      // Another card is dragged.
      ends(false);
      if (m.aim === was.uid) page.drop();
    } else if (was !== null && was.uid !== m.aim) {
      // The page has it up no more: by Escape, by another card taken up, or by what was done with it.
      const lies = m.obs?.row.find((x) => x.uid === was.uid);
      ends(lies === undefined ? was.from === ZONE.hand : was.from === ZONE.block(lies.at));
    }
    // Where the page's own controls stand, read again as it is drawn.
    if (up.current !== null) controls.current = controlsOnPage();
  });
  useEffect(() => () => latest.current.ends(false), []);
  // What opens over the page puts it back.
  useEffect(() => void (m.shell.drawer != null && up.current !== null && cancelDrags()), [m.shell.drawer]);

  // The next click lets it go, wherever on the page: it is heard before what lies there, and after what lets a press go by
  // (the shell's app/App.tsx). WORK, UNDO and the corner do their own work, once the card is home. Over the hand it is laid in
  // the place it is over, as it is shown (BRIEF 5.182): one of the hand in its new place, a laid one back from the blocks.
  useLayoutEffect(() => {
    if (!goes) return;
    const root = document.getElementById("root") ?? document.body;
    const heard = (e: globalThis.MouseEvent): void => {
      const now = latest.current, on = e.target instanceof Element ? e.target : null;
      if (up.current === null) return;
      // A key's click on a block, or a script's, lays the card that is up.
      if (e.detail === 0) return void (on?.closest("[data-aimed]") != null && now.ends(false));
      if (e.defaultPrevented || e.cancelBubble || now.page.blocked()) return;
      if (on?.closest("[data-block], [data-laid]") == null && pageControl(on) !== null) return now.home();
      e.preventDefault();
      e.stopPropagation();
      now.click(e);
    };
    /** The keys, once they go to a block, and a finger have it up in its place. */
    const stays = (): void => (up.current?.from === ZONE.hand ? latest.current.ends(false) : latest.current.home());
    const other = (e: PointerEvent): void => void (e.pointerType !== "mouse" && stays());
    const focus = (e: FocusEvent): void => void (inputKind() === "keys" && e.target instanceof Element && e.target.closest("[data-aimed]") !== null && latest.current.ends(false));
    root.addEventListener("click", heard, { capture: true });
    root.addEventListener("focusin", focus);
    window.addEventListener("pointerdown", other, { capture: true });
    return () => {
      root.removeEventListener("click", heard, { capture: true });
      root.removeEventListener("focusin", focus);
      window.removeEventListener("pointerdown", other, { capture: true });
    };
  }, [goes]);

  return (uid, from, { at, card }) => {
    ends(true);
    const start = designPoint(at.clientX, at.clientY);
    // Over no block as near as this to the click that took it up, so the second of two quick ones never lays it (`CLICK`).
    const over = (x: number, y: number): string | null => (Math.hypot(x - start.x, y - start.y) < CLICK.near ? (from === ZONE.hand ? null : HOME) : ground.current === null ? null : placeUnder(ground.current, controls.current, { x, y }));
    const onLost = (): void => {
      up.current = null;
      latest.current.page.drop();
    };
    up.current = { uid, from, start, stop: carry({ uid, from, card, at, over, onLost }) };
  };
}
