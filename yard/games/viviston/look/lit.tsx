// While something is up, each place that takes it is framed in the one quiet light of a fight, clear enough to be found at first sight; the one it would go to is filled, and what will stand there stands in it, pale (asked for so, 2026-12-24).

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { TAKES } from "../client/fight/ink.ts";
import { her } from "../client/her-layer.tsx";
import type { Sized } from "./row.ts";

/** `at`: where it is on the screen now; null: it is not there yet. `stands`: what will be there, once it is held to this place, or from the first where there is no other. `full`: something else stands there now, and makes room. */
export type Open = { readonly key: string; readonly at: () => Sized | null; readonly hot: boolean; readonly stands?: ReactNode; readonly full?: boolean };

/** A place on her by its name, on the screen. */
export function onHerAt(name: string): Sized | null { const p = her()?.place(name) ?? null; return p === null ? null : { x: p.x, y: p.y, w: p.wide ?? 2 * p.r, h: p.high ?? 2 * p.r }; }
/** So far outside its frame it is still meant, in pixels: a finger needs that. */
const NEAR = 14;
export const within = (g: Sized | null, p: Spot, near = NEAR): boolean => g !== null && Math.abs(p.x - g.x) < g.w / 2 + near && Math.abs(p.y - g.y) < g.h / 2 + near;
/** Of these places the one nearest to `p`. */
export function nearestOf<T>(all: readonly T[], at: (one: T) => Sized | null, p: Spot): T | null {
  let best: T | null = null, far = Infinity;
  for (const one of all) { const g = at(one); if (g === null) continue; const d = Math.hypot(g.x - p.x, g.y - p.y); if (d < far) { best = one; far = d; } }
  return best;
}

/** `up`: it is held; else only pointed at, and the light is fainter. */
export function Lit({ all, up, box }: { readonly all: readonly Open[]; readonly up: boolean; readonly box: Pick<DesignBox, "scale" | "offset"> }): ReactNode {
  const els = useRef(new Map<string, HTMLElement>()), now = useRef(all);
  now.current = all;
  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const k = box.scale;
      for (const { key, at } of now.current) {
        const style = els.current.get(key)?.style, g = style === undefined ? null : at();
        if (style === undefined) continue;
        style.visibility = g === null ? "hidden" : ""; if (g === null) continue;
        style.width = `${(g.w / k).toFixed(1)}px`; style.height = `${(g.h / k).toFixed(1)}px`;
        style.transform = `translate(${((g.x - g.w / 2 - box.offset.x) / k).toFixed(1)}px, ${((g.y - g.h / 2 - box.offset.y) / k).toFixed(1)}px)`;
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [box]);
  return <div className="lk-lits" aria-hidden="true" {...(up ? { "data-up": "" } : {})}>{all.map(({ key, hot, stands, full = false }) => <i key={key} ref={(el) => { if (el === null) els.current.delete(key); else els.current.set(key, el); }} className="lk-lit" data-lit={key} style={{ visibility: "hidden" }} {...(hot ? { "data-hot": "" } : {})} {...(full ? { "data-full": "" } : {})}>{stands}</i>)}</div>;
}

export const LIT_CSS = `
.lk-lits { position: absolute; inset: 0; pointer-events: none; opacity: .6; transition: opacity .16s; animation: lk-lits .16s; } .lk-lits[data-up] { opacity: 1; } @keyframes lk-lits { from { opacity: 0; } }
.lk-lit { position: absolute; left: 0; top: 0; display: grid; place-items: center; border-radius: 4px; background: ${TAKES.fill}; }
.lk-lit::before { content: ""; position: absolute; inset: -4px; border-radius: 6px; border: 2px solid ${TAKES.line}; } .lk-lits[data-up] > .lk-lit::before { animation: lk-lit .34s ease-out; } @keyframes lk-lit { from { inset: -26px; opacity: 0; } } .lk-lits[data-up] .lk-lit::before { border-color: ${TAKES.edge}; box-shadow: 0 0 16px 1px ${TAKES.line}; }
.lk-lit[data-hot] { background: ${TAKES.bright}; } .lk-lit[data-full] { background: rgb(11 6 12 / .74); } .lk-lit[data-full][data-hot] { background: rgb(52 40 40 / .84); } .lk-lits .lk-lit[data-hot]::before { inset: -5px; border: 3px solid #fff; }
.lk-lit > * { position: relative; display: block; width: 94% !important; height: 94% !important; object-fit: contain; opacity: .6; } .lk-lit[data-hot] > * { opacity: .85; }
.hf[data-form="phone"] .lk-lit::before { inset: -2px; border-width: 1.5px; border-radius: 4px; } .hf[data-form="phone"] .lk-lits .lk-lit[data-hot]::before { inset: -3px; border-width: 2px; }
/* What a container of hers can pay for at a dock, while one is out. */
.lk-offer[data-takes]::after { content: ""; position: absolute; left: -5px; right: -5px; top: -8px; height: calc(var(--row) + 4px); border-radius: 8px; border: 2px solid ${TAKES.edge}; background: ${TAKES.fill}; box-shadow: 0 0 16px 1px ${TAKES.line}; pointer-events: none; animation: lk-offer .34s ease-out; } @keyframes lk-offer { from { scale: 1.12; opacity: 0; } }
.lk-offer[data-takes="here"]::after { border: 3px solid #fff; background: ${TAKES.bright}; }
.hf[data-form="phone"] .lk-offer[data-takes]::after { inset: -2px; height: auto; border-width: 1.5px; }
`;
