// The settings are his camera's own menu (being tried, off for everybody: `?look=menu`; asked for so, 2026-12-23: "SETTINGS
// ARE THE CAMERA'S OWN MENU: white block letters over the frozen picture, one line lit, each value a row of bars one fills
// with the pointer, and each change is heard or seen behind it at once."). What there is to set and every word of it is the
// shell's (`useSettings`); here is how a line of it stands on the picture, and the sign before each line, which does what the
// line sets: the door falls at the speed, his face moves as much as things will, the red light is on while he records.

import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { focusQuietly } from "../../../packages/shell/src/ui/Tip.tsx";
import { ART, type Shape } from "./shape.tsx";
import { PALETTE, speakerSvg } from "./skin.tsx";

/** Whether the address asks for this page in place of the shell's drawer. */
export const MENU = typeof location !== "undefined" && new URLSearchParams(location.search).get("look") === "menu";

/** How many bars a volume has. */
export const BARS = 10;
/** How many of them are filled: any sound at all is one. */
export const barsOf = (at: number): number => (at <= 0 ? 0 : Math.max(1, Math.round(at * BARS)));
/** The bars filled by a pointer at `x` of a row `w` wide: the place before the first bar is none. */
export const barsAt = (x: number, w: number): number => Math.max(0, Math.min(BARS, Math.floor((x / w) * (BARS + 1))));

/** Shorter where a bar is narrow; the line at the menu's foot says the rest. */
const SHORT: Partial<Record<SettingRow["id"], Readonly<Record<string, string>>>> = { motion: { system: "As device" } };
/** The rows whose note stands beside them always; the others' come where the line is lit. */
const ALWAYS: readonly string[] = ["record", "to-title"];

type Form = { readonly x: number; readonly top: number; readonly pitch: number; readonly sign: number; readonly title: number; readonly bars: number; readonly wide: number; readonly tall: number };

/** Where the lines stand: one under another on a desk, the ways out beside the rows on a phone. */
function formOf(size: { readonly w: number; readonly h: number }, phone: boolean, lines: number): Form {
  if (phone) return { x: 14, top: 44, pitch: 44, sign: 42, title: 126, bars: 388, wide: 572, tall: 30 };
  const pitch = Math.max(44, Math.min(62, (size.h - 210) / lines)), x = size.w < 1200 ? 40 : 88, wide = Math.min(1010, size.w - x - 40);
  return { x, top: 112, pitch, sign: 74, title: 274, bars: Math.min(600, wide - 74 - 274 - 14), wide, tall: Math.round(pitch * 0.68) };
}

// ---- the sign before a line, which does what the line sets ----------------------------------------------------------------

const Svg = ({ s, body }: { readonly s: number; readonly body: string }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" style={{ overflow: "visible" }} dangerouslySetInnerHTML={{ __html: body }} />;
const STRUCK = '<path d="M15.4 9.2l5.4 5.6M20.8 9.2l-5.4 5.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>';
const NOTE = '<path d="M9 17.6V5.2l10-2v12.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.4" cy="17.8" rx="3.4" ry="2.7" fill="currentColor"/><ellipse cx="16.4" cy="15.6" rx="3.4" ry="2.7" fill="currentColor"/>';
const BANG = '<path d="M12 1.6l2.3 5.6 5.5-2.7-2.6 5.6 5.4 1.9-5.4 2.4 2.6 5.3-5.6-2.4L12 22.6l-2.2-5.3-5.6 2.4 2.6-5.3L1.4 12l5.4-1.9-2.6-5.6 5.5 2.7Z" fill="currentColor"/>';
const NONE = '<path d="M3.4 20.6L20.6 3.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>';

/** A cage whose door falls at the speed that is set, again and again while its line is lit; at once where it is instant. */
function Door({ s, factor, runs }: { readonly s: number; readonly factor: number; readonly runs: boolean }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 2.4h20M3.2 2.4v19.2M20.8 2.4v19.2M2 21.6h20" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <svg x="0" y="3.6" width="24" height="17" viewBox="0 3.6 24 17">
        <g key={factor} style={runs && factor > 0 ? { animation: `cam-door ${1500 * factor}ms infinite` } : undefined}>
          <path d="M7.4 3.6v16.6M12 3.6v16.6M16.6 3.6v16.6M4.4 19.6h15.2" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
      </svg>
    </svg>
  );
}

