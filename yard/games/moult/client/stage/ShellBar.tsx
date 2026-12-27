// The bar of her Shell over the moult's button: as long as her shell is large, in two lines or more, and cut into the pieces that
// are worth a step of Might each (worth.ts), every whole one with the fist that stands beside the button's number. So the
// number can be counted. As her turn begins and what she put on hardens, each piece comes apart into two: that is what
// "still on from last turn counts double" looks like.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { COUNTS } from "../../../../packages/shell/src/ui/count.ts";
import { INK } from "../inks.ts";
import { paintOf } from "../signs/signs.ts";
import { HARDENS } from "./times.ts";
import type { Cut, Piece } from "./worth.ts";

/** As they are on her: deep blue and edged with gold what is still on from last turn, pale and its edge drawn what she has put on since. What gives nothing has no blue, and health that counts as Shell is flesh. In a boss's shell both are that shell's (pages/shells.tsx `dyeOn`). */
const DEEP = `var(--m-hard, ${INK.sky})`, PALE = "var(--m-pale, #a9c3e4)", DULL = "#c3c4bd", FLESH = "#d9a79b";
/** What she put on comes apart, ms at normal speed: the blue goes over it, and then it parts. */
export const PARTS = { waits: HARDENS.blue + 60, ms: 420 } as const;
const ms = (n: number): string => `calc(${n}ms * var(--pace, 1))`, SPLITS = `${ms(PARTS.ms)} ${ms(PARTS.waits)} cubic-bezier(.3,0,.2,1.25) both`;
export const BAR_CSS = `
.m-piece { position: absolute; box-sizing: border-box; } .m-piece > * { position: absolute; }
.m-fists { inset: 0; display: flex; align-items: center; justify-content: center; } .m-fists svg { display: block; flex: none; overflow: visible; }
.m-whole { animation: m-piece ${ms(180)} ease-out; } @keyframes m-piece { from { scale: .5; opacity: 0; } }
.m-whole[data-parts] { animation: m-piece 0s, m-parts ${SPLITS}; } @keyframes m-parts { from { translate: var(--dx) var(--dy); } }
.m-whole[data-parts] > .m-fists { animation: m-fists ${SPLITS}; } @keyframes m-fists { from { translate: var(--fx) 0; } }
.m-paled { animation: m-paled ${ms(HARDENS.blue)} ease-in-out both; } @keyframes m-paled { to { opacity: 0; } }`;

/** What is gone from it when she wakes: the page shows through it in stripes, as the trough does through her health. */
const GOES = `repeating-linear-gradient(135deg, ${INK.flake} 0 3px, transparent 3px 6px)`;

/** What of a fist is ink, of the 24 it is drawn in. Two in one piece stand before one another where it is narrow, so much apart, a share of their width. */
const FIST = { w: 22, h: 18.8, apart: 0.6 } as const;
/** In a piece narrower than this, px, a fist is a dot. A shell that holds any amount is cut to the end, but nobody counts sixty: with pieces as narrow as that the bar has no fists, and the number says it alone. */
const NARROW = 8;
/** Between two pieces the page shows, px. */
const GAP = 2;
/** So much Shell a line holds at the least: four pieces of what she put on now, eight of what is hard. */
const LINE = 20;
type Lines = { readonly n: number; /** The Shell each holds, and how high it is, px. */ readonly holds: number; readonly high: number };
/** In how many lines it lies, two or more in the height of two: a shell that holds much more is cut into so many that its fists are as large as they can be, and what lies under the bar stays where it is. */
function linesFor(span: number, wide: number, high: number): Lines {
  const lines = [2, 3, 4].map((n): Lines & { readonly fist: number } => {
    const holds = Math.max(LINE, 5 * Math.ceil(span / n / 5)), h = Math.floor((high - (n - 1) * GAP) / n);
    // The narrowest there is: half a step of Might's Shell, as it will all be once it has hardened.
    return { n, holds, high: h, fist: fistIn((2.5 * wide) / holds - GAP - 2, h) };
  });
  return lines.reduce((a, b) => (b.fist > a.fist ? b : a));
}
/** The side of the square a fist is drawn in where it has so much room. */
const fistIn = (wide: number, high: number): number => Math.floor(Math.min((high - 3) * (24 / FIST.h), wide * (24 / FIST.w)));

