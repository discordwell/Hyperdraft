// The wiki's first page is the page the player was on: a step back, with the light down, and all of it that has an entry
// still lit and named. The page itself stands under this (wiki/StepBack.tsx); here are its light, the names, and the places
// that answer to a pointer, a finger and the keys.
//
// The owner's Mac, 2026-12-24, of the design the owner had seen: "one presses the book, the fight steps back, the light goes
// down, and everything that has an entry stays lit with its name; one points at a thing and its answer stands beside it".

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { LitThing, Part, Stands } from "../lit-thing.ts";
import { cls, useShut } from "./bits.tsx";
import { cap } from "./made.ts";
import type { LitPage } from "./state.ts";
import { useFrame } from "./state.ts";

type Box = Stands;
type Flat = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The page may still be settling as the light goes down (a card held up sinks back half a second after the pointer left it): it is looked at again so long after, ms. */
const SETTLES = [0, 60, 130, 220, 340, 540, 780, 1050] as const;
const near = (a: Box | null, b: Box | null): boolean => a === b || (a !== null && b !== null && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 1);

function useStands(lit: LitPage): readonly (Box | null)[] {
  const [at, setAt] = useState(() => lit.stands());
  useLayoutEffect(() => {
    const look = (): void =>
      setAt((was) => {
        const now = lit.stands();
        return was.length === now.length && now.every((b, i) => near(b, was[i] ?? null)) ? was : now;
      });
    look();
    const again = SETTLES.map((ms) => setTimeout(look, ms));
    return () => again.forEach(clearTimeout);
  }, [lit]);
  return at;
}

/** How tall a row is taken to be, in the page's px, for the order the keys go in: as one reads. */
const ROW = 90;
/** The things in the order they are read: from the top down, and from left to right. */
export const readingOrder = (at: readonly (Box | null)[]): readonly number[] =>
  at.flatMap((b, i) => (b === null ? [] : [{ i, row: Math.round((b.y + b.h / 2) / ROW), x: b.x }])).sort((a, b) => a.row - b.row || a.x - b.x).map((t) => t.i);

const plain = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** The name that is written on a lit thing, or null: a card and a small sign have none, nor what says it itself, nor the second of the same. */
export function tagOf(t: Pick<LitThing, "to" | "kind" | "wears">, name: string, again: boolean, bare: readonly string[] | undefined): string | null {
  if (t.kind === "card" || t.kind === "sign" || name === "" || bare?.includes(t.to) === true || (again && t.kind !== "foe")) return null;
  return ` ${plain(t.wears)} `.includes(` ${plain(name)} `) ? null : name;
}

/** A name to be written: how large it is, on what, where words and numbers stand on that, and where the plate under a figure begins. */
export type Name = { readonly w: number; readonly h: number; readonly of: Flat; readonly reads?: readonly Flat[]; readonly seam?: number; readonly foe: boolean };
const partOf = (b: Flat, r: Part): Flat => ({ x: b.x + r.x * b.w, y: b.y + r.y * b.h, w: r.w * b.w, h: r.h * b.h });
const cut = (a: Flat, b: Flat): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/**
 * Where each name is written, at its thing: under a foe, else on the seam between it and its plate, else over its head; on
 * the lower edge of anything else, else inside it, else on its upper edge, else under it or beside it. The first of these
 * that covers nothing one reads there (`keep`, the cards and the small signs, and what is written on the things) and no name
 * written before it; where there is none, the one that covers least.
 */
export function namesAt(names: readonly Name[], keep: readonly Flat[], room: { readonly w: number; readonly h: number }): readonly { readonly x: number; readonly y: number }[] {
  const put: Flat[] = [], read = [...keep, ...names.flatMap((n) => n.reads ?? [])];
  return names.map(({ w, h, of, seam, foe }) => {
    const x = Math.max(0, Math.min(room.w - w, of.x + (of.w - w) / 2)), mid = of.y + (of.h - h) / 2;
    const low = of.y + of.h, on = (...ys: readonly number[]) => ys.map((y) => ({ x, y }));
    const ways = foe ? on(low + 2, ...(seam === undefined ? [] : [seam - h - 1]), of.y - h - 2, low - h) : [...on(low - h / 2, low - h - 3, of.y - h / 2, low + 2), { x: of.x + of.w + 4, y: mid }, { x: of.x - w - 4, y: mid }];
    let best: { readonly at: Flat; readonly hides: number } | null = null;
    for (const way of ways) {
      if (way.y < 0 || way.y + h > room.h || way.x < 0 || way.x + w > room.w) continue;
      const at = { ...way, w, h };
      const hides = read.reduce((n, b) => n + cut(at, b), 0) + put.reduce((n, b) => n + 2 * cut(at, b), 0);
      if (best === null || hides < best.hides - 1) best = { at, hides };
      if (hides < 1) break;
    }
    const at = best?.at ?? { x, y: Math.max(0, Math.min(room.h - h, low - h)), w, h };
    put.push(at);
    return { x: at.x, y: at.y };
  });
}

