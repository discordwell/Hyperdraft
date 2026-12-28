// The battle over the city on the board (the owner's rules, 2026-12-26): the forty lights and what they are as this turn ends, her Swarmers, who are sent by a drag or by two presses,
// how many of them go to each thing, and which loose ships put lights out. It lies over the board, in the window's own pixels, and asks the rules for every number.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Icon } from "../../look/icon.tsx";
import { HER } from "../../rules/siege.ts";
import { cloth } from "../ink/cloth.ts";
import { useSlip } from "../ink/forty.tsx";
import { tellsLights } from "../ink/said.ts";
import { BATTLE } from "../words.ts";
import { rules } from "./rules.ts";
import { known, learnt } from "./teach.ts";
import { lateAs } from "./late.ts";
import { type Fight, foeOf, isWound, type Move, moveOf } from "./seam.ts";
import type { Stage } from "./stage.ts";

export const SWARM_CSS = `
/* While one of them says what it is, the others step back, and so does the line of teaching: they lie over the page, and over its words too. */ body:has(#yard-tip[style*="visibility: visible"]) :is(.hfs-tag:not(:hover), .hff-note) { opacity: 0; }
.hfs { position: fixed; inset: 0; z-index: 3; pointer-events: none; font: 700 17px/1.15 "Averia Serif", serif; color: #fbf1e4; transition: opacity .25s; } .hfs[data-busy="true"] { opacity: .55; } /* Her parts and the chart lie over the fight, and over what is said in it. */ :root:has(.hf-opens) .hfs { visibility: hidden; }
.hf-forty { --q: 9px; display: grid; grid-template-columns: repeat(10, var(--q)); gap: 2px; margin-right: 7px; } .hf[data-form="phone"] .hf-forty { --q: 6px; gap: 1.5px; margin-right: 3px; } .hf-forty i { width: var(--q); height: var(--q); box-sizing: border-box; background: #574a5e; transition: background .4s; }
.hf-forty i[data-is="lit"] { background: #ffd98f; } .hf-forty i[data-is="black"] { background: #050308; border: 1px solid #cdb3b4; }
.hf-forty i[data-will="on"] { background: #b98a4c; box-shadow: inset 0 0 0 1.5px #ffe6a3; } .hf-forty i[data-will="out"] { background: #6b5560; box-shadow: inset 0 0 0 1.5px #ff9384; } .hf-forty i[data-will="black"] { background: #2a1720; box-shadow: inset 0 0 0 1.5px #ff9384; }
.hf-lights small { margin-left: 4px; font-size: .72em; } #hf-slip { display: inline-flex; margin-left: 9px; } .hf-bar:has(.hf-forty) .hf-rack[data-holds="part"] { display: none; }
.hfs-city { position: absolute; z-index: 1; right: 14px; bottom: 132px; } .hfs[data-form="phone"] .hfs-city { right: 6px; bottom: 82px; }
.hfs-chip { display: flex; align-items: center; gap: 8px; padding: 6px 13px 7px 10px; border: 0; border-radius: 9px; background: #f4dcae; color: #22141c; font: 700 18px/1.1 "Averia Serif", serif; cursor: grab; touch-action: none; text-transform: none; letter-spacing: 0; box-shadow: 0 2px 9px rgb(13 3 16 / .6); }
.hfs-chip b { font-size: 25px; } .hfs-chip[data-on="true"] { background: #fff6df; box-shadow: 0 0 0 3px #a9ecc6; } .hfs-chip[data-theirs="true"] { background: #1a0b12; color: #ffb3a5; box-shadow: 0 0 0 1.5px #ff9384; cursor: default; } .hfs-chip:disabled { cursor: default; }
:root:not([data-dress="ink"]) .hf .hfs-in .hfs-chip { display: flex; align-items: center; gap: 6px; padding: 3px 11px 4px 8px; border: 0; border-radius: 9px; background: #f4dcae; color: #22141c; font: 700 17px/1.1 "Averia Serif", serif; cursor: grab; touch-action: none; text-transform: none; letter-spacing: 0; box-shadow: 0 2px 9px rgb(13 3 16 / .6); }
:root:not([data-dress="ink"]) .hf .hfs-in .hfs-chip b { font-size: 23px; } :root:not([data-dress="ink"]) .hf .hfs-in .hfs-chip[data-on="true"] { background: #fff6df; box-shadow: 0 0 0 3px #a9ecc6; } :root:not([data-dress="ink"]) .hf .hfs-in .hfs-chip[data-theirs="true"] { background: #1a0b12; color: #ffb3a5; box-shadow: 0 0 0 1.5px #ff9384; cursor: default; } :root:not([data-dress="ink"]) .hf .hfs-in .hfs-chip:disabled { cursor: default; }
.hfs-tag[data-asks] { pointer-events: auto; border: 0; margin: 0; text-transform: none; letter-spacing: 0; } button.hfs-tag { min-width: 0; min-height: 0; cursor: pointer; font-family: inherit; font-weight: 700; } .hfs-tag { position: absolute; translate: -50% -50%; display: flex; align-items: center; gap: 3px; padding: 2px 8px 2px 5px; border-radius: 8px; background: #f4dcae; color: #22141c; font-size: 18px; white-space: nowrap; box-shadow: 0 1px 6px rgb(13 3 16 / .65); }
/* on a phone it lies on the lower half of the shutter, and a finger there means the shutter: its plate says it too (a player, 2026-12-28) */ .hfs[data-form="phone"] .hfs-tag[data-of="out"] { pointer-events: none; } .hfs-tag[data-of="out"] { background: rgb(13 3 16 / .88); color: #ff9f90; } .hfs-tag[data-of="out"] .hf-icon { color: #ffd98f; }
.hfs-tag[data-of="says"] { background: #efe6e8; color: #1c0e1f; font: 700 19px/1.2 "Averia Sans", sans-serif; padding: 4px 12px 5px; border-radius: 12px; }
.hfs-his { position: absolute; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; } .hfs-his .hfs-tag { position: relative; translate: none; }
.hfs-tag[data-of="ready"] { flex-direction: column; align-items: flex-start; gap: 2px; white-space: normal; line-height: 1.12; font-size: 16px; padding: 4px 10px 6px; background: rgb(13 3 16 / .92); color: #fbf1e4; box-shadow: 0 0 0 1.5px #ff9384; } .hfs-tag[data-of="ready"] small { font-size: .88em; color: #cdb3b4; } .hfs-tag[data-of="ready"] b { padding: 0 7px 1px; border-radius: 6px; background: #a9ecc6; color: #12261b; }
.hfs-tag[data-of="record"] { background: rgb(13 3 16 / .8); color: #efe6e8; font: 400 16px/1.2 "Averia Sans", sans-serif; padding: 1px 8px 2px; }
.hfs-ring { position: absolute; translate: -50% -50%; box-sizing: border-box; border: 3px solid rgb(255 226 190 / .85); border-radius: 50%; background: rgb(255 226 190 / .1); color: #fbf1e4; font: inherit; padding: 0; pointer-events: auto; cursor: pointer; text-shadow: 0 1px 4px #0d0310; }
.hfs-ring[data-hot="true"] { border-color: #a9ecc6; background: rgb(169 236 198 / .22); } .hfs-ring[data-is="her"] { border-radius: 14px; }
.hfs-over { position: absolute; inset: 0; pointer-events: auto; cursor: pointer; touch-action: none; } .hfs[data-by="field"] .hfs-ring:not(:focus-visible) { opacity: 0; } .hfs[data-by="field"] .hfs-ring { pointer-events: none; }
.hfs-says { margin: 0; max-width: 260px; padding: 7px 11px 8px; border-radius: 9px; background: rgb(13 3 16 / .9); font: 400 16px/1.28 "Averia Sans", sans-serif; text-align: left; }
.hfs-says[data-wins] { max-width: none; margin-top: 8px; font-weight: 700; } .hfs[data-form="phone"] .hfs-says[data-wins] { max-width: 170px; margin-top: 4px; }
.hfs[data-form="phone"] { font-size: 14px; } .hfs[data-form="phone"] .hfs-tag { font-size: 14px; padding: 1px 6px 1px 4px; } .hfs-tag[data-of="ready"] strong { font-weight: inherit; } .hfs-tag[data-of="ready"] span { font-size: .84em; font-weight: 400; } .hfs[data-form="phone"] .hfs-tag[data-of="ready"] { font-size: 12px; padding: 2px 5px 3px; } .hfs[data-form="phone"] .hfs-says { font-size: 13px; max-width: 170px; padding: 4px 8px; }
:root:not([data-dress="ink"]) .hf .hfs-in[data-form="phone"] .hfs-chip.hfs-chip { font-size: 0; min-width: 52px; min-height: 40px; justify-content: center; padding: 0 5px; } :root:not([data-dress="ink"]) .hf .hfs-in[data-form="phone"] .hfs-chip.hfs-chip b { font-size: 18px; }
`;

