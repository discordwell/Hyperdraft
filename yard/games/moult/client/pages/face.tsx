// A card drawn large: laid out once at the size its words are fitted at, then all of it scaled, so its words grow with it.

import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { upgradesOf, withArt } from "../pack.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { onPhone } from "./page.tsx";

export const FACE = { w: 200, h: 280 } as const;
/** How wide a card is laid out before it is scaled to its size on the page: laid narrower, its words come out larger. */
const LAID = FACE.w;
/** The width a deck laid out to read is laid at. */
export const laidFor = (box: Props["box"]): number => (onPhone(box) ? 164 : 176);

export type Fit = { readonly scale: number; readonly cols: number; readonly gap: number };
type Room = { readonly w: number; readonly h: number };

/** The largest `n` cards stand at in a room, in as many rows as that takes; never under `least`, and then the room scrolls. */
export function fitCards(n: number, room: Room, gap: number, most: number, least: number, under = 0): Fit {
  let best = { scale: 0, cols: 1 };
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const scale = Math.min((room.w - (cols - 1) * gap) / cols / FACE.w, ((room.h - (rows - 1) * gap) / rows - under) / FACE.h);
    if (scale > best.scale) best = { scale, cols };
  }
  if (best.scale >= least) return { gap, cols: best.cols, scale: Math.min(most, best.scale) };
  return { gap, scale: least, cols: Math.max(1, Math.floor((room.w - 18 + gap) / (FACE.w * least + gap))) };
}

/** How much a card's name grows over the shell's own size, and how much of the card's height its coloured head leaves for it. */
const GROWS = 1.32, HEAD = 0.168;

/** Grows a card's name as far as the head holds it, in height and in width: a name of one line all the way, one of two lines as far as it goes. */
function useName(h: number): RefObject<HTMLSpanElement | null> {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const name = el.current?.querySelector<HTMLElement>("[data-card-name]");
    if (name == null) return;
    const line = name.parentElement!, bar = line.parentElement!;
    const fit = (): void => el.current?.style.setProperty("--grown", String(Math.min(GROWS, (HEAD * h) / Math.max(1, name.offsetHeight), (bar.offsetWidth - (line.offsetLeft - bar.offsetLeft) - 6) / Math.max(1, [...line.children].reduce((n, e) => n + (e as HTMLElement).offsetWidth, 0)))));
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(name);
    return () => seen.disconnect();
  }, [h]);
  return el;
}

export function Face(props: { readonly face: CardFace; readonly scale: number; readonly zone?: string | undefined; readonly playable?: boolean; readonly laid?: number | undefined; readonly goes?: string }) {
  const { scale, laid: w = LAID } = props;
  const h = (w * FACE.h) / FACE.w;
  const name = useName(h);
  return (
    <span ref={name} className="m-face" data-goes={props.goes} style={{ width: FACE.w * scale, height: FACE.h * scale }}>
      <span style={{ width: w, height: h, transform: `scale(${(scale * FACE.w) / w})` }}>
        <Card face={withArt(props.face)} w={w} h={h} zone={props.zone} tips playable={props.playable} textLeast={14} />
      </span>
    </span>
  );
}

/** One height for the pictures of a row: the least its cards' words leave, those left out that keep under half a window. */
function level(all: HTMLElement): void {
  const rows = new Map<number, { readonly card: HTMLElement; readonly room: number }[]>();
  for (const card of all.querySelectorAll<HTMLElement>(".card")) {
    const window = card.querySelector<HTMLElement>(".card-window"), text = card.querySelector<HTMLElement>(".card-text"), words = text?.firstElementChild;
    if (window == null || text == null || !(words instanceof HTMLElement)) continue;
    const row = Math.round(card.getBoundingClientRect().top);
    // The two share one height whatever the row is set to, so what the words leave is read the same each time.
    rows.set(row, [...(rows.get(row) ?? []), { card, room: window.offsetHeight + text.offsetHeight - words.offsetHeight }]);
  }
  for (const row of rows.values()) {
    const fair = row.filter((c) => c.room >= c.card.offsetWidth / 2 - 7);
    const least = Math.min(...fair.map((c) => c.room));
    for (const c of row) c.card.style.setProperty("--row", fair.includes(c) ? `${least}px` : "999px");
  }
}
/** Keeps the pictures of each row in here at one height, as its cards come and their words are fitted. */
export function useLevel(all: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const el = all.current;
    if (el === null) return;
    level(el);
    const seen = new ResizeObserver(() => level(el));
    for (const words of el.querySelectorAll(".card-text > div")) seen.observe(words);
    return () => seen.disconnect();
  });
}

export type Dealt = { readonly face: CardFace; readonly k: ActionKey | null; readonly under?: ReactNode; readonly gone?: boolean; /** What it is to the run, for its way to the deck (goes.tsx). */ readonly id: string; /** Another was taken: it drops out of the page. */ readonly drops?: boolean };

/** Cards laid out to take one of, each its own press. */
export function Deal(props: { readonly cards: readonly Dealt[]; readonly zone: string; readonly fit: Fit; readonly laid?: number }) {
  const { scale, gap, cols } = props.fit;
  const all = useRef<HTMLDivElement>(null);
  useLevel(all);
  return (
    <div ref={all} className="m-deal" data-zone={props.zone} data-glide="" style={{ gap, maxWidth: cols * FACE.w * scale + (cols - 1) * gap + 24 }}>
      {props.cards.map((c, i) => (
        <div key={c.face.uid} data-gone={c.gone === true ? "" : undefined} data-drops={c.drops === true ? "" : undefined} className="m-dealt" style={{ ["--nth" as string]: i }}>
          <Pick card={c} scale={scale} zone={props.zone} laid={props.laid} />
          {c.under}
        </div>
      ))}
    </div>
  );
}

/** How one sees what a card becomes: with a finger it is there already, since what opened its words was a hold (ui/Tip.tsx). */
const upgradeHint = (form: string): string => (form === "phone" ? "" : "Right-click to see it upgraded.");

/** A card to read, with what its words mean on pointing at it. */
export function Read(props: Parameters<typeof Face>[0]) {
  const tip = useTipOn({ title: props.face.title, line: (upgradesOf(props.face)?.length ?? 0) > 0 ? upgradeHint(useForm()) : "", held: "" }, props.face.text);
  return <span {...tip} className="m-read"><Face {...props} /></span>;
}

/** A card to take, or to make better: the press on it is the action. */
export function Pick(props: { readonly card: Dealt; readonly scale: number; readonly zone: string; readonly laid?: number | undefined }) {
  const { face, k } = props.card;
  const store = useStore();
  const better = (upgradesOf(face)?.length ?? 0) > 0;
  const tip = useTipOn({ title: (k === null ? undefined : store.nameOf(k)) ?? face.title, line: better ? upgradeHint(useForm()) : "", held: "" }, face.text);
  return (
    <ActionButton actionKey={k} className="m-card" tip={tip}>
      <Face face={face} scale={props.scale} zone={props.zone} laid={props.laid} goes={`card:${props.card.id}`} />
    </ActionButton>
  );
}
