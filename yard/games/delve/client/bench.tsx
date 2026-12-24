// The settings lie on her workbench (2026-12-23, asked for, word for word: "SETTINGS ARE GROOVES IN HER WORKBENCH: ten blocks
// in each, pushed in or out, and the sound plays as the block lands."). A volume is a groove with ten blocks, a choice is a
// lever or a peg in one of its holes, and the ways out are the bench's drawers. What there is to set, and every word of it,
// is the shell's (`useSettings`); skin/bench.ts says where each thing lies and paints it.

import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import type { SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Stones } from "./frame/corner.tsx";
import { STONE } from "./frame/room.ts";
import { usePace } from "./lively.ts";
import type { Shape } from "./shape.tsx";
import { INK as I, tone } from "./skin.tsx";
import { BLOCKS, REACH, WORD, benchOf, block, drawer, lettersOf, lever, peg, pegAt, pegFoot, scrap, underHoles, type Bench, type BlockIs, type Cells, type Groove } from "./skin/bench.ts";
import { Workbench } from "./skin/theatre.tsx";
import type { Raster } from "./skin/voxels.ts";

/** How long (ms) a block slides, and how much later each one after it is pushed. */
const SLIDE = 110, NEXT = 28;

/** How many of a groove's blocks are in: any sound at all is one. */
export const blocksIn = (at: number): number => at <= 0 ? 0 : Math.max(1, Math.round(at*BLOCKS));
/** How many are in once block `i` is pressed (-1: the groove's near end): that one and all before it, but the last one in is pushed out. */
export const pressed = (n: number, i: number): number => i+1 === n ? i : i+1;