function Sign({ row, s, lit }: { readonly row: SettingRow; readonly s: number; readonly lit: boolean }): ReactNode {
  const { settings } = useSnap().shell, level = levelOf(settings.motion);
  const off = !settings.sound || row.slides?.at === 0;
  switch (row.id) {
    case "sound":
      return <Svg s={s} body={speakerSvg(settings.sound ? 5 : 0) + (settings.sound ? "" : STRUCK)} />;
    case "music":
      return <Svg s={s} body={NOTE + (off ? NONE : "")} />;
    case "effects":
      return <Svg s={s} body={BANG + (off ? NONE : "")} />;
    case "speed":
      return <Door s={s} factor={speedFactor[settings.speed]} runs={lit && level !== "off"} />;
    case "motion":
      return (
        <span key={level} style={{ display: "block", width: s * 1.12, height: s * 1.12, borderRadius: "50%", overflow: "hidden", border: "2px solid currentColor", boxSizing: "border-box", ...(level === "off" ? {} : { animation: level === "lively" ? "cam-jump 620ms infinite" : "cam-sway 1900ms ease-in-out infinite" }) }}>
          <Art artKey={ART.face} w={s * 1.12 - 4} h={s * 1.12 - 4} fit="cover" />
        </span>
      );
    case "labels":
      return (
        <span style={{ display: "grid", justifyItems: "center", lineHeight: 1 }}>
          <Glyph name="deck" size={settings.labels ? s * 0.62 : s * 0.86} />
          {settings.labels && <small>Deck</small>}
        </span>
      );
    case "record":
      return <span style={{ display: "block", width: s * 0.62, height: s * 0.62, borderRadius: "50%", boxSizing: "border-box", border: "3px solid currentColor", ...(settings.record ? { background: PALETTE.greaseRed } : {}) }} />;
    default:
      return null;
  }
}

// ---- a value ---------------------------------------------------------------------------------------------------------------

/** One of a few: a bar for each, the one that is on filled. */
function Choices({ row, says }: { readonly row: SettingRow; readonly says: (words: string | null) => void }) {
  return (
    <span className="cam-choices" role="radiogroup" aria-label={row.title}>
      {row.options.map((o) => {
        const on = o.v === row.value;
        return (
          <button key={o.v} type="button" role="radio" aria-checked={on} aria-label={`${row.title}: ${o.label}`} tabIndex={on ? 0 : -1} data-setting={`${row.id}-${o.v}`} onClick={() => on || row.pick(o.v)} onPointerEnter={() => says(o.line)} onPointerLeave={() => says(null)}>
            {SHORT[row.id]?.[o.v] ?? o.label}
          </button>
        );
      })}
    </span>
  );
}

