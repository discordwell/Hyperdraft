// The last fight's own parts of the page (fight.tsx draws them): the tokens that come in as it opens, from everybody who got a present; what Krampus
// has with him, large: his list and its strokes on the cards of the hand, what is in his basket, his chain round the clock; and that clock.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EnemyView, Observation } from "../../../packages/core/src/index.ts";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { type LeftOver, isDeer } from "../content/things.ts";
import { DEERS } from "../content/relics.ts";
import { type LastSeen, type Thing, inBasket, lastClock, onHisList, stillOut, thingIs } from "../content/last.ts";
import { tokens } from "../content/foe.ts";
import { wholeIn } from "../content/signs.ts";
import { lastIn, setRoof } from "./last.ts";
import { LIMIT } from "../content/night.ts";
import { say } from "./audio.ts";
import { Clock, LimitStrip } from "./light.tsx";
import { lights } from "./music/heard.ts";
import type { Placed } from "./stand.ts";
import type { Layout } from "./table.tsx";

const c = (name: string): string => `var(--game-${name})`;
export const CSS = `
@media (prefers-reduced-motion: no-preference) {
  .last-new { animation: last-new 260ms ease-out backwards; }
  .last-snap { animation: last-snap 420ms ease-in both; }
  .last-fall { animation: last-fall 1100ms ease-in both; }
}
@keyframes last-token { 0% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.5); } 18% { opacity: 1; transform: translate(var(--dx), calc(var(--dy) - 14px)) scale(1); } 92% { opacity: 1; } 100% { opacity: 0; transform: none; } }
@keyframes last-new { from { opacity: 0; transform: scale(2.2) rotate(40deg); } }
@keyframes last-fall { 0%, 45% { opacity: 1; transform: none; } 90% { opacity: 1; } 100% { opacity: 0; transform: translateY(340px) rotate(16deg); } }
@keyframes last-snap { 0% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(150deg) scale(.7); } }
`;

// ---- the tokens ----------------------------------------------------------------------------------------------------------

/** One comes in every so many ms, the first after `FIRST`; how long each is on its way. */
const FIRST = 350, FLIES = 620, every = (n: number): number => Math.min(230, 2400 / n);

/**
 * As the last fight opens everybody who got a present sends a token: how many of the `n` are in by now. `plays`: the fight begins now, and is not
 * looked at in the middle; all of it at once where nothing moves. `dealt`: Krampus stands there and the turn has begun.
 */
export function useComing(n: number, plays: boolean, dealt: boolean): number {
  const [k, setK] = useState(() => (plays ? 0 : n)), began = useRef(plays);
  // The page can be there before the fight is.
  useEffect(() => { if (plays && !began.current) { began.current = true; setK(0); } }, [plays]);
  const on = began.current ? Math.min(k, n) : n;
  useEffect(() => {
    if (on >= n || !dealt) return;
    const next = setTimeout(() => { setK(on + 1); for (const s of lights(LIMIT + on, LIMIT + on + 1)) say(s); }, on === 0 ? FIRST + FLIES : every(n));
    return () => clearTimeout(next);
  }, [on, n, dealt]);
  return on;
}
/** The `n` of them on their way, each from its own place in the valley, `from`, to where the tokens are counted. */
export const Tokens = ({ n, from, to, size }: { readonly n: number; readonly from: Rect; readonly to: Point; readonly size: number }) => (
  <div aria-hidden="true" data-region="sent-tokens" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-live)" }}>
    {Array.from({ length: n }, (_, i) => {
      // By the golden section: they come from all over the valley, no two from one place.
      const x = from.x + from.w * ((i * 0.618 + 0.31) % 1), y = from.y + from.h * ((i * 0.382 + 0.5) % 1);
      return <i key={i} style={{ position: "absolute", left: to.x - size / 2, top: to.y - size / 2, width: size, height: size, boxSizing: "border-box", borderRadius: "50%", background: c("light"), border: `${Math.max(2, size / 9)}px solid ${c("ink")}`, boxShadow: `inset 0 0 0 ${size / 8}px ${c("light")}, inset 0 0 0 ${size / 5}px ${c("light-dark")}`, "--dx": `${(x - to.x).toFixed(0)}px`, "--dy": `${(y - to.y).toFixed(0)}px`, animation: `last-token ${FLIES}ms ${(FIRST + i * every(n)).toFixed(0)}ms ease-in both` } as CSSProperties} />;
    })}
  </div>
);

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
      <div className="display" style={{ display: "flex", justifyContent: "space-between", fontSize: phone ? 17 : 27, lineHeight: 1 }}><span>HIS LIST</span><span style={{ color: c("red") }}>{torn ? 0 : last.names.length}</span></div>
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
          : Array.from({ length: n }, (_, i) => <g key={i}><circle cx={n === 1 ? 15 : 9.5 + i * 11} cy={n === 1 ? 15 : 11 + i * 8} r={n === 1 ? 11 : 8.5} fill={c("light")} /><circle cx={n === 1 ? 15 : 9.5 + i * 11} cy={n === 1 ? 15 : 11 + i * 8} r={n === 1 ? 6.5 : 4.8} fill="none" stroke={c("light-dark")} strokeWidth="2" /></g>)}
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
export function LastClock({ last, turn, resetsIn, h, phone, over }: { readonly over: LeftOver; readonly last: LastSeen; readonly turn: number; readonly resetsIn: number; readonly h: number; readonly phone: boolean }) {
  const [next, then, after] = last.gives, when = wholeIn(resetsIn), fell = useFalling(last), chain = last.has.includes("chain") || fell?.has[0] === "chain", size = h * (chain ? 0.98 : 0.94);
  const tip = useTip(lastClock(last, resetsIn, over));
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
          <span style={{ display: "grid", lineHeight: 1, whiteSpace: "nowrap" }}><span style={{ fontSize: Math.max(12, h * 0.29), fontWeight: 600 }}>{over === "kept" ? "no refill, left" : `${when} it gives`}</span><span className="display" style={{ display: "flex", alignItems: "center", gap: h * 0.12, fontSize: h * 0.56, lineHeight: 0.95, color: next === 0 ? c("snow") : c("light") }}>{next}<LimitStrip left={next} of={10} h={Math.max(9, h * 0.26)} style={{ padding: 0 }} /></span></span>
          <span className="display" style={{ display: "grid", gridAutoFlow: "column", alignItems: "center", gap: h * 0.16, fontSize: h * 0.5, lineHeight: 1, color: c("ice") }}>{bar}{then}{bar}{after}</span>
        </>}
    </span>
  );
}

