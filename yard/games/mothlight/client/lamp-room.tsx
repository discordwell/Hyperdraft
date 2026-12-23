// The settings: the lamp room of a lighthouse, the game outside its panes. Two lamps stand on the sill, music and sounds,
// and are as loud as their wicks are turned up; every other choice is a row of lanterns on one line, and the one chosen
// burns (2026-12-23: a page of the game's own, where five of these games had one page of settings between them).

import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { useEffect, useRef } from "react";
import { RECORD_NOTE } from "../../../packages/protocol/src/runlog/words.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Settings, ViewProps } from "../../../packages/shell/src/game.ts";
import { playLesson } from "../../../packages/shell/src/lesson/play.ts";
import { CREDITS_DRAWER } from "../../../packages/shell/src/ui/Credits.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Shape } from "./engine.tsx";
import { WICK, tableLamp, wheel, wheelRim, wickFlame, wickOut } from "./relic-art/table-lamp.ts";
import { lampSvg, lineSvg, paperOf } from "./road/skin/way-line.ts";
import { lampRoomStyle, panesSvg } from "./skin/lamp-room.ts";

type Choice<T> = { readonly v: T; readonly word: string; readonly line: string };
type Row<K extends keyof Settings = keyof Settings> = { readonly key: K; readonly name: string; readonly title: string; readonly paper: string; readonly picks: readonly Choice<Settings[K]>[] };
const row = <K extends keyof Settings>(key: K, name: string, title: string, paper: string, picks: readonly Choice<Settings[K]>[]): Row => ({ key, name, title, paper, picks }) as unknown as Row;

const SPEED = row("speed", "speed", "Speed", "fight", [
  { v: "normal", word: "Normal", line: "Every step at its own pace." },
  { v: "fast", word: "Fast", line: "Every step in half the time." },
  { v: "instant", word: "Instant", line: "Only the end of every step." },
]);
const MOTION = row("motion", "motion", "Motion", "shop", [
  { v: "system", word: "As device", line: "As this device is set." },
  { v: "reduced", word: "Still", line: "Nothing shakes or slides." },
  { v: "full", word: "Light", line: "Things move a little." },
  { v: "lively", word: "Lively", line: "Things move a lot." },
]);
const NAMES = row("labels", "labels", "Names", "wreck", [
  { v: true, word: "On", line: "The name of each symbol stands under it." },
  { v: false, word: "Off", line: "Point at a symbol for its name." },
]);
const RECORD = row("record", "record", "Record runs", "dark", [
  { v: true, word: "On", line: "Each run is recorded." },
  { v: false, word: "Off", line: "No run is recorded." },
]);

/** A way on from here. `id` is the control's name on every page of these games. */
export type RoomWay = { readonly id: "rules" | "lesson" | "guide-again" | "credits" | "to-title"; readonly word: string; readonly line: string; readonly go: () => void };

type Form = { readonly pitch: number; readonly gap: number; readonly lamp: number; readonly ends: number; readonly low: number; readonly thread: number; readonly high: number; readonly head: number };
const DESK: Form = { pitch: 106, gap: 58, lamp: 60, ends: 0, low: 34, thread: 9, high: 170, head: -40 };
const PHONE: Form = { pitch: 71, gap: 22, lamp: 33, ends: 0, low: 8, thread: 3, high: 74, head: -19 };

/** A line of lanterns, in groups: where each group begins, and how low the line hangs at an x. */
export function groupsOn(counts: readonly number[], wide: number, form: Form): { readonly pitch: number; readonly starts: readonly number[]; readonly lowAt: (x: number) => number } {
  const n = counts.reduce((a, b) => a + b, 0), gaps = (counts.length - 1) * form.gap;
  const pitch = Math.min(form.pitch, (wide - gaps - form.gap) / n);
  let x = (wide - n * pitch - gaps) / 2;
  const starts = counts.map((c) => { const at = x; x += c * pitch + form.gap; return at; });
  return { pitch, starts, lowAt: (at) => form.low - (form.low - form.ends) * ((2 * at) / wide - 1) ** 2 };
}