/** A volume: ten bars, each louder one taller. A press fills up to where it lands, a drag goes along, and the blow is heard as it is let go. */
function Volume({ row, heard }: { readonly row: SettingRow; readonly heard: boolean }) {
  const slides = row.slides!, n = barsOf(slides.at), held = useRef<number | null>(null), input = useRef<HTMLInputElement>(null);
  const under = (e: PointerEvent<HTMLElement>): number => {
    const r = e.currentTarget.getBoundingClientRect();
    return barsAt(e.clientX - r.left, r.width);
  };
  const go = (to: number) => {
    held.current = to;
    if (to !== n) slides.to(to / BARS);
  };
  const done = () => {
    if (held.current !== null) slides.let(held.current / BARS);
    held.current = null;
  };
  return (
    <span
      className="cam-volume"
      data-heard={heard ? "" : undefined}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        input.current!.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture?.(e.pointerId);
        go(under(e));
      }}
      onPointerMove={(e) => held.current !== null && go(under(e))}
      onPointerUp={done}
      onPointerCancel={done}
    >
      {Array.from({ length: BARS + 1 }, (_, i) => (
        <i key={i} data-on={i > 0 && i <= n ? "" : undefined} style={{ height: i === 0 ? 4 : `${10 + 9 * i}%` }} />
      ))}
      <input ref={input} type="range" min={0} max={100} step={100 / BARS} value={n * BARS} aria-label={row.title} data-setting={row.id} onChange={(e) => slides.let(Math.round(Number(e.currentTarget.value) / BARS) / BARS)} />
    </span>
  );
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** The four bright angles at the picture's corners, as the viewfinder has them. */
function Angles({ w, h, phone }: { readonly w: number; readonly h: number; readonly phone: boolean }) {
  const i = phone ? 3 : 8, a = phone ? 18 : 38;
  const corner = (x: number, y: number, dx: 1 | -1, dy: 1 | -1) => `M${x + dx * a} ${y}H${x}V${y + dy * a}`;
  const d = [corner(i, i, 1, 1), corner(w - i, i, -1, 1), corner(i, h - i, 1, -1), corner(w - i, h - i, -1, -1)].join("");
  return (
    <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" style={{ stroke: PALETTE.ink }} strokeOpacity={0.6} strokeWidth={5.5} />
      <path d={d} fill="none" style={{ stroke: PALETTE.paper }} strokeWidth={3} />
    </svg>
  );
}

/** The control of a line the keys stand on: the value that is on, the volume, or the way out itself. */
const controlOf = (line: Element): HTMLElement | null => line.querySelector<HTMLElement>('[role=radio][aria-checked=true], input, [role=radio]') ?? (line as HTMLElement);

export function CameraMenu({ box }: ViewProps<Shape>) {
  const store = useStore(), { rows, ways } = useSettings(), { settings } = useSnap().shell;
  const phone = box.form === "phone", form = formOf(box.size, phone, rows.length + ways.length + 0.4);
  const root = useRef<HTMLDivElement>(null), [lit, setLit] = useState<string>(rows[0]!.id), [pointed, setPointed] = useState<string | null>(null);
  const close = () => store.openDrawer(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    root.current?.focus();
    return () => focusQuietly(opener);
  }, []);

  const row = rows.find((r) => r.id === lit), way = ways.find((w) => w.id === lit);
  const says = pointed ?? (ALWAYS.includes(lit) ? null : (row?.note ?? way?.line ?? null));

  const keys = (e: KeyboardEvent) => {
    const lines = [...root.current!.querySelectorAll<HTMLElement>("[data-line]")], at = lines.findIndex((l) => l.dataset["line"] === lit), line = lines[at];
    const down = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0, right = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (line === undefined || (down === 0 && right === 0)) return;
    e.preventDefault();
    e.stopPropagation();
    // The first key after the page has opened lights the line it stands on: the keys are at none yet.
    const inside = line.contains(document.activeElement);
    if (down !== 0) return controlOf(lines[inside ? (at + down + lines.length) % lines.length : at]!)?.focus();
    if (row?.slides !== undefined) return row.slides.let(Math.max(0, Math.min(BARS, barsOf(row.slides.at) + right)) / BARS);
    const all = [...line.querySelectorAll<HTMLElement>("[role=radio]")], to = all[all.findIndex((x) => x.getAttribute("aria-checked") === "true") + right];
    to?.focus();
    to?.click();
  };

  const at = (i: number): CSSProperties => ({ left: form.x, top: form.top + i * form.pitch, width: form.wide, height: form.pitch });
  const line = (id: string) => ({ "data-line": id, "data-lit": id === lit ? "" : undefined, onFocus: () => setLit(id), onPointerMove: () => id !== lit && setLit(id), onPointerDown: () => setLit(id) });
  const aside = box.size.w - 214;
  return (
    <div ref={root} tabIndex={-1} role="dialog" aria-label="Settings" data-region="drawer-settings" className="cam display" data-phone={phone ? "" : undefined} onKeyDown={keys} onClick={(e) => e.target === e.currentTarget && close()} style={{ ["--sign" as string]: `${form.sign}px`, ["--title" as string]: `${form.title}px`, ["--bars" as string]: `${form.bars}px`, ["--tall" as string]: `${form.tall}px`, ["--pitch" as string]: `${form.pitch}px`, ["--edge" as string]: `${form.x + form.wide}px` }}>
      <style>{CSS}</style>
      <i className="cam-dim" aria-hidden="true" />
      <Angles w={box.size.w} h={box.size.h} phone={phone} />
      <h2 style={{ left: form.x, top: phone ? 2 : 34 }}>
        <span aria-hidden="true" />
        Settings
      </h2>
      {rows.map((r, i) => (
        <div key={r.id} className="cam-line" {...line(r.id)} style={at(i)}>
          <span className="cam-sign" aria-hidden="true">
            <Sign row={r} s={phone ? 26 : Math.round(form.pitch * 0.66)} lit={r.id === lit} />
          </span>
          <b>{r.title}</b>
          {r.slides === undefined ? <Choices row={r} says={setPointed} /> : <Volume row={r} heard={settings.sound} />}
          {ALWAYS.includes(r.id) && r.note !== undefined && !phone && <p>{r.note}</p>}
        </div>
      ))}
      {ways.map((w, i) => (
        <button key={w.id} type="button" className="cam-line cam-way" data-control={w.id} {...line(w.id)} onClick={w.go} style={phone ? { left: aside, top: form.top + i * 48, width: 200, height: 44 } : at(rows.length + 0.4 + i)}>
          <span className="cam-sign" aria-hidden="true">
            <i />
          </span>
          <b>{w.title}</b>
          {ALWAYS.includes(w.id) && w.note !== undefined && !phone && <p>{w.note}</p>}
        </button>
      ))}
      {phone && (
        <>
          <p className="cam-says" style={{ left: aside, right: 14, top: form.top + ways.length * 48 + 2 }}>
            {says ?? ways.find((w) => w.note !== undefined)?.note}
          </p>
          <p className="cam-says" style={{ left: form.x + 8, right: 14, bottom: 9 }}>{rows.find((r) => r.id === "record")?.note}</p>
        </>
      )}
      {!phone && says !== null && (
        <p className="cam-says" style={{ left: form.x + form.sign, bottom: 40 }}>
          {says}
        </p>
      )}
      <button type="button" className="cam-close" data-control="drawer-close" aria-label="Close" onClick={close}>
        ✕
      </button>
    </div>
  );
}