const px = (b: Bench, { x, y, w, h }: Cells): CSSProperties => ({ position: "absolute", left: x*b.unit, top: y*b.unit, width: w*b.unit, height: h*b.unit });
/** A thing painted, its foot at (x, foot), at the bench's own cells. */
function Thing({ b, r, x, foot, style, ...rest }: { readonly b: Bench; readonly r: Raster; readonly x: number; readonly foot: number; readonly style?: CSSProperties }) {
  const html = useMemo(() => r.svg({ w: r.w*b.unit, h: r.h*b.unit }), [r, b.unit]);
  return <i {...rest} aria-hidden="true" className="bench-thing" style={{ left: x*b.unit, top: (foot-r.h)*b.unit, width: r.w*b.unit, height: r.h*b.unit, ...style }} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Title({ row, up = 0 }: { readonly row: SettingRow; readonly up?: number }) {
  const tip = useTip({ title: row.title, line: row.note ?? row.options.find((o) => o.v === row.value)!.line });
  return <h3 {...tip} className="display" style={{ top: -up }}>{row.title}</h3>;
}

/** The arrow keys go through a row's choices, as a page's radio buttons do. */
function arrows(e: KeyboardEvent<HTMLElement>) {
  const by = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
  if (by === 0) return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")], to = all[(all.indexOf(e.target as HTMLElement)+by+all.length)%all.length];
  e.preventDefault();
  e.stopPropagation();
  to?.focus();
  to?.click();
}

/** With a background of its own style it is a thing on the page, and no block of the game's buttons (blocks.ts). */
function Choice({ row, i, style, children }: { readonly row: SettingRow; readonly i: number; readonly style: CSSProperties; readonly children?: ReactNode }) {
  const o = row.options[i]!, on = o.v === row.value, tip = useTip({ title: `${row.title}: ${o.label.toLowerCase()}`, line: o.line });
  return (
    <button type="button" {...tip} role="radio" aria-checked={on} data-selected={on ? "true" : undefined} data-setting={`${row.id}-${o.v}`} style={{ background: "none", ...style }} onClick={() => on || row.pick(o.v)}>
      {children}<span>{o.label}</span>
    </button>
  );
}

/** A peg in one of a row's holes. */
function Pegs({ b, row, at, phone }: { readonly b: Bench; readonly row: SettingRow; readonly at: Cells; readonly phone: boolean }) {
  const n = row.options.length, on = Math.max(0, row.options.findIndex((o) => o.v === row.value)), r = peg(phone ? "3" : "5"), pace = usePace();
  return (
    <div role="radiogroup" aria-label={row.title} data-bench={row.id} style={px(b, at)} onKeyDown={arrows}>
      <Title row={row} up={phone ? b.unit : 0} />
      {row.options.map((o, i) => <Choice key={o.v} row={row} i={i} style={{ left: `${100*i/n}%`, width: `${100/n}%`, top: 5*b.unit, bottom: 0, paddingTop: (underHoles-5)*b.unit }} />)}
      <Thing b={b} r={r} x={pegAt(at, n, on)-at.x-3} foot={pegFoot(at)-at.y} style={{ transition: pace === 0 ? "none" : `left ${SLIDE*pace}ms steps(4,end)` }} />
    </div>
  );
}

/** A lever thrown to one of two words. */
function Lever({ b, row, at, big = false }: { readonly b: Bench; readonly row: SettingRow; readonly at: Cells; readonly big?: boolean }) {
  const on = row.value === "on", r = lever(JSON.stringify([on, big ? Math.max(1.15, Math.min(1.5, at.w/23)) : 1])), foot = big ? 34 : 24;
  return (
    <div role="radiogroup" aria-label={row.title} data-bench={row.id} style={px(b, at)} onKeyDown={arrows}>
      <Title row={row} />
      <Thing b={b} r={r} x={Math.round((at.w-r.w+3)/2)} foot={foot} />
      {row.options.map((o, i) => <Choice key={o.v} row={row} i={i} style={{ left: `${50*i}%`, width: "50%", top: 5*b.unit, bottom: 0, paddingTop: (foot-4)*b.unit }} />)}
    </div>
  );
}

/** A volume: blocks pushed into their groove by the pointer, a finger or the arrow keys, and heard as they land. */
function Blocks({ b, row, at, heard, phone }: { readonly b: Bench; readonly phone: boolean; readonly row: SettingRow; readonly at: Groove; readonly heard: boolean }) {
  const slides = row.slides!, n = blocksIn(slides.at), pace = usePace(), input = useRef<HTMLInputElement>(null);
  const was = useRef(n), lands = useRef<ReturnType<typeof setTimeout>>(undefined), let_ = useRef(slides.let), had = was.current;
  let_.current = slides.let;
  useEffect(() => { was.current = n; });
  useEffect(() => () => clearTimeout(lands.current), []);
  const push = (to: number) => {
    if (to === n) return;
    slides.to(to/BLOCKS);
    clearTimeout(lands.current);
    lands.current = setTimeout(() => let_.current(to/BLOCKS), (SLIDE+NEXT*(Math.abs(to-n)-1))*pace);
  };
  const tip = useTip({ title: row.title, line: n === 0 ? "Nothing of it is heard." : `${n*BLOCKS} in a hundred.` });
  const zone: Cells = { x: at.x-6, y: at.foot-REACH-1, w: at.pitch*BLOCKS+10, h: at.out-at.foot+REACH+3 };
  /** The block under the pointer: -1 past the groove's near end. */
  const under = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(-1, Math.min(BLOCKS-1, Math.floor(((e.clientX-r.left)/r.width*zone.w-6)/at.pitch)));
  };
  const held = useRef<number | null>(null);
  return (
    <div data-bench={row.id} data-heard={heard} className="bench-groove" style={px(b, zone)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        input.current!.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture?.(e.pointerId);
        held.current = under(e);
        push(pressed(n, held.current));
      }}
      onPointerMove={(e) => {
        if (held.current === null || held.current === under(e)) return;
        held.current = under(e);
        push(held.current+1);
      }}
      onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}>
      <h3 className="display" aria-hidden="true" style={{ left: 3*b.unit, top: phone ? -b.unit : b.unit }}>{row.title}</h3>
      {Array.from({ length: BLOCKS }, (_, i) => {
        const inside = i < n, is: BlockIs = !inside ? "out" : heard ? "lit" : "still", late = inside ? i-had : had-1-i;
        return <Thing key={i} b={b} r={block(JSON.stringify([row.id, i, at.pitch, is]))} x={at.x-zone.x+i*at.pitch} foot={at.foot-zone.y+1}
          style={{ zIndex: inside ? 0 : 1, translate: `0 ${inside ? 0 : (at.out-at.foot)*b.unit}px`, transition: pace === 0 ? "none" : `translate ${SLIDE*pace}ms steps(4,end) ${Math.max(0, late)*NEXT*pace}ms` }} />;
      })}
      <input {...tip} ref={input} type="range" min={0} max={100} step={BLOCKS} value={n*BLOCKS} aria-label={row.title} data-setting={row.id} onChange={(e) => push(Math.round(Number(e.currentTarget.value)/BLOCKS))} />
    </div>
  );
}

