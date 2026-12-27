// The settings: a patch of sea floor over the foot of the page, and what lies in it (the frame made of the sea's own things,
// 2026-12-23). How loud is a snail in a groove, drawn along by the pointer, a finger or the keys, and as it is let go a blow
// of ours is heard; on and off is a clam that is open or shut; speed and motion are a crab and a star that stand at one of
// the places in a groove and are pressed there or drawn there. What there is to set, its words and the ways out are the
// shell's (ui/settings.ts `useSettings`); every control keeps the mark it has on the shell's own page.

import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { TEXT_ATTR, asText } from "../../../packages/shell/src/theme/text.ts";
import { PAN_Y } from "../../../packages/shell/src/theme/touch.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { Slider } from "../../../packages/shell/src/ui/Settings.tsx";
import type { SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { asleep, crab, open, shut, snail, star } from "../skin/bed.ts";
import { sand } from "../skin/sand.ts";
import { HOVER } from "./hover.ts";
import type { Shape } from "./shape.tsx";
import { SAND, STONE, STONE_LIT, crestOver, url } from "./stone.ts";

// ---- what lies there -----------------------------------------------------------------------------------------------------

/** Every setting by its thing: a clam, or who goes along its groove. */
const LIES = { sound: "clam", screen: "clam", labels: "clam", record: "clam", music: "snail", effects: "snail", speed: "crab", motion: "star", text: "crab", skin: "crab" } as const satisfies Record<SettingRow["id"], string>;
const ORDER = Object.keys(LIES);

/** Which of `n` places along a groove `wide` px long lies under a point `x` px along it: between two of them as it is drawn along. */
export const placeAt = (x: number, wide: number, n: number): number => Math.max(0, Math.min(n - 1, (x / wide) * n - 0.5));

/** The arrows go from one choice to the next, and take it. */
function arrows(e: KeyboardEvent<HTMLElement>): void {
  const by = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
  const at = all.indexOf(document.activeElement as HTMLElement);
  if (by === 0 || at < 0) return;
  e.preventDefault();
  e.stopPropagation();
  const to = all[Math.max(0, Math.min(all.length - 1, at + by))]!;
  if (to === all[at]) return;
  to.focus();
  to.click();
}

function Choices({ row }: { readonly row: SettingRow }) {
  return row.options.map((o) => (
    <TipButton key={o.v} words={{ title: `${row.title}: ${o.label.toLowerCase()}`, line: o.line }} role="radio" aria-checked={row.value === o.v} data-selected={row.value === o.v ? "true" : undefined} data-setting={`${row.id}-${o.v}`} onClick={() => row.pick(o.v)}>
      {o.label}
    </TipButton>
  ));
}

/** On or off: the clam itself is pressed too, for the one of the two that is not so. */
function Clam({ row }: { readonly row: SettingRow }) {
  return (
    <div role="radiogroup" aria-label={row.title} className="bed-clam" data-open={row.value === row.options[0]!.v ? "" : undefined} onKeyDown={arrows}>
      <Choices row={row} />
    </div>
  );
}

/** One of a few: who stands at its place in the groove goes where it is pressed, or is drawn along and stays at the nearest place. */
function Places({ row }: { readonly row: SettingRow }) {
  const n = row.options.length;
  const on = Math.max(0, row.options.findIndex((o) => o.v === row.value));
  const [held, setHeld] = useState<number | null>(null);
  const from = useRef<{ readonly id: number; readonly x: number; far: boolean } | null>(null);
  /** The click that comes after it was drawn along is no press on what lies under the pointer then. */
  const drawn = useRef(false);
  const under = (e: PointerEvent<HTMLElement>): number => {
    const r = e.currentTarget.getBoundingClientRect();
    return placeAt(e.clientX - r.left, r.width, n);
  };
  const grab = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      drawn.current = false;
      if (e.button === 0) from.current = { id: e.pointerId, x: e.clientX, far: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const f = from.current;
      if (f === null || f.id !== e.pointerId) return;
      if (!f.far && Math.abs(e.clientX - f.x) < 6) return;
      if (!f.far) e.currentTarget.setPointerCapture(e.pointerId);
      f.far = true;
      setHeld(under(e));
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const f = from.current;
      from.current = null;
      setHeld(null);
      if (f?.far !== true) return;
      drawn.current = true;
      const to = Math.round(under(e));
      if (to !== on) row.pick(row.options[to]!.v);
    },
    onPointerCancel: () => ((from.current = null), setHeld(null)),
    onClickCapture: (e: MouseEvent) => {
      if (drawn.current) e.stopPropagation();
      drawn.current = false;
    },
  };
  return (
    <div role="radiogroup" aria-label={row.title} className="bed-groove" data-who={LIES[row.id]} data-held={held === null ? undefined : ""} style={{ "--n": n, "--at": held ?? on } as CSSProperties} onKeyDown={arrows} {...grab}>
      <Choices row={row} />
    </div>
  );
}

