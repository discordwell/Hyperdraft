// The way into a case. The picture he followed grows out of its card until it is the place itself, and lies over the
// stage until its people are drawn; then it goes as light. Where he comes by no picture of the place (a lead that shows a
// face, the door on a forced day) it is dark until then, and the lamp comes up. Mounted over every page (App.tsx): it is
// the one thing carried from the board into the fight.

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { sound } from "../audio/door.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { paced } from "../shared/app/pace.ts";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { plateOf } from "../shared/assets/resolve.ts";
import { encounterLayout } from "../shared/layout/encounter.ts";
import type { Frame, Rect } from "../shared/layout/screens.ts";
import { stageStands, wayIn } from "../stage/reach.ts";
import type { Place } from "../stage/SoftPlace.tsx";
import { SoftPlace } from "../stage/SoftPlace.tsx";
import { onFoot } from "./on-foot.ts";

/** How long the picture grows, and how long the lamp takes to come up out of the dark, in ms at Normal. */
const GROW_MS = 300;
const LIGHT_MS = 240;
/** The picture lies over the same place, drawn: it is off before he is in it, or he would come up out of it like a ghost. */
const OFF_MS = 80;
const LATE_MS = 4000;

/** Where a picture stands in its card: the card's window on it, and the whole picture's own rectangle behind that, in the page's px. */
type Card = { readonly window: Rect; readonly whole: Rect };

/** Who stands in the row moves nobody's place: the picture's rectangle is the window's alone. */
const NOBODY = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 } as const;

/** The place of the case the run stands in, where the stage will draw it. */
function placeNow(s: Snapshot, frame: Frame): Place | null {
  if (s.obs?.screen.view !== "encounter") return null;
  const { act } = s.obs.run;
  const { place } = s.obs.screen.stage;
  return { plateKey: plateOf(place.plate, s.obs.screen.case.id, act), act, mirror: place.mirror, picture: encounterLayout(frame, NOBODY).picture };
}

/** The followed lead's picture of its case's place, on whichever page shows its card. */
function cardOf(lead: string, caseId: string, page: HTMLElement): Card | null {
  const el = [...document.querySelectorAll<HTMLElement>(`[data-lead-id="${lead}"] .lead-pic[data-case]`)].find((x) => x.dataset["case"] === caseId);
  const img = el?.querySelector("img");
  if (el === undefined || !img || img.naturalWidth === 0) return null;
  const o = page.getBoundingClientRect();
  const zoom = o.width / page.offsetWidth || 1;
  const r = el.getBoundingClientRect();
  const w = { x: (r.left - o.left) / zoom, y: (r.top - o.top) / zoom, w: r.width / zoom, h: r.height / zoom };
  const k = Math.max(w.w / img.naturalWidth, w.h / img.naturalHeight);
  const [px = 0.5, py = 0.5] = getComputedStyle(img).objectPosition.split(" ").map((p) => parseFloat(p) / 100);
  const [iw, ih] = [img.naturalWidth * k, img.naturalHeight * k];
  return { window: w, whole: { x: w.x + (w.w - iw) * px, y: w.y + (w.h - ih) * py, w: iw, h: ih } };
}

type Way = { readonly id: number; /** The picture that grows; null: the dark. */ readonly from: Card | null };

/** The way he is going, from his press until the people of the place are drawn. */
function useWay(store: Store, page: { readonly current: HTMLElement | null }): readonly [Way | null, (w: null) => void] {
  const [way, setWay] = useState<Way | null>(null);
  const n = useRef(0);
  /** The door is still to be heard, as he comes in at it. */
  const door = useRef(false);
  useEffect(
    () =>
      store.timeline.subscribe((d) => {
        if (d.cue.t !== "event" || page.current === null || paced(1) === 0) return;
        const e = d.cue.event;
        const after = store.getSnapshot().obs;
        if (after?.screen.view !== "encounter") return;
        const at = after.screen.case.id;
        const walks = !d.snap && onFoot(after, store.game.content);
        if (e.e === "leadGone" && e.why === "followed") {
          const from = cardOf(e.lead, at, page.current);
          setWay({ id: ++n.current, from });
          if (from !== null) sound("carry");
          // Into the dark the door goes as he presses; into a picture of the place, as he is seen to come in at it.
          else if (walks) sound("door");
          door.current = from !== null;
        } else if (e.e === "encounterStarted") {
          setWay((w) => w ?? { id: ++n.current, from: null });
        } else return;
        if (walks) wayIn(store).set("outside");
      }),
    [store],
  );
  useEffect(
    () =>
      wayIn(store).heard(() => {
        const now = wayIn(store).get();
        if (now === "comes" && door.current) sound("door");
        if (now !== "outside") door.current = false;
      }),
    [store],
  );
  return [way, setWay];
}

