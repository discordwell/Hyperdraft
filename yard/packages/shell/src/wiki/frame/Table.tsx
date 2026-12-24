// The wiki's first page is the page the player was on: a step back, with the light down, and all of it that has an entry
// still lit and named. The page itself stands under this (wiki/StepBack.tsx); here are its light, the names, and the places
// that answer to a pointer, a finger and the keys.
//
// The owner's Mac, 2026-12-24, of the design the owner had seen: "one presses the book, the fight steps back, the light goes
// down, and everything that has an entry stays lit with its name; one points at a thing and its answer stands beside it".

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { LitThing, Part, Stands } from "../lit-thing.ts";
import { ROOM } from "../room.ts";
import { cls, useShut } from "./bits.tsx";
import { cap } from "./made.ts";
import type { LitPage } from "./state.ts";
import { useFrame } from "./state.ts";

type Box = Stands;
type Flat = Omit<Stands, "seam" | "signs">;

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
/** The name that is written on a lit thing, or null: a card and a small sign have none, nor one of the ways of a thing, nor what says it itself, nor what is named already (`again`). */
export function tagOf(t: Pick<LitThing, "to" | "way" | "kind" | "wears">, name: string, again: boolean, bare: readonly string[] | undefined): string | null {
  if (t.kind === "card" || t.kind === "sign" || t.way !== undefined || name === "" || bare?.includes(t.to) === true || again) return null;
  // A thing with words of its own is known by them, a button by what it does: a name would only lie over them.
  if (t.kind === "thing" && /\p{L}{3}/u.test(t.wears)) return null;
  return ` ${plain(t.wears)} `.includes(` ${plain(name)} `) ? null : name;
}

/** What a name says once: a kind of thing, and each foe, of two of a kind too, however many places it stands in (a phone has its plate apart from its figure). */
export const namedAs = (t: Pick<LitThing, "to" | "kind" | "who">, i: number): string => (t.who !== undefined ? `${t.to} ${t.who}` : t.kind === "foe" ? `${t.to} #${i}` : t.to);

/** A name to be written: how large it is, on what, where words and numbers stand on that, and where the plate under a figure begins. */
export type Name = { readonly w: number; readonly h: number; readonly of: Flat; readonly reads?: readonly Flat[]; readonly seam?: number; readonly foe: boolean };
const partOf = (b: Flat, r: Part): Flat => ({ x: b.x + r.x * b.w, y: b.y + r.y * b.h, w: r.w * b.w, h: r.h * b.h });
const cut = (a: Flat, b: Flat): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** What a place for a name costs: a px² of something one reads there, of a name written before it, a px to one side, and each place that would have been better. */
const COST = { hides: 4, name: 8, aside: 6, way: 60 } as const;

/**
 * Where each name is written, at its thing: under a foe, else on the seam between it and its plate, else over its head; on
 * the lower edge of anything else, else inside it, else on its upper edge, else under it or beside it. Where that covers
 * something one reads there (`keep`: the cards, the plates and the small signs; and the words and numbers on the things) or
 * another name, it goes to one side, past it, or to the next of them.
 */
export function namesAt(names: readonly Name[], keep: readonly Flat[], room: { readonly w: number; readonly h: number }): readonly { readonly x: number; readonly y: number }[] {
  const put: Flat[] = [], read = [...keep, ...names.flatMap((n) => n.reads ?? [])];
  return names.map(({ w, h, of, seam, foe }) => {
    const x = Math.max(0, Math.min(room.w - w, of.x + (of.w - w) / 2)), low = of.y + of.h, on = (...ys: readonly number[]) => ys.map((y) => ({ x, y }));
    const beside = [of.x + of.w + 4, of.x - w - 4].map((at) => ({ x: at, y: of.y + (of.h - h) / 2 }));
    const ways = foe ? on(low + 2, ...(seam === undefined ? [] : [seam - h - 1]), of.y - h - 2, low - h) : [...on(low - h / 2, low - h - 3, of.y - h / 2, low + 2), ...beside];
    let best: { readonly at: Flat; readonly cost: number } | null = null;
    ways.forEach((way, n) => {
      if (way.y < 0 || way.y + h > room.h) return;
      const over = (at: Flat, all: readonly Flat[]): number => all.reduce((sum, b) => sum + cut(at, b), 0);
      const past = way.x !== x ? [] : [...read, ...put].filter((b) => cut({ ...way, w, h }, b) > 0).flatMap((b) => [b.x + b.w + 2, b.x - w - 2]);
      for (const to of [way.x, ...past]) {
        // To one side it is still its name while half of it stands at the thing.
        if (to < 0 || to + w > room.w || (to !== way.x && Math.min(to + w, of.x + of.w) - Math.max(to, of.x) < Math.min(w, of.w) / 2)) continue;
        const at = { x: to, y: way.y, w, h }, cost = COST.hides * over(at, read) + COST.name * over(at, put) + COST.aside * Math.abs(to - way.x) + COST.way * n;
        if (best === null || cost < best.cost) best = { at, cost };
      }
    });
    const at = (best as { readonly at: Flat } | null)?.at ?? { x, y: Math.max(0, Math.min(room.h - h, low - h)), w, h };
    put.push(at);
    return { x: at.x, y: at.y };
  });
}

