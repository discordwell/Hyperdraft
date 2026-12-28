// The run along the foot of its last page, as such books have it under their pictures: whoever she beat lies there in the
// order they fell, after each fight an empty shell for every moult in it, and at the end she lies under whoever beat her,
// or stands at the open door. Each act begins at a rule of gold with its name at the foot. As the leaf has turned a quill
// draws it; one too long for the leaf goes by under the quill until its end is there, goes back as far as the hardest blow
// where that is not far, and a finger draws it either way. A press, and it all stands there. Of a run begun before each
// fight was kept it has those there are.

import type { CSSProperties, PointerEvent, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { thingPageNamed } from "../../../../packages/shell/src/wiki/pages.ts";
import { game } from "../../content/index.ts";
import type { Bout, Tally } from "../../mechanics/tally.ts";
import { INK } from "../inks.ts";
import { liesAs } from "../stage/company.ts";
import { tallOf } from "../stage/outline.ts";
import type { Stands } from "./figures.tsx";
import { beast, painted, sheetsOf } from "./figures.tsx";
import { usePace } from "./goes.tsx";
import { DRAWS } from "./times.ts";
import { QUILL } from "./tools.ts";

/** One figure: the sheets of its picture as large as it is drawn, how it is turned, and the room it takes so. */
export type Drawn = { /** Whose it is: hers are in the colours of the shell of that run (pages/shells.tsx). */ readonly of: string; readonly sheets: readonly string[]; readonly w: number; readonly h: number; readonly bend: string; readonly wide: number; readonly high: number };
type Put = Drawn & { /** Its middle, from the left of its fight, and its lowest, over the ground. */ readonly x: number; readonly up: number };
export type Fight = { readonly bout: Bout | null; /** The act that begins with it. */ readonly act: number | null; readonly wide: number; readonly puts: readonly Put[] };

/** How large each row is by how many there are, in `--u`, on a phone in px; and how much of it one as tall as she is would take. */
const ROWS = { desk: [138, 98], phone: [72], low: [52] } as const, ONE = 0.9;
/** What is between two fights, before the rule of an act, how far the next beast of one lies over the last, and the next shell, all of a row's height or their own width. */
const APART = 0.17, ACT = 0.2, OVER = 0.52, NEXT = 0.4, SHELL = 0.56;
/** They are as large as their rows hold them, between these; smaller than so, and there is a row more, while there is one; else they stand in one row that is longer than the leaf. */
const LARGE = 1.4, SMALL = 0.66;

/** And none of them longer or higher than so much of a row's height. */
const LONGEST = 1.9, HIGHEST = 0.72;

/** One as it lies: as the fight leaves it (stage/company.ts), and the small not much smaller than the great. */
export function lying(foe: string, kin: number, row: number): Drawn {
  const { pic, s } = liesAs(foe, kin), [p] = painted("foe", pic), is = p === undefined ? beast(foe) : { ...p, tall: p.tall * tallOf(foe) };
  // One that is long and falls on its nose lies on its back here.
  const nose = is.wide > 1.2 && Math.abs(Math.sin(s.rot)) > 0.7, turn = nose ? Math.PI : s.rot;
  const h = row * ONE * Math.sqrt(is.tall), w = h * is.wide, [cos, sin] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
  const wide = w * s.sx * cos + h * s.sy * sin, high = w * s.sx * sin + h * s.sy * cos, most = Math.min(1, (LONGEST * row) / wide, (HIGHEST * row) / high);
  return { of: "foe", sheets: sheetsOf(is), w: w * most, h: h * most, bend: `rotate(${turn.toFixed(2)}rad) scale(${s.sx.toFixed(2)}, ${s.sy.toFixed(2)})`, wide: wide * most, high: high * most };
}
const upright = (is: Stands, h: number): Drawn => ({ of: is.of, sheets: sheetsOf(is), w: h * is.wide, h, bend: "none", wide: h * is.wide, high: h });

/** A fight: whoever fell in it one over the other, every second a little up, and the shells she left. */
function fought(bout: Bout, row: number): { readonly wide: number; readonly puts: readonly Put[] } {
  const puts: Put[] = [];
  let x = 0, end = 0;
  bout.fell.forEach((foe, i) => {
    const d = lying(foe, bout.fell.slice(0, i).filter((f) => f === foe).length, row);
    puts.push({ ...d, x: x + d.wide / 2, up: (i % 2) * 0.09 * row });
    end = Math.max(end, x + d.wide);
    x += d.wide * OVER;
  });
  const [shell] = painted("cast", "cast/stand");
  if (shell !== undefined) {
    const d = upright(shell, SHELL * row);
    x = puts.length === 0 ? 0 : end + 0.02 * row;
    for (let i = 0; i < bout.moults; i++, x += d.wide * NEXT) { puts.push({ ...d, x: x + d.wide / 2, up: 0 }); end = x + d.wide; }
  }
  return { wide: end, puts };
}

/** How the run ended: she under whoever stood over her, or on her feet. */
function ended(last: { readonly by: string | null; readonly worn: boolean } | null, row: number): { readonly wide: number; readonly puts: readonly Put[] } {
  if (last === null) {
    const [her] = painted("her", "hero/idle"), d = upright(her!, row);
    return { wide: d.wide, puts: [{ ...d, x: d.wide / 2, up: 0 }] };
  }
  const [her] = painted("her", last.worn ? "hero/down" : "hero/soft-down"), down = upright(her!, 0.44 * row), over = last.by === null ? null : beast(last.by);
  if (over === null) return { wide: down.wide, puts: [{ ...down, x: down.wide / 2, up: 0 }] };
  // He stands behind her, and no higher than the row: the words over it are the page's.
  const up = 0.2 * row, d = upright(over, Math.min(row - up, (1.9 * row) / over.wide)), wide = Math.max(d.wide, down.wide);
  return { wide, puts: [{ ...d, x: wide / 2, up }, { ...down, x: wide / 2, up: 0 }] };
}

const actOf = (b: Bout): number => Number(b.at[1]);

type Rows = readonly (readonly Fight[])[];
/** What stands in each row, over `wide`, in as few rows as hold it, and all of it as large as they do; `k`: how large; `long`: how long each is. */
export function rowsOf(run: { readonly bouts: readonly Bout[]; readonly last: Parameters<typeof ended>[0] }, wide: number, heights: readonly number[], door: number): { readonly row: number; readonly k: number; readonly rows: Rows; readonly long: readonly number[] } {
  const laid = (row: number, k: number, wide: number) => {
    const begins = (b: Bout, i: number): number | null => (i === 0 || actOf(run.bouts[i - 1]!) !== actOf(b) ? actOf(b) : null);
    const all: Fight[] = [...run.bouts.map((bout, i) => ({ bout, act: begins(bout, i), ...fought(bout, row * k) })), { bout: null, act: null, ...ended(run.last, row) }], rows: Fight[][] = [[]], long = [0];
    all.forEach((f, i) => {
      const at = long.at(-1)!, needs = (at === 0 ? 0 : APART * row * k) + (f.act === null ? 0 : ACT * row) + f.wide + (i === all.length - 1 ? door * row : 0);
      if (at > 0 && at + needs > wide) { rows.push([f]); long.push(needs - APART * row * k); }
      else { rows.at(-1)!.push(f); long[long.length - 1] = at + needs; }
    });
    return { row, k, rows, long };
  };
  for (const [i, row] of heights.entries())
    for (let k = LARGE; k >= SMALL; k -= 0.05) { const is = laid(row, k, wide); if (is.rows.length <= i + 1) return is; }
  return laid(heights[0]!, 1, Infinity);
}

const count = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
/** A fight in one line. */
export const lineOfBout = (b: Bout): string => [count(b.turns, "turn"), ...(b.moults > 0 ? [count(b.moults, "moult")] : []), b.lost > 0 ? `${b.lost} health lost` : "no health lost"].join(", ");

/** The King's door, open, `h` high; it stands a little before the end of its row. */
const Door = ({ h }: { readonly h: number }) => (
  <svg className="m-run-door" viewBox="0 0 66 100" width={h * 0.66} height={h} stroke={INK.iron} strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 100V34C2 14 16 2 33 2C50 2 64 14 64 34V100Z" fill={INK.horn} />
    <path d="M9 100V36C9 19 19 10 33 10C47 10 57 19 57 36V100Z" fill={INK.flake} />
    <path d="M9 100V36C9 19 17 12 26 10.6L34 22V94Z" fill="#6f7d8c" />
    <path d="M9 46L34 48M9 76L34 74M17.5 14V96M26 11V95" fill="none" strokeWidth="1.8" />
    <circle cx="29" cy="60" r="2.2" fill={INK.horn} strokeWidth="1.4" />
  </svg>
);

type Seen = { readonly fight: Fight; readonly row: number; readonly blow: number | null; readonly children?: ReactNode };
/** Its pictures are painted with it: it goes by too fast for one that comes after. */
function Group({ fight, row, blow, children, ...tip }: Seen & Partial<ReturnType<typeof useTip>> & { readonly role?: string; readonly "aria-label"?: string }) {
  return (
    <span {...tip} className="m-run-fight" style={{ width: fight.wide }}>
      {fight.puts.flatMap((p, i) => p.sheets.map((url) => <img key={`${i} ${url}`} data-of={p.of} src={url} alt="" draggable={false} decoding="sync" style={{ width: p.w, height: p.h, left: p.x - p.w / 2, bottom: p.up + (p.high - p.h) / 2, transform: p.bend }} />))}
      {blow !== null && <b style={{ bottom: Math.min(0.56 * row, 0.7 * Math.max(...fight.puts.map((p) => p.up + p.high))) }}>{blow}</b>}
      {children}
    </span>
  );
}
/** A fight that says what it was, pointed at, and leads to whom it was with. Its title is not their name: by that the wiki took each for a foe on the page and wrote the name over it, on a phone over the next ones too (2026-12-28): so low a row has no room for a name, and leads nowhere. */
const NAMED = 90;
function Told({ of, line, ...seen }: Seen & { readonly of: string; readonly line: string }) {
  const words: TipWords = { title: `Beaten: ${of}`, line };
  return <Group {...seen} {...useTip(words, seen.row < NAMED ? {} : { page: thingPageNamed(of) })} role="img" aria-label={`${words.title}. ${line}`} />;
}

/** The ground of a row, `w` long: a line of the pen with a tuft here and there. */
const Ground = ({ w }: { readonly w: number }) => (
  <svg className="m-run-ground" width={w} height="12" aria-hidden="true"><path d={`M0 10H${w}${Array.from({ length: Math.floor(w / 130) }, (_, i) => `M${70 + i * 130 + ((i * 47) % 40)} 10l-4 -5m4 5l0 -8m0 8l5 -6`).join("")}`} fill="none" stroke={INK.line} strokeWidth="1.6" strokeLinecap="round" /></svg>
);

/** The quill draws and the leaf stands still so far across its window; from there on what is drawn goes by under it. */
const STANDS = 0.8;
/** Each row's window opens from the left, a quill at its edge, and what is in it stands still, or goes by where it is longer than the window; `rests`: how far that one has gone by once it stands. */
function useDrawn(on: RefObject<HTMLDivElement | null>, draws: boolean, goes: boolean, rests: number): void {
  const pace = usePace(), done = useRef(false);
  useLayoutEffect(() => {
    if (!goes) return;
    const window = on.current!.querySelector<HTMLElement>(".m-run-window")!;
    window.scrollLeft = rests;
    goesOn(window);
  }, [on, goes, rests]);
  useLayoutEffect(() => {
    if (!draws || done.current) return;
    done.current = true;
    if (pace === 0) return;
    const rows = [...on.current!.querySelectorAll<HTMLElement>(".m-run-row")], long = rows.map((r) => Number(r.dataset["long"])), all = long.reduce((n, l) => n + l, 0);
    const ms = (goes ? DRAWS.passes : Math.min(DRAWS.most, DRAWS.least + DRAWS.each * on.current!.querySelectorAll(".m-run-fight").length)) * pace, going: Animation[] = [], says: ReturnType<typeof setTimeout>[] = [];
    let at = DRAWS.after * pace;
    rows.forEach((r, i) => {
      const [window, still, quill] = [r.querySelector<HTMLElement>(".m-run-window")!, r.querySelector(".m-run-in")!, r.querySelector(".m-run-quill")!], w = window.offsetWidth, l = long[i]!, over = goes ? window.scrollWidth - w : 0, at0 = window.scrollLeft, stands = STANDS * w;
      const time = { duration: (ms * l) / all, delay: at, easing: goes ? "cubic-bezier(.3, .15, .5, 1)" : "linear" };
      // The pen, along the row: what has gone by is off to the left of it.
      const points = (over > 0 ? [0, stands, over + stands, l] : [0, l]).map((pen) => { const gone = Math.max(0, Math.min(over, pen - stands)); return { offset: pen / l, x: pen - gone, gone }; });
      const moves = (x: (p: (typeof points)[number]) => number, more: Keyframe = {}): Keyframe[] => points.map((p) => ({ offset: p.offset, transform: `translateX(${x(p)}px)`, ...more }));
      // From its end back to where it rests; until then the other one, which comes after it here, holds it.
      if (over - at0 > 1) going.push(still.animate([{ transform: `translateX(${at0 - over}px)` }, { transform: "translateX(0)" }], { duration: DRAWS.back * pace, delay: at + time.duration + DRAWS.ends * pace, easing: "cubic-bezier(.4, 0, .3, 1)", fill: "backwards" }));
      going.push(window.animate(moves((p) => p.x - w), { ...time, fill: "backwards" }), still.animate(moves((p) => w - p.x + at0 - p.gone), { ...time, fill: "backwards" }), quill.animate(moves((p) => p.x, { opacity: 1 }), time));
      for (let s = 0; s < (goes ? 3 : 1); s++) says.push(setTimeout(() => sayTouch("back", { kind: "control", id: goes ? "run-goes-by" : "run-drawn" }), at + (s * time.duration) / 3));
      at += time.duration;
    });
    const stop = new AbortController(), end = (): void => { stop.abort(); says.forEach(clearTimeout); for (const a of going) a.cancel(); };
    window.addEventListener("pointerdown", end, { capture: true, signal: stop.signal });
    window.addEventListener("keydown", (e) => { if (!e.repeat) end(); }, { capture: true, signal: stop.signal });
    return end;
  }, [on, draws, goes, pace]);
}

/** A row that goes on past its window fades out there: cut off, it looked as if it ended (2026-12-28). */
const goesOn = (window: HTMLElement): void => { window.toggleAttribute("data-on", window.scrollLeft + window.clientWidth < window.scrollWidth - 2); };
/** A mouse draws it along as a finger does. */
function pulled(e: PointerEvent<HTMLElement>): void {
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  const row = e.currentTarget, from = row.scrollLeft + e.clientX, stop = new AbortController(), { signal } = stop;
  window.addEventListener("pointermove", (m) => { if (m.buttons === 0) stop.abort(); else row.scrollLeft = from - m.clientX; }, { signal });
  window.addEventListener("pointerup", () => stop.abort(), { signal });
}

/** The hardest blow stands in sight at the left of a row that goes by, if it is one of so many last fights. */
const BACK = 10;
/** The run as it stands at the foot of a leaf `leaf` px wide with `side` bare at either edge: its rows, and how high they are together. */
export function runOf(tally: Tally, /** Who beat her, and whether she wore any of her shell; null for a run that is won. */ last: Parameters<typeof ended>[0], phone: boolean, u: number, leaf: number, side: number, low = false) {
  const bouts = tally.bouts ?? [], under = phone ? 16 : Math.max(19, 24 * u), wide = leaf - 2 * side;
  const laid = rowsOf({ bouts, last }, wide, ROWS[low ? "low" : phone ? "phone" : "desk"].map((h) => h * (phone ? 1 : u)), last === null ? DOOR : 0);
  const { row, k, rows: [first], long: [long] } = laid, hard = bouts.findLast((b) => b.blow === tally.blow.n && b.blow > 0), goes = laid.rows.length === 1 && long! > wide;
  let rests = Math.max(0, long! - wide), x = 0;
  for (const f of goes ? first! : []) {
    x += f.act === null ? 0 : ACT * row;
    if (f.bout !== null && f.bout === hard && bouts.indexOf(hard) >= bouts.length - BACK) rests = Math.min(rests, x);
    x += f.wide + APART * row * k;
  }
  return { ...laid, last, wide, side, goes, rests, hard, under, high: laid.rows.length * (laid.row + under) };
}
/** How wide the open door is, of a row's height. */
const DOOR = 0.86;

export function Run(props: { readonly run: ReturnType<typeof runOf>; /** The leaf over it is off. */ readonly draws: boolean; /** What is said of the hardest blow. */ readonly hardest: string }) {
  const { draws, hardest, run: { row, k: large, rows, long, last, wide, side, goes, rests, hard, under } } = props, on = useRef<HTMLDivElement>(null);
  useDrawn(on, draws, goes, rests);
  return (
    <div ref={on} className="m-run" data-region="run-was" data-goes={goes || undefined} style={{ "--row": `${row}px`, "--under": `${under}px`, "--side": `${side}px` } as CSSProperties}>
      {rows.map((fights, i) => (
        <div key={i} className="m-run-row" data-long={(long[i]! + (goes ? side : 0)).toFixed(0)}>
          <div className="m-run-window" {...(goes ? { onPointerDown: pulled, onWheel: (e) => { e.currentTarget.scrollLeft += e.deltaY; }, onScroll: (e) => goesOn(e.currentTarget) } : {})}>
            <div className="m-run-in" style={{ gap: APART * row * large, width: goes ? long[i]! + 2 * side : wide }}>
              <Ground w={goes ? long[i]! + 2 * side : wide} />
              {fights.map((fight, k) => {
                const { bout, act } = fight, begins = act === null ? null : <i key={`act ${act}`} style={{ marginRight: -APART * row * large, width: ACT * row }}>{game.content.acts.find((a) => a.act === act)?.name}</i>;
                if (bout === null) return <Group key={k} fight={fight} row={row} blow={null}>{last === null && i === rows.length - 1 && k === fights.length - 1 && <Door h={row} />}</Group>;
                const struck = bout === hard;
                return [begins, <Told key={k} fight={fight} row={row} blow={struck ? bout.blow : null} of={game.content.cases[bout.at as never]?.name ?? ""} line={`${lineOfBout(bout)}.${struck ? ` ${hardest}` : ""}`} />];
              })}
            </div>
          </div>
          <svg className="m-run-quill" viewBox="0 0 1 1" aria-hidden="true"><g transform={`scale(${(row / 210).toFixed(2)})`} stroke={INK.iron} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" dangerouslySetInnerHTML={{ __html: QUILL }} /></svg>
        </div>
      ))}
    </div>
  );
}
