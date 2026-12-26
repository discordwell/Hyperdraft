// The battle over the city on the board (the owner's rules, 2026-12-26): the forty lights and what they are as this turn ends, her Swarmers, who are sent by a drag or by two presses,
// how many of them go to each thing, and which loose ships put lights out. It lies over the board, in the window's own pixels, and asks the rules for every number.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../look/icon.tsx";
import { HER, WHOLE } from "../../rules/siege.ts";
import { inked } from "../../look/dress.ts";
import { cloth } from "../ink/cloth.ts";
import { square, tellsLights, useSlip } from "../ink/forty.tsx";
import { BATTLE } from "../words.ts";
import { rules } from "./rules.ts";
import { known, learnt } from "./teach.ts";
import { lateAs } from "./late.ts";
import { type Fight, foeOf, isWound } from "./seam.ts";
import type { Stage } from "./stage.ts";

export const SWARM_CSS = `
.hfs { position: fixed; inset: 0; z-index: 3; pointer-events: none; font: 700 17px/1.15 "Averia Serif", serif; color: #fbf1e4; transition: opacity .25s; } .hfs[data-busy="true"] { opacity: .55; } /* Her parts and the chart lie over the fight, and over what is said in it. */ :root:has(.hf-opens) .hfs { visibility: hidden; }
.hfs-city { position: absolute; display: grid; gap: 5px; justify-items: end; text-shadow: 0 1px 3px #0d0310; } .hfs-city > * { pointer-events: auto; }
.hfs-lights { display: flex; align-items: center; gap: 10px; padding: 6px 9px; border-radius: 9px; background: rgb(13 3 16 / .8); }
.hfs-grid { display: grid; grid-template-columns: repeat(10, var(--q)); gap: 2px; } .hfs-grid i { width: var(--q); height: var(--q); box-sizing: border-box; background: #574a5e; transition: background .4s; }
.hfs-grid i[data-is="lit"] { background: #ffd98f; } .hfs-grid i[data-is="black"] { background: #050308; border: 1px solid #cdb3b4; }
.hfs-grid i[data-will="on"] { background: #b98a4c; box-shadow: inset 0 0 0 1.5px #ffe6a3; } .hfs-grid i[data-will="out"] { background: #6b5560; box-shadow: inset 0 0 0 1.5px #ff9384; } .hfs-grid i[data-will="black"] { background: #2a1720; box-shadow: inset 0 0 0 1.5px #ff9384; }
.hfs-count { display: grid; justify-items: start; min-width: 52px; font-size: 25px; } .hfs-count small { font-size: 16px; color: #a9ecc6; } .hfs-count small[data-way="down"] { color: #ff9f90; }
.hfs-chip { display: flex; align-items: center; gap: 8px; padding: 6px 13px 7px 10px; border: 0; border-radius: 9px; background: #f4dcae; color: #22141c; font: 700 18px/1.1 "Averia Serif", serif; cursor: grab; touch-action: none; text-transform: none; letter-spacing: 0; box-shadow: 0 2px 9px rgb(13 3 16 / .6); }
.hfs-chip b { font-size: 25px; } .hfs-chip[data-on="true"] { background: #fff6df; box-shadow: 0 0 0 3px #a9ecc6; } .hfs-chip[data-theirs="true"] { background: #1a0b12; color: #ffb3a5; box-shadow: 0 0 0 1.5px #ff9384; cursor: default; } .hfs-chip:disabled { cursor: default; }
.hfs-tag { position: absolute; translate: -50% -50%; display: flex; align-items: center; gap: 3px; padding: 2px 8px 2px 5px; border-radius: 8px; background: #f4dcae; color: #22141c; font-size: 18px; white-space: nowrap; box-shadow: 0 1px 6px rgb(13 3 16 / .65); }
.hfs-tag[data-of="out"] { background: rgb(13 3 16 / .88); color: #ff9f90; } .hfs-tag[data-of="out"] .hf-icon { color: #ffd98f; }
.hfs-tag[data-of="says"] { background: #efe6e8; color: #1c0e1f; font: 700 19px/1.2 "Averia Sans", sans-serif; padding: 4px 12px 5px; border-radius: 12px; }
.hfs-tag[data-of="ready"] { gap: 7px; padding: 3px 11px 5px; background: rgb(13 3 16 / .92); color: #fbf1e4; box-shadow: 0 0 0 1.5px #ff9384; } .hfs-tag[data-of="ready"] small { font-size: .88em; color: #cdb3b4; } .hfs-tag[data-of="ready"] b { padding: 0 7px 1px; border-radius: 6px; background: #a9ecc6; color: #12261b; }
.hfs-tag[data-of="record"] { background: rgb(13 3 16 / .8); color: #efe6e8; font: 400 16px/1.2 "Averia Sans", sans-serif; padding: 1px 8px 2px; }
.hfs-ring { position: absolute; translate: -50% -50%; box-sizing: border-box; border: 3px solid rgb(255 226 190 / .85); border-radius: 50%; background: rgb(255 226 190 / .1); color: #fbf1e4; font: inherit; padding: 0; pointer-events: auto; cursor: pointer; text-shadow: 0 1px 4px #0d0310; }
.hfs-ring[data-hot="true"] { border-color: #a9ecc6; background: rgb(169 236 198 / .22); } .hfs-ring[data-is="her"] { border-radius: 14px; }
.hfs-says { max-width: 330px; padding: 7px 11px 8px; border-radius: 9px; background: rgb(13 3 16 / .9); font: 400 16px/1.28 "Averia Sans", sans-serif; text-align: right; }
.hfs[data-form="phone"] { font-size: 14px; } .hfs[data-form="phone"] .hfs-lights { padding: 3px 6px; gap: 6px; } .hfs[data-form="phone"] .hfs-count { font-size: 17px; min-width: 36px; } .hfs[data-form="phone"] .hfs-count small { font-size: 12.5px; }
.hfs[data-form="phone"] .hfs-chip { font-size: 14px; padding: 7px 10px; gap: 5px; } .hfs[data-form="phone"] .hfs-chip b { font-size: 18px; } .hfs[data-form="phone"] .hfs-tag { font-size: 14px; padding: 1px 6px 1px 4px; } .hfs[data-form="phone"] .hfs-says { font-size: 13px; max-width: 220px; padding: 4px 8px; }
`;

