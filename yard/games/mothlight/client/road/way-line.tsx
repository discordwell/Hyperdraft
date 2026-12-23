// The run on its last page: a slack line of lamps over the water, from shore to shore, one for each stop, in the order
// they were passed. After a run lost the lights behind Pip sink one after another up to the lamp where Pip's own went out;
// past it the line goes on without a light, as far as home would have been. After a run won every one of them burns
// (2026-12-23: one of the game's own pages; the others show a row of marks and the deck).

import type { CSSProperties } from "react";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import { listed } from "../phone/words.tsx";
import { MARKS, markOf } from "./skin/marks.ts";
import { lampSvg, lineSvg, paperOf } from "./skin/way-line.ts";
import type { WayView } from "./view.ts";

type Stop = { readonly kind: string; readonly act: number; readonly lit: boolean };

/** How the line hangs on a desk's page and on a phone's: its height at the shores and at its lowest, a lamp's side and a beacon's, the most and the least between two, and where the first one hangs. */
export const DESK = { ends: 10, low: 74, lamp: 46, beacon: 64, apart: 74, least: 40, first: 54, high: 170 };
export const PHONE = { ends: 4, low: 22, lamp: 25, beacon: 34, apart: 40, least: 17, first: 26, high: 60 };
/** Threads are as long as they were at hand, in shares of a lamp. */
const THREADS = [0.1, 0.34, 0.02, 0.22, 0.44, 0.14, 0.3, 0.06];

/** Every lamp's place: the stops passed, then the dark ones past them, in px of a line `wide` across. */
export function hang(n: number, wide: number, form: typeof DESK): { readonly stops: readonly { readonly x: number; readonly y: number; readonly thread: number }[]; readonly past: readonly { readonly x: number; readonly y: number; readonly thread: number }[] } {
  const step = Math.min(form.apart, Math.max(form.least, (wide - 2 * form.first) / Math.max(1, n - 1)));
  const at = (i: number) => { const x = form.first + i * step, u = (2 * x) / wide - 1; return { x, y: form.low - (form.low - form.ends) * u * u, thread: THREADS[i % THREADS.length]! * form.lamp }; };
  const all = Array.from({ length: Math.max(n, 1 + Math.floor((wide - 2 * form.first) / step)) }, (_, i) => at(i));
  return { stops: all.slice(0, n), past: all.slice(n) };
}

const wordOf = ({ kind, act }: Stop): string => (kind === LAST_STOP ? game.content.acts[act - 1]!.name : game.content.map!.kinds[kind]?.word ?? kind);

export function WayLine(props: { readonly way: readonly WayView[]; readonly won: boolean; readonly wide: number; readonly phone?: boolean; readonly style?: CSSProperties }) {
  const { way, won, wide } = props, phone = props.phone === true, form = phone ? PHONE : DESK;
  const stops: readonly Stop[] = way.flatMap((w) => w.stops.map((s) => ({ kind: s.kind, act: w.act, lit: w.lit || won })));
  const { stops: places, past } = hang(stops.length, wide, form);
  // Under a finger the lamps are too near each other: the whole line says them, act by act.
  const word = (kind: string) => (kind === LAST_STOP ? "the beacon" : (game.content.map!.kinds[kind]?.word ?? kind).toLowerCase());
  const tip = useTip(listed("Your way", "", way.map((w) => ({ name: `${game.content.acts[w.act - 1]!.name}.`, line: `${w.stops.map((s) => word(s.kind)).join(", ").replace(/^./, (c) => c.toUpperCase())}.` }))));
  return (
    <div {...(phone ? { ...tip, role: "img", "aria-label": "Your way" } : {})} data-region="way" data-won={won ? "" : undefined} className="way-line" style={{ width: wide, height: form.high, ...props.style }}>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: lineSvg(wide, form.high, form.ends, form.low, phone ? 1.5 : 2.4) }} />
      {past.map((p, i) => <i key={i} aria-hidden="true" className="way-bulb" style={{ left: p.x, top: p.y, width: form.lamp * 0.3, height: form.lamp * 0.42 }} />)}
      {stops.map((s, i) => {
        const p = places[i]!, beacon = s.kind === LAST_STOP, side = beacon ? form.beacon : form.lamp;
        return <Lamp key={i} stop={s} end={i === stops.length - 1 && !won} left={p.x - side / 2} top={p.y} side={side} thread={beacon ? 0 : p.thread} tips={!phone} />;
      })}
    </div>
  );
}

function Lamp(props: { readonly stop: Stop; readonly end: boolean; readonly left: number; readonly top: number; readonly side: number; readonly thread: number; readonly tips: boolean }) {
  const { stop, end, side } = props, beacon = stop.kind === LAST_STOP, word = wordOf(stop);
  const tip = useTip({ title: word, line: end ? "Your light went out here." : "" });
  const mark = beacon ? MARKS[stop.lit ? "lit" : "last"]! : markOf(stop.kind);
  return (
    <span {...(props.tips ? { ...tip, role: "img", "aria-label": word } : { "aria-hidden": true })} className="way-lamp" data-end={end ? "" : undefined} data-beacon={beacon ? "" : undefined} style={{ left: props.left, top: props.top, width: side, height: props.thread + side * 1.16, ["--paper-lit" as string]: paperOf(stop.kind) }}>
      <b style={{ height: props.thread }} />
      <i className="way-glow" style={{ top: props.thread - side * 0.5, width: side * 2.2, height: side * 2.2, left: -side * 0.6 }} />
      <span className="way-out" style={{ top: props.thread }} dangerouslySetInnerHTML={{ __html: lampSvg(stop.kind, mark, false) }} />
      <span className="way-lit" style={{ top: props.thread }} dangerouslySetInnerHTML={{ __html: lampSvg(stop.kind, mark, true) }} />
      <i className="way-wet" style={{ top: props.thread + side * 1.5, width: side * 0.9, height: side * 1.5, left: side * 0.05 }} />
      {end && <i className="way-smoke" style={{ top: props.thread - side * 0.9, width: side * 0.5, height: side, left: side * 0.25 }} />}
    </span>
  );
}