/** A way out. Its note is on it where it is wide enough for one, and else what it does in a line. */
function Drawer({ b, way, at }: { readonly b: Bench; readonly way: SettingWay; readonly at: Cells }) {
  const r = drawer(JSON.stringify([at.w, at.h])), tip = useTip({ title: way.title, line: way.line });
  return (
    <button type="button" {...tip} className="bench-drawer" data-control={way.id} aria-label={way.title} style={{ background: "none", ...px(b, at) }} onClick={way.go}>
      <Thing b={b} r={r} x={0} foot={at.h} />
      <b className="display" style={{ maxWidth: (at.w-17)*b.unit }}>{way.title}</b>
      {way.note !== undefined && <small style={{ maxWidth: (at.w-19)*b.unit }}>{at.w*b.unit < 300 ? way.line : way.note}</small>}
    </button>
  );
}

export function SettingsBench({ box, model }: ViewProps<Shape>) {
  const store = useStore(), { text } = useSnap().shell.settings, { rows, ways } = useSettings(), phone = box.form === "phone", screen = rows.find((r) => r.id === "screen");
  const fills = screen !== undefined, framed = model.obs !== null, b = useMemo(() => benchOf(box.size, phone, { screen: fills, stones: framed, text }), [box.size.w, box.size.h, phone, fills, framed, text]);
  const ref = useRef<HTMLDivElement>(null), closes = useTip(CLOSE_TIP), close = () => store.openDrawer(null);
  useEffect(() => {
    // A browser that gives a pressed button no focus leaves it on the page: then it is the settings' stone.
    const on = document.activeElement as HTMLElement | null, opener = on === null || on === document.body ? document.querySelector<HTMLElement>('[data-control="settings"]') : on;
    ref.current?.focus();
    return () => focusQuietly(opener);
  }, []);
  const row = (id: SettingRow["id"]) => rows.find((r) => r.id === id), sound = row("sound"), heard = sound?.value !== "off", record = row("record")!;
  const wide = Math.floor((b.drawers.w-2*(ways.length-1))/Math.max(1, ways.length)), size = lettersOf(box.size.w, phone, text);
  // On a phone the scrap of paper holds five lines: larger ones clear of its torn edge, and no smaller than they were.
  if (phone) size.note = Math.max(Math.min(lettersOf(box.size.w, phone, "normal").note, (b.note.h*b.unit-5)/5.6), Math.min(size.note, (b.note.h*b.unit-5)/6.1));
  // A drawer's word stands between its knobs, a larger one on a phone in two lines.
  const way = phone && text !== "normal" ? size.title : Math.min(size.title, ((wide-18)*b.unit)/11.6);
  const paper = scrap(JSON.stringify([b.note.w, b.note.h]));
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-label="SETTINGS" data-region="drawer-settings" className="bench" data-phone={phone ? "" : undefined}
      style={Object.fromEntries(Object.entries({ ...size, way }).map(([k, v]) => [`--${k}`, `${v}px`])) as CSSProperties} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <style>{CSS}</style>
      <Workbench bench={b} />
      <h2 className="display" style={{ left: (b.top.x+2)*b.unit, height: b.top.y*b.unit }}>Settings</h2>
      <div style={px(b, { ...b.top, h: b.top.h+b.front.h })}><div style={{ position: "absolute", left: -b.top.x*b.unit, top: -b.top.y*b.unit }}>
        {sound !== undefined && <Lever b={b} row={sound} at={b.sound} big />}
        {(["music", "effects"] as const).map((id) => row(id) && <Blocks key={id} b={b} phone={phone} row={row(id)!} at={b[id]} heard={heard} />)}
        <Pegs b={b} phone={phone} row={row("speed")!} at={b.speed} />
        <Pegs b={b} phone={phone} row={row("motion")!} at={b.motion} />
        <Pegs b={b} phone={phone} row={row("text")!} at={b.text} />
        {screen !== undefined && b.screen !== null && <Lever b={b} row={screen} at={b.screen} />}
        <Lever b={b} row={row("labels")!} at={b.labels} />
        <Lever b={b} row={record} at={b.record} />
        <p style={px(b, b.note)}><Thing b={b} r={paper} x={0} foot={b.note.h} /><span>{record.note}</span></p>
        {ways.map((way, i) => <Drawer key={way.id} b={b} way={way} at={{ ...b.drawers, x: b.drawers.x+i*(wide+2), w: wide }} />)}
      </div></div>
      {framed && <div style={{ position: "absolute", top: 0, right: 0, zIndex: "var(--z-live)" }}><Stones shuts={close} /></div>}
      <button type="button" {...closes} className="bench-close" style={{ right: framed ? STONE[phone ? "phone" : "desk"].w + 12 : 12 }} data-control="drawer-close" aria-label="Close" onClick={close}>✕</button>
    </div>
  );
}

