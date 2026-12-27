// Whoever aboard does something is seen at that moment and at that place: their face, and beside it their name for as long as it is new. In the bar their face rises
// with it. One of four new players lost a third of every ship's hull to somebody aboard for a whole run and thought it was her own hand (2026-12-27).
// It lies over the board in the window's own pixels, as the Swarmers do, and takes no press.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Doing } from "../../fight/whose.ts";
import { nameOf } from "../engine.ts";
import { INKS } from "../ink/inks.ts";
import { ownKey } from "../keys.ts";
import { Face } from "../marks.tsx";
import { rules } from "./rules.ts";
import type { Ev, Fight } from "./seam.ts";
import { untouched } from "./seam.ts";
import type { Stage } from "./stage.ts";

const CSS = `
.hfd { position: fixed; inset: 0; z-index: 4; pointer-events: none; } :root:has(.hf-opens) .hfd { visibility: hidden; }
.hfd > span { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 0; white-space: nowrap; font: 400 17px/1 var(--font-display, serif); color: ${INKS.black}; animation: hfd-comes .18s ease-out; }
.hfd > span > .hf-photo { flex: none; border: 0; box-shadow: 0 0 0 2.4px ${INKS.black}, 0 0 0 4.4px ${INKS.paper}; } .hfd > span > b { margin-left: -5px; padding: 3px 9px 4px 13px; z-index: -1; background: ${INKS.paper}; box-shadow: 0 0 0 1.8px ${INKS.black}; font-weight: 400; } .hfd small { margin-left: 8px; font: 400 .94em/1 var(--font-body, serif); color: ${INKS.blue}; }
.hfd[data-form="phone"] > span { font-size: 13px; } @keyframes hfd-comes { from { opacity: 0; scale: .6; } }
.hf-aboard[data-does] { z-index: 2; translate: 0 5px; scale: 1.24; transition: translate .16s ease-out, scale .16s ease-out; }
@media (prefers-reduced-motion: reduce) { .hfd > span { animation: none; } .hf-aboard[data-does] { transition: none; } }
`;
/** So long it stands there, and how often a name is said before a face is enough. ms */
const STANDS = 1900, SAID = 3, KEY = ownKey("aboard.met");
const met: Record<string, number> = ((): Record<string, number> => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, number>; } catch { return {}; } })();
const meets = (who: string): boolean => { const n = (met[who] = (met[who] ?? 0) + 1); try { localStorage.setItem(KEY, JSON.stringify(met)); } catch { /* Their name is said once more another day. */ } return n <= SAID; };

type Seen = { readonly key: number; readonly who: string; readonly at: string; readonly named: boolean; readonly flies: boolean; readonly nth: number };
let waits: readonly Doing[] = [], seen: readonly Seen[] = [], keys = 0;
const heard = new Set<() => void>(), tell = (all: readonly Seen[]): void => { seen = all; for (const f of heard) f(); };
const hear = (f: () => void): (() => void) => { heard.add(f); return () => void heard.delete(f); };
function shows(d: Doing): void {
  waits = waits.filter((q) => q !== d);
  // Once a turn at one place is enough, however often they do it there.
  const fresh = d.at.filter((at) => !seen.some((q) => q.who === d.who && q.at === at)); if (fresh.length === 0) return;
  const named = meets(d.who), all = fresh.map((at, i): Seen => ({ key: ++keys, who: d.who, at, named: named && i === 0, flies: d.by === "flies", nth: seen.filter((q) => q.at === at).length }));
  tell([...seen, ...all]);
  const bar = document.querySelector<HTMLElement>(`.hf-aboard[data-who="${d.who}"]`); if (bar !== null) bar.dataset["does"] = "";
  setTimeout(() => { tell(seen.filter((q) => !all.includes(q))); if (!seen.some((q) => q.who === d.who) && bar !== null) delete bar.dataset["does"]; }, STANDS);
}
/** The board tells what happens now. */
export function doersHear(e: Ev): void {
  if (waits.length === 0) return;
  for (const d of waits) if (d.by === "event" ? e.t === "person" && e.id === d.who : d.by === "number" && ((e.id !== undefined && d.at.includes(e.id)) || (e.arm !== undefined && d.at.includes(e.arm)) || (typeof e.rib === "number" && d.at.includes(`w${e.rib}`))) && e.t !== "act" && /* a hand more is out only once the board is still: a face for it stood in the middle of the ship, among the blows (2026-12-27) */ d.at[0]?.[0] !== "a") shows(d);
}