/** A finger that rests on a snail before it draws it along asks for nothing to be said: what it opened so would take the next tap to shut. */
const noTip = (e: PointerEvent): void => void (e.pointerType !== "mouse" && e.stopPropagation());

/** How loud, from nothing to all of it: the snail is where the slider is, which lies over it unseen and is what is drawn, pressed and read. */
function Loud(props: { readonly row: SettingRow; readonly slides: NonNullable<SettingRow["slides"]>; readonly heard: boolean }) {
  const { row, slides } = props;
  const was = useRef(slides.at);
  const [back, setBack] = useState(false);
  // It looks where it goes.
  useEffect(() => {
    if (slides.at !== was.current) setBack(slides.at < was.current);
    was.current = slides.at;
  }, [slides.at]);
  return (
    <div className="bed-loud" data-back={back ? "" : undefined} data-asleep={props.heard ? undefined : ""} style={{ "--at": slides.at } as CSSProperties} onPointerDownCapture={noTip}>
      <i aria-hidden="true" className="bed-trail" />
      <i aria-hidden="true" className="bed-snail" />
      <Slider name={row.id} title={row.title} slides={slides} className="bed-slider" style={{ height: "var(--high)" }} />
      <span aria-hidden="true" className="bed-ends">
        <span>{row.options[0]!.label}</span>
        <span>{row.options.at(-1)!.label}</span>
      </span>
    </div>
  );
}

function Lies(props: { readonly row: SettingRow; readonly heard: boolean }) {
  const { row } = props;
  return (
    <section data-lies={row.id}>
      <Head row={row} />
      {row.slides !== undefined ? <Loud row={row} slides={row.slides} heard={props.heard} /> : LIES[row.id] === "clam" ? <Clam row={row} /> : <Places row={row} />}
      {row.id === "record" && row.note !== undefined && <p>{row.note}</p>}
    </section>
  );
}

/** A setting's name, and under the pointer what it does. What a record holds stands in words: it is asked of the player, not only told. */
function Head({ row }: { readonly row: SettingRow }) {
  const tip = useTip({ title: row.title, line: row.note ?? "" });
  return <h3 {...(row.note === undefined || row.id === "record" ? {} : tip)}>{row.title}</h3>;
}

/** A way out: a flat stone with its name on it, and the title's a word alone, as on the page a run ends on. */
function Stone({ way }: { readonly way: SettingWay }) {
  return (
    <span className="bed-way">
      <TipButton words={{ title: way.title, line: way.line }} data-control={way.id} onClick={way.go}>
        {way.id === "to-title" ? "Title" : way.title}
      </TipButton>
    </span>
  );
}

// ---- the page ------------------------------------------------------------------------------------------------------------

export function SeaBed({ box, model }: ViewProps<Shape>) {
  const store = useStore();
  const { rows, ways } = useSettings();
  const page = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    page.current?.focus();
    return () => focusQuietly(opener);
  }, []);
  const { settings } = model.shell;
  const still = levelOf(settings.motion) === "off";
  // It comes up once, as it is opened, and not again as motion is let on.
  const [comes] = useState(!still);
  const lies = [...rows].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  const lying = (clams: boolean) => lies.filter((row) => (LIES[row.id] === "clam") === clams).map((row) => <Lies key={row.id} row={row} heard={settings.sound} />);
  return (
    <div ref={page} tabIndex={-1} role="dialog" aria-label="Settings" data-region="drawer-settings" data-bed={box.form ?? "desk"} data-comes={comes ? "" : undefined} data-still={still ? "" : undefined}>
      <style>{SHEET}</style>
      <h2>Settings</h2>
      <TipButton className="bed-close" words={CLOSE_TIP} data-control="drawer-close" onClick={closes(() => store.openDrawer(null))} aria-label="Close">
        ✕
      </TipButton>
      <div ref={list} className="bed-list">
        <div className="bed-lies">
          <div className="bed-clams">{lying(true)}</div>
          <div className="bed-grooves">
            {lying(false)}
            <div className="bed-ways">{ways.map((way) => <Stone key={way.id} way={way} />)}</div>
          </div>
        </div>
      </div>
      <ScrollMore list={list} name="drawer-settings" foot />
    </div>
  );
}

