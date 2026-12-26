// The last fight's own parts of the page (fight.tsx draws them): the window of everybody who got a present, one press on each a reset; what
// Krampus has with him, large: his list and its strokes on the cards of the hand, what is in his basket, his chain round the clock; and that clock.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EnemyView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { type LastSeen, type Thing, inBasket, lastClock, nameOf, onHisList, stillOut, thingIs, windowSays } from "../content/last.ts";
import { tokens } from "../content/foe.ts";
import { wholeIn } from "../content/signs.ts";
import { type Lit, PANE, lastIn, setRoof, windowsOf } from "./last.ts";
import { say } from "./audio.ts";
import { Clock, LimitStrip } from "./light.tsx";
import type { Placed } from "./stand.ts";
import type { Layout } from "./table.tsx";

const c = (name: string): string => `var(--game-${name})`;
export const CSS = `
.last-house { background: none !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; min-width: 0 !important; min-height: 0 !important; }
.last-house:enabled:hover svg, .last-house:enabled:focus-visible svg { transform: scale(1.18); }
@media (prefers-reduced-motion: no-preference) {
  .last-house svg { transition: transform 90ms ease-out; }
  .last-new { animation: last-new 260ms ease-out backwards; }
  .last-snap { animation: last-snap 420ms ease-in both; }
  .last-fall { animation: last-fall 1100ms ease-in both; }
}
@keyframes last-new { from { opacity: 0; transform: scale(2.2) rotate(40deg); } }
@keyframes last-fall { 0%, 45% { opacity: 1; transform: none; } 90% { opacity: 1; } 100% { opacity: 0; transform: translateY(340px) rotate(16deg); } }
@keyframes last-snap { 0% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(150deg) scale(.7); } }
`;

// ---- the windows ---------------------------------------------------------------------------------------------------------