type Spot = { readonly x: number; readonly y: number; readonly r: number; readonly free?: { readonly x: number; readonly y: number; readonly top: number; readonly loses: boolean } };
/** Where the things are now: asked anew for every frame, for ships sway and are pulled about. */
function useSpots(stage: () => Stage | null, ids: readonly string[]): ReadonlyMap<string, Spot> {
  const [at, set] = useState<ReadonlyMap<string, Spot>>(new Map()), key = ids.join();
  useEffect(() => {
    let frame = 0, was = "";
    const look = (): void => {
      const it = stage(), all = new Map(ids.flatMap((id) => { const p = it?.spotOf(id) ?? null; return p === null ? [] : [[id, p] as const]; })), says = [...all].map(([id, p]) => `${id} ${Math.round(p.x)} ${Math.round(p.y)} ${Math.round(p.r)} ${Math.round(p.free?.x ?? 0)} ${Math.round(p.free?.y ?? 0)} ${p.free?.loses === true}`).join();
      if (says !== was) { was = says; set(all); }
      frame = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return at;
}

/** Something small that stands at a ship, a wound or her. With words it can be pointed at and says what it is; with `onPress` it does something. */
function Tag({ of, style, title, line, onPress, control, children }: { readonly of: string; readonly style?: CSSProperties; readonly title: string; readonly line: string; readonly onPress?: (() => void) | undefined; readonly control?: string; readonly children: ReactNode }): ReactNode {
  const tip = useTip({ title, line });
  return onPress === undefined ? <span {...tip} className="hfs-tag" data-of={of} data-asks="" data-control={control} style={style}>{children}</span> : <button {...tip} type="button" className="hfs-tag" data-of={of} data-asks="" data-control={control} style={style} onClick={onPress}>{children}</button>;
}
/** To the left of a ship's number and its blows, as wide as there is room: it lay on both (a player, 2026-12-27). */
const besideNumber = ({ x, y, r, free = { x: x - r, y: y - r, top: 0, loses: false } }: Spot, phone: boolean): CSSProperties => {
  // On a phone it stands in the corner over his bow and her engines, and comes when what he has just lost is gone from there.
  if (phone) { const right = Math.max(84, Math.min(108, free.x - 8)); return { right: innerWidth - right, top: free.top + 5, maxWidth: right - 4, visibility: free.loses ? "hidden" : "visible" }; }
  const right = Math.max(140, free.x - 12); return { right: innerWidth - right, top: free.y - 16, maxWidth: Math.min(210, right - 6) };
};
/** `busy`: a turn plays, and nothing can be sent. */
export function Swarm({ fight, legal, stage, phone, busy, ends, act }: { readonly fight: Fight; /** The turn that plays is the last: nothing is taught over her death or her victory (2026-12-27). */ readonly ends: boolean; readonly legal: ReadonlySet<string>; readonly stage: () => Stage | null; readonly phone: boolean; readonly busy: boolean; readonly act: (key: string) => void }): ReactNode {
  /** They are taken up: by a press, or by a drag that has a place in the window. */
  const [up, take] = useState(false), [drag, drags] = useState<{ readonly x: number; readonly y: number } | null>(null), [hot, heats] = useState<string | null>(null), from = useRef<{ readonly x: number; readonly y: number } | null>(null), over = useRef(false);
  const ready = useMemo(() => rules.readies(fight), [fight]), battle = rules.battle(fight), to = useMemo(() => [...legal].flatMap((key) => (key.startsWith("swarm:") ? [key.slice(6)] : [])), [legal]), can = to.length > 0 && !busy;
  /** The board as it would be with them sent to what is pointed at. */
  const tried = useMemo(() => (hot === null || !to.includes(hot) ? null : rules.battle(rules.tries(fight, `swarm:${hot}`).state)), [fight, hot, to]), shown = tried ?? battle;
  /** Whoever knows the game of before finds Swarmers and squares here for the first time: who they are is said in the first turn, and what the lights do in the second, once and never again. */
  const [first, tells] = useState<"who" | "city" | null>(null), mineNow = (battle?.n ?? 0) > 0;
  useEffect(() => { const what = !mineNow ? null : !known("swarmers") ? "who" : !known("lights of the city") ? "city" : null; if (what !== null) learnt(what === "who" ? "swarmers" : "lights of the city"); tells(what); }, [fight.turn, mineNow]);
  // On a phone what is taught lies on her nose, so it goes with the first touch after it could be read; at the Swarmers it can be read again (2026-12-27).
  useEffect(() => { if (!phone || first === null) return; const from = performance.now(), read = (): void => { if (performance.now() - from > 1200) tells(null); }; addEventListener("pointerdown", read, true); return () => removeEventListener("pointerdown", read, true); }, [phone, first]);
  /** What they can be sent to, as the board divides the window for it (`fields.ts`). */
  const moves = useMemo<readonly Move[]>(() => to.flatMap((id) => moveOf(`swarm:${id}`) ?? []), [to]), byField = stage()?.byFields === true;
  const drop = (): void => { take(false); drags(null); heats(null); from.current = null; stage()?.guest(null, null); };
  useEffect(() => drop(), [fight.turn, busy]);
  useEffect(() => {
    if (!up) return;
    const key = (e: KeyboardEvent): void => { if (e.key === "Escape") { drop(); e.stopImmediatePropagation(); } }, away = (e: PointerEvent): void => { if (!(e.target instanceof Element && e.target.closest(".hfs, .hfs-in") !== null)) { drop(); e.stopImmediatePropagation(); e.preventDefault(); } };
    addEventListener("keydown", key, true); addEventListener("pointerdown", away, true);
    return () => { removeEventListener("keydown", key, true); removeEventListener("pointerdown", away, true); };
  }, [up]);
  /** Whoever comes back, and what it did the last time. */
  const back = [...fight.foes.flatMap((f) => (f.memo?.["blood"] === undefined ? [] : [{ id: f.id, says: BATTLE.record(typeof f.memo["turns"] === "number" ? f.memo["turns"] : null, Number(f.memo["blood"])) }])), ...(fight.comes ?? []).flatMap((x) => (x.blood === undefined ? [] : [{ id: lateAs(x.slot), says: BATTLE.record(x.turns ?? null, x.blood) }]))].filter((q) => q.says !== "");
  const at = useSpots(stage, [...fight.foes.map((f) => f.id), ...back.map((q) => q.id), ...fight.wounds.map((_, r) => `w${r}`), HER]);
  /** What is pointed at of the panel itself: it says what that is, under it. */
  const [asks, ask] = useState(false), asked = { onPointerEnter: () => ask(true), onPointerLeave: () => ask(false) };
  useLayoutEffect(() => { if (document.getElementById("hfs-css") === null) document.head.append(Object.assign(document.createElement("style"), { id: "hfs-css", textContent: cloth(SWARM_CSS) })); }, []);
  // The strip says the lights, and the slip of the Swarmers lies in it (`ink/forty.tsx`): over the board both covered the third ship (found 2026-12-26).
  const lit = shown?.lights, line = lit === undefined ? "" : lit.grows > 0 ? BATTLE.grows(lit.grows, lit.by) : lit.grows < 0 ? BATTLE.blackens(-lit.grows) : BATTLE.still;
  useEffect(() => { tellsLights(lit === undefined ? null : { left: lit.left, line: `${line} ${BATTLE.lights(fight.foes.some((f) => f.kind === "appeal"))}` }); }, [lit?.left, line]);
  useEffect(() => () => tellsLights(null), []);
  const slot = useSlip();
  if (battle === null || shown === null) return null;
  /** What of those they can go to is under the pointer. */
  const under = (x: number, y: number): string | null => byField ? (stage()?.guest(moves, { x, y }, battle.aim)?.on ?? null) : [...to, battle.aim].flatMap((id) => { const p = at.get(id); return p === undefined ? [] : [{ id, far: Math.hypot(p.x - x, p.y - y) - Math.max(p.r, 30) }]; }).filter((q) => q.far < 12).sort((a, b) => a.far - b.far)[0]?.id ?? (stage()?.isOnHer({ x, y }) === true && to.includes(HER) ? HER : null);
  /** Let go of where they can't be sent they stay up, and what is said there says why. */
  const send = (id: string | null): void => { if (byField && id !== null && !to.includes(id)) { from.current = null; drags(null); return; } drop(); if (id !== null && to.includes(id)) act(`swarm:${id}`); };
  /** It has said its one thing, in this turn or the last. */
  const speaks = (f: Fight["foes"][number] | undefined): boolean => { const said = f?.memo?.["said"]; return typeof said === "number" && fight.turn <= said + 1; };
  const mine = battle.n > 0, name = (id: string): string => (id === HER ? BATTLE.you : isWound(id) ? "wound" : rules.who(foeOf(fight, id)?.kind ?? ""));
  const takes = (id: string): number | null => { const foe = foeOf(fight, id); return foe === undefined ? null : rules.pull(fight, foe); };
  const aims = (id: string): string => (id === HER ? BATTLE.her : isWound(id) ? BATTLE.wound : BATTLE.ship(battle.n, takes(id), shown.at.get(id) ?? 0)), theirs = BATTLE.theirs.line(-battle.n);
  /** On a phone the numbers of the blows are right under a ship, and the tags lay on them (2026-12-27). A wall has its own number in the middle, and there they stay under that. */
  const low = ({ y, r, free }: Spot): number => (phone && (free === undefined || free.y < y - 0.5 * r) ? 0.2 : 0.66);
  const tag = (id: string, p: Spot): CSSProperties => (id === HER ? { left: p.x, top: p.y } : isWound(id) ? { left: p.x + (phone ? 24 : 40), top: p.y - (phone ? 12 : 20) } : { left: p.x - 0.62 * p.r, top: p.y + low(p) * p.r });
  const says = up ? (hot === null ? BATTLE.who.line : to.includes(hot) ? aims(hot) : hot === battle.aim ? `${BATTLE.already} ${aims(hot)}` : hot === HER ? BATTLE.whole : aims(hot)) : asks ? (mine ? `${BATTLE.who.line} ${aims(battle.aim)}` : theirs) : battle.n < 0 && !phone ? theirs : battle.n === 0 && !phone ? BATTLE.none : first === "who" ? BATTLE.first : first === "city" ? BATTLE.city : null, flagship = fight.foes.find((f) => rules.crown(f.kind));
  return createPortal(
    <div className="hfs" data-form={phone ? "phone" : "desk"} data-busy={busy} data-by={byField ? "field" : undefined}>
      {up && byField && drag === null && <div className="hfs-over" data-control="swarm-over" onPointerMove={(e) => heats(under(e.clientX, e.clientY))} onPointerDown={(e) => { over.current = true; heats(under(e.clientX, e.clientY)); }} onClick={(e) => { /* the click of the tap that took them up falls on this, which has only just come */ if (over.current) send(under(e.clientX, e.clientY)); over.current = false; }} />}
      <div className="hfs-city" hidden={ends}>{says !== null && <p className="hfs-says">{says}</p>}{flagship !== undefined && !up && <p className="hfs-says" data-wins="">{BATTLE.wins(flagship.kind)}</p>}</div>
      {slot !== null && createPortal(<span className="hfs-in" data-form={phone ? "phone" : "desk"}>
        {mine ? (
          <button type="button" className="hfs-chip" {...asked} data-control="swarmers" data-on={up} disabled={!can}
            onPointerDown={(e) => { if (!can || e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY }; }}
            onPointerMove={(e) => { const f = from.current; if (f === null || (drag === null && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 8)) return; take(true); drags({ x: e.clientX, y: e.clientY }); heats(under(e.clientX, e.clientY)); }}
            onPointerUp={(e) => { if (from.current === null) return; from.current = null; if (drag !== null) send(under(e.clientX, e.clientY)); else if (up) drop(); else take(true); }}
            onPointerCancel={drop} onKeyDown={(e) => { if (can && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); take(!up); } }}>
            <Icon id="swarm" size={phone ? 18 : 24} /><b>{battle.n}</b>{BATTLE.swarmers(battle.n)}
          </button>
        ) : battle.n === 0 ? null : <span className="hfs-chip" data-theirs="true" data-control="their-swarmers" {...asked}><Icon id="swarm" size={phone ? 18 : 24} />{BATTLE.theirs.title}<b>{-battle.n}</b></span>}
      </span>, slot)}
      {[...shown.at].map(([id, n]) => { const p = at.get(id); return p === undefined || n <= 0 ? null : <Tag key={id} of="ours" control={`swarmers-${id}`} style={tag(id, p)} title={`${n} ${BATTLE.swarmers(n)}`} line={`${aims(id)}${can ? ` ${BATTLE.press}` : ""}`} onPress={can && !up ? () => take(true) : undefined}><Icon id="swarm" size={phone ? 14 : 18} />{n}</Tag>; })}
      {back.map(({ id, says }) => { const p = at.get(id); return p === undefined ? null : <span key={`record ${id}`} className="hfs-tag" data-of="record" style={{ left: p.x, top: id.startsWith("late") ? p.y - 0.8 * p.r : p.y + p.r + (phone ? 12 : 20) }}>{says}</span>; })}
      {ready !== null && at.get(ready.id) !== undefined && <div className="hfs-his" style={besideNumber(at.get(ready.id)!, phone)}>
        {speaks(foeOf(fight, ready.id)) && <span className="hfs-tag" data-of="says">{BATTLE.there}</span>}
        {!busy && <Tag of="ready" title={`${BATTLE.readyFor} ${BATTLE.ready[ready.now]}`} line={`${ready.says} ${BATTLE.otherwise}`}><strong>{BATTLE.readyFor} {BATTLE.ready[ready.now]}</strong><span>{BATTLE.means[ready.now]}</span>{ready.next !== null && ready.next !== ready.now && <small>{BATTLE.next(BATTLE.ready[ready.next])}</small>}{ready.times > 1 && <b>{BATTLE.hurt(ready.times)}</b>}</Tag>}
      </div>}
      {fight.foes.map((f) => { const p = at.get(f.id); return f.id === ready?.id || !speaks(f) || p === undefined ? null : <span key={`says ${f.id}`} className="hfs-tag" data-of="says" style={{ left: p.x, top: p.y - p.r - (phone ? 14 : 26) }}>{BATTLE.there}</span>; })}
      {shown.shades.map(({ id, n }) => { const p = at.get(id); return p === undefined ? null : <Tag key={id} of="out" style={/* beside what it did before, where that is said: its own signs stand in the ring */ back.some((q) => q.id === id) ? { left: p.x + (phone ? 58 : 82), top: p.y + p.r + (phone ? 12 : 20) } : { left: p.x + 0.62 * p.r, top: p.y + low(p) * p.r }} title={BATTLE.out.title} line={BATTLE.shades(n)}>−{n}<Icon id="light" size={phone ? 14 : 18} /></Tag>; })}
      {up && [...to, battle.aim].map((id) => { const p = at.get(id); if (p === undefined) return null; const wide = Math.max(phone ? 44 : 60, 2 * p.r); return <button key={id} type="button" className="hfs-ring" data-is={id === HER ? "her" : "thing"} data-control={`swarm-${id}`} data-hot={hot === id} aria-label={name(id)} style={{ left: p.x, top: p.y, width: id === HER ? (phone ? 90 : 130) : wide, height: id === HER ? (phone ? 40 : 52) : wide }} onPointerEnter={() => heats(id)} onPointerLeave={() => heats((was) => (was === id ? null : was))} onClick={() => send(id)}>{id === HER ? BATTLE.you : null}</button>; })}
      {drag !== null && <span className="hfs-tag" data-of="ours" style={{ left: drag.x, top: drag.y - 26 }}><Icon id="swarm" size={22} />{battle.n}</span>}
    </div>, document.body);
}