// ---- how it is drawn -------------------------------------------------------------------------------------------------------

const RING = `outline: 3px solid var(--ink); outline-offset: -2px; box-shadow: 0 0 0 5px ${sand.lit};`;

/** `--who`: how wide the snail, the crab and the star are; `--high`: what of a groove is pressed; the clam is `--clam` wide. */
const SHEET = `
[data-bed] { position: absolute; inset: 0; z-index: var(--z-dialog); display: flex; flex-direction: column; box-sizing: border-box; color: var(--ink); outline: none; user-select: none; -webkit-user-select: none; ${SAND} --who: 62px; --high: 60px; --clam: 140px; --gap: 26px; --title: ${asText(20)}; --word: ${asText(17)}; --note: ${asText(16)}; }
[data-bed="desk"] { top: 136px; }
/* A low window has all of it too, with less sand between. */
@media (max-height: 860px) { [data-bed="desk"] { top: 112px; --clam: 104px; --gap: 12px; } :root[${TEXT_ATTR}="largest"] [data-bed="desk"] { top: 88px; --gap: 5px; } :root[${TEXT_ATTR}="largest"] [data-bed="desk"] .bed-lies p { line-height: 1.18; } }
[data-bed="phone"] { top: 26px; --who: 48px; --high: 46px; --clam: 66px; --title: ${asText(15)}; --word: ${asText(13)}; --note: ${asText(13)}; }
[data-bed][data-comes] { animation: bed-comes 300ms cubic-bezier(.2,.9,.3,1) backwards; }
@keyframes bed-comes { from { transform: translateY(46px); } }
[data-bed]::before { ${crestOver(96)} }
[data-bed="phone"]::before { height: 26px; }
[data-bed] > h2 { position: relative; flex: none; margin: -40px 0 0 72px; font-size: 34px; line-height: 40px; }
[data-bed="phone"] > h2 { margin: -4px 0 0 18px; font-size: 20px; line-height: 26px; }
[data-bed] button { color: var(--ink); background: none; border: none; box-shadow: none; font-family: var(--font-display); line-height: 1.15; }
[data-bed] button[data-selected="true"]:not(:focus-visible) { outline: none; }
[data-bed] button:focus-visible { ${RING} }

/* A stone: flat, dark, lit from above. */
[data-bed] :is(.bed-way button, .bed-close) { ${STONE} font-size: 20px; min-height: 52px; padding: 6px 26px 8px; transition: translate 90ms ease-out; }
[data-bed] :is(.bed-way button, .bed-close)${HOVER} { ${STONE_LIT} }
[data-bed] :is(.bed-way button, .bed-close):active { translate: 0 3px; }
[data-bed] :is(.bed-way button, .bed-close):focus-visible { ${RING} }
[data-bed] button.bed-close { position: absolute; z-index: 2; top: -36px; right: 40px; width: 54px; min-width: 0; display: grid; place-items: center; padding: 0 0 3px; border-radius: 50% 48% 52% 50% / 52% 50% 50% 48%; }
[data-bed="phone"] button.bed-close { top: -14px; right: 12px; width: 48px; min-height: 46px; }
[data-bed="phone"] .bed-way button { font-size: 15px; min-height: 44px; padding: 4px 16px 6px; }

.bed-list { flex: 1; min-height: 0; overflow: hidden auto; padding: 0 40px; }
[data-bed="phone"] .bed-list { padding: 0 16px; }
.bed-lies { display: grid; grid-template-columns: minmax(210px, 3fr) minmax(0, 5fr) minmax(0, 5fr); gap: var(--gap) 44px; max-width: 1280px; margin: 12px auto 0; padding-bottom: 16px; }
.bed-lies section { min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bed-lies h3 { font-size: var(--title); font-weight: 700; line-height: 1.2; text-align: center; }
.bed-lies p { margin: 0; font-size: var(--note); line-height: 1.3; text-align: center; text-wrap: balance; max-width: 400px; }
[data-bed] [role="radio"] { font-size: var(--word); letter-spacing: 0; border-radius: 10px; white-space: normal; }
[data-bed] [role="radio"][aria-checked="true"] { font-weight: 800; }
[data-bed] [data-scroll-more] { background: linear-gradient(transparent, ${sand.deep} 40%) !important; border-top: none !important; }
[data-bed] [data-control="scroll-more"] { color: var(--ink); background: none; border: none; }
[data-bed] [role="radio"]:not([aria-checked="true"])${HOVER} { background: color-mix(in srgb, ${sand.lit} 70%, transparent); }
.bed-ways { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; align-content: center; gap: 18px 26px; }
/* On a desk the clams lie in the first column, and each row of them is a row of the others too. */
[data-bed="desk"] .bed-lies { grid-auto-flow: row dense; }
[data-bed="desk"] :is(.bed-clams, .bed-grooves) { display: contents; }
[data-bed="desk"] .bed-clams > section { grid-column: 1; }
[data-bed="desk"] .bed-grooves > section { grid-column: 2; }
[data-bed="desk"] .bed-grooves > :is([data-lies="effects"], [data-lies="motion"]) { grid-column: 3; }
[data-bed="desk"] .bed-ways { grid-column: 3; }
/* A fourth clam lies in the last column, and the ways out beside what is said of a record: under it the page would have to be scrolled. */
[data-bed="desk"] .bed-clams > [data-lies="screen"] { grid-column: 3; grid-row: 3; }
[data-bed="desk"] .bed-clams > [data-lies="record"] { grid-row: 3 / span 2; }
[data-bed="desk"] .bed-lies:has([data-lies="screen"]) .bed-ways { grid-column: 2 / -1; grid-row: 4; }
.bed-way { display: flex; flex-direction: column; align-items: center; gap: 12px; }

/* A groove dug in the sand: who is in it stands over it. */
:is(.bed-groove, .bed-loud) { position: relative; width: 100%; touch-action: ${PAN_Y}; }
:is(.bed-groove, .bed-loud)::before { content: ""; position: absolute; top: calc(var(--high) * .66); height: calc(var(--high) * .33); border-radius: 10px; background: linear-gradient(${sand.deep}, ${sand.dug} 70%); border-bottom: 3px solid ${sand.lit}; box-shadow: inset 0 3px 0 rgba(27,65,53,.35); box-sizing: border-box; }
.bed-groove { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); cursor: pointer; }
.bed-groove::before { left: calc(50% / var(--n) - var(--who) * .56); right: calc(50% / var(--n) - var(--who) * .56); }
.bed-groove::after, .bed-snail { content: ""; position: absolute; z-index: 1; top: calc(var(--high) - var(--who) * .8 - 2px); width: var(--who); height: calc(var(--who) * .8); background: center / contain no-repeat; pointer-events: none; }
.bed-groove::after { left: calc((var(--at) + .5) * 100% / var(--n) - var(--who) / 2); transition: left 380ms cubic-bezier(.4,.1,.3,1); }
.bed-groove[data-held]::after { transition: none; scale: 1.1; }
.bed-groove[data-held] { cursor: grabbing; }
/* The one of the words is as large as they are. */
[data-lies="text"] .bed-groove::after { scale: calc(.78 + .22 * var(--at)); transform-origin: 50% 100%; transition: left 380ms cubic-bezier(.4,.1,.3,1), scale 380ms ease-out; }
.bed-groove[data-who="crab"]::after { background-image: ${url(crab)}; }
.bed-groove[data-who="star"]::after { background-image: ${url(star)}; }
.bed-groove [role="radio"] { position: relative; min-width: 0; min-height: 44px; padding: calc(var(--high) + 5px) 0 6px; display: flex; align-items: flex-start; justify-content: center; touch-action: ${PAN_Y}; }
.bed-groove [role="radio"]::before { content: ""; position: absolute; top: calc(var(--high) * .74); left: calc(50% - 5px); width: 10px; height: 10px; border-radius: 50%; background: ${sand.lit}; opacity: .8; }

.bed-loud::before { left: 0; right: 0; }
.bed-loud > i { left: calc(var(--at) * (100% - var(--who))); }
/* What it leaves behind it shines. */
.bed-loud > .bed-trail { position: absolute; left: 8px; top: calc(var(--high) * .76); height: calc(var(--high) * .1); width: calc(var(--at) * (100% - var(--who)) + var(--who) / 2 - 8px); border-radius: 9px; background: #f4f6de; opacity: .85; pointer-events: none; }
.bed-snail { background-image: ${url(snail)}; transition: scale 160ms ease-out; }
.bed-loud[data-back] .bed-snail { scale: -1 1; }
.bed-loud[data-asleep] .bed-snail { background-image: ${url(asleep)}; }
.bed-loud[data-asleep] .bed-trail { opacity: .3; }
[data-bed] .bed-slider { appearance: none; -webkit-appearance: none; position: relative; z-index: 2; background: none; border: none; outline: none; padding: 0; cursor: grab; touch-action: ${PAN_Y}; }
[data-bed] .bed-slider:active { cursor: grabbing; }
[data-bed] .bed-slider::-webkit-slider-runnable-track { height: 100%; background: none; border: none; }
[data-bed] .bed-slider::-webkit-slider-thumb { appearance: none; -webkit-appearance: none; width: var(--who); height: var(--high); margin: 0; background: none; border: none; box-shadow: none; }
[data-bed] .bed-slider::-moz-range-track { height: 100%; background: none; border: none; }
[data-bed] .bed-slider::-moz-range-thumb { width: var(--who); height: var(--high); background: none; border: none; box-shadow: none; }
.bed-loud:has(.bed-slider:focus-visible) .bed-snail { border-radius: 14px; outline: 3px solid var(--ink); outline-offset: 3px; box-shadow: 0 0 0 6px ${sand.lit}; }
.bed-ends { display: flex; justify-content: space-between; margin-top: 5px; padding: 0 calc(var(--who) * .2); font-family: var(--font-display); text-transform: uppercase; font-size: var(--word); line-height: 1.15; }

.bed-clam { position: relative; display: flex; justify-content: center; align-items: flex-end; gap: 4px; padding-top: calc(var(--clam) * .72); }
.bed-clam::before { content: ""; position: absolute; top: 0; left: calc(50% - var(--clam) / 2); width: var(--clam); height: calc(var(--clam) * .714); background: ${url(shut)} center / contain no-repeat; pointer-events: none; transform-origin: 50% 92%; transition: scale 140ms ease-out; animation: bed-shuts 220ms ease-out; }
.bed-clam[data-open]::before { background-image: ${url(open)}; animation: bed-opens 320ms cubic-bezier(.3,1.5,.5,1); }
.bed-clam:has(> [role="radio"]:not([aria-checked="true"])${HOVER})::before { scale: 1.06; }
@keyframes bed-opens { from { transform: scale(1.06, .66); } }
@keyframes bed-shuts { from { transform: scale(.98, 1.12); } 60% { transform: scale(1.04, .92); } }
/* It keeps its place as it is pressed: moved, it would take the clam that hangs on it (::after) out from under the pointer. */
[data-bed] .bed-clam [role="radio"] { position: static; transform: none; translate: none; scale: none; filter: none; will-change: auto; min-height: 40px; min-width: 64px; }
.bed-clam [role="radio"]:not([aria-checked="true"])::after { content: ""; position: absolute; top: 0; left: calc(50% - var(--clam) / 2); width: var(--clam); height: calc(var(--clam) * .73); cursor: pointer; }

[data-bed][data-still] :is(*, *::before, *::after) { transition: none !important; animation: none !important; }

/* On a phone the clams lie one under another at the left, each beside its two words. */
[data-bed="phone"] .bed-lies { grid-template-columns: 196px minmax(0, 1fr); gap: 0 26px; margin-top: 2px; padding-bottom: 8px; }
[data-bed="phone"] :is(.bed-clams, .bed-grooves) { display: grid; align-content: start; gap: 5px 24px; }
[data-bed="phone"] .bed-grooves { grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); padding-right: 14px; }
[data-bed="phone"] .bed-lies > * > section { gap: 0; }
[data-bed="phone"] .bed-lies p { line-height: 1.2; }
[data-bed="phone"] .bed-clam { padding: 0 0 0 calc(var(--clam) + 6px); }
[data-bed="phone"] .bed-clam::before, [data-bed="phone"] .bed-clam [role="radio"]::after { left: 0 !important; }
[data-bed="phone"] .bed-clam button[role="radio"] { min-height: 44px; min-width: 44px; }
[data-bed="phone"] .bed-ends { margin-top: 0; }
[data-bed="phone"] .bed-ways { gap: 8px 12px; }
`;
