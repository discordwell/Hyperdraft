// The settings as the Beast's camera menu. The picture stays under the glass while its choices light up.

import type { CSSProperties, KeyboardEvent, ReactElement } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Settings, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { SettingOption, SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Shape } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

const APPROVED = "SETTINGS ARE THE CAMERA'S OWN MENU: white block letters over the frozen picture, one line lit, each value a row of bars one fills with the pointer, and each change is heard or seen behind it at once.";

type Props = ViewProps<Shape>;
type Item = { readonly kind: "row"; readonly row: SettingRow } | { readonly kind: "way"; readonly way: SettingWay };

const lineKey = (item: Item): string => item.kind === "row" ? `setting-${item.row.id}` : `way-${item.way.id}`;
const isRow = (item: Item): item is Extract<Item, { readonly kind: "row" }> => item.kind === "row";

function Indicator(props: { readonly row: SettingRow; readonly settings: Settings }): ReactElement | null {
  const { row, settings } = props;
  let count = 0;
  let label = "";
  if (row.id === "speed") {
    count = row.value === "instant" ? 1 : row.value === "fast" ? 3 : 2;
    label = `${row.value} replay`;
  } else if (row.id === "motion") {
    const level = levelOf(settings.motion);
    count = level === "off" ? 0 : level === "light" ? 1 : 3;
    label = level === "off" ? "still" : level === "light" ? "light motion" : "lively motion";
  } else {
    return null;
  }
  return (
    <span className="camera-signal" aria-label={label} title={label}>
      {[0, 1, 2].map((n) => <i key={n} style={{ opacity: n < count ? 1 : 0.24, transform: `scaleX(${0.5 + (n + 1) / 3})` }} />)}
    </span>
  );
}

function Bars(props: { readonly at: number }): ReactElement {
  const filled = Math.round(props.at * 10);
  return (
    <span className="camera-bars" aria-hidden="true">
      {Array.from({ length: 10 }, (_, n) => <i key={n} style={{ background: n < filled ? PALETTE.chalk : `${PALETTE.paper}52` }} />)}
    </span>
  );
}

function Volume(props: { readonly row: SettingRow; readonly onLine: () => void }): ReactElement {
  const slides = props.row.slides!;
  const moved = useRef(false);
  const done = () => {
    if (!moved.current) return;
    moved.current = false;
    slides.let(slides.at);
  };
  const update = (value: number) => {
    moved.current = true;
    slides.to(value);
    props.onLine();
  };
  const tip = useTip({ title: props.row.title, line: `${Math.round(slides.at * 100)} in a hundred.` });
  return (
    <div className="camera-volume">
      <Bars at={slides.at} />
      <input
        {...tip}
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(slides.at * 100)}
        aria-label={props.row.title}
        aria-valuetext={`${Math.round(slides.at * 100)} in a hundred`}
        data-setting={props.row.id}
        onChange={(event) => update(Number(event.currentTarget.value) / 100)}
        onPointerUp={done}
        onPointerCancel={done}
        onKeyUp={done}
      />
      <span className="camera-value" aria-hidden="true">{Math.round(slides.at * 100)}%</span>
    </div>
  );
}

