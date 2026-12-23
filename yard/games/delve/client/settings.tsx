import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useSettings, type SettingRow, type SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { INK as I, SANS } from "./skin.tsx";
import { surface } from "./skin/paint.ts";
import { Raster } from "./skin/voxels.ts";
import type { Shape } from "./shape.tsx";

const SETTINGS_CSS = `
.delve-settings { position: absolute; inset: 0; overflow: hidden; color: ${I.paper}; font-family: "${SANS.family}", ${SANS.fallbacks.map((f) => f === "sans-serif" ? f : `"${f}"`).join(", ")}; background: ${I.deep}; }
.delve-settings *, .delve-settings *::before, .delve-settings *::after { box-sizing: border-box; }
.delve-settings button, .delve-settings input { font: inherit; }
.delve-settings button { color: inherit; border: 2px solid ${I.paperDim}; background: ${I.panel}; cursor: pointer; }
.delve-settings button:focus-visible, .delve-settings input:focus-visible { outline: 3px solid ${I.moss}; outline-offset: 2px; }
.bench-scene { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none; }
.bench-ui { position: absolute; inset: 5% 5%; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; gap: 16px 20px; }
.bench-head { grid-column: 1 / -1; min-height: 52px; display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; }
.bench-head h1 { margin: 0; color: ${I.paper}; font-size: 30px; line-height: 1; letter-spacing: .08em; }
.bench-close { flex: none; width: 48px; min-height: 48px; padding: 0; font-size: 28px; line-height: 1; background: ${I.hot} !important; border-color: ${I.paper} !important; }
.bench-volume { grid-column: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 12px; }
.bench-choices { grid-column: 2; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 12px; min-height: 0; }
.bench-card { min-width: 0; padding: 11px 12px 10px; background: rgba(45, 73, 91, .94); border: 3px solid ${I.wood}; }
.bench-card h2, .bench-card h3 { margin: 0; color: ${I.paper}; font-size: 20px; line-height: 1.1; }
.bench-card p { margin: 5px 0 0; color: ${I.paperDim}; font-size: 16px; line-height: 1.16; }
.groove { position: relative; min-height: 154px; }
.groove-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.groove-value { color: ${I.gold}; white-space: nowrap; }
.groove-blocks { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; height: 54px; margin-top: 13px; padding: 5px; background: ${I.trough}; border: 3px solid ${I.key}; }
.groove-block { min-width: 0; border: 2px solid ${I.wood}; background: ${I.bark}; }
.groove-block.pushed { background: ${I.work}; border-color: ${I.workDeep}; }
.groove-range { position: absolute; left: 0; right: 0; top: 60px; width: 100%; height: 54px; opacity: 0; cursor: pointer; }
.groove-scale { display: flex; justify-content: space-between; gap: 4px; margin-top: 6px; color: ${I.paperDim}; font-size: 16px; }
.groove-line { min-height: 35px; }
.choice-card { min-height: 152px; }
.choice-card.lever { border-color: ${I.brass}; }
.choice-card.lever .choice-options { position: relative; display: flex; align-items: stretch; gap: 6px; padding: 4px; border: 2px solid ${I.brass}; }
.choice-card.lever .choice-options::before { content: ""; position: absolute; left: 13%; right: 13%; top: 50%; height: 6px; background: ${I.iron}; }
.choice-card.lever .choice-option { position: relative; z-index: 1; flex: 1; background: ${I.panel}; }
.choice-card.lever .choice-option[aria-checked="true"] { background: ${I.work}; }
.choice-card[data-choice="speed"] .choice-hole { width: 15px; height: 15px; }
.choice-card[data-choice="motion"] .choice-hole { width: 25px; height: 10px; }
.choice-card[data-choice="labels"] .choice-hole, .choice-card[data-choice="record"] .choice-hole { width: 27px; height: 10px; }
.choice-options { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin-top: 10px; }
.choice-option { min-width: 0; min-height: 52px; padding: 5px 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; background: ${I.bar}; border-color: ${I.stone}; }
.choice-option[aria-checked="true"] { color: ${I.text}; background: ${I.work}; border-color: ${I.workDeep}; }
.choice-hole { display: block; width: 17px; height: 17px; border: 3px solid ${I.key}; background: ${I.coal}; }
.choice-option[aria-checked="true"] .choice-hole { background: ${I.gold}; }
.choice-word { font-size: 16px; line-height: 1.05; text-align: center; overflow-wrap: anywhere; }
.choice-line { min-height: 34px; }
.bench-record-note { display: none; }
.bench-ways { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; align-self: end; }
.bench-way { min-height: 58px; padding: 7px 10px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; text-align: left; background: ${I.oak}; border-color: ${I.wood}; }
.bench-way strong { font-size: 18px; line-height: 1.05; }
.bench-way small { margin-top: 3px; color: ${I.paper}; font-size: 16px; line-height: 1.08; }
@media (max-width: 900px) {
  .bench-ui { inset: 4% 3%; gap: 10px; }
  .bench-card { padding: 8px; }
  .bench-card h2, .bench-card h3 { font-size: 17px; }
  .bench-card p { font-size: 13px; }
  .choice-word { font-size: 13px; }
  .bench-way strong { font-size: 15px; }
}
.delve-settings[data-form="phone"] { overflow: auto; }
.delve-settings[data-form="phone"] .bench-ui { position: relative; inset: auto; width: auto; min-height: 100%; padding: 8px 10px; grid-template-columns: 1fr; grid-template-rows: auto auto minmax(0, 1fr) auto; gap: 7px; }
.delve-settings[data-form="phone"] .bench-head { grid-column: 1; min-height: 40px; }
.delve-settings[data-form="phone"] .bench-head h1 { font-size: 21px; }
.delve-settings[data-form="phone"] .bench-close { width: 44px; min-height: 44px; font-size: 25px; }
.delve-settings[data-form="phone"] .bench-volume { grid-column: 1; gap: 7px; }
.delve-settings[data-form="phone"] .bench-card { border-width: 2px; padding: 6px; }
.delve-settings[data-form="phone"] .groove { min-height: 104px; }
.delve-settings[data-form="phone"] .groove-blocks { height: 40px; margin-top: 7px; padding: 3px; gap: 2px; border-width: 2px; }
.delve-settings[data-form="phone"] .groove-range { top: 48px; height: 40px; }
.delve-settings[data-form="phone"] .groove-scale { margin-top: 3px; font-size: 11px; }
.delve-settings[data-form="phone"] .groove-line, .delve-settings[data-form="phone"] .groove-scale { display: none; }
.delve-settings[data-form="phone"] .bench-choices { grid-column: 1; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; align-content: start; }
.delve-settings[data-form="phone"] .choice-card { min-height: 80px; }
.delve-settings[data-form="phone"] .choice-card h3 { font-size: 14px; }
.delve-settings[data-form="phone"] .choice-card p { margin-top: 2px; font-size: 11px; }
.delve-settings[data-form="phone"] .choice-options { gap: 3px; margin-top: 5px; }
.delve-settings[data-form="phone"] .choice-card.lever .choice-options { gap: 3px; padding: 2px; }
.delve-settings[data-form="phone"] .choice-card.lever .choice-options::before { height: 4px; }
.delve-settings[data-form="phone"] .choice-option { min-height: 42px; padding: 3px 2px; gap: 2px; border-width: 2px; }
.delve-settings[data-form="phone"] .choice-hole { width: 12px; height: 12px; border-width: 2px; }
.delve-settings[data-form="phone"] .choice-word { font-size: 11px; }
.delve-settings[data-form="phone"] .choice-card p { display: none; }
.delve-settings[data-form="phone"] .bench-record-note { display: block; grid-column: 1 / -1; margin: 0; color: ${I.paper}; font-size: 11px; line-height: 1.15; }
.delve-settings[data-form="phone"] .bench-ways { grid-column: 1; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 5px; }
.delve-settings[data-form="phone"] .bench-way { min-height: 48px; padding: 5px; }
.delve-settings[data-form="phone"] .bench-way strong { font-size: 11px; }
.delve-settings[data-form="phone"] .bench-way small { display: none; }
}
`;

