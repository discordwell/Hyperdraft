// Pieces the places between cases share (office-and-city.md §1 to §11): a story line with its italics, a speaker's
// face, a hold timed on the client's one clock (so a test that holds the clock holds it too), and the box a picture
// fits in.

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { CityThing, Passage } from "@yard/content-noir";
import { noirCity } from "@yard/content-noir";
import { useStore } from "../../shared/app/context.tsx";
import type { DrawerKind } from "../../shared/app/store.ts";
import { isBack, usePace } from "../../shared/app/pace.ts";
import { catalogRow, isReal } from "../../shared/assets/resolve.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { Portrait } from "../../shared/ui/Face.tsx";
import { wiki } from "../../shared/wiki/store.ts";
import { boxOf, officeNow } from "./city.ts";
import { italicRuns } from "./places.ts";

/** One story line, its `*italic*` runs set in italics. */
export function StoryLine(props: { readonly text: string }) {
  return (
    <>
      {italicRuns(props.text).map((r, i) => (r.italic ? <i key={i}>{r.text}</i> : <span key={i}>{r.text}</span>))}
    </>
  );
}

/** Sentences joined with one space, each with its italics. */
export function StoryLines(props: { readonly lines: readonly string[] }) {
  return (
    <>
      {props.lines.map((l, i) => (
        <span key={i}>
          {i > 0 && " "}
          <StoryLine text={l} />
        </span>
      ))}
    </>
  );
}

/** The art key that shows who speaks a passage: a bust, Augie's own, or a channel's object in the office. */
export function speakerArt(speaker: Passage["speaker"]): string {
  if (speaker === "augie") return "bust/augie";
  if (speaker.includes("/")) return speaker;
  return CHANNEL_ART[speaker] ?? "office/prop/note";
}

/** Each channel's object (§11.5's table): what moves in the office when a lead comes by it. */
export const CHANNEL_ART: Readonly<Record<string, string>> = {
  door: "office/prop/note",
  phone: "office/prop/note", // the painted office's telephone where it is painted (SpeakerFace)
  paper: "office/prop/paper",
  chalk: "office/prop/chalk",
  tag: "office/prop/tag",
  ida: "bust/ida",
  window: "office/window.1",
  cobbler: "office/glass/cobbler",
  rosa: "bust/rosa",
};

/** A contact's full figure (`person/<id>` for `bust/<id>`) where it is painted, with the way it faces; else null and the bust stands in. */
export function figureOf(bust: string | null): { readonly key: string; readonly facing: "left" | "right" } | null {
  if (bust === null || !bust.startsWith("bust/")) return null;
  const key = `person/${bust.slice("bust/".length)}`;
  const row = catalogRow(key);
  return row !== null && isReal(key) ? { key, facing: row.facing } : null;
}

/** The office things a channel is shown by on the painted office itself: the telephone rings its passage in. */
const SPEAKER_THING: Readonly<Record<string, CityThing>> = { phone: "telephone" };

/** The office picture's own pixels (its hotspots are shares of these). */
const OFFICE_W = 1440;
const OFFICE_H = 900;

/**
 * Who or what brought a passage: their bust or the channel's object, or for the telephone the painted office's own
 * telephone, cropped square (hub look, defect 15: the phone's passage showed the note under the door).
 */
export function SpeakerFace(props: { readonly speaker: Passage["speaker"]; readonly act: number; readonly className?: string }) {
  const thing = SPEAKER_THING[props.speaker];
  if (thing === undefined || !isReal(noirCity.office.picture)) return <Face art={speakerArt(props.speaker)} act={props.act} {...(props.className === undefined ? {} : { className: props.className })} />;
  const [x, y, w, h] = boxOf(officeNow().things[thing]);
  const bw = w * OFFICE_W;
  const bh = h * OFFICE_H;
  const side = Math.min(bw, bh);
  const pct = (v: number) => `${(v / side) * 100}%`;
  return (
    <span className={props.className ?? "face"} aria-hidden="true" data-crop={thing} style={{ position: "relative", overflow: "hidden" }}>
      <span style={{ position: "absolute", left: pct(-(x * OFFICE_W) - (bw - side) / 2), top: pct(-(y * OFFICE_H) - (bh - side) / 2), width: pct(OFFICE_W), height: pct(OFFICE_H) }}>
        <Art assetKey={noirCity.office.picture} act={props.act} fit="fill" />
      </span>
    </span>
  );
}

