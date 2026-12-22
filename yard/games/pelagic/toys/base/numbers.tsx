// The numbers on the water and what can be taken hold of there, with the look of the game's own (client/board/water.tsx,
// whose parts are tied to the engine's observation and its tooltips, so they are drawn again here): each creature's power
// and toughness, both lives as they are and as this turn leaves them, each strike, the food, and what a held play takes.

import type { CSSProperties, PointerEvent as ReactPointer, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { live, placed } from "../../client/board/live.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { along, letter } from "../../client/board/measure.ts";
import type { Pin } from "../../client/board/pins.ts";
import { restPins } from "../../client/board/pins.ts";
import { DOOM, LOSS, PLATE } from "../../client/board/skin-paint.ts";
import type { LaneWay } from "../../client/board/stand.ts";
import { fishSize, restOf } from "../../client/board/stand.ts";
import type { Board, Fish } from "../../client/board/board.ts";
import type { View } from "./board.ts";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import type { Table } from "./table.ts";

function Pinned(props: { readonly name: string; readonly at: Pin | undefined; readonly k: number; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  if (props.at === undefined) return null;
  return (
    <div ref={live.pin(props.name)} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", ...props.style, transform: placed(props.at, props.k) }}>
      {props.children}
    </div>
  );
}

const PILL: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", boxSizing: "border-box" };

export function Plate(props: { readonly fig: string; readonly p: Fish["plate"]; readonly hers: boolean; readonly size: number; readonly doomed: boolean; /** The power of each of its strikes, where there is more than one. */ readonly times?: readonly number[] | undefined; readonly children?: ReactNode }) {
  const { p, size } = props;
  const tone = (is: string): string => (is === "more" ? "var(--game-glow)" : is === "less" ? LOSS : "var(--paper)");
  // Strikes all of one power are so many times it; of several, each is said, as the sum they come to.
  const times = props.times ?? [];
  const each = times.some((n) => n !== times[0]) ? times : null;
  return (
    <span data-plate={props.fig} data-dies={props.doomed ? "" : undefined} className="display" style={{ ...PILL, position: "relative", height: Math.round(size * 1.46), padding: `0 ${Math.round(size * 0.46)}px`, gap: 1, borderRadius: size, fontSize: size, background: props.doomed ? DOOM : "var(--ink)", color: "var(--paper)", border: `2px solid ${props.doomed ? LOSS : props.hers ? "var(--line)" : "var(--game-hunt)"}` }}>
      {each === null ? <span style={{ color: tone(p.powerIs) }}>{times[0] ?? p.power}</span> : each.map((n, i) => <span key={i} data-each={n} style={{ color: tone(p.powerIs) }}>{i > 0 && <span aria-hidden="true" style={{ fontSize: Math.round(size * 0.8), color: "var(--paper)", opacity: 0.75 }}>+</span>}{n}</span>)}
      {each === null && times.length > 1 && <span data-times={times.length} style={{ fontSize: Math.round(size * 0.8), color: "var(--game-glow)" }}>×{times.length}</span>}
      <span aria-hidden="true">/</span>
      <span style={{ color: tone(p.toughnessIs) }}>{Math.max(0, p.toughness)}</span>
      {props.children}
    </span>
  );
}

/** A number on the water: a strike's, what is lost, what the hunt loses. */
export function Tag(props: { readonly size: number; readonly tone: "loss" | "hunt" | "strike" | "plain"; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const look: CSSProperties = props.tone === "loss" ? { background: LOSS, color: "var(--ink)", borderColor: "var(--ink)" } : props.tone === "hunt" ? { background: "var(--game-hunt)", color: "var(--ink)", borderColor: "var(--ink)" } : props.tone === "strike" ? PLATE.strike : { background: "var(--ink)", color: "var(--paper)", borderColor: "var(--line)" };
  return (
    <span className="display" style={{ ...PILL, height: Math.round(props.size * 1.42), minWidth: Math.round(props.size * 1.42), gap: 3, padding: `0 ${Math.round(props.size * 0.4)}px`, borderRadius: props.size, border: "2px solid", fontSize: props.size, ...look, ...props.style }}>
      {props.children}
    </span>
  );
}

function Life(props: { readonly fig: string; readonly at: Pt; readonly k: number; readonly now: number; readonly after: number; readonly most: number; readonly hers: boolean; readonly size: number }) {
  const { size, now, after, most } = props;
  const h = Math.round(size * 1.5);
  const w = Math.max(Math.round(320 * props.k), Math.round(size * 9.4));
  const col = props.hers ? "var(--game-hers)" : "var(--game-hunt)";
  const pct = (n: number): string => `${(100 * Math.max(0, Math.min(1, n / Math.max(1, most)))).toFixed(1)}%`;
  return (
    <div data-life={props.hers ? "maren" : "hunter"} data-now={now} data-after={after} style={{ position: "absolute", left: props.at.x * props.k - w / 2, top: props.at.y * props.k - h / 2, width: w, minHeight: h, display: "flex", alignItems: "center", gap: Math.round(size * 0.3), padding: `0 ${Math.round(size * 0.42)}px`, boxSizing: "border-box", background: "var(--ink)", color: "var(--paper)", border: `2px solid ${props.hers ? "var(--line)" : "var(--game-hunt)"}`, borderRadius: Math.round(h * 0.32) }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.24), fontSize: size, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", flex: "none", whiteSpace: "nowrap" }}>
        <span style={{ color: col, display: "inline-flex" }}><Glyph name="health" size={Math.round(size * 0.82)} /></span>
        <span>{now}</span>
        {after !== now && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.2), color: after < now ? LOSS : "var(--paper)" }}>
            <span aria-hidden="true" style={{ fontWeight: 600 }}>→</span>
            <span>{after}</span>
          </span>
        )}
      </span>
      <span aria-hidden="true" style={{ position: "relative", flex: "1 1 20px", minWidth: 20, height: Math.round(h * 0.42), borderRadius: 99, background: PLATE.bar, overflow: "hidden", border: `1.4px solid ${col}` }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(now), background: PLATE.going(col), opacity: 0.9, transition: "width .25s" }} />
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(Math.min(now, after)), background: col, transition: "width .25s", boxShadow: PLATE.shine }} />
      </span>
    </div>
  );
}