function benchScene(w: number, h: number): Raster {
  const r = new Raster(w, h);
  r.fill(0, 0, w, h, I.deep);
  r.fill(0, Math.round(h * .55), w, Math.ceil(h * .45), I.panel);
  r.fill(0, Math.round(h * .72), w, Math.ceil(h * .28), I.bar);
  const foot = Math.round(h * .15);
  const wide = w + 24;
  r.box(-12, foot - 7, -10, wide, 9, 48, I.bark, "grain", -2, 1);
  r.box(-10, foot + 2, -8, wide - 4, 10, 42, I.oak, "grain", -1, 2);
  r.box(-9, foot + 12, -6, wide - 6, 4, 38, I.wood, "grain", 0, 3);
  for (let x = -4; x < w + 4; x += Math.max(18, Math.round(w / 11))) {
    r.box(x, foot + 12, -7, 2, 4, 39, I.bark, "end", -2, x);
  }
  r.box(-12, foot - 16, -4, wide, 9, 14, I.bark, "grain", -3, 4);
  r.box(-11, foot - 7, -3, wide - 2, 3, 12, I.oak, "end", -1, 5);
  const vice = Math.round(w * .48);
  r.box(vice - 24, foot + 16, 2, 48, 5, 14, I.iron, "steel", -3, 6);
  r.box(vice - 15, foot + 21, 3, 30, 14, 8, I.slate, "steel", -2, 7);
  r.box(vice - 23, foot + 30, 4, 10, 10, 8, I.iron, "steel", -3, 8);
  r.box(vice + 13, foot + 30, 4, 10, 10, 8, I.iron, "steel", -3, 9);
  r.box(vice - 8, foot + 34, 16, 4, 1, 4, I.brass, "steel", 0, 10);
  r.box(vice - 32, foot + 17, 16, 64, 2, 28, I.iron, "steel", -4, 11);
  const lamp = Math.round(w * .8);
  r.lamp(lamp, foot + 28, -2, Math.max(18, w * .18), 5);
  r.box(lamp - 2, foot + 14, 0, 4, 18, 4, I.iron, "steel", -3, 12);
  r.box(lamp - 11, foot + 29, -1, 22, 3, 5, I.brass, "steel", 0, 13);
  r.box(lamp - 8, foot + 32, -1, 16, 4, 7, I.brass, "steel", 0, 14);
  r.box(lamp - 5, foot + 36, 0, 10, 10, 6, I.lamp, "glass", 2, 15);
  r.box(lamp - 8, foot + 45, -1, 16, 3, 7, I.brass, "steel", 0, 16);
  r.box(lamp - 2, foot + 48, 0, 4, 8, 4, I.iron, "steel", -3, 17);
  for (let i = 0; i < 18; i++) {
    const x = 18 + (i * 37) % Math.max(24, w - 36);
    const y = foot + 18 + (i * 13) % 13;
    r.box(x, y, -11, 2 + (i % 3), 1 + (i % 2), 2, i % 3 ? I.ash : I.wood, "grain", -1, 30 + i);
  }
  r.box(Math.round(w * .12), foot + 22, -2, 18, 3, 3, I.oak, "grain", 0, 52);
  r.box(Math.round(w * .12) + 8, foot + 25, -3, 2, 8, 2, I.iron, "steel", -2, 53);
  return r;
}

function BenchCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (canvas === null) return;
    const paint = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.max(3, Math.min(6, Math.round(w / 260)));
      const rw = Math.max(150, Math.ceil(w / scale)), rh = Math.max(70, Math.ceil(h / scale));
      canvas.width = rw;
      canvas.height = rh;
      const ctx = canvas.getContext("2d");
      if (ctx === null) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, rw, rh);
      ctx.drawImage(surface(benchScene(rw, rh)), 0, 0, rw, rh);
    };
    paint();
    if (typeof ResizeObserver === "undefined") return;
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, []);
  return <canvas ref={ref} className="bench-scene" aria-hidden="true" />;
}

function currentOption(row: SettingRow): { readonly label: string; readonly line: string } {
  return row.options.find((option) => option.v === row.value) ?? row.options[0] ?? { label: row.value, line: "" };
}

function VolumeGroove({ row }: { readonly row: SettingRow }) {
  const slides = row.slides!;
  const initial = Math.max(0, Math.min(10, Math.round(slides.at * 10)));
  const [shown, setShown] = useState(initial);
  const shownRef = useRef(initial);
  const moving = useRef<number | null>(null);
  const value = currentOption(row);
  useEffect(() => {
    if (moving.current === null) {
      const next = Math.max(0, Math.min(10, Math.round(slides.at * 10)));
      shownRef.current = next;
      setShown(next);
    }
  }, [slides.at, slides]);
  const move = (next: number) => {
    const n = Math.max(0, Math.min(10, Math.round(next)));
    shownRef.current = n;
    moving.current = n;
    setShown(n);
    slides.to(n / 10);
  };
  const land = () => {
    if (moving.current === null) return;
    const n = shownRef.current;
    moving.current = null;
    slides.let(n / 10);
  };
  const key = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(shownRef.current + (event.key === "ArrowRight" ? 1 : -1));
    land();
  };
  const tip = useTip({ title: row.title, line: value.line });
  return (
    <div className="bench-card groove">
      <div className="groove-head"><h2>{row.title}</h2><strong className="groove-value">{value.label}</strong></div>
      {row.note !== undefined && <p>{row.note}</p>}
      <div className="groove-blocks" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <i key={i} className={`groove-block${i < shown ? " pushed" : ""}`} />)}
      </div>
      <input {...tip} className="groove-range" type="range" min={0} max={10} step={1} value={shown} aria-label={row.title} aria-valuetext={value.label} data-setting={row.id}
        onInput={(event) => move(Number(event.currentTarget.value))} onChange={land} onPointerUp={land} onBlur={land} onKeyDown={key} />
      <div className="groove-scale">{row.options.map((option) => <span key={option.v}>{option.label}</span>)}</div>
      <p className="groove-line">{value.line}</p>
    </div>
  );
}