type Spot = { readonly line: number; readonly x: number; readonly long: number };
/** Lays one after another along the lines, in Shell. `whole` goes to the next line where it has no room; what may be `broken` is, at a line's end, and there is no more of it past the last. */
function liner({ n, holds: line }: Lines): { readonly whole: (long: number) => Spot; readonly broken: (long: number) => readonly Spot[] } {
  let at = { line: 0, x: 0 };
  const put = (long: number): Spot => { const spot = { ...at, long }; at = { line: at.line, x: at.x + long }; return spot; }, wraps = (): void => { at = { line: at.line + 1, x: 0 }; }, last = (): boolean => at.line === n - 1;
  return {
    whole: (long) => { if (at.x + long > line + 0.01 && !last()) wraps(); return put(Math.min(long, line - at.x)); },
    broken: (long) => { const out: Spot[] = []; for (let left = long; left > 0.01; ) { if (at.x > line - 0.01) { if (last()) break; wraps(); } const n = Math.min(left, line - at.x); out.push(put(n)); left -= n; } return out; },
  };
}
type Laid = { readonly idle: readonly Spot[]; readonly pieces: readonly Spot[]; readonly rest: Spot | null; readonly room: readonly Spot[] };
function laid(cut: Cut, span: number, lines: Lines): Laid {
  const to = liner(lines), idle = to.broken(cut.idle), pieces = cut.pieces.map((p) => to.whole(p.to - p.from)), full = cut.rest === null ? cut.end : Math.max(cut.end, Math.min(cut.rest.full, span));
  return { idle, pieces, rest: cut.rest === null ? null : to.whole(full - cut.rest.from), room: to.broken(span - full) };
}

/** Where so much Shell reaches to on the bar, and what of the bar lies between two amounts. */
function along(lay: Laid, cut: Cut): { readonly at: (n: number) => Spot; readonly between: (a: number, b: number) => readonly Spot[] } {
  let to = 0;
  const run = (spots: readonly Spot[], from: number): { readonly from: number; readonly s: Spot }[] => { to = from; return spots.map((s) => { const it = { from: to, s }; to += s.long; return it; }); };
  const parts = [...run(lay.idle, 0), ...lay.pieces.map((s, i) => ({ from: cut.pieces[i]!.from, s })), ...(lay.rest === null ? [] : [{ from: cut.rest!.from, s: lay.rest }])], end = parts.at(-1), all = [...parts, ...run(lay.room, end === undefined ? 0 : end.from + end.s.long)];
  return {
    at: (n) => { const p = all.find((x) => n <= x.from + x.s.long + 0.01) ?? all.at(-1)!; return { line: p.s.line, x: p.s.x + Math.min(p.s.long, Math.max(0, n - p.from)), long: 0 }; },
    between: (a, b) => all.flatMap(({ from, s }) => ((lo, hi) => (hi - lo < 0.01 ? [] : [{ line: s.line, x: s.x + lo - from, long: hi - lo }]))(Math.max(a, from), Math.min(b, from + s.long))),
  };
}

/**
 * Her Shell on its way to what it is now, as fast as any number of the page counts: the number, the bar and what the button
 * says are all read off this one, so that they come and go together. `left`: what the stage has still on her as she climbs
 * out. `told`: a step is told; what changes otherwise, by an undo, is at once as it is.
 */
