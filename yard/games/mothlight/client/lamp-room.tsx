// The settings: the lamp room of a lighthouse, the game outside its panes. Two lamps stand on the sill, music and sounds,
// and are as loud as their wicks are turned up; every other choice is a row of lanterns on one line, and the one chosen
// burns (2026-12-23: a page of the game's own, where five of these games had one page of settings between them).

import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Settings, ViewProps } from "../../../packages/shell/src/game.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { SettingOption, SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { SoundButton, Speaker } from "../../../packages/shell/src/ui/Sound.tsx";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Shape } from "./engine.tsx";
import { WICK, tableLamp, wheel, wheelRim, wickFlame, wickOut } from "./relic-art/table-lamp.ts";
import { lampSvg, lineSvg, paperOf } from "./road/skin/way-line.ts";
import { lampRoomStyle, panesSvg } from "./skin/lamp-room.ts";
import { grows } from "./skin/grows.ts";

/** How this room says what the shell lets a player set (its settings.ts): shorter where a lantern's foot is narrow, and in which paper. A row not named here hangs in a paper of its own, as the shell says it. */
const SAID: Partial<Record<SettingRow["id"], { readonly title?: string; readonly paper: string; readonly words?: Readonly<Record<string, string>> }>> = {
  speed: { title: "Speed", paper: "fight" },
  motion: { paper: "shop", words: { system: "Auto", reduced: "Still" } },
  labels: { paper: "wreck" },
  text: { paper: "cove" },
  record: { paper: "dark" },
};
const titleOf = (r: SettingRow): string => SAID[r.id]?.title ?? r.title;

type Form = { readonly pitch: number; readonly gap: number; readonly lamp: number; readonly ends: number; readonly low: number; readonly thread: number; readonly high: number; readonly head: number };
const DESK: Form = { pitch: 106, gap: 58, lamp: 60, ends: 0, low: 34, thread: 9, high: 170, head: -40 };
/** On a desk too narrow for one line of all of them: two lines, one over the other, over the lamps on the sill. */
const PAIR: Form = { pitch: 106, gap: 58, lamp: 48, ends: 0, low: 24, thread: 6, high: 104, head: -34 };
/** The narrowest a lantern of the one line stands: closer, their words run into one another. */
const LEAST = 80;
const PHONE: Form = { pitch: 71, gap: 22, lamp: 33, ends: 0, low: 8, thread: 3, high: 74, head: -19 };
/** On a phone with less height than `LOW_PHONE`: both lines over the note under them, the first as high as the page's own name. */
const LOW: Form = { ...PHONE, lamp: 25, low: 6, high: 56 }, LOW_PHONE = 336;
/** What that first line leaves the way out beside it. */
const CLOSE = 50;
/** How low each of a phone's two lines hangs, on a page `h` high. */
function phoneLines(h: number): { readonly form: Form; readonly first: number; readonly second: number } {
  if (h < LOW_PHONE) return { form: LOW, first: 24, second: 24 + LOW.high + LOW.low - LOW.head + 1 };
  const second = Math.min(188, h - 182);
  return { form: PHONE, first: second - 114 + Math.round((188 - second) * 0.8), second };
}

/** A line of lanterns, in groups: where each group begins, and how low the line hangs at an x. */
export function groupsOn(counts: readonly number[], wide: number, form: Form): { readonly pitch: number; readonly starts: readonly number[]; readonly lowAt: (x: number) => number } {
  const n = counts.reduce((a, b) => a + b, 0), gaps = (counts.length - 1) * form.gap;
  const pitch = Math.min(form.pitch, (wide - gaps - form.gap) / n);
  let x = (wide - n * pitch - gaps) / 2;
  const starts = counts.map((c) => { const at = x; x += c * pitch + form.gap; return at; });
  return { pitch, starts, lowAt: (at) => form.low - (form.low - form.ends) * ((2 * at) / wide - 1) ** 2 };
}

