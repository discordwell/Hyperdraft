// The first fight's guide (the YARD kit's design 2.5; game.ts `GameClient.tutorial`): in the first fight of this
// browser's first run, a few words beside the thing to touch, one step at a time, moving on when the player does it.
// Skip ends it at any step. It never comes back unasked: one flag in the game's storage on this device (`guideKey`),
// written "done" when it is skipped, finished, or its fight is left; Settings can clear it (`guideAgain`). On a phone
// its words never cover what they point at. It changes no game state and takes no press but its Skip's, and it waits
// while its fight is covered (the run's introduction, a drawer, the wiki).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, PageKind, TutorialSeen, TutorialStep } from "../game.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { useInputKind } from "../app/input.ts";
import { ACTING, placeTip } from "../ui/Tip.tsx";
import type { GuideFlag } from "./taught.ts";
import { guideAsked, readGuide, readTaught, writeGuide } from "./taught.ts";

// The guide's flag is kept in taught.ts, beside the lesson's list; games read it from here, where it was first.
export type { GuideFlag } from "./taught.ts";
export { guideAgain, guideAsked, guideKey, readGuide, writeGuide } from "./taught.ts";

/** Where the page is, for the guide's flag (`guideFlagAt`). */
export type GuideWhere = {
  /** A fight of a run is drawn. */
  readonly fight: boolean;
  /** A run is drawn (any page of it). */
  readonly inRun: boolean;
  /** The new-run page is drawn: a run is being set up. */
  readonly newRun: boolean;
  /** This page has drawn a fight of a run (the guide's, when its flag holds a step). */
  readonly started: boolean;
};

/**
 * The guide's flag as the page moves: a run's fight with no flag starts the guide at its first step; a step held while
 * no fight is drawn means its fight was left (for another page of the run, the run's end or the title, seen by this
 * page; or, after a reload, the run continued past it or a new run set up), and the guide is done. A flag cleared by
 * Settings waits for the next fight. A step held on the title after a reload is kept: CONTINUE goes back to its fight.
 */
export function guideFlagAt(flag: GuideFlag, at: GuideWhere): GuideFlag {
  if (at.fight) return flag === null ? 0 : flag;
  return typeof flag === "number" && (at.started || at.inRun || at.newRun) ? "done" : flag;
}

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

/** The guide's words. */
export const GUIDE_WORDS = { skip: "Skip" } as const;

/**
 * `covered`: the page under the guide is covered and inert (the run's introduction, a scene's panel, a drawer, the
 * wiki): its words wait, since what they point at cannot be touched, and a Skip drawn over the cover would take the
 * cover's presses.
 */
export function TutorialLayer(props: { readonly page: PageKind; readonly covered: boolean }) {
  const store = useStore();
  // What the lesson has taught on this device is not said again, unless he asks for the guide.
  const taught = guideAsked(store.deviceStore(), store.game.ns) ? [] : (readTaught(store.deviceStore(), store.game.ns) ?? []);
  const steps = store.game.tutorial?.filter((s) => !taught.includes(s.id));
  if (steps === undefined || steps.length === 0) return null;
  return <Guide page={props.page} covered={props.covered} steps={steps as readonly TutorialStep<GameShape>[]} />;
}