function Lantern(props: { readonly paper: string; readonly name: string; readonly title: string; readonly pick: Choice<unknown>; readonly on: boolean; readonly go: () => void; readonly left: number; readonly top: number; readonly pitch: number; readonly form: Form }) {
  const { pick, on, form, pitch } = props, tip = useTip({ title: `${props.title}: ${pick.word.toLowerCase()}`, line: pick.line }), side = form.lamp, x = (pitch - side) / 2;
  const v = typeof pick.v === "boolean" ? (pick.v ? "on" : "off") : String(pick.v);
  return (
    <button type="button" {...tip} role="radio" aria-checked={on} aria-label={`${props.title}: ${pick.word}`} data-setting={`${props.name}-${v}`} className="room-pick" onClick={props.go}
      style={{ left: props.left, top: props.top, width: pitch, height: form.high, ["--paper-lit" as string]: paperOf(props.paper) }}>
      <b style={{ height: form.thread }} />
      <i className="room-glow" style={{ left: x - side * 0.75, top: form.thread - side * 0.6, width: side * 2.5, height: side * 2.5 }} />
      <i style={{ left: x, top: form.thread, width: side, height: side * 1.16 }} dangerouslySetInnerHTML={{ __html: lampSvg(props.paper, "", false) }} />
      <i className="room-lit" style={{ left: x, top: form.thread, width: side, height: side * 1.16 }} dangerouslySetInnerHTML={{ __html: lampSvg(props.paper, "", true) }} />
      <em style={{ top: form.thread + side * 1.16 + side * 0.12 }}>{pick.word}</em>
    </button>
  );
}

function Line(props: { readonly rows: readonly Row[]; readonly settings: Settings; readonly set: (patch: Partial<Settings>) => void; readonly wide: number; readonly form: Form; readonly style: CSSProperties; readonly note?: CSSProperties }) {
  const { rows, settings, form, wide } = props, { pitch, starts, lowAt } = groupsOn(rows.map((r) => r.picks.length), wide, form);
  return (
    <div className="room-line" style={{ width: wide, height: form.high + form.low, ...props.style }}>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: lineSvg(wide, form.high, form.ends, form.low, form === PHONE ? 1.5 : 2.4) }} />
      {rows.map((r, g) => {
        const start = starts[g]!, width = r.picks.length * pitch;
        return (
          <div key={r.key} className="room-group" role="radiogroup" aria-label={r.title} style={{ left: start, width }}>
            <h3 style={{ top: form.head + lowAt(start + width / 2) }}>{r.title}</h3>
            {r.picks.map((p, i) => (
              <Lantern key={p.word} paper={r.paper} name={r.name} title={r.title} pick={p} on={settings[r.key] === p.v} go={() => props.set({ [r.key]: p.v })} left={i * pitch} top={lowAt(start + (i + 0.5) * pitch)} pitch={pitch} form={form} />
            ))}
            {r.key === "record" && props.note !== undefined && <p className="room-note" style={props.note}>{RECORD_NOTE}</p>}
          </div>
        );
      })}
    </div>
  );
}

/** A lamp on the sill: its flame is as tall as what it stands for is loud. Up and down by the pointer, a finger or the keys. */
function Wick(props: { readonly name: "music" | "effects"; readonly title: string; readonly value: number; readonly on: (v: number) => void; readonly left: number | string; readonly side: number }) {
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
        onChange={(e) => { props.on(Number(e.currentTarget.value)); }} />
      <em aria-hidden="true">{props.title}</em>
    </div>
  );
}

function Plate(props: { readonly way: RoomWay }) {
  const { id, word, line, go } = props.way, tip = useTip({ title: word, line });
  return <button type="button" {...tip} className="room-plate" data-control={id} onClick={go}>{word}</button>;
}

type Sounds = Pick<Settings, "sound" | "music" | "effects">;
/** How far up the two lamps stand: with all sound off, both are out. */
export const heardIn = ({ sound, music, effects }: Sounds): { readonly music: number; readonly effects: number } => (sound ? { music, effects } : { music: 0, effects: 0 });
/** What a lamp turned to `v` sets: one turned up while both were out burns alone, and with both out all sound is off. */
export function turned(settings: Sounds, name: "music" | "effects", v: number): Sounds {
  const next = { ...heardIn(settings), [name]: v };
  return { ...next, sound: next.music > 0 || next.effects > 0 };
}