/** After how many choices the first of two lines ends: neither of the two holds more lanterns than it must. */
function firstLine(counts: readonly number[]): number {
  const most = (n: number): number => Math.max(...[counts.slice(0, n), counts.slice(n)].map((c) => c.reduce((a, b) => a + b, 0)));
  return counts.reduce((best, _, i) => (most(i + 1) < most(best) ? i + 1 : best), 1);
}

/** The note under a group of lanterns, a little wider than the group to both sides, and moved in from the page's edge where that is nearer. */
const NOTE = { past: 70, edge: 30 };
const noteUnder = (start: number, width: number, wide: number): { readonly left: number; readonly right: number } => {
  const over = Math.max(0, start + width + NOTE.past + NOTE.edge - wide);
  return { left: -NOTE.past - over, right: -NOTE.past + over };
};

function Lantern(props: { readonly of: SettingRow; readonly pick: SettingOption; readonly left: number; readonly top: number; readonly pitch: number; readonly form: Form }) {
  const { of, pick, form, pitch } = props, title = titleOf(of), word = SAID[of.id]?.words?.[pick.v] ?? pick.label, paper = SAID[of.id]?.paper ?? "cove";
  const tip = useTip({ title: `${title}: ${word.toLowerCase()}`, line: pick.line }), side = form.lamp, x = (pitch - side) / 2;
  return (
    <button type="button" {...tip} role="radio" aria-checked={of.value === pick.v} aria-label={`${title}: ${word}`} data-setting={`${of.id}-${pick.v}`} className="room-pick" onClick={() => of.pick(pick.v)}
      style={{ left: props.left, top: props.top, width: pitch, height: form.high, ["--paper-lit" as string]: paperOf(paper) }}>
      <b style={{ height: form.thread }} />
      <i className="room-glow" style={{ left: x - side * 0.75, top: form.thread - side * 0.6, width: side * 2.5, height: side * 2.5 }} />
      <i style={{ left: x, top: form.thread, width: side, height: side * 1.16 }} dangerouslySetInnerHTML={{ __html: lampSvg(paper, "", false) }} />
      <i className="room-lit" style={{ left: x, top: form.thread, width: side, height: side * 1.16 }} dangerouslySetInnerHTML={{ __html: lampSvg(paper, "", true) }} />
      <em style={{ top: form.thread + side * 1.16 + side * 0.12 }}>{word}</em>
    </button>
  );
}

function Line(props: { readonly rows: readonly SettingRow[]; readonly wide: number; readonly form: Form; readonly style: CSSProperties; readonly note?: CSSProperties }) {
  const { rows, form, wide } = props, { pitch, starts, lowAt } = groupsOn(rows.map((r) => r.options.length), wide, form);
  return (
    <div className="room-line" style={{ width: wide, height: form.high + form.low, ...props.style }}>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: lineSvg(wide, form.high, form.ends, form.low, form.lamp <= PHONE.lamp ? 1.5 : 2.4) }} />
      {rows.map((r, g) => {
        const start = starts[g]!, width = r.options.length * pitch;
        return (
          <div key={r.id} className="room-group" role="radiogroup" aria-label={titleOf(r)} style={{ left: start, width }}>
            <h3 style={{ top: form.head + lowAt(start + width / 2) }}>{titleOf(r)}</h3>
            {r.options.map((p, i) => <Lantern key={p.v} of={r} pick={p} left={i * pitch} top={lowAt(start + (i + 0.5) * pitch)} pitch={pitch} form={form} />)}
            {r.id === "record" && props.note !== undefined && <p className="room-note" style={{ ...noteUnder(start, width, wide), ...props.note }}>{r.note}</p>}
          </div>
        );
      })}
    </div>
  );
}

