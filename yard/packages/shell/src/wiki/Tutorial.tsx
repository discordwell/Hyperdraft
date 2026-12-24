// The Tutorial of a game that teaches beside one whole fight (game.ts `GameClient.guided`, `tutorial`): a few words beside
// the thing to touch, one step at a time, moving on when the player does it, and over the page the way out of it, which is
// there at every moment. The store lays the fight and has the run wait under it (app/store.ts `openTutorial`). The guide
// changes no game state and takes no press but its way out's, and it waits while its fight is covered (a drawer, the wiki).
// On a phone its words never cover what they point at.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, PageKind, TutorialSeen, TutorialStep } from "../game.ts";
import { START_WORD } from "../app/starts.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { useInputKind } from "../app/input.ts";
import { asText } from "../theme/text.ts";
import { ACTING, placeTip } from "../ui/Tip.tsx";

/**
 * The step the guide is at for what is seen: from `at`, past every step done (in order). The steps' predicates are
 * the game's; one that throws counts as not done.
 */
export function stepAt<G extends GameShape>(steps: readonly TutorialStep<G>[], at: number, seen: TutorialSeen<G>): number {
  let i = at;
  while (i < steps.length && safe(() => steps[i]!.done(seen))) i++;
  return i;
}

export const safe = (f: () => boolean): boolean => {
  try {
    return f();
  } catch {
    return false;
  }
};

/** What a step points at for what is seen, a selector (`TutorialStep.at`). */
export const targetOf = <G extends GameShape>(step: Pick<TutorialStep<G>, "at">, seen: TutorialSeen<G>): string => (typeof step.at === "string" ? step.at : step.at(seen));

/** The words of a lesson's own controls: `skip` ends one that is made of steps, `leave` the Tutorial's fight. */
export const GUIDE_WORDS = { skip: "Skip", leave: "Leave" } as const;
/** How long the fight's last board stays on the page once it is won or lost, in ms. */
const LAST_LOOK = 1200;

/** `covered`: the page under the guide is covered and inert (a scene's panel, a drawer, the wiki): its words wait, since what they point at cannot be touched. */
export function TutorialLayer(props: { readonly page: PageKind; readonly covered: boolean }) {
  const store = useStore();
  const { shell } = useSnap();
  return store.inTutorial() !== "guided" || store.game.guided?.own === true ? null : <Guided key={shell.session} {...props} />;
}