/** `on`: which thing is pointed at, -1 for none. */
export function Table(props: { readonly lit: LitPage; readonly on: number; readonly onPoint: (i: number) => void }) {
  const { w, draw, box } = useFrame();
  const shut = useShut();
  const { lit, on } = props, { k } = lit.at;
  const at = useStands(lit);
  const order = useMemo(() => readingOrder(at), [at]);
  /** What is large lies under what stands on it, in whatever order they are read. */
  const over = useMemo(() => {
    const by = order.map((i) => i).sort((a, b) => at[b]!.w * at[b]!.h - at[a]!.w * at[a]!.h);
    return new Map(by.map((i, n) => [i, n]));
  }, [at, order]);
  const seen = new Set<string>();
  // The names are laid once their letters have a size, before they are seen. The foes choose first.
  const table = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tags = [...table.current!.querySelectorAll<HTMLElement>(".wk-tag")].map((el) => ({ el, i: Number(el.parentElement!.dataset["wkLit"]) }));
    tags.sort((a, b) => Number(lit.things[b.i]!.kind === "foe") - Number(lit.things[a.i]!.kind === "foe"));
    const drawn = (b: Box): Flat => ({ x: b.x * k, y: b.y * k, w: b.w * k, h: b.h * k });
    const keep = order.filter((i) => lit.things[i]!.kind === "card" || lit.things[i]!.kind === "sign").map((i) => drawn(at[i]!));
    const names = tags.map(({ el, i }): Name => ({ w: el.offsetWidth, h: el.offsetHeight, of: drawn(at[i]!), reads: (lit.things[i]!.reads ?? []).map((r) => partOf(drawn(at[i]!), r)), foe: lit.things[i]!.kind === "foe", ...(at[i]!.seam === undefined ? {} : { seam: at[i]!.seam! * k }) }));
    namesAt(names, keep, { w: box.w * k, h: box.h * k }).forEach((p, n) => {
      const { el } = tags[n]!, { of } = names[n]!;
      el.style.left = `${p.x - of.x}px`;
      el.style.top = `${p.y - of.y}px`;
    });
  });
  const holes = order.map((i) => {
    const b = at[i]!, crisp = lit.things[i]!.kind === "card" || lit.things[i]!.kind === "sign";
    const m = crisp ? 2 : -4, width = Math.max(2, b.w * k + 2 * m), height = Math.max(2, b.h * k + 2 * m);
    return { i, crisp, hole: <rect key={i} x={b.x * k - m} y={b.y * k - m} width={width} height={height} rx={crisp ? 8 : Math.min(width, height) / 2.6} /> };
  });
  const soft = holes.filter((h) => !h.crisp).map((h) => h.hole);
  return (
    <div ref={table} className={cls("wk-table", on >= 0 && "wk-some")} style={{ left: lit.at.x, top: lit.at.y, width: box.w * k, height: box.h * k }}>
      <svg width="100%" height="100%" aria-hidden="true">
        <defs>
          <filter id="wk-soft" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={Math.max(4, 11 * k)} />
          </filter>
          <mask id="wk-holes">
            <rect width="100%" height="100%" fill="white" />
            {/* Twice, or the soft edge would eat the middle of what is small. */}
            <g fill="black" filter="url(#wk-soft)">
              <g>{soft}</g>
              <g>{soft}</g>
            </g>
            <g fill="black">{holes.filter((h) => h.crisp).map((h) => h.hole)}</g>
          </mask>
        </defs>
        <rect className="wk-veil" width="100%" height="100%" mask="url(#wk-holes)" />
      </svg>
      {order.map((i) => {
        const t = lit.things[i]!, b = at[i]!, x = w.at.get(t.to);
        // What is still ahead is called what the page itself calls it.
        const name = x === undefined ? "" : shut(x) === null ? cap(x.it.name) : t.title;
        const tag = tagOf(t, name, seen.has(t.to), draw.bare);
        seen.add(t.to);
        return (
          <button
            key={i}
            type="button"
            data-wk-lit={i}
            data-wk-lit-to={t.to}
            className={cls("wk-lit", `wk-lit-${t.kind}`, t.kind === "sign" && "wk-small", i === on && "wk-on")}
            aria-label={name || t.title}
            style={{ left: b.x * k, top: b.y * k, width: b.w * k, height: b.h * k, zIndex: over.get(i) }}
            onFocus={() => props.onPoint(i)}
          >
            {tag !== null && <span className="wk-tag">{tag}</span>}
          </button>
        );
      })}
    </div>
  );
}