/** A lamp on the sill: its flame is as tall as what it stands for is loud. Up and down by the pointer, a finger or the keys. */
function Wick(props: { readonly name: "music" | "effects"; readonly title: string; readonly value: number; readonly on: (v: number) => void; /** Let go. */ readonly rests?: () => void; readonly left: number | string; readonly side: number }) {
  const { value, side } = props, at = side / 200, tall = WICK.tall * at * (0.42 + 0.58 * value), out = value <= 0;
  const tip = useTip({ title: props.title, line: "Turn the wick up or down." });
  const { x, y } = WICK;
  return (
    <div className="room-wick" style={{ left: props.left, ["--turned" as string]: `${value * -42}px` }}>
      <i className="room-halo" style={{ left: x * at - side * 0.95, top: y * at - side * 1.2, width: side * 1.9, height: side * 1.9, opacity: out ? 0 : 0.25 + 0.75 * value, scale: 0.6 + 0.4 * value }} />
      <img className="wick-lamp" src={tableLamp} alt="" style={{ left: 0, top: 0, width: side, height: side }} />
      {out ? <img src={wickOut} alt="" style={{ left: x * at - side * 0.1, top: y * at - side * 0.198, width: side * 0.2, height: side * 0.2 }} />
        : <img className="wick-flame" src={wickFlame} alt="" style={{ left: x * at - tall / 2, top: y * at - tall, width: tall, height: tall, scale: "0.82 1" }} />}
      <span className="wick-wheel" style={{ left: (wheel.x - wheel.across / 2) * at, top: (wheel.y - wheel.high / 2) * at, width: wheel.across * at, height: wheel.high * at }}>
        <img src={wheelRim} alt="" style={{ position: "absolute", left: "-70%", top: 0, width: "240%", height: "100%", objectFit: "fill" }} />
        <i className="wick-teeth" />
      </span>
      <input {...tip} type="range" min={0} max={1} step={0.05} value={value} aria-label={props.title} aria-valuetext={`${Math.round(value * 100)} of 100`} data-control={props.name} data-setting={props.name}
        onChange={(e) => props.on(Number(e.currentTarget.value))} onPointerUp={props.rests} onKeyUp={props.rests} />
      <em aria-hidden="true">{props.title}</em>
    </div>
  );
}

function Plate(props: { readonly way: SettingWay }) {
  // The lesson has the name the title gives it.
  const { id, line, go } = props.way, title = id === "lesson" ? "Tutorial" : props.way.title, tip = useTip({ title, line });
  return <button type="button" {...tip} className="room-plate" data-control={id} onClick={go}>{title}</button>;
}

type Sounds = Pick<Settings, "sound" | "music" | "effects">;
/** How far up the two lamps stand: with all sound off, both are out. */
const heardIn = ({ sound, music, effects }: Sounds): { readonly music: number; readonly effects: number } => (sound ? { music, effects } : { music: 0, effects: 0 });
/** What a lamp turned to `v` sets: one turned up while both were out burns alone, and with both out all sound is off. */
export function turned(settings: Sounds, name: "music" | "effects", v: number): Sounds {
  const next = { ...heardIn(settings), [name]: v };
  return { ...next, sound: next.music > 0 || next.effects > 0 };
}

