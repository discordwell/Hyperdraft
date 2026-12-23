// The run's last page as its own dig (the coordinator, 2026-12-23; skin/lastdig.ts draws it): the run's way as the engine
// reads it (mechanics/course/dug.ts) turned into what the picture stands on, the picture over the whole page, and over
// each hollow what pointing at it says: who was there, what it cost her, and nothing more.
//
// The page's words and buttons are there before the picture: it is drawn in the browser's idle moments, a part at a time,
// over grounds of its own colours.

import { useEffect, useRef, useState } from "react";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Form, Size } from "../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { EVENT_BY_ID } from "../content/events.ts";
import type { DugStop } from "../mechanics/types.ts";
import { usePixels } from "./card.tsx";
import type { DelveObs } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { GROUND, RUN } from "./skin.tsx";
import type { Dug, Frame, Hollow, Stop } from "./skin/lastdig.ts";
import { ACTS, ROWS, lastDig, seatOf } from "./skin/lastdig.ts";
import { surface } from "./skin/paint.ts";
import type { Raster } from "./skin/voxels.ts";
import { playedGame } from "./table.tsx";

// ---- the run's way as the picture has it -----------------------------------------------------------------------------

/** What a stop was, by its kind on the map (content/map.ts) and what its night was spent on. */
function stopOf({ kind, did }: { readonly kind: string; readonly did?: "sit" | "burn" }): Stop {
  switch (kind) {
    case LAST_STOP: return "boss";
    case "vein": return "hard";
    case "bunk": return did === "sit" ? "forge" : did === "burn" ? "fire" : "sleep";
    case "door": return "trader";
    case "bench": return "event";
    default: return "fight";
  }
}

const artOf = (enemy: string): string => `enemy/${enemy}`;

/** Who stood over her, the one whose hit took her last health first; an older run knows only that one, or the fight. */
function stoodOver(o: DelveObs, s: DugStop): readonly string[] {
  const by = o.fell?.by?.enemy, stood = s.stood ?? [];
  if (by === undefined) return stood;
  const at = stood.indexOf(by);
  return [by, ...stood.filter((_, i) => i !== at)];
}

/** The run's way as its picture draws it; null on any page but the run's last. */
export function dugOf(o: DelveObs): Dug | null {
  const { dig } = o;
  if (dig === undefined || o.inner.screen.view !== "over") return null;
  const won = o.inner.screen.result === "won", last = dig.stops.at(-1);
  const most = Math.max(1, o.inner.run.maxHp, ...dig.stops.flatMap((s) => [s.came ?? 0, s.left ?? 0]));
  const hollows = dig.stops.map((s): Hollow => {
    const known = s.came !== undefined && s.left !== undefined;
    return {
      act: s.act - 1, row: s.row, stop: stopOf(s), from: known ? s.came! / most : null, to: known ? s.left! / most : null,
      felled: (s.felled ?? []).map(artOf), stood: !won && s === last ? stoodOver(o, s).map(artOf) : [], got: s.got ?? [],
      ...(s.event === undefined ? {} : { event: s.event }),
    };
  });
  return { won, hollows, shut: won ? [] : dig.ahead.map((s) => ({ act: s.act - 1, row: s.row, stop: stopOf(s), waits: s.foes.map(artOf) })) };
}

/** Names with how many of each: "Starving Wolf x2, Digger". */
function listed(names: readonly string[]): string {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  return [...counts].map(([name, n]) => (n === 1 ? name : `${name} x${n}`)).join(", ");
}

/** What pointing at a hollow says: who was there, and what it cost her (the coordinator, 2026-12-23: "and nothing more"). */
export function hollowWords(o: DelveObs, s: DugStop): TipWords {
  const { enemies, map } = playedGame(o.inner).content, fell = o.inner.screen.view === "over" && o.inner.screen.result === "lost" && s === o.dig?.stops.at(-1);
  const there = [...(fell ? stoodOver(o, s) : []), ...(s.felled ?? [])].map((id) => enemies[id as keyof typeof enemies]?.name ?? id);
  const title = there.length > 0 ? listed(there) : ((s.event === undefined ? undefined : EVENT_BY_ID.get(s.event)?.name) ?? map?.kinds[s.kind]?.word ?? "");
  if (s.came === undefined || s.left === undefined) return { title, line: fell ? "You fell here." : s.case === undefined ? "You stopped here." : "You won here." };
  const lost = s.came - s.left;
  return { title, line: fell ? `It took your last ${s.came} health.` : lost > 0 ? `It cost you ${lost} health.` : lost < 0 ? `It gave you ${-lost} health back.` : "It cost you no health." };
}