/** The picture under the lines: dark enough for white letters over a white page (5.6 to 1), and a little out of focus, so that no word of the page is read among theirs. */
const DIM = `rgb(from ${PALETTE.ink} calc(r * .28) calc(g * .28) calc(b * .28) / .64)`;
const CSS = `
@keyframes cam-door { 0%, 12% { transform: translateY(-16px) } 45%, 88% { transform: none } 100% { transform: translateY(-16px) } }
@keyframes cam-sway { 0%, 100% { transform: rotate(-5deg) } 50% { transform: rotate(5deg) } }
@keyframes cam-jump { 0%, 100% { transform: translateY(5px) scale(1.1, .88) } 45% { transform: translateY(-9px) rotate(13deg) scale(.96, 1.06) } }
.cam { position: absolute; inset: 0; z-index: var(--z-dialog); isolation: isolate; overflow: hidden; outline: none; color: ${PALETTE.paper}; user-select: none; -webkit-user-select: none; font-weight: 700; }
.cam-dim { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: ${DIM}; backdrop-filter: blur(3px); mask-image: linear-gradient(90deg, #000 var(--edge), transparent calc(var(--edge) + 260px)); }
.cam[data-phone] .cam-dim { backdrop-filter: blur(2px); mask-image: none; }
.cam :where(button) { appearance: none; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; background: none; border: 0; border-radius: 0; margin: 0; padding: 0; min-width: 0; min-height: 0; cursor: pointer; }
.cam h2 { position: absolute; display: flex; align-items: center; height: 56px; font-size: 46px; font-weight: 700; line-height: 1; pointer-events: none; }
.cam h2 span { box-sizing: border-box; width: 26px; height: 32px; margin: 0 calc(var(--sign) - 47px) 0 21px; border: solid ${PALETTE.paper}; border-width: 0 9px; }
.cam-line { position: absolute; display: flex; align-items: center; text-align: left; font-size: 28px; line-height: 1; }
.cam .cam-line[data-lit] { background: ${PALETTE.paper}; color: ${PALETTE.ink}; }
.cam-sign { flex: none; width: var(--sign); display: grid; place-items: center; }
.cam-sign small { font-size: 16px; line-height: 1; }
.cam-way .cam-sign i { width: 0; height: 0; border: solid transparent; border-width: 10px 0 10px 16px; border-left-color: currentColor; }
.cam-line b { flex: none; width: var(--title); font-weight: 700; white-space: nowrap; }
.cam-way b { width: auto; min-width: var(--title); padding-right: 24px; }
.cam-line p { margin: 0; padding: 0 16px; }
.cam p { font: 600 17px/1.18 var(--font-body); letter-spacing: 0; text-transform: none; text-wrap: pretty; }
.cam-choices { display: flex; gap: 8px; height: 100%; align-items: center; }
.cam .cam-choices button { position: relative; z-index: 0; width: calc((var(--bars) - 24px) / 4); height: var(--pitch); font-size: 21px; }
.cam .cam-choices button::before { content: ""; position: absolute; z-index: -1; inset: calc((var(--pitch) - var(--tall)) / 2) 0; border: 2px solid ${PALETTE.paper}; }
.cam .cam-choices button[aria-checked=true] { color: ${PALETTE.ink}; }
.cam .cam-choices button[aria-checked=true]::before { background: ${PALETTE.paper}; }
.cam [data-lit] .cam-choices button::before { border-color: ${PALETTE.ink}; }
.cam [data-lit] .cam-choices button[aria-checked=true] { color: ${PALETTE.paper}; }
.cam [data-lit] .cam-choices button[aria-checked=true]::before { background: ${PALETTE.ink}; }
.cam-volume { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; grid-template-rows: var(--tall); align-content: center; align-items: end; width: var(--bars); height: 100%; cursor: pointer; touch-action: none; }
.cam-volume i { box-sizing: border-box; margin: 0 5px; border: 2px solid currentColor; pointer-events: none; }
.cam-volume i[data-on] { background: currentColor; }
.cam-volume:not([data-heard]) i[data-on] { background: repeating-linear-gradient(135deg, currentColor 0 3px, transparent 3px 8px); }
.cam [data-lit] .cam-volume[data-heard] i[data-on] { background: ${PALETTE.pink}; }
.cam-volume input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.cam .cam-says { position: absolute; margin: 0; font-size: 20px; }
.cam .cam-close { position: absolute; right: 24px; top: 22px; width: 56px; height: 56px; font-size: 28px; background: ${PALETTE.ink}; border: 3px solid ${PALETTE.paper}; }
.cam :focus-visible { outline: 3px solid ${PALETTE.chalkBright}; outline-offset: 2px; }
.cam-volume input:focus-visible { outline: none; }
.cam[data-phone] h2 { height: 40px; font-size: 22px; }
.cam[data-phone] h2 span { width: 13px; height: 17px; border-width: 0 4.5px; margin: 0 14px 0 17px; }
.cam[data-phone] .cam-line { font-size: 14.5px; }
.cam[data-phone] .cam-line b { letter-spacing: 0; }
.cam[data-phone] .cam-sign small { font-size: 12.5px; letter-spacing: 0; }
.cam[data-phone] .cam-way .cam-sign { width: 30px; }
.cam[data-phone] .cam-way b { min-width: 0; }
.cam[data-phone] .cam-way i { border-width: 6px 0 6px 10px; }
.cam[data-phone] .cam-choices { gap: 6px; }
.cam[data-phone] .cam-choices button { width: calc((var(--bars) - 18px) / 4); font-size: 14px; letter-spacing: 0; }
.cam[data-phone] .cam-volume i { margin: 0 3.5px; }
.cam[data-phone] .cam-says { font-size: 13px; }
.cam[data-phone] .cam-close { right: 22px; top: 2px; width: 44px; height: 44px; font-size: 18px; border-width: 2px; }
`;
