// The lesson (game.ts `Coached`): what one step asks, in one sentence at the top of the picture, a ring round what it speaks
// of, and SKIP, which is there at every moment and ends all of it. A step is done by doing it on the fight page itself; one that
// can no longer be done goes back to where it began, with "Again." before its sentence, and a puzzle that went wrong twice shows its move. The store holds
// where the lesson is and the run that waits (app/store.ts `openCoached`).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, CoachedStep, PageKind, TutorialSeen } from "../game.ts";
import { LESSON_TRIES } from "../game.ts";
import { BOARDS_SAY } from "../app/Boards.tsx";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { useInputKind } from "../app/input.ts";
import { asText } from "../theme/text.ts";
import type { WindowAt } from "../ui/Frame.tsx";
import type { Box } from "./Tutorial.tsx";
import { GUIDE_WORDS, Ring, placeIn, safe, targetOf } from "./Tutorial.tsx";

/** How long what went wrong stays on the page before the step begins again, in ms. */
const LOOK = 900;
/** How long what he did is on the page alone before the next sentence, in ms (the coordinator, 2026-12-23: the panic of the caged one is seen to rise before the sentence about it). */
const SEEN = 800;

/** `covered`: a drawer or the wiki is over the page. `frame`: the window the page's picture stands in, or null for the whole `box`. */
export function CoachedLayer(props: { readonly page: PageKind; readonly covered: boolean; readonly frame: WindowAt | null; readonly box: { readonly w: number; readonly h: number } }) {
  const store = useStore();
  const snap = useSnap();
  const input = useInputKind();
  const phone = useForm() === "phone";
  const now = snap.shell.coached;
  const steps = (store.game.coached?.steps ?? []) as readonly CoachedStep<GameShape>[];
  const step = now === null ? undefined : steps[now.at];
  const seen: TutorialSeen<GameShape> = { model: snap.model, obs: snap.obs, page: props.page, step: store.lastStep(), input };
  const from = store.coachedFrom();
  // At rest, or as the page leaves the fight: the page after it is never drawn.
  const still = !snap.shell.busy || props.page !== "fight";
  const done = step !== undefined && from !== null && still && safe(() => step.done(seen, from));
  useLayoutEffect(() => {
    if (now === null || step === undefined || from === null || !still) return;
    if (done) return store.coachedNext(safe(() => steps[now.at + 1]?.serves?.(seen) ?? true));
    if (!safe(() => step.missed(seen, from))) return;
    const back = setTimeout(() => store.coachedBack(), LOOK);
    return () => clearTimeout(back);
  }, [now?.at, now?.wrong, still, done, snap.shell.revision, snap.shell.session]);
  // The step is the store's at once, so a quick hand is never held; its words come once what he did has been seen, and
  // while a replay plays they stand as he read them: their numbers are of the page at rest.
  const [told, setTold] = useState(now?.at ?? 0);
  useEffect(() => {
    if (now === null) return setTold(0);
    if (now.at === told || snap.shell.busy) return;
    const next = setTimeout(() => setTold(now.at), now.at < told ? 0 : SEEN);
    return () => clearTimeout(next);
  }, [now?.at, told, snap.shell.busy]);
  const fresh = now?.at === told;
  const said = useRef("");
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (row.current === null ? undefined : besideCorner(row.current, props.box.w)));
  if (step === undefined) said.current = "";
  else if (fresh && !snap.shell.busy && !done) said.current = safeWords(() => step.says(seen));
  const end = now !== null && step === undefined ? store.game.coached?.end : undefined;
  useEffect(() => {
    if (end === undefined || props.covered) return;
    const goes = setTimeout(() => store.endCoached(), end.ms);
    return () => clearTimeout(goes);
  }, [end, props.covered]);
  if (now === null || (step === undefined && end === undefined) || props.covered) return null;
  const room = props.frame?.rect ?? { x: 0, y: 0, ...props.box };
  const points = step !== undefined && fresh && !snap.shell.busy && (step.puzzle !== true || now.wrong >= LESSON_TRIES);
  return (
    <>
      {points && <Pointer at={safeWords(() => targetOf(step, seen))} />}
      {end !== undefined && (
        <div data-lesson-end="" onClick={() => store.endCoached()} style={{ position: "absolute", left: room.x, top: room.y, width: room.w, height: room.h, borderRadius: props.frame?.radius ?? 0, overflow: "hidden", zIndex: "calc(var(--z-flight) + 4)" }}>
          <end.View w={room.w} h={room.h} />
        </div>
      )}
      <div ref={row} data-region="guide" data-lesson-step={step?.id ?? "end"} style={{ position: "absolute", boxSizing: "border-box", left: room.x, width: room.w, top: room.y + (phone ? 4 : 14), display: "flex", justifyContent: "center", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: phone ? 10 : 18, padding: phone ? "0 0 0 12px" : "6px 6px 6px 20px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))" }}>
          <span role="status" data-words="line" style={{ fontSize: asText(phone ? 17 : 27), lineHeight: 1.2 }}>
            {step !== undefined && now.wrong > 0 && <b>{BOARDS_SAY.again} </b>}
            {end?.says ?? said.current}
          </span>
          <button type="button" data-control="lesson-skip" onClick={() => store.endCoached()} style={{ pointerEvents: "auto", flex: "none", minHeight: 44, minWidth: 44, padding: phone ? "0 10px" : "0 16px" }}>
            {GUIDE_WORDS.skip.toUpperCase()}
          </button>
        </div>
      </div>
    </>
  );
}