// ---- the page's room -------------------------------------------------------------------------------------------------

/** The page under the bar, in design px: how much of its top is sky, for the words, and of its foot closed rock, for the ways on. */
export type DigRoom = Size & { readonly sky: number; readonly foot: number };

/** The deals under a won run on Hard, how tall they are laid, and the rock left over them for the last gallery's floor. */
export const DEALS_H = { desk: 276, phone: 140 } as const;
const OVER_DEALS = { desk: 26, phone: 14 } as const;
/** The ways on, in one row on the rock. */
export const WAYS_H = { desk: 84, phone: PHONE.tap + 10 } as const;
/** Less than this for each act's ground, and the page has the house alone (a phone 300 px high with the deals laid out). */
const LEAST = 26;

/**
 * Where the page has its words, its picture and its ways on; null where the deals leave the picture no room. A run that
 * ended in its first act, the most common of all, has more sky and one tall gallery.
 */
export function digRoom({ w, h }: Size, form: Form, reached: number, deals: boolean): DigRoom | null {
  const foot = WAYS_H[form] + (deals ? DEALS_H[form] + OVER_DEALS[form] : 0);
  const sky = form === "phone" ? (deals ? 50 : reached === 0 ? 84 : 70) : deals ? 132 : Math.round(h * (reached === 0 ? 0.26 : 0.2));
  return (h - foot - sky) / ACTS < LEAST ? null : { w, h, sky, foot };
}

/** The picture's rows of cells, about: one cell is a whole number of the screen's own pixels. */
const CELLS = { desk: 440, phone: 346 } as const;

/** The picture's own measure on a page: its frame in cells, and a cell in design px. */
export function digFrame(room: DigRoom, form: Form, px: number, reached: number): { readonly frame: Frame; readonly cell: number } {
  const cell = Math.max(1, Math.round((room.h * px) / CELLS[form])) / px, of = (n: number) => Math.round(n / cell);
  return { cell, frame: { w: Math.ceil(room.w / cell), h: Math.ceil(room.h / cell), sky: of(room.sky), foot: of(room.foot), reached } };
}

/** Where the sky is clear of the house and the lamp by it, from the page's left, in design px (skin/lastdig.ts stands them by the sky's height). */
export const clearOf = ({ frame, cell }: ReturnType<typeof digFrame>): number => (frame.w * 0.04 + 12 + 66 * Math.max(1, Math.round(frame.sky / 48))) * cell;

/** The largest size, in px, at which `words` stand on one line in so much room: the display face's capitals are this wide at most. */
const CAPITAL = 0.66;
export const oneLine = (words: string, room: number): number => Math.floor(room / (words.length * CAPITAL));

// ---- the picture -----------------------------------------------------------------------------------------------------

/** On a page that is never idle the next part comes after so long all the same, and the parts drawn take so long, in ms. */
const LATE = 16, PART = 8;

/** Draws `parts` in idle moments and hands over what they make; the way to stop it. */
function inParts(parts: Generator<void, Raster>, done: (r: Raster) => void): () => void {
  let stop = () => {};
  const next = () => {
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(work, { timeout: LATE });
      stop = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(work, LATE);
      stop = () => clearTimeout(id);
    }
  };
  function work(left?: IdleDeadline) {
    const until = performance.now() + (left === undefined || left.didTimeout ? PART : left.timeRemaining());
    for (;;) {
      const step = parts.next();
      if (step.done) return done(step.value);
      if (performance.now() >= until) return next();
    }
  }
  next();
  return () => stop();
}

/** The last picture made, for the page come back to from the credits. */
let made: { readonly key: string; readonly raster: Raster } | null = null;