/** The page as the shell opens it: from the title, and in the middle of a run. */
export function SettingsPage({ box, model, send }: ViewProps<Shape>) {
  const store = useStore(), snap = useSnap();
  const ways: readonly RoomWay[] = [
    { id: "rules", word: "Rules", line: "Every word and symbol, explained.", go: () => openWiki() },
    { id: "lesson", word: "First lesson", line: "A few steps to play again. Your run waits.", go: () => playLesson(store) },
    ...((store.game.words.credits ?? []).length > 0 ? [{ id: "credits", word: "Credits", line: "Who made what this game takes, and under what licence.", go: () => store.openDrawer(CREDITS_DRAWER) } as const] : []),
    ...(snap.obs === null ? [] : [{ id: "to-title", word: "Back to the title", line: model.shell.mode === "run" ? "Stop here. Your run is saved." : "Leave this and go to the title.", go: () => send({ kind: "title" }) } as const]),
  ];
  return <LampRoom box={box} settings={model.shell.settings} set={(patch) => send({ kind: "settings", patch })} ways={ways} close={() => store.openDrawer(null)} />;
}

export function LampRoom(props: { readonly box: DesignBox; readonly settings: Settings; readonly set: (patch: Partial<Settings>) => void; readonly ways: readonly RoomWay[]; readonly close: () => void; readonly children?: ReactNode }) {
  const { box, settings, set } = props, phone = box.form === "phone", ref = useRef<HTMLDivElement>(null), closes = useTip({ title: "Close", line: "Back to the game." });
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
  const arrows = (e: KeyboardEvent) => {
    const from = (e.target as HTMLElement).closest<HTMLElement>(".room-pick"), by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (from === null || by === 0) return;
    const all = [...from.parentElement!.querySelectorAll<HTMLElement>(".room-pick")], to = all[(all.indexOf(from) + by + all.length) % all.length]!;
    e.preventDefault();
    to.focus();
    to.click();
  };
  const side = phone ? 118 : 262, left = phone ? 26 : 150, apart = phone ? 118 : 286;
  const vars = {
    ["--room" as string]: 0.15 + 0.85 * Math.max(heard.music, heard.effects), ["--lamps-x" as string]: `${left + (apart + side) / 2}px`, ["--lamp" as string]: `${side}px`,
    ...Object.fromEntries(Object.entries(phone
      ? { edge: 18, top: 8, big: 19, close: 36, head: 14, word: 13, small: 12.5, sill: 74, under: 1, between: 10, plate: 15, in: 17, tall: 44 }
      : { edge: 56, top: 26, big: 38, close: 52, head: 24, word: 19, small: 17, sill: 150, under: 6, between: 18, plate: 22, in: 28, tall: 58 }).map(([k, v]) => [`--${k}`, `${v}px`])),
  } as CSSProperties;
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-label="Settings" data-region="drawer-settings" className="lamp-room" onKeyDown={arrows} style={vars}>
      <style>{lampRoomStyle}</style>
      <span aria-hidden="true" className="room-panes" dangerouslySetInnerHTML={{ __html: panesSvg(box.size.w, box.size.h, phone ? 150 : 330) }} />
      <i aria-hidden="true" className="room-light" />
      <h2>Settings</h2>
      {phone ? (
        <>
          <Line rows={[SPEED, MOTION]} settings={settings} set={set} wide={box.size.w - 280} form={PHONE} style={{ left: 262, top: 74 }} />
          <Line rows={[NAMES, RECORD]} settings={settings} set={set} wide={box.size.w - 280} form={PHONE} style={{ left: 262, top: 188 }} />
          <p className="room-note" style={{ left: 280, width: box.size.w - 310, bottom: 80, textAlign: "center", textWrap: "balance" }}>{RECORD_NOTE}</p>
        </>
      ) : (
        <Line rows={[SPEED, MOTION, NAMES, RECORD]} settings={settings} set={set} wide={box.size.w} form={DESK} style={{ top: 188 }} note={{ left: -70, right: -70, top: 200, textAlign: "center" }} />
      )}
      <div className="room-sill" />
      <Wick name="music" title="Music" value={heard.music} on={turn("music")} left={left} side={side} />
      <Wick name="effects" title="Sounds" value={heard.effects} on={turn("effects")} left={left + apart} side={side} />
      <div className="room-ways">{props.ways.map((way) => <Plate key={way.id} way={way} />)}</div>
      <button type="button" {...closes} className="room-close" data-control="drawer-close" aria-label="Close" onClick={props.close}>✕</button>
    </div>
  );
}