export function useRolled(shell: number, left: number | null, told: boolean, pace: number): number {
  const [, draw] = useState(0), roll = useRef({ from: shell, to: shell, t0: 0 }), shows = useRef(shell);
  if (left !== null) roll.current = { from: left, to: left, t0: 0 };
  else if (roll.current.to !== shell) roll.current = { from: told && pace > 0 ? shows.current : shell, to: shell, t0: performance.now() };
  const { from, to, t0 } = roll.current, ms = pace * Math.min(COUNTS.most, COUNTS.each * Math.abs(to - from));
  shows.current = from === to ? to : Math.round(from + (to - from) * Math.min(1, (performance.now() - t0) / ms));
  const on = shows.current;
  useEffect(() => {
    if (on === to) return;
    const at = requestAnimationFrame(() => draw((n) => n + 1));
    return () => cancelAnimationFrame(at);
  });
  return on;
}

/** What she put on was as this just before it hardened, from then until something else happens to her Shell, though the step that hardened it is long over. */
export function useHardened(cut: Cut, hardens: boolean): Cut | null {
  const last = useRef(cut), hard = useRef<{ readonly was: Cut; readonly end: number } | null>(null);
  if (hardens && hard.current === null && cut.old - cut.idle > last.current.old - last.current.idle) hard.current = { was: last.current, end: cut.end };
  else if (hard.current !== null && hard.current.end !== cut.end) hard.current = hardens ? { ...hard.current, end: cut.end } : null;
  if (!hardens) last.current = cut;
  return hard.current?.was ?? null;
}