/** A strike's number at the foe that throws it: always the hunter's, a kin's where it is not the power on its plate. Cut, it says what it was and what is left. */
function LaneNumber(props: { readonly way: LaneWay; readonly k: number; readonly size: number; readonly board: Board }) {
  const { lane, way } = props.way;
  const { board } = props;
  if (lane.ref !== "h" || !lane.comes || (board.playing && live.scene?.past.struck.has(lane.foe) === true)) return null;
  const cut = lane.lands !== lane.amount;
  return (
    <span data-strike="hunter" style={{ position: "absolute", left: 0, top: 0, zIndex: 4, transform: placed(along(way, 46), props.k) }}>
      <Tag size={props.size} tone="strike" style={{ transition: "transform .16s", ...(cut ? { transform: "scale(1.16)" } : {}) }}>
        <span style={cut ? { textDecoration: "line-through", textDecorationThickness: 2, opacity: 0.6 } : {}}>{lane.amount}</span>
        {cut && <span style={{ marginLeft: 3, fontSize: "1.12em" }}>{lane.lands}</span>}
      </Tag>
    </span>
  );
}

/** How far a press moves before what it is on goes with it, in CSS px; how high a fish rides over a finger, in units. */
export const MOVED = 6;
const overFinger = (m: Measure): number => 56 / Math.max(0.4, m.k * 2);