function ChoiceButton({ row, option }: { readonly row: SettingRow; readonly option: SettingRow["options"][number] }) {
  const on = row.value === option.v;
  const tip = useTip({ title: `${row.title}: ${option.label.toLowerCase()}`, line: option.line });
  return <button {...tip} className="choice-option" type="button" role="radio" aria-checked={on} data-setting={`${row.id}-${option.v}`} onClick={() => row.pick(option.v)}>
    <i className="choice-hole" aria-hidden="true" />
    <span className="choice-word">{option.label}</span>
  </button>;
}

function ChoiceRow({ row }: { readonly row: SettingRow }) {
  const selected = currentOption(row);
  return (
    <div className={`bench-card choice-card${row.id === "sound" ? " lever" : ""}`} data-choice={row.id} role="radiogroup" aria-label={row.title}>
      <h3>{row.title}</h3>
      {row.note !== undefined && <p>{row.note}</p>}
      <div className="choice-options">{row.options.map((option) => <ChoiceButton key={option.v} row={row} option={option} />)}</div>
      <p className="choice-line">{selected.line}</p>
    </div>
  );
}

function WayButton({ way }: { readonly way: SettingWay }) {
  const tip = useTip({ title: way.title, line: way.line });
  return <button {...tip} className="bench-way" type="button" data-control={way.id} onClick={way.go}>
    <strong>{way.title}</strong>
    <small>{way.note ?? way.line}</small>
  </button>;
}

export function SettingsPage({ box }: ViewProps<Shape>) {
  const store = useStore();
  const { rows, ways } = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => focusQuietly(opener);
  }, []);
  const close = () => store.openDrawer(null);
  const closeTip = useTip(CLOSE_TIP);
  const phone = box.form === "phone";
  const volumes = rows.filter((row) => row.slides !== undefined);
  const choices = rows.filter((row) => row.slides === undefined);
  const recordNote = choices.find((row) => row.id === "record")?.note;
  const vars = { "--settings-paper": I.paper, "--settings-ink": I.text } as CSSProperties;
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-label="SETTINGS" data-region="drawer-settings" data-form={phone ? "phone" : "desk"} className="delve-settings" style={vars}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <style>{SETTINGS_CSS}</style>
      <BenchCanvas />
      <div className="bench-ui">
        <header className="bench-head">
          <h1>SETTINGS</h1>
          <button {...closeTip} type="button" className="bench-close" data-control="drawer-close" aria-label="Close" onClick={close}>×</button>
        </header>
        <section className="bench-volume">{volumes.map((row) => <VolumeGroove key={row.id} row={row} />)}</section>
        <section className="bench-choices">{choices.map((row) => <ChoiceRow key={row.id} row={row} />)}{recordNote !== undefined && <p className="bench-record-note">{recordNote}</p>}</section>
        <nav className="bench-ways">{ways.map((way) => <WayButton key={way.id} way={way} />)}</nav>
      </div>
    </div>
  );
}