/** The run's dig over the whole page. */
export function DigPicture(props: { readonly frame: Frame; readonly cell: number; readonly dug: Dug }) {
  const { frame, cell, dug } = props;
  const canvas = useRef<HTMLCanvasElement>(null), key = JSON.stringify([frame, dug]);
  const [shown, show] = useState("");
  useEffect(() => {
    const paint = (raster: Raster) => {
      const el = canvas.current;
      made = { key, raster };
      if (el === null) return;
      [el.width, el.height] = [raster.w, raster.h];
      el.getContext("2d")!.drawImage(surface(raster), 0, 0);
      show(key);
    };
    if (made?.key === key) return paint(made.raster);
    return inParts(lastDig(frame, dug), paint);
  }, [key]);
  // Until it is there: its sky and its three grounds, bare.
  const { fell, salt, hall } = GROUND, sky = dug.won ? RUN.sky : fell.sky, to = (n: number) => `${Math.round((100 * n) / frame.h)}%`;
  const top = frame.sky, each = (frame.h - frame.sky - frame.foot) / ACTS;
  const bare = `linear-gradient(${sky} ${to(top)}, ${fell.under} ${to(top)} ${to(top + each)}, ${salt.under} ${to(top + each)} ${to(top + 2 * each)}, ${hall.under} ${to(top + 2 * each)})`;
  return (
    <div aria-hidden="true" data-region="last-dig" data-drawn={shown === key ? "" : undefined} style={{ position: "absolute", inset: 0, overflow: "hidden", background: bare }}>
      {/* It comes in from the grass down, the way she went. */}
      <canvas ref={canvas} style={{ position: "absolute", left: 0, bottom: 0, width: frame.w * cell, height: frame.h * cell, imageRendering: "pixelated", clipPath: `inset(0 0 ${shown === key ? 0 : 100}% 0)`, transition: "clip-path calc(2 * var(--t-slow)) ease-out" }} />
    </div>
  );
}

/** A hollow, for whoever points at it. */
function Spot(props: { readonly o: DelveObs; readonly stop: DugStop; readonly last: boolean; readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } }) {
  const words = hollowWords(props.o, props.stop), tip = useTip(words), { x, y, w, h } = props.rect;
  const took = props.last ? props.o.fell : undefined;
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-hollow={`${props.stop.act}.${props.stop.row}`} {...(took === undefined ? {} : { "data-took": took.by?.enemy ?? "" })} style={{ position: "absolute", left: x, bottom: y, width: w, height: h }} />
  );
}

/** The run's hollows, to point at; a finger's at least on a phone. */
export function DigSpots(props: { readonly o: DelveObs; readonly frame: Frame; readonly cell: number; readonly form: Form }) {
  const { o, frame, cell } = props, least = props.form === "phone" ? PHONE.tap : 0, stops = o.dig?.stops ?? [];
  return stops.map((s, i) => {
    const at = seatOf(frame, s.act - 1, Math.min(s.row, ROWS)), h = Math.max(least, at.h * cell);
    return <Spot key={`${s.act}.${s.row}`} o={o} stop={s} last={i === stops.length - 1} rect={{ x: at.x * cell, y: at.y * cell - (h - at.h * cell) / 2, w: at.w * cell, h }} />;
  });
}

/** The measure a page draws its dig by, at the screen's own pixels. */
export const useDigFrame = (room: DigRoom | null, form: Form, reached: number): ReturnType<typeof digFrame> | null => {
  const px = usePixels();
  return room === null ? null : digFrame(room, form, px, reached);
};

/** The biggest Work of the run (the coordinator, 2026-12-23): the most health one Work took from the foes, by the hammer's sign; nothing for a run that did not keep it. */
export function BestWork(props: { readonly o: DelveObs; readonly size: number }) {
  const best = props.o.dig?.best ?? null;
  const tip = useTip({ title: "Your biggest Work", line: `It took ${best} health from your foes.` });
  if (best === null) return null;
  return (
    <span {...tip} role="img" aria-label={`Your biggest Work took ${best} health from your foes`} data-region="best-work" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: props.size, fontSize: "var(--fs-xl)", flex: "none" }}>
      <Glyph name="sledge" size={props.size} />
      <span data-value-of={VALUE.bestWork}>{best}</span>
    </span>
  );
}