type Spot = { readonly x: number; readonly y: number };
const spotOf = (stage: Stage | null, at: string): Spot | null => { if (stage === null) return null; const p = stage.spotOf(at) ?? (at[0] === "a" ? stage.lidOver(at) : null) ?? (/* of what it does not know the board says the middle of the window */ stage.pos.has(at) ? stage.at()(at) : null); return p === null || p.x < -500 ? null : p; };

export function Doers({ fight, played, stage, phone }: { readonly fight: Fight; readonly played: { readonly n: number; readonly key: string; readonly events: readonly Ev[] } | null; readonly stage: () => Stage | null; readonly phone: boolean }): ReactNode {
  const before = useRef({ fight, n: played?.n ?? -1 });
  if (played !== null && played.n > before.current.n) {
    const all = rules.doings(before.current.fight, played.key, played.events); waits = all;
    // By whose leave it can be thrown now is seen at once; and whatever the board has not told by the time it is still again is seen then.
    if (all.length > 0) queueMicrotask(() => { for (const d of all) if (d.by === "flies") shows(d); const out = (d: Doing): boolean => d.at[0]?.[0] !== "a" || d.at.every((at) => stage()?.isOut(at) !== false), rest = (n: number): void => { if (!all.some((d) => waits.includes(d))) return; if (stage()?.busy !== true) for (const d of waits.filter((q) => n > 60 || out(q))) shows(d); if (waits.length > 0) setTimeout(rest, 120, n + 1); }; setTimeout(rest, 120, 0); });
  }
  before.current = { fight, n: played?.n ?? -1 };
  useLayoutEffect(() => { if (document.getElementById("hfd-css") === null) document.head.append(Object.assign(document.createElement("style"), { id: "hfd-css", textContent: CSS })); }, []);
  useEffect(() => () => { waits = []; tell([]); }, []);
  // A hand more came before her first act: it is seen once everybody is there.
  useEffect(() => { const all = fight.turn === 1 && untouched(fight) ? rules.begun(fight) : []; if (all.length === 0) return; let wait: ReturnType<typeof setTimeout>; const look = (): void => { const it = stage(); if (it === null || it.busy || it.awaits) { wait = setTimeout(look, 150); return; } for (const d of all) shows(d); }; look(); return () => clearTimeout(wait); }, []);
  const all = useSyncExternalStore(hear, () => seen), size = phone ? 26 : 40;
  if (all.length === 0) return null;
  return createPortal(<div className="hfd" data-form={phone ? "phone" : "desk"}>{all.map((q) => <Tag key={q.key} of={q} stage={stage} size={size} />)}</div>, document.body);
}
/** It goes with what it stands at, however that sways. */
function Tag({ of: { who, at, named, flies, nth }, stage, size }: { readonly of: Seen; readonly stage: () => Stage | null; readonly size: number }): ReactNode {
  const el = useRef<HTMLSpanElement>(null), last = useRef<Spot | null>(null), [there, stands] = useState(false);
  useLayoutEffect(() => {
    let frame = 0;
    const look = (): void => { const p = spotOf(stage(), at) ?? last.current ?? spotOf(stage(), "her"); if (p !== null && el.current !== null) { last.current = p; el.current.style.transform = `translate(${Math.round(p.x + nth * size * 1.2 - size / 2)}px, ${Math.round(p.y - size / 2)}px)`; stands(true); } frame = requestAnimationFrame(look); };
    look(); return () => cancelAnimationFrame(frame);
  }, []);
  return <span ref={el} data-who={who} style={{ visibility: there ? "visible" : "hidden" } as CSSProperties}><Face id={who} size={size} />{named && <b>{nameOf(who)}{flies && <small>it can be thrown now</small>}</b>}</span>;
}
