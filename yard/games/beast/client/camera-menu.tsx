// The settings are his camera's own menu (asked for so, 2026-12-23: "SETTINGS ARE THE CAMERA'S OWN MENU: white block letters
// over the frozen picture, one line lit, each value a row of bars one fills with the pointer, and each change is heard or
// seen behind it at once."). What there is to set and every word of it is the shell's (`useSettings`); here is how a line of
// it stands on the picture, and the sign before each line, which does what the line sets: the door falls at the speed, his
// face moves as much as things will, the red light is on while he records. The page behind it stands still (the shell's
// app/held.ts), and moves only while the line that sets how much is lit.

import type { CSSProperties, FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { holdPage } from "../../../packages/shell/src/app/held.ts";
import type { MotionLevel, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { focusQuietly, TIP_PRESS_MS } from "../../../packages/shell/src/ui/Tip.tsx";
import { ART, type Shape } from "./shape.tsx";
import { PALETTE, speakerSvg, useLarger } from "./skin.tsx";

/** How many bars a volume has. */
export const BARS = 10;
/** How many of them are filled: any sound at all is one. */
export const barsOf = (at: number): number => (at <= 0 ? 0 : Math.max(1, Math.round(at * BARS)));
/** The bars filled by a pointer at `x` of a row `w` wide: the flat place before the first bar is none. */
export const barsAt = (x: number, w: number): number => Math.max(0, Math.min(BARS, Math.floor((x / w) * (BARS + 1))));

/** What this menu says in its own words: AUTO as a camera says it (2026-12-23, as asked), and what NAMES names. */
const SAID: Partial<Record<SettingRow["id"], { readonly note?: string; readonly words?: Readonly<Record<string, string>> }>> = {
  motion: { words: { system: "Auto" } },
  labels: { note: "Writes the name under each sign on the cards, the piles and the things." },
};
/** The lines whose note stands beside them always; the others' come where the line is lit. */
const ALWAYS: readonly string[] = ["record", "to-title"];

// ---- where it stands -------------------------------------------------------------------------------------------------------

export type Form = {
  /** Each line's box, the settings' first. */
  readonly rows: readonly Rect[];
  readonly ways: readonly Rect[];
  readonly head: Rect;
  readonly sign: number;
  readonly title: number;
  readonly bars: number;
  /** How high a bar's box is drawn in its line. */
  readonly tall: number;
};

/** How wide a desk's lines are at most; and with the words larger, where a note beside a line then stands in two rows and not three. */
const WIDE = 1010, WIDER = 1350, TWO_ROWS = 1300;

/** One line under another at a desk; on a phone, where a line is a finger high, the ways out stand beside the settings. */
export function formOf(size: Size, phone: boolean, rows: number, ways: number, larger = false): Form {
  if (phone) {
    const pitch = 44, aside = size.w - 214, y = Math.max(6, (size.h - rows * pitch - 34) / 2), wide = aside - 30;
    return {
      rows: Array.from({ length: rows }, (_, i) => ({ x: 14, y: y + i * pitch, w: wide, h: pitch })),
      ways: Array.from({ length: ways }, (_, i) => ({ x: aside, y: 52 + i * 46, w: 204, h: 44 })),
      head: { x: aside, y: 2, w: 150, h: 44 },
      sign: 42, title: 124, bars: Math.min(388, wide - 42 - 124 - 8), tall: 30,
    };
  }
  const pitch = Math.max(44, Math.min(62, Math.floor((size.h - 210) / (rows + ways + 0.4)))), x = size.w < 1200 ? 40 : 88, w = Math.min(larger ? WIDER : WIDE, size.w - x - 40);
  const line = (i: number): Rect => ({ x, y: Math.round(112 + i * pitch), w, h: pitch });
  return {
    rows: Array.from({ length: rows }, (_, i) => line(i)),
    ways: Array.from({ length: ways }, (_, i) => line(rows + 0.4 + i)),
    head: { x, y: 34, w: 360, h: 56 },
    sign: 74, title: 274, bars: Math.min(600, w - 74 - 274 - 14), tall: Math.round(pitch * 0.68),
  };
}

/** Whether a phone holds fewer lines than there are: then they scroll, each still a finger high, and what a record holds stands under the last. */
export const scrolls = (form: Form, size: Size, phone: boolean): boolean => phone && form.rows.at(-1)!.y + form.rows.at(-1)!.h > size.h - 26;

const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where the close stands: on the button that opened the menu and as large, so a second press at the same place shuts it
 * again (as asked, 2026-12-23); on a phone at least a finger's size. In the top right corner where that button would lie on
 * a line, or there is none.
 */
export function closeAt(button: Rect | null, form: Form, size: Size, phone: boolean): Rect {
  const corner: Rect = phone ? { x: size.w - 54, y: 2, w: 44, h: 44 } : { x: size.w - 80, y: 22, w: 56, h: 56 };
  if (button === null) return corner;
  const w = Math.max(button.w, phone ? 44 : 0), h = Math.max(button.h, phone ? 44 : 0);
  const on: Rect = { x: Math.max(0, Math.min(size.w - w, button.x + (button.w - w) / 2)), y: Math.max(0, Math.min(size.h - h, button.y + (button.h - h) / 2)), w, h };
  return [...form.rows, ...form.ways].some((r) => meet(r, on)) ? corner : on;
}

/** Where the menu's name stands: beside the close, where that button stands on it. */
export const headAt = (form: Form, close: Rect): Rect => (meet(form.head, close) ? { ...form.head, x: close.x + close.w + 6 } : form.head);

const place = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });

// ---- the sign before a line, which does what the line sets ----------------------------------------------------------------

const Svg = ({ s, body }: { readonly s: number; readonly body: string }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" style={{ overflow: "visible" }} dangerouslySetInnerHTML={{ __html: body }} />;
const STRUCK = '<path d="M15.4 9.2l5.4 5.6M20.8 9.2l-5.4 5.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>';
const NOTE = '<path d="M9 17.6V5.2l10-2v12.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.4" cy="17.8" rx="3.4" ry="2.7" fill="currentColor"/><ellipse cx="16.4" cy="15.6" rx="3.4" ry="2.7" fill="currentColor"/>';
const BANG = '<path d="M12 1.6l2.3 5.6 5.5-2.7-2.6 5.6 5.4 1.9-5.4 2.4 2.6 5.3-5.6-2.4L12 22.6l-2.2-5.3-5.6 2.4 2.6-5.3L1.4 12l5.4-1.9-2.6-5.6 5.5 2.7Z" fill="currentColor"/>';
/** A picture and the four corners it is drawn out to. */
const CORNERS = '<path d="M2 8V2h6M16 2h6v6M22 16v6h-6M8 22H2v-6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M8 8.6h8v6.8H8Z" fill="currentColor"/>';
const NONE = '<path d="M3.4 20.6L20.6 3.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>';
const TAG = '<path d="M5 2.4h14v11H5Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>';
/** A letter, and the same one larger. */
const LETTERS = '<path d="M1.4 20.4L5.2 10.4L9 20.4M2.8 17.2H7.6M10.4 20.4L16.4 3.6L22.4 20.4M12.6 14.8H20.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
const ITS_NAME = '<path d="M3 20h18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>';

/** A cage whose door falls at the speed that is set, again and again while its line is lit; shut where it is instant. */
function Door({ s, factor, runs }: { readonly s: number; readonly factor: number; readonly runs: boolean }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 2.4h20M3.2 2.4v19.2M20.8 2.4v19.2M2 21.6h20" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <svg x="0" y="3.6" width="24" height="17" viewBox="0 3.6 24 17">
        <g key={factor} data-falls={runs && factor > 0 ? "" : undefined} style={runs && factor > 0 ? { animation: `cam-door ${1500 * factor}ms infinite` } : undefined}>
          <path d="M7.4 3.6v16.6M12 3.6v16.6M16.6 3.6v16.6M4.4 19.6h15.2" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
      </svg>
    </svg>
  );
}