export function Numbers(props: { readonly table: Table; readonly view: View; readonly rect: Rect; readonly measure: Measure }) {
  const { table: t, view, rect, measure: u } = props;
  const { board: b, hits } = view;
  const water = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  // The scene takes what the page draws, before the browser paints either.
  useLayoutEffect(() => {
    live.show(b, u, t.may);
    // A number never stands a frame where its animal is not.
    live.ride();
  });
  useLayoutEffect(() => () => live.leave(), []);

  const onWater = (e: { readonly clientX: number; readonly clientY: number }): Pt => {
    const r = water.current!.getBoundingClientRect();
    const m = latest.current.measure;
    return { x: ((e.clientX - r.left) / r.width) * m.W, y: ((e.clientY - r.top) / r.height) * m.H };
  };
  /** A fish dragged to where it is to act, as in the game (client/board/water.tsx `grab`). */
  const grab = (f: Fish) => (e: ReactPointer<HTMLElement>): void => {
    if (e.button !== 0 || !e.isPrimary || !t.resting || t.held !== null) return;
    t.finish();
    const touch = e.pointerType !== "mouse";
    const from = onWater(e);
    const a = live.scene?.actor(f.fig);
    if (a === undefined) return;
    const off = { x: a.x - from.x, y: a.y - from.y };
    const start = { x: e.clientX, y: e.clientY, at: performance.now() };
    let moved = false;
    live.take(f.id, { x: a.x, y: a.y }, { touch, stuck: false });
    const carry = (ev: PointerEvent): void => {
      const p = onWater(ev);
      const home = p.y > latest.current.measure.H + 4 && (t.toy.home?.(t.fight, f.id) ?? null) !== null ? f.id : null;
      if (home !== t.homing) {
        t.homing = home;
        t.tell();
      }
      const t0 = Math.min(1, (performance.now() - start.at) / 220);
      // A fish rides over the finger, and strikes run close: a finger on a strike's own shield means that shield.
      const on = !touch ? undefined : [...(live.scene?.places.values() ?? [])].filter((q) => q.order === "g" && q.ok && Math.hypot((p.x - q.cx) / (q.rx + 8), (p.y - q.cy) / (q.ry + 4)) < 1).sort((q, z) => Math.abs(p.y - q.cy) - Math.abs(p.y - z.cy))[0];
      if (on !== undefined && home === null) return void live.carry({ x: on.cx, y: on.cy });
      live.carry({ x: p.x + off.x * (1 - 0.6 * t0), y: p.y + off.y * (1 - 0.6 * t0) - (touch ? t0 * overFinger(latest.current.measure) : 0) });
      const h = live.scene?.hand;
      const own = h == null || home !== null ? undefined : t.toy.place?.(t, f.id, h);
      if (own !== undefined && h != null && (own.kind !== h.order.kind || own.guards !== h.order.guards)) {
        h.order = own;
        t.tell();
      }
      // On its way to her hand it does nothing else.
      if (home !== null && h != null && h.order.kind !== "w") {
        h.order = { kind: "w" };
        t.tell();
      }
    };
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId || (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < MOVED)) return;
      moved = true;
      carry(ev);
    };
    const stop = (): void => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", lost, true);
      window.removeEventListener("blur", lost);
    };
    const up = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      swallowReleaseClick();
      if (!moved) return void live.drop(true);
      carry(ev);
      if (t.homing !== null) {
        live.drop(true);
        return t.sendHome(f.id);
      }
      const d = live.drop();
      if (d !== null) t.order(d.fish, d.order);
    };
    const lost = (): void => {
      stop();
      t.homing = null;
      live.drop(true);
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", lost, true);
    window.addEventListener("blur", lost);
  };

  const rest = restOf(b, u, live.spots, live.scene?.hand?.id ?? null);
  const pins = restPins(b, u, rest);
  const k = u.k;
  const size = letter(u, 20, 13);
  const small = letter(u, 19, 12.5);
  const tap = u.phone ? 44 : 34;
  const { now, after, at: heap } = t.toy.food?.(t, view, u) ?? { ...b.food, at: undefined };
  const over = (f: Fish): number => t.toy.above?.(t, f.fig) ?? 0;
  // A fish held over the food covers it: its number stands clear of them, and before them.
  const fed = live.scene?.hand?.order.kind === "e";
  return (
    <div ref={water} data-region="water" data-verdict={b.verdict ?? undefined} style={{ ...at(rect), overflow: "hidden", pointerEvents: "none", touchAction: "none" }}>
      {b.fish.map((f) => {
        const q = fishSize(f);
        return (
          <Pinned key={f.id} name={`fig:${f.fig}`} at={pins.get(`fig:${f.fig}`)} k={k} style={{ zIndex: 2 }}>
            <button type="button" data-fish={f.name} data-id={f.id} data-order={f.order.kind} aria-label={`${f.name}, ${f.plate.power}/${f.plate.toughness}`} onPointerDown={grab(f)} onPointerEnter={(e) => e.pointerType === "mouse" && t.resting && t.held === null && live.hover(f.id)} onPointerLeave={(e) => e.pointerType === "mouse" && live.hover(null)} style={{ display: "block", minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", outline: "none", borderRadius: 24, pointerEvents: "auto", touchAction: "none", cursor: b.planning ? "grab" : "default", width: Math.max(tap, q.w * k), height: Math.max(tap, q.h * k) }}>
              {over(f) > 0 && <span style={{ position: "absolute", left: "8%", right: "8%", bottom: "100%", height: over(f) * k, borderRadius: 18 }} />}
            </button>
          </Pinned>
        );
      })}
      {[...rest.ways.values()].map((w) => <LaneNumber key={String(w.lane.ref)} way={w} k={k} size={size * 1.16} board={b} />)}
      <div style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: (heap?.x ?? u.food.x) + (fed ? 118 : 0), y: heap?.y ?? u.food.y + 19 }, k), zIndex: fed ? 9 : 3 }}>
        <Tag size={size} tone="plain">
          <span data-food={now}>{now}</span>
          {after !== now && <><span aria-hidden="true" style={{ fontWeight: 600, opacity: 0.8 }}>→</span><span>{after}</span></>}
        </Tag>
      </div>
      {[...b.kin, ...b.fish].map((x) => (
        <Pinned key={x.fig} name={`plate:${x.fig}`} at={pins.get(`plate:${x.fig}`)} k={k} style={{ zIndex: 3 }}>
          <Plate fig={x.fig} p={x.plate} hers={"order" in x} size={size} doomed={x.dies !== null} times={t.toy.times?.(t, x.fig)}>
            {(hits.get(x.fig) ?? 0) > 0 && !b.playing && <span style={{ position: "absolute", ...(u.phone ? { right: "calc(100% - 5px)", top: "50%", transform: "translateY(-50%)" } : { left: "50%", bottom: "calc(100% - 3px)", transform: "translateX(-50%)" }) }}><Tag size={small} tone="hunt">−{hits.get(x.fig)}</Tag></span>}
            {t.toy.tail?.(t, x.fig, view)}
          </Plate>
        </Pinned>
      ))}
      {b.hunter !== null && (hits.get(b.hunter.fig) ?? 0) > 0 && !b.playing && <span style={{ position: "absolute", left: 0, top: 0, zIndex: 4, transform: placed({ x: u.hunterBar.x + 60, y: u.hunterBar.y - 40 }, k) }}><Tag size={size * 1.1} tone="hunt">−{hits.get(b.hunter.fig)}</Tag></span>}
      <Life fig="hero" at={u.marenBar} k={k} now={b.maren.hp} after={b.maren.after} most={b.maren.max} hers size={letter(u, 27, 15)} />
      {b.hunter !== null && <Life fig={b.hunter.fig} at={u.hunterBar} k={k} now={b.hunter.hp} after={b.hunter.after} most={b.hunter.max} hers={false} size={letter(u, 27, 15)} />}
    </div>
  );
}