type Spot = { readonly x: number; readonly y: number; readonly r: number };
/** Where the things are now: asked anew for every frame, for ships sway and are pulled about. */
function useSpots(stage: () => Stage | null, ids: readonly string[]): ReadonlyMap<string, Spot> {
  const [at, set] = useState<ReadonlyMap<string, Spot>>(new Map()), key = ids.join();
  useEffect(() => {
    let frame = 0, was = "";
    const look = (): void => {
      const it = stage(), all = new Map(ids.flatMap((id) => { const p = it?.spotOf(id) ?? null; return p === null ? [] : [[id, p] as const]; })), says = [...all].map(([id, p]) => `${id} ${Math.round(p.x)} ${Math.round(p.y)} ${Math.round(p.r)}`).join();
      if (says !== was) { was = says; set(all); }
      frame = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return at;
}

const inSlot = (slot: HTMLElement | null, what: ReactNode): ReactNode => (slot === null ? (inked ? null : what) : createPortal(<span className="hfs-in">{what}</span>, slot));
/** `busy`: a turn plays, and nothing can be sent. */
export function Swarm({ fight, legal, stage, phone, busy, act }: { readonly fight: Fight; readonly legal: ReadonlySet<string>; readonly stage: () => Stage | null; readonly phone: boolean; readonly busy: boolean; readonly act: (key: string) => void }): ReactNode {
  /** They are taken up: by a press, or by a drag that has a place in the window. */
  const [up, take] = useState(false), [drag, drags] = useState<{ readonly x: number; readonly y: number } | null>(null), [hot, heats] = useState<string | null>(null), from = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const ready = useMemo(() => rules.readies(fight), [fight]), battle = rules.battle(fight), to = useMemo(() => [...legal].flatMap((key) => (key.startsWith("swarm:") ? [key.slice(6)] : [])), [legal]), can = to.length > 0 && !busy;
  /** The board as it would be with them sent to what is pointed at. */
  const tried = useMemo(() => (hot === null || !to.includes(hot) ? null : rules.battle(rules.tries(fight, `swarm:${hot}`).state)), [fight, hot, to]), shown = tried ?? battle;
  /** Whoever knows the game of before finds Swarmers and squares here for the first time: who they are is said in the first turn, and what the lights do in the second, once and never again. */
  const [first, tells] = useState<"who" | "city" | null>(null), mineNow = (battle?.n ?? 0) > 0;
  useEffect(() => { const what = !mineNow ? null : !known("swarmers") ? "who" : !known("lights of the city") ? "city" : null; if (what !== null) learnt(what === "who" ? "swarmers" : "lights of the city"); tells(what); }, [fight.turn, mineNow]);
  const drop = (): void => { take(false); drags(null); heats(null); from.current = null; };
  useEffect(() => drop(), [fight.turn, busy]);
  useEffect(() => {
    if (!up) return;
    const key = (e: KeyboardEvent): void => { if (e.key === "Escape") { drop(); e.stopImmediatePropagation(); } }, away = (e: PointerEvent): void => { if (!(e.target instanceof Element && e.target.closest(".hfs, .hfs-in") !== null)) { drop(); e.stopImmediatePropagation(); e.preventDefault(); } };
    addEventListener("keydown", key, true); addEventListener("pointerdown", away, true);
    return () => { removeEventListener("keydown", key, true); removeEventListener("pointerdown", away, true); };
  }, [up]);
  /** Whoever comes back, and what it did the last time. */
  const back = [...fight.foes.flatMap((f) => (f.memo?.["blood"] === undefined ? [] : [{ id: f.id, says: BATTLE.record(typeof f.memo["turns"] === "number" ? f.memo["turns"] : null, Number(f.memo["blood"])) }])), ...(fight.comes ?? []).flatMap((x) => (x.blood === undefined ? [] : [{ id: lateAs(x.slot), says: BATTLE.record(x.turns ?? null, x.blood) }]))].filter((q) => q.says !== "");
  const at = useSpots(stage, [...fight.foes.map((f) => f.id), ...back.map((q) => q.id), ...fight.wounds.map((_, r) => `w${r}`), HER, "city"]), city = at.get("city");
  /** What is pointed at of the panel itself: it says what that is, under it. */
  const [asks, ask] = useState<"lights" | "who" | null>(null), asked = (what: "lights" | "who") => ({ onPointerEnter: () => ask(what), onPointerLeave: () => ask(null) });
  useLayoutEffect(() => { if (document.getElementById("hfs-css") === null) document.head.append(Object.assign(document.createElement("style"), { id: "hfs-css", textContent: cloth(SWARM_CSS) })); }, []);
  // In ink the strip says the lights, and the slip of the Swarmers lies in it (`ink/forty.tsx`).
  const lit = shown?.lights, line = lit === undefined ? "" : lit.grows > 0 ? BATTLE.grows(lit.grows, lit.out) : lit.grows < 0 ? BATTLE.blackens(-lit.grows) : BATTLE.still;
  useEffect(() => { if (inked) tellsLights(lit === undefined ? null : { left: lit.left, line: `${line} ${BATTLE.lights}` }); }, [lit?.left, line]);
  useEffect(() => () => tellsLights(null), []);
  const slot = useSlip();
  if (battle === null || shown === null || city === undefined) return null;
  /** What of those they can go to is under the pointer. */
  const under = (x: number, y: number): string | null => [...to, battle.aim].flatMap((id) => { const p = at.get(id); return p === undefined ? [] : [{ id, far: Math.hypot(p.x - x, p.y - y) - Math.max(p.r, 30) }]; }).filter((q) => q.far < 12).sort((a, b) => a.far - b.far)[0]?.id ?? (stage()?.isOnHer({ x, y }) === true && to.includes(HER) ? HER : null);
  const send = (id: string | null): void => { drop(); if (id !== null && to.includes(id)) act(`swarm:${id}`); };
  const { was, left } = shown.lights, q = phone ? 8 : 12, mine = battle.n > 0, name = (id: string): string => (id === HER ? BATTLE.you : isWound(id) ? "wound" : rules.who(foeOf(fight, id)?.kind ?? ""));
  const aims = (id: string): string => (id === HER ? BATTLE.her : isWound(id) ? BATTLE.wound : BATTLE.ship), theirs = BATTLE.theirs.line(-battle.n);
  const tag = (id: string, p: Spot): CSSProperties => (id === HER ? { left: p.x, top: p.y } : isWound(id) ? { left: p.x + (phone ? 24 : 40), top: p.y - (phone ? 12 : 20) } : { left: p.x - 0.62 * p.r, top: p.y + 0.66 * p.r });
  const says = up ? (hot === null ? BATTLE.who.line : aims(hot)) : asks === "lights" ? `${line} ${BATTLE.lights}` : asks === "who" ? (mine ? `${BATTLE.who.line} ${aims(battle.aim)}` : theirs) : battle.n < 0 && !phone ? theirs : battle.n === 0 && !phone ? BATTLE.none : first === "who" ? BATTLE.who.line : first === "city" ? BATTLE.city : null;
  return createPortal(
    <div className="hfs" data-form={phone ? "phone" : "desk"} data-busy={busy}>
      <div className="hfs-city" style={{ right: phone ? 6 : 14, top: city.y, "--q": `${q}px` } as CSSProperties}>
        {!inked && <div className="hfs-lights" {...asked("lights")} data-control="city-lights">
          <span className="hfs-count">{was < 0 ? `${-was} black` : was}<small data-way={left < was ? "down" : "up"}>{left === was ? "stays" : `→ ${left < 0 ? `${-left} black` : left}`}</small></span>
          <span className="hfs-grid">{Array.from({ length: WHOLE }, (_, i) => { const { is, will } = square(i, was, left); return <i key={i} data-is={is} data-will={will ?? undefined} />; })}</span>
        </div>}
        {inSlot(slot, mine ? (
          <button type="button" className="hfs-chip" {...asked("who")} data-control="swarmers" data-on={up} disabled={!can}
            onPointerDown={(e) => { if (!can || e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY }; }}
            onPointerMove={(e) => { const f = from.current; if (f === null || (drag === null && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 8)) return; take(true); drags({ x: e.clientX, y: e.clientY }); heats(under(e.clientX, e.clientY)); }}
            onPointerUp={(e) => { if (from.current === null) return; from.current = null; if (drag !== null) send(under(e.clientX, e.clientY)); else if (up) drop(); else take(true); }}
            onPointerCancel={drop} onKeyDown={(e) => { if (can && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); take(!up); } }}>
            <Icon id="swarm" size={phone ? 18 : 24} /><b>{battle.n}</b>{BATTLE.swarmers(battle.n)}
          </button>
        ) : battle.n === 0 ? null : <span className="hfs-chip" data-theirs="true" data-control="their-swarmers" {...asked("who")}><Icon id="swarm" size={phone ? 18 : 24} />{BATTLE.theirs.title}<b>{-battle.n}</b></span>)}
        {says !== null && <p className="hfs-says">{says}</p>}
      </div>
      {[...shown.at].map(([id, n]) => { const p = at.get(id); return p === undefined || n <= 0 ? null : <span key={id} className="hfs-tag" data-of="ours" style={tag(id, p)}><Icon id="swarm" size={phone ? 14 : 18} />{n}</span>; })}
      {back.map(({ id, says }) => { const p = at.get(id); return p === undefined ? null : <span key={`record ${id}`} className="hfs-tag" data-of="record" style={{ left: p.x, top: id.startsWith("late") ? p.y - 0.8 * p.r : p.y + p.r + (phone ? 12 : 20) }}>{says}</span>; })}
      {ready !== null && at.get(ready.id) !== undefined && <span className="hfs-tag" data-of="ready" style={((q: { readonly x: number; readonly y: number; readonly r: number }): CSSProperties => /* beside its number, where nothing else is: under it a wreck is held, and blows are told */ ({ right: innerWidth - Math.max(phone ? 150 : 210, q.x - q.r - (phone ? 14 : 50)), top: q.y - (phone ? 0.75 : 1.08) * q.r, translate: "0 -50%" }))(at.get(ready.id)!)}>{BATTLE.readyFor} {BATTLE.ready[ready.now]}{ready.next !== null && ready.next !== ready.now && <small>→ {BATTLE.ready[ready.next]}</small>}{ready.times > 1 && <b>{BATTLE.hurt(ready.times)}</b>}</span>}
      {fight.foes.map((f) => { const said = f.memo?.["said"], p = at.get(f.id); return typeof said !== "number" || fight.turn > said + 1 || p === undefined ? null : <span key={`says ${f.id}`} className="hfs-tag" data-of="says" style={{ left: p.x, top: p.y - p.r - (phone ? 14 : 26) }}>{BATTLE.there}</span>; })}
      {shown.shades.map(({ id, n }) => { const p = at.get(id); return p === undefined ? null : <span key={id} className="hfs-tag" data-of="out" title={BATTLE.shades(n)} style={{ left: p.x + 0.62 * p.r, top: p.y + 0.66 * p.r }}>−{n}<Icon id="light" size={phone ? 14 : 18} /></span>; })}
      {up && [...to, battle.aim].map((id) => { const p = at.get(id); if (p === undefined) return null; const wide = Math.max(phone ? 44 : 60, 2 * p.r); return <button key={id} type="button" className="hfs-ring" data-is={id === HER ? "her" : "thing"} data-control={`swarm-${id}`} data-hot={hot === id} aria-label={name(id)} style={{ left: p.x, top: p.y, width: id === HER ? (phone ? 90 : 130) : wide, height: id === HER ? (phone ? 40 : 52) : wide }} onPointerEnter={() => heats(id)} onPointerLeave={() => heats((was) => (was === id ? null : was))} onClick={() => send(id)}>{id === HER ? BATTLE.you : null}</button>; })}
      {drag !== null && <span className="hfs-tag" data-of="ours" style={{ left: drag.x, top: drag.y - 26 }}><Icon id="swarm" size={22} />{battle.n}</span>}
    </div>, document.body);
}