/** Between SKIP and the corner's first sign, design px: a finger on one is not on the other. */
const APART = 8;
/**
 * The sentence stands in the middle of the picture, and where it would reach under the corner's signs (ui/Corner.tsx) it has the room they leave and goes
 * on in a second line. Read off the page `w` wide, for a game's own sheet may lay the row elsewhere. Gives back what ends its watch over the corner's size.
 * Regression (a newcomer on a phone, 2026-12-27): with more than some thirty letters SKIP lay under the deck's sign. A finger there opened the deck, and
 * nobody could leave.
 */
function besideCorner(row: HTMLElement, w: number): (() => void) | undefined {
  const corner = row.closest('[data-region="app"]')?.querySelector<HTMLElement>('[data-region="corner"]'), box = row.firstElementChild as HTMLElement | null;
  if (corner == null || box === null) return undefined;
  const lays = (): void => {
    row.style.paddingRight = "";
    const signs = w - corner.offsetWidth, under = row.offsetLeft + box.offsetLeft + box.offsetWidth > signs - APART && row.offsetTop + box.offsetTop < corner.offsetHeight;
    if (under) row.style.paddingRight = `${row.offsetLeft + row.offsetWidth - signs + APART}px`;
  };
  lays();
  const watch = new ResizeObserver(lays);
  watch.observe(corner);
  return () => watch.disconnect();
}

const safeWords = (f: () => string): string => {
  try {
    return f();
  } catch {
    return "";
  }
};

/** What is laid over a page and hides what lies there: a card taken up large, a sheet (a game marks one of its own with `data-over-page`). */
const OVER = "[data-peek], [data-raised], [role=dialog], [data-over-page]";
/**
 * Whether one of those lies over it now.
 * Regression (a newcomer on a phone, 2026-12-27): the ring of the card he had pressed stood across the words of its large picture, and that of the foe's
 * hits across the coins of a sheet that lay over them.
 */
export function isUnder(box: HTMLElement, el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return [...box.querySelectorAll<HTMLElement>(OVER)].some((o) => {
    if (o.contains(el) || el.contains(o)) return false;
    const c = o.getBoundingClientRect();
    return Math.min(r.right, c.right) - Math.max(r.left, c.left) > 2 && Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top) > 2;
  });
}

/** The ring round what `at` names, where it stands now; none while it is not drawn, or lies under something. */
function Pointer(props: { readonly at: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<Box | null>(null);
  const measure = () => {
    const box = ref.current?.offsetParent as HTMLElement | null | undefined;
    const el = props.at === "" ? null : (box?.querySelector<HTMLElement>(props.at) ?? null);
    const to = box == null || el === null || isUnder(box, el) ? null : placeIn(box, el);
    setPlace((p) => (p === to || (p !== null && to !== null && p.x === to.x && p.y === to.y && p.w === to.w && p.h === to.h) ? p : to));
  };
  useLayoutEffect(measure);
  // What it points at moves (a card dealt, the hand closing up, a window resized): looked for in every picture.
  // Four looks a second left the ring standing beside a card that had slid (2026-12-23).
  useEffect(() => {
    let next = requestAnimationFrame(function follow() {
      measure();
      next = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(next);
  }, [props.at]);
  return (
    <>
      <span ref={ref} aria-hidden="true" style={{ position: "absolute" }} />
      {place !== null && <Ring at={place} />}
    </>
  );
}