export function GoThere(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const page = useRef<HTMLDivElement>(null);
  const [way, setWay] = useWay(store, page);
  const stands = stageStands(store);
  const drawn = useSyncExternalStore(stands.heard, stands.get, stands.get);
  // Once the fight's page is there it lies on its stage alone, under whatever is dealt onto the page.
  const [stage, setStage] = useState<Element | null>(null);
  useLayoutEffect(() => {
    setStage(way === null || snap.screen !== "encounter" ? null : document.querySelector("[data-region=encounter] > [data-region=backdrop]"));
  });
  // A stage that never says so (one that cannot draw) is not waited for long.
  const [late, setLate] = useState(false);
  useEffect(() => {
    setLate(false);
    if (stage === null) return;
    const t = setTimeout(() => setLate(true), LATE_MS);
    return () => clearTimeout(t);
  }, [stage]);
  const place = way === null || way.from === null ? null : placeNow(snap, props.frame);
  const over = way === null ? null : (
    <Over key={`${way.id}${stage === null ? "" : ".there"}`} way={way} place={place} grown={stage !== null} goes={stage !== null && (drawn || late)} onGone={() => setWay(null)} />
  );
  return (
    <>
      <div ref={page} aria-hidden="true" style={{ position: "absolute", inset: 0, visibility: "hidden", pointerEvents: "none" }} />
      {stage === null ? over : createPortal(over as ReactNode, stage)}
    </>
  );
}

function Over(props: { readonly way: Way; readonly place: Place | null; readonly grown: boolean; readonly goes: boolean; readonly onGone: () => void }) {
  const { place, grown, goes } = props;
  const from = props.way.from;
  const box = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (grown || box.current === null) return;
    const how = { duration: paced(GROW_MS), easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "both" } as const;
    if (from === null || place === null || pic.current === null) {
      box.current.animate([{ opacity: 0 }, { opacity: 1 }], { ...how, easing: "linear" });
      return;
    }
    const { width: W, height: H } = getComputedStyle(box.current);
    const w = from.window;
    const p = place.picture;
    box.current.animate([{ clipPath: `inset(${w.y}px ${parseFloat(W) - w.x - w.w}px ${parseFloat(H) - w.y - w.h}px ${w.x}px)` }, { clipPath: "inset(0px 0px 0px 0px)" }], how);
    pic.current.animate([{ transform: `translate(${from.whole.x - p.x}px, ${from.whole.y - p.y}px) scale(${from.whole.w / p.w}, ${from.whole.h / p.h})` }, { transform: "none" }], how);
  }, []);
  useLayoutEffect(() => {
    if (!goes || box.current === null) return;
    const light = box.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: paced(place === null ? LIGHT_MS : OFF_MS), fill: "forwards" });
    light.finished.then(props.onGone, () => undefined);
    return () => light.cancel();
  }, [goes]);
  return (
    <div ref={box} className={place === null ? "dark" : undefined} data-region="go-there" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: grown ? undefined : "calc(var(--z-flight) + 1)" }}>
      {place !== null && (
        <div ref={pic} style={{ position: "absolute", left: place.picture.x, top: place.picture.y, width: place.picture.w, height: place.picture.h, transformOrigin: "0 0" }}>
          <SoftPlace place={{ ...place, picture: { x: 0, y: 0, w: place.picture.w, h: place.picture.h } }} painted onHere={() => undefined} />
        </div>
      )}
    </div>
  );
}