/** `on`: which thing is pointed at, -1 for none. */
export function Table(props: { readonly lit: LitPage; readonly on: number; readonly onPoint: (i: number) => void }) {
  const { w, draw, box, form } = useFrame();
  const shut = useShut();
  const { lit, on } = props, { k } = lit.at, room = ROOM[form];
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
    const tagged = new Set(tags.map((t) => t.i)), reads = (i: number): readonly Flat[] => (lit.things[i]!.reads ?? []).map((r) => partOf(drawn(at[i]!), r));
    // A card is read wherever it lies: a phone's ticket of it, 62 px high, is no "card" by its shape, and a foe's name lay on it.
    const whole = (i: number): boolean => lit.things[i]!.kind !== "thing" || lit.things[i]!.face !== undefined;
    const keep = order.flatMap((i) => (!tagged.has(i) && whole(i) ? [drawn(at[i]!)] : [...(at[i]!.signs ?? []).map(drawn), ...(tagged.has(i) ? [] : reads(i))]));
    const names = tags.map(({ el, i }): Name => ({ w: el.offsetWidth, h: el.offsetHeight, of: drawn(at[i]!), reads: reads(i), foe: lit.things[i]!.kind === "foe", ...(at[i]!.seam === undefined ? {} : { seam: at[i]!.seam! * k }) }));
    namesAt(names, keep, { w: box.w * k, h: box.h * k }).forEach((p, n) => {
      const { el } = tags[n]!, { of } = names[n]!;
      el.style.left = `${p.x - of.x}px`;
      el.style.top = `${p.y - of.y}px`;
    });
  });
  // What is small is lit as by a lamp; what is as high as the page has corners of its own, with something in them.
  const holes = order.map((i) => {
    const b = at[i]!, { kind, face } = lit.things[i]!, crisp = kind === "card" || kind === "sign" || face !== undefined, whole = kind === "thing" && b.h > 0.7 * box.h;
    // A small figure, one on a phone, would lie wholly in its hole's soft edge.
    const m = crisp || whole ? 2 : Math.min(b.w, b.h) * k < 40 ? 8 : -4, width = Math.max(2, b.w * k + 2 * m), height = Math.max(2, b.h * k + 2 * m);
    return { i, crisp, hole: <rect key={i} x={b.x * k - m} y={b.y * k - m} width={width} height={height} rx={crisp || whole ? 8 : Math.min(width, height) / 2.6} /> };
  });
  const soft = holes.filter((h) => !h.crisp).map((h) => h.hole);
  return (
    <div ref={table} className={cls("wk-table", on >= 0 && "wk-some")} style={{ left: lit.at.x, top: lit.at.y, width: box.w * k, height: box.h * k }}>
      {/* The dark round the page is the page's: a press on it does what one on the page's own dark does. */}
      <i style={{ position: "absolute", left: room.rail - lit.at.x, top: room.line - lit.at.y, width: box.w - room.rail, height: box.h - room.line - room.foot }} />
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
        const own = draw.own?.includes(t.to) === true && t.title !== "", name = x === undefined ? "" : own ? t.title : shut(x) === null ? cap(x.it.name) : t.title;
        const as = own ? `${t.to} ${t.title}` : namedAs(t, i), tag = tagOf(t, name, seen.has(as), draw.bare);
        if (t.way === undefined) seen.add(as);
        return (
          <button
            key={i}
            type="button"
            data-wk-lit={i}
            data-wk-lit-to={t.to}
            className={cls("wk-lit", `wk-lit-${t.kind}`, t.kind === "sign" && "wk-small", i === on && "wk-on")}
            aria-label={(t.way === undefined ? name : "") || t.title}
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