function Sign({ row, s, lit, level }: { readonly row: SettingRow; readonly s: number; readonly lit: boolean; readonly level: MotionLevel }): ReactNode {
  const { settings } = useSnap().shell;
  const off = !settings.sound || row.slides?.at === 0;
  switch (row.id) {
    case "sound":
      return <Svg s={s} body={speakerSvg(settings.sound ? 5 : 0) + (settings.sound ? "" : STRUCK)} />;
    case "music":
      return <Svg s={s} body={NOTE + (off ? NONE : "")} />;
    case "effects":
      return <Svg s={s} body={BANG + (off ? NONE : "")} />;
    case "screen":
      return <Svg s={s} body={CORNERS} />;
    case "speed":
      return <Door s={s} factor={speedFactor[settings.speed]} runs={lit && level !== "off"} />;
    case "motion":
      return (
        <span key={level} style={{ display: "block", width: s * 1.12, height: s * 1.12, borderRadius: "50%", overflow: "hidden", border: "2px solid currentColor", boxSizing: "border-box", ...(level === "off" ? {} : { animation: level === "lively" ? "cam-jump 620ms infinite" : "cam-sway 1900ms ease-in-out infinite" }) }}>
          <Art artKey={ART.face} w={s * 1.12 - 4} h={s * 1.12 - 4} fit="cover" />
        </span>
      );
    case "labels":
      return <Svg s={s} body={TAG + (settings.labels ? ITS_NAME : "")} />;
    case "text":
      return <Svg s={s} body={LETTERS} />;
    case "record":
      return <span style={{ display: "block", width: s * 0.62, height: s * 0.62, borderRadius: "50%", boxSizing: "border-box", border: "3px solid currentColor", ...(settings.record ? { background: PALETTE.greaseRed } : {}) }} />;
    default:
      return null;
  }
}

// ---- a value ---------------------------------------------------------------------------------------------------------------

/** What NAMES does, in each of its two boxes: a sign with its name under it, and the same without (as asked, 2026-12-23). */
function Sample({ named, phone }: { readonly named: boolean; readonly phone: boolean }) {
  const name = useGlyphTitle("deck");
  return (
    <span className="cam-sample" aria-hidden="true">
      <Glyph name="deck" size={phone ? 16 : 20} />
      {named && <small>{name}</small>}
    </span>
  );
}