// ---- all of it -----------------------------------------------------------------------------------------------------------

/** What stands on the page of the last fight besides what every fight has: under the plates and the signs, over the stage. */
export function LastParts(props: { readonly o: Observation; readonly l: Layout; readonly enemies: readonly EnemyView[]; readonly phone: boolean }) {
  const { o, l, enemies, phone } = props, last = lastIn(o)!, placed = (e: EnemyView | undefined): Placed | undefined => l.figures.find((f) => f.id === `e${e?.uid}`);
  const him = placed(enemies.find((e) => e.enemy.startsWith("krampus_"))), basket = placed(enemies.find((e) => e.enemy === "basket")), hero = l.figures[0]!;
  const names = useMemo(() => new Map(o.run.deck.map((x) => [x.uid as unknown as number, x.name])), [o.run.deck]), name = (uid: number): string => names.get(uid) ?? "A card";
  const mid = him === undefined ? l.window.w * 0.76 : (him.whole ?? him.feet.x), wide = him === undefined ? 300 : him.height * 0.84;
  const paper: Rect = phone ? { x: mid + wide / 2 - 2, y: hero.feet.y - 122, w: 96, h: 60 } : { x: mid + wide / 2 + 14, y: hero.feet.y - 344, w: 172, h: 260 };
  const deer = DEERS.filter((d) => o.run.relics.some((r) => isDeer(r.relic, d)));
  useEffect(() => setRoof({ deer }));
  const fell = useFalling(last), heap = { x: mid + wide / 2 + (phone ? 6 : 18), foot: hero.feet.y - (phone ? 64 : 190) };
  return (
    <>
      {fell?.has[0] === "list" && <Falls x={paper.x + paper.w / 2} y={paper.y + 60}><List torn last={fell} name={name} box={paper} phone={phone} most={phone ? 2 : 8} /></Falls>}
      {fell?.has[0] === "basket" && <Falls x={heap.x + 60} y={heap.foot}><Heap last={fell} name={name} {...heap} phone={phone} /></Falls>}
      <style>{CSS}{last.names.length > 0 ? struckOn(last.names) : ""}</style>
      {last.has.includes("list") && <List last={last} name={name} box={paper} phone={phone} most={phone ? 2 : last.has.includes("basket") ? 4 : 8} />}
      {basket !== undefined && <Heap last={last} name={name} x={mid + wide / 2 + (phone ? 6 : 18)} foot={basket.feet.y - (last.has.includes("list") ? (phone ? 4 : 24) : phone ? 64 : 190)} phone={phone} />}
    </>
  );
}