export function ShellBar(props: { readonly cut: Cut; /** With the Shell on her that the card pointed at gives. */ readonly then: Cut | null; readonly was: Cut | null; readonly span: number; readonly wide: number; /** Of the whole bar. */ readonly high: number; /** The Shell a foe has named for the end of this turn: a mark on the bar, and what lies between it and hers is what she loses. */ readonly named?: number | null; /** The Shell that is left of it when she wakes, at the least; null where that is not less, or not known. */ readonly left?: number | null; /** Something else is shown in its place: it goes on as it was, unseen, and has nothing to play again when it is back. */ readonly unseen?: boolean }) {
  const { cut, then, was, span, wide, high } = props, lines = linesFor(Math.max(span, then?.end ?? 0), wide, high), tall = lines.high, px = (n: number): number => (n * wide) / lines.holds;
  const now = laid(cut, span, lines), next = then === null ? null : laid(then, Math.max(span, then.end), lines), before = was === null ? null : laid(was, span, lines);
  const bare = now.pieces.some((s) => px(s.long) - GAP - 2 < NARROW);
  const box = (s: Spot): CSSProperties => ({ left: Math.round(px(s.x)), width: Math.max(2, Math.round(px(s.x + s.long)) - Math.round(px(s.x)) - GAP), top: s.line * (tall + GAP), height: tall });
  /** The colours of what lies between, each to where it ends. */
  const paint = (of: Cut, from: number, to: number): string => {
    const at = (n: number): string => `${Math.round((100 * (Math.min(Math.max(n, from), to) - from)) / (to - from))}%`;
    return `linear-gradient(90deg, ${DEEP} ${at(of.old)}, ${PALE} ${at(of.old)} ${at(of.worn)}, ${FLESH} ${at(of.worn)})`;
  };
  /** Which piece it was a part of before it hardened, and where that lay. */
  const parted = (p: Piece, s: Spot): CSSProperties | null => {
    const mid = (p.from + p.to) / 2, k = was?.pieces.findIndex((q) => q.from <= mid && mid < q.to) ?? -1, q = was?.pieces[k], lay = before?.pieces[k];
    if (q === undefined || lay === undefined || p.from < was!.old || p.to > cut.old) return null;
    return { "--dx": `${px(lay.x + p.from - q.from - s.x)}px`, "--dy": `${(lay.line - s.line) * (tall + GAP)}px`, "--fx": `${px((q.from + q.to) / 2 - mid)}px` } as CSSProperties;
  };
  /** Over what lies from there to there: what of it goes. Health that counts as Shell is not struck here. */
  const goes = (of: Cut, from: number, to: number): ReactNode => {
    const at = Math.max(from, props.left ?? of.worn), until = Math.min(to, of.worn);
    return until - at < 0.01 ? null : <span data-goes="" style={{ position: "absolute", top: 0, bottom: 0, left: `${(100 * (at - from)) / (to - from)}%`, width: `${(100 * (until - at)) / (to - from)}%`, background: GOES }} />;
  };
  const piece = (of: Cut, p: Piece, s: Spot, k: number, pale: boolean): ReactNode => {
    const deep = p.from < of.old, n = p.hers + p.theirs, at = box(s), w = (at.width as number) - 2, tight = w / n < 14 ? FIST.apart : 1, size = fistIn(w / (1 + (n - 1) * tight), tall), from = pale ? null : parted(p, s);
    return (
      <span key={k} className="m-piece m-whole" data-piece={pale ? "adds" : "whole"} data-parts={from === null ? undefined : ""} style={{ ...at, ...from, background: paint(of, p.from, p.to), ...(bare ? {} : { border: `1.3px solid ${deep ? INK.horn : INK.line}` }), ...(pale ? { opacity: 0.5 } : {}) }}>
        {from !== null && <span className="m-paled" style={{ inset: -1.3, background: PALE, borderBlock: `1.3px solid ${INK.line}` }} />}
        <span className="m-fists">{Array.from({ length: bare ? 0 : n }, (_, i) => <svg key={i} data-fist={i < p.hers ? "hers" : "theirs"} width={size} height={size} viewBox="0 0 24 24" opacity={i < p.hers ? 1 : 0.3} style={i === 0 ? undefined : { marginLeft: (tight - 1) * size }} dangerouslySetInnerHTML={{ __html: paintOf(of.gets ? "energy" : "grit") }} />)}</span>
        {goes(of, p.from, p.to)}
      </span>
    );
  };
  const begun = (of: Cut, s: Spot, r: NonNullable<Cut["rest"]>, key: string): ReactNode => (
    <span key={key} className="m-piece" data-piece="begun" style={{ ...box(s), border: `1px dashed ${INK.line}` }}><span style={{ left: 0, top: 0, bottom: 0, width: `${Math.min(100, (100 * (r.to - r.from)) / s.long)}%`, background: paint(of, r.from, r.to), opacity: key === "rest" ? 0.55 : 0.25 }}>{goes(of, r.from, r.to)}</span></span>
  );
  const strip = (s: Spot, key: string, style: CSSProperties, on: ReactNode = null): ReactNode => <span key={key} className="m-piece" style={{ ...box(s), ...style }}>{on}</span>;
  return (
    <span aria-hidden="true" data-region="shell-bar" style={{ position: "relative", width: wide, height: high, visibility: props.unseen === true ? "hidden" : undefined }}>
      {(next ?? now).room.map((s, k) => strip(s, `room${k}`, { border: `1px solid ${INK.line}66` }))}
      {now.idle.map((s, k) => ((from) => strip(s, `idle${k}`, { background: DULL, border: `1px solid ${INK.line}` }, goes(cut, from, from + s.long)))(now.idle.slice(0, k).reduce((n, x) => n + x.long, 0)))}
      {next !== null && then!.pieces.slice(cut.pieces.length).map((p, i) => piece(then!, p, next.pieces[cut.pieces.length + i]!, cut.pieces.length + i, true))}
      {next !== null && next.rest !== null && then!.pieces.length > cut.pieces.length && begun(then!, next.rest, then!.rest!, "adds")}
      {/* What is begun lies in the place it would fill. */}
      {now.rest !== null && now.rest.long > 0.2 && begun(cut, now.rest, cut.rest!, "rest")}
      {cut.pieces.map((p, k) => piece(cut, p, now.pieces[k]!, k, false))}
      {props.named != null && <Named n={props.named} has={(then ?? cut).worn} on={along(next ?? now, then ?? cut)} box={box} x={(s) => Math.round(px(s.x))} tall={tall} />}
    </span>
  );
}