/** A house in the dark and its window: lit, or with its light spent. The roof is bright on one that can be pressed: one a turn can. */
const House = ({ on, size, bright = on }: { readonly on: boolean; readonly size: number; readonly bright?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true" stroke={c("ink")} strokeLinejoin="round" style={{ display: "block", overflow: "visible" }}>
    <path d="M42 17V6h7v17" fill={c("night")} strokeWidth="2.6" /><path d="M9 28V58H51V28L30 9Z" fill={on ? c("room") : c("night")} strokeWidth="3" /><path d="M2 31L30 5L58 31L52 36L30 16L8 36Z" fill={bright ? c("ice") : c("mid")} strokeWidth="3" />
    <path d="M18 28H42V51H18Z" fill={on ? c("light") : c("room")} strokeWidth="3" />{on && <path d="M19.500 49.500V37L36 49.500Z" fill={c("light-pale")} stroke="none" />}<path d="M30 28V51M18 37H42" strokeWidth="2.6" />{!on && <path d="M18 28H42V51H18Z" fill="none" stroke={c("ice")} strokeWidth="1.6" />}
  </svg>
);

const at = ({ x, y, c: s }: Lit): CSSProperties => ({ position: "absolute", left: x, top: y, width: s, height: s });
function Window(props: { /** The fight has just begun and it is not on yet. */ readonly dark: boolean; readonly who: string; readonly at: Lit; readonly actionKey: ActionKey | null; readonly spent: boolean; readonly called: boolean; /** What a present gives. */ readonly full: number }) {
  const name = nameOf(props.who), tip = useTip({ title: name, line: windowSays(props.spent ? "spent" : props.called ? "called" : "lit", props.full) });
  if (props.dark) return <span aria-hidden="true" data-window="dark" style={at(props.at)}><House on={false} size={props.at.c} /></span>;
  if (props.spent) return <span {...tip} data-window="spent" role="img" aria-label={`${name} gave it back`} style={at(props.at)}><House on={false} size={props.at.c} /></span>;
  return <ActionButton actionKey={props.actionKey} className="last-house" tip={tip} label={`${name} gives it back`} attrs={{ "data-window": "lit" }} style={{ ...at(props.at), opacity: 1 }}><House on bright={!props.called} size={props.at.c} /></ActionButton>;
}

/**
 * As the last fight opens the windows go on one after another, and with each its present is in the sack: how many of the `n` are there by now. `plays`:
 * the fight begins now, and is not looked at in the middle; all of it at once where nothing moves. `dealt`: everybody is in and the hand is there.
 */
export function useComing(n: number, plays: boolean, dealt: boolean): number {
  const [k, setK] = useState(() => (plays ? 0 : n)), began = useRef(plays);
  // The page can be there before the fight is.
  useEffect(() => { if (plays && !began.current) { began.current = true; setK(0); } }, [plays]);
  const on = began.current ? Math.min(k, n) : n;
  useEffect(() => {
    if (on >= n || !dealt) return;
    const next = setTimeout(() => { setK(on + 1); say({ sound: "window.lit", gain: -6, rate: 0.9 + 0.35 * (on / Math.max(1, n - 1)) }); }, on === 0 ? 500 : Math.min(260, 2600 / n));
    return () => clearTimeout(next);
  }, [on, n, dealt]);
  return on;
}

/**
 * What he had with him while the bar it belonged to has just run out, for as long as it takes to fall; null else, and after an UNDO
 * (the Mac for the owner, 2026-12-25: what the first thing held is over with it, "and one sees it").
 */
function useFalling(last: LastSeen): LastSeen | null {
  const was = useRef<{ last: LastSeen; gone: LastSeen | null }>({ last, gone: null }), before = was.current.last, [, again] = useState(0);
  if (before.has[0] !== last.has[0]) was.current = { last, gone: last.bars?.put?.way === before.has[0] ? before : null };
  else was.current.last = last;
  const { gone } = was.current;
  useEffect(() => {
    if (gone === null) return;
    const over = setTimeout(() => { was.current.gone = null; again((n) => n + 1); }, 1150);
    return () => clearTimeout(over);
  }, [gone]);
  return gone;
}
const Falls = ({ x, y, children }: { readonly x: number; readonly y: number; readonly children: ReactNode }) => <div className="last-fall" aria-hidden="true" data-region="falls" style={{ position: "absolute", left: 0, top: 0, transformOrigin: `${x}px ${y}px`, pointerEvents: "none", zIndex: "var(--z-live)" }}>{children}</div>;

// ---- the list ------------------------------------------------------------------------------------------------------------

/** What is on his list stands on the card itself, wherever the hand shows it: a strip of his list on the upper edge of its picture, which the longest text leaves free. */
const struckOn = (names: readonly number[]): string => `${names.map((uid) => `[data-zone="hand"] [data-card-uid="${uid}"]::after`).join(", ")} { content: "×2"; position: absolute; right: -5px; top: 37px; padding: 0 8px 1px 23px; font: 800 23px/1 var(--font-display); color: ${c("red")}; background: linear-gradient(${c("grey")} 0 0) 7px 32% / 12px 2.5px no-repeat, linear-gradient(${c("grey")} 0 0) 7px 55% / 9px 2.5px no-repeat, linear-gradient(${c("grey")} 0 0) 7px 78% / 11px 2.5px no-repeat, ${c("snow")}; border: 2.5px solid ${c("ink")}; box-shadow: 3px 4px 0 ${c("ink")}; transform: rotate(-5deg); pointer-events: none; z-index: 3; }`;

function List({ last, name, box, phone, most, torn = false }: { /** Every name is struck off. */ readonly torn?: boolean; readonly last: LastSeen; readonly name: (uid: number) => string; readonly box: Rect; readonly phone: boolean; readonly most: number }) {
  const off = most < 8 ? [] : last.struck.slice(-3), on = last.names.slice(off.length - most), more = last.names.length - on.length, shown = [...off.map((uid) => ({ uid, struck: true })), ...on.map((uid) => ({ uid, struck: torn }))];
  const { title, line } = onHisList(last), tip = useTip({ title, line: phone && last.names.length > 0 ? `${line} ${last.names.map(name).join(", ")}.` : line });
  return (
    <div {...tip} data-region="his-list" style={{ position: "absolute", left: box.x, top: box.y, width: box.w, boxSizing: "border-box", padding: phone ? "2px 6px 5px" : "8px 12px 14px", background: c("snow"), color: c("ink"), border: `3px solid ${c("ink")}`, borderTopWidth: 6, boxShadow: `4px 5px 0 ${c("ink")}`, transform: "rotate(-1.4deg)" }}>
      <div className="display" style={{ display: "flex", justifyContent: "space-between", fontSize: phone ? 17 : 27, lineHeight: 1 }}><span>NAUGHTY</span><span style={{ color: c("red") }}>{torn ? 0 : last.names.length}</span></div>
      {more > 0 && !phone && <div style={{ fontSize: 14, lineHeight: "18px", color: c("mid") }}>and {more} before</div>}
      {shown.map((r) => <div key={r.uid} className="last-new" style={{ fontSize: phone ? 12 : 16, lineHeight: phone ? "15px" : "21px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", ...(r.struck ? { color: c("grey"), textDecoration: `line-through ${c("red")} 2.5px` } : {}) }}>{name(r.uid)}</div>)}
      {!phone && Array.from({ length: Math.max(0, 3 - shown.length) }, (_, i) => <i key={i} style={{ display: "block", width: `${74 - i * 16}%`, height: 3, margin: "9px 0", background: c("shade") }} />)}
    </div>
  );
}

// ---- the basket ----------------------------------------------------------------------------------------------------------

function InIt({ of, name, next, size }: { readonly of: Thing; readonly name: (uid: number) => string; readonly next: boolean; readonly size: number }) {
  const is = thingIs(of, name, next), tip = useTip(is), n = "limit" in of ? of.limit : 1;
  return (
    <span {...tip} role="img" aria-label={is.title} data-in-basket="" className="last-new" style={{ width: size, height: size, flex: "none" }}>
      <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true" stroke={c("ink")} strokeWidth="2.8" strokeLinejoin="round" style={{ display: "block", overflow: "visible" }}>
        {next && <rect x="-1" y="-1" width="32" height="32" fill={c("snow")} />}
        {"card" in of ? <><path d="M7 3H25V28H7Z" fill={c("snow")} /><path d="M10.500 7H21.500V16H10.500Z" fill={c("fir")} strokeWidth="1.6" /><path d="M10 20.500H22M10 24H19" strokeWidth="1.8" /></>
          : <>{Array.from({ length: n }, (_, i) => <path key={i} d={n === 1 ? "M9 4H21V26H9Z" : `M${3 + i * 13} 4h11v22h-11Z`} fill={c("light")} />)}<path d={n === 1 ? "M9 13H21M15 4V26" : "M3 13H27M8.500 4V26M21.500 4V26"} strokeWidth="1.8" /></>}
      </svg>
    </span>
  );
}
/** Beside him, the last thing in on top: what comes out next is the one in the white frame. */
function Heap({ last, name, x, foot, phone }: { readonly last: LastSeen; readonly name: (uid: number) => string; readonly x: number; readonly foot: number; readonly phone: boolean }) {
  const n = last.things.length, size = phone ? 15 : n > 18 ? 22 : 28, across = phone ? 6 : 6, left = stillOut(last), tip = useTip(inBasket(last));
  return (
    <div data-region="in-basket" style={{ position: "absolute", left: x, top: foot, transform: "translateY(-100%)", display: "flex", alignItems: "flex-end", gap: phone ? 4 : 8 }}>
      <div style={{ boxSizing: "content-box", display: "flex", flexWrap: "wrap-reverse", gap: phone ? 2 : 4, width: Math.min(across, Math.max(1, n)) * (size + (phone ? 2 : 4)), padding: 4, background: n === 0 ? "none" : c("ink") }}>{last.things.map((t, i) => <InIt key={`${i}${JSON.stringify(t)}`} of={t} name={name} next={i === n - 1 && left > 0} size={size} />)}</div>
      <span {...tip} role="img" aria-label={`${n} in the basket`} className="display" style={{ fontSize: phone ? 28 : 52, lineHeight: 0.85, color: c("snow"), WebkitTextStroke: `${phone ? 5 : 8}px ${c("ink")}`, paintOrder: "stroke" }}>{n}</span>
    </div>
  );
}

// ---- the clock he sits on ------------------------------------------------------------------------------------------------

const RING = 10;
/** So many links round the clock, the first under it, where nothing lies on it, and those just broken as they fly off. */
function Links({ n, r }: { readonly n: number; readonly r: number }) {
  const was = useRef({ n, before: n });
  if (was.current.n !== n) was.current = { n, before: was.current.n };
  const { before } = was.current, one = (i: number, key: string, cls: string): ReactNode => {
    const a = (i / Math.max(RING, n)) * 2 * Math.PI + Math.PI / 2, x = r * Math.cos(a), y = r * Math.sin(a);
    return <g key={key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><g className={cls} style={{ "--dx": `${(x * 0.9).toFixed(0)}px`, "--dy": `${(y * 0.9 + 26).toFixed(0)}px` } as CSSProperties}><g transform={`rotate(${((a * 180) / Math.PI + 90).toFixed(0)})`}><rect x={-r * 0.36} y={-r * 0.18} width={r * 0.72} height={r * 0.36} rx={r * 0.18} fill="none" stroke={c("ink")} strokeWidth={r * 0.26} /><rect x={-r * 0.36} y={-r * 0.18} width={r * 0.72} height={r * 0.36} rx={r * 0.18} fill="none" stroke={c("shade")} strokeWidth={r * 0.13} /></g></g></g>;
  };
  return <>{Array.from({ length: n }, (_, i) => one(i, `on${i}`, i >= before ? "last-new" : ""))}{Array.from({ length: Math.max(0, before - n) }, (_, i) => one(n + i, `off${n}-${i}`, "last-snap"))}</>;
}

/** In the row of the tokens, in place of the clock that resets them: with the chain round it, and what it gives the next three times. */
export function LastClock({ last, turn, resetsIn, h, phone, saves }: { readonly saves: boolean; readonly last: LastSeen; readonly turn: number; readonly resetsIn: number; readonly h: number; readonly phone: boolean }) {
  const [next, then, after] = last.gives, when = wholeIn(resetsIn), fell = useFalling(last), chain = last.has.includes("chain") || fell?.has[0] === "chain", size = h * (chain ? 0.98 : 0.94);
  const tip = useTip(lastClock(last, resetsIn, saves));
  const bar = <i aria-hidden="true" style={{ width: 3, height: h * (phone ? 0.44 : 0.56), flex: "none", background: c("mid") }} />;
  return (
    <span {...tip} data-region="last-clock" role="img" aria-label={`The clock resets ${when}: ${tokens(next)}, then ${then}, then ${after}`} className="row" style={{ gap: h * 0.2, alignItems: "center", flexWrap: "nowrap", color: c("snow"), ...(chain ? { marginLeft: h * 0.3 } : {}) }}>
      <span style={{ position: "relative", width: size, height: size, flex: "none", ...(chain ? { marginRight: h * 0.3 } : {}) }}>
        <Clock turn={turn} left={resetsIn} size={size} />
        {chain && <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}><Links n={last.links} r={size * 0.6} /></svg>}
      </span>
      {/* On the phone the menu begins where the windows would: the three numbers stand in one row under the words. */}
      {phone
        ? <span style={{ display: "grid", lineHeight: 1, whiteSpace: "nowrap" }}><span style={{ fontSize: 12, fontWeight: 600 }}>{when}</span><span className="display" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: h * 0.52, lineHeight: 0.95, color: c("ice") }}><span style={{ color: next === 0 ? c("snow") : c("light") }}>{next}</span>{bar}{then}{bar}{after}</span></span>
        : <>
          <span style={{ display: "grid", lineHeight: 1, whiteSpace: "nowrap" }}><span style={{ fontSize: Math.max(12, h * 0.29), fontWeight: 600 }}>{when} it gives</span><span className="display" style={{ display: "flex", alignItems: "center", gap: h * 0.12, fontSize: h * 0.56, lineHeight: 0.95, color: next === 0 ? c("snow") : c("light") }}>{next}<LimitStrip left={next} of={10} h={Math.max(9, h * 0.26)} style={{ padding: 0 }} /></span></span>
          <span className="display" style={{ display: "grid", gridAutoFlow: "column", alignItems: "center", gap: h * 0.16, fontSize: h * 0.5, lineHeight: 1, color: c("ice") }}>{bar}{then}{bar}{after}</span>
        </>}
    </span>
  );
}