function Choice(props: { readonly row: SettingRow; readonly option: SettingOption; readonly onLine: () => void }): ReactElement {
  const selected = props.row.value === props.option.v;
  const tip = useTip({ title: `${props.row.title}: ${props.option.label.toLowerCase()}`, line: props.option.line });
  return (
    <button
      {...tip}
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${props.row.title}: ${props.option.label}`}
      data-setting={`${props.row.id}-${props.option.v}`}
      className="camera-choice"
      data-selected={selected ? "true" : undefined}
      onFocus={props.onLine}
      onPointerEnter={props.onLine}
      onClick={() => { props.onLine(); props.row.pick(props.option.v); }}
    >
      <span>{props.option.label}</span>
      <b aria-hidden="true">{selected ? "●" : "○"}</b>
    </button>
  );
}

function Corners(props: { readonly phone: boolean }): ReactElement {
  const inset = props.phone ? 3 : 8;
  const arm = props.phone ? 18 : 38;
  const stroke = props.phone ? 2.2 : 3;
  const ink = props.phone ? 3.8 : 5.5;
  const corner = (position: CSSProperties, sides: string) => (
    <>
      <i aria-hidden="true" className={`camera-corner camera-corner-ink ${sides}`} style={{ ...position, width: arm, height: arm, borderWidth: `${ink}px` }} />
      <i aria-hidden="true" className={`camera-corner ${sides}`} style={{ ...position, width: arm, height: arm, borderWidth: `${stroke}px` }} />
    </>
  );
  return (
    <div className="camera-corners" aria-hidden="true" style={{ inset }}>
      {corner({ left: 0, top: 0 }, "camera-corner-tl")}
      {corner({ right: 0, top: 0 }, "camera-corner-tr")}
      {corner({ left: 0, bottom: 0 }, "camera-corner-bl")}
      {corner({ right: 0, bottom: 0 }, "camera-corner-br")}
    </div>
  );
}

function MenuLine(props: {
  readonly item: Item;
  readonly lit: boolean;
  readonly index: number;
  readonly settings: Settings;
  readonly register: (key: string, node: HTMLDivElement | null) => void;
  readonly onLine: (index: number) => void;
}): ReactElement {
  const { item } = props;
  const key = lineKey(item);
  const row = isRow(item) ? item.row : null;
  const way = item.kind === "way" ? item.way : null;
  const permanent = row?.id === "record" || way?.id === "to-title";
  const note = row?.note ?? way?.note;
  return (
    <div
      ref={(node) => props.register(key, node)}
      className="camera-line"
      data-lit={props.lit ? "true" : undefined}
      data-line={key}
      data-kind={item.kind}
      onPointerEnter={() => props.onLine(props.index)}
      onFocusCapture={() => props.onLine(props.index)}
    >
      <div className="camera-line-head">
        <span className="camera-line-title">{row?.title ?? way?.title}</span>
        {row !== null && <Indicator row={row} settings={props.settings} />}
      </div>
      {row !== null ? (
        row.slides === undefined ? (
          <div className="camera-choices" role="radiogroup" aria-label={row.title}>
            {row.options.map((option) => <Choice key={option.v} row={row} option={option} onLine={() => props.onLine(props.index)} />)}
          </div>
        ) : <Volume row={row} onLine={() => props.onLine(props.index)} />
      ) : (
        <WayButton way={way!} onLine={() => props.onLine(props.index)} />
      )}
      {note !== undefined && (permanent || props.lit) && <p className="camera-note">{note}</p>}
    </div>
  );
}

function WayButton(props: { readonly way: SettingWay; readonly onLine: () => void }): ReactElement {
  const tip = useTip({ title: props.way.title, line: props.way.line });
  return (
    <button {...tip} type="button" className="camera-way" data-control={props.way.id} onFocus={props.onLine} onClick={() => { props.onLine(); props.way.go(); }}>
      <span>{props.way.title}</span><b aria-hidden="true">→</b>
    </button>
  );
}

function clampIndex(index: number, length: number): number {
  return (index + length) % length;
}

function CameraMenu({ box, model }: Props): ReactElement {
  const store = useStore();
  const { rows, ways } = useSettings();
  const items = useMemo<readonly Item[]>(() => [...rows.map((row) => ({ kind: "row" as const, row })), ...ways.map((way) => ({ kind: "way" as const, way }))], [rows, ways]);
  const [lit, setLit] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const lines = useRef(new Map<string, HTMLDivElement>());
  const close = () => store.openDrawer(null);
  const still = levelOf(model.shell.settings.motion) === "off";
  const phone = box.form === "phone";
  const register = (key: string, node: HTMLDivElement | null) => {
    if (node === null) lines.current.delete(key);
    else lines.current.set(key, node);
  };
  const activate = (index: number, focus = false) => {
    if (items.length === 0) return;
    const next = clampIndex(index, items.length);
    setLit(next);
    if (focus) {
      const line = lines.current.get(lineKey(items[next]!));
      line?.querySelector<HTMLElement>("[data-setting], [data-control]")?.focus();
    }
  };
  const moveValue = (direction: -1 | 1) => {
    const item = items[lit];
    if (item === undefined || !isRow(item)) return;
    if (item.row.slides !== undefined) {
      const next = Math.max(0, Math.min(1, item.row.slides.at + direction * 0.05));
      item.row.slides.to(next);
      item.row.slides.let(next);
      return;
    }
    const options = item.row.options;
    const current = Math.max(0, options.findIndex((option) => option.v === item.row.value));
    item.row.pick(options[clampIndex(current + direction, options.length)]!.v);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      activate(lit + (event.key === "ArrowDown" ? 1 : -1), true);
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const target = event.target as HTMLElement;
      if (target.matches("input[type=range]")) return;
      event.preventDefault();
      moveValue(event.key === "ArrowRight" ? 1 : -1);
      return;
    }
    if (event.key === "Enter") {
      const item = items[lit];
      if (item?.kind === "way") {
        event.preventDefault();
        item.way.go();
      }
    }
  };
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    root.current?.focus();
    return () => focusQuietly(opener);
  }, []);
  const cssVars = {
    ["--camera-inset" as string]: `${phone ? 3 : 8}px`,
    ["--camera-arm" as string]: `${phone ? 18 : 38}px`,
    ["--camera-stroke" as string]: `${phone ? 2.2 : 3}px`,
    ["--camera-speed" as string]: still ? "0ms" : "140ms",
  } as CSSProperties;
  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-label="Settings"
      data-region="drawer-settings"
      className={`camera-menu display${phone ? " camera-phone" : ""}`}
      onKeyDown={onKeyDown}
      style={{ ...cssVars, position: "absolute", inset: 0, zIndex: "var(--z-dialog)" }}
    >
      <style>{cameraStyle}</style>
      <Corners phone={phone} />
      {model.shell.settings.record && <span className="camera-rec" aria-label="Recording"><b /> REC</span>}
      <button type="button" className="camera-close" data-control="drawer-close" aria-label="Close" onClick={close}>✕</button>
      <main className="camera-panel">
        <header className="camera-head">
          <div>
            <h2>SETTINGS</h2>
            <p>{APPROVED}</p>
          </div>
          <span className="camera-ready" aria-hidden="true">LIVE</span>
        </header>
        <div className="camera-grid">
          {items.map((item, index) => <MenuLine key={lineKey(item)} item={item} lit={index === lit} index={index} settings={model.shell.settings} register={register} onLine={activate} />)}
        </div>
      </main>
    </div>
  );
}

const cameraStyle = `
.camera-menu { box-sizing: border-box; overflow: hidden; color: ${PALETTE.paper}; background: ${PALETTE.ink}B8; font-family: var(--font-display); }
.camera-menu *, .camera-menu *::before, .camera-menu *::after { box-sizing: border-box; }
.camera-menu button, .camera-menu input { font: inherit; }
.camera-menu button { color: inherit; }
.camera-panel { position: absolute; inset: 5.5% 6.5%; display: flex; flex-direction: column; min-height: 0; }
.camera-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; flex: none; padding: 0 0 16px; border-bottom: 2px solid ${PALETTE.paper}B8; }
.camera-head h2 { margin: 0; font-size: clamp(28px, 3vw, 52px); line-height: .9; letter-spacing: .04em; color: ${PALETTE.paper}; }
.camera-head p { max-width: 1120px; margin: 10px 0 0; color: ${PALETTE.paper}; font-size: clamp(12.5px, 1.05vw, 18px); line-height: 1.18; }
.camera-ready { flex: none; padding: 7px 10px 5px; border: 2px solid ${PALETTE.paper}; color: ${PALETTE.paper}; font-size: clamp(12.5px, 1vw, 16px); letter-spacing: .12em; }
.camera-close { position: absolute; z-index: 3; top: max(10px, 3.2%); right: max(12px, 2.2%); width: 52px; height: 52px; border: 2px solid ${PALETTE.paper}; background: ${PALETTE.ink}D9; color: ${PALETTE.paper}; font-size: 28px; line-height: 1; cursor: pointer; transition: background var(--camera-speed), transform var(--camera-speed); }
.camera-close:hover, .camera-close:focus-visible { background: ${PALETTE.chalk}; color: ${PALETTE.ink}; transform: scale(1.04); }
.camera-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 12px; min-height: 0; padding-top: 14px; overflow: auto; scrollbar-width: none; }
.camera-grid::-webkit-scrollbar { display: none; }
.camera-line { min-width: 0; padding: 9px 10px 8px; border: 2px solid ${PALETTE.paper}66; background: ${PALETTE.ink}CC; transition: border-color var(--camera-speed), background var(--camera-speed), transform var(--camera-speed); }
.camera-line[data-lit="true"] { border-color: ${PALETTE.chalk}; background: ${PALETTE.ink}EE; transform: translateY(-1px); }
.camera-line-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 26px; }
.camera-line-title { color: ${PALETTE.paper}; font-size: clamp(17px, 1.35vw, 24px); font-weight: 700; letter-spacing: .02em; }
.camera-signal { display: inline-flex; align-items: end; gap: 3px; height: 18px; padding: 0 2px; }
.camera-signal i { display: block; width: 5px; height: 16px; background: ${PALETTE.chalk}; transform-origin: bottom; transition: opacity var(--camera-speed), transform var(--camera-speed); }
.camera-choices { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.camera-choice, .camera-way { min-width: 44px; min-height: 44px; border: 2px solid ${PALETTE.paper}66; padding: 5px 8px; background: ${PALETTE.ink}B8; color: ${PALETTE.paper}; cursor: pointer; display: inline-flex; align-items: center; justify-content: space-between; gap: 8px; font-size: clamp(14px, 1.08vw, 19px); line-height: 1; }
.camera-choice { flex: 1 1 76px; }
.camera-choice b, .camera-way b { color: ${PALETTE.chalk}; font-size: 15px; }
.camera-choice[data-selected="true"] { border-color: ${PALETTE.chalk}; background: ${PALETTE.chalk}; color: ${PALETTE.ink}; }
.camera-choice[data-selected="true"] b { color: ${PALETTE.ink}; }
.camera-choice:hover, .camera-choice:focus-visible, .camera-way:hover, .camera-way:focus-visible { outline: none; border-color: ${PALETTE.paper}; background: ${PALETTE.chalk}; color: ${PALETTE.ink}; }
.camera-choice:hover b, .camera-choice:focus-visible b, .camera-way:hover b, .camera-way:focus-visible b { color: ${PALETTE.ink}; }
.camera-volume { position: relative; display: flex; align-items: center; gap: 8px; min-height: 44px; margin-top: 4px; }
.camera-bars { display: flex; align-items: end; gap: 3px; width: 100%; height: 27px; padding: 3px 0; }
.camera-bars i { flex: 1 1 0; min-width: 5px; height: 100%; border: 1px solid ${PALETTE.paper}66; }
.camera-volume input { position: absolute; inset: 0 42px 0 0; width: calc(100% - 42px); height: 44px; margin: 0; opacity: 0; cursor: pointer; }
.camera-volume input:focus-visible + .camera-value { outline: 2px solid ${PALETTE.paper}; outline-offset: 3px; }
.camera-value { flex: none; min-width: 38px; color: ${PALETTE.paper}; font-size: 14px; text-align: right; }
.camera-way { width: 100%; text-align: left; }
.camera-note { margin: 6px 0 0; color: ${PALETTE.paper}; font-family: var(--font-display); font-size: clamp(12.5px, .95vw, 16px); line-height: 1.15; }
.camera-corners { position: absolute; pointer-events: none; z-index: 2; }
.camera-corner { position: absolute; display: block; border-color: ${PALETTE.paper}; border-style: solid; opacity: .95; }
.camera-corner-ink { border-color: ${PALETTE.ink}99; opacity: 1; }
.camera-corner-tl { border-right: 0; border-bottom: 0; }
.camera-corner-tr { border-left: 0; border-bottom: 0; }
.camera-corner-bl { border-right: 0; border-top: 0; }
.camera-corner-br { border-left: 0; border-top: 0; }
.camera-rec { position: absolute; z-index: 3; top: max(12px, 3.2%); left: max(14px, 2.2%); display: inline-flex; align-items: center; gap: 7px; padding: 5px 9px; border: 2px solid ${PALETTE.paper}; background: ${PALETTE.ink}D9; color: ${PALETTE.paper}; font-size: clamp(14px, 1.1vw, 19px); letter-spacing: .08em; }
.camera-rec b { display: block; width: 16px; height: 16px; border-radius: 50%; background: ${PALETTE.greaseRed}; box-shadow: 0 0 0 2px ${PALETTE.paper}; }
@media (max-width: 1150px) { .camera-panel { inset: 6% 7%; } .camera-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) { .camera-panel { inset: 9% 6% 5%; } .camera-head { padding-bottom: 8px; gap: 8px; } .camera-head h2 { font-size: 24px; } .camera-head p { margin-top: 5px; font-size: 12.5px; line-height: 1.05; max-height: 40px; overflow: hidden; } .camera-ready { padding: 5px 6px 3px; font-size: 12.5px; } .camera-close { top: 3px; right: 3px; width: 44px; height: 44px; font-size: 22px; } .camera-grid { gap: 6px; padding-top: 7px; } .camera-line { padding: 5px 6px; } .camera-line-title { font-size: 16px; } .camera-choice, .camera-way { min-height: 44px; padding: 4px 6px; font-size: 13px; } .camera-choice { flex-basis: 64px; } .camera-volume { min-height: 44px; } .camera-note { margin-top: 3px; font-size: 12.5px; line-height: 1.05; } .camera-rec { top: 5px; left: 5px; padding: 3px 6px; font-size: 12.5px; } .camera-rec b { width: 12px; height: 12px; } }
.camera-menu.camera-phone .camera-panel { inset: 4% 3% 3%; }
.camera-menu.camera-phone .camera-head { align-items: center; gap: 6px; padding-bottom: 4px; }
.camera-menu.camera-phone .camera-head h2 { font-size: 22px; }
.camera-menu.camera-phone .camera-head p { margin-top: 3px; max-height: 27px; font-size: 12.5px; line-height: 1; letter-spacing: -.045em; }
.camera-menu.camera-phone .camera-ready { display: none; }
.camera-menu.camera-phone .camera-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding-top: 4px; overflow: visible; }
.camera-menu.camera-phone .camera-line { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; min-height: 44px; padding: 2px 4px; }
.camera-menu.camera-phone .camera-line-head { flex: 0 0 30%; min-height: 44px; }
.camera-menu.camera-phone .camera-line-title { font-size: 14px; line-height: 1; }
.camera-menu.camera-phone .camera-choices { flex: 1 1 60%; min-width: 0; margin-top: 0; gap: 3px; }
.camera-menu.camera-phone .camera-choice { flex: 1 1 54px; min-height: 44px; padding: 3px 4px; font-size: 12.5px; }
.camera-menu.camera-phone .camera-volume { flex: 1 1 60%; min-width: 0; min-height: 44px; margin-top: 0; }
.camera-menu.camera-phone .camera-way { flex: 1 1 60%; width: auto; min-height: 44px; padding: 3px 5px; font-size: 12.5px; }
.camera-menu.camera-phone .camera-line[data-line="setting-speed"], .camera-menu.camera-phone .camera-line[data-line="setting-motion"] { grid-column: span 3; }
.camera-menu.camera-phone .camera-line[data-line="setting-speed"] .camera-line-head, .camera-menu.camera-phone .camera-line[data-line="setting-motion"] .camera-line-head { flex-basis: 18%; }
.camera-menu.camera-phone .camera-line[data-line="setting-record"] { grid-column: span 2; }
.camera-menu.camera-phone .camera-line[data-kind="way"] .camera-line-head { flex-basis: 30%; }
.camera-menu.camera-phone .camera-note { flex-basis: 100%; margin: 1px 0 0; font-size: 12.5px; line-height: 1; }
.camera-menu.camera-phone .camera-line[data-line="setting-record"], .camera-menu.camera-phone .camera-line[data-line="way-to-title"] { z-index: 4; }
.camera-menu.camera-phone .camera-line[data-line="setting-record"] .camera-note, .camera-menu.camera-phone .camera-line[data-line="way-to-title"] .camera-note { max-height: 25px; overflow: hidden; padding: 2px 4px; background: ${PALETTE.ink}EE; border: 1px solid ${PALETTE.paper}66; }
.camera-menu.camera-phone .camera-rec { top: 4px; left: 150px; padding: 3px 6px; font-size: 12.5px; }
.camera-menu.camera-phone .camera-rec b { width: 12px; height: 12px; }

`;

export { CameraMenu };