/** One of a few: a bar for each, the one that is on filled. */
function Choices({ row, says, phone }: { readonly row: SettingRow; readonly says: (words: string | null) => void; readonly phone: boolean }) {
  return (
    <span className="cam-choices" role="radiogroup" aria-label={row.title}>
      {row.options.map((o) => {
        const on = o.v === row.value, own = SAID[row.id]?.words?.[o.v], words = own === undefined ? o.line : `${o.label}. ${o.line}`;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${row.title}: ${own === undefined ? o.label : `${own}. ${o.label}`}`}
            tabIndex={on ? 0 : -1}
            data-setting={`${row.id}-${o.v}`}
            onClick={() => {
              says(words);
              if (!on) row.pick(o.v);
            }}
            onFocus={() => says(words)}
            onPointerDown={() => says(words)}
            onBlur={() => says(null)}
            onPointerEnter={(e) => e.pointerType === "mouse" && says(words)}
            onPointerLeave={(e) => e.pointerType === "mouse" && says(null)}
          >
            {row.id === "labels" && <Sample named={o.v === "on"} phone={phone} />}
            {own ?? o.label}
          </button>
        );
      })}
    </span>
  );
}

/** How long (ms) one of his sounds has before a drag over the next bar makes another. */
const EACH = 140;

/**
 * A volume: ten bars, each louder one taller. A press fills up to where it lands and a drag goes along; `sets` is told each
 * new count of bars and whether it is to be heard, and once more as it is let go where the last one was not.
 */
function Volume({ row, heard, sets }: { readonly row: SettingRow; readonly heard: boolean; readonly sets: (bars: number, aloud: boolean) => void }) {
  const n = barsOf(row.slides!.at), input = useRef<HTMLInputElement>(null);
  const held = useRef<{ readonly bars: number; readonly said: number; readonly aloud: boolean } | null>(null);
  const go = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), bars = barsAt(e.clientX - r.left, r.width), was = held.current;
    if (was?.bars === bars) return;
    const aloud = was === null || e.timeStamp - was.said >= EACH;
    held.current = { bars, said: aloud ? e.timeStamp : was.said, aloud };
    sets(bars, aloud);
  };
  const done = () => {
    if (held.current?.aloud === false) sets(held.current.bars, true);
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
        go(e);
      }}
      onPointerMove={(e) => held.current !== null && go(e)}
      onPointerUp={done}
      onPointerCancel={done}
    >
      {Array.from({ length: BARS + 1 }, (_, i) => (
        <i key={i} data-on={i > 0 && i <= n ? "" : undefined} style={{ height: i === 0 ? 4 : `${10 + 9 * i}%` }} />
      ))}
      <input ref={input} type="range" min={0} max={BARS} step={1} value={n} aria-label={row.title} aria-valuetext={`${n} of ${BARS}`} data-setting={row.id} onChange={(e) => sets(Number(e.currentTarget.value), true)} />
    </span>
  );
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** The four bright angles at the picture's corners, as a viewfinder has them; none where the close stands. */
function Angles({ size, phone, not }: { readonly size: Size; readonly phone: boolean; readonly not: Rect }) {
  const i = phone ? 3 : 8, a = phone ? 18 : 38, { w, h } = size;
  const corners = [[i, i, 1, 1], [w - i, i, -1, 1], [i, h - i, 1, -1], [w - i, h - i, -1, -1]] as const;
  const d = corners.filter(([x, y, dx, dy]) => !meet(not, { x: Math.min(x, x + dx * a), y: Math.min(y, y + dy * a), w: a, h: a })).map(([x, y, dx, dy]) => `M${x + dx * a} ${y}H${x}V${y + dy * a}`).join("");
  return (
    <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" style={{ stroke: PALETTE.ink }} strokeOpacity={0.6} strokeWidth={5.5} />
      <path d={d} fill="none" style={{ stroke: PALETTE.paper }} strokeWidth={3} />
    </svg>
  );
}

/** The control of a line the keys stand on: the value that is on, the volume, or the way out itself. */
const controlOf = (line: HTMLElement): HTMLElement => line.querySelector<HTMLElement>("[role=radio][aria-checked=true], input") ?? line;

function Way({ way, at, phone, line }: { readonly way: SettingWay; readonly at: Rect; readonly phone: boolean; readonly line: object }) {
  return (
    <button type="button" className="cam-line cam-way" data-control={way.id} {...line} onClick={way.go} style={place(at)}>
      <span className="cam-sign" aria-hidden="true">
        <i />
      </span>
      <b>{way.title}</b>
      {ALWAYS.includes(way.id) && way.note !== undefined && !phone && <p>{way.note}</p>}
    </button>
  );
}

export function CameraMenu({ box }: ViewProps<Shape>) {
  const store = useStore(), { rows, ways } = useSettings(), { settings, busy } = useSnap().shell, { size } = box;
  const phone = box.form === "phone", larger = useLarger(), form = formOf(size, phone, rows.length, ways.length, larger);
  const level = store.clock.frozen() ? "off" : levelOf(settings.motion);
  const root = useRef<HTMLDivElement>(null), [lit, setLit] = useState<string>(rows[0]!.id);
  /** What is said of the value the pointer or the keys are at, and of which line it is. */
  const [at, setAt] = useState<{ readonly line: string; readonly words: string } | null>(null);
  const [button, setButton] = useState<Rect | null>(null), shuts = closeAt(button, form, size, phone);
  const close = () => store.openDrawer(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    // The keys stand on the line that is lit from the first, so one of them goes on from it and a reader says it.
    controlOf(root.current!.querySelector<HTMLElement>("[data-line]")!).focus({ preventScroll: true });
    return () => focusQuietly(opener);
  }, []);
  // Where the button that opens it stands on this page, in the page's own measure.
  useLayoutEffect(() => {
    const menu = root.current!.getBoundingClientRect(), b = document.querySelector('[data-control="settings"]')?.getBoundingClientRect(), k = menu.width / size.w;
    setButton(b === undefined || b.width === 0 || !(k > 0) ? null : { x: (b.left - menu.left) / k, y: (b.top - menu.top) / k, w: b.width / k, h: b.height / k });
  }, [size.w, size.h, box.scale]);
  // The picture stands still, and moves as much as is set while that line is lit; a blow on its way waits even then.
  const moves = lit === "motion" && !busy;
  useEffect(() => (moves ? undefined : holdPage(store.clock, root.current!)), [moves, store]);

  const row = rows.find((r) => r.id === lit), way = ways.find((w) => w.id === lit);
  const says = at?.line === lit ? at.words : ALWAYS.includes(lit) ? null : (SAID[lit as SettingRow["id"]]?.note ?? row?.note ?? way?.line ?? null);

  /** Sets a volume and lets it be heard: the music by itself, the effects by a sound of his. One turned up while all sound is off turns it on. */
  const sets = (r: SettingRow) => (bars: number, aloud: boolean) => {
    if (bars > 0 && !settings.sound) rows.find((x) => x.id === "sound")?.pick("on");
    if (r.id === "effects" && aloud && bars > 0) r.slides!.let(bars / BARS);
    else r.slides!.to(bars / BARS);
  };

  const keys = (e: KeyboardEvent) => {
    const lines = [...root.current!.querySelectorAll<HTMLElement>("[data-line]")], i = lines.findIndex((l) => l.dataset["line"] === lit), line = lines[i];
    const down = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0, right = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (line === undefined || (down === 0 && right === 0)) return;
    e.preventDefault();
    e.stopPropagation();
    if (down !== 0) return controlOf(lines[(i + down + lines.length) % lines.length]!).focus();
    controlOf(line).focus();
    if (row?.slides !== undefined) {
      const now = barsOf(row.slides.at), to = Math.max(0, Math.min(BARS, now + right));
      if (to !== now) sets(row)(to, true);
      return;
    }
    const all = [...line.querySelectorAll<HTMLElement>("[role=radio]")], to = all[all.findIndex((x) => x.getAttribute("aria-checked") === "true") + right];
    to?.focus();
    to?.click();
  };

  const line = (id: string) => ({ "data-line": id, "data-lit": id === lit ? "" : undefined, onFocus: (e: FocusEvent) => e.target !== root.current && setLit(id), onPointerMove: () => id !== lit && setLit(id), onPointerDown: () => setLit(id) });
  // A press beside the lines shuts it, and the end of a drag that began on one does not.
  const beside = useRef(false), isBeside = (on: EventTarget, menu: EventTarget): boolean => on === menu || on === list.current;
  /** When the press under way began. A finger held on a value or a way out reads its words and lets go of it: until 2026-12-23 its lift set the value. */
  const began = useRef(0);
  const list = useRef<HTMLDivElement>(null), long = scrolls(form, size, phone);
  const record = rows.find((r) => r.id === "record"), last = form.ways.at(-1), low = phone ? 60 : size.h - (form.ways[0]?.y ?? size.h) + 14;
  const vars = Object.fromEntries(Object.entries({ sign: form.sign, title: form.title, bars: form.bars, tall: form.tall, pitch: form.rows[0]!.h, note: form.rows[0]!.h * (larger && form.rows[0]!.w >= TWO_ROWS ? 0.42 : 0.3), edge: form.rows[0]!.x + form.rows[0]!.w, low }).map(([k, v]) => [`--${k}`, `${v}px`]));
  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      data-region="drawer-settings"
      className="cam display"
      data-phone={phone ? "" : undefined}
      onKeyDown={keys}
      onPointerDown={(e) => {
        beside.current = isBeside(e.target, e.currentTarget);
        began.current = e.timeStamp;
      }}
      onPointerUp={(e) => e.pointerType !== "mouse" && e.timeStamp - began.current >= TIP_PRESS_MS && (e.target as Element).closest("[role=radio], .cam-way") !== null && swallowReleaseClick()}
      onClick={(e) => beside.current && isBeside(e.target, e.currentTarget) && close()}
      style={vars as CSSProperties}
    >
      <style>{CSS}</style>
      <i className="cam-dim" aria-hidden="true" />
      <Angles size={size} phone={phone} not={shuts} />
      <h2 style={place(headAt(form, shuts))}>
        <span aria-hidden="true" />
        Settings
      </h2>
      <div className="cam-left" style={{ width: form.head.x - 6 }}>
        <div ref={list} className="cam-list">
          {rows.map((r, i) => (
            <div key={r.id} className="cam-line" {...line(r.id)} style={place(form.rows[i]!)}>
              <span className="cam-sign" aria-hidden="true">
                <Sign row={r} s={phone ? 26 : Math.round(form.rows[i]!.h * 0.66)} lit={r.id === lit} level={level} />
              </span>
              <b>{r.title}</b>
              {r.slides === undefined ? <Choices row={r} phone={phone} says={(words) => setAt(words === null ? null : { line: r.id, words })} /> : <Volume row={r} heard={settings.sound} sets={sets(r)} />}
              {ALWAYS.includes(r.id) && r.note !== undefined && !phone && <p>{r.note}</p>}
            </div>
          ))}
          {long && <p className="cam-says" style={{ left: 22, right: 12, top: form.rows.at(-1)!.y + form.rows.at(-1)!.h + 4, paddingBottom: 8 }}>{record?.note}</p>}
        </div>
        {phone && <ScrollMore list={list} name="drawer-settings" />}
      </div>
      {ways.map((w, i) => (
        <Way key={w.id} way={w} at={form.ways[i]!} phone={phone} line={line(w.id)} />
      ))}
      {phone ? (
        <>
          <p className="cam-says" style={{ left: form.head.x + 8, right: 12, top: (last === undefined ? 52 : last.y + last.h) + 8 }}>
            {says ?? ways.find((w) => w.note !== undefined)?.note}
          </p>
          {!long && <p className="cam-says" style={{ left: 22, right: 12, bottom: 9 }}>{record?.note}</p>}
        </>
      ) : (
        <p className="cam-says" style={{ left: form.rows[0]!.x + form.sign, width: form.rows[0]!.w - form.sign, bottom: 40 }}>{says}</p>
      )}
      <button type="button" className="cam-close" data-control="drawer-close" aria-label="Close" onClick={close} style={{ ...place(shuts), fontSize: Math.min(28, shuts.h * 0.5) }}>
        ✕
      </button>
    </div>
  );
}

/** The dark over the picture, `by` deep. White letters read over a white page at 4.5 to 1 from .6 on. */
const dark = (by: number): string => `color-mix(in srgb, ${PALETTE.glass} ${100 * by}%, transparent)`;
/**
 * All of the picture is dark and a little out of focus, so that nothing on it looks as if it could be pressed and no word of
 * it is read among the menu's: least at its right, most behind the last lines (as asked, 2026-12-23). A phone has the dark
 * alone, which costs it no frame.
 */
const CSS = `
@keyframes cam-door { 0%, 12% { transform: translateY(-16px) } 45%, 88% { transform: none } 100% { transform: translateY(-16px) } }
@keyframes cam-sway { 0%, 100% { transform: rotate(-5deg) } 50% { transform: rotate(5deg) } }
@keyframes cam-jump { 0%, 100% { transform: translateY(5px) scale(1.1, .88) } 45% { transform: translateY(-9px) rotate(13deg) scale(.96, 1.06) } }
.cam { position: absolute; inset: 0; z-index: var(--z-dialog); isolation: isolate; overflow: hidden; outline: none; color: ${PALETTE.paper}; user-select: none; -webkit-user-select: none; font-weight: 700; }
.cam-dim { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: linear-gradient(90deg, ${dark(0.68)} var(--edge), ${dark(0.5)} calc(var(--edge) + 260px)); backdrop-filter: blur(3px) saturate(.75); }
.cam-dim::after { content: ""; position: absolute; inset: 0; background: linear-gradient(0deg, ${dark(0.8)} var(--low), transparent calc(var(--low) + 40px)); mask-image: linear-gradient(90deg, #000 var(--edge), transparent calc(var(--edge) + 260px)); }
.cam[data-phone] .cam-dim { background: ${dark(0.78)}; backdrop-filter: none; }
.cam[data-phone] .cam-dim::after { mask-image: none; }
.cam :where(button) { appearance: none; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; background: none; border: 0; border-radius: 0; margin: 0; padding: 0; min-width: 0; min-height: 0; cursor: pointer; }
.cam h2 { position: absolute; display: flex; align-items: center; font-size: 62px; font-weight: 700; line-height: 1; pointer-events: none; }
.cam h2 span { box-sizing: border-box; width: 26px; height: 32px; margin: 0 calc(var(--sign) - 47px) 0 21px; border: solid ${PALETTE.paper}; border-width: 0 9px; }
.cam-left, .cam-list { display: contents; }
.cam[data-phone] .cam-left { position: absolute; left: 0; top: 0; bottom: 0; display: flex; flex-direction: column; }
.cam[data-phone] .cam-list { position: relative; display: block; flex: 1; min-height: 0; overflow: hidden auto; scrollbar-width: none; }
.cam-line { position: absolute; display: flex; align-items: center; text-align: left; font-size: 38px; line-height: 1; }
.cam .cam-line[data-lit] { background: ${PALETTE.paper}; color: ${PALETTE.ink}; }
.cam-sign { flex: none; width: var(--sign); display: grid; place-items: center; }
.cam-way .cam-sign i { width: 0; height: 0; border: solid transparent; border-width: 10px 0 10px 16px; border-left-color: currentColor; }
.cam-line b { flex: none; width: var(--title); font-weight: 700; white-space: nowrap; }
.cam-way b { width: auto; min-width: var(--title); padding-right: 24px; }
.cam-line p { margin: 0; padding: 0 16px; }
.cam p { font: 600 min(${asText(17)}, var(--note))/1.12 var(--font-body); letter-spacing: 0; text-transform: none; text-wrap: pretty; }
.cam-choices { display: flex; gap: 8px; height: 100%; align-items: center; }
.cam .cam-choices button { position: relative; z-index: 0; display: flex; align-items: center; justify-content: center; gap: 10px; width: calc((var(--bars) - 24px) / 4); height: var(--pitch); font-size: 28px; }
.cam .cam-choices button::before { content: ""; position: absolute; z-index: -1; inset: calc((var(--pitch) - var(--tall)) / 2) 0; border: 2px solid ${PALETTE.paper}; }
.cam .cam-choices button[aria-checked=true] { color: ${PALETTE.ink}; }
.cam .cam-choices button[aria-checked=true]::before { background: ${PALETTE.paper}; }
.cam [data-lit] .cam-choices button::before { border-color: ${PALETTE.glass}; }
.cam [data-lit] .cam-choices button[aria-checked=true] { color: ${PALETTE.paper}; }
.cam [data-lit] .cam-choices button[aria-checked=true]::before { background: ${PALETTE.glass}; }
.cam-volume { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; grid-template-rows: var(--tall); align-content: center; align-items: end; width: var(--bars); height: 100%; cursor: pointer; touch-action: none; }
.cam-volume i { box-sizing: border-box; margin: 0 5px; border: 2px solid currentColor; pointer-events: none; }
.cam-volume i[data-on] { background: currentColor; }
.cam-volume:not([data-heard]) i[data-on] { background: repeating-linear-gradient(135deg, currentColor 0 3px, transparent 3px 8px); }
.cam [data-lit] .cam-volume[data-heard] i[data-on] { background: ${PALETTE.pink}; }
.cam-volume input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.cam .cam-choices button:hover { outline: none; }
.cam .cam-choices button:hover::before { border-width: 4px; }
.cam-sample { display: grid; justify-items: center; gap: 1px; line-height: 1; }
.cam-sample small { font-size: 15.5px; line-height: 1; letter-spacing: 0; }
.cam .cam-says { position: absolute; margin: 0; font-size: ${asText(20)}; }
.cam .cam-close { position: absolute; display: grid; place-items: center; line-height: 1; background: ${PALETTE.glass}; border: 3px solid ${PALETTE.paper}; }
.cam :focus-visible { outline: 3px solid ${PALETTE.chalkBright}; outline-offset: 2px; }
.cam-volume input:focus-visible { outline: none; }
.cam[data-phone] h2 { font-size: 27px; }
.cam[data-phone] h2 span { width: 12px; height: 16px; border-width: 0 4px; margin: 0 10px 0 9px; }
.cam[data-phone] .cam-line { font-size: 20px; }
.cam[data-phone] .cam-line b { letter-spacing: 0; }
.cam[data-phone] .cam-choices button { gap: 5px; }
.cam[data-phone] .cam-sample small { font-size: 12.5px; }
.cam[data-phone] [data-line=labels] { --tall: 40px; }
.cam[data-phone] .cam-way .cam-sign { width: 30px; }
.cam[data-phone] .cam-way b { min-width: 0; }
.cam[data-phone] .cam-way i { border-width: 6px 0 6px 10px; }
.cam[data-phone] .cam-choices { gap: 6px; }
.cam[data-phone] .cam-choices button { width: calc((var(--bars) - 18px) / 4); font-size: 19px; letter-spacing: 0; }
.cam[data-phone] .cam-volume i { margin: 0 3.5px; }
.cam[data-phone] .cam-says { font-size: ${asText(13)}; }
.cam[data-phone] .cam-close { border-width: 2px; }
`;