function Guided(props: { readonly page: PageKind; readonly covered: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const input = useInputKind();
  const phone = useForm() === "phone";
  const steps = (store.game.tutorial ?? []) as readonly TutorialStep<GameShape>[];
  const [reached, setReached] = useState(0);
  const over = store.guidedOver();
  useEffect(() => {
    if (!over) return;
    const goes = setTimeout(() => store.leaveTutorial(), LAST_LOOK);
    return () => clearTimeout(goes);
  }, [over, store]);
  const seen: TutorialSeen<GameShape> = { model: snap.model, obs: snap.obs, page: props.page, step: store.lastStep(), input };
  const at = stepAt(steps, reached, seen);
  useEffect(() => setReached(at), [at]);
  if (props.covered) return null;
  const step = over ? undefined : steps[at];
  let said: { readonly words: string; readonly target: string } | null = null;
  if (step !== undefined && (step.when === undefined || safe(() => step.when!(seen)))) {
    try {
      said = { words: step.says(seen), target: targetOf(step, seen) };
    } catch {
      // A step that cannot say what it means says nothing.
    }
  }
  return (
    <>
      {step !== undefined && said !== null && <Bubble key={step.id} id={step.id} at={said.target} clear={step.clear} by={step.by} words={said.words} phone={phone} />}
      {/* How many steps the words above have: none where the game says them on its own page. */}
      <aside data-region="lesson" data-guided={steps.length} data-form={phone ? "phone" : "desk"}>
        <b className="display">{START_WORD.tutorial}</b>
        <button type="button" data-control="lesson-skip" onClick={() => store.leaveTutorial()}>
          {GUIDE_WORDS.leave}
        </button>
      </aside>
    </>
  );
}

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

export const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const overlap = (a: Box, b: Box): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** How much of `what` a box lies on. */
const lies = (on: Box, what: readonly Box[]): number => what.reduce((n, c) => n + overlap(on, c), 0);

/** The scale the page's box is drawn at. */
const scaleOf = (box: HTMLElement): number => (box.offsetWidth === 0 ? 1 : box.getBoundingClientRect().width / box.offsetWidth);

/** Where `el` is drawn in `box`, in its design pixels. */
export function placeIn(box: HTMLElement, el: HTMLElement): Box {
  const [b, r, scale] = [box.getBoundingClientRect(), el.getBoundingClientRect(), scaleOf(box)];
  return { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale };
}

/** The same, or null while it is out of the picture (`display: none`, which measures as nothing in the page's corner). */
export function seenIn(box: HTMLElement, el: HTMLElement): Box | null {
  const r = el.getBoundingClientRect();
  return r.width === 0 && r.height === 0 ? null : placeIn(box, el);
}

/** The ring round what the words point at. */
export const Ring = (props: { readonly at: Box }) => (
  <div data-guide-ring="" aria-hidden="true" style={{ position: "absolute", left: props.at.x - 4, top: props.at.y - 4, width: props.at.w + 8, height: props.at.h + 8, border: "var(--stroke-heavy) solid var(--focus)", borderRadius: "var(--radius)", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none" }} />
);

/** The step, in design pixels, of the places the guide tries over the whole box when none beside its target is clear. */
const SCAN = 8;

/**
 * Where the guide's box stands (its top left, in the screen box's design pixels): never over its target (`t`), and over as little of the live
 * controls as can be: first a place beside the target over none of them (`placeTip`'s order), then any place
 * in the box over the least of them, nearest the target. Its words take no press, so what they do cover can be pressed.
 *
 * `about`, what else its words speak about (game.ts `TutorialStep.clear`), it covers least of all, before any control:
 * none of it wherever a place in the box is clear of it. Regression (the owner, 2026-12-22): the Beast's first words,
 * "Click a card, then click a thing to frighten it.", stood on the numbers of two of the three things.
 */
export function guidePlace(t: Box, size: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, controls: readonly Box[], about: readonly Box[] = []): { readonly x: number; readonly y: number } {
  const fits = (at: { readonly x: number; readonly y: number }): boolean => !meets({ ...at, w: size.w, h: size.h }, t);
  /** How much of `what` it covers there, counted until that is more than `most`. */
  const over = (at: { readonly x: number; readonly y: number }, what: readonly Box[], most = Infinity): number => {
    const here = { x: at.x, y: at.y, w: size.w, h: size.h };
    let n = 0;
    for (const c of what) if ((n += overlap(here, c)) > most) break;
    return n;
  };
  const beside = placeTip(t, size, room, [t, ...about, ...controls]);
  const cx = t.x + t.w / 2;
  const cy = t.y + t.h / 2;
  // Beside a target wider than the box (a whole hand), only at its middle: at its end the words stand by something else.
  const byIt = t.w <= size.w || (beside.x <= cx && cx <= beside.x + size.w);
  if (byIt && fits(beside) && over(beside, about) === 0 && over(beside, controls) === 0) return beside;
  let best: { readonly x: number; readonly y: number } | null = null;
  let least: readonly [number, number, number] = [Infinity, Infinity, Infinity];
  const xMax = Math.max(0, room.w - size.w);
  const yMax = Math.max(0, room.h - size.h);
  for (let y = 0; y <= yMax + SCAN - 1; y += SCAN) {
    for (let x = 0; x <= xMax + SCAN - 1; x += SCAN) {
      const at = { x: Math.min(x, xMax), y: Math.min(y, yMax) };
      const far = Math.hypot(at.x + size.w / 2 - cx, at.y + size.h / 2 - cy);
      // There are some twenty thousand places: what one covers is told no further than it may still be the best yet.
      if ((least[0] === 0 && least[1] === 0 && far >= least[2]) || !fits(at)) continue;
      const spoken = over(at, about, least[0]);
      if (spoken > least[0]) continue;
      const rank = [spoken, over(at, controls, spoken < least[0] ? Infinity : least[1]), far] as const;
      const k = rank.findIndex((n, i) => n !== least[i]);
      if (k >= 0 && rank[k]! < least[k]!) {
        best = at;
        least = rank;
      }
    }
  }
  if (best !== null) return best;
  // No place beside it leaves it in sight: the far edge of the box from it.
  const at = placeTip(t, size, room, [t]);
  return meets({ ...at, w: size.w, h: size.h }, t) ? { x: at.x, y: cy > room.h / 2 ? 8 : room.h - size.h - 8 } : at;
}

/**
 * What a finger or the pointer can press or drag now inside `box` (Tip.tsx `ACTING`, a named group, the cards a hand
 * holds), in its design pixels: drawn (a box, not hidden), not disabled, not under an inert layer, and not the guide's own.
 */
const liveControls = (box: HTMLElement, scale: number): Box[] =>
  drawn(box, scale, `${ACTING}, [data-control], [data-card-zone=hand]`, (el) => (el as HTMLButtonElement).disabled !== true && el.getAttribute("aria-disabled") !== "true");

/** Where everything `what` names is drawn in `box`, in its design pixels: a box, not hidden, not under an inert layer, not the guide's own. */
export function drawn(box: HTMLElement, scale: number, what: string, is: (el: HTMLElement) => boolean = () => true): Box[] {
  const b = box.getBoundingClientRect();
  const out: Box[] = [];
  for (const el of box.querySelectorAll<HTMLElement>(what)) {
    if (el.closest("[data-region=guide], [inert]") !== null || !is(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || getComputedStyle(el).visibility === "hidden") continue;
    out.push({ x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale });
  }
  return out;
}

/**
 * Whether the guide's box (`at`) may stay where it was put: one place for each step, chosen as the step begins (as asked,
 * 2026-12-23). It goes only from over what it points at now, and off more of what its words speak about than it was put
 * on (`put`). Regression (filmed, 2026-12-23): as a card was taken up it stood in four places within a second, the rail
 * and a card's clip among them.
 */
export function mayStay(at: Box, t: Box, room: { readonly w: number; readonly h: number }, about: readonly Box[], put: number): boolean {
  return at.x + at.w <= room.w && at.y + at.h <= room.h && !meets(at, t) && lies(at, about) <= put + 1;
}

/** How long another place must be the best one before the guide's box goes there, in ms. */
const SETTLES = 300;
type Better = { readonly x: number; readonly y: number; readonly since: number };

/**
 * The better place `at` as it is waited for at `now`, or null once it has been the best one long enough to go there.
 * Regression (from play, 2026-12-23): the guide stood in four places within half a second as the first hand was dealt, one
 * for each card in the air.
 */
export function waitsFor(better: Better | null, at: { readonly x: number; readonly y: number }, now: number): Better | null {
  const same = better !== null && better.x === at.x && better.y === at.y ? better : { x: at.x, y: at.y, since: now };
  return now - same.since < SETTLES ? same : null;
}

/** The guide's words beside what they point at, never over it, what they speak about or a live control; a ring round it. */
function Bubble(props: { readonly id: string; readonly at: string; readonly clear: string | undefined; readonly by: string | undefined; readonly words: string; readonly phone: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // Said aloud by somebody, it is as big as a spoken line (ui/Caption.tsx).
  const spoken = props.by !== undefined;
  const [place, setPlace] = useState<{ readonly target: Box; readonly x: number; readonly y: number; /** How much of what its words speak about it was put on. */ readonly on: number } | null>(null);
  const stands = useRef(place), better = useRef<Better | null>(null);
  const put = (p: typeof place) => {
    better.current = null;
    if (p !== stands.current) setPlace((stands.current = p));
  };
  const measure = () => {
    const el = ref.current;
    const box = el?.offsetParent as HTMLElement | null | undefined;
    const target = box?.querySelector<HTMLElement>(props.at) ?? null;
    if (el === null || box === null || box === undefined || target === null) return put(null);
    const scale = scaleOf(box);
    const t = seenIn(box, target);
    // The words stay where they stand meanwhile. Regression (from play, 2026-12-23): while a card was held over the block
    // they pointed at, which takes its sign away, they stood in the page's top left corner, over the health.
    if (t === null) return;
    const size = { w: el.offsetWidth, h: el.offsetHeight };
    const room = { w: box.offsetWidth, h: box.offsetHeight };
    const about = props.clear === undefined ? [] : drawn(box, scale, props.clear);
    const p = stands.current;
    // The ring goes with what it is round.
    const follows = (q: NonNullable<typeof p>): typeof p => (q.target.x === t.x && q.target.y === t.y && q.target.w === t.w && q.target.h === t.h ? q : { ...q, target: t });
    if (p !== null && mayStay({ x: p.x, y: p.y, ...size }, t, room, about, p.on)) return put(follows(p));
    const at = guidePlace(t, size, room, liveControls(box, scale), about);
    if (p !== null && (p.x !== at.x || p.y !== at.y) && (better.current = waitsFor(better.current, at, performance.now())) !== null) {
      const q = follows(p);
      if (q !== p) setPlace((stands.current = q));
      return;
    }
    put({ target: t, x: at.x, y: at.y, on: lies({ ...at, ...size }, about) });
  };
  useLayoutEffect(measure);
  // What it points at moves (a card dealt, a window resized): it follows.
  useEffect(() => {
    const timer = setInterval(measure, 250);
    return () => clearInterval(timer);
  }, [props.at]);
  return (
    <>
      {place !== null && <Ring at={place.target} />}
      <div
        ref={ref}
        data-region="guide"
        data-guide-step={props.id}
        role="status"
        className="tip"
        style={{ position: "absolute", left: place?.x ?? 0, top: place?.y ?? 0, visibility: place === null ? "hidden" : "visible", maxWidth: spoken && !props.phone ? 360 : 260, padding: "8px 10px", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-hard)", textTransform: "none" }}
      >
        <span style={{ fontSize: props.phone ? asText(13) : spoken ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.3 }}>
          {spoken && (
            <span className="display" data-guide-by="" style={{ display: "block", fontSize: props.phone ? asText(11) : "var(--fs-sm)", opacity: 0.85 }}>
              {props.by}
            </span>
          )}
          {props.words}
        </span>
      </div>
    </>
  );
}