function Guide(props: { readonly page: PageKind; readonly covered: boolean; readonly steps: readonly TutorialStep<GameShape>[] }) {
  const store = useStore();
  const snap = useSnap();
  const input = useInputKind();
  const phone = useForm() === "phone";
  const ns = store.game.ns;
  const storage = store.deviceStore();
  const [flag, setFlag] = useState<GuideFlag>(() => readGuide(storage, ns));
  const set = (f: GuideFlag) => {
    writeGuide(storage, ns, f);
    setFlag(f);
  };
  // Settings asked for it again: read the flag again as the page changes.
  useEffect(() => {
    setFlag(readGuide(storage, ns));
  }, [snap.shell.drawer, storage, ns]);
  const inRun = snap.shell.screen === "game" && store.sessionMode() === "run";
  // Under the introduction the fight has not begun: the lesson, which opens as that closes, still finds a new device.
  const fight = inRun && props.page === "fight" && !snap.shell.intro;
  const newRun = snap.shell.screen === "newRun";
  // Its fight left (won, lost, the run left for the title), the guide is done. App.tsx draws this layer on every
  // screen, so it sees the title come.
  const started = useRef(false);
  useEffect(() => {
    if (fight) started.current = true;
    const next = guideFlagAt(flag, { fight, inRun, newRun, started: started.current });
    if (next !== flag) set(next);
  }, [fight, inRun, newRun]);
  const seen: TutorialSeen<GameShape> = { model: snap.model, obs: snap.obs, page: props.page, step: store.lastStep(), input, again: guideAsked(storage, ns) };
  const at = typeof flag === "number" && fight ? stepAt(props.steps, flag, seen) : null;
  useEffect(() => {
    if (at === null || at === flag) return;
    set(at >= props.steps.length ? "done" : at);
  }, [at]);
  const step = at === null ? undefined : props.steps[at];
  // Regression (shell-wiki verify, round 2): the guide was drawn over the run's introduction, which covers its fight;
  // on a phone its Skip sat on the top of the introduction's CONTINUE, and a tap there ended the guide for good.
  if (props.covered || step === undefined || (step.when !== undefined && !safe(() => step.when!(seen)))) return null;
  let words = "";
  let target = "";
  try {
    words = step.says(seen);
    target = targetOf(step, seen);
  } catch {
    return null;
  }
  return <Bubble key={step.id} id={step.id} at={target} clear={step.clear} by={step.by} words={words} phone={phone} onSkip={() => set("done")} />;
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
 * Where the guide's box stands (its top left, in the screen box's design pixels): never over its target (`t`), with its Skip (`skip`, within the guide's box) over no live control, and over as little of the
 * live controls as can be: first a place beside the target over none of them (`placeTip`'s order), then any place
 * in the box over the least of them, nearest the target. Where no place keeps Skip off every control (a box full of
 * controls), the far edge of the box from the target, as before.
 *
 * Regression (shell-wiki verify, round 3): the guide cleared only its target. Step 2 of bench-wiki's guide ("Then press
 * FIRE.") stood over UNDO on a phone with its SKIP over UNDO's centre: a tap meant for UNDO ended the guide for good
 * and undid nothing.
 *
 * `about`, what else its words speak about (game.ts `TutorialStep.clear`), it covers least of all, before any control:
 * none of it wherever a place in the box is clear of it. Regression (the owner, 2026-12-22): the Beast's first words,
 * "Click a card, then click a thing to frighten it.", stood on the numbers of two of the three things.
 */
export function guidePlace(t: Box, size: { readonly w: number; readonly h: number }, skip: Box, room: { readonly w: number; readonly h: number }, controls: readonly Box[], about: readonly Box[] = []): { readonly x: number; readonly y: number } {
  const fits = (at: { readonly x: number; readonly y: number }): boolean => {
    if (meets({ ...at, w: size.w, h: size.h }, t)) return false;
    const s = { x: at.x + skip.x, y: at.y + skip.y, w: skip.w, h: skip.h };
    return !controls.some((c) => meets(s, c));
  };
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
 * Whether the guide's box (`at`, its Skip at `skip` in it) may stay where it was put: one place for each step, chosen as
 * the step begins (as asked, 2026-12-23). It goes only from over what it points at now, with its Skip off a live control,
 * and off more of what its words speak about than it was put on (`put`). Regression (filmed, 2026-12-23): as a card was
 * taken up it stood in four places within a second, the rail and a card's clip among them.
 */
export function mayStay(at: Box, t: Box, skip: Box, room: { readonly w: number; readonly h: number }, controls: readonly Box[], about: readonly Box[], put: number): boolean {
  const s = { ...skip, x: at.x + skip.x, y: at.y + skip.y };
  return at.x + at.w <= room.w && at.y + at.h <= room.h && !meets(at, t) && !controls.some((c) => meets(s, c)) && lies(at, about) <= put + 1;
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

/** The guide's words beside what they point at, never over it, what they speak about or a live control; a ring round it; Skip. */
function Bubble(props: { readonly id: string; readonly at: string; readonly clear: string | undefined; readonly by: string | undefined; readonly words: string; readonly phone: boolean; readonly onSkip: () => void }) {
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
    const s = el.querySelector<HTMLElement>("[data-guide-skip]");
    const skip = s === null ? { x: 0, y: 0, w: 0, h: 0 } : { x: s.offsetLeft, y: s.offsetTop, w: s.offsetWidth, h: s.offsetHeight };
    const controls = liveControls(box, scale), about = props.clear === undefined ? [] : drawn(box, scale, props.clear);
    const p = stands.current;
    // The ring goes with what it is round.
    const follows = (q: NonNullable<typeof p>): typeof p => (q.target.x === t.x && q.target.y === t.y && q.target.w === t.w && q.target.h === t.h ? q : { ...q, target: t });
    if (p !== null && mayStay({ x: p.x, y: p.y, ...size }, t, skip, room, controls, about, p.on)) return put(follows(p));
    const at = guidePlace(t, size, skip, room, controls, about);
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
        style={{ position: "absolute", left: place?.x ?? 0, top: place?.y ?? 0, visibility: place === null ? "hidden" : "visible", maxWidth: spoken && !props.phone ? 360 : 260, padding: "8px 10px", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none", display: "flex", alignItems: "center", gap: 8, border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-hard)", textTransform: "none" }}
      >
        <span style={{ fontSize: props.phone ? 13 : spoken ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.3 }}>
          {spoken && (
            <span className="display" data-guide-by="" style={{ display: "block", fontSize: props.phone ? 11 : "var(--fs-sm)", opacity: 0.85 }}>
              {props.by}
            </span>
          )}
          {props.words}
        </span>
        <button type="button" data-guide-skip="" onClick={props.onSkip} style={{ pointerEvents: "auto", flex: "none", minHeight: props.phone ? 44 : 28, minWidth: props.phone ? 44 : 0, padding: "0 8px" }}>
          {GUIDE_WORDS.skip.toUpperCase()}
        </button>
      </div>
    </>
  );
}