/** What is over her Shell or short of it is struck in red up to the mark, and the mark is a leaf cut to that size with its number. */
function Named(props: { readonly n: number; readonly has: number; readonly on: ReturnType<typeof along>; readonly box: (s: Spot) => CSSProperties; readonly x: (s: Spot) => number; readonly tall: number }) {
  const { n, has, on, tall } = props, at = on.at(n), top = at.line * (tall + GAP), x = props.x(at) - GAP / 2;
  return (
    <>
      {on.between(Math.min(n, has), Math.max(n, has)).map((s, k) => <span key={k} data-misfit="" style={{ position: "absolute", ...props.box(s), boxSizing: "border-box", background: `repeating-linear-gradient(135deg, ${INK.hornDark} 0 2.5px, transparent 2.5px 7px)`, border: `1.3px solid ${INK.hornDark}` }} />)}
      <span data-named={n} style={{ position: "absolute", left: x - 2.5, top: top - 4, width: 5, height: tall + 8, boxSizing: "border-box", background: INK.chafer, border: `1px solid ${INK.flake}` }} />
      {/* The number hangs from it into the bar's other line, where there is mostly nothing: over it stands what is left of her Shell. */}
      <span style={{ position: "absolute", left: x, top: at.line === 0 ? tall + GAP : top - GAP - tall, transform: "translateX(-50%)", display: "grid", placeItems: "center", height: tall, minWidth: tall + 3, borderRadius: "9px 2px 9px 2px", background: INK.chafer, border: `1px solid ${INK.flake}`, boxSizing: "border-box", color: INK.flake, fontSize: tall - 4, fontWeight: 700, lineHeight: 1 }}>{n}</span>
    </>
  );
}

/** As she climbs out each fist leaves the bar with the Shell it stood for, and goes to the word Might under her health. `on`: how many there still are. */
export function useFistsFly(bar: { readonly current: HTMLElement | null }, climbs: boolean, on: number, pace: number, /** They are energy, and go to hers. */ flies = false): void {
  const waits = useRef<{ readonly fist: SVGElement; readonly from: DOMRect }[] | null>(null);
  useLayoutEffect(() => {
    if (climbs && waits.current === null) waits.current = [...bar.current!.querySelectorAll<SVGElement>('[data-piece="whole"] [data-fist="hers"]')].map((fist) => ({ fist: fist.cloneNode(true) as SVGElement, from: fist.getBoundingClientRect() }));
    const all = waits.current, under = bar.current?.closest('[data-region="fight"]')?.querySelector('[data-status-row="player"]'), energy = flies ? bar.current?.closest('[data-region="fight"]')?.querySelector('[data-value-of="energy"]') : null, to = (energy ?? under?.querySelector('[data-status="grit"]') ?? under)?.getBoundingClientRect();
    if (!climbs) waits.current = null;
    if (all === null || to === undefined || pace === 0) return;
    all.splice(climbs ? on : 0).reverse().forEach(({ fist, from: r }, i) => {
      const x = to.left + 18 - r.left - r.width / 2, y = to.top + 10 - r.top - r.height / 2;
      Object.assign(fist.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: "9", pointerEvents: "none" });
      document.body.append(fist);
      const goes = fist.animate([{ translate: "0 0" }, { translate: `${x * 0.35}px ${y * 0.8}px`, scale: 1.35, offset: 0.55 }, { translate: `${x}px ${y}px`, scale: 0.7, opacity: 1, offset: 0.96 }, { translate: `${x}px ${y}px`, scale: 0.7, opacity: 0 }], { duration: 430 * pace, delay: 30 * i * pace, easing: "ease-in-out", fill: "backwards" });
      goes.onfinish = goes.oncancel = () => fist.remove();
    });
  }, [climbs, on]);
}