/** The page as the shell opens it: from the title, and in the middle of a run. What there is to set and the ways out are the shell's. */
export function SettingsPage({ box, model, send }: ViewProps<Shape>) {
  const store = useStore(), { rows, ways } = useSettings(), settings = model.shell.settings, set = (patch: Partial<Settings>) => send({ kind: "settings", patch }), close = () => store.openDrawer(null);
  const phone = box.form === "phone", ref = useRef<HTMLDivElement>(null), closes = useTip({ title: "Close", line: "Back to the game." });
  // Music and sounds are the two lamps on the sill, and both turned out are all sound off.
  const hung = rows.filter((r) => r.id !== "sound" && r.slides === undefined), half = firstLine(hung.map((r) => r.options.length)), record = hung.find((r) => r.id === "record");
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => focusQuietly(opener);
  }, []);
  const heard = heardIn(settings);
  const turn = (name: "music" | "effects") => (v: number) => {
    set(turned(settings, name, v));
    // The music is heard as it is turned; the sounds let one be heard at each notch.
    if (name === "effects") sayTouch("back", { kind: "control", id: "wick" });
  };
  // As it rests, one of this game's own blows is heard as loud as they are now.
  const rests = () => { if (heard.effects > 0) rows.find((r) => r.id === "effects")?.slides?.let(heard.effects); };
  const arrows = (e: KeyboardEvent) => {
    const from = (e.target as HTMLElement).closest<HTMLElement>(".room-pick"), by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (from === null || by === 0) return;
    const all = [...from.parentElement!.querySelectorAll<HTMLElement>(".room-pick")], to = all[(all.indexOf(from) + by + all.length) % all.length]!;
    e.preventDefault();
    to.focus();
    to.click();
  };
  const lines = phoneLines(box.size.h);
  const side = phone ? 118 : 262, left = phone ? 26 : 150, apart = phone ? 118 : 286;
  const vars = {
    ["--room" as string]: 0.15 + 0.85 * Math.max(heard.music, heard.effects), ["--lamps-x" as string]: `${left + (apart + side) / 2}px`, ["--lamp" as string]: `${side}px`,
    ...Object.fromEntries(Object.entries(phone
      ? { edge: 18, top: 4, big: 19, close: 44, head: 14, word: 13, small: 12.5, sill: 74, under: 1, between: 10, plate: 15, in: 17, tall: 44 }
      : { edge: 56, top: 26, big: 38, close: 52, head: 24, word: 19, small: 17, sill: 150, under: 6, between: 18, plate: 22, in: 28, tall: 58 }).map(([k, v]) => [`--${k}`, `${v}px`])),
  } as CSSProperties;
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-label="Settings" data-region="drawer-settings" className="lamp-room" onKeyDown={arrows} style={vars}>
      <style>{grows(lampRoomStyle)}</style>
      <span aria-hidden="true" className="room-panes" dangerouslySetInnerHTML={{ __html: panesSvg(box.size.w, box.size.h, phone ? 150 : 330) }} />
      <i aria-hidden="true" className="room-light" />
      <h2>Settings</h2>
      {phone ? (
        <>
          <Line rows={hung.slice(0, half)} wide={box.size.w - 280 - (lines.form === LOW ? CLOSE : 0)} form={lines.form} style={{ left: 262, top: lines.first }} />
          <Line rows={hung.slice(half)} wide={box.size.w - 280} form={lines.form} style={{ left: 262, top: lines.second }} />
          <p className="room-note" style={{ left: 280, width: box.size.w - 310, bottom: 80, textAlign: "center", textWrap: "balance" }}>{record?.note}</p>
        </>
      ) : groupsOn(hung.map((r) => r.options.length), box.size.w, DESK).pitch < LEAST ? (
        <>
          <Line rows={hung.slice(0, half)} wide={box.size.w} form={PAIR} style={{ top: 112 }} />
          <Line rows={hung.slice(half)} wide={box.size.w} form={PAIR} style={{ top: 248 }} note={{ top: 130, textAlign: "center" }} />
        </>
      ) : (
        <Line rows={hung} wide={box.size.w} form={DESK} style={{ top: 188 }} note={{ top: 200, textAlign: "center" }} />
      )}
      <div className="room-sill" />
      <Wick name="music" title="Music" value={heard.music} on={turn("music")} left={left} side={side} />
      <Wick name="effects" title="Sounds" value={heard.effects} on={turn("effects")} rests={rests} left={left + apart} side={side} />
      <div className="room-ways">
        <SoundButton row className="room-plate"><Speaker size={phone ? 18 : 26} /></SoundButton>
        {ways.map((way) => <Plate key={way.id} way={way} />)}
      </div>
      <button type="button" {...closes} className="room-close" data-control="drawer-close" aria-label="Close" onClick={close}>✕</button>
    </div>
  );
}