/** Esc puts away what is open (a dialog over a place, `within`: over a drawer's page) before what it lies on sees it. */
export function useEscape(active: boolean, close: () => void, within: DrawerKind | null = null): void {
  const store = useStore();
  const fn = useRef(close);
  fn.current = close;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      // What lies open over it goes first (shared/app/page-keys.ts).
      const { drawer, wayOpen } = store.getSnapshot();
      if (e.key !== "Escape" || drawer !== within || wayOpen || wiki.isOpen()) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      fn.current();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [active, store, within]);
}

export function Face(props: { readonly art: string; readonly act: number; readonly className?: string }) {
  return (
    <span className={props.className ?? "face"} aria-hidden="true">
      <Portrait art={props.art} act={props.act} />
    </span>
  );
}

/**
 * Calls `done` once `ms` have passed on the client's clock (§1.4's holds). A held clock (a test's `freeze`, the
 * graphics loop's frozen page) holds the beat until it moves. On a page he goes back to they have passed.
 */
export function useHold(ms: number | null, done: () => void, key: unknown = null): void {
  const store = useStore();
  const fn = useRef(done);
  fn.current = done;
  useEffect(() => {
    if (ms === null) return;
    if (isBack()) return void fn.current();
    const clock = store.clock;
    let left = ms;
    let last = clock.now();
    let live = true;
    clock.loop(() => {
      if (!live) return false;
      const now = clock.now();
      // While he reads his deck beside it, the page waits.
      if (!store.covered()) left -= now - last;
      last = now;
      if (left > 0) return true;
      live = false;
      fn.current();
      return false;
    });
    return () => {
      live = false;
    };
  }, [store, ms, key]);
}

/**
 * What comes in a row, `n` of them, the first `first` ms from now and each `apart` after the last (ms at Normal): `on` is
 * called as each is there. Where nothing moves they are all there at once, and it is called for the first alone.
 */
export function useRow(n: number, first: number, apart: number, on: (nth: number) => void, key: unknown = null): void {
  const store = useStore();
  const pace = usePace();
  const fn = useRef(on);
  fn.current = on;
  useEffect(() => {
    if (n === 0) return;
    if (pace === 0 || isBack()) return void fn.current(0);
    const clock = store.clock;
    const t0 = clock.now();
    let live = true;
    let nth = 0;
    clock.loop(() => {
      while (live && nth < n && clock.now() - t0 >= (first + apart * nth) * pace) fn.current(nth++);
      return live && nth < n;
    });
    return () => {
      live = false;
    };
  }, [store, pace, n, first, apart, key]);
}

/** A press anywhere on a page that goes on for it, but the run bar's own: its deck opens over the page, which stays. */
export const goesOn = (go: () => void) => (e: MouseEvent<HTMLElement>): void => {
  if ((e.target as Element).closest('[data-region="run-bar"]') === null) go();
};

/** The mark in a picture's corner: it waits for him, and a press goes on. */
export function GoOn() {
  return (
    <svg className="go-on" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4 L19 12 L7 20 Z" fill="currentColor" />
    </svg>
  );
}

/** A picture's own colours blurred and darkened across the whole screen, so the bands a fitted picture leaves are its own. */
export function Backdrop(props: { readonly assetKey: string; readonly act: number }) {
  return (
    <div className="hub-backdrop" aria-hidden="true">
      <Art assetKey={props.assetKey} act={props.act} fit="cover" />
    </div>
  );
}

/** A picture placed in its box: what shows through its clear parts behind it, the hotspots inside it, as shares of its width and height. */
export function Picture(props: { readonly assetKey: string; readonly act: number; readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly behind?: ReactNode; readonly children?: ReactNode; readonly region?: string; readonly grade?: string | undefined; readonly inert?: boolean }) {
  const r = props.rect;
  return (
    <div className="hub-pic" data-region={props.region} inert={props.inert === true ? true : undefined} style={{ left: r.x, top: r.y, width: r.w, height: r.h }}>
      {props.behind}
      <span style={{ position: "absolute", inset: 0, filter: props.grade }}>
        <Art assetKey={props.assetKey} act={props.act} fit="fill" />
      </span>
      {props.children}
    </div>
  );
}