const CSS = `
.bench{position:absolute;inset:0;z-index:var(--z-dialog);isolation:isolate;overflow:hidden;outline:none;color:${WORD};user-select:none;-webkit-user-select:none}
.bench button{appearance:none;font:inherit;color:inherit;background:none;border:0;border-radius:0;margin:0;padding:0;min-width:0;min-height:0;text-transform:none;letter-spacing:0;cursor:pointer}
.bench [role=radio][aria-checked]{outline:none}
.bench button:is([data-setting],[data-control]):focus-visible{outline:3px solid var(--focus);outline-offset:0}
.bench h2{position:absolute;margin:0;display:flex;align-items:center;font-size:var(--head);color:${I.paper};text-transform:uppercase;pointer-events:none}
.bench h3{position:absolute;left:0;top:0;margin:0;font-size:var(--title);line-height:1;text-transform:uppercase;white-space:nowrap}
.bench-thing{position:absolute;display:block;pointer-events:none}
.bench-thing svg{display:block;width:100%;height:100%}
.bench [role=radio]{position:absolute;display:block;text-align:center;font-size:var(--word);line-height:1.08;font-weight:600}
.bench [role=radio] span{display:inline-block;padding:3px 7px;text-wrap:balance}
/* "Match system setting" keeps to two lines on a desk: larger, it reaches over its own hole's room, where the next word leaves some. */
:root[data-text] .bench [role=radio] span{margin:0 -28px;max-width:7em}
:root[data-text] .bench[data-phone] [role=radio] span{max-width:6.2em}
.bench [role=radio][aria-checked=true] span{background:${I.text};color:${I.paper};font-weight:700}
.bench [role=radio]:hover:not([aria-checked=true]) span{background:${tone(I.wood, 4)}}
.bench-groove{touch-action:none;cursor:pointer}
.bench-groove input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
.bench-groove:has(input:focus-visible){outline:3px solid var(--focus)}
.bench p{margin:0;font-size:var(--note);line-height:1.18;font-weight:600}
.bench p span{position:absolute;inset:0;display:flex;align-items:center;padding:6px 8px 0;text-wrap:pretty}
.bench[data-phone] p{line-height:1.12}
.bench[data-phone] p span{padding:4px 7px 0}
.bench-drawer{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.bench .bench-drawer b{position:relative;font-size:var(--way);line-height:1;text-align:center;text-transform:uppercase;text-wrap:balance}
.bench[data-phone] [role=radio] span{padding:2px 5px}
.bench-drawer small{position:relative;font-size:var(--note);line-height:1.1;font-weight:600;text-align:center;text-wrap:balance}
@media (hover:hover){.bench-drawer:hover{translate:0 4px}}
.bench .bench-close{position:absolute;top:10px;width:52px;height:52px;font-size:26px;background:${I.work};color:${WORD}}
.bench[data-phone] .bench-close{top:3px;width:44px;height:44px;font-size:20px}
`;