// ---- all of it -----------------------------------------------------------------------------------------------------------

/** What stands on the page of the last fight besides what every fight has: under the plates and the signs, over the stage. */
export function LastParts(props: { /** So many of the windows are on by now (`useComing`). */ readonly lit: number; readonly o: Observation; readonly l: Layout; readonly enemies: readonly EnemyView[]; readonly mech: (payload: string) => ActionKey | null; readonly phone: boolean }) {
  const { o, l, enemies, mech, phone } = props, last = lastIn(o)!, placed = (e: EnemyView | undefined): Placed | undefined => l.figures.find((f) => f.id === `e${e?.uid}`);
  const him = placed(enemies.find((e) => e.enemy.startsWith("krampus_"))), basket = placed(enemies.find((e) => e.enemy === "basket")), hero = l.figures[0]!;
  const names = useMemo(() => new Map(o.run.deck.map((x) => [x.uid as unknown as number, x.name])), [o.run.deck]), name = (uid: number): string => names.get(uid) ?? "A card";
  const mid = him === undefined ? l.window.w * 0.76 : (him.whole ?? him.feet.x), wide = him === undefined ? 300 : him.height * 0.84, from = mid - wide / 2;
  const paper: Rect = phone ? { x: mid + wide / 2 - 2, y: hero.feet.y - 122, w: 96, h: 60 } : { x: mid + wide / 2 + 14, y: hero.feet.y - 344, w: 172, h: 260 };
  const lights = windowsOf(last.gave.length, { left: l.window.x + (phone ? 4 : 12), right: from + (phone ? 0 : 14), top: Math.max(l.window.y + (phone ? 4 : 68), hero.feet.y - (phone ? 999 : 396)), foot: hero.feet.y - (phone ? 28 : 152), hero, sack: l.sack, phone });
  const deer = o.run.relics.map((r) => `${r.relic}`).filter((r) => ["haiku", "sonnet", "opus", "fable"].includes(r));
  useEffect(() => setRoof({ lights: lights.map((w) => ({ x: w.x + w.c * PANE.x, y: w.y + w.c * PANE.y })), deer }));
  const fell = useFalling(last), heap = { x: mid + wide / 2 + (phone ? 6 : 18), foot: hero.feet.y - (phone ? 64 : 190) };
  return (
    <>
      {fell?.has[0] === "list" && <Falls x={paper.x + paper.w / 2} y={paper.y + 60}><List torn last={fell} name={name} box={paper} phone={phone} most={phone ? 2 : 8} /></Falls>}
      {fell?.has[0] === "basket" && <Falls x={heap.x + 60} y={heap.foot}><Heap last={fell} name={name} {...heap} phone={phone} /></Falls>}
      <style>{CSS}{last.names.length > 0 ? struckOn(last.names) : ""}</style>
      {last.gave.map((id, i) => lights[i] !== undefined && <Window key={id} who={id} at={lights[i]} actionKey={mech(`light:${id}`)} dark={i >= props.lit} spent={last.back.includes(id)} called={last.called} full={last.full} />)}
      {last.has.includes("list") && <List last={last} name={name} box={paper} phone={phone} most={phone ? 2 : last.has.includes("basket") ? 4 : 8} />}
      {basket !== undefined && <Heap last={last} name={name} x={mid + wide / 2 + (phone ? 6 : 18)} foot={basket.feet.y - (last.has.includes("list") ? (phone ? 4 : 24) : phone ? 64 : 190)} phone={phone} />}
    </>
  );
}
