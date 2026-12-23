// The line a thing or a room says of itself the first time a browser meets it (2026-12-23, asked for so: "one short line
// stands under the thing like a caption in a video when it is met for the FIRST time, and goes with the first card; never
// again in that browser, but in its tip"). It is for what no picture can say. A line stands from when it is first given
// until his next card, and this browser never says one of its key again. Where nothing is kept, a frame or a test, none is said.

import { useEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Namespace } from "../../../packages/shell/src/game.ts";
import { storageKey } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import type { KeyValueStore } from "../../../packages/shell/src/session/save.ts";
import type { CageThing } from "../mechanics/cage/words.ts";

export type MetLine = {
  /** What the browser remembers it by, one word. */
  readonly key: string;
  readonly text: string;
  /** The thing it stands under, by uid; null for the room's own. */
  readonly under: number | null;
};

const metKey = (ns: Namespace): string => storageKey(ns, "met");
/** Those said on this page, for a browser that refuses to keep them. */
const here = new Set<string>();

export function readMet(storage: KeyValueStore | null, ns: Namespace): ReadonlySet<string> {
  try {
    return new Set([...here, ...(storage?.getItem(metKey(ns)) ?? "").split(" ").filter((key) => key !== "")]);
  } catch {
    return new Set(here);
  }
}

function keepMet(storage: KeyValueStore | null, ns: Namespace, keys: readonly string[]): void {
  const all = readMet(storage, ns);
  for (const key of keys) here.add(key);
  try {
    storage?.setItem(metKey(ns), [...new Set([...all, ...keys])].join(" "));
  } catch {
    // Kept for this page only.
  }
}

/** The lines of the things in a fight that have one, by what each asks: the first loose one of a kind says it. The words are as asked for, 2026-12-23. */
const SAYS: Readonly<Record<string, string>> = {
  masked: "He burns open the last cell you shut.",
  director: "Block all of it, or she hits harder.",
};
export function metOf(things: readonly Pick<CageThing, "uid" | "inCage" | "plain" | "foe">[]): readonly MetLine[] {
  const asks = things.filter((x) => !x.inCage && x.plain !== true && x.foe !== undefined && x.foe.spent !== true);
  return Object.entries(SAYS).flatMap(([key, text]) => {
    const one = asks.find((x) => x.foe!.ask === key);
    return one === undefined ? [] : [{ key, text, under: one.uid }];
  });
}

/** What tells one of his cards from the next: the turn, and the cards in his hand. */
export const cardsNow = (turn: number, hand: readonly { readonly uid: unknown }[]): string => `${turn}:${hand.map((c) => String(c.uid)).join()}`;

type Foot = { readonly x: number; readonly y: number };
/** `cards`: what changes with each card he plays (`cardsNow`). `foot`: the middle of a line's lower edge, by what it stands under; null where that is not on the page. `room`: what it stays inside of, across. */
export function MetLines(props: { readonly lines: readonly MetLine[]; readonly cards: string; readonly foot: (under: number | null) => Foot | null; readonly room: { readonly x: number; readonly w: number }; readonly px: number }) {
  const store = useStore(), kept = store.deviceStore(), ns = store.game.ns;
  // The cards each line here came with; null for one that is met.
  const came = useRef(new Map<string, string | null>());
  const news = props.lines.filter((l) => !came.current.has(l.key));
  if (news.length > 0) {
    const met = readMet(kept, ns);
    for (const l of news) came.current.set(l.key, kept === null || met.has(l.key) ? null : props.cards);
  }
  useEffect(() => {
    const gone = [...came.current].flatMap(([key, cards]) => (cards === null || cards === props.cards ? [] : [key]));
    if (gone.length === 0) return;
    for (const key of gone) came.current.set(key, null);
    keepMet(kept, ns, gone);
  }, [props.cards, kept, ns]);
  const { px, room } = props;
  return props.lines.map((l) => {
    const at = came.current.get(l.key) === props.cards ? props.foot(l.under) : null;
    if (at === null) return null;
    // Its own width, about, so that it never hangs off the picture.
    const half = Math.min(room.w / 2, l.text.length * px * 0.23 + px * 0.6);
    const x = Math.min(room.x + room.w - half, Math.max(room.x + half, at.x));
    return (
      <p key={l.key} {...{ [ATTR.caption]: "" }} data-met-line={l.key} style={{ position: "absolute", left: x, top: at.y, transform: "translate(-50%, -100%)", margin: 0, padding: `${px * 0.16}px ${px * 0.6}px`, borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: px, lineHeight: 1.25, whiteSpace: "nowrap", pointerEvents: "none", zIndex: "var(--z-live)" }}>
        <span data-words="line">{l.text}</span>
      </p>
    );
  });
}
