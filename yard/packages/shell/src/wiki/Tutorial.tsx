// The first fight's guide (the YARD kit's design 2.5; game.ts `GameClient.tutorial`): in the first fight of this
// browser's first run, a few words beside the thing to touch, one step at a time, moving on when the player does it.
// Skip ends it at any step. It never comes back unasked: one flag in the game's storage on this device (`guideKey`),
// written "done" when it is skipped, finished, or its fight is left; Settings can clear it (`guideAgain`). On a phone
// its words never cover what they point at. It changes no game state and takes no press but its Skip's, and it waits
// while its fight is covered (the run's introduction, a drawer, the wiki).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, Namespace, PageKind, TutorialSeen, TutorialStep } from "../game.ts";
import { storageKey } from "../game.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { useInputKind } from "../app/input.ts";
import type { KeyValueStore } from "../session/save.ts";
import { placeTip } from "../ui/Tip.tsx";

/** The guide's flag on this device: absent before its first fight, the step it is at during it, "done" after. */
export const guideKey = (ns: Namespace): string => storageKey(ns, "guide");

export type GuideFlag = "done" | number | null;

export function readGuide(storage: KeyValueStore | null, ns: Namespace): GuideFlag {
  try {
    const v = storage?.getItem(guideKey(ns)) ?? null;
    if (v === null) return null;
    if (v === "done") return "done";
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

export function writeGuide(storage: KeyValueStore | null, ns: Namespace, flag: GuideFlag): void {
  try {
    if (flag === null) storage?.removeItem(guideKey(ns));
    else storage?.setItem(guideKey(ns), String(flag));
  } catch {
    // A store that refuses (a private window): the guide is this page's alone.
  }
}

/** Settings' "show the guide again": the next fight of a run shows it from its first step. */
export const guideAgain = (storage: KeyValueStore | null, ns: Namespace): void => writeGuide(storage, ns, null);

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

const safe = (f: () => boolean): boolean => {
  try {
    return f();
  } catch {
    return false;
  }
};

/** The guide's words. */
export const GUIDE_WORDS = { skip: "Skip" } as const;

/**
 * `covered`: the page under the guide is covered and inert (the run's introduction, a scene's panel, a drawer, the
 * wiki): its words wait, since what they point at cannot be touched, and a Skip drawn over the cover would take the
 * cover's presses.
 */
export function TutorialLayer(props: { readonly page: PageKind; readonly covered: boolean }) {
  const store = useStore();
  const steps = store.game.tutorial;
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
  const fight = inRun && props.page === "fight";
  const newRun = snap.shell.screen === "newRun";
  // Its fight left (won, lost, the run left for the title), the guide is done. App.tsx draws this layer on every
  // screen, so it sees the title come.
  const started = useRef(false);
  useEffect(() => {
    if (fight) started.current = true;
    const next = guideFlagAt(flag, { fight, inRun, newRun, started: started.current });
    if (next !== flag) set(next);
  }, [fight, inRun, newRun]);
  const seen: TutorialSeen<GameShape> = { model: snap.model, obs: snap.obs, page: props.page, step: store.lastStep(), input };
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
  try {
    words = step.says(seen);
  } catch {
    return null;
  }
  return <Bubble key={step.id} id={step.id} at={step.at} words={words} phone={phone} onSkip={() => set("done")} />;
}

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The guide's words beside what they point at, never over it; a ring round it; Skip. */
function Bubble(props: { readonly id: string; readonly at: string; readonly words: string; readonly phone: boolean; readonly onSkip: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ readonly target: Box; readonly x: number; readonly y: number } | null>(null);
  const measure = () => {
    const el = ref.current;
    const box = el?.offsetParent as HTMLElement | null | undefined;
    const target = box?.querySelector<HTMLElement>(props.at) ?? null;
    if (el === null || box === null || box === undefined || target === null) return setPlace((p) => (p === null ? p : null));
    const b = box.getBoundingClientRect();
    const scale = box.offsetWidth === 0 ? 1 : b.width / box.offsetWidth;
    const r = target.getBoundingClientRect();
    const t = { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale };
    const size = { w: el.offsetWidth, h: el.offsetHeight };
    const room = { w: box.offsetWidth, h: box.offsetHeight };
    let at = placeTip(t, size, room, [t]);
    // No place beside it leaves it in sight: the far edge of the box from it.
    if (at.x < t.x + t.w && t.x < at.x + size.w && at.y < t.y + t.h && t.y < at.y + size.h) at = { x: at.x, y: t.y + t.h / 2 > room.h / 2 ? 8 : room.h - size.h - 8 };
    setPlace((p) => (p !== null && p.x === at.x && p.y === at.y && p.target.x === t.x && p.target.y === t.y && p.target.w === t.w && p.target.h === t.h ? p : { target: t, ...at }));
  };
  useLayoutEffect(measure);
  // What it points at moves (a card dealt, a window resized): it follows.
  useEffect(() => {
    const timer = setInterval(measure, 250);
    return () => clearInterval(timer);
  }, [props.at]);
  return (
    <>
      {place !== null && <div data-guide-ring="" aria-hidden="true" style={{ position: "absolute", left: place.target.x - 4, top: place.target.y - 4, width: place.target.w + 8, height: place.target.h + 8, border: "var(--stroke-heavy) solid var(--focus)", borderRadius: "var(--radius)", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none" }} />}
      <div
        ref={ref}
        data-region="guide"
        data-guide-step={props.id}
        role="status"
        className="tip"
        style={{ position: "absolute", left: place?.x ?? 0, top: place?.y ?? 0, visibility: place === null ? "hidden" : "visible", maxWidth: 260, padding: "8px 10px", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none", display: "flex", alignItems: "center", gap: 8, border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-hard)", textTransform: "none" }}
      >
        <span style={{ fontSize: props.phone ? 13 : "var(--fs-md)", lineHeight: 1.3 }}>{props.words}</span>
        <button type="button" data-guide-skip="" onClick={props.onSkip} style={{ pointerEvents: "auto", flex: "none", minHeight: props.phone ? 44 : 28, minWidth: props.phone ? 44 : 0, padding: "0 8px" }}>
          {GUIDE_WORDS.skip.toUpperCase()}
        </button>
      </div>
    </>
  );
}
